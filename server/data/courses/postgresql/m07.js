export default {
  n: 7,
  title: 'Constraints and Data Integrity',
  description: 'NOT NULL and UNIQUE, primary keys and foreign keys with ON DELETE and ON UPDATE actions, CHECK constraints, defaults and generated columns, exclusion constraints for bookings, domains, naming and deferrable constraints, adding constraints safely to large live tables with NOT VALID and VALIDATE, and when to use triggers instead of declarative rules.',
  intro: 'Applications have bugs, imports contain bad rows, and people make typing mistakes. If the database accepts anything, bad data slowly spreads: orders with negative quantities, two accounts with the same email, payments for customers who do not exist. Fixing such data later is painful and sometimes impossible.\n\nConstraints are rules that PostgreSQL checks on every INSERT and UPDATE, whatever program sends it. They are declarative: you state the rule once ("quantity must be greater than zero") and the database enforces it forever. This is far more reliable than checking in application code, because every app, script and admin console goes through the same rules.\n\nIn this module you will learn every kind of constraint PostgreSQL offers, how foreign key actions behave, how exclusion constraints prevent double bookings, how to add constraints to big production tables without blocking users, and when a trigger is the right tool instead.',
  objectives: [
    'Use NOT NULL, UNIQUE (including multi-column and partial unique indexes) and primary keys.',
    'Define foreign keys and choose ON DELETE / ON UPDATE actions: RESTRICT, CASCADE, SET NULL, SET DEFAULT.',
    'Write CHECK constraints, defaults and generated columns.',
    'Prevent overlaps with exclusion constraints on ranges.',
    'Reuse rules with domains and give constraints clear names; use deferrable constraints.',
    'Add constraints safely to large tables with NOT VALID, VALIDATE and concurrent indexes.'
  ],
  terms: [
    ['Constraint', 'A rule the database enforces on the data in a table.'],
    ['NOT NULL', 'The column must always have a value.'],
    ['UNIQUE', 'No two rows may have the same value (NULLs are allowed by default).'],
    ['CHECK', 'A Boolean condition every row must satisfy.'],
    ['Referential integrity', 'Every foreign key value matches an existing parent row.'],
    ['ON DELETE CASCADE', 'Deleting a parent row also deletes its child rows.'],
    ['Generated column', 'A column whose value is always computed from other columns.'],
    ['Exclusion constraint', 'Stops two rows from conflicting by an operator, such as overlapping time ranges.'],
    ['Deferrable', 'A constraint that can be checked at commit time instead of after each statement.'],
    ['NOT VALID', 'Adds a constraint for new rows only, without checking existing rows yet.'],
    ['VALIDATE CONSTRAINT', 'Checks existing rows against a NOT VALID constraint without a long blocking lock.'],
    ['Partial unique index', 'A unique rule that applies only to rows matching a condition.']
  ],
  diagramTitle: 'Layers of protection on every write',
  ascii: '  INSERT / UPDATE arrives\n          |\n          v\n  +--------------------+   type check: is \'abc\' a valid integer?\n  | Data types/domains |---------------------------------------> reject\n  +--------------------+\n          v\n  +--------------------+   NOT NULL, CHECK (quantity > 0)\n  | Row rules          |---------------------------------------> reject\n  +--------------------+\n          v\n  +--------------------+   UNIQUE, PRIMARY KEY, EXCLUDE\n  | Rules across rows  |---------------------------------------> reject\n  +--------------------+\n          v\n  +--------------------+   FOREIGN KEY: does the parent exist?\n  | Rules across tables|---------------------------------------> reject\n  +--------------------+\n          v\n      row stored',
  diagramExplain: 'Every write passes through several checks: the type, rules on the row itself, rules that compare with other rows, and rules that compare with other tables. If any check fails, the whole statement fails and nothing is stored.',
  sections: [
    {
      h: '1. NOT NULL and UNIQUE',
      t: 'NOT NULL is the simplest and most useful constraint: the column must always have a value. Add it to every column that the business always needs, such as a customer name or an order date. Columns are nullable by default, so you must ask for NOT NULL.\n\nUNIQUE means no two rows share the same value, such as an email address or a PAN number. A unique constraint creates a unique index automatically. It can cover several columns: UNIQUE (tenant_id, invoice_no) means an invoice number is unique within each tenant. By default NULLs do not count as duplicates, so many rows may have NULL in a unique column; PostgreSQL 15 added UNIQUE NULLS NOT DISTINCT if you want only one NULL allowed.\n\nA partial unique index adds a condition: CREATE UNIQUE INDEX ON users (email) WHERE deleted_at IS NULL allows the same email again after a soft delete. Expression indexes enforce rules such as case-insensitive uniqueness: CREATE UNIQUE INDEX ON users (lower(email)).',
      code: 'CREATE TABLE users (\n    user_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    email      TEXT NOT NULL,\n    full_name  TEXT NOT NULL,\n    deleted_at TIMESTAMPTZ\n);\nCREATE UNIQUE INDEX users_email_lower_uq ON users (lower(email)) WHERE deleted_at IS NULL;\n\nINSERT INTO users (email, full_name) VALUES (\'Asha@Example.com\', \'Asha Rao\');\nINSERT INTO users (email, full_name) VALUES (\'asha@example.com\', \'Asha R\');',
      out: 'INSERT 0 1\nERROR:  duplicate key value violates unique constraint "users_email_lower_uq"\nDETAIL:  Key (lower(email))=(asha@example.com) already exists.'
    },
    {
      h: '2. Primary keys and foreign keys',
      t: 'A primary key combines NOT NULL and UNIQUE and identifies each row. Each table has at most one. A foreign key makes a column refer to a primary key or unique column in another table, and PostgreSQL checks that the referenced row exists on every insert and update.\n\nYou also choose what happens when the parent row is deleted or its key changes. NO ACTION (the default) and RESTRICT block the delete while children exist. CASCADE deletes or updates the children too, which suits parts that cannot exist alone, such as order_items of an order. SET NULL sets the child column to NULL, suitable when the link is optional, such as an employee whose manager left. SET DEFAULT sets the column to its default.\n\nPostgreSQL does not create an index on the child (foreign key) column automatically. Without one, deleting a parent row has to scan the whole child table, and joins are slower, so add an index on every foreign key column that is joined or used in deletes.',
      code: 'CREATE TABLE orders (\n    order_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    customer_id BIGINT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT\n);\nCREATE TABLE order_items (\n    order_id   BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,\n    line_no    INT    NOT NULL,\n    product_id BIGINT NOT NULL,\n    quantity   INT    NOT NULL,\n    PRIMARY KEY (order_id, line_no)\n);\nCREATE INDEX orders_customer_id_idx ON orders (customer_id);',
      table: [
        ['ON DELETE action', 'What happens to child rows', 'Typical use'],
        ['NO ACTION / RESTRICT', 'Delete of parent is refused', 'Customers with orders, accounts with transactions'],
        ['CASCADE', 'Children are deleted too', 'Order items of an order, comments of a deleted post'],
        ['SET NULL', 'Child column becomes NULL', 'Optional links such as manager_id'],
        ['SET DEFAULT', 'Child column gets its default', 'Reassign to a default category']
      ]
    },
    {
      h: '3. CHECK constraints',
      t: 'A CHECK constraint is a condition that must be true (or unknown) for every row: CHECK (quantity > 0), CHECK (discount_pct BETWEEN 0 AND 100), CHECK (end_date >= start_date). A table-level CHECK can compare several columns of the same row. Use CHECK for status lists too: CHECK (status IN (\'pending\', \'paid\', \'shipped\')).\n\nRemember that CHECK passes when the condition is NULL, because NULL is not false. If the column must also have a value, combine CHECK with NOT NULL. Keep CHECK expressions simple and deterministic; they cannot query other tables (that needs a foreign key or a trigger).\n\nCHECK constraints are cheap: the condition is evaluated only on the row being written. They catch a surprising number of bugs, such as negative prices from a currency conversion error or a percentage stored as 1500 instead of 15.',
      code: 'CREATE TABLE coupons (\n    code         TEXT PRIMARY KEY,\n    discount_pct NUMERIC(5,2) NOT NULL CHECK (discount_pct > 0 AND discount_pct <= 90),\n    valid_from   DATE NOT NULL,\n    valid_to     DATE NOT NULL,\n    CONSTRAINT coupons_dates_chk CHECK (valid_to >= valid_from)\n);\n\nINSERT INTO coupons VALUES (\'WELCOME10\', 10, \'2026-01-01\', \'2026-03-31\');  -- ok\nINSERT INTO coupons VALUES (\'BAD\', 150, \'2026-01-01\', \'2025-12-31\');       -- fails'
    },
    {
      h: '4. Defaults and generated columns',
      t: 'A DEFAULT gives a column a value when an INSERT does not provide one: status TEXT NOT NULL DEFAULT \'pending\', created_at TIMESTAMPTZ NOT NULL DEFAULT now(), id with an identity default. Defaults reduce the work applications must do and make inserts consistent.\n\nA generated column is always computed from other columns of the same row: line_total NUMERIC GENERATED ALWAYS AS (quantity * unit_price) STORED. You cannot write to it directly; PostgreSQL updates it whenever the source columns change, so it can never be out of sync. Generated columns are great for values you filter or index often, such as a lower-case email or a full text search vector. PostgreSQL 18 also supports VIRTUAL generated columns that are computed when read instead of stored.\n\nUse generated columns instead of triggers for simple calculations; they are clearer and cannot be forgotten.',
      code: 'CREATE TABLE invoice_lines (\n    line_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    quantity   INT NOT NULL CHECK (quantity > 0),\n    unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),\n    gst_rate   NUMERIC(4,2) NOT NULL DEFAULT 0.18,\n    line_total NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price * (1 + gst_rate)) STORED\n);\nINSERT INTO invoice_lines (quantity, unit_price) VALUES (3, 1200) RETURNING line_total;',
      out: ' line_total\n------------\n    4248.00\n(1 row)'
    },
    {
      h: '5. Exclusion constraints: no double bookings',
      t: 'UNIQUE stops identical values, but some rules are about overlap. A meeting room cannot have two bookings at overlapping times; a hotel room cannot be booked twice for the same night. An exclusion constraint says "no two rows may satisfy this operator", for example the same room (=) with overlapping time ranges (&&).\n\nExclusion constraints usually use a GiST index. Comparing a plain column such as room_id with = inside a GiST index needs the btree_gist extension, which you create once per database. The database then rejects any booking that overlaps another booking of the same room, even when two users book at the same instant, which application code cannot guarantee safely.\n\nPostgreSQL 18 adds temporal primary and unique keys with WITHOUT OVERLAPS, which express the same idea in standard syntax.',
      code: 'CREATE EXTENSION IF NOT EXISTS btree_gist;\n\nCREATE TABLE room_bookings (\n    booking_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    room_id    INT NOT NULL,\n    during     TSTZRANGE NOT NULL,\n    EXCLUDE USING gist (room_id WITH =, during WITH &&)\n);\n\nINSERT INTO room_bookings (room_id, during) VALUES (101, \'[2026-05-01 10:00, 2026-05-01 11:00)\');\nINSERT INTO room_bookings (room_id, during) VALUES (101, \'[2026-05-01 10:30, 2026-05-01 12:00)\');',
      out: 'INSERT 0 1\nERROR:  conflicting key value violates exclusion constraint "room_bookings_room_id_during_excl"'
    },
    {
      h: '6. Domains and reusable rules',
      t: 'When the same rule appears in many tables (an email format, a positive amount, an Indian PIN code), put it in a domain. A domain is a base type plus constraints: CREATE DOMAIN pincode AS CHAR(6) CHECK (VALUE ~ \'^[1-9][0-9]{5}$\'). Every column declared as pincode gets the rule automatically, and if the rule changes you alter it in one place.\n\nDomains also make schemas self-documenting: a column of type money_inr or percentage tells the reader much more than NUMERIC.\n\nYou can add or drop constraints on a domain later with ALTER DOMAIN; adding a constraint checks existing data, and NOT VALID is available here too.',
      code: 'CREATE DOMAIN money_inr AS NUMERIC(12,2) CHECK (VALUE >= 0);\nCREATE DOMAIN pincode   AS CHAR(6)       CHECK (VALUE ~ \'^[1-9][0-9]{5}$\');\n\nCREATE TABLE stores (\n    store_id INT PRIMARY KEY,\n    pin      pincode NOT NULL,\n    rent     money_inr NOT NULL\n);'
    },
    {
      h: '7. Naming constraints and deferrable constraints',
      t: 'If you do not name a constraint, PostgreSQL invents a name such as orders_customer_id_fkey. Naming them yourself (orders_customer_fk, coupons_dates_chk) makes error messages readable and makes later changes easier: ALTER TABLE coupons DROP CONSTRAINT coupons_dates_chk. A common convention is table_column_suffix with suffixes pk, fk, uq, chk and excl.\n\nNormally constraints are checked immediately after each statement. Sometimes a transaction must break a rule temporarily, for example swapping two seat numbers that are unique, or inserting two rows that refer to each other. Declare such constraints DEFERRABLE, then run SET CONSTRAINTS ALL DEFERRED inside the transaction; PostgreSQL checks them at COMMIT instead. UNIQUE, PRIMARY KEY, FOREIGN KEY and EXCLUDE constraints can be deferrable; NOT NULL and CHECK cannot.\n\nUse deferrable constraints only where needed, because deferred checking keeps more state until commit.',
      code: 'CREATE TABLE seats (\n    passenger_id INT PRIMARY KEY,\n    seat_no      TEXT NOT NULL,\n    CONSTRAINT seats_seat_no_uq UNIQUE (seat_no) DEFERRABLE INITIALLY IMMEDIATE\n);\n\nBEGIN;\nSET CONSTRAINTS seats_seat_no_uq DEFERRED;\nUPDATE seats SET seat_no = \'12B\' WHERE passenger_id = 1;  -- temporarily a duplicate\nUPDATE seats SET seat_no = \'12A\' WHERE passenger_id = 2;\nCOMMIT;                                                    -- checked here'
    },
    {
      h: '8. Safe changes on large live tables',
      t: 'Adding a constraint to a table with millions of rows can lock it while PostgreSQL checks every existing row, blocking users. The safe pattern has two steps. First, ALTER TABLE ... ADD CONSTRAINT ... NOT VALID: the constraint is added instantly and enforced for new and changed rows, but old rows are not checked yet. Second, ALTER TABLE ... VALIDATE CONSTRAINT: PostgreSQL checks the old rows using a lighter lock that allows normal reads and writes to continue.\n\nThis works for CHECK and FOREIGN KEY constraints. For UNIQUE, first build the index without blocking writes using CREATE UNIQUE INDEX CONCURRENTLY, then attach it with ADD CONSTRAINT ... UNIQUE USING INDEX. For NOT NULL on a big table, add a CHECK (col IS NOT NULL) NOT VALID, validate it, and then SET NOT NULL, which then needs no full scan.\n\nAlso set a lock_timeout before schema changes (SET lock_timeout = \'5s\'), so a migration gives up quickly instead of queuing behind a long query and blocking everyone behind it.',
      code: 'SET lock_timeout = \'5s\';\n\n-- 1. enforce for new rows immediately\nALTER TABLE orders ADD CONSTRAINT orders_amount_chk CHECK (total_amount >= 0) NOT VALID;\n-- 2. check existing rows without blocking writes\nALTER TABLE orders VALIDATE CONSTRAINT orders_amount_chk;\n\n-- unique rule without blocking writes\nCREATE UNIQUE INDEX CONCURRENTLY orders_ref_uq_idx ON orders (external_ref);\nALTER TABLE orders ADD CONSTRAINT orders_ref_uq UNIQUE USING INDEX orders_ref_uq_idx;'
    },
    {
      h: '9. Triggers versus declarative integrity',
      t: 'Some rules cannot be written as constraints: "an order total must equal the sum of its items", "a student cannot enrol in more than six courses", or "stock may never go below zero across warehouses". These need a trigger (Module 10) or careful logic in the same transaction.\n\nPrefer declarative constraints whenever possible. They are faster, cannot be bypassed, are visible in \\d, and are understood by the planner. Triggers are code: they can have bugs, can be disabled, and are easy to forget about when reading a schema.\n\nA good order of choice: the right data type, then NOT NULL, CHECK, UNIQUE and FOREIGN KEY, then exclusion constraints and domains, and only then triggers. Application-level validation is still useful for friendly error messages, but the database is the final guard.',
      table: [
        ['Rule', 'Best tool'],
        ['Value must exist', 'NOT NULL'],
        ['Value in a range or list', 'CHECK or a domain'],
        ['No duplicates', 'UNIQUE / partial unique index'],
        ['Parent must exist', 'FOREIGN KEY'],
        ['No overlapping periods', 'EXCLUDE USING gist'],
        ['Rule across many rows or tables', 'Trigger or transaction logic']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 07: make bad data impossible',
    steps: [
      ['Create a products table with sensible constraints.', 'CREATE TABLE shop_products (\n    product_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    sku        TEXT NOT NULL UNIQUE,\n    name       TEXT NOT NULL,\n    price      NUMERIC(10,2) NOT NULL CHECK (price > 0),\n    stock      INT NOT NULL DEFAULT 0 CHECK (stock >= 0)\n);', 'Each rule blocks one kind of mistake.'],
      ['Try to break each rule and read the error messages.', 'INSERT INTO shop_products (sku, name, price) VALUES (\'A1\', \'Pen\', 10);\nINSERT INTO shop_products (sku, name, price) VALUES (\'A1\', \'Pencil\', 5);\nINSERT INTO shop_products (sku, name, price) VALUES (\'A2\', \'Eraser\', -5);\nINSERT INTO shop_products (sku, price) VALUES (\'A3\', 5);', 'Duplicate sku, negative price and missing name are all rejected.'],
      ['Add an orders table with a foreign key and test ON DELETE.', 'CREATE TABLE shop_orders (\n    order_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    product_id INT NOT NULL REFERENCES shop_products ON DELETE RESTRICT,\n    qty INT NOT NULL CHECK (qty > 0)\n);\nINSERT INTO shop_orders (product_id, qty) VALUES (1, 2);\nDELETE FROM shop_products WHERE product_id = 1;', 'RESTRICT refuses to delete a product that has orders.'],
      ['Prevent double bookings with an exclusion constraint.', 'CREATE EXTENSION IF NOT EXISTS btree_gist;\nCREATE TABLE lab_bookings (room INT, during TSTZRANGE, EXCLUDE USING gist (room WITH =, during WITH &&));\nINSERT INTO lab_bookings VALUES (1, \'[2026-05-01 09:00, 2026-05-01 10:00)\');\nINSERT INTO lab_bookings VALUES (1, \'[2026-05-01 09:30, 2026-05-01 10:30)\');', 'The second booking overlaps and is rejected.'],
      ['Add a constraint safely with NOT VALID and VALIDATE.', 'ALTER TABLE shop_orders ADD CONSTRAINT shop_orders_qty_max CHECK (qty <= 100) NOT VALID;\nALTER TABLE shop_orders VALIDATE CONSTRAINT shop_orders_qty_max;', 'On big tables this avoids a long blocking lock.'],
      ['List all constraints of a table.', '\\d shop_orders\nSELECT conname, contype FROM pg_constraint WHERE conrelid = \'shop_orders\'::regclass;', 'contype: p = primary key, f = foreign key, c = check, u = unique, x = exclusion.']
    ]
  },
  examples: [
    {
      title: 'Constraint metadata from information_schema (PostgreSQL)',
      code: 'SELECT tc.table_name, tc.constraint_name, tc.constraint_type\nFROM information_schema.table_constraints tc\nWHERE tc.table_schema = \'public\'\nORDER BY tc.table_name, tc.constraint_type;',
      explanation: 'A quick audit of every primary key, foreign key, unique and check constraint in the public schema. Run it on your own database to spot tables without a primary key.'
    },
    {
      title: 'Finding rows that would break a new rule before adding it',
      code: 'SELECT order_id, total_amount\nFROM orders\nWHERE total_amount <= 0 OR total_amount IS NULL;',
      out: ' order_id | total_amount\n----------+-------------\n(0 rows)',
      explanation: 'Before adding CHECK (total_amount > 0), look for rows that would violate it. No rows means the constraint can be added and validated safely.',
      run: true
    }
  ],
  best: [
    'Add NOT NULL to every column that must always have a value.',
    'Enforce business keys with UNIQUE, and use partial or expression unique indexes when needed.',
    'Choose ON DELETE actions deliberately; use CASCADE only for true parts of a parent.',
    'Index foreign key columns used in joins and deletes.',
    'Name constraints clearly so errors and migrations are easy to read.',
    'Add constraints to big tables with NOT VALID + VALIDATE and set a lock_timeout.'
  ],
  mistakes: [
    'Relying only on application code for validation, so scripts and admins insert bad data.',
    'Forgetting that CHECK passes for NULL and leaving the column nullable.',
    'Using ON DELETE CASCADE everywhere and deleting far more than intended.',
    'Forgetting indexes on foreign key columns, making parent deletes very slow.',
    'Adding a constraint on a huge table in one step and blocking writes for minutes.',
    'Checking for overlapping bookings in application code instead of an exclusion constraint.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write a table for bank accounts where balance can never be negative and account_number is unique.\n2. Add a CHECK so that a loan end_date is at least 30 days after start_date.\n3. For a comments table, choose and justify the ON DELETE action for post_id and for author_id.\n4. Create a domain for Indian vehicle registration numbers using a regular expression of your choice.\n5. Explain the steps to add a NOT NULL rule to a 50-million-row table with minimal locking.'
  },
  mini: {
    title: 'Mini project: a clinic appointment system with strong integrity',
    objective: 'Use every constraint type in one realistic schema.',
    requirements: [
      'Tables: doctors, patients, appointments and payments, with primary and foreign keys.',
      'No doctor can have two overlapping appointments (exclusion constraint).',
      'Appointment status limited to a fixed list; fees never negative; generated total with GST.',
      'A domain for mobile numbers and named constraints for every rule.'
    ],
    deliverable: 'clinic.sql with the schema and a test.sql that tries to break each rule and shows the errors.'
  },
  takeaways: [
    'Constraints are rules the database enforces on every write, for every program.',
    'NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY and CHECK cover most rules.',
    'Defaults and generated columns fill values consistently; exclusion constraints stop overlaps.',
    'Domains reuse rules; named and deferrable constraints make complex changes manageable.',
    'Use NOT VALID + VALIDATE and CONCURRENTLY to add rules to large live tables.'
  ],
  quickRef: [
    'col TEXT NOT NULL UNIQUE · CHECK (qty > 0) · DEFAULT now()',
    'REFERENCES parent(id) ON DELETE CASCADE | RESTRICT | SET NULL',
    'total NUMERIC GENERATED ALWAYS AS (a * b) STORED',
    'EXCLUDE USING gist (room WITH =, during WITH &&)',
    'ADD CONSTRAINT c CHECK (...) NOT VALID; VALIDATE CONSTRAINT c;'
  ],
  refs: [
    ['Constraints', 'https://www.postgresql.org/docs/current/ddl-constraints.html'],
    ['Generated columns', 'https://www.postgresql.org/docs/current/ddl-generated-columns.html'],
    ['CREATE DOMAIN', 'https://www.postgresql.org/docs/current/sql-createdomain.html'],
    ['ALTER TABLE (NOT VALID, VALIDATE)', 'https://www.postgresql.org/docs/current/sql-altertable.html'],
    ['btree_gist extension', 'https://www.postgresql.org/docs/current/btree-gist.html']
  ],
  quiz: [
    ['Which constraint stops two bookings of the same room from overlapping in time?', ['UNIQUE', 'CHECK', 'An exclusion constraint', 'NOT NULL'], 2, 'Exclusion constraints reject rows that conflict by an operator such as && on ranges.'],
    ['A CHECK (price > 0) constraint receives price = NULL. What happens?', ['The row is rejected', 'The row is accepted', 'price becomes 0', 'An error about types'], 1, 'CHECK passes when the result is unknown; add NOT NULL to require a value.'],
    ['Which ON DELETE action is right for order_items when an order is deleted?', ['RESTRICT', 'SET NULL', 'CASCADE', 'SET DEFAULT'], 2, 'Order items cannot exist without their order, so they should be deleted with it.'],
    ['What does ADD CONSTRAINT ... NOT VALID do?', ['Disables the constraint', 'Enforces it for new rows without checking existing rows yet', 'Deletes invalid rows', 'Makes it deferrable'], 1, 'Existing rows are checked later with VALIDATE CONSTRAINT.'],
    ['Does PostgreSQL automatically index foreign key columns?', ['Yes, always', 'No, you should add the index yourself', 'Only for CASCADE', 'Only in PostgreSQL 18'], 1, 'Primary and unique keys get indexes; foreign key columns do not.']
  ],

  skills: ['Design constraints for real rules', 'Choose foreign key actions', 'Prevent overlaps', 'Change large tables safely'],
  prereq: ['Module 03: keys and types', 'Module 05: DDL and DML'],
  analogy: 'Constraints are like the security checks at an airport. Every passenger (row) is checked: valid ticket (data type), passport present (NOT NULL), no one else in your seat (UNIQUE), the flight actually exists (FOREIGN KEY), and no forbidden items (CHECK). It does not matter which entrance you used; the checks are the same for everyone.',
  why: 'Data quality problems cost companies real money and trust. Strong constraints are the cheapest protection, and safe schema changes on big tables are a key skill for backend engineers and DBAs. Interviewers ask about foreign key actions, CHECK and NULL, and how to add constraints without downtime.',
  workflow: {
    title: 'Adding a rule to a live production table',
    nodes: [
      ['find', 'Find violators', 'Query existing data', 'SELECT rows breaking the rule', 'List of bad rows', 'Know how many rows would fail before changing anything.'],
      ['fix', 'Fix data', 'Clean the bad rows', 'UPDATE in small batches', 'Clean table', 'Correct or remove rows that break the rule.'],
      ['timeout', 'Set lock_timeout', 'Fail fast', 'SET lock_timeout = \'5s\'', 'Safe session', 'The migration gives up instead of blocking everyone.'],
      ['add', 'Add NOT VALID', 'Enforce for new writes', 'ADD CONSTRAINT ... NOT VALID', 'Rule active for new rows', 'Instant, with only a brief lock.'],
      ['validate', 'Validate', 'Check old rows', 'VALIDATE CONSTRAINT', 'Fully valid constraint', 'Runs with a lock that allows reads and writes.'],
      ['monitor', 'Monitor', 'Watch errors', 'Application logs', 'Confidence', 'Look for apps that still try to write bad data.']
    ],
    explanation: 'Find, fix, protect with a timeout, add NOT VALID, validate and monitor: this sequence adds rules to large tables without downtime.'
  },
  caseStudy: {
    title: 'Double-booked hotel rooms',
    problem: 'A hotel booking site occasionally sold the same room to two guests for the same night, causing angry customers at check-in.',
    data: 'The app checked availability with a SELECT and then inserted the booking. Two requests arriving within milliseconds both saw the room as free.',
    steps: ['The team reproduced the bug with two parallel sessions.', 'They added EXCLUDE USING gist (room_id WITH =, stay WITH &&) on a daterange column.', 'The app caught the exclusion error and showed "this room was just booked, please choose another".', 'They cleaned the few existing overlaps before validating.'],
    result: 'Double bookings stopped completely, because PostgreSQL enforces the rule even under heavy concurrency.',
    limitations: 'Users who lose the race see an error and must choose again, so a friendly message matters.'
  },
  exercises: [
    { title: 'CHECK and NULL', objective: 'Understand CHECK with NULL.', problem: 'A column has CHECK (age >= 18) and no NOT NULL. Is a row with age = NULL accepted?', options: ['Yes', 'No'], answer: 0, hints: ['NULL >= 18 is unknown, not false.'], solution: ['Unknown passes a CHECK.'], explanation: 'Add NOT NULL if age must be known.' },
    { title: 'Constraint type letter', type: 'Short answer', objective: 'Read pg_constraint.', problem: 'In pg_constraint.contype, which letter means a foreign key?', accept: ['f', 'F'], hints: ['First letter of "foreign".'], solution: ['f'], explanation: 'p = primary key, u = unique, c = check, x = exclusion.' },
    { title: 'Pick the action', objective: 'Choose ON DELETE.', problem: 'employees.manager_id references employees. When a manager leaves and is deleted, staff should stay but have no manager. Which action?', options: ['CASCADE', 'RESTRICT', 'SET NULL', 'NO ACTION'], answer: 2, hints: ['The link is optional.'], solution: ['SET NULL keeps the employee and clears the link.'], explanation: 'CASCADE would delete the whole team.' },
    { title: 'Generated total', objective: 'Compute a generated column.', problem: 'A generated column is quantity * unit_price. For quantity 4 and unit_price 250, what value is stored?', answer: 1000, hints: ['Multiply.'], solution: ['4 × 250 = 1000.'], explanation: 'The value is recalculated automatically whenever quantity or unit_price changes.' }
  ],
  checks: [
    ['Which constraints can be DEFERRABLE?', ['NOT NULL and CHECK', 'UNIQUE, PRIMARY KEY, FOREIGN KEY and EXCLUDE', 'Only CHECK', 'None'], 1, 'NOT NULL and CHECK are always checked immediately.'],
    ['How do you add a unique rule to a huge table without blocking writes?', ['ALTER TABLE ADD UNIQUE', 'CREATE UNIQUE INDEX CONCURRENTLY, then ADD CONSTRAINT ... USING INDEX', 'A trigger', 'VACUUM FULL'], 1, 'Building the index concurrently avoids blocking writes.'],
    ['What extension lets a GiST exclusion constraint compare a plain integer with =?', ['pg_trgm', 'btree_gist', 'pgcrypto', 'postgis'], 1, 'btree_gist adds GiST operator classes for ordinary types.']
  ],
  cheat: ['NOT NULL · UNIQUE · PRIMARY KEY · FOREIGN KEY · CHECK · EXCLUDE', 'ON DELETE CASCADE | RESTRICT | SET NULL', 'GENERATED ALWAYS AS (...) STORED', 'DEFERRABLE + SET CONSTRAINTS ... DEFERRED', 'NOT VALID → VALIDATE · CREATE INDEX CONCURRENTLY'],
  next: 'Module 08 makes queries fast: index types, how the planner chooses plans, reading EXPLAIN ANALYZE, scan and join methods, monitoring with pg_stat_statements and a step-by-step method for fixing slow queries.'
};
