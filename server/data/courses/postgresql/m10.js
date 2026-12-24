export default {
  n: 10,
  title: 'Functions, Procedures and Triggers',
  description: 'PL/pgSQL syntax and control flow, SQL and PL/pgSQL functions (scalar, set-returning, volatility), procedures with transaction control, DML triggers (BEFORE, AFTER, INSTEAD OF, row and statement level, transition tables), event triggers, LISTEN and NOTIFY, PL/Python and other languages, custom aggregates and operators, extension basics, audit trigger patterns, and how to choose the right routine.',
  intro: 'So far you have sent SQL from outside the database. PostgreSQL can also run code inside the server. Functions return values and can be used in queries, procedures run multi-step jobs and can commit transactions, and triggers run automatically when rows change. Putting the right logic close to the data makes it faster, consistent for every application and impossible to skip.\n\nThe main language for server-side code is PL/pgSQL, a procedural language that adds variables, IF, loops and error handling to SQL. PostgreSQL also supports plain SQL functions, and through extensions languages such as PL/Python, PL/Perl and PL/v8 (JavaScript).\n\nIn this module you will write functions and procedures, build triggers that keep timestamps up to date and record an audit trail, react to schema changes with event triggers, send notifications to applications with LISTEN/NOTIFY, and learn when database code is a good idea and when it belongs in the application instead.',
  objectives: [
    'Write PL/pgSQL blocks with variables, IF, CASE, loops and exception handling.',
    'Create SQL and PL/pgSQL functions, including set-returning functions, and mark their volatility.',
    'Create procedures that control transactions and call them with CALL.',
    'Build BEFORE, AFTER and INSTEAD OF triggers at row and statement level, with transition tables.',
    'Use event triggers and LISTEN/NOTIFY.',
    'Implement an audit trail and choose between functions, procedures, triggers and application code.'
  ],
  terms: [
    ['Function', 'A named routine that takes arguments and returns a value or a set of rows; used inside SQL.'],
    ['Procedure', 'A routine called with CALL that returns nothing by default and can COMMIT or ROLLBACK.'],
    ['PL/pgSQL', 'PostgreSQL\'s procedural language: SQL plus variables, conditions, loops and exceptions.'],
    ['DO block', 'An anonymous PL/pgSQL block that runs once, without creating a function.'],
    ['Volatility', 'IMMUTABLE, STABLE or VOLATILE: tells the planner whether results can change.'],
    ['Trigger', 'A function that runs automatically when rows are inserted, updated or deleted.'],
    ['NEW / OLD', 'Record variables in a row trigger holding the new and old versions of the row.'],
    ['Transition table', 'In a statement-level trigger, a table of all rows changed by the statement.'],
    ['INSTEAD OF trigger', 'A trigger on a view that performs the change in place of the view write.'],
    ['Event trigger', 'A trigger that fires on DDL events such as CREATE or DROP.'],
    ['LISTEN / NOTIFY', 'A built-in publish-subscribe channel between sessions.'],
    ['SECURITY DEFINER', 'Runs a function with the rights of its owner instead of the caller.']
  ],
  diagramTitle: 'Where server-side code runs during a write',
  ascii: '  UPDATE products SET price = 499 WHERE product_id = 3;\n          |\n          v\n  BEFORE STATEMENT triggers   (once per statement)\n          |\n          v   for each affected row:\n  BEFORE ROW trigger  -> can change NEW (e.g. set updated_at) or skip the row\n          |\n  row is written, constraints checked\n          |\n  AFTER ROW trigger   -> sees final NEW/OLD (e.g. write audit log)\n          |\n          v\n  AFTER STATEMENT triggers   (can read transition tables of all changed rows)\n          |\n  COMMIT -> NOTIFY messages are delivered to listeners',
  diagramExplain: 'BEFORE row triggers can modify or reject a row before it is written. AFTER row triggers see the final row and are used for side effects such as auditing. Statement-level triggers run once per statement, and NOTIFY messages are sent only when the transaction commits.',
  sections: [
    {
      h: '1. PL/pgSQL syntax and control flow',
      t: 'A PL/pgSQL block has an optional DECLARE section for variables, then BEGIN ... END with statements. Variables have SQL types: total NUMERIC := 0;. Assign with :=, and fill variables from queries with SELECT ... INTO var. You can declare a variable with the type of a column using table.column%TYPE, or a whole row with table%ROWTYPE.\n\nControl flow looks like other languages: IF ... THEN ... ELSIF ... ELSE ... END IF; CASE; LOOP ... EXIT WHEN ... END LOOP; WHILE; FOR i IN 1..10 LOOP; and FOR rec IN SELECT ... LOOP to iterate over query results. RAISE NOTICE prints messages for debugging, and RAISE EXCEPTION stops with an error.\n\nErrors are handled with an EXCEPTION section: BEGIN ... EXCEPTION WHEN unique_violation THEN ... END. A DO block runs a piece of PL/pgSQL once without creating a function, which is handy for one-off maintenance scripts.',
      code: 'DO $$\nDECLARE\n    total_salary NUMERIC := 0;\n    rec          RECORD;\nBEGIN\n    FOR rec IN SELECT first_name, salary FROM employees WHERE dept_id = 1 LOOP\n        total_salary := total_salary + rec.salary;\n        RAISE NOTICE \'% earns %\', rec.first_name, rec.salary;\n    END LOOP;\n\n    IF total_salary > 250000 THEN\n        RAISE NOTICE \'Engineering payroll is high: %\', total_salary;\n    ELSE\n        RAISE NOTICE \'Engineering payroll: %\', total_salary;\n    END IF;\nEND $$;',
      out: 'NOTICE:  Aarav earns 98000\nNOTICE:  Diya earns 87000\nNOTICE:  Vihaan earns 79000\nNOTICE:  Engineering payroll is high: 264000'
    },
    {
      h: '2. SQL and PL/pgSQL functions',
      t: 'CREATE FUNCTION name(arguments) RETURNS type LANGUAGE ... AS $$ body $$. A SQL function contains one or more SQL statements and returns the result of the last one; simple SQL functions can even be inlined into the calling query. PL/pgSQL functions allow variables, conditions and loops. Dollar quoting ($$ ... $$) avoids escaping single quotes inside the body.\n\nFunctions can return a single value (RETURNS numeric), a row, or many rows: RETURNS TABLE (col type, ...) or RETURNS SETOF type, which you use in FROM like a table. Arguments can have defaults, and OUT parameters return several values.\n\nMark volatility honestly. IMMUTABLE means the same inputs always give the same output and touch no tables (pure calculations); only IMMUTABLE functions can be used in index expressions. STABLE means the result does not change within one statement (reads tables, uses now()). VOLATILE (the default) can change at any time or has side effects (random(), inserts). Correct labels let the planner optimise; wrong ones cause wrong results.',
      code: 'CREATE FUNCTION gst_amount(price NUMERIC, rate NUMERIC DEFAULT 0.18)\nRETURNS NUMERIC\nLANGUAGE sql IMMUTABLE\nAS $$ SELECT round(price * rate, 2) $$;\n\nCREATE FUNCTION dept_employees(p_dept INT)\nRETURNS TABLE (emp_name TEXT, salary NUMERIC)\nLANGUAGE sql STABLE\nAS $$\n    SELECT first_name || \' \' || last_name, salary\n    FROM employees WHERE dept_id = p_dept ORDER BY salary DESC\n$$;\n\nSELECT gst_amount(1200) AS gst;\nSELECT * FROM dept_employees(2);',
      out: '  gst\n--------\n 216.00\n\n   emp_name    | salary\n---------------+-------\n Kabir Mehta   |  64000\n Ananya Iyer   |  58000'
    },
    {
      h: '3. Procedures and transaction control',
      t: 'Procedures (PostgreSQL 11+) are created with CREATE PROCEDURE and run with CALL. Unlike functions, they are not used inside SELECT and, importantly, they can COMMIT and ROLLBACK inside their body when called outside an explicit transaction block. This makes them right for long batch jobs: archive old orders in chunks of 10,000 rows and commit after each chunk, so locks are short and progress is kept if the job stops.\n\nProcedures can have INOUT parameters to return values. Use them for maintenance tasks, data loading, and business operations made of several steps.\n\nA function always runs inside the caller\'s transaction and cannot commit; if any statement fails, the whole function\'s work is rolled back with the transaction.',
      code: 'CREATE PROCEDURE archive_old_orders(cutoff DATE, batch INT DEFAULT 10000)\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    moved INT;\nBEGIN\n    LOOP\n        WITH batch_rows AS (\n            DELETE FROM orders\n            WHERE order_id IN (SELECT order_id FROM orders WHERE order_date < cutoff LIMIT batch)\n            RETURNING *\n        )\n        INSERT INTO orders_archive SELECT * FROM batch_rows;\n        GET DIAGNOSTICS moved = ROW_COUNT;\n        COMMIT;                      -- keep each batch\n        EXIT WHEN moved = 0;\n    END LOOP;\nEND $$;\n\nCALL archive_old_orders(\'2023-01-01\');'
    },
    {
      h: '4. DML triggers',
      t: 'A trigger connects a trigger function to a table event. The function is written in PL/pgSQL, returns type trigger, and can read special variables: NEW (the new row for INSERT/UPDATE), OLD (the old row for UPDATE/DELETE), TG_OP (\'INSERT\', \'UPDATE\', \'DELETE\') and TG_TABLE_NAME.\n\nTiming: BEFORE triggers run before the row is written and can change NEW (for example, set updated_at = now() or normalise an email to lower case) or return NULL to skip the row. AFTER triggers run after the row is written and are used for side effects such as writing an audit log or updating a summary. INSTEAD OF triggers on views perform the real change themselves. Level: FOR EACH ROW runs once per affected row; FOR EACH STATEMENT runs once per statement, even if it changes no rows.\n\nStatement-level AFTER triggers can use transition tables (REFERENCING NEW TABLE AS new_rows), which give all changed rows at once, much faster than one trigger call per row for bulk changes. WHEN conditions limit when a trigger fires: WHEN (OLD.price IS DISTINCT FROM NEW.price).',
      code: 'CREATE FUNCTION set_updated_at() RETURNS trigger\nLANGUAGE plpgsql AS $$\nBEGIN\n    NEW.updated_at := now();\n    RETURN NEW;\nEND $$;\n\nALTER TABLE products ADD COLUMN updated_at TIMESTAMPTZ DEFAULT now();\n\nCREATE TRIGGER products_set_updated_at\nBEFORE UPDATE ON products\nFOR EACH ROW\nEXECUTE FUNCTION set_updated_at();\n\nUPDATE products SET price = 279 WHERE product_id = 2 RETURNING name, price, updated_at;'
    },
    {
      h: '5. Event triggers',
      t: 'Event triggers fire on database-level events, mainly DDL: ddl_command_start, ddl_command_end, sql_drop and table_rewrite. They run for the whole database, not one table, and only superusers can create them.\n\nCommon uses are logging every schema change with who did it and when, blocking dangerous commands in production (for example, refuse DROP TABLE outside a maintenance window), and keeping extra metadata up to date. Inside an event trigger function, pg_event_trigger_ddl_commands() describes what was created or changed, and pg_event_trigger_dropped_objects() lists dropped objects.\n\nUse event triggers carefully: a buggy one can block all DDL. You can disable them with ALTER EVENT TRIGGER ... DISABLE.',
      code: 'CREATE TABLE ddl_log (at TIMESTAMPTZ DEFAULT now(), username TEXT, command TEXT, object TEXT);\n\nCREATE FUNCTION log_ddl() RETURNS event_trigger\nLANGUAGE plpgsql AS $$\nDECLARE r RECORD;\nBEGIN\n    FOR r IN SELECT * FROM pg_event_trigger_ddl_commands() LOOP\n        INSERT INTO ddl_log (username, command, object)\n        VALUES (current_user, r.command_tag, r.object_identity);\n    END LOOP;\nEND $$;\n\nCREATE EVENT TRIGGER track_ddl ON ddl_command_end EXECUTE FUNCTION log_ddl();'
    },
    {
      h: '6. LISTEN and NOTIFY',
      t: 'PostgreSQL has a simple built-in messaging system. A session runs LISTEN channel_name; any session can send NOTIFY channel_name, \'payload\' or SELECT pg_notify(\'channel\', \'payload\'). Every listening connection receives the message. Notifications are transactional: they are delivered only when the sending transaction commits, and never if it rolls back.\n\nA trigger that calls pg_notify after an insert can tell an application "a new order arrived" immediately, without the application polling the table every second. This is used for live dashboards, cache invalidation and waking up background workers.\n\nLimits: payloads are short (under 8,000 bytes), so send an id and let the listener read details; messages are lost if no one is listening; and they are not stored. For guaranteed delivery, keep the work in a table (a job queue) and use NOTIFY only as a wake-up signal.',
      code: '-- session A (an app or psql)\nLISTEN new_orders;\n\n-- a trigger sends the order id after each insert\nCREATE FUNCTION notify_new_order() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n    PERFORM pg_notify(\'new_orders\', NEW.order_id::text);\n    RETURN NEW;\nEND $$;\n\nCREATE TRIGGER orders_notify AFTER INSERT ON orders\nFOR EACH ROW EXECUTE FUNCTION notify_new_order();\n\n-- session A then receives:\n-- Asynchronous notification "new_orders" with payload "1007" received from server process with PID 4821.'
    },
    {
      h: '7. Other languages: PL/Python, PL/Perl and more',
      t: 'Besides SQL and PL/pgSQL, PostgreSQL can run functions written in other languages through extensions. PL/Python (plpython3u) lets you use Python and its libraries for text processing or calculations; PL/Perl is strong for text; PL/v8 runs JavaScript; and the community offers PL/R, PL/Java and PL/Rust.\n\nLanguages ending in u, such as plpython3u, are untrusted: they can access files and the network, so only superusers can create functions in them. Trusted languages (plpgsql, plperl) run in a restricted sandbox.\n\nMost database logic is best in SQL or PL/pgSQL. Use other languages when they clearly simplify a task, and remember that every extension must be installed and maintained on every server, including replicas and managed cloud services, many of which support only a limited set.',
      code: 'CREATE EXTENSION IF NOT EXISTS plpython3u;\n\nCREATE FUNCTION slugify(title TEXT) RETURNS TEXT\nLANGUAGE plpython3u IMMUTABLE AS $$\nimport re\nreturn re.sub(r\'[^a-z0-9]+\', \'-\', title.lower()).strip(\'-\')\n$$;\n\nSELECT slugify(\'Learn PostgreSQL: Triggers & Functions!\');',
      out: '              slugify\n------------------------------------\n learn-postgresql-triggers-functions'
    },
    {
      h: '8. Custom aggregates, operators, types and extensions',
      t: 'PostgreSQL is extensible at every level. You can create your own aggregate functions with CREATE AGGREGATE, by giving a state transition function and an optional final function; for example, a product() aggregate that multiplies values, or a weighted average. Custom operators (CREATE OPERATOR) attach a symbol to a function, and custom types (CREATE TYPE) define new data structures.\n\nWhen you have a set of related objects to share across databases, package them as an extension: a control file with metadata and a SQL script, installed with CREATE EXTENSION and upgraded with ALTER EXTENSION ... UPDATE. Many popular features, such as PostGIS, pg_trgm and pgcrypto, are extensions built this way, some with C code for speed.\n\nFor most applications, the built-in features are enough. Custom aggregates and operators are worth it when the same calculation appears in many queries and reads more clearly as one word.',
      code: 'CREATE FUNCTION mul_state(acc NUMERIC, val NUMERIC) RETURNS NUMERIC\nLANGUAGE sql IMMUTABLE AS $$ SELECT acc * val $$;\n\nCREATE AGGREGATE product(NUMERIC) (\n    SFUNC = mul_state,\n    STYPE = NUMERIC,\n    INITCOND = \'1\'\n);\n\n-- compound growth from monthly growth factors\nSELECT round(product(1 + growth_pct / 100), 4) AS total_growth\nFROM (VALUES (5), (3), (-2), (4)) AS m(growth_pct);',
      out: ' total_growth\n--------------\n       1.1023\n(1 row)'
    },
    {
      h: '9. Audit trigger patterns',
      t: 'Many systems must record who changed what and when: banking, healthcare, HR and anything with compliance rules. A generic audit trigger writes one row per change into an audit table with the table name, operation, timestamp, database user, and the old and new rows as JSONB (to_jsonb(OLD), to_jsonb(NEW)). One trigger function can serve every table.\n\nTo know the real end user (not just the shared application login), the application can set a session variable at the start of each request, such as SET LOCAL app.user_id = \'42\', and the trigger reads it with current_setting(\'app.user_id\', true).\n\nKeep the audit table append-only: revoke UPDATE and DELETE on it from everyone except a maintenance role, and partition it by month (Module 12) so old history can be archived. For very high volumes, logical decoding or the pgAudit extension may be better than triggers.',
      code: 'CREATE TABLE audit_log (\n    audit_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    table_name TEXT NOT NULL,\n    operation  TEXT NOT NULL,\n    changed_by TEXT NOT NULL DEFAULT current_user,\n    app_user   TEXT DEFAULT current_setting(\'app.user_id\', true),\n    changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n    old_row    JSONB,\n    new_row    JSONB\n);\n\nCREATE FUNCTION audit_changes() RETURNS trigger\nLANGUAGE plpgsql SECURITY DEFINER AS $$\nBEGIN\n    INSERT INTO audit_log (table_name, operation, old_row, new_row)\n    VALUES (TG_TABLE_NAME, TG_OP,\n            CASE WHEN TG_OP IN (\'UPDATE\',\'DELETE\') THEN to_jsonb(OLD) END,\n            CASE WHEN TG_OP IN (\'INSERT\',\'UPDATE\') THEN to_jsonb(NEW) END);\n    RETURN NULL;   -- AFTER trigger: return value ignored\nEND $$;\n\nCREATE TRIGGER employees_audit\nAFTER INSERT OR UPDATE OR DELETE ON employees\nFOR EACH ROW EXECUTE FUNCTION audit_changes();'
    },
    {
      h: '10. Choosing a routine: function, procedure, trigger or application code?',
      t: 'Use a function for a reusable calculation or query that returns a value or rows, especially one used inside SQL (formatting, pricing rules, permission checks). Use a procedure for multi-step jobs that need to commit along the way, such as batch archiving. Use a trigger for rules that must run whenever data changes, no matter who changes it: timestamps, audit logs, derived totals, enforcing complex cross-row rules.\n\nKeep business workflows that call external services (payments, emails, APIs) in the application, not in the database; the database should not wait on the network inside a transaction. Avoid hiding too much logic in triggers: chains of triggers that fire other triggers are hard to debug and make simple statements slow.\n\nWhatever you put in the database, keep it in version control and deploy it with migrations like any other code, and write tests for it.',
      table: [
        ['Need', 'Best choice'],
        ['Reusable calculation used in queries', 'SQL or PL/pgSQL function (with correct volatility)'],
        ['Return a set of rows with parameters', 'Set-returning function (RETURNS TABLE)'],
        ['Long batch job that commits in chunks', 'Procedure (CALL)'],
        ['Always set updated_at, audit every change', 'BEFORE / AFTER row trigger'],
        ['Write through a complex view', 'INSTEAD OF trigger'],
        ['Track schema changes', 'Event trigger'],
        ['Call payment gateways, send emails', 'Application code (outside the transaction)']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 10: functions and triggers (on your own PostgreSQL)',
    steps: [
      ['Create a pricing function and use it in a query.', 'CREATE FUNCTION price_with_gst(price NUMERIC) RETURNS NUMERIC\nLANGUAGE sql IMMUTABLE AS $$ SELECT round(price * 1.18, 2) $$;\n\nSELECT name, price, price_with_gst(price) FROM products;', 'IMMUTABLE is correct because the result depends only on the input.'],
      ['Create a set-returning function.', 'CREATE FUNCTION orders_of(p_customer INT)\nRETURNS TABLE (order_id INT, status TEXT, total NUMERIC)\nLANGUAGE sql STABLE AS $$\n  SELECT order_id, status, total_amount FROM orders WHERE customer_id = p_customer ORDER BY order_date\n$$;\nSELECT * FROM orders_of(1);', 'Use it in FROM like a table.'],
      ['Add an updated_at trigger.', 'ALTER TABLE customers ADD COLUMN updated_at TIMESTAMPTZ DEFAULT now();\nCREATE FUNCTION touch() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN NEW.updated_at := now(); RETURN NEW; END $$;\nCREATE TRIGGER customers_touch BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION touch();\nUPDATE customers SET city = \'Pune\' WHERE customer_id = 3 RETURNING name, updated_at;', 'BEFORE triggers can change the row before it is saved.'],
      ['Add the audit trigger from section 9 to employees and test it.', 'UPDATE employees SET salary = salary + 5000 WHERE emp_id = 104;\nSELECT operation, old_row->>\'salary\' AS old_salary, new_row->>\'salary\' AS new_salary FROM audit_log;', 'Every change is recorded with old and new values.'],
      ['Try LISTEN and NOTIFY with two psql windows.', '-- window 1\nLISTEN demo;\n-- window 2\nNOTIFY demo, \'hello from window 2\';\n-- back in window 1, run any command (e.g. SELECT 1;) to see the notification', 'psql shows notifications after the next command.'],
      ['Write a procedure that commits in batches.', 'CREATE PROCEDURE raise_all(pct NUMERIC) LANGUAGE plpgsql AS $$\nBEGIN\n  UPDATE employees SET salary = salary * (1 + pct / 100);\n  COMMIT;\nEND $$;\nCALL raise_all(5);', 'Procedures can COMMIT; functions cannot.']
    ]
  },
  examples: [
    {
      title: 'Exception handling in PL/pgSQL',
      code: 'CREATE FUNCTION safe_divide(a NUMERIC, b NUMERIC) RETURNS NUMERIC\nLANGUAGE plpgsql IMMUTABLE AS $$\nBEGIN\n    RETURN a / b;\nEXCEPTION\n    WHEN division_by_zero THEN\n        RAISE NOTICE \'Division by zero, returning NULL\';\n        RETURN NULL;\nEND $$;\n\nSELECT safe_divide(10, 4) AS ok, safe_divide(10, 0) AS zero;',
      out: 'NOTICE:  Division by zero, returning NULL\n          ok          | zero\n----------------------+------\n 2.5000000000000000   |\n(1 row)',
      explanation: 'The EXCEPTION section catches a named error and returns a safe value instead of failing the whole query.'
    },
    {
      title: 'A trigger that blocks negative stock',
      code: 'CREATE FUNCTION check_stock() RETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n    IF NEW.stock < 0 THEN\n        RAISE EXCEPTION \'Stock for % cannot go below zero (tried %)\', NEW.name, NEW.stock;\n    END IF;\n    RETURN NEW;\nEND $$;\n\nCREATE TRIGGER inventory_check BEFORE UPDATE ON inventory\nFOR EACH ROW EXECUTE FUNCTION check_stock();',
      explanation: 'A CHECK (stock >= 0) constraint would do the same job more simply. Triggers are needed when the rule involves other rows or tables, such as total stock across warehouses.'
    }
  ],
  best: [
    'Prefer constraints and generated columns over triggers when they can express the rule.',
    'Mark function volatility correctly (IMMUTABLE, STABLE, VOLATILE).',
    'Use procedures for batch jobs that should commit in chunks.',
    'Keep triggers small and fast; use statement-level triggers with transition tables for bulk changes.',
    'Use NOTIFY only as a signal; keep the real work in tables.',
    'Store all database code in Git and deploy it with migrations.'
  ],
  mistakes: [
    'Marking a function IMMUTABLE when it reads tables or uses now(), causing wrong cached results.',
    'Writing triggers that fire other triggers in long, hard-to-debug chains.',
    'Calling external services (emails, payments) from inside triggers or long transactions.',
    'Forgetting to RETURN NEW in a BEFORE row trigger, which silently skips the row.',
    'Expecting NOTIFY messages to be stored for listeners that are offline.',
    'Using SECURITY DEFINER without setting search_path, opening a privilege-escalation hole.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write a function full_name(emp_id INT) that returns first and last name joined with a space.\n2. Write a set-returning function top_products(n INT) that returns the n most expensive products.\n3. Create a BEFORE INSERT trigger that converts emails to lower case and trims spaces.\n4. Create an AFTER trigger that keeps a customers.order_count column correct when orders are inserted or deleted.\n5. Explain the difference between a function and a procedure, with one use case for each.'
  },
  mini: {
    title: 'Mini project: an audited payroll module',
    objective: 'Combine functions, procedures and triggers in one feature.',
    requirements: [
      'A function net_salary(gross NUMERIC) applying simple tax slabs with IF/ELSIF.',
      'A procedure run_payroll(month DATE) that inserts one payslip per employee and commits.',
      'An audit trigger on salaries and payslips that stores old and new rows as JSONB.',
      'A NOTIFY on payroll completion that a listener session receives.'
    ],
    deliverable: 'payroll.sql with all objects, test calls and the audit output.'
  },
  takeaways: [
    'PL/pgSQL adds variables, conditions, loops and exceptions to SQL.',
    'Functions return values or rows and are used in queries; volatility labels guide the planner.',
    'Procedures run with CALL and can commit in batches.',
    'Triggers run on every change (BEFORE to modify, AFTER for side effects, INSTEAD OF for views).',
    'Event triggers, LISTEN/NOTIFY, other languages and custom aggregates extend PostgreSQL further.'
  ],
  quickRef: [
    'CREATE FUNCTION f(a INT) RETURNS INT LANGUAGE sql IMMUTABLE AS $$ SELECT a * 2 $$;',
    'RETURNS TABLE (...) · RETURNS SETOF t · SELECT * FROM f(1);',
    'CREATE PROCEDURE p() LANGUAGE plpgsql AS $$ BEGIN ... COMMIT; END $$; CALL p();',
    'CREATE TRIGGER t BEFORE UPDATE ON tbl FOR EACH ROW EXECUTE FUNCTION fn();',
    'LISTEN ch; · SELECT pg_notify(\'ch\', \'payload\');'
  ],
  refs: [
    ['PL/pgSQL', 'https://www.postgresql.org/docs/current/plpgsql.html'],
    ['CREATE FUNCTION', 'https://www.postgresql.org/docs/current/sql-createfunction.html'],
    ['CREATE PROCEDURE', 'https://www.postgresql.org/docs/current/sql-createprocedure.html'],
    ['Triggers', 'https://www.postgresql.org/docs/current/triggers.html'],
    ['NOTIFY', 'https://www.postgresql.org/docs/current/sql-notify.html']
  ],
  quiz: [
    ['Which routine can COMMIT inside its body?', ['A function', 'A procedure called with CALL', 'A view', 'An IMMUTABLE function'], 1, 'Procedures support transaction control; functions always run in the caller\'s transaction.'],
    ['In a BEFORE UPDATE row trigger, how do you set updated_at?', ['UPDATE the table again', 'NEW.updated_at := now(); RETURN NEW;', 'OLD.updated_at := now();', 'RETURN NULL;'], 1, 'Changing NEW and returning it modifies the row before it is written.'],
    ['Which volatility should a function that reads a table have?', ['IMMUTABLE', 'STABLE', 'It does not matter', 'TRUSTED'], 1, 'Reading tables means the result can change between statements, so it is at most STABLE.'],
    ['When is a NOTIFY message delivered?', ['Immediately when sent', 'When the sending transaction commits', 'After one minute', 'Only to superusers'], 1, 'Notifications are transactional and delivered on commit.'],
    ['Which trigger type lets you write through a complex multi-table view?', ['BEFORE', 'AFTER', 'INSTEAD OF', 'Event trigger'], 2, 'INSTEAD OF triggers perform the change on the underlying tables.']
  ],

  skills: ['Write PL/pgSQL', 'Create functions and procedures', 'Build triggers and audit trails', 'Use LISTEN/NOTIFY'],
  prereq: ['Module 05 and 07: SQL and constraints'],
  analogy: 'A function is like a calculator button: give it numbers, get an answer. A procedure is like a full kitchen recipe that you follow step by step, tasting and fixing as you go. A trigger is like a motion-sensor light: you do not switch it on; it reacts automatically whenever someone walks in.',
  why: 'Many companies keep important rules and automation in the database: audit trails for compliance, timestamps, derived totals and batch jobs. Backend and DBA interviews ask about the difference between functions and procedures, trigger timing, and when logic belongs in the database.',
  workflow: {
    title: 'Life of a row change with triggers',
    nodes: [
      ['statement', 'Statement', 'UPDATE arrives', 'UPDATE ... WHERE', 'Rows to change', 'BEFORE STATEMENT triggers run once.'],
      ['before', 'BEFORE ROW', 'Adjust or reject', 'NEW, OLD', 'Modified NEW or skip', 'Set timestamps, normalise values, validate.'],
      ['write', 'Write', 'Store the row', 'Final NEW', 'Row on disk', 'Constraints are checked here.'],
      ['after', 'AFTER ROW', 'Side effects', 'Final NEW/OLD', 'Audit rows, summaries', 'Record history or update totals.'],
      ['stmt_after', 'AFTER STATEMENT', 'Bulk effects', 'Transition tables', 'One action for all rows', 'Efficient for large batch changes.'],
      ['commit', 'Commit', 'Make it permanent', 'COMMIT', 'Notifications sent', 'NOTIFY messages reach listeners now.']
    ],
    explanation: 'Understanding the exact order of trigger execution helps you decide where each piece of logic belongs and avoids surprises.'
  },
  caseStudy: {
    title: 'Who changed the salary?',
    problem: 'An HR team found that several salaries had changed without approval, and nobody could tell who had made the changes.',
    data: 'The HR application used one shared database login, and the employees table had no history.',
    steps: ['The team added a generic audit trigger storing old and new rows as JSONB.', 'The application set SET LOCAL app.user_id at the start of each request, read by the trigger.', 'UPDATE and DELETE on audit_log were revoked from the application role.', 'A weekly report listed salary changes above 10% with the person responsible.'],
    result: 'Every change became traceable to a real user, unauthorised edits stopped, and the auditors were satisfied.',
    limitations: 'The audit table grew quickly and was later partitioned by month and archived after seven years.'
  },
  exercises: [
    { title: 'Function or procedure?', objective: 'Choose the right routine.', problem: 'You need to move 50 million old rows to an archive table, committing every 10,000 rows. What do you write?', options: ['IMMUTABLE function', 'Procedure', 'View', 'Event trigger'], answer: 1, hints: ['It must commit during the job.'], solution: ['A procedure can COMMIT in a loop.'], explanation: 'A function would hold one huge transaction.' },
    { title: 'Trigger variable', type: 'Short answer', objective: 'Recall trigger records.', problem: 'In a DELETE row trigger, which record variable holds the row being deleted?', accept: ['OLD', 'old'], hints: ['The opposite of NEW.'], solution: ['OLD'], explanation: 'NEW is NULL in DELETE triggers.' },
    { title: 'Compound growth', objective: 'Use a custom aggregate result.', problem: 'Growth factors 1.10 and 1.20 are multiplied by a product() aggregate. What is the result? (two decimals)', answer: 1.32, tolerance: 0.001, hints: ['1.10 × 1.20'], solution: ['1.10 × 1.20 = 1.32'], explanation: 'A product aggregate multiplies all values in the group.' },
    { title: 'Missing RETURN NEW', objective: 'Debug a trigger.', problem: 'A BEFORE INSERT row trigger ends with RETURN NULL. What happens to the inserted row?', options: ['It is inserted', 'It is silently skipped', 'An error is raised', 'It is inserted twice'], answer: 1, hints: ['Returning NULL from a BEFORE row trigger cancels the row.'], solution: ['The row is not inserted.'], explanation: 'Always RETURN NEW unless you intend to skip the row.' }
  ],
  checks: [
    ['Which keyword runs an anonymous PL/pgSQL block once?', ['RUN', 'DO', 'EXEC', 'CALL'], 1, 'DO $$ ... $$; runs a block without creating a function.'],
    ['What do transition tables give a statement-level AFTER trigger?', ['The table schema', 'All rows changed by the statement', 'Only the first row', 'Old WAL records'], 1, 'REFERENCING NEW TABLE AS ... exposes every changed row at once.'],
    ['Why must SECURITY DEFINER functions set search_path?', ['For speed', 'To stop callers from substituting their own objects and gaining privileges', 'It is required syntax', 'To enable triggers'], 1, 'Without a fixed search_path, a caller could create objects that the function uses with the owner\'s rights.']
  ],
  cheat: ['FUNCTION returns value/rows · PROCEDURE CALL + COMMIT', 'IMMUTABLE / STABLE / VOLATILE', 'BEFORE (modify NEW) · AFTER (side effects) · INSTEAD OF (views)', 'FOR EACH ROW · FOR EACH STATEMENT + transition tables', 'LISTEN / NOTIFY on commit · event triggers on DDL'],
  next: 'Module 11 explains transactions and concurrency: ACID, savepoints, MVCC, isolation levels, locks and deadlocks, SELECT FOR UPDATE and SKIP LOCKED queues, two-phase commit and transaction ID wraparound.'
};
