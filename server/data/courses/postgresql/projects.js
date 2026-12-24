// The three mini projects of the PostgreSQL course. Learners build any one and submit its GitHub
// repository (with the 15 module quizzes, this unlocks the final assessment). Each starter script runs
// as it is on PostgreSQL 15 or later and produces the expected output; the requirements describe what to add.

export const PROJECTS = [
  {
    id: 'pg-proj-1',
    projectNumber: 1,
    title: 'Project 1: Library Management Database',
    subtitle: 'Modules 03, 04, 05 & 07 – design, keys, constraints and core SQL',
    difficulty: 'Beginner',
    estimatedTime: '3 – 4 Hours',
    pageLength: '1 – 2 Pages',
    description: 'Design and build the database for a college library. Members borrow physical copies of books; each loan has a due date and may be returned late with a fine. The schema must make impossible states impossible: a copy cannot be on two active loans, due dates must follow borrow dates, and members cannot be deleted while they hold books. The starter script creates the first tables and prints the available copies; you complete the design and the reports.',
    objectives: [
      'Turn requirements into a normalized (3NF) schema with an ER diagram',
      'Use identity keys, foreign keys with deliberate ON DELETE actions, CHECK and UNIQUE constraints',
      'Enforce "one active loan per copy" with a partial unique index',
      'Write reporting queries with joins, GROUP BY, HAVING and date arithmetic',
      'Keep every schema change in a versioned SQL migration file'
    ],
    requirements: [
      'Tables: members, authors, books, book_authors (many-to-many), copies and loans, all in 3NF',
      'Constraints: valid email, due_on > borrowed_on, returned_on >= borrowed_on, one active loan per copy, at most 3 active loans per member (trigger or check in the borrow procedure)',
      'Reports: overdue loans with fines at ₹5 per day, the 5 most borrowed books, members with no loans this year, copies available per book',
      'Seed data: at least 20 books, 50 copies, 30 members and 100 loans (use generate_series for bulk data)',
      'A README with the ER diagram, how to run the scripts and sample output of every report'
    ],
    starterCode: 'CREATE TABLE members (\n    member_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    full_name TEXT NOT NULL,\n    email     TEXT NOT NULL UNIQUE\n);\nCREATE TABLE books (\n    book_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    isbn    VARCHAR(13) NOT NULL UNIQUE,\n    title   TEXT NOT NULL\n);\nCREATE TABLE copies (\n    copy_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    book_id BIGINT NOT NULL REFERENCES books ON DELETE RESTRICT\n);\nCREATE TABLE loans (\n    loan_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    copy_id     BIGINT NOT NULL REFERENCES copies,\n    member_id   BIGINT NOT NULL REFERENCES members ON DELETE RESTRICT,\n    borrowed_on DATE NOT NULL DEFAULT CURRENT_DATE,\n    due_on      DATE NOT NULL,\n    returned_on DATE,\n    CHECK (due_on > borrowed_on)\n);\nCREATE UNIQUE INDEX loans_one_active_per_copy ON loans (copy_id) WHERE returned_on IS NULL;\n\nINSERT INTO books (isbn, title) VALUES (\'9780132350884\', \'Clean Code\'), (\'9781449373320\', \'Designing Data-Intensive Applications\');\nINSERT INTO copies (book_id) VALUES (1), (1), (2);\nINSERT INTO members (full_name, email) VALUES (\'Asha Rao\', \'asha@college.in\');\nINSERT INTO loans (copy_id, member_id, due_on) VALUES (1, 1, CURRENT_DATE + 14);\n\n-- TODO: authors, book_authors, more rules and the four reports\nSELECT b.title, COUNT(c.copy_id) FILTER (WHERE l.loan_id IS NULL) AS available\nFROM books b\nJOIN copies c ON c.book_id = b.book_id\nLEFT JOIN loans l ON l.copy_id = c.copy_id AND l.returned_on IS NULL\nGROUP BY b.title\nORDER BY b.title;',
    expectedOutput: '                 title                 | available\n---------------------------------------+----------\n Clean Code                            |         1\n Designing Data-Intensive Applications |         1\n(2 rows)'
  },
  {
    id: 'pg-proj-2',
    projectNumber: 2,
    title: 'Project 2: E-commerce Analytics with Advanced SQL',
    subtitle: 'Modules 05, 06, 08 & 09 – window functions, CTEs, indexes and materialized views',
    difficulty: 'Intermediate',
    estimatedTime: '4 – 6 Hours',
    pageLength: '2 Pages',
    description: 'Build the analytics layer of an online store. Generate realistic data for customers, products, orders and order items (at least 200,000 order items), then answer business questions with advanced SQL: revenue trends, top products per category, customer cohorts and repeat purchases. Make the slow reports fast with the right indexes and a materialized view that refreshes without blocking readers. The starter script creates the tables, generates sample data and prints daily revenue.',
    objectives: [
      'Generate large, realistic test data with generate_series and random()',
      'Answer business questions with joins, CTEs and window functions',
      'Read EXPLAIN (ANALYZE, BUFFERS) and design indexes that remove sequential scans',
      'Build a materialized view with a unique index and REFRESH CONCURRENTLY',
      'Document performance with before-and-after measurements'
    ],
    requirements: [
      'Reports: daily revenue with a 7-day moving average, top 3 products per category, month-over-month growth (LAG), customers who bought electronics but never furniture, and repeat-purchase rate',
      'At least three indexes justified with EXPLAIN ANALYZE output before and after',
      'A materialized view daily_kpis (orders, revenue, average order value) with a unique index and a concurrent refresh command',
      'A view that hides customer emails and phone numbers for an analyst role, with GRANTs',
      'A tuning report in the README with timings and plans'
    ],
    starterCode: 'CREATE TABLE products (\n    product_id INT PRIMARY KEY,\n    name       TEXT NOT NULL,\n    category   TEXT NOT NULL,\n    price      NUMERIC(10,2) NOT NULL CHECK (price > 0)\n);\nCREATE TABLE orders (\n    order_id   BIGINT PRIMARY KEY,\n    ordered_on DATE NOT NULL\n);\nCREATE TABLE order_items (\n    order_id   BIGINT NOT NULL REFERENCES orders,\n    product_id INT NOT NULL REFERENCES products,\n    quantity   INT NOT NULL CHECK (quantity > 0),\n    unit_price NUMERIC(10,2) NOT NULL\n);\n\nINSERT INTO products VALUES\n (1, \'Laptop\', \'Electronics\', 50000), (2, \'Headphones\', \'Electronics\', 2000), (3, \'Desk\', \'Furniture\', 8000);\nINSERT INTO orders SELECT g, DATE \'2026-03-01\' + (g % 3) FROM generate_series(1, 6) g;\nINSERT INTO order_items SELECT o.order_id, 1 + (o.order_id % 3), 1, p.price\nFROM orders o JOIN products p ON p.product_id = 1 + (o.order_id % 3);\n\n-- TODO: bulk data, the five reports, indexes, materialized view and the analyst view\nSELECT o.ordered_on, SUM(oi.quantity * oi.unit_price) AS revenue\nFROM orders o JOIN order_items oi ON oi.order_id = o.order_id\nGROUP BY o.ordered_on\nORDER BY o.ordered_on;',
    expectedOutput: ' ordered_on |  revenue\n------------+-----------\n 2026-03-01 | 100000.00\n 2026-03-02 |   4000.00\n 2026-03-03 |  16000.00\n(3 rows)'
  },
  {
    id: 'pg-proj-3',
    projectNumber: 3,
    title: 'Project 3: Secure Banking Ledger with Audit and Recovery',
    subtitle: 'Modules 07, 10, 11, 13 & 14 – transactions, triggers, security and backups',
    difficulty: 'Advanced',
    estimatedTime: '6 – 8 Hours',
    pageLength: '2 – 3 Pages',
    description: 'Build the core of a small bank: accounts, a double-entry ledger and safe transfers. Every transfer must be atomic, idempotent and safe under heavy concurrency; balances can never go negative; every change is audited; and each customer can see only their own accounts. Finally, prove that you can recover: take a backup, simulate a mistake and restore. The starter script creates accounts and performs one transfer with a procedure.',
    objectives: [
      'Implement a double-entry ledger with transactional transfers',
      'Prevent lost updates and deadlocks by locking accounts in a fixed order',
      'Make transfers idempotent with a unique idempotency key',
      'Audit every change with a trigger and protect data with roles and row-level security',
      'Back up with pg_dump and pg_basebackup and demonstrate a restore'
    ],
    requirements: [
      'A transfer procedure that locks both accounts in id order, checks the balance, writes two ledger entries and updates balances in one transaction',
      'A unique idempotency_key so retrying the same request never transfers twice',
      'An audit trigger storing old and new rows as JSONB, and an append-only audit table (no UPDATE/DELETE for the app role)',
      'Roles: bank_owner, bank_app (no superuser) and teller; RLS so a customer session sees only its own accounts',
      'A concurrency test with pgbench (50 clients) proving balances stay correct, and a backup/restore demonstration documented in the README'
    ],
    starterCode: 'CREATE TABLE accounts (\n    account_id INT PRIMARY KEY,\n    owner_name TEXT NOT NULL,\n    balance    NUMERIC(14,2) NOT NULL CHECK (balance >= 0)\n);\nCREATE TABLE ledger (\n    entry_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    account_id INT NOT NULL REFERENCES accounts,\n    amount     NUMERIC(14,2) NOT NULL,\n    created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nINSERT INTO accounts VALUES (1, \'Asha Rao\', 10000), (2, \'Kiran Reddy\', 2000);\n\nCREATE PROCEDURE transfer(p_from INT, p_to INT, p_amount NUMERIC)\nLANGUAGE plpgsql AS $$\nBEGIN\n    PERFORM 1 FROM accounts WHERE account_id IN (p_from, p_to) ORDER BY account_id FOR UPDATE;\n    UPDATE accounts SET balance = balance - p_amount WHERE account_id = p_from;\n    UPDATE accounts SET balance = balance + p_amount WHERE account_id = p_to;\n    INSERT INTO ledger (account_id, amount) VALUES (p_from, -p_amount), (p_to, p_amount);\nEND $$;\n\nCALL transfer(1, 2, 2500);\n\n-- TODO: idempotency, audit trigger, roles and RLS, concurrency test, backup and restore\nSELECT account_id, owner_name, balance FROM accounts ORDER BY account_id;',
    expectedOutput: ' account_id | owner_name  | balance\n------------+-------------+---------\n          1 | Asha Rao    | 7500.00\n          2 | Kiran Reddy | 4500.00\n(2 rows)'
  }
];

export const FINAL_PROJECT = {
  id: 'pg-final-capstone',
  title: 'PostgreSQL Capstone: A Production-Ready Database',
  description: 'Design and build a complete PostgreSQL database for a real system of your choice, such as banking, e-commerce, hospital, HRMS, CRM, an LMS or a library. It must be normalized with strong constraints, loaded with realistic data, tuned with evidence, secured with least-privilege roles, audited, backed up with a tested restore and runnable with Docker Compose. Explain your design decisions as you would to a senior engineer.',
  rubric: [
    'A 3NF schema with an ER diagram, identity keys, foreign keys with deliberate actions, CHECK, UNIQUE and (where relevant) exclusion constraints',
    'Versioned migrations and seed scripts that load at least 100,000 realistic rows',
    'Ten business queries including joins, CTEs, window functions and a recursive query, with sample output',
    'Three tuned queries with EXPLAIN (ANALYZE, BUFFERS) before and after, and justified indexes',
    'Least-privilege roles, row-level security or column protection for sensitive data, and an audit trigger',
    'A backup script, a documented restore test and a Docker Compose setup, with a clear README'
  ],
  instructions: 'Submit your GitHub repository URL and a link to a short recorded walkthrough of the schema, the queries and the restore test.',
  allowedFileTypes: ['.zip', '.pdf', '.md', '.sql'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
