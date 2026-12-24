export default {
  n: 4,
  title: 'Database Design and Data Modeling',
  description: 'Turning requirements into a data model, entities, attributes and ER diagrams, choosing keys, relationship patterns, normalization (1NF, 2NF, 3NF, BCNF) and functional dependencies, when to denormalize, naming and physical design, multi-tenant design, temporal and audit tables, soft deletion, hybrid JSONB models and safe schema migrations.',
  intro: 'A database is only as good as its design. A well-designed database keeps each fact in one place, makes wrong data impossible and answers questions with simple queries. A badly designed one repeats data, lets it go out of sync and forces developers to write complicated code to work around it. Fixing a bad design after an app goes live is slow and risky, so it pays to design carefully at the start.\n\nData modeling is the process of turning a description of a business ("students enrol in courses, teachers teach courses, students pay fees") into tables, columns, keys and rules. You start with a conceptual model (the main things and how they relate), refine it into a logical model (tables and keys) and finally a physical model (types, indexes and PostgreSQL features).\n\nIn this module you will draw ER diagrams, choose keys, model one-to-many and many-to-many relationships, normalize tables to remove duplication, learn when breaking the rules is sensible, and see designs used in real products: multi-tenant SaaS, audit history, soft deletes and flexible JSONB attributes.',
  objectives: [
    'Turn written requirements into entities, attributes and relationships.',
    'Draw and read ER diagrams with cardinality (one-to-one, one-to-many, many-to-many).',
    'Choose between natural and surrogate keys, and design composite keys.',
    'Normalize tables to 1NF, 2NF, 3NF and BCNF using functional dependencies.',
    'Decide when denormalization is justified, and design for the workload.',
    'Apply real-world patterns: multi-tenancy, audit history, soft delete, JSONB attributes and migrations.'
  ],
  terms: [
    ['Entity', 'A real-world thing you store data about, such as Student or Order; it usually becomes a table.'],
    ['Attribute', 'A property of an entity, such as name or price; it becomes a column.'],
    ['Relationship', 'How entities are connected, such as "a customer places orders".'],
    ['Cardinality', 'How many of one entity relate to another: 1:1, 1:N or M:N.'],
    ['ER diagram', 'An entity-relationship diagram showing entities, attributes and relationships.'],
    ['Surrogate key', 'A generated key with no business meaning, such as an identity number or UUID.'],
    ['Natural key', 'A key taken from real data, such as a PAN or ISBN.'],
    ['Functional dependency', 'A rule that one attribute determines another: roll_no → student_name.'],
    ['Normalization', 'Organising tables to remove duplication and update anomalies.'],
    ['Denormalization', 'Deliberately repeating some data to make reads faster.'],
    ['Multi-tenant', 'One application and database serving many customer organisations (tenants).'],
    ['Migration', 'A versioned script that changes the database schema step by step.']
  ],
  diagramTitle: 'An ER diagram for an online course platform',
  ascii: '  +-------------+ 1        N +---------------+ N        1 +-------------+\n  |  students   |------------| enrollments   |------------|  courses    |\n  |-------------|            |---------------|            |-------------|\n  | student_id PK            | student_id FK |            | course_id PK|\n  | name        |            | course_id  FK |            | title       |\n  | email UNIQUE|            | enrolled_at   |            | price       |\n  +-------------+            +---------------+            +------+------+\n         | 1                                                      | N\n         |                                                        |\n         | N                                                      | 1\n  +-------------+                                          +-------------+\n  |  payments   |                                          | instructors |\n  | payment_id PK                                          | instr_id PK |\n  | student_id FK, amount NUMERIC, paid_at TIMESTAMPTZ     | name        |\n  +-------------+                                          +-------------+',
  diagramExplain: 'Students and courses have a many-to-many relationship, so the enrollments junction table sits between them with two foreign keys. A student makes many payments (one-to-many), and each course belongs to one instructor while an instructor teaches many courses.',
  sections: [
    {
      h: '1. From requirements to a data model',
      t: 'Design starts with talking to the people who will use the system and reading what they need. Write the requirements as short sentences: "A student can enrol in many courses. A course has one instructor. A student pays for each course. We must know when each payment happened." The nouns (student, course, instructor, payment) are candidate entities, and the verbs (enrol, has, pays) are candidate relationships.\n\nNext, list the questions the system must answer, such as "Which courses did Asha buy this year?" and "How much did each instructor earn last month?". These questions tell you which data you must keep and how it must be connected. A model that cannot answer a key question is incomplete.\n\nThen build the model in three passes. The conceptual model shows only entities and relationships. The logical model adds attributes, keys and cardinality, independent of any product. The physical model chooses PostgreSQL types, constraints, indexes and schemas. Keep the model in a diagram (dbdiagram.io, DBeaver or pgAdmin\'s ERD tool) so the team shares one picture.',
      table: [
        ['Requirement sentence', 'Entities', 'Relationship', 'Cardinality'],
        ['A student enrols in many courses; a course has many students', 'Student, Course', 'enrols', 'M:N'],
        ['A course is taught by one instructor', 'Course, Instructor', 'taught by', 'N:1'],
        ['A student makes payments', 'Student, Payment', 'pays', '1:N'],
        ['Each student has one hostel record', 'Student, HostelRecord', 'has', '1:1']
      ]
    },
    {
      h: '2. Entities, attributes and keys',
      t: 'Each entity becomes a table and each attribute becomes a column. Keep attributes atomic: store first_name and last_name, or a full_name, but not "Asha Rao, Hyderabad, 9876501234" in one column. Derived values such as age can be calculated from date_of_birth and usually should not be stored.\n\nEvery table needs a primary key. A natural key uses real data (ISBN for books, IFSC for bank branches). Natural keys are meaningful but can change, can be entered wrongly and are often long. A surrogate key is a generated identity number or a UUID with no meaning. Most teams use a surrogate primary key and also put a UNIQUE constraint on the natural key, which gives stable joins and still prevents duplicates.\n\nA composite key uses more than one column. Junction tables usually have one: PRIMARY KEY (student_id, course_id) means a student can enrol in a course only once. Use BIGINT identity keys for large or fast-growing tables, and UUIDs when ids are generated outside the database or must not be guessable in URLs.',
      code: 'CREATE TABLE books (\n    book_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   -- surrogate key\n    isbn      VARCHAR(13) NOT NULL UNIQUE,                       -- natural key kept unique\n    title     TEXT NOT NULL,\n    published DATE\n);'
    },
    {
      h: '3. Relationship patterns',
      t: 'One-to-many is the most common pattern: one customer has many orders. Put a foreign key on the "many" side: orders.customer_id REFERENCES customers. Never put a list of order ids inside the customers table.\n\nMany-to-many needs a junction (bridge) table: students and courses are linked by enrollments(student_id, course_id). The junction table can hold facts about the relationship itself, such as enrolled_at or grade. One-to-one is used to split rarely used or sensitive columns into a separate table: student_medical(student_id PRIMARY KEY REFERENCES students), so the same id appears at most once.\n\nTwo more patterns appear often. A self-referencing relationship links a table to itself, for example employees.manager_id REFERENCES employees(emp_id) for an org chart, or categories.parent_id for nested categories. A polymorphic relationship, where one comment can belong to a post or a video, is best modelled with separate nullable foreign keys plus a CHECK that exactly one is set, so PostgreSQL can still enforce the links.',
      code: '-- one-to-many\nCREATE TABLE customers (customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE orders (\n    order_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    customer_id BIGINT NOT NULL REFERENCES customers(customer_id),\n    ordered_at  TIMESTAMPTZ NOT NULL DEFAULT now()\n);\n\n-- self-referencing (org chart)\nCREATE TABLE staff (\n    staff_id   INT PRIMARY KEY,\n    name       TEXT NOT NULL,\n    manager_id INT REFERENCES staff(staff_id)\n);'
    },
    {
      h: '4. Normalization and functional dependencies',
      t: 'Normalization removes repeated data so that each fact is stored once. Repetition causes three anomalies. An update anomaly: a course title stored in 500 enrollment rows must be changed 500 times, and missing one leaves the data inconsistent. An insert anomaly: you cannot record a new course until a student enrols. A delete anomaly: deleting the last enrollment also deletes the only record of the course.\n\nA functional dependency A → B means that if you know A, you know B. In an enrollment sheet, student_id → student_name and course_id → course_title. Normal forms are rules about these dependencies. First normal form (1NF): every column holds one atomic value and there are no repeating groups (no "course1, course2, course3" columns). Second normal form (2NF): in a table with a composite key, every non-key column depends on the whole key, not part of it; course_title depends only on course_id, so it moves to a courses table. Third normal form (3NF): non-key columns do not depend on other non-key columns; if a students table has pincode → city, city moves to a pincodes table. Boyce-Codd normal form (BCNF) tightens 3NF: every determinant must be a candidate key.\n\nIn practice, aim for 3NF. It removes almost all anomalies and keeps queries simple with joins.',
      table: [
        ['Normal form', 'Rule in plain words', 'Fix'],
        ['1NF', 'One value per cell, no repeating column groups', 'Split lists into rows or a child table'],
        ['2NF', 'No column depends on only part of a composite key', 'Move it to the table of that part'],
        ['3NF', 'No column depends on another non-key column', 'Move the dependent column to its own table'],
        ['BCNF', 'Every determinant is a candidate key', 'Split the table along the dependency']
      ]
    },
    {
      h: '5. A worked normalization example',
      t: 'Start with a spreadsheet the college office keeps: one row per enrollment with roll_no, student_name, phone, course_code, course_title, instructor and grade. The key is (roll_no, course_code). Notice the dependencies: roll_no → student_name, phone; course_code → course_title, instructor; (roll_no, course_code) → grade.\n\nstudent_name and course_title depend on only part of the key, so the sheet breaks 2NF. Split it into students(roll_no, student_name, phone), courses(course_code, course_title, instructor) and enrollments(roll_no, course_code, grade). If instructors also have phone numbers and departments, instructor → department is a dependency between non-key columns in courses, so create instructors(instructor_id, name, department) and keep only instructor_id in courses: that gives 3NF.\n\nThe result is four small tables. A course title is now stored once, a new course can exist before anyone enrols, and deleting an enrollment never deletes a course. Reports join the tables back together with a single query.',
      code: 'SELECT s.student_name, c.course_title, i.name AS instructor, e.grade\nFROM enrollments e\nJOIN students    s ON s.roll_no = e.roll_no\nJOIN courses     c ON c.course_code = e.course_code\nJOIN instructors i ON i.instructor_id = c.instructor_id\nORDER BY s.student_name;'
    },
    {
      h: '6. Denormalization and designing for the workload',
      t: 'Normalization optimises for correct writes. Sometimes reads matter more: a dashboard may join eight tables millions of times a day. Denormalization stores some data twice on purpose to make reads faster, for example keeping order_total in orders instead of summing order_items every time, or keeping a comment_count on posts.\n\nDenormalize only when you have measured a real performance problem, and always decide how the copy stays correct: a trigger that updates the total, a materialized view refreshed every few minutes, or application code inside the same transaction. Unmanaged copies are exactly the update anomaly that normalization prevents.\n\nAlso design for how data is used. OLTP systems (banking, orders) have many small reads and writes and should be normalized. OLAP and reporting systems read huge amounts of history and often use star schemas, with a central fact table (sales) surrounded by dimension tables (date, product, store).',
      b: [
        'Normalize first (3NF), then denormalize only with evidence.',
        'Keep copies in sync with triggers, materialized views or the same transaction.',
        'Store snapshots that must not change later, such as the price at the time of an order.',
        'Use star schemas (fact + dimension tables) for analytics workloads.'
      ]
    },
    {
      h: '7. Naming conventions and physical design',
      t: 'Consistent names make a schema easy to read. Common conventions: lower_snake_case for everything; plural or singular table names but consistent (students or student, not both); primary keys named table_id (student_id) or just id; foreign keys named after the referenced key (customer_id); booleans named is_ or has_ (is_active); timestamps ending in _at (created_at) and dates in _on or _date.\n\nPhysical design adds PostgreSQL details. Pick exact types (NUMERIC for money, TIMESTAMPTZ for events). Add NOT NULL to every column that must have a value. Add CHECK constraints for ranges. PostgreSQL does not create indexes on foreign key columns automatically, so add them yourself on columns used in joins. Put related tables in schemas, and add created_at and updated_at columns to important tables.\n\nDocument your design with COMMENT ON TABLE and COMMENT ON COLUMN. Comments live inside the database, appear in \\d+ and in tools, and help the next developer.',
      code: 'CREATE TABLE order_items (\n    order_item_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    order_id      BIGINT  NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,\n    product_id    BIGINT  NOT NULL,\n    quantity      INT     NOT NULL CHECK (quantity > 0),\n    unit_price    NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),  -- price snapshot\n    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE INDEX order_items_order_id_idx ON order_items (order_id);\nCOMMENT ON COLUMN order_items.unit_price IS \'Price at the moment of ordering, never updated\';'
    },
    {
      h: '8. Multi-tenant designs',
      t: 'SaaS products serve many customer organisations (tenants) from one application. There are three common designs. Shared tables: every table has a tenant_id column, and every query filters by it. This is simple and scales to thousands of tenants; row-level security (Module 13) can enforce the filter inside PostgreSQL. Schema per tenant: each tenant gets its own schema with identical tables, which gives stronger separation but becomes hard to manage beyond a few hundred tenants. Database per tenant: the strongest isolation and easiest per-customer backup, but the most expensive to run.\n\nWith shared tables, include tenant_id in primary keys or unique constraints where needed (UNIQUE (tenant_id, invoice_no)), index tenant_id first in composite indexes, and never trust the application alone to add the filter.\n\nChoose based on the number of tenants, their size, legal isolation requirements and how much operational work your team can handle. Many products start with shared tables plus row-level security.',
      table: [
        ['Design', 'Isolation', 'Scale (tenants)', 'Operations effort'],
        ['Shared tables + tenant_id', 'Logical (RLS)', 'Thousands+', 'Low'],
        ['Schema per tenant', 'Medium', 'Hundreds', 'Medium (migrations × N)'],
        ['Database per tenant', 'Strong', 'Tens to hundreds', 'High']
      ]
    },
    {
      h: '9. Temporal data, audit history, soft delete and JSONB',
      t: 'Many systems must remember history. An audit table records every change: who changed which row, when, and the old and new values, usually filled by a trigger (Module 10). A history table keeps old versions of rows with valid_from and valid_to columns, or a tstzrange validity column, so you can ask "what was the price on 1 March?".\n\nSoft deletion marks rows as deleted instead of removing them: deleted_at TIMESTAMPTZ NULL. It allows undo and keeps history, but every query must exclude deleted rows, and unique rules need a partial unique index such as UNIQUE (email) WHERE deleted_at IS NULL. Use it only when you truly need undo or legal retention.\n\nA hybrid model keeps fixed, important attributes as normal columns and puts variable attributes in a JSONB column. An e-commerce products table can have name, price and category as columns and specs JSONB for size, RAM or fabric. Keep anything you filter, join or validate often as a real column.',
      code: 'CREATE TABLE users (\n    user_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    email      TEXT NOT NULL,\n    deleted_at TIMESTAMPTZ\n);\n-- email must be unique among users who are not deleted\nCREATE UNIQUE INDEX users_email_active_uq ON users (email) WHERE deleted_at IS NULL;\n\nCREATE TABLE price_history (\n    product_id BIGINT NOT NULL,\n    price      NUMERIC(10,2) NOT NULL,\n    valid      TSTZRANGE NOT NULL\n);\nSELECT price FROM price_history\nWHERE product_id = 7 AND valid @> TIMESTAMPTZ \'2026-03-01\';'
    },
    {
      h: '10. Schema evolution and migrations',
      t: 'Designs change as products grow. Never change a production schema by typing commands by hand. Use migrations: numbered SQL files kept in Git (V1__create_students.sql, V2__add_phone.sql) and applied in order by a tool such as Flyway, Liquibase, Sqitch or the migration system of your framework (Django, Rails, Prisma, Alembic).\n\nWrite migrations that are safe on live tables. Adding a nullable column is instant. Adding a column with a constant default is fast in modern PostgreSQL. Renaming or dropping a column used by running code breaks the app, so use the expand-and-contract pattern: add the new column, write to both, backfill old rows in small batches, switch reads, and only then drop the old column in a later release.\n\nLarge changes such as new constraints and indexes need care; Module 07 shows NOT VALID constraints and CREATE INDEX CONCURRENTLY, which avoid long locks.',
      b: [
        'Keep every schema change as a versioned migration file in Git.',
        'Test migrations on a copy of production data before release.',
        'Use expand-and-contract for renames and type changes.',
        'Backfill large tables in batches, not one giant UPDATE.',
        'Make migrations repeatable in every environment: dev, staging, production.'
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 04: normalize a messy spreadsheet',
    steps: [
      ['Look at this unnormalized sheet: (roll_no, student_name, phone, course_code, course_title, instructor, grade). Write the functional dependencies.', null, 'roll_no → student_name, phone; course_code → course_title, instructor; (roll_no, course_code) → grade.'],
      ['Create the normalized tables.', 'CREATE TABLE students (roll_no TEXT PRIMARY KEY, student_name TEXT NOT NULL, phone TEXT);\nCREATE TABLE instructors (instructor_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE courses (course_code TEXT PRIMARY KEY, course_title TEXT NOT NULL, instructor_id INT REFERENCES instructors);\nCREATE TABLE enrollments (\n    roll_no TEXT REFERENCES students,\n    course_code TEXT REFERENCES courses,\n    grade CHAR(2),\n    PRIMARY KEY (roll_no, course_code)\n);', 'Each fact now lives in exactly one table.'],
      ['Insert sample data in parent-first order.', 'INSERT INTO instructors (name) VALUES (\'Dr. Sen\');\nINSERT INTO courses VALUES (\'DB101\', \'Database Systems\', 1);\nINSERT INTO students VALUES (\'R01\', \'Asha Rao\', \'9876501234\');\nINSERT INTO enrollments VALUES (\'R01\', \'DB101\', \'A\');', 'Parents (instructors, courses, students) must exist before children (enrollments).'],
      ['Rebuild the original report with joins.', 'SELECT s.student_name, c.course_title, i.name AS instructor, e.grade\nFROM enrollments e\nJOIN students s USING (roll_no)\nJOIN courses c USING (course_code)\nJOIN instructors i ON i.instructor_id = c.instructor_id;', 'USING (col) joins on a column with the same name in both tables.'],
      ['Change a course title once and see it everywhere.', 'UPDATE courses SET course_title = \'Database Management Systems\' WHERE course_code = \'DB101\';', 'In the spreadsheet you would have edited every enrollment row.']
    ]
  },
  examples: [
    {
      title: 'Joining normalized tables in the sample database',
      code: 'SELECT e.first_name, d.dept_name, d.location\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nWHERE d.location = \'Hyderabad\'\nORDER BY e.first_name;',
      out: ' first_name |  dept_name  | location\n------------+-------------+----------\n Aarav      | Engineering | Hyderabad\n Diya       | Engineering | Hyderabad\n Vihaan     | Engineering | Hyderabad\n(3 rows)',
      explanation: 'The department name and location are stored once in departments. Employees only keep dept_id, and a join brings the details back.',
      run: true
    },
    {
      title: 'A self-referencing relationship: employees and managers',
      code: 'SELECT e.first_name AS employee, m.first_name AS manager\nFROM employees e\nJOIN employees m ON m.emp_id = e.manager_id\nORDER BY e.first_name;',
      out: ' employee | manager\n----------+--------\n Ananya   | Kabir\n Diya     | Aarav\n Isha     | Rohan\n Vihaan   | Aarav\n(4 rows)',
      explanation: 'manager_id points to another row of the same table. Joining the table to itself with two aliases (e and m) shows the org chart.',
      run: true
    }
  ],
  best: [
    'Start from the questions the system must answer, then design tables that answer them.',
    'Normalize to 3NF by default; denormalize only after measuring a real problem.',
    'Use surrogate primary keys and UNIQUE constraints on natural keys.',
    'Index foreign key columns that are used in joins.',
    'Store price and address snapshots on orders so history does not change.',
    'Manage every schema change with versioned migrations.'
  ],
  mistakes: [
    'Storing comma-separated lists in a column (breaks 1NF and makes searching hard).',
    'Repeating customer names and addresses in every order row.',
    'Using a natural key such as a phone number as the primary key, then needing to change it.',
    'Creating columns like course1, course2, course3 instead of a child table.',
    'Soft-deleting rows without fixing unique constraints and queries.',
    'Changing production tables by hand without a migration script.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Read these requirements and list entities, relationships and cardinalities: "A hospital has doctors and patients. A patient books appointments with doctors. Each appointment can have many prescriptions. Each doctor belongs to one department."\n2. Draw the ER diagram for question 1 and turn it into CREATE TABLE statements.\n3. A table orders(order_id, customer_name, customer_phone, product1, product2, product3) is badly designed. Normalize it to 3NF.\n4. Give one good reason to denormalize an e-commerce schema and explain how you will keep the copy correct.\n5. Design a multi-tenant invoices table where invoice numbers are unique per tenant.'
  },
  mini: {
    title: 'Mini project: design a food delivery database',
    objective: 'Produce a complete, normalized design for a realistic app.',
    requirements: [
      'Entities: customers, addresses, restaurants, menu_items, orders, order_items, delivery_partners and payments.',
      'An ER diagram with cardinalities, and the schema in 3NF with surrogate keys.',
      'Price snapshots on order_items, TIMESTAMPTZ for order and delivery times, NUMERIC for money.',
      'A short note listing one denormalization you would add for a dashboard, and how you keep it in sync.'
    ],
    deliverable: 'An ER diagram image, schema.sql with constraints and indexes, and design-notes.md.'
  },
  takeaways: [
    'Design moves from requirements to conceptual, logical and physical models.',
    'One-to-many uses a foreign key on the many side; many-to-many needs a junction table.',
    'Normalization (1NF → 2NF → 3NF → BCNF) removes duplication and update anomalies.',
    'Denormalize only with evidence, and keep copies synchronised.',
    'Real products need patterns for multi-tenancy, audit history, soft delete, JSONB attributes and migrations.'
  ],
  quickRef: [
    '1:N → FK on the N side · M:N → junction table with two FKs',
    'PRIMARY KEY (a, b) for junction tables',
    '1NF atomic · 2NF whole key · 3NF nothing but the key',
    'UNIQUE (tenant_id, invoice_no) for multi-tenant uniqueness',
    'CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL for soft delete'
  ],
  refs: [
    ['Constraints (keys)', 'https://www.postgresql.org/docs/current/ddl-constraints.html'],
    ['Table partitioning and design', 'https://www.postgresql.org/docs/current/ddl-partitioning.html'],
    ['Partial indexes', 'https://www.postgresql.org/docs/current/indexes-partial.html'],
    ['Range types', 'https://www.postgresql.org/docs/current/rangetypes.html'],
    ['COMMENT command', 'https://www.postgresql.org/docs/current/sql-comment.html']
  ],
  quiz: [
    ['Students take many courses and courses have many students. How is this modelled?', ['A foreign key in students', 'A foreign key in courses', 'A junction table with two foreign keys', 'One combined table'], 2, 'Many-to-many relationships need a junction table such as enrollments.'],
    ['A table has key (roll_no, course_code) and a column course_title that depends only on course_code. Which normal form is broken?', ['1NF', '2NF', '3NF', 'None'], 1, 'A column depending on part of a composite key violates 2NF.'],
    ['Which is an update anomaly?', ['A query is slow', 'Changing a fact requires editing many rows and one is missed', 'A table has no index', 'A column is NULL'], 1, 'Repeated data must be updated everywhere; missing one copy causes inconsistency.'],
    ['When is denormalization justified?', ['Always, it is faster', 'Never', 'When a measured read problem exists and the copy is kept in sync', 'Only for small tables'], 2, 'Denormalize with evidence and a plan for keeping data correct.'],
    ['In a shared-table multi-tenant design, how should invoice numbers be unique?', ['UNIQUE (invoice_no)', 'UNIQUE (tenant_id, invoice_no)', 'No constraint', 'PRIMARY KEY (tenant_id)'], 1, 'Each tenant has its own numbering, so uniqueness must include tenant_id.']
  ],

  skills: ['Draw ER diagrams', 'Normalize to 3NF', 'Choose keys and relationships', 'Apply real-world design patterns'],
  prereq: ['Module 03: tables, types and keys'],
  analogy: 'Designing a database is like planning a city before building it. Entities are buildings, relationships are roads, and keys are addresses. Normalization makes sure each family has exactly one address, so a letter (an update) always reaches the right place. Denormalization is like building a flyover: faster for busy routes, but it must be maintained.',
  why: 'Design mistakes are the most expensive database mistakes because they spread into every query and every line of application code. System design and database design questions appear in almost every backend and data interview, and normalization is a favourite topic.',
  workflow: {
    title: 'The data modeling process',
    nodes: [
      ['gather', 'Gather', 'Requirements and questions', 'Interviews, documents', 'Requirement sentences', 'List what the system must store and answer.'],
      ['conceptual', 'Conceptual', 'Entities and relationships', 'Nouns and verbs', 'High-level ER diagram', 'Decide the main things and how they connect.'],
      ['logical', 'Logical', 'Attributes and keys', 'ER diagram', 'Tables with PKs and FKs', 'Add attributes, keys and cardinalities.'],
      ['normalize', 'Normalize', 'Remove duplication', 'Functional dependencies', '3NF tables', 'Split tables until each fact lives once.'],
      ['physical', 'Physical', 'PostgreSQL details', '3NF model', 'Types, constraints, indexes', 'Choose types, NOT NULL, CHECK, indexes and schemas.'],
      ['evolve', 'Evolve', 'Migrations', 'New requirements', 'Versioned changes', 'Change the schema safely with migrations.']
    ],
    explanation: 'Good design is iterative: requirements become a conceptual model, then logical tables, then normalized tables, then a physical PostgreSQL schema that evolves through migrations.'
  },
  caseStudy: {
    title: 'An online store that repeated addresses everywhere',
    problem: 'An online store stored the customer name and address in every order row. When customers moved, old and new orders showed different addresses and deliveries went to the wrong place.',
    data: '80,000 customers, 600,000 orders, addresses copied into orders and invoices.',
    steps: ['The team listed the dependencies: customer_id → name, current address.', 'They created customers and addresses tables and linked orders by customer_id and address_id.', 'They kept a deliberate snapshot of the shipping address on each order, because a past delivery address must never change.', 'They migrated the data in batches over a weekend with expand-and-contract.'],
    result: 'Customer updates happened in one place, wrong deliveries stopped, and historical invoices still showed the address used at the time.',
    limitations: 'The difference between current data (normalize) and historical snapshots (copy on purpose) had to be explained to every developer.'
  },
  exercises: [
    { title: 'Spot the normal form', objective: 'Recognise 1NF violations.', problem: 'A column skills contains "SQL, Python, Excel". Which normal form does this break?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: 0, hints: ['Is the value atomic?'], solution: ['A comma-separated list is not atomic, which breaks 1NF.'], explanation: 'Move skills to a separate table with one row per skill.' },
    { title: 'Where does the foreign key go?', objective: 'Model one-to-many correctly.', problem: 'One department has many employees. Which table gets the foreign key?', options: ['departments', 'employees', 'both', 'a new junction table'], answer: 1, hints: ['The FK goes on the "many" side.'], solution: ['employees.dept_id REFERENCES departments.'], explanation: 'This is exactly how the Practice Lab sample database is designed.' },
    { title: 'Count the tables', objective: 'Normalize a simple case.', problem: 'An enrollment sheet has (roll_no, student_name, course_code, course_title, grade). After normalizing to 3NF (no instructor data), how many tables do you get?', answer: 3, hints: ['Students, courses, and the relationship.'], solution: ['students, courses and enrollments.'], explanation: 'Each entity and the many-to-many relationship gets its own table.' },
    { title: 'Name the pattern', type: 'Short answer', objective: 'Recall design vocabulary.', problem: 'What is the name of a key generated by the database with no business meaning? (one word before "key")', accept: ['surrogate', 'Surrogate'], hints: ['Its opposite is a natural key.'], solution: ['surrogate'], explanation: 'Identity columns and UUIDs are surrogate keys.' }
  ],
  checks: [
    ['Which relationship does employees.manager_id REFERENCES employees(emp_id) model?', ['Many-to-many', 'Self-referencing one-to-many', 'One-to-one', 'None'], 1, 'Each employee has at most one manager, and a manager has many employees in the same table.'],
    ['What does soft deletion usually require for unique emails?', ['No change', 'A partial unique index WHERE deleted_at IS NULL', 'Dropping the email column', 'A trigger only'], 1, 'Deleted rows should not block a new account with the same email.'],
    ['Which pattern safely renames a column used by a live app?', ['ALTER TABLE ... RENAME immediately', 'Expand and contract', 'Drop and recreate the table', 'Edit the catalog'], 1, 'Add the new column, write both, backfill, switch reads, then drop the old one later.']
  ],
  cheat: ['Requirements → conceptual → logical → physical', '1NF atomic · 2NF whole key · 3NF only the key', '1:N FK on many side · M:N junction table', 'Surrogate PK + UNIQUE natural key', 'Migrations + expand/contract'],
  next: 'Module 05 teaches the core SQL you will write every day in PostgreSQL: DDL and DML, SELECT with filtering, sorting and pagination, grouping, built-in functions, CASE, COPY, UPSERT, MERGE and set operations.'
};
