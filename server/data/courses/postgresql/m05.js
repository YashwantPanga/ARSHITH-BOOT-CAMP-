export default {
  n: 5,
  title: 'SQL Basics in PostgreSQL',
  description: 'DDL (CREATE, ALTER, DROP, TRUNCATE), DML (INSERT, UPDATE, DELETE with RETURNING), SELECT with filtering and operators, sorting and pagination, GROUP BY and HAVING, built-in string, number and date functions, CASE and conditional expressions, importing and exporting with COPY, UPSERT with ON CONFLICT, MERGE, set operations, and casting.',
  intro: 'SQL is the language you will use every day with PostgreSQL. It has two main parts. Data Definition Language (DDL) creates and changes the structure: tables, columns and constraints. Data Manipulation Language (DML) adds, changes, removes and reads the data itself. With a few dozen keywords you can answer almost any business question.\n\nSQL is declarative. You describe the result you want ("the five most expensive products"), not the steps to get it. PostgreSQL\'s planner decides how to find the rows. This makes SQL short and readable, but it also means you must think carefully about what you ask for: a missing WHERE in an UPDATE changes every row.\n\nIn this module you will practise every core statement on real data. Many examples run in the Practice Lab on this page, which uses a small sample company database with departments, employees, customers, products, orders and order_items. Type them, change them and see what happens.',
  objectives: [
    'Create, change and remove tables with CREATE, ALTER, DROP and TRUNCATE.',
    'Insert, update and delete rows safely, and use RETURNING to see the result.',
    'Filter with WHERE using comparison, logical, IN, BETWEEN, LIKE/ILIKE and IS NULL.',
    'Sort and paginate with ORDER BY, LIMIT, OFFSET and keyset pagination.',
    'Summarise with aggregate functions, GROUP BY and HAVING.',
    'Use built-in functions, CASE, COPY, UPSERT, MERGE, set operations and casts.'
  ],
  terms: [
    ['DDL', 'Data Definition Language: CREATE, ALTER, DROP, TRUNCATE; changes structure.'],
    ['DML', 'Data Manipulation Language: INSERT, UPDATE, DELETE, SELECT; works with rows.'],
    ['Predicate', 'A condition that is true, false or unknown, such as price > 100.'],
    ['Aggregate function', 'A function that summarises many rows into one value: COUNT, SUM, AVG, MIN, MAX.'],
    ['GROUP BY', 'Splits rows into groups so aggregates are calculated per group.'],
    ['HAVING', 'Filters groups after aggregation; WHERE filters rows before it.'],
    ['RETURNING', 'A PostgreSQL clause that returns the rows changed by INSERT, UPDATE or DELETE.'],
    ['UPSERT', 'Insert a row, or update it if it already exists: INSERT ... ON CONFLICT.'],
    ['COPY', 'A fast command to load rows from a file or export them to a file.'],
    ['CASE', 'A conditional expression that returns different values for different conditions.'],
    ['Cast', 'Converting a value to another type: CAST(x AS numeric) or x::numeric.'],
    ['Keyset pagination', 'Paging with WHERE id > last_seen_id instead of a large OFFSET.']
  ],
  diagramTitle: 'The logical order in which SELECT runs',
  ascii: '  You write:                         PostgreSQL logically runs:\n  SELECT  dept_id, AVG(salary)        1. FROM / JOIN    pick the tables\n  FROM    employees                    2. WHERE          keep matching rows\n  WHERE   hire_date >= \'2021-01-01\'    3. GROUP BY       make groups\n  GROUP BY dept_id                     4. HAVING         keep matching groups\n  HAVING  AVG(salary) > 60000          5. SELECT         compute the columns\n  ORDER BY 2 DESC                      6. DISTINCT       remove duplicates\n  LIMIT   3;                           7. ORDER BY       sort\n                                       8. LIMIT/OFFSET   cut the result',
  diagramExplain: 'SQL is written in one order but evaluated in another. WHERE runs before GROUP BY, so it cannot use aggregates; HAVING runs after grouping, so it can. Column aliases defined in SELECT can be used in ORDER BY but not in WHERE.',
  sections: [
    {
      h: '1. DDL: CREATE, ALTER, DROP and TRUNCATE',
      t: 'CREATE TABLE defines a table with its columns, types and constraints. IF NOT EXISTS skips the command when the table already exists, which is useful in setup scripts. ALTER TABLE changes an existing table: ADD COLUMN, DROP COLUMN, RENAME COLUMN, ALTER COLUMN ... TYPE, SET DEFAULT, SET NOT NULL and ADD CONSTRAINT.\n\nDROP TABLE removes the table and all its data permanently. If other objects depend on it, such as a view or a foreign key, PostgreSQL refuses unless you add CASCADE, which also drops the dependents; read the notice carefully before using it. TRUNCATE removes all rows very quickly but keeps the table, and RESTART IDENTITY resets the id counter. In PostgreSQL, DDL is transactional: you can run CREATE, ALTER and DROP inside BEGIN ... ROLLBACK and undo them, which few other databases allow.',
      code: 'CREATE TABLE IF NOT EXISTS employees_demo (\n    emp_id   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    name     TEXT NOT NULL,\n    salary   NUMERIC(10,2)\n);\n\nALTER TABLE employees_demo ADD COLUMN email TEXT;\nALTER TABLE employees_demo ALTER COLUMN salary SET DEFAULT 30000;\nALTER TABLE employees_demo RENAME COLUMN name TO full_name;\nALTER TABLE employees_demo ADD CONSTRAINT salary_positive CHECK (salary > 0);\n\nTRUNCATE employees_demo RESTART IDENTITY;\nDROP TABLE employees_demo;'
    },
    {
      h: '2. DML: INSERT, UPDATE, DELETE and RETURNING',
      t: 'INSERT INTO table (columns) VALUES (...) adds rows. Always list the columns, so the statement keeps working if someone adds a column later. One INSERT can add many rows, which is much faster than many single inserts. INSERT ... SELECT copies rows from a query.\n\nUPDATE table SET column = value WHERE condition changes rows, and DELETE FROM table WHERE condition removes them. The WHERE clause is everything: without it, every row is changed or deleted. A good habit is to write the SELECT with the same WHERE first, check the rows, then turn it into an UPDATE or DELETE, and to run risky changes inside a transaction.\n\nPostgreSQL adds RETURNING, which returns the affected rows. INSERT ... RETURNING id gives you new ids, UPDATE ... RETURNING shows new values and DELETE ... RETURNING shows what was removed, all in one round trip.',
      code: 'INSERT INTO products (product_id, name, category, price)\nVALUES (6, \'USB-C Hub\', \'Electronics\', 59)\nRETURNING product_id, name;\n\nUPDATE products\nSET price = price * 1.10\nWHERE category = \'Furniture\'\nRETURNING name, price;\n\nDELETE FROM products WHERE product_id = 6 RETURNING name;',
      out: ' product_id |   name\n------------+-----------\n          6 | USB-C Hub\n\n     name      | price\n---------------+-------\n Standing Desk | 548.9\n Ergo Chair    | 361.9\n\n   name\n-----------\n USB-C Hub'
    },
    {
      h: '3. SELECT, filtering and operators',
      t: 'SELECT lists the columns you want, FROM names the table and WHERE keeps only matching rows. Comparison operators are =, <> (or !=), <, <=, > and >=. Combine conditions with AND, OR and NOT, and use parentheses when you mix AND and OR, because AND binds tighter.\n\nUseful shortcuts: IN (\'a\', \'b\') matches any value in a list; BETWEEN 100 AND 500 includes both ends; LIKE matches patterns where % means any number of characters and _ means exactly one; ILIKE is PostgreSQL\'s case-insensitive LIKE; IS NULL and IS NOT NULL test for missing values. DISTINCT removes duplicate rows, and PostgreSQL\'s DISTINCT ON (col) keeps the first row for each value of col.\n\nGive columns readable names with AS, and compute new columns with expressions such as price * quantity AS line_total.',
      code: 'SELECT first_name, last_name, salary\nFROM employees\nWHERE dept_id IN (1, 2)\n  AND salary BETWEEN 60000 AND 90000\n  AND email LIKE \'%@arb.io\'\nORDER BY salary DESC;',
      out: ' first_name | last_name | salary\n------------+-----------+-------\n Diya       | Reddy     |  87000\n Vihaan     | Das       |  79000\n Kabir      | Mehta     |  64000\n(3 rows)'
    },
    {
      h: '4. Sorting and pagination',
      t: 'Rows have no guaranteed order unless you use ORDER BY. Sort by one or more columns, each ASC (the default) or DESC. NULLs sort last in ascending order and first in descending order by default; NULLS FIRST and NULLS LAST change that. You can sort by an alias or a column position, but names are clearer.\n\nLIMIT n returns at most n rows, and OFFSET m skips the first m rows; together they make pages: page 3 with 10 rows per page is LIMIT 10 OFFSET 20. The SQL-standard spelling is OFFSET 20 ROWS FETCH FIRST 10 ROWS ONLY. Always combine LIMIT with an ORDER BY that has a unique tie-breaker, such as ORDER BY created_at DESC, id DESC, or pages can repeat or skip rows.\n\nOFFSET gets slow on large tables because PostgreSQL still reads and throws away all skipped rows. Keyset pagination remembers the last row of the page and asks for rows after it: WHERE (created_at, id) < (last_created_at, last_id) ORDER BY created_at DESC, id DESC LIMIT 10. It stays fast however deep the user scrolls.',
      code: '-- second page of 3 products, most expensive first\nSELECT product_id, name, price\nFROM products\nORDER BY price DESC, product_id\nLIMIT 3 OFFSET 3;\n\n-- keyset pagination: products cheaper than the last one shown (329)\nSELECT product_id, name, price\nFROM products\nWHERE price < 329\nORDER BY price DESC\nLIMIT 3;',
      out: ' product_id |          name           | price\n------------+-------------------------+------\n          2 | Noise-Cancel Headphones |   249\n          5 | Python Crash Course     |    39\n(2 rows)'
    },
    {
      h: '5. Grouping and aggregation',
      t: 'Aggregate functions turn many rows into one value: COUNT(*) counts rows, COUNT(col) counts non-null values, COUNT(DISTINCT col) counts different values, and SUM, AVG, MIN and MAX do what their names say. PostgreSQL also has STRING_AGG(name, \', \') to join text and ARRAY_AGG to build arrays.\n\nGROUP BY splits rows into groups and calculates the aggregates per group: "total sales per city". Every column in SELECT must either be in GROUP BY or be inside an aggregate. HAVING filters whole groups after aggregation: "only cities with more than two orders". WHERE filters individual rows before grouping, so use WHERE whenever you can; it is faster because fewer rows are grouped.\n\nPostgreSQL also supports the FILTER clause, which applies a condition to one aggregate only: COUNT(*) FILTER (WHERE status = \'DELIVERED\'). It is a clean way to build several counts in one query.',
      code: 'SELECT d.dept_name,\n       COUNT(*)              AS employees,\n       ROUND(AVG(e.salary))  AS avg_salary,\n       MAX(e.salary)         AS top_salary\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nGROUP BY d.dept_name\nHAVING COUNT(*) >= 2\nORDER BY avg_salary DESC;',
      out: "  dept_name  | employees | avg_salary | top_salary\n-------------+-----------+------------+-----------\n Engineering |         3 |      88000 |      98000\n Sales       |         2 |      61000 |      64000\n Marketing   |         2 |      58000 |      61000\n(3 rows)"
    },
    {
      h: '6. Built-in functions',
      t: 'Text functions: UPPER, LOWER, INITCAP, LENGTH, TRIM, SUBSTRING, LEFT, RIGHT, REPLACE, SPLIT_PART, POSITION and CONCAT (or the || operator). Use them to clean and format data, for example LOWER(TRIM(email)) before comparing emails.\n\nNumber functions: ROUND(x, 2), CEIL, FLOOR, ABS, MOD, POWER and SQRT. Date and time functions: now() and CURRENT_DATE give the current moment and date; date_trunc(\'month\', ts) cuts a timestamp to the start of the month (perfect for monthly reports); EXTRACT(YEAR FROM d) and date_part pull out parts; AGE(d) gives the time between dates; and you can add intervals: CURRENT_DATE + INTERVAL \'7 days\'. to_char(ts, \'DD Mon YYYY\') formats dates and numbers as text.\n\nPostgreSQL has hundreds of functions. You do not need to remember them all; learn the common ones and use the documentation (or \\df in psql) for the rest.',
      code: 'SELECT UPPER(first_name) AS name_caps,\n       first_name || \' \' || last_name AS full_name,\n       LENGTH(email) AS email_len,\n       SPLIT_PART(email, \'@\', 2) AS domain\nFROM employees\nWHERE emp_id = 101;\n\nSELECT date_trunc(\'month\', TIMESTAMPTZ \'2026-03-14 10:30\') AS month_start,\n       EXTRACT(YEAR FROM DATE \'2026-03-14\') AS yr,\n       AGE(DATE \'2026-03-14\', DATE \'2005-04-12\') AS age,\n       to_char(DATE \'2026-03-14\', \'DD Mon YYYY\') AS pretty;',
      out: ' name_caps |  full_name   | email_len | domain\n-----------+--------------+-----------+--------\n AARAV     | Aarav Sharma |        12 | arb.io\n\n      month_start       |  yr  |          age           |   pretty\n------------------------+------+------------------------+-------------\n 2026-03-01 00:00:00+05:30 | 2026 | 20 years 11 mons 2 days | 14 Mar 2026'
    },
    {
      h: '7. CASE and conditional expressions',
      t: 'CASE returns different values for different conditions, like if-else inside a query. The searched form is CASE WHEN condition THEN value ... ELSE value END. Conditions are checked in order and the first true one wins, so put the most specific conditions first. Without ELSE, unmatched rows get NULL.\n\nCASE is used to label data (salary bands, grades), to sort in a custom order (ORDER BY CASE status WHEN \'PENDING\' THEN 1 ...), and inside aggregates to build pivot-style reports: SUM(CASE WHEN status = \'DELIVERED\' THEN total_amount ELSE 0 END).\n\nOther conditional helpers: COALESCE(a, b) returns the first non-null value, NULLIF(a, b) returns NULL when a equals b (useful to avoid division by zero), and GREATEST and LEAST pick the largest or smallest of several values.',
      code: 'SELECT first_name, salary,\n       CASE\n           WHEN salary >= 90000 THEN \'Senior\'\n           WHEN salary >= 65000 THEN \'Mid\'\n           ELSE \'Junior\'\n       END AS band\nFROM employees\nORDER BY salary DESC\nLIMIT 4;',
      out: ' first_name | salary |  band\n------------+--------+-------\n Aarav      |  98000 | Senior\n Diya       |  87000 | Mid\n Vihaan     |  79000 | Mid\n Meera      |  72000 | Mid\n(4 rows)'
    },
    {
      h: '8. Import and export with COPY',
      t: 'COPY moves data between a table and a file much faster than INSERT statements. COPY students FROM \'/path/students.csv\' WITH (FORMAT csv, HEADER true) loads a CSV file, and COPY (SELECT ...) TO \'/path/report.csv\' WITH (FORMAT csv, HEADER) exports query results.\n\nCOPY reads and writes files on the database server and needs special rights. When the file is on your own computer, use psql\'s \\copy, which has the same syntax but reads and writes files on the client side. \\copy is what most people use for everyday imports and exports.\n\nFor messy files, load them into a staging table with all TEXT columns first, clean and validate the data with SQL, then INSERT ... SELECT into the real table. This avoids a whole import failing because of one bad row.',
      code: '-- server-side (file on the database server)\nCOPY students (full_name, email) FROM \'/data/students.csv\' WITH (FORMAT csv, HEADER true);\n\n-- client-side from psql (file on your laptop)\n\\copy students (full_name, email) FROM \'students.csv\' WITH (FORMAT csv, HEADER true)\n\\copy (SELECT full_name, email FROM students ORDER BY full_name) TO \'students_export.csv\' WITH (FORMAT csv, HEADER true)'
    },
    {
      h: '9. UPSERT with ON CONFLICT, and MERGE',
      t: 'Often you want to insert a row, or update it if it already exists, for example when syncing a product catalogue. PostgreSQL does this atomically with INSERT ... ON CONFLICT. ON CONFLICT (sku) DO NOTHING skips duplicates. ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price updates the existing row, where EXCLUDED means the row you tried to insert. The conflict target must have a unique index or constraint.\n\nMERGE (PostgreSQL 15 and later) is the SQL-standard statement for synchronising a target table with a source. It can insert new rows, update matched rows and delete rows in one statement: WHEN MATCHED THEN UPDATE, WHEN NOT MATCHED THEN INSERT. PostgreSQL 17 added RETURNING to MERGE.\n\nUse ON CONFLICT for simple upserts by a unique key; it is safe under heavy concurrency. Use MERGE for batch synchronisation with several different actions.',
      code: 'CREATE TABLE catalog (sku TEXT PRIMARY KEY, name TEXT, price NUMERIC(10,2));\n\nINSERT INTO catalog (sku, name, price) VALUES (\'LP14\', \'Laptop Pro 14\', 1299)\nON CONFLICT (sku) DO UPDATE\n   SET price = EXCLUDED.price, name = EXCLUDED.name\nRETURNING sku, price;\n\nMERGE INTO catalog AS c\nUSING (VALUES (\'LP14\', \'Laptop Pro 14\', 1249), (\'HUB1\', \'USB-C Hub\', 59)) AS s(sku, name, price)\nON c.sku = s.sku\nWHEN MATCHED THEN UPDATE SET price = s.price\nWHEN NOT MATCHED THEN INSERT (sku, name, price) VALUES (s.sku, s.name, s.price);'
    },
    {
      h: '10. Set operations and casting',
      t: 'Set operations combine the results of two queries with the same number and types of columns. UNION returns rows from both and removes duplicates; UNION ALL keeps duplicates and is faster, so use it when duplicates are impossible or wanted. INTERSECT returns rows in both results, and EXCEPT returns rows in the first result but not the second, for example "customers who signed up but never ordered".\n\nCasting converts a value from one type to another. The standard form is CAST(\'2026-03-14\' AS DATE), and PostgreSQL\'s short form is \'2026-03-14\'::date. Casting is common when text arrives from files or forms, when dividing integers (7 / 2 is 3, but 7::numeric / 2 is 3.5), and when comparing a column with a value of another type. A cast that cannot succeed, such as \'abc\'::int, raises an error.',
      code: '-- customers who never placed an order\nSELECT customer_id FROM customers\nEXCEPT\nSELECT customer_id FROM orders;\n\nSELECT 7 / 2 AS int_division, 7::numeric / 2 AS exact, CAST(\'42\' AS INTEGER) + 1 AS answer;',
      out: ' customer_id\n-------------\n(0 rows)\n\n int_division |        exact        | answer\n--------------+---------------------+-------\n            3 | 3.5000000000000000  |     43'
    }
  ],
  lab: {
    title: 'Hands-on Lab 05: answer business questions with SQL',
    steps: [
      ['Open the Practice Lab (SQL tab). List all orders with their status and amount, newest first.', 'SELECT order_id, order_date, status, total_amount\nFROM orders\nORDER BY order_date DESC;', 'Dates stored as ISO text (YYYY-MM-DD) sort correctly.'],
      ['Find orders that are not cancelled and worth more than 300.', 'SELECT order_id, status, total_amount\nFROM orders\nWHERE status <> \'CANCELLED\' AND total_amount > 300;', 'Combine conditions with AND.'],
      ['Count orders per status.', 'SELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY status\nORDER BY orders DESC;', 'Each status becomes one group.'],
      ['Total revenue per customer city from delivered orders.', 'SELECT c.city, SUM(o.total_amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = \'DELIVERED\'\nGROUP BY c.city\nORDER BY revenue DESC;', 'WHERE filters rows before grouping.'],
      ['Label products by price band with CASE.', 'SELECT name, price,\n  CASE WHEN price >= 400 THEN \'Premium\' WHEN price >= 100 THEN \'Standard\' ELSE \'Budget\' END AS band\nFROM products\nORDER BY price DESC;', 'The first true WHEN wins.'],
      ['Practise a safe update: run it, check it, then reset the lab.', 'UPDATE products SET price = price - 10 WHERE category = \'Books\';\nSELECT name, price FROM products WHERE category = \'Books\';', 'The Practice Lab has a Reset data button to restore the sample tables.']
    ]
  },
  examples: [
    {
      title: 'Revenue per city from delivered orders',
      code: 'SELECT c.city, SUM(o.total_amount) AS revenue, COUNT(*) AS orders\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = \'DELIVERED\'\nGROUP BY c.city\nORDER BY revenue DESC;',
      out: '   city    | revenue | orders\n-----------+---------+-------\n Hyderabad |    1836 |      3\n(1 row)',
      explanation: 'Only delivered orders are kept (WHERE), grouped by city, summed and sorted. Arjun and Zoya both live in Hyderabad.',
      run: true
    },
    {
      title: 'Several counts in one query with FILTER',
      code: 'SELECT COUNT(*) AS all_orders,\n       COUNT(*) FILTER (WHERE status = \'DELIVERED\') AS delivered,\n       COUNT(*) FILTER (WHERE status = \'CANCELLED\') AS cancelled\nFROM orders;',
      out: ' all_orders | delivered | cancelled\n------------+-----------+----------\n          6 |         3 |         1\n(1 row)',
      explanation: 'FILTER applies a condition to one aggregate only, so one pass over the table gives several numbers.',
      run: true
    },
    {
      title: 'Products sorted by a custom rule with CASE',
      code: 'SELECT name, category\nFROM products\nORDER BY CASE category WHEN \'Books\' THEN 1 WHEN \'Electronics\' THEN 2 ELSE 3 END, name;',
      out: '          name           |  category\n-------------------------+------------\n Python Crash Course     | Books\n Laptop Pro 14           | Electronics\n Noise-Cancel Headphones | Electronics\n Ergo Chair              | Furniture\n Standing Desk           | Furniture\n(5 rows)',
      explanation: 'CASE in ORDER BY lets you sort in any business order, not just alphabetically.',
      run: true
    }
  ],
  best: [
    'Always list column names in INSERT statements.',
    'Write the SELECT first, then turn it into UPDATE or DELETE with the same WHERE.',
    'Use RETURNING to see exactly what an INSERT, UPDATE or DELETE changed.',
    'Filter with WHERE before grouping; use HAVING only for conditions on aggregates.',
    'Give every paginated query a unique tie-breaker in ORDER BY; prefer keyset pagination for deep pages.',
    'Use UNION ALL unless you really need duplicates removed.'
  ],
  mistakes: [
    'Running UPDATE or DELETE without WHERE and changing every row.',
    'Selecting a column that is neither grouped nor aggregated (ERROR: must appear in the GROUP BY clause).',
    'Putting an aggregate in WHERE instead of HAVING.',
    'Expecting rows in insertion order without ORDER BY.',
    'Using LIKE for case-insensitive search instead of ILIKE or LOWER().',
    'Dividing integers and losing the fraction (7 / 2 = 3).'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. List employees hired in 2021 or later, ordered by hire date.\n2. Show the number of employees and the total salary in each department, only for departments with a total above 120000.\n3. Show each product with its price after an 18% GST, rounded to 2 decimals.\n4. Find customers whose name starts with a letter between A and M (use LIKE or a comparison).\n5. Write an UPSERT that inserts a product by name or updates its price if the name already exists (assume name has a UNIQUE constraint).'
  },
  mini: {
    title: 'Mini project: monthly sales report',
    objective: 'Build a report that a manager can read.',
    requirements: [
      'Show total orders, delivered orders and revenue per month using date_trunc (cast the text date first).',
      'Add the best-selling product per month by quantity.',
      'Label each month as Good (revenue ≥ 1000) or Low with CASE.',
      'Export the result with \\copy to monthly_report.csv.'
    ],
    deliverable: 'report.sql with the queries and the exported CSV.'
  },
  takeaways: [
    'DDL changes structure (CREATE, ALTER, DROP, TRUNCATE); DML works with rows.',
    'Always use WHERE with UPDATE and DELETE, and check with RETURNING.',
    'SELECT runs FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
    'Aggregates, GROUP BY, HAVING and FILTER turn rows into reports.',
    'COPY, ON CONFLICT, MERGE, set operations and casts complete the everyday toolkit.'
  ],
  quickRef: [
    'INSERT INTO t (a, b) VALUES (...) RETURNING id;',
    'UPDATE t SET a = 1 WHERE id = 5 RETURNING *;  DELETE FROM t WHERE ... RETURNING *;',
    'WHERE x IN (...) · BETWEEN a AND b · ILIKE \'%abc%\' · IS NULL',
    'GROUP BY col HAVING COUNT(*) > 1 · COUNT(*) FILTER (WHERE ...)',
    'ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col · x::numeric'
  ],
  refs: [
    ['SELECT', 'https://www.postgresql.org/docs/current/sql-select.html'],
    ['INSERT and ON CONFLICT', 'https://www.postgresql.org/docs/current/sql-insert.html'],
    ['MERGE', 'https://www.postgresql.org/docs/current/sql-merge.html'],
    ['COPY', 'https://www.postgresql.org/docs/current/sql-copy.html'],
    ['Functions and operators', 'https://www.postgresql.org/docs/current/functions.html']
  ],
  quiz: [
    ['Which clause filters groups after aggregation?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters groups. WHERE filters rows before grouping.'],
    ['What does UPDATE products SET price = 0; do?', ['Updates one row', 'Updates every row', 'Fails without WHERE', 'Updates nothing'], 1, 'Without WHERE, every row is updated.'],
    ['In INSERT ... ON CONFLICT (sku) DO UPDATE SET price = EXCLUDED.price, what is EXCLUDED?', ['The old row', 'The row you tried to insert', 'A deleted row', 'A table name'], 1, 'EXCLUDED holds the values from the insert that hit the conflict.'],
    ['Which operator is case-insensitive pattern matching in PostgreSQL?', ['LIKE', 'ILIKE', '=', 'SIMILAR'], 1, 'ILIKE ignores case.'],
    ['Why is keyset pagination faster than large OFFSET values?', ['It caches pages', 'It does not read and discard all skipped rows', 'It uses less memory per row', 'It sorts randomly'], 1, 'OFFSET still reads the skipped rows; keyset jumps straight to rows after the last one seen.']
  ],

  skills: ['Write DDL and DML', 'Filter, sort and paginate', 'Build aggregate reports', 'Use UPSERT, MERGE, COPY and CASE'],
  prereq: ['Module 03: tables and types', 'Module 04: basic design and joins'],
  analogy: 'SQL is like ordering food at a restaurant. You say what you want ("two masala dosas, less spicy"), not how the kitchen should cook it. WHERE is your filter, ORDER BY is the order the plates arrive, GROUP BY is the bill split by table, and the planner is the head chef deciding the fastest way to prepare everything.',
  why: 'These statements are used in every application and every report. Backend developers write them in code, analysts write them all day, and nearly every technical interview includes SQL questions on GROUP BY, HAVING, NULL, pagination and UPSERT.',
  workflow: {
    title: 'How PostgreSQL evaluates a grouped query',
    nodes: [
      ['from', 'FROM', 'Pick the tables', 'employees JOIN departments', 'Joined rows', 'Tables are read and joined first.'],
      ['where', 'WHERE', 'Filter rows', 'hire_date >= 2021', 'Fewer rows', 'Rows that do not match are dropped before grouping.'],
      ['group', 'GROUP BY', 'Make groups', 'dept_name', 'One group per department', 'Rows with the same value form a group.'],
      ['having', 'HAVING', 'Filter groups', 'COUNT(*) >= 2', 'Fewer groups', 'Conditions on aggregates are checked here.'],
      ['select', 'SELECT', 'Compute columns', 'AVG(salary) AS avg_salary', 'Result columns', 'Expressions and aliases are calculated.'],
      ['order', 'ORDER BY / LIMIT', 'Sort and cut', 'avg_salary DESC LIMIT 3', 'Final result', 'The result is sorted and limited last.']
    ],
    explanation: 'Remembering this order explains most SQL errors: why WHERE cannot use aggregates or SELECT aliases, and why ORDER BY can use both.'
  },
  caseStudy: {
    title: 'The DELETE that emptied a table',
    problem: 'A support engineer meant to delete one test customer but ran DELETE FROM customers; in production and removed 40,000 rows.',
    data: 'The WHERE clause was on the next line and was not selected when the engineer ran the highlighted text in a GUI tool.',
    steps: ['The team restored the table from the nightly backup plus WAL replay (Module 14).', 'They changed the habit: risky changes run inside BEGIN, are checked with RETURNING or a SELECT count, and only then COMMIT.', 'They gave support staff a role without DELETE rights on core tables.', 'They enabled statement logging for DDL and DML on production.'],
    result: 'Data was recovered within an hour, and no similar incident happened again.',
    limitations: 'Recovery worked only because backups and WAL archiving were in place.'
  },
  exercises: [
    { title: 'WHERE or HAVING?', objective: 'Pick the right filter.', problem: 'You want departments whose average salary is above 70000. Which clause holds the condition AVG(salary) > 70000?', options: ['WHERE', 'HAVING', 'ORDER BY', 'SELECT'], answer: 1, hints: ['The condition uses an aggregate.'], solution: ['Conditions on aggregates go in HAVING.'], explanation: 'WHERE runs before groups exist.' },
    { title: 'Pagination maths', objective: 'Compute OFFSET.', problem: 'With 20 rows per page, what OFFSET gives page 4?', answer: 60, hints: ['Pages 1 to 3 are skipped.'], solution: ['3 pages × 20 rows = 60.'], explanation: 'OFFSET = (page − 1) × page size.' },
    { title: 'Integer division', objective: 'Predict casts.', problem: 'What does SELECT 9 / 4; return in PostgreSQL?', answer: 2, hints: ['Both are integers.'], solution: ['Integer division drops the fraction: 2.'], explanation: 'Use 9::numeric / 4 for 2.25.' },
    { title: 'Name the clause', type: 'Short answer', objective: 'Recall PostgreSQL extras.', problem: 'Which keyword makes INSERT, UPDATE or DELETE return the changed rows?', accept: ['RETURNING', 'returning'], hints: ['It starts with RETURN.'], solution: ['RETURNING'], explanation: 'INSERT ... RETURNING id is the standard way to get new ids.' }
  ],
  checks: [
    ['What does COUNT(*) FILTER (WHERE status = \'PAID\') count?', ['All rows', 'Only rows with status PAID', 'Distinct statuses', 'NULL rows'], 1, 'FILTER limits one aggregate to rows matching its condition.'],
    ['Which set operation keeps duplicates?', ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'], 1, 'UNION removes duplicates; UNION ALL keeps every row.'],
    ['Which psql command loads a CSV file from your own laptop?', ['COPY', '\\copy', 'IMPORT', 'LOAD DATA'], 1, '\\copy reads the file on the client side; COPY reads it on the server.']
  ],
  cheat: ['FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'RETURNING · ON CONFLICT · MERGE', 'LIKE % _ · ILIKE · IN · BETWEEN · IS NULL', 'COUNT SUM AVG MIN MAX · FILTER · STRING_AGG', 'UNION ALL · EXCEPT · x::type'],
  next: 'Module 06 goes further: joins of every kind and LATERAL, subqueries, CTEs and recursion, window functions, advanced aggregation, JSONB queries, arrays and ranges, full text search and fuzzy search.'
};
