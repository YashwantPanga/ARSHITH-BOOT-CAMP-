export default {
  n: 12,
  title: 'PostgreSQL Administration',
  description: 'Configuration management, logging and pgBadger, monitoring and observability, VACUUM, autovacuum and bloat, ANALYZE and statistics targets, declarative partitioning and partition pruning, checkpoints and the background writer, connection pooling with PgBouncer, parallel maintenance, major version upgrades with pg_upgrade, extension management, sharding and distributed PostgreSQL, and storage, tablespaces and capacity planning.',
  intro: 'Writing good SQL is half the job. The other half is keeping the database healthy month after month: making sure it is configured well, watching how it behaves, cleaning up after updates and deletes, splitting very large tables, handling thousands of connections, and upgrading without losing data. This is the work of a database administrator (DBA), and today many backend and DevOps engineers do it too.\n\nPostgreSQL needs some routine care. Because of MVCC, updates and deletes leave dead row versions that VACUUM must clean. Statistics must stay fresh so the planner chooses good plans. Logs must be read, metrics watched and disk space planned before it runs out.\n\nIn this module you will learn the main administration tasks and the tools for each: configuration files and ALTER SYSTEM, logging and pgBadger, the statistics views, autovacuum tuning, partitioning, checkpoints, PgBouncer, pg_upgrade, extensions and capacity planning.',
  objectives: [
    'Manage configuration with postgresql.conf, ALTER SYSTEM, pg_settings and reloads.',
    'Configure logging and analyse logs with pgBadger; monitor with the pg_stat views and exporters.',
    'Explain VACUUM, autovacuum, freezing and bloat, and tune autovacuum per table.',
    'Partition large tables by range, list or hash, and use partition pruning and detaching.',
    'Tune checkpoints and set up connection pooling with PgBouncer.',
    'Plan major upgrades, manage extensions, and plan storage and capacity.'
  ],
  terms: [
    ['pg_settings', 'A view listing every configuration setting with its value, source and whether a restart is needed.'],
    ['pgBadger', 'A tool that turns PostgreSQL log files into detailed HTML reports.'],
    ['Bloat', 'Wasted space in tables and indexes left by dead row versions.'],
    ['VACUUM', 'Removes dead row versions, updates the visibility map and freezes old rows.'],
    ['Autovacuum', 'Background workers that run VACUUM and ANALYZE automatically.'],
    ['VACUUM FULL', 'Rewrites a table to return space to the OS; takes an exclusive lock.'],
    ['Partitioning', 'Splitting one large table into smaller child tables by a key such as date.'],
    ['Partition pruning', 'Skipping partitions that cannot contain matching rows.'],
    ['Checkpoint', 'A point where all changed pages in memory are written to the data files.'],
    ['PgBouncer', 'A lightweight connection pooler placed between applications and PostgreSQL.'],
    ['pg_upgrade', 'A tool to upgrade to a new major version quickly by reusing data files.'],
    ['Tablespace', 'A directory on disk where PostgreSQL can store some tables and indexes.']
  ],
  diagramTitle: 'The DBA\'s daily health checklist',
  ascii: '  +----------------+     +----------------+     +-----------------+\n  | Connections    |     | Performance    |     | Maintenance     |\n  | pg_stat_       | --> | pg_stat_       | --> | autovacuum      |\n  |  activity      |     |  statements    |     | dead tuples     |\n  | pool usage     |     | slow log       |     | bloat, xid age  |\n  +----------------+     +----------------+     +-----------------+\n           |                                              |\n           v                                              v\n  +----------------+     +----------------+     +-----------------+\n  | Replication    |     | Storage        |     | Backups         |\n  | lag, slots     | <-- | disk growth    | <-- | last success,   |\n  | (Module 14)    |     | WAL volume     |     | restore test    |\n  +----------------+     +----------------+     +-----------------+',
  diagramExplain: 'Daily administration means checking connections, performance, maintenance health, storage growth, backups and replication. Problems found early, such as a stuck autovacuum or a filling disk, are easy to fix; problems found late cause outages.',
  sections: [
    {
      h: '1. Configuration management',
      t: 'PostgreSQL reads its settings from postgresql.conf, then postgresql.auto.conf (written by ALTER SYSTEM), and settings can also be set per database (ALTER DATABASE ... SET), per role (ALTER ROLE ... SET) and per session (SET). The pg_settings view shows every setting, its current value, where it came from (source), its unit and its context: postmaster settings need a restart, sighup settings need a reload, and user settings can be changed in a session.\n\nGood practice is to keep configuration in version control (Git) and apply it with automation such as Ansible, or through your cloud provider\'s parameter groups. Change one thing at a time, note why, and check pg_settings.pending_restart to see if a restart is still required.\n\nThe first settings to review on a new server are listen_addresses, max_connections, shared_buffers, work_mem, maintenance_work_mem, effective_cache_size, wal settings (max_wal_size), checkpoint_timeout, and logging options.',
      code: 'SELECT name, setting, unit, source, context, pending_restart\nFROM pg_settings\nWHERE name IN (\'shared_buffers\', \'work_mem\', \'max_connections\', \'max_wal_size\');\n\nALTER SYSTEM SET work_mem = \'32MB\';\nSELECT pg_reload_conf();\n\nALTER ROLE reporting SET statement_timeout = \'5min\';\nALTER DATABASE analytics SET work_mem = \'128MB\';'
    },
    {
      h: '2. Logging and pgBadger',
      t: 'Logs are your first source of truth when something goes wrong. Turn on logging_collector so logs go to files, and set log_line_prefix to include the time, process id, user, database and application, for example \'%m [%p] %u@%d %a \'. Useful options: log_min_duration_statement = 500ms logs slow statements; log_checkpoints and log_autovacuum_min_duration show maintenance work; log_lock_waits logs long lock waits; log_temp_files logs queries that spill to disk; log_connections and log_disconnections help audits.\n\npgBadger reads these logs and produces an HTML report: the slowest queries, the most frequent ones, error counts, lock waits, checkpoint activity, connections over time and much more. Running it daily and reading the summary takes ten minutes and catches problems early.\n\nBe careful not to log too much: log_statement = all on a busy server fills disks quickly and can slow it down. Rotate logs (log_rotation_age, log_rotation_size) and ship them to a central log system.',
      code: '# postgresql.conf\nlogging_collector = on\nlog_directory = \'log\'\nlog_filename = \'postgresql-%Y-%m-%d.log\'\nlog_line_prefix = \'%m [%p] %u@%d %a \'\nlog_min_duration_statement = 500ms\nlog_checkpoints = on\nlog_autovacuum_min_duration = 1s\nlog_lock_waits = on\nlog_temp_files = 0\n\n# daily report\npgbadger /var/lib/postgresql/17/main/log/postgresql-2026-03-14.log -o report.html',
      lang: 'bash'
    },
    {
      h: '3. Monitoring and observability',
      t: 'PostgreSQL exposes rich statistics through views. pg_stat_activity shows each session and what it is doing. pg_stat_database shows commits, rollbacks, cache hits, deadlocks and temporary files per database. pg_stat_user_tables shows scans, inserted/updated/deleted rows, live and dead tuples and the last vacuum and analyze times per table. pg_stat_bgwriter and pg_stat_checkpointer (PostgreSQL 17) show checkpoint and buffer-writing activity. pg_stat_io (PostgreSQL 16) shows I/O by type. pg_stat_statements, from Module 08, shows query workload.\n\nIn production these numbers are collected over time by monitoring systems: Prometheus with postgres_exporter and Grafana dashboards, pgwatch, Datadog, or your cloud provider\'s monitoring. Set alerts on what matters: connections near max_connections, replication lag, disk space, transaction id age, long-running transactions, rising dead tuples and error rates.\n\nA useful habit is a short daily health query set that you run or automate, like the ones in the example.',
      code: '-- cache hit ratio per database (aim for > 99% on OLTP)\nSELECT datname,\n       round(100.0 * blks_hit / NULLIF(blks_hit + blks_read, 0), 2) AS cache_hit_pct,\n       xact_commit, xact_rollback, deadlocks, temp_files\nFROM pg_stat_database\nWHERE datname NOT LIKE \'template%\';\n\n-- connections by state\nSELECT state, count(*) FROM pg_stat_activity GROUP BY state;\n\n-- tables with the most dead tuples\nSELECT relname, n_live_tup, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC\nLIMIT 10;'
    },
    {
      h: '4. VACUUM, autovacuum and bloat',
      t: 'Because of MVCC, every UPDATE and DELETE leaves a dead row version. VACUUM finds dead rows that no transaction can see any more and marks their space as reusable for new rows in the same table. It also updates the visibility map (which enables index-only scans) and freezes old rows to prevent transaction id wraparound. Plain VACUUM runs alongside normal traffic. VACUUM FULL rewrites the whole table to give space back to the operating system, but it locks the table completely; use it rarely, or use the pg_repack extension, which does the same online.\n\nAutovacuum runs VACUUM and ANALYZE automatically when a table has changed enough: by default when dead rows exceed 50 + 20% of the table (autovacuum_vacuum_scale_factor = 0.2). For a 100-million-row table that means waiting for 20 million dead rows, which is too late. Tune large, busy tables individually with a smaller scale factor, and give autovacuum enough workers and I/O budget (autovacuum_max_workers, autovacuum_vacuum_cost_limit).\n\nBloat appears when vacuum falls behind or is blocked by long transactions, idle-in-transaction sessions, forgotten replication slots or prepared transactions. Monitor dead tuples and table sizes, and fix the blocker first; a bigger vacuum budget cannot clean rows that an old snapshot still needs.',
      code: '-- vacuum a busy table more often\nALTER TABLE orders SET (\n    autovacuum_vacuum_scale_factor = 0.02,\n    autovacuum_analyze_scale_factor = 0.01,\n    autovacuum_vacuum_cost_limit = 2000\n);\n\n-- manual vacuum with details\nVACUUM (VERBOSE, ANALYZE) orders;\n\n-- what is autovacuum doing right now?\nSELECT pid, relid::regclass AS table_name, phase, heap_blks_scanned, heap_blks_total\nFROM pg_stat_progress_vacuum;'
    },
    {
      h: '5. ANALYZE and statistics targets',
      t: 'ANALYZE samples a table and stores statistics in pg_statistic (readable through pg_stats): null fraction, number of distinct values, most common values and a histogram for each column. The planner uses them to estimate how many rows each step returns. Autovacuum runs ANALYZE automatically, but run it manually after bulk loads, big deletes, or creating an expression index.\n\nThe default_statistics_target (100) controls how detailed the statistics are. For columns with skewed data, such as a status column where 99% of rows are DELIVERED, or for important join columns on huge tables, raise the target per column: ALTER TABLE orders ALTER COLUMN status SET STATISTICS 1000. Higher targets mean better estimates but slower ANALYZE and planning.\n\nExtended statistics (CREATE STATISTICS) capture relationships between columns (dependencies, distinct counts of combinations and most common value combinations) when the planner\'s default assumption of independence gives bad estimates.'
    },
    {
      h: '6. Partitioning and pruning',
      t: 'Very large tables, such as orders, logs, events or sensor readings with hundreds of millions of rows, become hard to maintain: VACUUM and index builds take hours, and deleting old data is slow. Declarative partitioning splits one logical table into child tables (partitions) by a key. Range partitioning by date (one partition per month) is the most common; list partitioning splits by values such as region; hash partitioning spreads rows evenly.\n\nQueries on the parent table work normally. With partition pruning, the planner skips partitions that cannot match the WHERE clause, so a query for March reads only the March partition. Maintenance becomes per partition: old data is removed instantly by DETACH PARTITION (CONCURRENTLY in PostgreSQL 14+) and DROP TABLE, instead of a huge DELETE.\n\nPartitioning is not a magic speed-up: queries that do not filter on the partition key may read every partition, primary keys and unique constraints must include the partition key, and too many partitions (thousands) slow planning. Create future partitions ahead of time, for example with the pg_partman extension.',
      code: 'CREATE TABLE events (\n    event_id   BIGINT GENERATED ALWAYS AS IDENTITY,\n    occurred_at TIMESTAMPTZ NOT NULL,\n    user_id    BIGINT,\n    payload    JSONB,\n    PRIMARY KEY (event_id, occurred_at)\n) PARTITION BY RANGE (occurred_at);\n\nCREATE TABLE events_2026_03 PARTITION OF events\n    FOR VALUES FROM (\'2026-03-01\') TO (\'2026-04-01\');\nCREATE TABLE events_2026_04 PARTITION OF events\n    FOR VALUES FROM (\'2026-04-01\') TO (\'2026-05-01\');\n\n-- reads only events_2026_03 (partition pruning)\nEXPLAIN SELECT count(*) FROM events\nWHERE occurred_at >= \'2026-03-10\' AND occurred_at < \'2026-03-11\';\n\n-- remove a whole month instantly\nALTER TABLE events DETACH PARTITION events_2026_03 CONCURRENTLY;\nDROP TABLE events_2026_03;'
    },
    {
      h: '7. Checkpoints and background writing',
      t: 'Changes are written first to the WAL and to pages in shared buffers. A checkpoint writes all changed (dirty) pages to the data files, so that after a crash PostgreSQL only needs to replay WAL from the last checkpoint. Checkpoints happen every checkpoint_timeout (default 5 minutes) or when max_wal_size of WAL has been written, whichever comes first.\n\nToo-frequent checkpoints cause bursts of disk writes and extra WAL (each page is written in full to the WAL after a checkpoint), which slows the server. Typical tuning raises checkpoint_timeout to 15 minutes and max_wal_size so that most checkpoints are triggered by time, and keeps checkpoint_completion_target at 0.9 to spread writes evenly. The log message "checkpoints are occurring too frequently" means max_wal_size is too small.\n\nThe background writer writes some dirty pages ahead of time so backends rarely have to write pages themselves. Check pg_stat_checkpointer and pg_stat_bgwriter to see whether checkpoints are timed or requested.'
    },
    {
      h: '8. Connection pooling with PgBouncer',
      t: 'Each PostgreSQL connection is a separate process using several megabytes of memory, and opening connections is relatively slow. Web applications with many app servers, serverless functions and microservices can easily open thousands of connections, which wastes memory and hurts performance. Raising max_connections to 5,000 is not the answer.\n\nA connection pooler such as PgBouncer sits between applications and PostgreSQL. Applications connect to PgBouncer (often thousands of client connections), and PgBouncer shares a small number of real server connections (for example 50). In transaction pooling mode, a server connection is assigned to a client only for the duration of a transaction, giving the best reuse. In session mode the client keeps the server connection until it disconnects, which is safest but reuses less.\n\nTransaction pooling has limits: session state such as SET commands, advisory locks held across transactions and LISTEN do not work the same way, and older PgBouncer versions did not support prepared statements (PgBouncer 1.21+ does). Other poolers include Pgpool-II, Odyssey, and the poolers built into cloud services and drivers.',
      code: '; pgbouncer.ini\n[databases]\ncollege = host=127.0.0.1 port=5432 dbname=college\n\n[pgbouncer]\nlisten_addr = 0.0.0.0\nlisten_port = 6432\nauth_type = scram-sha-256\nauth_file = /etc/pgbouncer/userlist.txt\npool_mode = transaction\nmax_client_conn = 2000\ndefault_pool_size = 40',
      lang: 'ini'
    },
    {
      h: '9. Parallel maintenance and major upgrades',
      t: 'Maintenance on big databases can use several CPU cores: VACUUM (PARALLEL n) processes indexes in parallel, CREATE INDEX uses parallel workers (max_parallel_maintenance_workers), vacuumdb --jobs=8 vacuums many tables at once, and pg_dump/pg_restore with --jobs work in parallel. Schedule heavy maintenance in quiet hours and watch I/O.\n\nMinor versions (17.1 → 17.2) contain only fixes and are installed by replacing the binaries and restarting; apply them regularly. Major versions (16 → 17) change the internal storage format and need an upgrade procedure. pg_upgrade is the usual tool: it creates a new cluster with the new version and moves or links the old data files, so even large databases upgrade in minutes; --link mode is fastest. Alternatively, dump and restore (slow for large databases) or logical replication from the old version to the new one (near-zero downtime; Module 14).\n\nAlways read the release notes, test the upgrade on a copy, upgrade extensions, run ANALYZE afterwards (vacuumdb --all --analyze-in-stages), and keep a rollback plan.',
      code: '# example: upgrade from 16 to 17 on Linux (run as postgres, both servers stopped)\n/usr/lib/postgresql/17/bin/pg_upgrade \\\n  --old-bindir=/usr/lib/postgresql/16/bin \\\n  --new-bindir=/usr/lib/postgresql/17/bin \\\n  --old-datadir=/var/lib/postgresql/16/main \\\n  --new-datadir=/var/lib/postgresql/17/main \\\n  --link --check          # --check first, then run again without it\n\nvacuumdb --all --analyze-in-stages',
      lang: 'bash'
    },
    {
      h: '10. Extension management',
      t: 'Extensions add features to PostgreSQL: pg_stat_statements, pg_trgm, pgcrypto, postgis, uuid-ossp, btree_gist, pg_partman, pgvector, timescaledb and many more. SELECT * FROM pg_available_extensions lists what is installed on the server, CREATE EXTENSION name enables one in the current database, and \\dx lists enabled extensions with versions.\n\nSome extensions need to be loaded at server start through shared_preload_libraries (pg_stat_statements, auto_explain, pg_cron, timescaledb), which requires a restart. After a minor or major upgrade, run ALTER EXTENSION name UPDATE to move to the newest version.\n\nOnly install extensions you need, from trusted sources, and check that your cloud provider supports them before depending on one. Every extension is software you must maintain.',
      code: 'SELECT name, default_version, installed_version\nFROM pg_available_extensions\nWHERE name IN (\'pg_stat_statements\', \'pg_trgm\', \'pgcrypto\', \'postgis\', \'vector\');\n\nCREATE EXTENSION IF NOT EXISTS pg_trgm;\nALTER EXTENSION pg_trgm UPDATE;\n\\dx'
    },
    {
      h: '11. Sharding, distributed PostgreSQL, storage and capacity',
      t: 'One well-tuned PostgreSQL server can handle a lot: many terabytes and tens of thousands of transactions per second. Scale up (bigger server) and add read replicas before considering sharding. When one server is no longer enough for writes, sharding splits data across several servers by a key such as tenant_id. Citus is a popular extension that turns PostgreSQL into a distributed database; others shard in the application or use PostgreSQL-compatible distributed systems. Sharding adds complexity for cross-shard queries, transactions and operations, so do it only when needed.\n\nStorage: the data directory holds tables, indexes and WAL (pg_wal). Put the database on fast SSD storage, keep pg_wal on reliable disks, and never let the disk fill up: a full disk stops PostgreSQL. Tablespaces (CREATE TABLESPACE) let you place some objects on other disks, for example old partitions on cheaper storage.\n\nCapacity planning means tracking growth: database and table sizes (pg_database_size, pg_total_relation_size), WAL generated per day, connections, CPU and memory. Forecast when you will hit limits and act months before, by archiving old partitions, adding storage or scaling the server.',
      code: '-- largest tables with indexes\nSELECT relname AS table_name,\n       pg_size_pretty(pg_total_relation_size(relid)) AS total,\n       pg_size_pretty(pg_relation_size(relid))       AS table_only\nFROM pg_catalog.pg_statio_user_tables\nORDER BY pg_total_relation_size(relid) DESC\nLIMIT 10;\n\nSELECT pg_size_pretty(pg_database_size(current_database())) AS db_size;'
    }
  ],
  lab: {
    title: 'Hands-on Lab 12: administer your own PostgreSQL',
    steps: [
      ['Review key settings and where they come from.', 'SELECT name, setting, unit, source, context FROM pg_settings\nWHERE name IN (\'shared_buffers\',\'work_mem\',\'max_connections\',\'autovacuum\',\'log_min_duration_statement\');', 'context tells you whether a change needs a restart (postmaster) or a reload (sighup).'],
      ['Turn on slow query logging and reload.', 'ALTER SYSTEM SET log_min_duration_statement = \'200ms\';\nSELECT pg_reload_conf();\nSELECT pg_sleep(0.5);', 'Check the server log: the pg_sleep statement is logged with its duration.'],
      ['Create bloat and watch VACUUM clean it.', 'CREATE TABLE bloat_demo AS SELECT g AS id, md5(g::text) AS data FROM generate_series(1, 200000) g;\nUPDATE bloat_demo SET data = data || \'x\';\nSELECT n_live_tup, n_dead_tup FROM pg_stat_user_tables WHERE relname = \'bloat_demo\';\nVACUUM (VERBOSE) bloat_demo;', 'The UPDATE leaves 200,000 dead tuples; VACUUM removes them.'],
      ['Create a partitioned table and check pruning.', 'CREATE TABLE readings (id BIGINT, taken_at DATE NOT NULL, value NUMERIC) PARTITION BY RANGE (taken_at);\nCREATE TABLE readings_2026_01 PARTITION OF readings FOR VALUES FROM (\'2026-01-01\') TO (\'2026-02-01\');\nCREATE TABLE readings_2026_02 PARTITION OF readings FOR VALUES FROM (\'2026-02-01\') TO (\'2026-03-01\');\nEXPLAIN SELECT * FROM readings WHERE taken_at = \'2026-02-14\';', 'The plan scans only readings_2026_02.'],
      ['Check database health numbers.', 'SELECT datname, age(datfrozenxid) FROM pg_database;\nSELECT state, count(*) FROM pg_stat_activity GROUP BY state;', 'Transaction id age and connection states are daily health checks.'],
      ['List extensions and enable one.', 'SELECT name, installed_version FROM pg_available_extensions WHERE installed_version IS NOT NULL;\nCREATE EXTENSION IF NOT EXISTS pg_stat_statements;', 'pg_stat_statements also needs shared_preload_libraries and a restart.']
    ]
  },
  examples: [
    {
      title: 'Find long-running queries and transactions',
      code: 'SELECT pid, usename, state,\n       now() - query_start AS query_age,\n       now() - xact_start  AS xact_age,\n       left(query, 70)     AS query\nFROM pg_stat_activity\nWHERE state <> \'idle\'\n  AND now() - xact_start > INTERVAL \'5 minutes\'\nORDER BY xact_age DESC;',
      explanation: 'Long transactions block VACUUM and hold locks. This query is part of every DBA\'s daily checklist; pg_cancel_backend(pid) stops a runaway query.'
    },
    {
      title: 'Per-table autovacuum health',
      code: 'SELECT relname,\n       n_live_tup, n_dead_tup,\n       round(100.0 * n_dead_tup / NULLIF(n_live_tup + n_dead_tup, 0), 1) AS dead_pct,\n       last_autovacuum, last_autoanalyze\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC\nLIMIT 10;',
      explanation: 'A high dead percentage or an old last_autovacuum on a busy table means autovacuum needs tuning or is being blocked.'
    }
  ],
  best: [
    'Keep configuration in version control and change one setting at a time.',
    'Log slow statements, checkpoints, autovacuum and lock waits, and review pgBadger reports.',
    'Monitor connections, dead tuples, transaction id age, disk space and replication with alerts.',
    'Tune autovacuum per table for large busy tables; never disable autovacuum.',
    'Partition very large time-based tables and drop old partitions instead of deleting rows.',
    'Use a connection pooler instead of a huge max_connections, and test major upgrades on a copy first.'
  ],
  mistakes: [
    'Turning off autovacuum to "save resources" and ending up with bloat and wraparound risk.',
    'Running VACUUM FULL on a busy production table during business hours.',
    'Setting max_connections to thousands instead of using PgBouncer.',
    'Letting the disk fill up because WAL or logs were not monitored.',
    'Partitioning small tables, or using thousands of tiny partitions.',
    'Upgrading a major version without testing, reading release notes or running ANALYZE after.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. List five settings you would review on a new 32 GB RAM database server and give a starting value for each.\n2. Explain why the default autovacuum_vacuum_scale_factor is too high for a 500-million-row table and how you would change it.\n3. Design monthly range partitioning for a payments table, including the primary key.\n4. Write a query that shows the ten largest tables and their dead tuple counts.\n5. Describe the steps to upgrade from PostgreSQL 16 to 17 with pg_upgrade and how you would roll back.'
  },
  mini: {
    title: 'Mini project: a production readiness checklist',
    objective: 'Prepare a PostgreSQL server for a real application.',
    requirements: [
      'A tuned postgresql.conf section with comments explaining each change.',
      'Logging configured and a pgBadger report generated from a pgbench run.',
      'A partitioned events table with three months of partitions and a script that creates next month\'s.',
      'PgBouncer in transaction mode in front of the database, tested with pgbench.'
    ],
    deliverable: 'A folder with the config files, SQL scripts, the pgBadger report and a README checklist.'
  },
  takeaways: [
    'Settings come from files, ALTER SYSTEM, databases, roles and sessions; pg_settings shows them all.',
    'Logs, pgBadger and the pg_stat views give visibility; alerts catch problems early.',
    'VACUUM and autovacuum remove dead rows and prevent wraparound; tune them, never disable them.',
    'Partitioning, checkpoints tuning and connection pooling keep large, busy systems healthy.',
    'Upgrades, extensions and capacity planning are routine parts of running PostgreSQL.'
  ],
  quickRef: [
    'SELECT name, setting, context FROM pg_settings WHERE ...; ALTER SYSTEM SET ...; SELECT pg_reload_conf();',
    'log_min_duration_statement · log_checkpoints · log_autovacuum_min_duration · pgbadger',
    'VACUUM (VERBOSE, ANALYZE) t; ALTER TABLE t SET (autovacuum_vacuum_scale_factor = 0.02);',
    'PARTITION BY RANGE (col) · PARTITION OF ... FOR VALUES FROM () TO () · DETACH PARTITION CONCURRENTLY',
    'pgbouncer pool_mode = transaction · pg_upgrade --link --check'
  ],
  refs: [
    ['Server configuration', 'https://www.postgresql.org/docs/current/runtime-config.html'],
    ['Routine vacuuming', 'https://www.postgresql.org/docs/current/routine-vacuuming.html'],
    ['Table partitioning', 'https://www.postgresql.org/docs/current/ddl-partitioning.html'],
    ['Monitoring statistics', 'https://www.postgresql.org/docs/current/monitoring-stats.html'],
    ['pg_upgrade', 'https://www.postgresql.org/docs/current/pgupgrade.html']
  ],
  quiz: [
    ['What does VACUUM (without FULL) mainly do?', ['Deletes tables', 'Makes space of dead row versions reusable and freezes old rows', 'Compresses the WAL', 'Rebuilds every index'], 1, 'Plain VACUUM cleans dead tuples, updates the visibility map and freezes old rows without blocking normal work.'],
    ['Which tool shares a small number of server connections among many clients?', ['pgBadger', 'PgBouncer', 'pg_dump', 'pg_upgrade'], 1, 'PgBouncer is a connection pooler.'],
    ['What is partition pruning?', ['Deleting old partitions', 'Skipping partitions that cannot contain matching rows', 'Merging partitions', 'Vacuuming partitions'], 1, 'The planner reads only partitions that can match the WHERE clause.'],
    ['A setting has context = postmaster in pg_settings. What is needed to change it?', ['Nothing', 'A reload', 'A server restart', 'A new database'], 2, 'postmaster-level settings such as shared_buffers take effect only after a restart.'],
    ['Which is the fastest way to remove a whole month of data from a monthly-partitioned table?', ['DELETE ... WHERE month = ...', 'Detach and drop the partition', 'VACUUM FULL', 'TRUNCATE the parent'], 1, 'Detaching and dropping a partition is instant compared with deleting millions of rows.']
  ],

  skills: ['Configure and monitor PostgreSQL', 'Tune vacuum and statistics', 'Partition large tables', 'Pool connections and upgrade safely'],
  prereq: ['Module 08: performance basics', 'Module 11: MVCC'],
  analogy: 'Running PostgreSQL is like maintaining a busy railway station. Configuration is the timetable, logs and monitoring are the CCTV cameras, VACUUM is the cleaning crew that removes litter after every train, partitioning is splitting one huge platform into numbered platforms, and PgBouncer is the queue manager who lets passengers board in an orderly way instead of everyone rushing the gates.',
  why: 'Companies need people who can keep databases fast and safe over years, not just write queries. DBA, SRE, DevOps and senior backend roles regularly involve vacuum tuning, partitioning, pooling, monitoring and upgrades, and these are frequent interview topics for those roles.',
  workflow: {
    title: 'Responding to "the database is slow today"',
    nodes: [
      ['activity', 'Activity', 'What is running now?', 'pg_stat_activity', 'Long or blocked sessions', 'Look for long transactions, lock waits and many active connections.'],
      ['workload', 'Workload', 'Which queries cost most?', 'pg_stat_statements, pgBadger', 'Top queries', 'Compare with yesterday to see what changed.'],
      ['resources', 'Resources', 'CPU, memory, disk, I/O', 'Monitoring dashboards', 'The bottleneck', 'Full disks or I/O saturation explain sudden slowness.'],
      ['maintenance', 'Maintenance', 'Vacuum and statistics', 'pg_stat_user_tables', 'Bloat or stale stats', 'Dead tuples or old analyze times point to autovacuum issues.'],
      ['fix', 'Fix', 'Targeted action', 'Cancel, index, tune, vacuum', 'Recovery', 'Fix the cause, not just the symptom.'],
      ['prevent', 'Prevent', 'Alert and document', 'Runbook update', 'Fewer repeats', 'Add an alert so the problem is caught earlier next time.']
    ],
    explanation: 'Check activity, workload, resources and maintenance in order. Most incidents are found within minutes by following the same steps every time.'
  },
  caseStudy: {
    title: 'The table that grew to 900 GB with 60 GB of data',
    problem: 'A logistics company\'s tracking table kept growing even though old rows were deleted every night, and queries became slower each week.',
    data: 'The table had 300 million rows, was updated constantly and had default autovacuum settings. A reporting tool kept a transaction open for days.',
    steps: ['pg_stat_activity showed an idle-in-transaction session from the reporting tool that was 9 days old.', 'They terminated it and set idle_in_transaction_session_timeout = 10min for that role.', 'They lowered autovacuum_vacuum_scale_factor to 0.01 for the table and raised the cost limit.', 'They used pg_repack to shrink the table online and moved to monthly partitions with DETACH and DROP for old data.'],
    result: 'The table shrank to 70 GB, query times returned to normal, and nightly deletes were replaced by instant partition drops.',
    limitations: 'pg_repack needed extra disk space during the rebuild, and the partitioning change required an application release.'
  },
  exercises: [
    { title: 'Restart or reload?', objective: 'Read setting contexts.', problem: 'You change log_min_duration_statement. Which is enough?', options: ['Server restart', 'Reload', 'Reinstall', 'VACUUM'], answer: 1, hints: ['Logging settings are sighup context.'], solution: ['A reload (pg_reload_conf) applies it.'], explanation: 'Check pg_settings.context for any setting.' },
    { title: 'Autovacuum threshold', objective: 'Calculate when autovacuum starts.', problem: 'With autovacuum_vacuum_threshold = 50 and scale_factor = 0.2, how many dead rows trigger autovacuum on a 10,000-row table?', answer: 2050, hints: ['threshold + scale_factor × rows'], solution: ['50 + 0.2 × 10,000 = 2,050.'], explanation: 'On huge tables this formula waits far too long, so lower the scale factor per table.' },
    { title: 'Pooler mode', type: 'Short answer', objective: 'Recall PgBouncer modes.', problem: 'Which PgBouncer pool_mode gives a server connection to a client only for one transaction at a time?', accept: ['transaction', 'Transaction'], hints: ['Same word as a database unit of work.'], solution: ['transaction'], explanation: 'It gives the best connection reuse, with some limits on session features.' },
    { title: 'Remove old data', objective: 'Choose partition maintenance.', problem: 'What is the most efficient way to remove last year\'s data from a table partitioned by month?', options: ['DELETE with a date filter', 'Detach and drop the old partitions', 'VACUUM FULL', 'Run ANALYZE'], answer: 1, hints: ['Think whole tables, not rows.'], solution: ['Dropping partitions is instant and leaves no bloat.'], explanation: 'This is one of the main reasons to partition by time.' }
  ],
  checks: [
    ['What does VACUUM FULL do that plain VACUUM does not?', ['Updates statistics', 'Rewrites the table and returns space to the OS, with an exclusive lock', 'Runs in parallel', 'Freezes rows'], 1, 'VACUUM FULL rewrites the table and blocks all access while it runs.'],
    ['Which log message suggests max_wal_size is too small?', ['deadlock detected', 'checkpoints are occurring too frequently', 'connection refused', 'out of shared memory'], 1, 'Frequent requested checkpoints mean WAL fills before checkpoint_timeout.'],
    ['Which tool upgrades major versions quickly by reusing data files?', ['pg_dump', 'pg_upgrade', 'vacuumdb', 'pgbench'], 1, 'pg_upgrade --link avoids copying the data.']
  ],
  cheat: ['pg_settings context: postmaster restart · sighup reload', 'Logs + pgBadger · pg_stat_activity / database / user_tables / statements', 'Autovacuum per-table scale factor · never disable · fix blockers', 'PARTITION BY RANGE · pruning · DETACH CONCURRENTLY + DROP', 'Checkpoints: timeout 15min, max_wal_size · PgBouncer transaction mode · pg_upgrade'],
  next: 'Module 13 secures PostgreSQL: roles and privileges, default privileges, schemas and the public schema, pg_hba.conf authentication, SSL/TLS, row-level security, column privileges, pgcrypto, auditing and SQL injection defence.'
};
