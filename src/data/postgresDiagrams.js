// Presentation-style diagrams for the 15 PostgreSQL modules, drawn by
// components/diagrams/SlideDiagram.jsx (chevrons, steps, pyramid, cycle, triad, hub, columns, stack, table).

export const POSTGRES_DIAGRAMS = {
  /* ------------------------------------------------------------------ 01 */
  'pg-mod-1': {
    title: 'How PostgreSQL Answers a Query',
    subtitle: 'From your SQL to rows on the screen, safely and in order.',
    slides: [
      {
        type: 'chevrons', title: 'The life of a query', text: 'Every SELECT follows the same path.',
        steps: [
          { title: 'Connect', text: 'Client opens a session; a backend process serves it' },
          { title: 'Parse', text: 'SQL grammar, tables and columns are checked' },
          { title: 'Plan', text: 'The planner picks the cheapest way' },
          { title: 'Execute', text: 'Pages are read from cache or disk' },
          { title: 'Return', text: 'Rows go back to the client' }
        ]
      },
      {
        type: 'stack', title: 'Inside the server', text: 'Memory first, the write-ahead log for safety, data files on disk.',
        layers: [
          { title: 'Clients', text: 'psql, pgAdmin, Java, Python and Node.js apps' },
          { title: 'Backend processes', text: 'One per connection; parse, plan and execute' },
          { title: 'Shared buffers + WAL', text: 'Page cache in memory; every change logged first' },
          { title: 'Data files', text: 'Tables and indexes stored as 8 KB pages' }
        ]
      },
      {
        type: 'table', title: 'Choosing a database type',
        head: ['Type', 'Stores', 'Typical use'],
        rows: [
          ['Relational (PostgreSQL)', 'Tables with keys', 'Banking, orders, most apps'],
          ['Document', 'JSON documents', 'Flexible catalogues'],
          ['Key-value', 'Key → value', 'Caches, sessions'],
          ['Graph', 'Nodes and edges', 'Social networks'],
          ['Time-series / vector', 'Metrics / embeddings', 'Monitoring, AI search']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 02 */
  'pg-mod-2': {
    title: 'Setting Up PostgreSQL',
    subtitle: 'Install, connect, configure and create your first database safely.',
    slides: [
      {
        type: 'chevrons', title: 'From download to first table',
        steps: [
          { title: 'Choose', text: 'Version and method: installer, apt, Docker' },
          { title: 'Install', text: 'Note port, password and data directory' },
          { title: 'Verify', text: 'Service running; read the log if not' },
          { title: 'Connect', text: 'psql -U postgres' },
          { title: 'Set up', text: 'App role + database, never superuser' }
        ]
      },
      {
        type: 'columns', title: 'Two key configuration files',
        columns: [
          { title: 'postgresql.conf', subtitle: 'How the server behaves', items: ['listen_addresses, port', 'shared_buffers, work_mem', 'Logging options', 'ALTER SYSTEM writes overrides'] },
          { title: 'pg_hba.conf', subtitle: 'Who may connect', items: ['Type, database, user, address', 'scram-sha-256 for passwords', 'First matching line wins', 'Reload after editing'] }
        ]
      },
      {
        type: 'table', title: 'psql commands you will use every day',
        head: ['Command', 'What it does'],
        rows: [
          ['\\l', 'List databases'],
          ['\\c db', 'Connect to a database'],
          ['\\dt', 'List tables'],
          ['\\d table', 'Describe a table'],
          ['\\du', 'List roles'],
          ['\\timing', 'Show query time'],
          ['\\q', 'Quit']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 03 */
  'pg-mod-3': {
    title: 'PostgreSQL Building Blocks',
    subtitle: 'Where tables live, what columns hold and how rows are linked.',
    slides: [
      {
        type: 'stack', title: 'How objects are organised',
        layers: [
          { title: 'Cluster', text: 'One server, one port, many databases; roles are shared' },
          { title: 'Database', text: 'Isolated; a connection works in one at a time' },
          { title: 'Schema', text: 'A folder of objects; default is public' },
          { title: 'Table', text: 'Rows and typed columns' }
        ]
      },
      {
        type: 'table', title: 'Picking the right type',
        head: ['Value', 'Type', 'Why'],
        rows: [
          ['Counts, ids', 'INTEGER / BIGINT', 'Fast whole numbers'],
          ['Money', 'NUMERIC(12,2)', 'Exact, no rounding'],
          ['Names, text', 'TEXT', 'Any length'],
          ['Events', 'TIMESTAMPTZ', 'Exact moment with time zone'],
          ['Flags', 'BOOLEAN', 'true / false'],
          ['Flexible attributes', 'JSONB', 'Queryable documents']
        ]
      },
      {
        type: 'columns', title: 'NULL is not zero',
        columns: [
          { title: 'Wrong', subtitle: 'Never matches', items: ['WHERE phone = NULL', 'NULL = NULL is unknown', 'col <> \'x\' drops NULL rows'] },
          { title: 'Right', subtitle: 'NULL-aware', items: ['WHERE phone IS NULL', 'COALESCE(phone, \'n/a\')', 'IS DISTINCT FROM'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 04 */
  'pg-mod-4': {
    title: 'Designing a Database',
    subtitle: 'From requirements to a clean, normalized schema.',
    slides: [
      {
        type: 'chevrons', title: 'The modeling process',
        steps: [
          { title: 'Requirements', text: 'What to store and answer' },
          { title: 'Conceptual', text: 'Entities and relationships' },
          { title: 'Logical', text: 'Attributes and keys' },
          { title: 'Normalize', text: 'Each fact stored once' },
          { title: 'Physical', text: 'Types, constraints, indexes' },
          { title: 'Evolve', text: 'Versioned migrations' }
        ]
      },
      {
        type: 'steps', title: 'Normal forms in plain words',
        steps: [
          { title: '1NF: one value per cell', text: 'No lists in a column, no course1/course2/course3 columns.' },
          { title: '2NF: the whole key', text: 'In a composite-key table, every column depends on the full key.' },
          { title: '3NF: nothing but the key', text: 'No column depends on another non-key column.' },
          { title: 'Denormalize with evidence', text: 'Copy data only for measured read problems, and keep copies in sync.' }
        ]
      },
      {
        type: 'table', title: 'Relationship patterns',
        head: ['Pattern', 'Example', 'How to model'],
        rows: [
          ['One-to-many', 'Customer → orders', 'FK on the many side'],
          ['Many-to-many', 'Students ↔ courses', 'Junction table with two FKs'],
          ['One-to-one', 'Student → medical record', 'Unique FK / shared PK'],
          ['Self-reference', 'Employee → manager', 'FK to the same table']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 05 */
  'pg-mod-5': {
    title: 'Everyday SQL',
    subtitle: 'How PostgreSQL evaluates a query, and the statements you use most.',
    slides: [
      {
        type: 'chevrons', title: 'Logical order of a SELECT', text: 'Written in one order, evaluated in another.',
        steps: [
          { title: 'FROM / JOIN', text: 'Pick the tables' },
          { title: 'WHERE', text: 'Keep matching rows' },
          { title: 'GROUP BY', text: 'Make groups' },
          { title: 'HAVING', text: 'Keep matching groups' },
          { title: 'SELECT', text: 'Compute columns' },
          { title: 'ORDER / LIMIT', text: 'Sort and cut' }
        ]
      },
      {
        type: 'columns', title: 'DDL versus DML',
        columns: [
          { title: 'DDL', subtitle: 'Structure', items: ['CREATE TABLE', 'ALTER TABLE', 'DROP / TRUNCATE', 'Transactional in PostgreSQL'] },
          { title: 'DML', subtitle: 'Rows', items: ['INSERT ... RETURNING', 'UPDATE ... WHERE', 'DELETE ... WHERE', 'SELECT'] },
          { title: 'Power tools', subtitle: 'PostgreSQL extras', items: ['ON CONFLICT (UPSERT)', 'MERGE', 'COPY / \\copy', 'FILTER on aggregates'] }
        ]
      },
      {
        type: 'table', title: 'WHERE or HAVING?',
        head: ['Condition', 'Clause', 'Reason'],
        rows: [
          ['status = \'PAID\'', 'WHERE', 'A row condition, applied before grouping'],
          ['COUNT(*) > 2', 'HAVING', 'Uses an aggregate'],
          ['city = \'Pune\' AND SUM(amount) > 1000', 'Both', 'Row part in WHERE, aggregate in HAVING']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 06 */
  'pg-mod-6': {
    title: 'Advanced SQL',
    subtitle: 'Joins, CTEs and window functions for real business questions.',
    slides: [
      {
        type: 'table', title: 'Join types',
        head: ['Join', 'Keeps', 'Use it for'],
        rows: [
          ['INNER', 'Only matching rows', 'Orders with their customers'],
          ['LEFT', 'All left rows + matches', 'Customers with or without orders'],
          ['FULL', 'Everything from both', 'Comparing two lists'],
          ['CROSS', 'Every combination', 'Product × store grids'],
          ['LATERAL', 'Per-row subquery results', 'Latest order per customer']
        ]
      },
      {
        type: 'chevrons', title: 'Top N per group recipe',
        steps: [
          { title: 'Partition', text: 'PARTITION BY dept_id' },
          { title: 'Order', text: 'ORDER BY salary DESC' },
          { title: 'Rank', text: 'ROW_NUMBER / DENSE_RANK' },
          { title: 'Wrap', text: 'Put it in a CTE' },
          { title: 'Filter', text: 'WHERE rn <= N' }
        ]
      },
      {
        type: 'columns', title: 'Window functions',
        columns: [
          { title: 'Ranking', subtitle: 'Who comes first?', items: ['ROW_NUMBER: 1, 2, 3', 'RANK: 1, 1, 3', 'DENSE_RANK: 1, 1, 2', 'NTILE(4): quartiles'] },
          { title: 'Values', subtitle: 'Compare rows', items: ['LAG: previous row', 'LEAD: next row', 'FIRST_VALUE / LAST_VALUE', 'Change vs previous'] },
          { title: 'Aggregates', subtitle: 'Running numbers', items: ['SUM OVER (ORDER BY)', 'Moving averages', 'Share of total', 'Rows keep their detail'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 07 */
  'pg-mod-7': {
    title: 'Constraints and Data Integrity',
    subtitle: 'Layers of protection that make bad data impossible.',
    slides: [
      {
        type: 'stack', title: 'Checks on every write',
        layers: [
          { title: 'Types and domains', text: 'Is the value the right kind?' },
          { title: 'NOT NULL and CHECK', text: 'Rules on the row itself' },
          { title: 'UNIQUE, PRIMARY KEY, EXCLUDE', text: 'Rules across rows' },
          { title: 'FOREIGN KEY', text: 'Does the parent exist?' }
        ]
      },
      {
        type: 'table', title: 'ON DELETE actions',
        head: ['Action', 'Child rows', 'Example'],
        rows: [
          ['RESTRICT / NO ACTION', 'Parent delete refused', 'Customers with orders'],
          ['CASCADE', 'Deleted too', 'Order items of an order'],
          ['SET NULL', 'Link cleared', 'Employee whose manager left'],
          ['SET DEFAULT', 'Default value', 'Move to a default category']
        ]
      },
      {
        type: 'chevrons', title: 'Adding a rule to a big live table',
        steps: [
          { title: 'Find violators', text: 'SELECT bad rows' },
          { title: 'Fix data', text: 'Batch updates' },
          { title: 'lock_timeout', text: 'Fail fast, never block' },
          { title: 'NOT VALID', text: 'Enforce for new rows' },
          { title: 'VALIDATE', text: 'Check old rows online' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 08 */
  'pg-mod-8': {
    title: 'Indexes and Query Tuning',
    subtitle: 'Choosing indexes and fixing slow queries with evidence.',
    slides: [
      {
        type: 'table', title: 'Index types',
        head: ['Type', 'Best for', 'Example'],
        rows: [
          ['B-tree', '=, ranges, ORDER BY', 'order_date, email'],
          ['GIN', 'JSONB, arrays, full text', 'attributes @> ...'],
          ['GiST', 'Ranges, geometry', 'booking periods, maps'],
          ['BRIN', 'Huge time-ordered tables', 'logs by created_at'],
          ['Hash', 'Equality only', 'session tokens']
        ]
      },
      {
        type: 'chevrons', title: 'Slow query method',
        steps: [
          { title: 'Find', text: 'pg_stat_statements' },
          { title: 'Explain', text: 'EXPLAIN (ANALYZE, BUFFERS)' },
          { title: 'Locate', text: 'The expensive node' },
          { title: 'Diagnose', text: 'Index, stats, sort, function' },
          { title: 'Fix', text: 'One change at a time' },
          { title: 'Measure', text: 'Prove the gain' }
        ]
      },
      {
        type: 'columns', title: 'Scans and joins in plans',
        columns: [
          { title: 'Scans', subtitle: 'How rows are read', items: ['Seq Scan: whole table', 'Index Scan: few rows', 'Bitmap Heap Scan: medium', 'Index Only Scan: no table visit'] },
          { title: 'Joins', subtitle: 'How tables meet', items: ['Nested Loop: small outer side', 'Hash Join: large inputs', 'Merge Join: sorted inputs', 'Watch estimated vs actual rows'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 09 */
  'pg-mod-9': {
    title: 'Views, Materialized Views and CTEs',
    subtitle: 'Reusable query layers, and when to store results.',
    slides: [
      {
        type: 'columns', title: 'View or materialized view?',
        columns: [
          { title: 'View', subtitle: 'Saved query', items: ['Always current', 'As fast as its query', 'Hides columns and joins', 'No refresh needed'] },
          { title: 'Materialized view', subtitle: 'Stored result', items: ['Instant reads, indexable', 'Fresh as last refresh', 'REFRESH ... CONCURRENTLY', 'Needs a unique index'] }
        ]
      },
      {
        type: 'chevrons', title: 'Slow report to fast dashboard',
        steps: [
          { title: 'Write', text: 'Correct query with CTEs' },
          { title: 'View', text: 'Reuse it' },
          { title: 'Measure', text: 'Fast enough?' },
          { title: 'Materialize', text: 'Store the result' },
          { title: 'Schedule', text: 'Refresh concurrently' }
        ]
      },
      {
        type: 'table', title: 'Choosing an abstraction',
        head: ['Need', 'Tool'],
        rows: [
          ['Readable multi-step query', 'CTE'],
          ['Trees and graphs', 'Recursive CTE with cycle protection'],
          ['Session scratch data', 'Temporary table'],
          ['Rebuildable fast writes', 'Unlogged table'],
          ['Data in another database', 'Foreign table (postgres_fdw)']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 10 */
  'pg-mod-10': {
    title: 'Code Inside the Database',
    subtitle: 'Functions, procedures and triggers, and when to use each.',
    slides: [
      {
        type: 'chevrons', title: 'Trigger order during an UPDATE',
        steps: [
          { title: 'BEFORE STATEMENT', text: 'Once per statement' },
          { title: 'BEFORE ROW', text: 'Change NEW or skip' },
          { title: 'Write row', text: 'Constraints checked' },
          { title: 'AFTER ROW', text: 'Audit, summaries' },
          { title: 'AFTER STATEMENT', text: 'Transition tables' },
          { title: 'COMMIT', text: 'NOTIFY delivered' }
        ]
      },
      {
        type: 'columns', title: 'Function, procedure or trigger?',
        columns: [
          { title: 'Function', subtitle: 'Returns a value or rows', items: ['Used inside SQL', 'IMMUTABLE / STABLE / VOLATILE', 'Runs in caller transaction'] },
          { title: 'Procedure', subtitle: 'CALL p()', items: ['Multi-step jobs', 'Can COMMIT in batches', 'Maintenance and loads'] },
          { title: 'Trigger', subtitle: 'Runs automatically', items: ['Timestamps, audit logs', 'Cross-row rules', 'INSTEAD OF on views'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 11 */
  'pg-mod-11': {
    title: 'Transactions and Concurrency',
    subtitle: 'ACID, MVCC, isolation levels and locks.',
    slides: [
      {
        type: 'table', title: 'ACID in one table',
        head: ['Property', 'Promise', 'How'],
        rows: [
          ['Atomicity', 'All or nothing', 'Commit or rollback'],
          ['Consistency', 'Rules always hold', 'Constraints checked'],
          ['Isolation', 'No interference', 'MVCC snapshots'],
          ['Durability', 'Committed is permanent', 'WAL flushed at commit']
        ]
      },
      {
        type: 'table', title: 'Isolation levels',
        head: ['Level', 'Non-repeatable read', 'Phantom', 'Serialization anomaly'],
        rows: [
          ['Read Committed (default)', 'Possible', 'Possible', 'Possible'],
          ['Repeatable Read', 'No', 'No', 'Possible'],
          ['Serializable', 'No', 'No', 'No (retry needed)']
        ]
      },
      {
        type: 'chevrons', title: 'A safe money transfer',
        steps: [
          { title: 'BEGIN', text: 'Start the unit' },
          { title: 'Lock in order', text: 'ORDER BY id FOR UPDATE' },
          { title: 'Check', text: 'Enough balance?' },
          { title: 'Update', text: 'Debit and credit' },
          { title: 'COMMIT', text: 'Visible together' },
          { title: 'Retry', text: 'On deadlock or 40001' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 12 */
  'pg-mod-12': {
    title: 'Running PostgreSQL in Production',
    subtitle: 'Configuration, maintenance, partitioning and pooling.',
    slides: [
      {
        type: 'columns', title: 'Daily health checks',
        columns: [
          { title: 'Activity', subtitle: 'Right now', items: ['Connections by state', 'Long transactions', 'Lock waits'] },
          { title: 'Maintenance', subtitle: 'Over time', items: ['Dead tuples', 'Last autovacuum', 'Transaction id age'] },
          { title: 'Capacity', subtitle: 'Growth', items: ['Disk and WAL', 'Table sizes', 'Backups and replicas'] }
        ]
      },
      {
        type: 'steps', title: 'Keeping tables healthy',
        steps: [
          { title: 'VACUUM cleans dead rows', text: 'Updates and deletes leave old versions; autovacuum removes them.' },
          { title: 'Tune busy tables', text: 'Lower the scale factor for large, busy tables; never disable autovacuum.' },
          { title: 'Partition huge tables', text: 'Monthly partitions; drop old ones instantly instead of DELETE.' },
          { title: 'Pool connections', text: 'PgBouncer in transaction mode instead of thousands of connections.' }
        ]
      },
      {
        type: 'table', title: 'Restart or reload?',
        head: ['Setting', 'Context', 'Action'],
        rows: [
          ['shared_buffers', 'postmaster', 'Restart'],
          ['max_connections', 'postmaster', 'Restart'],
          ['log_min_duration_statement', 'sighup', 'Reload'],
          ['pg_hba.conf rules', 'sighup', 'Reload'],
          ['work_mem', 'user', 'SET in session']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 13 */
  'pg-mod-13': {
    title: 'Security in Layers',
    subtitle: 'From the network to individual rows.',
    slides: [
      {
        type: 'stack', title: 'Defence in depth',
        layers: [
          { title: 'Network', text: 'Firewall: only app servers reach 5432' },
          { title: 'pg_hba.conf + SCRAM + TLS', text: 'Who, from where, proved and encrypted' },
          { title: 'Roles and privileges', text: 'Least privilege with group roles' },
          { title: 'Row-level security', text: 'Each tenant sees only its rows' },
          { title: 'Encryption and audit', text: 'pgcrypto, encrypted disks, pgAudit' }
        ]
      },
      {
        type: 'table', title: 'Role design',
        head: ['Role', 'LOGIN', 'Rights'],
        rows: [
          ['app_owner', 'No', 'Owns tables; used by migrations'],
          ['app_readwrite', 'No (group)', 'SELECT, INSERT, UPDATE, DELETE'],
          ['app_readonly', 'No (group)', 'SELECT only'],
          ['shop_api', 'Yes', 'Member of app_readwrite'],
          ['analyst', 'Yes', 'Member of app_readonly']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 14 */
  'pg-mod-14': {
    title: 'Backup, Replication and High Availability',
    subtitle: 'Recover from mistakes and survive failures.',
    slides: [
      {
        type: 'table', title: 'Pick by RPO and RTO',
        head: ['Need', 'Solution', 'RPO', 'RTO'],
        rows: [
          ['Small app', 'Nightly pg_dump', 'Up to 24 h', 'Hours'],
          ['Business app', 'Base backup + WAL archive', 'Minutes', '< 1 hour'],
          ['Critical system', 'Replicas + Patroni + PITR', 'Seconds / zero', 'Minutes'],
          ['Region disaster', 'Cross-region replica + off-site backups', 'Minutes', 'Minutes–hours']
        ]
      },
      {
        type: 'chevrons', title: 'Recovering from DROP TABLE',
        steps: [
          { title: 'Detect', text: 'Exact time from logs' },
          { title: 'Protect', text: 'Stop the damage' },
          { title: 'Restore', text: 'Base backup, new server' },
          { title: 'Replay WAL', text: 'Until 1 second before' },
          { title: 'Copy back', text: 'Lost table to production' }
        ]
      },
      {
        type: 'columns', title: 'Physical or logical replication?',
        columns: [
          { title: 'Streaming (physical)', subtitle: 'Whole cluster', items: ['Byte-for-byte copy', 'Same major version', 'Hot read-only standbys', 'Failover target'] },
          { title: 'Logical', subtitle: 'Chosen tables', items: ['Row changes via publications', 'Different versions allowed', 'Writable target', 'Upgrades, migrations, CDC'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 15 */
  'pg-mod-15': {
    title: 'From Course to Career',
    subtitle: 'Projects, production practice and interviews.',
    slides: [
      {
        type: 'chevrons', title: 'Idea to production database',
        steps: [
          { title: 'Requirements', text: 'Entities, rules, questions' },
          { title: 'Design', text: '3NF schema + constraints' },
          { title: 'Build', text: 'Migrations + seed data' },
          { title: 'Tune', text: 'Realistic data, plans' },
          { title: 'Secure', text: 'Roles, TLS, backups' },
          { title: 'Operate', text: 'Monitor, runbooks' }
        ]
      },
      {
        type: 'table', title: 'Patterns behind real systems',
        head: ['System', 'Key idea'],
        rows: [
          ['Banking', 'Double-entry ledger, idempotent transfers'],
          ['E-commerce', 'Price and address snapshots, atomic stock'],
          ['Hospital', 'EXCLUDE for overlapping appointments, RLS'],
          ['Library', 'Partial unique index: one active loan per copy'],
          ['LMS', 'Unique enrollments, quiz attempts, certificates']
        ]
      },
      {
        type: 'steps', title: 'Answering interview questions',
        steps: [
          { title: 'Define', text: 'One clear sentence.' },
          { title: 'Example', text: 'A small query or table.' },
          { title: 'Trade-off', text: 'A pitfall or alternative.' },
          { title: 'Verify', text: 'How you would test it.' }
        ]
      }
    ]
  }
};
