export default {
  n: 8,
  title: 'Indexes and Performance Tuning',
  description: 'Index types (B-tree, Hash, GIN, GiST, SP-GiST, BRIN), composite, partial, expression and covering indexes, the query planner and statistics, reading EXPLAIN and EXPLAIN ANALYZE, scan and join algorithms, parallel query and JIT, monitoring with pg_stat_statements and the statistics views, index maintenance, memory settings, a method for investigating slow queries, and recent PostgreSQL improvements.',
  intro: 'A query that takes 5 milliseconds on your laptop can take 5 seconds in production when the table grows from a thousand rows to fifty million. Performance work is about helping PostgreSQL find the rows it needs without reading everything else.\n\nThe most powerful tool is the index. An index is a separate structure, like the index at the back of a textbook, that lets PostgreSQL jump to matching rows instead of scanning the whole table. The wrong indexes, or too many, slow down writes and waste space, so you need to know which index to build and why.\n\nThe second tool is understanding the planner. For every query PostgreSQL considers many possible plans and picks the cheapest using statistics about your data. EXPLAIN shows the plan it chose, and EXPLAIN ANALYZE runs the query and shows what really happened. In this module you will learn to read plans, choose indexes, monitor the busiest queries and follow a reliable method to fix slow ones.',
  objectives: [
    'Explain how a B-tree index works and when PostgreSQL uses it.',
    'Choose between B-tree, Hash, GIN, GiST, SP-GiST and BRIN indexes.',
    'Design composite, partial, expression and covering (INCLUDE) indexes.',
    'Read EXPLAIN and EXPLAIN ANALYZE output: scans, joins, costs, rows and buffers.',
    'Find expensive queries with pg_stat_statements and the pg_stat views.',
    'Follow a step-by-step method to diagnose and fix a slow query, and maintain indexes.'
  ],
  terms: [
    ['Index', 'A separate data structure that speeds up finding rows by certain columns.'],
    ['B-tree', 'The default balanced-tree index; supports =, <, >, BETWEEN, ORDER BY and prefix LIKE.'],
    ['GIN', 'Generalized Inverted Index; for values containing many items: JSONB, arrays, full text.'],
    ['GiST', 'Generalized Search Tree; for ranges, geometry and nearest-neighbour searches.'],
    ['BRIN', 'Block Range Index; tiny index for huge tables whose values follow the physical order, such as time.'],
    ['Sequential scan', 'Reading every row of a table.'],
    ['Index scan', 'Using an index to find rows, then reading them from the table.'],
    ['Index-only scan', 'Answering a query from the index alone without visiting the table.'],
    ['Planner (optimizer)', 'The part of PostgreSQL that chooses the cheapest execution plan.'],
    ['Statistics', 'Summaries of column data (distinct values, common values, histograms) collected by ANALYZE.'],
    ['Selectivity', 'The fraction of rows a condition keeps; low selectivity (few rows) favours indexes.'],
    ['pg_stat_statements', 'An extension that records execution statistics for every query.']
  ],
  diagramTitle: 'How a B-tree index finds a row',
  ascii: '  SELECT * FROM orders WHERE order_id = 1042;\n\n                         [ root: 1..5000 | 5001..10000 ]\n                          /                         \\\n          [ 1..1000 | 1001..2500 | ... ]         [ ... ]\n                 /        \\\n      [ 1001..1040 | 1041..1080 ]      <- branch pages\n                         |\n      [ 1041 -> (page 52, row 3) | 1042 -> (page 52, row 4) ]   <- leaf page\n                         |\n                 table page 52, row 4  ->  the order row\n\n  Without the index: read all pages of orders (sequential scan).\n  With the index:    3-4 index pages + 1 table page.',
  diagramExplain: 'A B-tree keeps keys sorted in a shallow tree. PostgreSQL walks from the root to the right leaf in a few page reads, then follows the pointer to the table row. Even for millions of rows, the tree is only three or four levels deep.',
  sections: [
    {
      h: '1. Why indexes matter, and their cost',
      t: 'Without an index, a query like WHERE email = \'asha@example.com\' must read every row of the table: a sequential scan. That is fine for small tables and for queries that need most of the rows anyway. For a selective condition on a large table, an index lets PostgreSQL find the few matching rows directly.\n\nIndexes are not free. Every INSERT, UPDATE and DELETE must also update every index on the table, so each extra index slows writes and uses disk space and memory. An unused index is pure cost. The goal is not "index everything" but "index the columns that real queries filter, join and sort by".\n\nPostgreSQL creates indexes automatically for primary keys and unique constraints. Everything else, including foreign key columns, you add yourself with CREATE INDEX. On a busy production table use CREATE INDEX CONCURRENTLY, which builds the index without blocking writes (it takes longer and cannot run inside a transaction).',
      code: 'CREATE INDEX orders_customer_id_idx ON orders (customer_id);\n\n-- on a busy production table\nCREATE INDEX CONCURRENTLY orders_status_idx ON orders (status);\n\n-- list indexes of a table\n\\d orders\nSELECT indexname, indexdef FROM pg_indexes WHERE tablename = \'orders\';'
    },
    {
      h: '2. Index access methods',
      t: 'B-tree is the default and the right choice most of the time. It supports equality and range comparisons (=, <, <=, >, >=, BETWEEN, IN), sorting (ORDER BY, so a sort step can be skipped), and LIKE \'abc%\' prefix searches (with the right collation or text_pattern_ops). Hash indexes support only equality; they are rarely better than B-tree.\n\nGIN (Generalized Inverted Index) indexes values that contain many elements: JSONB documents (@>, ?), arrays (@>, &&) and full text search tsvectors (@@), and with pg_trgm it speeds up ILIKE \'%text%\' and similarity searches. GiST supports ranges (&&, @>), geometric and PostGIS data, exclusion constraints and nearest-neighbour ordering (ORDER BY location <-> point). SP-GiST suits partitioned search spaces such as IP addresses and points.\n\nBRIN (Block Range Index) stores only the minimum and maximum value per block range. It is tiny, often a thousand times smaller than a B-tree, and works well on huge append-only tables where the column follows the physical order, such as created_at in logs or sensor readings.',
      table: [
        ['Index type', 'Best for', 'Example'],
        ['B-tree', '=, ranges, ORDER BY, prefix LIKE', 'CREATE INDEX ON orders (order_date);'],
        ['Hash', 'Equality only', 'CREATE INDEX ON sessions USING hash (token);'],
        ['GIN', 'JSONB, arrays, full text, trigram', 'CREATE INDEX ON products USING gin (attributes);'],
        ['GiST', 'Ranges, geometry, nearest neighbour', 'CREATE INDEX ON bookings USING gist (during);'],
        ['SP-GiST', 'IP addresses, points, prefixes', 'CREATE INDEX ON hits USING spgist (ip);'],
        ['BRIN', 'Huge tables in natural time order', 'CREATE INDEX ON logs USING brin (created_at);']
      ]
    },
    {
      h: '3. Composite, partial, expression and covering indexes',
      t: 'A composite (multi-column) index covers several columns: (customer_id, order_date). Column order matters. The index helps queries that filter on the leading column (customer_id), or on customer_id and order_date together, but not queries that filter only on order_date. Put equality columns first and range or sort columns after: WHERE customer_id = 5 ORDER BY order_date DESC is served perfectly by (customer_id, order_date DESC).\n\nA partial index indexes only rows that match a condition: CREATE INDEX ON orders (created_at) WHERE status = \'PENDING\'. If only 2% of orders are pending, the index is tiny and fast. An expression index indexes the result of an expression: CREATE INDEX ON users (lower(email)) makes WHERE lower(email) = \'...\' fast. The query must use the same expression.\n\nA covering index adds extra columns with INCLUDE: CREATE INDEX ON orders (customer_id) INCLUDE (total_amount). Queries that need only those columns can use an index-only scan and never touch the table, as long as the visibility map is up to date (VACUUM keeps it so).',
      code: '-- equality first, then sort column\nCREATE INDEX orders_cust_date_idx ON orders (customer_id, order_date DESC);\n\n-- only the rows that are queried often\nCREATE INDEX orders_pending_idx ON orders (created_at) WHERE status = \'PENDING\';\n\n-- case-insensitive lookups\nCREATE INDEX users_lower_email_idx ON users (lower(email));\n\n-- index-only scans for this report\nCREATE INDEX orders_cust_cover_idx ON orders (customer_id) INCLUDE (total_amount);'
    },
    {
      h: '4. The planner and statistics',
      t: 'For each query the planner generates possible plans, such as a sequential scan, an index scan or a bitmap scan for each table, and different join orders and methods, and estimates a cost for each. The cost is an abstract number based on how many pages must be read (sequentially or randomly) and how many rows must be processed. It picks the cheapest.\n\nEstimates depend on statistics gathered by ANALYZE (and automatically by autovacuum): the number of rows and pages, the fraction of NULLs, the number of distinct values, the most common values and a histogram for each column. If statistics are stale, for example right after a bulk load, the planner may think a table has 100 rows when it has 10 million and choose a terrible plan. Run ANALYZE after large loads.\n\nFor columns that are related, such as city and pincode, the planner assumes independence and can misjudge combined conditions. CREATE STATISTICS can record such dependencies. You can also raise the statistics target for important skewed columns with ALTER TABLE ... ALTER COLUMN ... SET STATISTICS 1000.',
      code: 'ANALYZE orders;\n\nSELECT attname, n_distinct, null_frac, most_common_vals\nFROM pg_stats\nWHERE tablename = \'orders\' AND attname = \'status\';\n\nCREATE STATISTICS addr_dep (dependencies) ON city, pincode FROM addresses;\nANALYZE addresses;'
    },
    {
      h: '5. Reading execution plans with EXPLAIN',
      t: 'EXPLAIN shows the plan PostgreSQL would use, as a tree of nodes; read it from the most indented line upwards. Each node shows an estimated cost (startup..total), the estimated number of rows and the row width. EXPLAIN ANALYZE actually runs the query and adds the real time and real row counts for each node. Always compare estimated rows with actual rows: a large difference means the planner had wrong information and probably chose a bad plan.\n\nAdd BUFFERS to see how many pages came from the cache (shared hit) and how many from disk (read); since PostgreSQL 18, EXPLAIN ANALYZE shows buffers by default. Use EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) for day-to-day work, and tools such as explain.depesz.com or explain.dalibo.com to visualise long plans.\n\nCareful: EXPLAIN ANALYZE really executes the statement. For UPDATE or DELETE, wrap it in BEGIN ... ROLLBACK so nothing is changed.',
      code: 'EXPLAIN ANALYZE\nSELECT * FROM orders WHERE customer_id = 4210;',
      out: ' Index Scan using orders_customer_id_idx on orders  (cost=0.43..12.61 rows=11 width=64)\n                                                    (actual time=0.031..0.054 rows=9 loops=1)\n   Index Cond: (customer_id = 4210)\n Planning Time: 0.112 ms\n Execution Time: 0.081 ms'
    },
    {
      h: '6. Scan and join algorithms',
      t: 'Scan types: a Seq Scan reads the whole table and is best when many rows match. An Index Scan walks the index and fetches each matching row; best for few rows. A Bitmap Index Scan collects matching row locations from one or more indexes, sorts them by page, and a Bitmap Heap Scan reads each page once; good for a medium number of rows and for combining indexes with AND/OR. An Index Only Scan answers from the index without visiting the table.\n\nJoin methods: a Nested Loop takes each row from the outer side and looks up matches on the inner side, ideally with an index; best when the outer side is small. A Hash Join builds a hash table from the smaller input and probes it with the larger; great for big unsorted inputs with equality conditions. A Merge Join walks two inputs sorted on the join key; good when both are already sorted, for example by an index.\n\nYou rarely need to force a plan. If PostgreSQL picks a bad one, the usual causes are missing indexes, stale statistics, wrong estimates or settings such as work_mem being too small. Settings like enable_seqscan = off exist for testing only, never for production.',
      table: [
        ['Plan node', 'Chosen when', 'Watch for'],
        ['Seq Scan', 'Many rows match, or small table', 'Seq Scan on a huge table with a selective filter'],
        ['Index Scan', 'Few rows match', 'Many loops of random reads'],
        ['Bitmap Heap Scan', 'Medium number of rows, combined indexes', 'Lossy blocks when work_mem is small'],
        ['Index Only Scan', 'All needed columns in the index', 'High "Heap Fetches" means VACUUM is behind'],
        ['Nested Loop', 'Small outer input with indexed inner side', 'Large outer input with no inner index'],
        ['Hash Join', 'Large inputs, equality join', 'Batches > 1 means work_mem too small'],
        ['Merge Join', 'Inputs already sorted on the key', 'Expensive explicit Sort nodes']
      ]
    },
    {
      h: '7. Parallel query and JIT',
      t: 'For large scans, joins and aggregations, PostgreSQL can use several CPU cores for one query. A Gather node in the plan collects results from parallel workers. max_parallel_workers_per_gather controls how many workers one query may use (default 2), and parallel plans are considered only for tables bigger than min_parallel_table_scan_size. Parallelism helps analytics queries, not short OLTP lookups.\n\nJIT (just-in-time compilation) compiles parts of expensive queries, such as expression evaluation in large aggregations, into machine code. It helps long analytical queries but adds start-up time, so it can make short queries slower. If you see JIT in the plans of quick queries, raise jit_above_cost or disable JIT for that workload.\n\nBoth features are automatic. Your job is to recognise them in EXPLAIN output and tune the settings for your workload.'
    },
    {
      h: '8. Workload monitoring: pg_stat_statements and statistics views',
      t: 'You cannot tune what you cannot see. The pg_stat_statements extension records every query shape (with constants replaced by $1, $2) and its number of calls, total and mean execution time, rows and buffer usage. Add it to shared_preload_libraries, restart, CREATE EXTENSION pg_stat_statements, and then sort by total_exec_time to find the queries that consume the most time overall. Often a 5 ms query called a million times matters more than one 10-second report.\n\nOther useful views: pg_stat_activity shows what every connection is doing right now, including long-running and waiting queries. pg_stat_user_tables shows sequential versus index scans per table, live and dead rows and when vacuum last ran. pg_stat_user_indexes shows how often each index is used; an index with idx_scan = 0 over weeks is a candidate for removal. pg_statio_user_tables shows cache hit ratios.\n\nEnable log_min_duration_statement (for example 500 ms) to log slow statements, and use auto_explain to log plans of slow queries automatically.',
      code: '-- the 5 queries using the most total time\nSELECT round(total_exec_time) AS total_ms, calls, round(mean_exec_time, 2) AS mean_ms,\n       left(query, 80) AS query\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 5;\n\n-- indexes that are never used\nSELECT relname AS table_name, indexrelname AS index_name, idx_scan,\n       pg_size_pretty(pg_relation_size(indexrelid)) AS size\nFROM pg_stat_user_indexes\nWHERE idx_scan = 0\nORDER BY pg_relation_size(indexrelid) DESC;'
    },
    {
      h: '9. Index maintenance and memory settings',
      t: 'Indexes can become bloated after many updates and deletes, holding empty space that makes them larger and slower. REINDEX rebuilds an index; REINDEX INDEX CONCURRENTLY (PostgreSQL 12+) does it without blocking writes. Regular autovacuum keeps bloat under control for most tables. Drop indexes that are unused or duplicated by another index with the same leading columns.\n\nA few memory settings matter most. shared_buffers is PostgreSQL\'s own page cache, commonly about 25% of RAM on a dedicated server. work_mem is the memory for each sort or hash operation; if it is too small, sorts and hashes spill to disk (you see "external merge Disk" or hash "Batches" in plans), but it is used per operation per connection, so set it carefully. maintenance_work_mem speeds up VACUUM and CREATE INDEX. effective_cache_size tells the planner how much memory the operating system has for caching, which makes index plans look more attractive. random_page_cost should be lowered (to about 1.1) on SSD storage.\n\nChange one setting at a time, measure, and keep notes. Tools such as PGTune give sensible starting values for your hardware.',
      table: [
        ['Setting', 'What it controls', 'Typical starting point'],
        ['shared_buffers', 'PostgreSQL page cache', '~25% of RAM'],
        ['work_mem', 'Memory per sort/hash operation', '4–64 MB, tune by workload'],
        ['maintenance_work_mem', 'VACUUM, CREATE INDEX', '256 MB – 1 GB'],
        ['effective_cache_size', 'Planner estimate of OS cache', '50–75% of RAM'],
        ['random_page_cost', 'Cost of random reads', '1.1 on SSD (default 4)']
      ]
    },
    {
      h: '10. Investigating a slow query, step by step',
      t: 'Use the same method every time. One: find the query, from pg_stat_statements, the slow query log or a user report, with real parameter values. Two: run EXPLAIN (ANALYZE, BUFFERS) on a production-like copy. Three: find the node where most time is spent and compare estimated rows with actual rows. Four: decide why it is slow: a sequential scan with a selective filter (missing index), a big estimate error (stale or missing statistics), a sort or hash spilling to disk (work_mem), a nested loop with a huge outer side (bad estimate or missing index), or a function wrapped around an indexed column (WHERE date(created_at) = ... cannot use an index on created_at).\n\nFive: make one change, such as adding an index, rewriting the condition to be index-friendly, running ANALYZE or adjusting a setting. Six: measure again and confirm the improvement, and check that write performance is still acceptable.\n\nCommon query rewrites: replace WHERE date(created_at) = \'2026-03-14\' with a range (created_at >= \'2026-03-14\' AND created_at < \'2026-03-15\'); avoid SELECT * when an index-only scan is possible; replace OFFSET pagination with keyset pagination; and avoid implicit casts that disable indexes, such as comparing a text column with a number.',
      code: '-- not index-friendly: function on the column\nSELECT * FROM orders WHERE date(created_at) = \'2026-03-14\';\n\n-- index-friendly range on the raw column\nSELECT * FROM orders\nWHERE created_at >= \'2026-03-14\' AND created_at < \'2026-03-15\';'
    },
    {
      h: '11. Recent improvements worth knowing',
      t: 'PostgreSQL keeps getting faster. Recent releases added B-tree deduplication for indexes with many repeated values (13), faster VACUUM and better handling of many IN-list values, incremental sorting that reuses partially sorted input (13), memoize nodes that cache inner lookups in nested loops (14), and improved parallelism.\n\nPostgreSQL 17 brought a new memory structure for VACUUM that uses far less memory, faster B-tree searches for IN lists, and streaming I/O. PostgreSQL 18 added an asynchronous I/O subsystem that can speed up sequential scans and vacuum, skip scan support for multicolumn B-tree indexes (so an index on (a, b) can sometimes help a query filtering only on b), and EXPLAIN ANALYZE showing buffer usage by default.\n\nThe lesson: keep your PostgreSQL version reasonably current, and re-test important queries after an upgrade, because the planner may now find better plans.'
    }
  ],
  lab: {
    title: 'Hands-on Lab 08: make a slow query fast (run on your own PostgreSQL)',
    steps: [
      ['Create a big table with one million rows.', 'CREATE TABLE big_orders AS\nSELECT g AS order_id,\n       (random() * 50000)::int AS customer_id,\n       now() - (random() * INTERVAL \'365 days\') AS created_at,\n       (ARRAY[\'PENDING\',\'PAID\',\'SHIPPED\',\'DELIVERED\'])[1 + (random() * 3)::int] AS status,\n       round((random() * 5000)::numeric, 2) AS amount\nFROM generate_series(1, 1000000) AS g;\nANALYZE big_orders;', 'generate_series quickly creates test data.'],
      ['Look at the plan without an index.', 'EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM big_orders WHERE customer_id = 4210;', 'You should see a Seq Scan (often parallel) reading the whole table.'],
      ['Add an index and compare.', 'CREATE INDEX big_orders_customer_idx ON big_orders (customer_id);\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM big_orders WHERE customer_id = 4210;', 'Now it uses a Bitmap or Index Scan and runs hundreds of times faster.'],
      ['Optimise "latest orders of a customer" with a composite index.', 'CREATE INDEX big_orders_cust_date_idx ON big_orders (customer_id, created_at DESC);\nEXPLAIN ANALYZE\nSELECT * FROM big_orders WHERE customer_id = 4210 ORDER BY created_at DESC LIMIT 5;', 'The index returns rows already sorted, so no Sort node is needed.'],
      ['See why a function on a column blocks an index.', 'CREATE INDEX big_orders_created_idx ON big_orders (created_at);\nEXPLAIN SELECT count(*) FROM big_orders WHERE date(created_at) = current_date - 10;\nEXPLAIN SELECT count(*) FROM big_orders\nWHERE created_at >= current_date - 10 AND created_at < current_date - 9;', 'Only the range version can use the index.'],
      ['Check index usage and sizes.', 'SELECT indexrelname, idx_scan, pg_size_pretty(pg_relation_size(indexrelid))\nFROM pg_stat_user_indexes WHERE relname = \'big_orders\';', 'Unused indexes are candidates to drop.']
    ]
  },
  examples: [
    {
      title: 'A partial index for a work queue',
      code: 'CREATE INDEX jobs_pending_idx ON jobs (run_at) WHERE status = \'pending\';\n\nEXPLAIN\nSELECT id FROM jobs\nWHERE status = \'pending\' AND run_at <= now()\nORDER BY run_at\nLIMIT 10;',
      explanation: 'Only pending jobs are in the index, so it stays small even when the table holds millions of finished jobs. The query must repeat the same WHERE status = \'pending\' condition to use it.'
    },
    {
      title: 'A GIN index for JSONB containment',
      code: 'CREATE INDEX products_attrs_gin ON products_catalog USING gin (attributes jsonb_path_ops);\n\nSELECT name FROM products_catalog\nWHERE attributes @> \'{"brand": "Acme", "wireless": true}\';',
      explanation: 'jsonb_path_ops makes a smaller, faster GIN index specialised for @> containment queries.'
    }
  ],
  best: [
    'Index columns used in selective WHERE conditions, joins and ORDER BY of frequent queries.',
    'In composite indexes, put equality columns first and range or sort columns last.',
    'Use partial and expression indexes to keep indexes small and targeted.',
    'Always compare estimated and actual rows in EXPLAIN ANALYZE.',
    'Find the costliest queries with pg_stat_statements before tuning anything.',
    'Build indexes on live tables with CREATE INDEX CONCURRENTLY, and drop unused ones.'
  ],
  mistakes: [
    'Adding an index for every column and slowing down every write.',
    'Wrapping indexed columns in functions or casts in WHERE.',
    'Forgetting ANALYZE after a bulk load, so the planner works with wrong statistics.',
    'Running EXPLAIN ANALYZE on an UPDATE or DELETE outside a rolled-back transaction.',
    'Setting work_mem very high globally and running out of memory with many connections.',
    'Tuning a query that runs once a day while ignoring a fast query called a million times.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. For WHERE customer_id = ? AND status = ? ORDER BY created_at DESC, design the best composite index and explain the column order.\n2. Which index type would you use for: a JSONB attributes column, a tstzrange booking column, a 2-billion-row append-only log by time, an email lookup?\n3. Read a plan that shows "rows=10" estimated and "rows=250000" actual. What is the likely cause and fix?\n4. Rewrite WHERE EXTRACT(YEAR FROM order_date) = 2025 to use an index on order_date.\n5. Write a query that lists the 10 largest indexes in your database with their scan counts.'
  },
  mini: {
    title: 'Mini project: a performance tuning report',
    objective: 'Measure, fix and document real improvements.',
    requirements: [
      'Generate a test dataset of at least one million rows for orders and customers.',
      'Write five realistic slow queries and capture EXPLAIN (ANALYZE, BUFFERS) before tuning.',
      'Apply indexes, rewrites or statistics changes, and capture the plans after.',
      'Record write overhead (time to insert 100,000 rows) before and after adding indexes.'
    ],
    deliverable: 'tuning-report.md with before/after plans, timings and the reasoning for each change.'
  },
  takeaways: [
    'Indexes trade write speed and space for much faster reads; build only the ones queries need.',
    'B-tree is the default; GIN, GiST, SP-GiST and BRIN solve special problems.',
    'Composite, partial, expression and covering indexes target real query shapes.',
    'EXPLAIN ANALYZE shows the real plan; big estimate errors point to statistics problems.',
    'pg_stat_statements, the pg_stat views and a step-by-step method make tuning systematic.'
  ],
  quickRef: [
    'CREATE INDEX CONCURRENTLY idx ON t (a, b DESC) INCLUDE (c) WHERE cond;',
    'USING gin (jsonb_col) · USING gist (range_col) · USING brin (created_at)',
    'EXPLAIN (ANALYZE, BUFFERS) SELECT ...;  -- BEGIN ... ROLLBACK for DML',
    'pg_stat_statements ORDER BY total_exec_time DESC',
    'ANALYZE t; · REINDEX INDEX CONCURRENTLY idx;'
  ],
  refs: [
    ['Indexes', 'https://www.postgresql.org/docs/current/indexes.html'],
    ['Using EXPLAIN', 'https://www.postgresql.org/docs/current/using-explain.html'],
    ['Planner statistics', 'https://www.postgresql.org/docs/current/planner-stats.html'],
    ['pg_stat_statements', 'https://www.postgresql.org/docs/current/pgstatstatements.html'],
    ['Resource consumption settings', 'https://www.postgresql.org/docs/current/runtime-config-resource.html']
  ],
  quiz: [
    ['Which index type is the default and supports =, <, > and ORDER BY?', ['Hash', 'GIN', 'B-tree', 'BRIN'], 2, 'B-tree is the default and supports equality, ranges and sorting.'],
    ['Which index type suits a JSONB column queried with @>?', ['B-tree', 'GIN', 'Hash', 'BRIN'], 1, 'GIN indexes the many keys and values inside JSONB documents.'],
    ['An index on (customer_id, order_date) helps which query most?', ['WHERE order_date = ?', 'WHERE customer_id = ? ORDER BY order_date', 'WHERE amount > ?', 'WHERE status = ?'], 1, 'The leading column is customer_id; the index also returns rows sorted by order_date.'],
    ['What does a big difference between estimated and actual rows in EXPLAIN ANALYZE suggest?', ['The disk is full', 'The planner has wrong statistics or cannot estimate the condition', 'The index is perfect', 'The query has a syntax error'], 1, 'Bad estimates lead to bad plans; run ANALYZE or add extended statistics.'],
    ['Why can WHERE date(created_at) = \'2026-03-14\' fail to use an index on created_at?', ['date() is not a function', 'The index is on created_at, not on date(created_at)', 'Indexes do not work with dates', 'It needs a hash index'], 1, 'Use a range on the raw column or an expression index on date(created_at).']
  ],

  skills: ['Choose and design indexes', 'Read execution plans', 'Monitor query performance', 'Diagnose slow queries'],
  prereq: ['Module 05 and 06: SQL queries', 'Module 07: constraints and keys'],
  analogy: 'An index is like the index at the back of a textbook. To find "normalization" you do not read all 500 pages; you look it up in the alphabetical index and go straight to page 214. But every time the author adds a page, the index must be updated too, so a book with ten different indexes is slow to edit.',
  why: 'Slow databases mean slow apps, timeouts and big cloud bills. Performance tuning is one of the most valued database skills, and EXPLAIN, index design and "why is this query slow" are standard interview topics for backend engineers, data engineers and DBAs.',
  workflow: {
    title: 'The slow query investigation method',
    nodes: [
      ['find', 'Find', 'Which query?', 'pg_stat_statements, slow log', 'The query and its parameters', 'Pick queries by total time, not just the slowest single run.'],
      ['explain', 'Explain', 'See the real plan', 'EXPLAIN (ANALYZE, BUFFERS)', 'Plan with timings', 'Use a production-like dataset.'],
      ['locate', 'Locate', 'Find the expensive node', 'Plan tree', 'The slow step', 'Look for the node where most time is spent.'],
      ['diagnose', 'Diagnose', 'Why is it slow?', 'Estimates vs actual, scan types', 'A cause', 'Missing index, stale statistics, disk sort, bad join, function on column.'],
      ['fix', 'Fix', 'One change', 'Index, rewrite, ANALYZE, setting', 'A candidate fix', 'Change one thing at a time so you know what helped.'],
      ['measure', 'Measure', 'Confirm', 'EXPLAIN ANALYZE again', 'Proven improvement', 'Also check write speed and other queries.']
    ],
    explanation: 'Find, explain, locate, diagnose, fix and measure. Following the same method every time turns tuning from guesswork into engineering.'
  },
  caseStudy: {
    title: 'The checkout page that slowed down every month',
    problem: 'An e-commerce checkout became slower each month and reached 4 seconds during sales.',
    data: 'pg_stat_statements showed a query on order_items filtered by order_id being called 30 million times a day with a mean of 120 ms.',
    steps: ['EXPLAIN ANALYZE showed a sequential scan on order_items (90 million rows).', 'The foreign key order_items.order_id had no index.', 'They created the index with CREATE INDEX CONCURRENTLY during normal traffic.', 'They also dropped two unused indexes found in pg_stat_user_indexes.'],
    result: 'The query dropped to 0.2 ms, checkout returned to under 300 ms, and database CPU fell by 60%.',
    limitations: 'The fix was simple, but it was found only because pg_stat_statements was enabled.'
  },
  exercises: [
    { title: 'Pick the index type', objective: 'Match data to index type.', problem: 'A logs table gets 5 million rows a day, always inserted in time order, and queries filter by created_at ranges. Which small index type fits best?', options: ['GIN', 'Hash', 'BRIN', 'GiST'], answer: 2, hints: ['Values follow the physical order of the table.'], solution: ['BRIN stores min/max per block range and is tiny.'], explanation: 'A B-tree also works but is far larger.' },
    { title: 'Leading column', objective: 'Understand composite indexes.', problem: 'An index exists on (city, signup_date). Which filter can use it efficiently?', options: ['WHERE signup_date > \'2026-01-01\'', 'WHERE city = \'Pune\' AND signup_date > \'2026-01-01\'', 'WHERE name = \'Asha\'', 'None'], answer: 1, hints: ['The leading column is city.'], solution: ['Filtering on city (and then signup_date) uses the index.'], explanation: 'A filter only on signup_date generally cannot use it efficiently.' },
    { title: 'Analyze after loading', type: 'Short answer', objective: 'Recall statistics maintenance.', problem: 'Which one-word command refreshes planner statistics for a table after a bulk load?', accept: ['ANALYZE', 'analyze'], hints: ['It analyses the data.'], solution: ['ANALYZE'], explanation: 'Autovacuum does it eventually, but run it yourself after big loads.' },
    { title: 'Cost of indexes', objective: 'Know the trade-off.', problem: 'A table has 6 indexes. Roughly how many index structures must be updated when a new row is inserted?', answer: 6, hints: ['Every index stores every row.'], solution: ['Each of the 6 indexes gets a new entry.'], explanation: 'This is why unused indexes hurt write performance.' }
  ],
  checks: [
    ['Which scan answers a query from the index without visiting the table?', ['Seq Scan', 'Index Only Scan', 'Bitmap Heap Scan', 'Nested Loop'], 1, 'Index-only scans work when all needed columns are in the index and pages are marked all-visible.'],
    ['What does CREATE INDEX CONCURRENTLY avoid?', ['Using disk space', 'Blocking writes while the index is built', 'Updating statistics', 'Using the planner'], 1, 'It builds the index without locking out INSERT, UPDATE and DELETE.'],
    ['Which view shows what every connection is doing right now?', ['pg_stat_statements', 'pg_stat_activity', 'pg_indexes', 'pg_stats'], 1, 'pg_stat_activity lists sessions, their state and current query.']
  ],
  cheat: ['B-tree default · GIN jsonb/array/fts · GiST ranges/geo · BRIN time-ordered', '(equality cols, range/sort cols) INCLUDE (extra) WHERE partial', 'EXPLAIN (ANALYZE, BUFFERS) · estimated vs actual rows', 'Seq / Index / Bitmap / Index Only · Nested Loop / Hash / Merge', 'pg_stat_statements · pg_stat_activity · pg_stat_user_indexes'],
  next: 'Module 09 covers reusable query layers: views, updatable views, view security, materialized views, CTE patterns, recursive hierarchies and graphs, temporary and unlogged tables, rules and foreign data wrappers.'
};
