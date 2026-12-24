export default {
  n: 11,
  title: 'Transactions and Concurrency Control',
  description: 'ACID properties, transaction boundaries and savepoints, MVCC and snapshots, isolation levels (Read Committed, Repeatable Read, Serializable) and their anomalies, row, table and advisory locks, deadlocks and lock monitoring, SELECT FOR UPDATE and SKIP LOCKED work queues, two-phase commit, transaction ID wraparound, idle-in-transaction problems, and production concurrency patterns.',
  intro: 'Imagine Asha transfers ₹5,000 to Kiran. The bank must subtract from Asha\'s account and add to Kiran\'s. If the server crashes between the two steps, money must not vanish or appear from nowhere. And while this happens, thousands of other customers are reading and writing the same tables. Transactions and concurrency control make this safe.\n\nA transaction groups statements into one all-or-nothing unit. PostgreSQL guarantees the ACID properties for every transaction, and it uses MVCC (Multi-Version Concurrency Control) so that readers never block writers and writers never block readers. Each transaction sees a consistent snapshot of the data, even while others change it.\n\nConcurrency still creates puzzles: two users buying the last ticket, a report seeing half-finished changes, two sessions waiting for each other forever. In this module you will learn how PostgreSQL handles these cases, which isolation level to choose, how locks work, how to build a reliable job queue and how to avoid the operational traps of long and idle transactions.',
  objectives: [
    'Explain atomicity, consistency, isolation and durability with real examples.',
    'Use BEGIN, COMMIT, ROLLBACK and SAVEPOINT correctly.',
    'Describe how MVCC uses row versions and snapshots.',
    'Choose an isolation level and recognise dirty reads, non-repeatable reads, phantoms and lost updates.',
    'Use row locks, table locks and advisory locks; detect and prevent deadlocks.',
    'Build a work queue with FOR UPDATE SKIP LOCKED and avoid wraparound and idle-in-transaction problems.'
  ],
  terms: [
    ['Transaction', 'A group of statements that succeed or fail together.'],
    ['Atomicity', 'All statements of a transaction take effect, or none do.'],
    ['Consistency', 'A transaction moves the database from one valid state to another, respecting all rules.'],
    ['Isolation', 'Concurrent transactions do not see each other\'s unfinished work.'],
    ['Durability', 'Once committed, changes survive crashes.'],
    ['Savepoint', 'A marker inside a transaction you can roll back to without abandoning the whole transaction.'],
    ['MVCC', 'Multi-Version Concurrency Control: updates create new row versions so readers see a stable snapshot.'],
    ['Snapshot', 'The set of committed transactions visible to a statement or transaction.'],
    ['Isolation level', 'How strictly a transaction is protected from others: Read Committed, Repeatable Read, Serializable.'],
    ['Deadlock', 'Two or more transactions each waiting for a lock the other holds.'],
    ['Advisory lock', 'An application-defined lock on a number, managed by PostgreSQL.'],
    ['Transaction ID wraparound', 'The risk when 32-bit transaction counters run out; prevented by VACUUM freezing old rows.']
  ],
  diagramTitle: 'A bank transfer as one transaction',
  ascii: '  Session A (transfer)                     Session B (balance report)\n  BEGIN;\n  UPDATE accounts SET balance = balance - 5000\n   WHERE id = \'ASHA\';      -> new version of ASHA row (not yet visible)\n                                           SELECT balance FROM accounts\n                                            WHERE id = \'ASHA\';\n                                           -> sees the OLD committed balance\n  UPDATE accounts SET balance = balance + 5000\n   WHERE id = \'KIRAN\';\n  COMMIT;                  -> both new versions become visible together\n                                           SELECT ... -> now sees new balances\n\n  Crash before COMMIT?  -> neither change happened (atomicity)\n  Crash after COMMIT?   -> both changes are in the WAL (durability)',
  diagramExplain: 'Inside the transaction, changes create new row versions that other sessions cannot see. At COMMIT both changes become visible at the same moment. A crash before COMMIT leaves no trace, and after COMMIT the WAL guarantees the changes survive.',
  sections: [
    {
      h: '1. ACID properties',
      t: 'Atomicity: a transaction is all or nothing. In the bank transfer, the debit and the credit both happen or neither does. If any statement fails, or you ROLLBACK, PostgreSQL undoes every change in the transaction.\n\nConsistency: every transaction must leave the database valid. Constraints (NOT NULL, CHECK, UNIQUE, FOREIGN KEY) are checked, and a transaction that would break one fails. If a CHECK (balance >= 0) exists, a transfer that would overdraw Asha\'s account is rejected and nothing changes.\n\nIsolation: concurrent transactions behave as if they ran with some degree of separation; how much is set by the isolation level. Durability: once COMMIT returns, the change is safe, because PostgreSQL has written it to the write-ahead log on disk. Even a power cut one millisecond later cannot lose it.',
      table: [
        ['Property', 'Promise', 'How PostgreSQL delivers it'],
        ['Atomicity', 'All or nothing', 'Changes become visible only at commit; rollback discards them'],
        ['Consistency', 'Rules always hold', 'Constraints and triggers checked for every change'],
        ['Isolation', 'No interference', 'MVCC snapshots and isolation levels'],
        ['Durability', 'Committed means permanent', 'WAL flushed to disk at commit']
      ]
    },
    {
      h: '2. Transaction boundaries and savepoints',
      t: 'By default psql and most drivers run in autocommit mode: each statement is its own transaction and commits immediately. To group statements, start with BEGIN (or START TRANSACTION), run your statements, then COMMIT to save or ROLLBACK to cancel. In PostgreSQL, DDL is transactional too, so CREATE TABLE inside a rolled-back transaction disappears.\n\nIf a statement fails inside a transaction, PostgreSQL marks the transaction as aborted: every following statement fails with "current transaction is aborted" until you ROLLBACK. A SAVEPOINT lets you recover from part of a transaction: SAVEPOINT before_bonus; ... ROLLBACK TO SAVEPOINT before_bonus; undoes only the work after the savepoint and keeps the transaction alive.\n\nKeep transactions short. A transaction holds locks and keeps old row versions alive until it ends. Do all the slow work (calling APIs, waiting for users) outside the transaction, and open it only for the database changes.',
      code: 'BEGIN;\nUPDATE employees SET salary = salary + 5000 WHERE emp_id = 104;\nSAVEPOINT before_bonus;\nUPDATE employees SET salary = salary + 50000 WHERE dept_id = 2;   -- too generous\nROLLBACK TO SAVEPOINT before_bonus;                                -- undo only the bonus\nUPDATE employees SET salary = salary + 2000 WHERE dept_id = 2;\nCOMMIT;'
    },
    {
      h: '3. MVCC internals and snapshots',
      t: 'PostgreSQL never overwrites a row in place. An UPDATE writes a new version of the row and marks the old version as expired; a DELETE just marks the row as expired. Each row version carries two hidden fields: xmin, the id of the transaction that created it, and xmax, the id of the transaction that deleted or replaced it.\n\nWhen a statement starts (or a transaction, at higher isolation levels), it takes a snapshot: a record of which transactions had committed at that moment. A row version is visible if its creating transaction committed before the snapshot and its deleting transaction had not. Readers therefore see a consistent picture without taking locks, and writers do not wait for readers.\n\nThe cost is old row versions, called dead tuples, that stay in the table until no running transaction can still see them. VACUUM (usually autovacuum) removes them and makes the space reusable. Long-running transactions prevent this clean-up, which leads to table bloat; that is one more reason to keep transactions short.',
      code: '-- hidden system columns show MVCC at work\nSELECT xmin, xmax, emp_id, salary FROM employees WHERE emp_id = 104;\n\nBEGIN;\nUPDATE employees SET salary = salary + 1000 WHERE emp_id = 104;\nSELECT xmin, xmax, emp_id, salary FROM employees WHERE emp_id = 104;  -- new xmin\nSELECT txid_current();\nROLLBACK;'
    },
    {
      h: '4. Isolation levels and anomalies',
      t: 'Concurrency can cause anomalies. A dirty read sees another transaction\'s uncommitted change (PostgreSQL never allows this). A non-repeatable read: you read a row twice in one transaction and get different values because someone committed in between. A phantom read: you run the same query twice and new matching rows appear. A lost update: two transactions read the same value, both add to it, and one change overwrites the other. A serialization anomaly (write skew): two transactions each check a rule, both see it satisfied, both write, and together they break it.\n\nRead Committed is the default: each statement sees data committed before that statement began. It prevents dirty reads but allows non-repeatable reads and phantoms between statements. Repeatable Read takes one snapshot for the whole transaction, so repeated reads give the same results and phantoms do not appear; if you try to update a row that another transaction changed after your snapshot, you get a serialization error and must retry. Serializable guarantees the result is the same as if transactions ran one after another; PostgreSQL detects dangerous patterns and aborts one transaction with a serialization failure, which the application must retry.\n\nUse Read Committed for most work, Repeatable Read for consistent reports, and Serializable for complex rules that must never break, together with retry logic.',
      table: [
        ['Isolation level', 'Dirty read', 'Non-repeatable read', 'Phantom', 'Serialization anomaly'],
        ['Read Committed (default)', 'No', 'Possible', 'Possible', 'Possible'],
        ['Repeatable Read', 'No', 'No', 'No (in PostgreSQL)', 'Possible'],
        ['Serializable', 'No', 'No', 'No', 'No (one transaction is aborted)']
      ]
    },
    {
      h: '5. Preventing lost updates',
      t: 'A lost update happens when an application reads a value, calculates a new one and writes it back, while another session does the same: SELECT stock (10), then UPDATE SET stock = 9; the other session also read 10 and writes 9, so two sales reduced stock by only one.\n\nThere are four standard fixes. First, do the calculation in SQL in one statement: UPDATE products SET stock = stock - 1 WHERE id = 3 AND stock > 0. PostgreSQL locks the row while updating, so concurrent updates queue correctly. Second, lock the row when you read it: SELECT ... FOR UPDATE, then UPDATE in the same transaction. Third, optimistic locking: keep a version column, update WHERE id = 3 AND version = 7 and SET version = version + 1; if zero rows change, someone else changed it first, so reload and retry. Fourth, use Repeatable Read or Serializable and retry on serialization errors.\n\nThe atomic UPDATE is the simplest and fastest whenever the logic fits in SQL.',
      code: '-- safe even when 100 users buy at the same moment\nUPDATE products\nSET stock = stock - 1\nWHERE product_id = 3 AND stock > 0\nRETURNING stock;\n\n-- optimistic locking with a version column\nUPDATE documents\nSET body = \'new text\', version = version + 1\nWHERE doc_id = 42 AND version = 7;   -- 0 rows updated means someone else saved first'
    },
    {
      h: '6. Row, table and advisory locks',
      t: 'PostgreSQL takes locks automatically. Every UPDATE and DELETE locks the rows it changes until the transaction ends; another transaction that wants to change the same row waits. Plain SELECTs take no row locks. You can lock rows explicitly when you read them: FOR UPDATE (I will change this row), FOR NO KEY UPDATE, FOR SHARE (nobody may change it while I work) and FOR KEY SHARE. NOWAIT fails immediately instead of waiting, and SKIP LOCKED skips rows that others have locked.\n\nTable-level locks are also automatic: SELECT takes ACCESS SHARE, INSERT/UPDATE/DELETE take ROW EXCLUSIVE, and most ALTER TABLE commands take ACCESS EXCLUSIVE, which blocks everything, even reads. That is why schema changes on busy tables need care and a lock_timeout. LOCK TABLE takes a table lock explicitly, which is rarely needed.\n\nAdvisory locks are locks on an application-chosen number, not on data: pg_advisory_lock(42) and pg_advisory_unlock(42), or pg_try_advisory_lock to avoid waiting, and pg_advisory_xact_lock to release automatically at the end of the transaction. They are perfect for "only one copy of this nightly job may run at a time".',
      code: '-- lock one account row while transferring\nBEGIN;\nSELECT balance FROM accounts WHERE account_id = \'ASHA\' FOR UPDATE;\nUPDATE accounts SET balance = balance - 5000 WHERE account_id = \'ASHA\';\nUPDATE accounts SET balance = balance + 5000 WHERE account_id = \'KIRAN\';\nCOMMIT;\n\n-- make sure only one instance of a job runs\nSELECT pg_try_advisory_lock(1001) AS got_lock;   -- true for the first caller, false for others'
    },
    {
      h: '7. Deadlocks and lock monitoring',
      t: 'A deadlock happens when transaction A holds a lock that B needs while B holds a lock that A needs. Neither can continue. PostgreSQL checks for deadlocks after deadlock_timeout (1 second by default), aborts one of the transactions with "deadlock detected", and lets the other continue. The application should retry the aborted transaction.\n\nThe classic cause is updating the same rows in different orders: A updates account 1 then 2, while B updates 2 then 1. The cure is a consistent order: always lock rows in the same order, for example by primary key (ORDER BY account_id FOR UPDATE). Keeping transactions short also reduces the chance of deadlocks.\n\nTo see who is waiting for whom, query pg_stat_activity (state, wait_event_type, query, xact_start) and pg_locks; pg_blocking_pids(pid) returns the sessions blocking a given process. In an emergency, pg_cancel_backend(pid) cancels a query and pg_terminate_backend(pid) disconnects a session. Set log_lock_waits = on to log long waits.',
      code: '-- which sessions are blocked, and by whom?\nSELECT pid, usename, state, wait_event_type,\n       pg_blocking_pids(pid) AS blocked_by,\n       now() - xact_start AS xact_age,\n       left(query, 60) AS query\nFROM pg_stat_activity\nWHERE cardinality(pg_blocking_pids(pid)) > 0;\n\n-- avoid deadlocks: lock accounts in a fixed order\nSELECT * FROM accounts WHERE account_id IN (\'ASHA\', \'KIRAN\')\nORDER BY account_id FOR UPDATE;'
    },
    {
      h: '8. SELECT FOR UPDATE SKIP LOCKED: work queues',
      t: 'Many systems need a job queue: send emails, process payments, resize images. A table of jobs works well if several workers can each take a different job without two workers taking the same one. SELECT ... FOR UPDATE SKIP LOCKED makes this easy and safe: each worker locks the first available row, and other workers simply skip locked rows instead of waiting.\n\nA worker runs, in one transaction, "select the oldest pending job FOR UPDATE SKIP LOCKED LIMIT 1", processes it, marks it done and commits. If the worker crashes, the transaction rolls back, the lock is released, and another worker can take the job. Add a partial index on pending jobs so finding the next one stays fast.\n\nThis pattern supports thousands of jobs per second, keeps jobs transactional with your data, and avoids running a separate message broker for many use cases. Combine it with LISTEN/NOTIFY to wake workers instantly instead of polling.',
      code: 'CREATE TABLE jobs (\n    job_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    kind     TEXT NOT NULL,\n    payload  JSONB NOT NULL,\n    status   TEXT NOT NULL DEFAULT \'pending\',\n    run_at   TIMESTAMPTZ NOT NULL DEFAULT now()\n);\nCREATE INDEX jobs_pending_idx ON jobs (run_at) WHERE status = \'pending\';\n\n-- each worker, in a loop\nBEGIN;\nSELECT job_id, kind, payload\nFROM jobs\nWHERE status = \'pending\' AND run_at <= now()\nORDER BY run_at\nFOR UPDATE SKIP LOCKED\nLIMIT 1;\n-- ... do the work ...\nUPDATE jobs SET status = \'done\' WHERE job_id = $1;\nCOMMIT;'
    },
    {
      h: '9. Two-phase commit',
      t: 'Sometimes one business action must update two different databases (or a database and a message system) atomically. Two-phase commit (2PC) coordinates this. In phase one, each participant runs PREPARE TRANSACTION \'id\': the work is saved durably but not yet committed, and the transaction survives even a restart. In phase two, the coordinator runs COMMIT PREPARED \'id\' everywhere, or ROLLBACK PREPARED if any participant failed.\n\nPostgreSQL disables this by default (max_prepared_transactions = 0). It is used by distributed transaction managers, not by everyday applications. Prepared transactions that are forgotten hold locks and block VACUUM indefinitely, so they must be monitored in pg_prepared_xacts.\n\nMost modern systems avoid 2PC and use patterns such as the transactional outbox: write the business change and an "outbox" message in the same local transaction, and let a separate process publish the message.'
    },
    {
      h: '10. Transaction ID wraparound and idle-in-transaction sessions',
      t: 'Transaction ids are 32-bit numbers, about 4 billion values, and PostgreSQL compares them in a circle. To stay correct, old rows must be frozen (marked as visible to everyone) by VACUUM before about 2 billion new transactions pass. Autovacuum does this automatically. If it cannot, for example because a long transaction or a forgotten replication slot blocks it, PostgreSQL first warns and finally refuses new transactions to protect the data. Monitor age(datfrozenxid) per database; it should stay far below 2 billion.\n\nIdle-in-transaction sessions are connections that ran BEGIN and then stopped doing anything, often because of a bug or a developer who left psql open. They hold locks and prevent VACUUM from removing dead rows, causing bloat and blocking schema changes. Set idle_in_transaction_session_timeout (for example 5 minutes) so PostgreSQL ends them, and set statement_timeout for application roles so runaway queries are cancelled.\n\nPostgreSQL 17 and 18 continue to improve freezing and vacuum, but the basic rules remain: short transactions, healthy autovacuum and good monitoring.',
      code: '-- how close is each database to wraparound?\nSELECT datname, age(datfrozenxid) AS xid_age\nFROM pg_database\nORDER BY xid_age DESC;\n\n-- sessions idle in a transaction for more than 5 minutes\nSELECT pid, usename, now() - state_change AS idle_for, left(query, 60) AS last_query\nFROM pg_stat_activity\nWHERE state = \'idle in transaction\' AND now() - state_change > INTERVAL \'5 minutes\';\n\nALTER ROLE app_user SET idle_in_transaction_session_timeout = \'5min\';\nALTER ROLE app_user SET statement_timeout = \'30s\';'
    },
    {
      h: '11. Production concurrency patterns',
      t: 'A few patterns solve most real problems. Atomic updates in SQL (stock = stock - 1 WHERE stock > 0) prevent lost updates without explicit locks. Unique constraints and ON CONFLICT make inserts idempotent, so a retried request does not create duplicates; store an idempotency key from the client for payment APIs. Exclusion constraints stop overlapping bookings. SKIP LOCKED queues distribute work. Advisory locks ensure singleton jobs.\n\nDesign applications to retry. Serialization failures (SQLSTATE 40001) and deadlocks (40P01) are normal in busy systems; a small retry loop with a short random delay fixes them. Keep transactions short, lock rows in a consistent order and set timeouts.\n\nTest concurrency on purpose: open two psql sessions and run statements step by step, or use pgbench with a custom script to simulate hundreds of users. Bugs that never appear on a laptop often appear on the first day of a sale.'
    }
  ],
  lab: {
    title: 'Hands-on Lab 11: see concurrency with two psql sessions',
    steps: [
      ['Create an accounts table on your own PostgreSQL.', 'CREATE TABLE accounts (account_id TEXT PRIMARY KEY, balance NUMERIC(12,2) NOT NULL CHECK (balance >= 0));\nINSERT INTO accounts VALUES (\'ASHA\', 10000), (\'KIRAN\', 2000);', 'The CHECK prevents negative balances.'],
      ['Run a transfer as one transaction and see atomicity on failure.', 'BEGIN;\nUPDATE accounts SET balance = balance - 15000 WHERE account_id = \'ASHA\';  -- fails the CHECK\nUPDATE accounts SET balance = balance + 15000 WHERE account_id = \'KIRAN\';\nROLLBACK;\nSELECT * FROM accounts;', 'After the error the transaction is aborted; ROLLBACK leaves balances unchanged.'],
      ['Session 1: start a transaction and update without committing.', 'BEGIN;\nUPDATE accounts SET balance = balance - 1000 WHERE account_id = \'ASHA\';', 'Leave this session open.'],
      ['Session 2: read and then try to update the same row.', 'SELECT * FROM accounts WHERE account_id = \'ASHA\';   -- sees 10000 (old version)\nUPDATE accounts SET balance = balance - 500 WHERE account_id = \'ASHA\';  -- waits', 'Readers are not blocked; writers wait for the row lock.'],
      ['Session 1: commit, then watch session 2 continue.', 'COMMIT;', 'Session 2 now applies its update on top: the final balance is 8500.'],
      ['Create a deadlock on purpose and read the error.', '-- S1: BEGIN; UPDATE accounts SET balance = balance + 1 WHERE account_id = \'ASHA\';\n-- S2: BEGIN; UPDATE accounts SET balance = balance + 1 WHERE account_id = \'KIRAN\';\n-- S1: UPDATE accounts SET balance = balance + 1 WHERE account_id = \'KIRAN\';  (waits)\n-- S2: UPDATE accounts SET balance = balance + 1 WHERE account_id = \'ASHA\';   (deadlock detected)', 'PostgreSQL aborts one session after about a second. Lock rows in the same order to avoid this.']
    ]
  },
  examples: [
    {
      title: 'An atomic stock update in the sample database',
      code: 'UPDATE products\nSET price = price - 10\nWHERE product_id = 5 AND price > 10\nRETURNING name, price;',
      out: '        name         | price\n---------------------+------\n Python Crash Course |    29\n(1 row)',
      explanation: 'The check (price > 10) and the change happen in one statement, so two concurrent sessions can never both pass the check with stale data. Reset the Practice Lab data afterwards.',
      run: true
    },
    {
      title: 'Retry logic for serialization failures (Python sketch)',
      lang: 'python',
      code: 'import random, time\nimport psycopg\n\ndef transfer(conn, src, dst, amount, retries=5):\n    for attempt in range(retries):\n        try:\n            with conn.transaction():\n                conn.execute("SET TRANSACTION ISOLATION LEVEL SERIALIZABLE")\n                conn.execute("UPDATE accounts SET balance = balance - %s WHERE account_id = %s", (amount, src))\n                conn.execute("UPDATE accounts SET balance = balance + %s WHERE account_id = %s", (amount, dst))\n            return True\n        except psycopg.errors.SerializationFailure:\n            time.sleep(random.uniform(0.01, 0.1) * (attempt + 1))\n    return False',
      explanation: 'Serializable transactions may be aborted when they conflict; the safe response is to retry the whole transaction with a short random delay.'
    }
  ],
  best: [
    'Keep transactions short and never wait for users or external APIs inside one.',
    'Do read-modify-write in a single SQL statement whenever possible.',
    'Lock rows in a consistent order to avoid deadlocks.',
    'Use FOR UPDATE SKIP LOCKED for job queues and advisory locks for singleton jobs.',
    'Retry transactions that fail with serialization errors or deadlocks.',
    'Set idle_in_transaction_session_timeout and statement_timeout, and monitor transaction id age.'
  ],
  mistakes: [
    'Reading a value in the application, changing it and writing it back without locking (lost updates).',
    'Leaving a psql session open in a transaction and blocking VACUUM and schema changes.',
    'Updating the same rows in different orders in different code paths.',
    'Using Serializable without retry logic in the application.',
    'Running ALTER TABLE on a busy table without a lock_timeout and freezing the app.',
    'Ignoring autovacuum warnings about transaction id wraparound.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Explain each ACID property using an online food order as the example.\n2. Write a transaction with a savepoint that applies a discount, rolls back part of it and commits the rest.\n3. Describe a lost update in a ticket booking system and fix it in two different ways.\n4. Which isolation level would you use for a month-end report that must see one consistent snapshot? Why?\n5. Write the SQL a worker uses to safely take the next pending email job from a jobs table.'
  },
  mini: {
    title: 'Mini project: a safe ticket booking engine',
    objective: 'Sell limited seats correctly under heavy concurrency.',
    requirements: [
      'Tables: events (with seats_left) and bookings, with constraints that stop overselling.',
      'A booking statement that decrements seats atomically and inserts the booking in one transaction.',
      'An idempotency key so a retried request never books twice.',
      'A pgbench script with 50 clients booking the last 10 seats; prove exactly 10 bookings succeed.'
    ],
    deliverable: 'booking.sql, bench.sql and a short report with the pgbench result.'
  },
  takeaways: [
    'Transactions make groups of statements atomic, consistent, isolated and durable.',
    'MVCC keeps row versions so readers and writers do not block each other.',
    'Read Committed is the default; Repeatable Read and Serializable give stronger guarantees with retries.',
    'Row locks, advisory locks and SKIP LOCKED solve real concurrency problems; consistent order prevents deadlocks.',
    'Short transactions, timeouts and healthy autovacuum prevent bloat and wraparound trouble.'
  ],
  quickRef: [
    'BEGIN; ... SAVEPOINT s; ... ROLLBACK TO SAVEPOINT s; ... COMMIT;',
    'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ | SERIALIZABLE;',
    'SELECT ... FOR UPDATE [NOWAIT | SKIP LOCKED];',
    'pg_try_advisory_lock(id) · pg_blocking_pids(pid) · pg_cancel_backend(pid)',
    'idle_in_transaction_session_timeout · statement_timeout · age(datfrozenxid)'
  ],
  refs: [
    ['Transactions tutorial', 'https://www.postgresql.org/docs/current/tutorial-transactions.html'],
    ['Concurrency control (MVCC)', 'https://www.postgresql.org/docs/current/mvcc.html'],
    ['Transaction isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html'],
    ['Explicit locking', 'https://www.postgresql.org/docs/current/explicit-locking.html'],
    ['Preventing transaction ID wraparound', 'https://www.postgresql.org/docs/current/routine-vacuuming.html#VACUUM-FOR-WRAPAROUND']
  ],
  quiz: [
    ['Which ACID property guarantees a committed change survives a crash?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 3, 'Durability: the change is in the WAL on disk before COMMIT returns.'],
    ['What is PostgreSQL\'s default isolation level?', ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], 1, 'Each statement sees data committed before it started.'],
    ['How does MVCC let readers avoid blocking writers?', ['It locks every row', 'Updates create new row versions and readers see a snapshot', 'It copies the whole table', 'It disables writes during reads'], 1, 'Readers use older visible versions while writers create new ones.'],
    ['Which clause lets several workers take different jobs from a queue table without waiting?', ['FOR SHARE', 'FOR UPDATE SKIP LOCKED', 'LOCK TABLE', 'NOWAIT only'], 1, 'Locked rows are skipped, so each worker gets a different job.'],
    ['What is the best way to prevent deadlocks between two code paths updating the same accounts?', ['Use bigger servers', 'Lock rows in the same order everywhere', 'Disable deadlock detection', 'Use unlogged tables'], 1, 'A consistent lock order removes the circular wait.']
  ],

  skills: ['Write correct transactions', 'Choose isolation levels', 'Handle locks and deadlocks', 'Build concurrency-safe features'],
  prereq: ['Module 05: DML', 'Module 07: constraints'],
  analogy: 'A transaction is like a train ticket booking at a counter: the clerk reserves the seat, takes your payment and prints the ticket, and only when all three are done does the booking exist. If the payment fails, the seat is released as if nothing happened. MVCC is like each customer looking at a printed seat chart from the moment they arrived, so the clerk can keep updating the live chart without stopping anyone from reading.',
  why: 'Payments, bookings, inventory and banking all depend on correct transactions. Concurrency bugs cause overselling, double charges and lost money, and they appear only under real load. Interviews for backend and fintech roles ask about ACID, isolation levels, lost updates, deadlocks and SKIP LOCKED queues.',
  workflow: {
    title: 'Life of a safe money transfer',
    nodes: [
      ['begin', 'BEGIN', 'Start the transaction', 'Transfer request', 'Open transaction', 'Everything after this is one unit.'],
      ['lock', 'Lock', 'Lock both accounts in order', 'SELECT ... ORDER BY id FOR UPDATE', 'Rows locked', 'A fixed order prevents deadlocks.'],
      ['check', 'Check', 'Enough balance?', 'Current balances', 'Go / stop', 'Constraints also protect against negative balances.'],
      ['update', 'Update', 'Debit and credit', 'Two UPDATEs', 'New row versions', 'Other sessions still see the old committed values.'],
      ['commit', 'COMMIT', 'Make it permanent', 'WAL flush', 'Both changes visible together', 'Durable even if the server crashes next.'],
      ['retry', 'Retry if needed', 'Handle conflicts', 'Deadlock or serialization error', 'Successful transfer', 'Retry the whole transaction with a short delay.']
    ],
    explanation: 'Begin, lock in order, check, update, commit and retry on conflict: this pattern keeps money and stock correct under any load.'
  },
  caseStudy: {
    title: 'Overselling during a flash sale',
    problem: 'An online store sold 1,140 phones in a flash sale when only 1,000 were in stock.',
    data: 'The app read stock with SELECT, checked it in code and wrote stock - 1 back. Thousands of requests ran at the same time.',
    steps: ['Engineers reproduced the issue with pgbench and 200 concurrent clients.', 'They replaced the read-check-write code with UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock.', 'An order was created only if the UPDATE returned a row, inside the same transaction.', 'They added CHECK (stock >= 0) as a final guard and an idempotency key on orders.'],
    result: 'The next sale sold exactly the available stock with no overselling and no duplicate orders.',
    limitations: 'Very hot rows (one product bought by thousands per second) can still become a bottleneck; some systems split stock into several rows to spread the load.'
  },
  exercises: [
    { title: 'Name the anomaly', objective: 'Recognise isolation anomalies.', problem: 'In one transaction you run the same SELECT twice and the second time a new matching row appears. What is this called?', options: ['Dirty read', 'Phantom read', 'Lost update', 'Deadlock'], answer: 1, hints: ['A new row "appears" like a ghost.'], solution: ['New matching rows between reads are phantoms.'], explanation: 'Repeatable Read and Serializable prevent phantoms in PostgreSQL.' },
    { title: 'Deadlock timeout', objective: 'Know the default.', problem: 'After how many seconds (default deadlock_timeout) does PostgreSQL check for a deadlock?', answer: 1, hints: ['It is short, about one second.'], solution: ['deadlock_timeout defaults to 1s.'], explanation: 'One transaction is then aborted with "deadlock detected".' },
    { title: 'Undo part of a transaction', type: 'Short answer', objective: 'Recall savepoints.', problem: 'Which SQL keyword creates a marker inside a transaction that you can roll back to?', accept: ['SAVEPOINT', 'savepoint'], hints: ['It saves a point.'], solution: ['SAVEPOINT'], explanation: 'ROLLBACK TO SAVEPOINT name undoes only the later work.' },
    { title: 'Concurrent decrements', objective: 'Reason about atomic updates.', problem: 'Stock is 10. Three sessions each run UPDATE products SET stock = stock - 1 WHERE id = 1 AND stock > 0 and commit. What is the final stock?', answer: 7, hints: ['Each UPDATE waits for the previous one and sees its result.'], solution: ['10 − 3 = 7.'], explanation: 'Atomic updates queue on the row lock, so no update is lost.' }
  ],
  checks: [
    ['What happens to statements after an error inside a transaction?', ['They run normally', 'They fail until ROLLBACK (or ROLLBACK TO SAVEPOINT)', 'They are queued', 'They commit automatically'], 1, 'The transaction is aborted; PostgreSQL refuses further commands until you roll back.'],
    ['Which lock does most ALTER TABLE commands take?', ['ACCESS SHARE', 'ROW EXCLUSIVE', 'ACCESS EXCLUSIVE', 'No lock'], 2, 'ACCESS EXCLUSIVE blocks even reads, so schema changes need care.'],
    ['Why are long idle-in-transaction sessions harmful?', ['They use no resources', 'They hold locks and stop VACUUM from removing dead rows', 'They speed up queries', 'They delete data'], 1, 'Old snapshots keep dead tuples alive and locks block other work.']
  ],
  cheat: ['ACID · BEGIN / COMMIT / ROLLBACK · SAVEPOINT', 'MVCC: xmin/xmax, snapshots, VACUUM cleans dead tuples', 'Read Committed (default) · Repeatable Read · Serializable + retry', 'FOR UPDATE · NOWAIT · SKIP LOCKED · advisory locks', 'Same lock order · short transactions · timeouts · age(datfrozenxid)'],
  next: 'Module 12 is about running PostgreSQL in production: configuration, logging, monitoring, VACUUM and bloat, statistics, partitioning, checkpoints, connection pooling, upgrades, extensions, sharding and capacity planning.'
};
