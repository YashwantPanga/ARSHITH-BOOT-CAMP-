export default {
  n: 3,
  title: 'PostgreSQL Fundamentals',
  description: 'Databases and schemas, tables, rows and columns, the built-in data types (numbers, text, dates, boolean, UUID), advanced types (JSONB, arrays, ranges, enums), user-defined types and domains, NULL and three-valued logic, sequences and identity columns, keys and relationships, and the system catalogs.',
  intro: 'Before you design big databases, you need to know the building blocks: where tables live, what kinds of values a column can hold, how missing values behave and how rows are numbered and linked. These basics decide whether your data stays correct for years or slowly fills with mistakes.\n\nPostgreSQL has one of the richest sets of data types of any database. Besides numbers, text and dates, it offers UUID, JSONB, arrays, ranges and enums, and you can create your own types. Choosing the right type is the first and cheapest way to keep bad data out.\n\nIn this module we build a small school database step by step. You will learn how databases and schemas organise tables, which type to use for each kind of value, how NULL works (it is not zero and not an empty string), how identity columns number rows, and how primary and foreign keys connect tables.',
  objectives: [
    'Explain the hierarchy cluster → database → schema → table, and use search_path.',
    'Choose the right numeric, text, date/time, boolean and UUID types for each column.',
    'Use advanced types: JSONB, arrays, ranges and enums, and know when to use them.',
    'Explain NULL and three-valued logic, and use IS NULL and COALESCE correctly.',
    'Generate ids with identity columns and sequences.',
    'Define primary keys and foreign keys, and read the system catalogs.'
  ],
  terms: [
    ['Schema', 'A named folder inside a database that holds tables, views and functions; the default is public.'],
    ['search_path', 'The list of schemas PostgreSQL searches when a name is not schema-qualified.'],
    ['Data type', 'The kind of value a column holds, such as integer, text or date.'],
    ['NUMERIC', 'An exact decimal type, ideal for money; NUMERIC(10,2) stores up to 10 digits with 2 after the point.'],
    ['TIMESTAMPTZ', 'A timestamp with time zone; it stores an exact moment in time.'],
    ['JSONB', 'A binary JSON type that can be indexed and queried efficiently.'],
    ['Array', 'A column that holds a list of values of one type, such as TEXT[].'],
    ['ENUM', 'A type with a fixed list of allowed text values.'],
    ['Domain', 'A data type with built-in rules, such as a positive integer or a valid email.'],
    ['NULL', 'A marker for "unknown or missing value"; it is not zero or an empty string.'],
    ['Identity column', 'A column whose value PostgreSQL generates automatically, declared GENERATED ALWAYS AS IDENTITY.'],
    ['Foreign key', 'A column that must match a primary key value in another table.']
  ],
  diagramTitle: 'How PostgreSQL organises objects',
  ascii: '  Cluster (one server, one port)\n  |\n  +-- Database: school               +-- Database: library\n  |    |\n  |    +-- Schema: public\n  |    |     +-- Table: students   (student_id, name, dob, city)\n  |    |     +-- Table: courses    (course_id, title, credits)\n  |    |     +-- Table: enrollments(student_id -> students, course_id -> courses)\n  |    |\n  |    +-- Schema: reports\n  |          +-- View: topper_list\n  |\n  +-- Roles (shared by all databases): postgres, school_app, teacher',
  diagramExplain: 'A cluster holds many databases. A connection works inside one database at a time. Each database has schemas, and each schema holds tables, views and functions. Roles belong to the whole cluster, so the same user can be given access to several databases.',
  sections: [
    {
      h: '1. Databases and schemas',
      t: 'A PostgreSQL server (a cluster) can hold many databases, and each database is isolated: a query in the school database cannot directly read tables in the library database. Inside a database you organise objects into schemas. A schema is like a folder. Every new database has a schema called public, and if you do not say otherwise, new tables go there.\n\nSchemas help in three ways. They group related objects (for example sales, hr and reports), they let different teams or tenants use the same table names without clashing, and they let you grant permissions on a whole group at once. You refer to an object in another schema with schema.table, as in reports.topper_list.\n\nWhen you write a name without a schema, PostgreSQL looks through the search_path, a list of schemas checked in order. SHOW search_path; usually prints "$user", public, which means "first a schema with my user name, then public". In production, many teams set search_path explicitly or always write schema-qualified names to avoid surprises.',
      code: 'CREATE DATABASE school;\n\\c school\n\nCREATE SCHEMA reports;\nSHOW search_path;\n\nCREATE TABLE public.students (student_id INT PRIMARY KEY, name TEXT);\nCREATE VIEW reports.student_names AS SELECT name FROM public.students;\n\nSET search_path TO reports, public;\nSELECT * FROM student_names;   -- found in reports'
    },
    {
      h: '2. Tables, rows and columns',
      t: 'A table has a fixed set of columns, and every column has a name and a type. Rows are added, changed and removed, but the columns stay the same unless you change the table definition with ALTER TABLE. PostgreSQL does not keep rows in any particular order; if you need an order, you must ask for it with ORDER BY.\n\nGood column names are short, lower case and descriptive: student_id, date_of_birth, total_amount. Avoid spaces and capital letters. If you write "StudentName" with double quotes, PostgreSQL keeps the capitals, and you will then have to type the quotes every time. Without quotes, names are folded to lower case automatically, so StudentName and studentname are the same.\n\nYou can add default values, so a column gets a value automatically when an INSERT does not mention it. created_at TIMESTAMPTZ DEFAULT now() is a common example that records when each row was created.',
      code: 'CREATE TABLE students (\n    student_id    INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    full_name     VARCHAR(100) NOT NULL,\n    date_of_birth DATE,\n    city          TEXT DEFAULT \'Hyderabad\',\n    is_active     BOOLEAN NOT NULL DEFAULT true,\n    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()\n);\n\nINSERT INTO students (full_name, date_of_birth) VALUES (\'Asha Rao\', \'2005-04-12\');\nSELECT student_id, full_name, city, is_active FROM students;',
      out: ' student_id | full_name | city      | is_active\n------------+-----------+-----------+----------\n          1 | Asha Rao  | Hyderabad | t\n(1 row)'
    },
    {
      h: '3. Built-in data types: numbers, text, dates, boolean and UUID',
      t: 'Numbers: use INTEGER (4 bytes, up to about 2.1 billion) for counts and ids, BIGINT (8 bytes) for very large ids and counters, and SMALLINT for small ranges. For money and anything that must be exact, use NUMERIC(precision, scale), for example NUMERIC(10,2) for rupees and paise. REAL and DOUBLE PRECISION are fast but approximate floating-point types, fine for scientific measurements but never for money, because 0.1 + 0.2 is not exactly 0.3 in floating point.\n\nText: TEXT holds any length of text. VARCHAR(n) is the same but rejects values longer than n characters. CHAR(n) pads with spaces and is rarely useful. In PostgreSQL, TEXT and VARCHAR perform the same, so use VARCHAR(n) only when a real length limit is a business rule, such as a 10-digit phone number.\n\nDates and times: DATE stores a day, TIME a time of day, TIMESTAMP a date and time without a zone, and TIMESTAMPTZ an exact moment that PostgreSQL converts to the session time zone when shown. For events such as orders, logins and payments, always use TIMESTAMPTZ. INTERVAL stores a duration such as \'3 days\'. BOOLEAN stores true or false (and NULL). UUID stores 128-bit universally unique identifiers, useful when ids are created by many systems; gen_random_uuid() creates one.',
      table: [
        ['Category', 'Type', 'Use it for', 'Example value'],
        ['Whole numbers', 'INTEGER / BIGINT', 'Counts, ids', '42 · 9876543210'],
        ['Exact decimals', 'NUMERIC(10,2)', 'Money, marks with decimals', '1499.50'],
        ['Approximate', 'DOUBLE PRECISION', 'Sensor readings, science', '36.6'],
        ['Text', 'TEXT / VARCHAR(n)', 'Names, addresses, codes', '\'Asha Rao\''],
        ['Date', 'DATE', 'Birthdays, due dates', '\'2005-04-12\''],
        ['Moment', 'TIMESTAMPTZ', 'Orders, logins, payments', '\'2026-03-14 10:30+05:30\''],
        ['Duration', 'INTERVAL', 'Loan terms, delays', '\'30 days\''],
        ['Yes/No', 'BOOLEAN', 'Flags', 'true'],
        ['Unique id', 'UUID', 'Ids shared across systems', 'gen_random_uuid()']
      ]
    },
    {
      h: '4. Advanced types: JSONB, arrays, ranges and enums',
      t: 'JSONB stores JSON documents in a parsed binary form. Use it for data whose shape varies, such as product attributes (a phone has RAM and battery, a shirt has size and colour) or settings. The -> operator returns a JSON value, ->> returns text, and @> checks whether a document contains another. JSON (without B) keeps the original text and is slower to query, so JSONB is almost always the right choice.\n\nArrays let a column hold a list of values, such as tags TEXT[]. You can test membership with = ANY(tags) or tags @> ARRAY[\'sql\']. Arrays are handy for small lists that you always read together, but if you need to search or join on the items often, a separate table is usually better.\n\nRange types store a start and an end in one value: int4range, numrange, daterange and tstzrange. They are perfect for bookings and validity periods; the && operator checks overlap. ENUM types define a fixed list of values, such as \'pending\', \'paid\', \'shipped\'. Enums are compact and readable, but adding or reordering values later needs ALTER TYPE, so many teams prefer a lookup table or a CHECK constraint for lists that change.',
      code: 'CREATE TYPE order_status AS ENUM (\'pending\', \'paid\', \'shipped\', \'delivered\');\n\nCREATE TABLE products (\n    product_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    name       TEXT NOT NULL,\n    tags       TEXT[],\n    attributes JSONB\n);\n\nINSERT INTO products (name, tags, attributes) VALUES\n (\'Phone X\', ARRAY[\'mobile\',\'5g\'], \'{"ram_gb": 8, "color": "black"}\'),\n (\'Cotton Shirt\', ARRAY[\'fashion\'], \'{"size": "M", "color": "blue"}\');\n\nSELECT name, attributes->>\'color\' AS color\nFROM products\nWHERE attributes @> \'{"ram_gb": 8}\' OR \'fashion\' = ANY(tags);\n\nSELECT daterange(\'2026-05-01\', \'2026-05-05\') && daterange(\'2026-05-04\', \'2026-05-08\') AS overlaps;',
      out: '     name     | color\n--------------+-------\n Phone X      | black\n Cotton Shirt | blue\n(2 rows)\n\n overlaps\n----------\n t\n(1 row)'
    },
    {
      h: '5. User-defined types and domains',
      t: 'A domain is an existing type with rules attached. If many tables store an email, a mobile number or a percentage, create a domain once and use it everywhere. The rule is then written in one place, and every column of that domain checks it automatically.\n\nComposite types group several fields, much like a small structure, for example an address with street, city and pincode. They are useful in functions; for tables, separate columns are usually easier to query.\n\nDomains are one of the cleanest ways to make bad data impossible. A percentage domain with CHECK (VALUE BETWEEN 0 AND 100) means no program, report or tired developer can ever store 140%.',
      code: 'CREATE DOMAIN percentage AS NUMERIC(5,2)\n    CHECK (VALUE BETWEEN 0 AND 100);\n\nCREATE DOMAIN indian_mobile AS VARCHAR(10)\n    CHECK (VALUE ~ \'^[6-9][0-9]{9}$\');\n\nCREATE TABLE results (\n    student_id INT,\n    score      percentage,\n    phone      indian_mobile\n);\n\nINSERT INTO results VALUES (1, 87.5, \'9876501234\');   -- ok\nINSERT INTO results VALUES (2, 140, \'12345\');         -- fails',
      out: 'INSERT 0 1\nERROR:  value for domain percentage violates check constraint "percentage_check"'
    },
    {
      h: '6. NULL and three-valued logic',
      t: 'NULL means "unknown" or "not applicable". It is not zero, not an empty string and not false. A student with no phone number has phone = NULL. Because NULL is unknown, any comparison with it gives NULL (unknown), not true or false. NULL = NULL is not true; it is unknown. That is why you must write IS NULL and IS NOT NULL instead of = NULL.\n\nSQL therefore uses three-valued logic: TRUE, FALSE and UNKNOWN. WHERE keeps only rows where the condition is TRUE, so rows where the condition is UNKNOWN are dropped. A classic surprise: WHERE city <> \'Pune\' does not return students whose city is NULL.\n\nAggregates ignore NULLs: AVG(marks) averages only the known marks, and COUNT(marks) counts only non-null marks, while COUNT(*) counts all rows. COALESCE(value, fallback) returns the first non-null value and is the standard way to show a default, such as COALESCE(phone, \'not given\'). NULLIF(a, b) returns NULL when a equals b, which is useful to avoid division by zero: total / NULLIF(count, 0).',
      table: [
        ['Expression', 'Result', 'Why'],
        ['NULL = NULL', 'NULL (unknown)', 'Two unknowns are not known to be equal'],
        ['NULL IS NULL', 'true', 'IS NULL is the correct test'],
        ['5 + NULL', 'NULL', 'Arithmetic with unknown is unknown'],
        ['TRUE AND NULL', 'NULL', 'Could be true or false'],
        ['FALSE AND NULL', 'false', 'False whatever the unknown is'],
        ['COALESCE(NULL, \'n/a\')', '\'n/a\'', 'First non-null value'],
        ['COUNT(*) vs COUNT(col)', 'all rows vs non-null', 'Aggregates skip NULL']
      ]
    },
    {
      h: '7. Sequences, SERIAL and identity columns',
      t: 'Most tables need an automatically generated id. Behind the scenes PostgreSQL uses a sequence, a special object that hands out increasing numbers, safely even when many sessions insert at once. nextval(\'seq\') gets the next number and currval(\'seq\') the last one your session got.\n\nThe older shortcut is SERIAL (or BIGSERIAL), which creates an integer column with a sequence default. The modern, SQL-standard way is an identity column: id BIGINT GENERATED ALWAYS AS IDENTITY. GENERATED ALWAYS stops anyone from accidentally inserting their own ids; GENERATED BY DEFAULT allows it when needed, for example while importing old data.\n\nRemember that sequence numbers are not gap-free. If a transaction gets a number and then rolls back, that number is skipped. Never use ids as invoice numbers that the law requires to be continuous. INSERT ... RETURNING id gives you the new id in the same statement, which is better than asking for it separately.',
      code: 'CREATE TABLE courses (\n    course_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    title     TEXT NOT NULL,\n    credits   SMALLINT NOT NULL DEFAULT 4\n);\n\nINSERT INTO courses (title) VALUES (\'Database Systems\') RETURNING course_id;\nINSERT INTO courses (title, credits) VALUES (\'PostgreSQL Lab\', 2) RETURNING course_id, title;',
      out: ' course_id\n-----------\n         1\n\n course_id |     title\n-----------+----------------\n         2 | PostgreSQL Lab'
    },
    {
      h: '8. Keys and relationships',
      t: 'A primary key uniquely identifies each row and can never be NULL. Every table should have one. It can be a surrogate key (a generated number or UUID with no business meaning) or a natural key (a real-world value such as a PAN number). Surrogate keys are the usual choice because real-world values can change or be entered wrongly.\n\nA foreign key makes a column refer to a primary key in another table: enrollments.student_id REFERENCES students(student_id). PostgreSQL then refuses an enrollment for a student who does not exist, and refuses to delete a student who still has enrollments unless you say what should happen (ON DELETE CASCADE, SET NULL or RESTRICT). This is called referential integrity.\n\nRelationships come in three patterns. One-to-many: one student has many enrollments, so the foreign key goes on the many side. One-to-one: a student has one hostel record, enforced with a UNIQUE foreign key. Many-to-many: students take many courses and courses have many students, so you need a junction table such as enrollments with two foreign keys and a composite primary key.',
      code: 'CREATE TABLE enrollments (\n    student_id  INT    NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,\n    course_id   BIGINT NOT NULL REFERENCES courses(course_id),\n    enrolled_on DATE   NOT NULL DEFAULT CURRENT_DATE,\n    PRIMARY KEY (student_id, course_id)\n);\n\nINSERT INTO enrollments (student_id, course_id) VALUES (1, 1);   -- ok\nINSERT INTO enrollments (student_id, course_id) VALUES (99, 1);  -- no such student',
      out: 'INSERT 0 1\nERROR:  insert or update on table "enrollments" violates foreign key constraint "enrollments_student_id_fkey"\nDETAIL:  Key (student_id)=(99) is not present in table "students".'
    },
    {
      h: '9. System catalogs: the database describes itself',
      t: 'PostgreSQL stores information about every object in system catalogs, tables in the pg_catalog schema such as pg_class (tables and indexes), pg_attribute (columns) and pg_namespace (schemas). The information_schema offers the same information in a standard, portable format: information_schema.tables and information_schema.columns.\n\nThe psql \\d commands are really queries on these catalogs. Querying them yourself is useful for documentation and automation, for example listing every column that has no NOT NULL rule, or finding the largest tables.\n\nOn disk, each table is stored as files in the data directory, split into 8 KB pages. pg_relation_size and pg_total_relation_size report how much space a table and its indexes use, which helps when you plan disk space.',
      code: 'SELECT table_name, column_name, data_type, is_nullable\nFROM information_schema.columns\nWHERE table_schema = \'public\' AND table_name = \'students\'\nORDER BY ordinal_position;\n\nSELECT relname AS table_name,\n       pg_size_pretty(pg_total_relation_size(oid)) AS total_size\nFROM pg_class\nWHERE relkind = \'r\' AND relnamespace = \'public\'::regnamespace\nORDER BY pg_total_relation_size(oid) DESC;'
    }
  ],
  lab: {
    title: 'Hands-on Lab 03: build the school database',
    steps: [
      ['Create a school database and connect to it.', 'CREATE DATABASE school;\n\\c school', 'Use psql or pgAdmin\'s Query Tool.'],
      ['Create the students table with an identity key and sensible types.', 'CREATE TABLE students (\n    student_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    full_name  VARCHAR(100) NOT NULL,\n    dob        DATE,\n    email      TEXT UNIQUE,\n    created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);', 'UNIQUE stops two students from sharing an email.'],
      ['Create courses and the enrollments junction table.', 'CREATE TABLE courses (\n    course_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    title     TEXT NOT NULL\n);\nCREATE TABLE enrollments (\n    student_id INT REFERENCES students(student_id),\n    course_id  INT REFERENCES courses(course_id),\n    PRIMARY KEY (student_id, course_id)\n);', 'This models the many-to-many relationship.'],
      ['Insert data and get the new ids back.', 'INSERT INTO students (full_name, email) VALUES\n (\'Asha Rao\', \'asha@school.in\'), (\'Kiran Reddy\', NULL)\nRETURNING student_id, full_name;', 'Kiran has no email, so the value is NULL.'],
      ['Explore NULL behaviour.', 'SELECT full_name, COALESCE(email, \'not given\') AS email FROM students;\nSELECT COUNT(*) AS all_rows, COUNT(email) AS with_email FROM students;', 'COUNT(email) skips the NULL.'],
      ['Describe the table and check its size.', '\\d students\nSELECT pg_size_pretty(pg_total_relation_size(\'students\'));', '\\d shows the identity default, the primary key and the unique index.']
    ]
  },
  examples: [
    {
      title: 'NULL in the Practice Lab sample database',
      code: 'SELECT first_name, manager_id\nFROM employees\nWHERE manager_id IS NULL\nORDER BY first_name;',
      out: ' first_name | manager_id\n------------+-----------\n Aarav      |\n Kabir      |\n Meera      |\n Rohan      |\n(4 rows)',
      explanation: 'Employees with no manager have manager_id NULL. Writing manager_id = NULL would return no rows at all.',
      run: true
    },
    {
      title: 'COALESCE gives a friendly default',
      code: 'SELECT first_name, COALESCE(manager_id, 0) AS manager\nFROM employees\nORDER BY emp_id\nLIMIT 4;',
      out: ' first_name | manager\n------------+--------\n Aarav      |       0\n Diya       |     101\n Kabir      |       0\n Ananya     |     103\n(4 rows)',
      explanation: 'COALESCE returns the first non-null value, so missing managers show as 0.',
      run: true
    }
  ],
  best: [
    'Use NUMERIC for money, TIMESTAMPTZ for events and TEXT for most strings.',
    'Give every table a primary key, preferably an identity column or UUID.',
    'Use lower_snake_case names and never quote identifiers.',
    'Test for missing values with IS NULL / IS NOT NULL, and show defaults with COALESCE.',
    'Put repeated rules in domains so they live in one place.',
    'Use schemas to group objects and grant permissions by group.'
  ],
  mistakes: [
    'Storing money in REAL or DOUBLE PRECISION and getting rounding errors.',
    'Writing WHERE phone = NULL, which never matches anything.',
    'Using TIMESTAMP without time zone for events from users in different time zones.',
    'Expecting identity or serial numbers to be gap-free.',
    'Creating tables with quoted mixed-case names like "StudentName".',
    'Putting a list that you must search and join on into an array or JSONB instead of its own table.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Choose the best type for: Aadhaar number, account balance, login time, is_verified, product attributes, hotel booking period.\n2. Predict the results: NULL = NULL, NULL IS NULL, 10 + NULL, FALSE AND NULL, TRUE OR NULL.\n3. Create a domain positive_qty that accepts only integers greater than zero, and use it in an order_items table.\n4. Create a hospital schema with patients and doctors tables and an appointments table that links both.\n5. Write a query on information_schema.columns that lists every nullable column in your school database.'
  },
  mini: {
    title: 'Mini project: a hostel management schema',
    objective: 'Use the right types, keys and rules for a real case.',
    requirements: [
      'Tables: students, rooms, allocations (which student stays in which room for which date range) and payments.',
      'Use identity keys, NUMERIC for fees, TIMESTAMPTZ for payment time and DATERANGE for the stay.',
      'Use a domain for room numbers and an ENUM or CHECK for payment status.',
      'Add foreign keys with sensible ON DELETE actions and insert sample rows.'
    ],
    deliverable: 'hostel.sql with the schema, sample data and three queries that use COALESCE, IS NULL and a range overlap.'
  },
  takeaways: [
    'Cluster → databases → schemas → tables; search_path decides which schema an unqualified name uses.',
    'Pick types carefully: INTEGER/BIGINT, NUMERIC for money, TEXT, DATE, TIMESTAMPTZ, BOOLEAN, UUID.',
    'JSONB, arrays, ranges and enums solve special problems; domains add reusable rules.',
    'NULL means unknown; use IS NULL, COALESCE and NULLIF, and remember aggregates skip NULLs.',
    'Identity columns generate ids; primary and foreign keys protect relationships.'
  ],
  quickRef: [
    'id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY',
    'price NUMERIC(10,2) · created_at TIMESTAMPTZ DEFAULT now()',
    'col IS NULL · COALESCE(col, \'n/a\') · x / NULLIF(y, 0)',
    'data->>\'key\' · data @> \'{"k": 1}\' · \'tag\' = ANY(tags) · r1 && r2',
    'REFERENCES parent(id) ON DELETE CASCADE | SET NULL | RESTRICT'
  ],
  refs: [
    ['Data types', 'https://www.postgresql.org/docs/current/datatype.html'],
    ['Schemas', 'https://www.postgresql.org/docs/current/ddl-schemas.html'],
    ['Identity columns', 'https://www.postgresql.org/docs/current/ddl-identity-columns.html'],
    ['JSON types', 'https://www.postgresql.org/docs/current/datatype-json.html'],
    ['Comparison functions and NULL', 'https://www.postgresql.org/docs/current/functions-comparison.html']
  ],
  quiz: [
    ['Which type should store an account balance in rupees and paise?', ['REAL', 'DOUBLE PRECISION', 'NUMERIC(12,2)', 'TEXT'], 2, 'NUMERIC is exact. Floating-point types can introduce rounding errors.'],
    ['What does NULL = NULL return?', ['true', 'false', 'NULL (unknown)', 'An error'], 2, 'Comparing two unknown values gives unknown. Use IS NULL instead.'],
    ['Which declaration is the SQL-standard way to auto-generate ids?', ['id SERIAL', 'id INT AUTO_INCREMENT', 'id INT GENERATED ALWAYS AS IDENTITY', 'id INT DEFAULT random()'], 2, 'Identity columns are the standard; SERIAL is an older PostgreSQL shortcut and AUTO_INCREMENT is MySQL.'],
    ['What is a schema in PostgreSQL?', ['A backup file', 'A named folder of objects inside a database', 'A type of index', 'Another word for a row'], 1, 'Schemas group tables, views and functions inside one database.'],
    ['How do you model a many-to-many relationship between students and courses?', ['Put an array of courses in students', 'Use a junction table with two foreign keys', 'Use one table for both', 'It cannot be modelled'], 1, 'A junction table such as enrollments links both sides with foreign keys.']
  ],

  skills: ['Choose correct data types', 'Handle NULL safely', 'Create keys and relationships', 'Use schemas and catalogs'],
  prereq: ['Module 02: a working PostgreSQL and psql'],
  analogy: 'A database is like a school building, schemas are the floors, tables are the classrooms and columns are the labelled seats. The data type is the shape of each seat: a seat made for a number will not take a name. NULL is an empty seat whose owner is unknown, not a student called "zero".',
  why: 'Wrong types and careless NULL handling cause real bugs: totals that are off by a paisa, reports that silently miss customers and duplicate ids. Interviewers almost always ask about NULL, NUMERIC versus float, primary versus foreign keys and identity columns.',
  workflow: {
    title: 'Designing one column',
    nodes: [
      ['meaning', 'Meaning', 'What does it store?', 'Business need', 'A clear name', 'Name the column after what it means, such as total_amount.'],
      ['type', 'Type', 'Pick the type', 'Kind of value', 'NUMERIC(10,2)', 'Exact money → NUMERIC; moment → TIMESTAMPTZ; flag → BOOLEAN.'],
      ['nulls', 'Missing values', 'Can it be unknown?', 'Business rule', 'NOT NULL or nullable', 'If a value is always required, add NOT NULL.'],
      ['default', 'Default', 'Automatic value?', 'Common case', 'DEFAULT now()', 'Defaults fill values the app does not send.'],
      ['rules', 'Rules', 'Valid values', 'Limits and formats', 'CHECK or domain', 'Make impossible values impossible.'],
      ['links', 'Links', 'Points elsewhere?', 'Relationship', 'REFERENCES parent', 'A foreign key keeps relationships correct.']
    ],
    explanation: 'For every column, decide its meaning, type, nullability, default, rules and links. Doing this carefully at the start prevents most data-quality problems.'
  },
  caseStudy: {
    title: 'The report that lost 300 customers',
    problem: 'A marketing report counted customers "not from Mumbai" and showed 300 fewer people than the CRM.',
    data: 'The query was WHERE city <> \'Mumbai\'. 300 customers had no city recorded (NULL).',
    steps: ['An analyst compared COUNT(*) with COUNT(city) and found the 300 NULLs.', 'They explained that NULL <> \'Mumbai\' is unknown, so those rows were dropped.', 'They rewrote the filter as WHERE city IS DISTINCT FROM \'Mumbai\'.', 'They added a data-quality task to collect missing cities.'],
    result: 'The report matched the CRM. IS DISTINCT FROM treats NULL as a normal comparable value.',
    limitations: 'Fixing the query hid the real issue for a while; the missing data also had to be collected.'
  },
  exercises: [
    { title: 'Three-valued logic', objective: 'Predict NULL results.', problem: 'What does SELECT FALSE AND NULL; return?', options: ['true', 'false', 'NULL', 'An error'], answer: 1, hints: ['If one side is false, AND is false regardless of the other.'], solution: ['FALSE AND anything is FALSE.'], explanation: 'TRUE AND NULL is NULL, but FALSE AND NULL is FALSE.' },
    { title: 'COUNT and NULL', objective: 'Know how aggregates treat NULL.', problem: 'A table has 10 rows; 3 have phone = NULL. What does COUNT(phone) return?', answer: 7, hints: ['COUNT(column) skips NULLs.'], solution: ['10 rows − 3 NULLs = 7.'], explanation: 'COUNT(*) would return 10.' },
    { title: 'Money type', type: 'Short answer', objective: 'Pick the exact type.', problem: 'Name the PostgreSQL type that stores exact decimals and is used for money.', accept: ['NUMERIC', 'numeric', 'DECIMAL', 'decimal'], hints: ['It is also called DECIMAL.'], solution: ['NUMERIC (or DECIMAL)'], explanation: 'NUMERIC(12,2) stores up to 12 digits with 2 after the decimal point.' },
    { title: 'JSONB operator', objective: 'Read a JSONB query.', problem: 'Which operator returns a JSONB field as text?', options: ['->', '->>', '@>', '&&'], answer: 1, hints: ['It has two arrows.'], solution: ['->> returns text; -> returns JSON.'], explanation: '@> tests containment and && tests range or array overlap.' }
  ],
  checks: [
    ['Which type stores an exact moment in time, adjusted for time zones?', ['DATE', 'TIMESTAMP', 'TIMESTAMPTZ', 'INTERVAL'], 2, 'TIMESTAMPTZ stores an absolute moment and displays it in the session time zone.'],
    ['What happens when you insert an enrollment for a student id that does not exist (with a foreign key)?', ['It is inserted', 'It fails with a foreign key error', 'The student is created', 'The id becomes NULL'], 1, 'Foreign keys enforce referential integrity.'],
    ['Which function returns the first non-null argument?', ['NULLIF', 'COALESCE', 'GREATEST', 'CAST'], 1, 'COALESCE(a, b, c) returns the first value that is not NULL.']
  ],
  cheat: ['INTEGER · BIGINT · NUMERIC(p,s) · TEXT · DATE · TIMESTAMPTZ · BOOLEAN · UUID · JSONB', 'IS NULL · COALESCE · NULLIF · IS DISTINCT FROM', 'GENERATED ALWAYS AS IDENTITY', 'PRIMARY KEY · REFERENCES · UNIQUE', 'cluster → database → schema → table'],
  next: 'Module 04 turns requirements into a good database design: ER diagrams, keys, relationship patterns, normalization, and design choices for real apps such as multi-tenant SaaS and audit history.'
};
