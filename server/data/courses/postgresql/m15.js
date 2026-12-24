export default {
  n: 15,
  title: 'Projects, Case Studies and Interview Preparation',
  description: 'Schema designs for eight real systems (banking, e-commerce, inventory, hospital, HRMS, CRM, LMS, library), production incident runbooks, PostgreSQL in Docker and Kubernetes, CI/CD and database migrations, managed cloud services and cost, performance tuning case studies, a production readiness checklist, career paths and certifications, and a complete interview question bank.',
  intro: 'You now know SQL, design, performance, transactions, administration, security and recovery. This final module turns that knowledge into job-ready skill. Employers want to see that you can design a real system, keep it running and explain your choices clearly.\n\nWe start with eight compact project designs that appear again and again in interviews and real jobs: banking, e-commerce, inventory, hospital, HRMS, CRM, a learning management system and a library. For each, you will see the core tables, the key constraints and the most important queries. Then we look at production life: incident runbooks, containers, migrations in CI/CD, managed cloud databases and real tuning stories.\n\nFinally, you will prepare for interviews with a question bank covering every module, a checklist for production readiness and a map of career paths. Use this module as a revision guide before your final assessment and your job interviews.',
  objectives: [
    'Design normalized schemas with correct constraints for common business systems.',
    'Write the key queries each system needs, using joins, aggregates and window functions.',
    'Follow runbooks for common production incidents.',
    'Run PostgreSQL in Docker and Kubernetes and ship schema changes through CI/CD.',
    'Compare managed PostgreSQL services and control cloud cost.',
    'Answer common PostgreSQL interview questions clearly and plan your career path.'
  ],
  terms: [
    ['Runbook', 'A step-by-step guide for handling a known operational situation or incident.'],
    ['Idempotency key', 'A unique client-supplied key that makes retrying a request safe.'],
    ['Double-entry ledger', 'An accounting design where every transfer has equal debit and credit entries.'],
    ['Soft reservation', 'Holding stock for a short time while a customer completes payment.'],
    ['Operator (Kubernetes)', 'Software that manages a stateful application such as PostgreSQL inside Kubernetes.'],
    ['Migration tool', 'A tool that applies versioned schema changes, such as Flyway or Liquibase.'],
    ['Managed database', 'A database service run by a cloud provider, including backups and patching.'],
    ['Read replica', 'A copy of the database used to serve read-only queries.'],
    ['Production readiness', 'The set of checks a system must pass before it serves real users.'],
    ['SLA / SLO', 'Service level agreement / objective: promised availability and performance targets.'],
    ['Capstone', 'A final project that combines everything learned in the course.'],
    ['STAR method', 'Situation, Task, Action, Result: a clear way to answer experience questions in interviews.']
  ],
  diagramTitle: 'Eight systems, the same building blocks',
  ascii: '  Banking      accounts, customers, ledger_entries (double entry), transfers\n  E-commerce   customers, products, carts, orders, order_items, payments\n  Inventory    products, warehouses, stock_levels, stock_movements\n  Hospital     patients, doctors, appointments (EXCLUDE overlap), prescriptions\n  HRMS         employees (manager_id), departments, salaries (history), leaves\n  CRM          accounts, contacts, leads, opportunities, activities\n  LMS          students, courses, modules, enrollments, quiz_attempts\n  Library      members, books, copies, loans (one active loan per copy)\n\n  Common tools: identity keys · foreign keys · CHECK · UNIQUE · EXCLUDE\n                TIMESTAMPTZ · NUMERIC money · audit triggers · partitions\n                window functions for reports · RLS for multi-tenant SaaS',
  diagramExplain: 'Every business system is built from the same ideas: entities with keys, relationships with foreign keys, rules as constraints, history and audit, and reports with joins, aggregates and window functions. Learn the patterns once and reuse them everywhere.',
  sections: [
    {
      h: '1. Banking: accounts and a double-entry ledger',
      t: 'Banking needs absolute correctness. Never store only a balance that you update; keep an immutable ledger of entries, where every transfer creates two rows: a debit from one account and a credit to another, equal in amount. The balance is the sum of entries (and may also be kept as a cached column updated in the same transaction).\n\nKey rules: amounts are NUMERIC, never float; entries are never updated or deleted, only reversed by new entries; each transfer is one transaction that locks both accounts in a fixed order; a CHECK or trigger prevents overdrafts; and every transfer request carries an idempotency key so a retried request is not applied twice.\n\nTypical queries: account statement with a running balance (window function), daily totals per branch, and reconciliation (the sum of all debits equals the sum of all credits).',
      code: 'CREATE TABLE accounts (\n    account_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    customer_id BIGINT NOT NULL,\n    currency   CHAR(3) NOT NULL DEFAULT \'INR\',\n    balance    NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (balance >= 0)\n);\nCREATE TABLE transfers (\n    transfer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    idempotency_key UUID NOT NULL UNIQUE,\n    created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE TABLE ledger_entries (\n    entry_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    transfer_id BIGINT NOT NULL REFERENCES transfers,\n    account_id  BIGINT NOT NULL REFERENCES accounts,\n    amount      NUMERIC(14,2) NOT NULL CHECK (amount <> 0),   -- negative = debit\n    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()\n);\n\n-- statement with running balance\nSELECT created_at, amount,\n       SUM(amount) OVER (ORDER BY created_at, entry_id) AS running_balance\nFROM ledger_entries\nWHERE account_id = 1001\nORDER BY created_at, entry_id;'
    },
    {
      h: '2. E-commerce: catalogue, carts, orders and payments',
      t: 'An online store needs customers, addresses, products (with a JSONB attributes column for variable specifications), carts, orders, order items and payments. Order items store a price snapshot (unit_price at the time of ordering), so later price changes never alter past orders. Orders also store the shipping address used, as a snapshot.\n\nInventory must not oversell: decrement stock atomically (UPDATE ... SET stock = stock - qty WHERE product_id = $1 AND stock >= qty) inside the order transaction, or reserve stock for a few minutes during payment. Payments are recorded with the gateway\'s reference and a status, and the payment webhook handler must be idempotent.\n\nKey queries: best sellers per category (window functions), revenue per day (date_trunc), customers who bought A but not B (EXISTS / NOT EXISTS), abandoned carts, and repeat-purchase rate. Large order tables are often partitioned by month.',
      code: 'CREATE TABLE orders (\n    order_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    customer_id BIGINT NOT NULL,\n    status      TEXT NOT NULL DEFAULT \'pending\' CHECK (status IN (\'pending\',\'paid\',\'shipped\',\'delivered\',\'cancelled\')),\n    ship_to     JSONB NOT NULL,                 -- address snapshot\n    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE TABLE order_items (\n    order_id   BIGINT NOT NULL REFERENCES orders ON DELETE CASCADE,\n    product_id BIGINT NOT NULL,\n    quantity   INT NOT NULL CHECK (quantity > 0),\n    unit_price NUMERIC(10,2) NOT NULL,          -- price snapshot\n    PRIMARY KEY (order_id, product_id)\n);'
    },
    {
      h: '3. Inventory: stock levels and movements',
      t: 'Inventory systems track products across warehouses. Keep two tables: stock_levels with the current quantity per product and warehouse (for fast lookups), and stock_movements, an append-only history of every change (purchase received, sale, transfer, adjustment, return) with a reason and a reference. The current level must always equal the sum of movements; update both in the same transaction, or derive levels from movements with a trigger.\n\nRules: quantities never go negative (CHECK (quantity >= 0)), each product-warehouse pair appears once (primary key), and every movement has a valid type. Reorder alerts are a simple query: products whose quantity is below their reorder level.\n\nKey reports: stock valuation (quantity × cost), slow-moving items (no outgoing movement in 90 days), and movement history for audits.',
      code: 'CREATE TABLE stock_levels (\n    product_id   BIGINT NOT NULL,\n    warehouse_id INT    NOT NULL,\n    quantity     INT    NOT NULL CHECK (quantity >= 0),\n    reorder_level INT   NOT NULL DEFAULT 10,\n    PRIMARY KEY (product_id, warehouse_id)\n);\nCREATE TABLE stock_movements (\n    movement_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    product_id   BIGINT NOT NULL,\n    warehouse_id INT NOT NULL,\n    change_qty   INT NOT NULL CHECK (change_qty <> 0),\n    reason       TEXT NOT NULL CHECK (reason IN (\'purchase\',\'sale\',\'transfer_in\',\'transfer_out\',\'adjustment\',\'return\')),\n    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()\n);\n\n-- items to reorder\nSELECT product_id, warehouse_id, quantity FROM stock_levels WHERE quantity < reorder_level;'
    },
    {
      h: '4. Hospital management: patients, doctors and appointments',
      t: 'A hospital system stores patients, doctors, departments, appointments, visits, prescriptions and bills. Appointments must never overlap for the same doctor: use a tstzrange column with an exclusion constraint (EXCLUDE USING gist (doctor_id WITH =, slot WITH &&)), exactly as in Module 07.\n\nMedical data is sensitive. Use row-level security so doctors see only their own patients, column privileges or views to hide personal identifiers from billing staff, encryption for highly sensitive fields, and an audit trigger that records every access and change, as health regulations require.\n\nKey queries: today\'s appointments per doctor, the next free slot (generate_series of slots minus booked ones), a patient\'s full visit history, and department-wise revenue.',
      code: 'CREATE EXTENSION IF NOT EXISTS btree_gist;\nCREATE TABLE appointments (\n    appointment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    patient_id BIGINT NOT NULL,\n    doctor_id  INT    NOT NULL,\n    slot       TSTZRANGE NOT NULL,\n    status     TEXT NOT NULL DEFAULT \'booked\',\n    EXCLUDE USING gist (doctor_id WITH =, slot WITH &&) WHERE (status <> \'cancelled\')\n);'
    },
    {
      h: '5. HRMS, CRM, LMS and library: quick designs',
      t: 'HRMS: employees (with manager_id for the org chart), departments, salary history with valid_from and valid_to (never overwrite salaries), leave balances and leave requests with a CHECK that end date is after start date. Key queries: the org chart (recursive CTE), headcount and average salary per department, and the top earners per department (window functions).\n\nCRM: accounts (companies), contacts, leads, opportunities with a stage and amount, and activities (calls, meetings, emails). Key queries: the sales pipeline by stage, conversion rate from lead to won opportunity, and each salesperson\'s monthly target achievement.\n\nLMS (like CodeLekho itself): students, courses, modules, enrollments (unique per student and course), quiz attempts, project submissions and certificates with a unique code. Key queries: course progress per student, average quiz score per module, and completion rate per course. Library: members, books, physical copies, and loans with a partial unique index so a copy can have only one active loan (UNIQUE (copy_id) WHERE returned_at IS NULL). Key queries: overdue loans with fines and the most borrowed books.',
      code: '-- Library: one active loan per copy\nCREATE TABLE loans (\n    loan_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    copy_id     BIGINT NOT NULL,\n    member_id   BIGINT NOT NULL,\n    borrowed_at DATE NOT NULL DEFAULT CURRENT_DATE,\n    due_on      DATE NOT NULL,\n    returned_at DATE,\n    CHECK (due_on > borrowed_at)\n);\nCREATE UNIQUE INDEX loans_one_active_per_copy ON loans (copy_id) WHERE returned_at IS NULL;\n\n-- overdue loans with a fine of 5 rupees per day\nSELECT loan_id, member_id, CURRENT_DATE - due_on AS days_late, (CURRENT_DATE - due_on) * 5 AS fine\nFROM loans\nWHERE returned_at IS NULL AND due_on < CURRENT_DATE;'
    },
    {
      h: '6. Production incidents and runbooks',
      t: 'Real databases have incidents. Prepare runbooks for the common ones so anyone on call can act calmly. "Too many connections": check pg_stat_activity by application, terminate idle sessions, fix the leak, and put PgBouncer in front. "Disk almost full": find what is growing (WAL because of an inactive slot or failing archive, logs, a bloated table), free space safely, and never delete files inside the data directory by hand.\n\n"Replication lag rising": check network, long queries on the standby, and heavy writes on the primary. "Suddenly slow queries": look at pg_stat_activity for blocking locks, recent deployments, autovacuum and stale statistics, and pg_stat_statements for the new top query. "Accidental data change": stop the source, then restore with PITR to a separate server (Module 14).\n\nAfter each incident, write a blameless review: timeline, root cause, what worked, what to improve, and new alerts or runbook steps. This habit is what makes teams reliable.',
      table: [
        ['Incident', 'First checks', 'Typical fix'],
        ['Too many connections', 'pg_stat_activity grouped by app and state', 'Kill idle sessions, fix leak, add PgBouncer'],
        ['Disk filling up', 'pg_wal size, replication slots, archiver, logs', 'Fix archiving, drop dead slot, rotate logs, add disk'],
        ['Slow queries', 'Blocking locks, pg_stat_statements, recent deploys', 'Index, ANALYZE, cancel blocker, roll back change'],
        ['Replication lag', 'pg_stat_replication, standby queries, network', 'Tune, add bandwidth, move heavy reports'],
        ['Wrong data written', 'Logs, audit table, exact time', 'PITR to a separate server, copy data back']
      ]
    },
    {
      h: '7. Docker, Kubernetes and CI/CD migrations',
      t: 'Docker is perfect for development and testing: every developer runs the same PostgreSQL version with docker compose, and test suites start a fresh database in seconds (Testcontainers is a popular library for this). Always use named volumes for data you want to keep.\n\nIn Kubernetes, databases need special care because pods come and go. Use a PostgreSQL operator such as CloudNativePG, Crunchy PGO or Zalando\'s postgres-operator. Operators handle StatefulSets and persistent volumes, replicas, automatic failover, backups to object storage and rolling minor upgrades. Many teams still prefer managed cloud databases for production and use Kubernetes only for applications.\n\nSchema changes belong in the CI/CD pipeline. Keep migrations in Git, run them automatically against a fresh database in CI to catch errors, test them on a staging copy of production data, and apply them in production with a tool such as Flyway, Liquibase or your framework\'s migrator. Write backward-compatible migrations (expand and contract) so the old and new versions of the app can run during a rolling deployment, and set lock_timeout so a migration never blocks production for long.',
      code: '# CI step (GitHub Actions style) that tests migrations on a fresh database\nservices:\n  postgres:\n    image: postgres:17\n    env:\n      POSTGRES_PASSWORD: test\n    ports: ["5432:5432"]\nsteps:\n  - run: flyway -url=jdbc:postgresql://localhost:5432/postgres -user=postgres -password=test migrate\n  - run: npm test',
      lang: 'yaml'
    },
    {
      h: '8. Managed PostgreSQL services, cloud migration and cost',
      t: 'Managed services run PostgreSQL for you: Amazon RDS for PostgreSQL and Aurora PostgreSQL, Google Cloud SQL and AlloyDB, Azure Database for PostgreSQL Flexible Server, and developer-focused platforms such as Supabase, Neon and Crunchy Bridge. They provide automated backups and PITR, multi-zone high availability, read replicas, monitoring and patching. You give up superuser access and some extensions, and you pay more per CPU than self-hosting, but you save a lot of operational work.\n\nMigrating to the cloud: for small databases, pg_dump and pg_restore during a maintenance window; for large ones with little downtime, logical replication (or a service such as AWS DMS) from the old server to the new one, followed by a quick switchover. Test application performance on the new platform before switching.\n\nControl cost by choosing the right instance size from real metrics (not guesses), using storage autoscaling carefully, deleting old snapshots and unused replicas, archiving cold partitions to cheaper storage, reserving instances for steady workloads, and tuning queries, which is often the cheapest way to avoid a bigger server.'
    },
    {
      h: '9. Performance tuning case studies',
      t: 'Case 1, missing foreign key index: a delete of one customer took 40 seconds because order_items.order_id had no index, forcing sequential scans of a huge table. Adding the index (concurrently) made it instant. Case 2, OFFSET pagination: page 5,000 of a product list took 3 seconds; keyset pagination on (created_at, id) made every page take a few milliseconds.\n\nCase 3, stale statistics after a bulk load: a nightly import of 20 million rows left statistics describing an almost empty table, so the planner chose nested loops; running ANALYZE after the import fixed the plans. Case 4, function on an indexed column: WHERE lower(email) = $1 ignored the index on email; an expression index on lower(email) solved it. Case 5, connection storm: a serverless app opened 3,000 connections during a traffic spike; PgBouncer in transaction mode with a pool of 60 stabilised the database.\n\nThe pattern is always the same: measure with pg_stat_statements and EXPLAIN ANALYZE, find the real cause, apply one targeted fix, and measure again.'
    },
    {
      h: '10. Production readiness checklist',
      t: 'Before a PostgreSQL-backed system goes live, check the following. Schema: every table has a primary key, foreign keys are indexed, constraints protect business rules, money is NUMERIC and times are TIMESTAMPTZ. Performance: the top queries have been tested with production-like data and EXPLAIN ANALYZE, and pg_stat_statements is enabled.\n\nOperations: monitoring and alerts cover connections, lag, disk, transaction id age, long transactions and errors; logs capture slow queries, checkpoints, autovacuum and lock waits; a connection pooler is in place if needed. Safety: automated backups with WAL archiving, an off-site copy, a tested restore and a documented RPO and RTO; replicas and failover tested if high availability is required.\n\nSecurity: least-privilege roles, no application superuser, TLS required, pg_hba.conf restricted, secrets in a secrets manager, auditing for sensitive data. Process: migrations in CI/CD, runbooks written, and an on-call owner named. Go through the list together with the team and record any accepted risks.',
      b: [
        'Primary keys everywhere, indexed foreign keys, constraints for business rules.',
        'Top queries tested with EXPLAIN ANALYZE on realistic data.',
        'Monitoring, alerts and useful logs in place.',
        'Backups + WAL archiving + off-site copy + tested restore.',
        'Least-privilege roles, TLS, restricted pg_hba.conf, secrets managed.',
        'Migrations in CI/CD, runbooks written, on-call owner named.'
      ]
    },
    {
      h: '11. Career paths and certifications',
      t: 'PostgreSQL skills open several paths. Backend developers design schemas and write efficient SQL inside applications. Data analysts and analytics engineers write complex queries, window functions and reports. Data engineers build pipelines, CDC and warehouses fed from PostgreSQL. Database administrators and database reliability engineers run, tune, secure and recover production databases. Cloud and DevOps engineers automate PostgreSQL on Kubernetes and managed services.\n\nCertifications can help you stand out: EDB offers PostgreSQL associate and professional certifications, and cloud providers offer database specialty certifications. A strong portfolio matters even more: a GitHub repository with a well-designed schema, migrations, seed data, tuned queries with before/after plans, and a README explaining your decisions.\n\nKeep learning: read the PostgreSQL release notes every year, follow the official documentation and community blogs, attend local PostgreSQL meetups or PGConf India, and practise SQL problems regularly, for example in CodeLekho\'s Interview Prep.',
      table: [
        ['Role', 'Daily PostgreSQL work', 'Focus modules'],
        ['Backend developer', 'Schemas, queries, transactions, migrations', '03–07, 10, 11'],
        ['Data analyst', 'Joins, aggregates, window functions, reports', '05, 06, 09'],
        ['Data engineer', 'Pipelines, CDC, partitioning, performance', '06, 08, 12, 14'],
        ['DBA / DBRE', 'Tuning, vacuum, security, backups, HA', '08, 11–14'],
        ['Cloud / DevOps', 'Automation, Kubernetes, managed services, monitoring', '02, 12, 14, 15']
      ]
    },
    {
      h: '12. Interview question bank: how to answer well',
      t: 'Interviewers test three things: fundamentals (keys, NULL, joins, normalization, ACID), practical skill (write a query, design a schema, read a plan) and judgement (trade-offs, safety, how you would handle an incident). Answer in a clear structure: define the idea in one sentence, give a small example, mention a trade-off or pitfall, and relate it to real experience if you have it (the STAR method works well for experience questions).\n\nFrequently asked questions include: the difference between WHERE and HAVING; INNER versus LEFT JOIN; how to find the second-highest salary or the top N per group; DELETE versus TRUNCATE versus DROP; what MVCC and VACUUM do; the isolation levels and their anomalies; what an index is, which types exist and why too many indexes are bad; how to read EXPLAIN ANALYZE; primary versus unique keys; normalization up to 3NF; how to prevent lost updates and deadlocks; how backups, PITR and replication differ; and how to secure a database.\n\nPractise writing queries by hand, explain your reasoning out loud, and always mention how you would test and verify the result. The knowledge checks and quizzes in this course and the SQL Interview 50 set in Interview Prep are excellent practice.',
      table: [
        ['Question', 'Strong short answer'],
        ['WHERE vs HAVING?', 'WHERE filters rows before grouping; HAVING filters groups after aggregation.'],
        ['DELETE vs TRUNCATE vs DROP?', 'DELETE removes chosen rows (logged, triggers fire); TRUNCATE empties the table fast; DROP removes the table itself.'],
        ['What is MVCC?', 'Updates create new row versions so readers see a consistent snapshot without blocking writers; VACUUM cleans old versions.'],
        ['Why not index every column?', 'Each index slows writes and uses space; build indexes for real query patterns.'],
        ['Second-highest salary?', 'Use DENSE_RANK() OVER (ORDER BY salary DESC) and keep rank 2, which handles ties.'],
        ['Replica vs backup?', 'A replica copies every change instantly, including mistakes; backups with WAL allow going back in time.']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 15: interview-style SQL on the sample database',
    steps: [
      ['Open the Practice Lab (SQL tab). Find the second-highest salary.', 'SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;', 'A classic question. DENSE_RANK is the more general answer when ties matter.'],
      ['Find the top earner in each department with a window function.', 'SELECT dept_id, first_name, salary FROM (\n  SELECT dept_id, first_name, salary,\n         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r\n  FROM employees\n) t WHERE r = 1 ORDER BY dept_id;', 'Partition, rank and filter.'],
      ['Find employees who earn more than their manager.', 'SELECT e.first_name, e.salary, m.first_name AS manager, m.salary AS manager_salary\nFROM employees e JOIN employees m ON m.emp_id = e.manager_id\nWHERE e.salary > m.salary;', 'A self join. In this sample no employee earns more than their manager, so the result is empty.'],
      ['Find duplicate emails (none expected, but the pattern matters).', 'SELECT email, COUNT(*) FROM employees GROUP BY email HAVING COUNT(*) > 1;', 'GROUP BY with HAVING finds duplicates in any column.'],
      ['Revenue per product with its share of total revenue.', 'SELECT p.name, SUM(oi.quantity * oi.unit_price) AS revenue,\n       ROUND(100.0 * SUM(oi.quantity * oi.unit_price) / SUM(SUM(oi.quantity * oi.unit_price)) OVER (), 1) AS pct\nFROM order_items oi JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.name ORDER BY revenue DESC;', 'A window over an aggregate gives each product\'s percentage of the total.'],
      ['Explain each answer out loud as you would in an interview.', null, 'Say what the query does, why you chose that approach, and how you would test it.']
    ]
  },
  examples: [
    {
      title: 'Second-highest salary with DENSE_RANK',
      code: 'SELECT salary\nFROM (\n    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r\n    FROM employees\n) ranked\nWHERE r = 2\nLIMIT 1;',
      out: ' salary\n--------\n  87000\n(1 row)',
      explanation: 'DENSE_RANK handles ties correctly: if two people share the top salary, the next distinct salary is still rank 2.',
      run: true
    },
    {
      title: 'Each product\'s share of total revenue',
      code: 'SELECT p.name,\n       SUM(oi.quantity * oi.unit_price) AS revenue,\n       ROUND(100.0 * SUM(oi.quantity * oi.unit_price) / SUM(SUM(oi.quantity * oi.unit_price)) OVER (), 1) AS pct\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.name\nORDER BY revenue DESC;',
      explanation: 'SUM(SUM(...)) OVER () is a window over the grouped result: it adds up every group\'s revenue so each row can show its percentage. Run it in the Practice Lab to see the shares.',
      run: true
    },
    {
      title: 'Employees who earn more than their manager',
      code: 'SELECT e.first_name, e.salary, m.first_name AS manager, m.salary AS manager_salary\nFROM employees e\nJOIN employees m ON m.emp_id = e.manager_id\nWHERE e.salary > m.salary;',
      out: ' first_name | salary | manager | manager_salary\n------------+--------+---------+---------------\n(0 rows)',
      explanation: 'A self join compares each employee with their manager. In this sample nobody out-earns their manager; change a salary in the Practice Lab and run it again.',
      run: true
    }
  ],
  best: [
    'Start every project by listing entities, rules and the questions the system must answer.',
    'Use NUMERIC for money, TIMESTAMPTZ for events, snapshots for historical prices and addresses.',
    'Make retries safe with idempotency keys and unique constraints.',
    'Keep runbooks for common incidents and write blameless reviews after each one.',
    'Ship schema changes only through tested, backward-compatible migrations.',
    'In interviews, define, give an example, mention a trade-off and explain how you would verify.'
  ],
  mistakes: [
    'Updating a balance column without a ledger or audit trail.',
    'Letting order history change when product prices or addresses change.',
    'Running a database in Kubernetes without an operator, backups or persistent volumes.',
    'Applying migrations by hand in production.',
    'Choosing a bigger cloud instance before checking slow queries.',
    'Answering interview questions with memorised definitions but no examples or trade-offs.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Design the schema for a food delivery app (customers, restaurants, menu, orders, delivery partners, payments) with constraints and indexes.\n2. Write a query for the 3 best-selling products per category in an e-commerce schema.\n3. Write a runbook for "the primary database disk is 90% full".\n4. Explain how you would migrate a 500 GB self-hosted database to a managed service with less than 5 minutes of downtime.\n5. Answer these as you would in an interview: What is MVCC? Why can NOT IN return no rows? How do you prevent deadlocks?'
  },
  mini: {
    title: 'Capstone project: a complete production-ready database',
    objective: 'Combine everything from the course into one portfolio project.',
    requirements: [
      'Choose one system (banking, e-commerce, hospital, HRMS, CRM, LMS or library) and design a 3NF schema with all constraints.',
      'Load at least 100,000 rows of realistic test data and write ten business queries, including window functions and recursive CTEs.',
      'Tune the slowest three queries with indexes, showing EXPLAIN ANALYZE before and after.',
      'Add roles with least privilege, an audit trigger, a backup script with a tested restore, and a Docker Compose setup.'
    ],
    deliverable: 'A public GitHub repository with schema migrations, seed scripts, queries, tuning notes, security setup and a README that explains your design decisions.'
  },
  takeaways: [
    'Real systems reuse the same patterns: keys, constraints, snapshots, ledgers, audit and reports.',
    'Runbooks, blameless reviews and monitoring turn incidents into routine work.',
    'Docker for development, operators or managed services for production, migrations in CI/CD.',
    'Measure before tuning or scaling; most performance wins come from indexes and better queries.',
    'Clear explanations with examples and trade-offs win interviews; a strong portfolio proves your skill.'
  ],
  quickRef: [
    'Money NUMERIC · events TIMESTAMPTZ · snapshots on orders · idempotency keys UNIQUE',
    'Top N per group: DENSE_RANK() OVER (PARTITION BY g ORDER BY v DESC) then filter',
    'Overlaps: EXCLUDE USING gist · one active row: partial UNIQUE index',
    'Incidents: pg_stat_activity · pg_stat_statements · pg_replication_slots · disk',
    'Migrations: Git + CI + expand/contract + lock_timeout'
  ],
  refs: [
    ['PostgreSQL documentation (current)', 'https://www.postgresql.org/docs/current/'],
    ['PostgreSQL release notes', 'https://www.postgresql.org/docs/release/'],
    ['CloudNativePG operator', 'https://cloudnative-pg.io/documentation/current/'],
    ['Flyway documentation', 'https://documentation.red-gate.com/fd'],
    ['PostgreSQL community events', 'https://www.postgresql.org/about/events/']
  ],
  quiz: [
    ['Why should order_items store unit_price instead of always reading the current product price?', ['To save space', 'So past orders keep the price that was actually charged', 'Because joins are slow', 'It is required by PostgreSQL'], 1, 'A price snapshot keeps historical orders correct when prices change.'],
    ['Which constraint guarantees that a library copy has only one active loan?', ['CHECK', 'A partial unique index on copy_id WHERE returned_at IS NULL', 'A foreign key', 'NOT NULL'], 1, 'The partial unique index allows many returned loans but only one open loan per copy.'],
    ['What makes retrying a payment request safe?', ['A bigger server', 'An idempotency key with a UNIQUE constraint', 'Disabling triggers', 'Using UNION ALL'], 1, 'A repeated request with the same key cannot create a second payment.'],
    ['What is the recommended way to run PostgreSQL in Kubernetes?', ['A Deployment without volumes', 'A PostgreSQL operator with persistent volumes and backups', 'Inside the application container', 'It cannot run there'], 1, 'Operators manage replicas, failover, storage and backups for stateful databases.'],
    ['In an interview, which answer to "WHERE vs HAVING" is strongest?', ['They are the same', 'WHERE filters rows before grouping, HAVING filters groups after aggregation, with an example', 'HAVING is faster', 'WHERE works only with numbers'], 1, 'A precise definition plus an example shows real understanding.']
  ],

  skills: ['Design real business schemas', 'Handle production incidents', 'Ship changes with CI/CD', 'Answer interview questions confidently'],
  prereq: ['Modules 01–14'],
  analogy: 'Learning PostgreSQL is like learning to drive. The earlier modules taught the controls: steering (SQL), gears (indexes), brakes (constraints) and mirrors (monitoring). This module is the driving test and your first long trip: real roads, real traffic and real surprises, handled calmly because you have practised every manoeuvre.',
  why: 'Employers hire people who can apply knowledge to real systems. Project designs, incident handling and clear explanations are exactly what technical interviews and the first months of a job demand. This module is your bridge from the course to that work, and good preparation for the final assessment.',
  workflow: {
    title: 'From idea to a production database',
    nodes: [
      ['require', 'Requirements', 'Entities, rules, questions', 'Business needs', 'A clear scope', 'List what to store, which rules must hold and which reports are needed.'],
      ['design', 'Design', 'Schema and constraints', 'ER diagram', '3NF schema with rules', 'Keys, foreign keys, CHECK, UNIQUE, EXCLUDE, snapshots and audit.'],
      ['build', 'Build', 'Migrations and seed data', 'Schema', 'Versioned database', 'Everything in Git, tested in CI.'],
      ['tune', 'Tune', 'Realistic data and plans', 'Top queries', 'Fast, measured queries', 'EXPLAIN ANALYZE with production-like volumes.'],
      ['secure', 'Secure and protect', 'Roles, TLS, backups, HA', 'Readiness checklist', 'Safe system', 'Least privilege, tested restore, monitoring and alerts.'],
      ['operate', 'Operate', 'Monitor and improve', 'Metrics, incidents', 'Reliable service', 'Runbooks, reviews and continuous tuning.']
    ],
    explanation: 'Every successful database project follows this path. Skipping a step, especially testing restores or tuning with real data volumes, is how production surprises happen.'
  },
  caseStudy: {
    title: 'An LMS that survived its first exam week',
    problem: 'A college moved its learning platform to PostgreSQL. In the first exam week, 12,000 students submitted quizzes in the same hour, and the old system had crashed under similar load.',
    data: 'Enrollments, quiz attempts and certificates in a 3NF schema; quiz_attempts expected to grow to 50 million rows.',
    steps: ['The team load-tested with pgbench and found an unindexed foreign key on quiz_attempts and OFFSET pagination in the results page.', 'They added the index concurrently, switched to keyset pagination and partitioned quiz_attempts by month.', 'They put PgBouncer in transaction mode in front of the database and added a read replica for teacher reports.', 'They tested a full restore and a failover the week before exams.'],
    result: 'Exam week ran with p95 response times under 150 ms and no downtime, and certificates were issued the same evening.',
    limitations: 'The read replica lagged a few seconds behind, so students\' own results were always read from the primary.'
  },
  exercises: [
    { title: 'Ledger balance', objective: 'Reason about double entry.', problem: 'A transfer of ₹2,500 from account A to account B creates two ledger entries. What is their sum?', answer: 0, hints: ['One entry is negative, one positive.'], solution: ['−2500 + 2500 = 0.'], explanation: 'In a double-entry ledger, every transfer\'s entries sum to zero, which makes reconciliation easy.' },
    { title: 'Pick the constraint', objective: 'Match a rule to a constraint.', problem: 'A doctor must never have two appointments at overlapping times. Which constraint?', options: ['UNIQUE (doctor_id)', 'CHECK (slot > now())', 'EXCLUDE USING gist (doctor_id WITH =, slot WITH &&)', 'FOREIGN KEY'], answer: 2, hints: ['It is about overlapping ranges.'], solution: ['An exclusion constraint on doctor and time range.'], explanation: 'UNIQUE cannot express overlap.' },
    { title: 'Second highest', type: 'Short answer', objective: 'Recall the ranking function.', problem: 'Which ranking function gives tied salaries the same rank with no gaps, ideal for "second-highest salary"?', accept: ['DENSE_RANK', 'dense_rank', 'DENSE_RANK()', 'dense_rank()'], hints: ['Its name says the ranks are "dense".'], solution: ['DENSE_RANK()'], explanation: 'RANK would leave gaps after ties.' },
    { title: 'Readiness', objective: 'Prioritise production checks.', problem: 'Which item is the most important to verify before go-live?', options: ['The logo in pgAdmin', 'A successful, tested restore from backup', 'The number of schemas', 'The psql prompt colour'], answer: 1, hints: ['What saves you when everything else fails?'], solution: ['A tested restore proves you can recover.'], explanation: 'An untested backup may not work when you need it.' }
  ],
  checks: [
    ['What should a blameless incident review focus on?', ['Finding someone to blame', 'Timeline, root cause and improvements', 'Deleting logs', 'Buying new hardware'], 1, 'Blameless reviews improve systems and processes without fear.'],
    ['Which migration approach lets old and new app versions run together during a deploy?', ['Drop and recreate tables', 'Expand and contract (backward-compatible changes)', 'Manual SQL in production', 'Turning off constraints'], 1, 'Add new structures first, switch the code, then remove old ones later.'],
    ['What is usually the cheapest first step when a cloud database is too slow?', ['Double the instance size', 'Find and tune the top queries', 'Add five replicas', 'Move to another cloud'], 1, 'Query and index tuning often fixes the problem without extra cost.']
  ],
  cheat: ['Ledger (double entry) · snapshots · idempotency keys', 'EXCLUDE for overlaps · partial UNIQUE for one active row', 'Runbooks + blameless reviews', 'Docker dev · operators/managed prod · migrations in CI', 'Interview: define → example → trade-off → verify'],
  next: 'You have completed all 15 modules. Submit every module quiz and one project, then take the proctored final assessment to earn your PostgreSQL certificate. Keep practising in the Practice Lab and in Interview Prep.'
};
