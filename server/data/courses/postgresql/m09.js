export default {
  n: 9,
  title: 'Views, Materialized Views and CTEs',
  description: 'Ordinary views and why they help, updatable views and WITH CHECK OPTION, view security (security barrier and security invoker), materialized views and REFRESH CONCURRENTLY, CTE patterns and when they are optimised, recursive hierarchies, graph traversal with cycle detection, temporary and unlogged tables, rules, foreign tables with postgres_fdw, and how to choose the right abstraction.',
  intro: 'As a database grows, the same complex queries appear again and again: "active customers with their total spend", "monthly revenue by region", "the full category path of a product". Copying a 30-line query into ten places is a recipe for mistakes. PostgreSQL gives you several ways to name and reuse query logic.\n\nA view is a saved query that behaves like a table. It always shows current data and hides complexity, so applications and analysts can write simple SELECTs. A materialized view stores the result of a query physically, so expensive reports load instantly, at the cost of being refreshed on a schedule. CTEs structure a single query into readable steps, and recursive CTEs walk trees and graphs.\n\nIn this module you will also meet temporary and unlogged tables for scratch work, rules (and why to avoid them), and foreign data wrappers that let PostgreSQL query other databases. The final section helps you choose the right tool for each job.',
  objectives: [
    'Create and use views to simplify queries and hide columns.',
    'Make views updatable and protect them with WITH CHECK OPTION.',
    'Use security_barrier and security_invoker views safely.',
    'Create, index and refresh materialized views, including REFRESH CONCURRENTLY.',
    'Write CTE patterns, recursive hierarchies and graph traversals with cycle detection.',
    'Use temporary, unlogged and foreign tables, and choose the right abstraction.'
  ],
  terms: [
    ['View', 'A named, stored query that behaves like a virtual table.'],
    ['Updatable view', 'A simple view that allows INSERT, UPDATE and DELETE to pass through to its table.'],
    ['WITH CHECK OPTION', 'Rejects changes through a view that would create rows the view cannot see.'],
    ['security_barrier', 'A view option that stops user-supplied functions from seeing rows the view filters out.'],
    ['security_invoker', 'A view option (PostgreSQL 15+) that checks permissions as the user querying the view.'],
    ['Materialized view', 'A view whose result is stored on disk and refreshed on demand.'],
    ['REFRESH CONCURRENTLY', 'Refreshes a materialized view without blocking readers; needs a unique index.'],
    ['CTE', 'Common table expression; a named subquery written with WITH.'],
    ['Cycle detection', 'Stopping a recursive query when it revisits a node, using CYCLE or a path array.'],
    ['Temporary table', 'A table visible only to the current session and dropped at its end.'],
    ['Unlogged table', 'A table that skips the WAL; fast but emptied after a crash.'],
    ['Foreign data wrapper (FDW)', 'An extension that lets PostgreSQL query external data as if it were a table.']
  ],
  diagramTitle: 'Views versus materialized views',
  ascii: '  Ordinary view                          Materialized view\n  +---------------------+                +----------------------+\n  | CREATE VIEW v AS    |                | CREATE MATERIALIZED  |\n  |   SELECT ...        |                |   VIEW mv AS SELECT  |\n  +----------+----------+                +----------+-----------+\n             |                                      |\n  SELECT * FROM v                         REFRESH MATERIALIZED VIEW mv\n             |                                      |  (runs the query, stores rows)\n             v                                      v\n  query runs every time                  +----------------------+\n  on the base tables                     | stored result on disk|\n  -> always current                      | (can be indexed)     |\n  -> as slow as the query                +----------+-----------+\n                                                    |\n                                         SELECT * FROM mv  -> instant\n                                         data as fresh as last REFRESH',
  diagramExplain: 'An ordinary view stores only the query text; every SELECT runs the query on current data. A materialized view stores the result; reads are instant, but the data is only as fresh as the last refresh.',
  sections: [
    {
      h: '1. Ordinary views',
      t: 'CREATE VIEW name AS SELECT ... saves a query under a name. Afterwards you can SELECT from the view, join it and filter it exactly like a table. PostgreSQL stores only the query; each time you use the view, its query is merged into yours and optimised together, so a simple view costs nothing extra.\n\nViews are useful in three ways. They simplify: analysts write SELECT * FROM customer_summary instead of a five-table join. They provide a stable interface: if you rename or split tables, you can update the view and existing reports keep working. They restrict access: a view can expose only some columns (no salaries, no phone numbers), and you grant SELECT on the view instead of the table.\n\nCREATE OR REPLACE VIEW changes the query, as long as existing columns keep their names and types (you may add new columns at the end). DROP VIEW removes it. Use \\dv to list views and \\d+ viewname to see the definition.',
      code: 'CREATE VIEW employee_directory AS\nSELECT e.emp_id, e.first_name || \' \' || e.last_name AS full_name,\n       e.email, d.dept_name, d.location\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id;\n\nSELECT full_name, dept_name\nFROM employee_directory\nWHERE location = \'Mumbai\';',
      out: '   full_name   | dept_name\n---------------+----------\n Kabir Mehta   | Sales\n Ananya Iyer   | Sales\n(2 rows)'
    },
    {
      h: '2. Updatable views and WITH CHECK OPTION',
      t: 'Simple views are automatically updatable: if a view selects from one table, without GROUP BY, DISTINCT, aggregates, window functions, set operations or LIMIT, you can INSERT, UPDATE and DELETE through it and PostgreSQL passes the change to the base table. Columns computed with expressions are read-only.\n\nA problem appears with filtered views. A view active_customers WHERE is_active = true lets you insert a row with is_active = false, which then disappears from the view. WITH CHECK OPTION prevents this: any INSERT or UPDATE through the view must produce rows that the view itself would show. LOCAL checks only this view\'s condition; CASCADED (the default) also checks the conditions of views it is built on.\n\nFor complex views that are not automatically updatable, you can write INSTEAD OF triggers that decide how each change should be applied (Module 10).',
      code: 'CREATE VIEW hyderabad_customers AS\nSELECT customer_id, name, city\nFROM customers\nWHERE city = \'Hyderabad\'\nWITH CHECK OPTION;\n\nUPDATE hyderabad_customers SET name = \'Arjun R. Rao\' WHERE customer_id = 1;  -- ok\nINSERT INTO hyderabad_customers VALUES (7, \'Nisha\', \'Delhi\');               -- rejected',
      out: 'UPDATE 1\nERROR:  new row violates check option for view "hyderabad_customers"'
    },
    {
      h: '3. View security',
      t: 'By default a view runs with the permissions of its owner. If the owner can read the base table, anyone granted SELECT on the view can read the rows the view shows, even without rights on the table. This is how views restrict columns and rows.\n\nThere is a subtle risk. A user can pass a cheap function with side effects into a WHERE clause on the view; the planner may run that function on rows before the view\'s own filter, leaking hidden rows through error messages or notices. Declaring the view WITH (security_barrier) stops this: the view\'s conditions are applied first. Use it for any view meant to hide rows from users.\n\nSince PostgreSQL 15, WITH (security_invoker = true) makes a view check permissions and row-level security as the user who queries it, not the owner. This is the right choice when the view is only a convenience and should not grant extra access, and it works well with row-level security policies (Module 13).',
      code: 'CREATE VIEW my_team WITH (security_barrier) AS\nSELECT emp_id, first_name, dept_id\nFROM employees\nWHERE dept_id = 1;\n\nCREATE VIEW order_overview WITH (security_invoker = true) AS\nSELECT order_id, customer_id, status, total_amount FROM orders;\n\nGRANT SELECT ON my_team TO team_lead;'
    },
    {
      h: '4. Materialized views',
      t: 'A materialized view runs its query once and stores the result as a real table on disk. Reading it is as fast as reading a table, and you can add indexes to it. It is ideal for expensive reports and dashboards that do not need to be up to the second: daily sales summaries, leaderboards, search catalogues built from many tables.\n\nThe data does not update by itself. REFRESH MATERIALIZED VIEW name re-runs the query and replaces the contents; while it runs, readers are blocked. REFRESH MATERIALIZED VIEW CONCURRENTLY builds the new result alongside and swaps in only the differences, so readers keep working; it requires a unique index on the materialized view and takes longer.\n\nSchedule refreshes with cron, the pg_cron extension or your application, as often as the business needs: every five minutes for a dashboard, nightly for monthly reports. WITH NO DATA creates the view empty, to be filled by the first refresh.',
      code: 'CREATE MATERIALIZED VIEW daily_sales AS\nSELECT order_date::date AS day,\n       COUNT(*)          AS orders,\n       SUM(total_amount) AS revenue\nFROM orders\nWHERE status <> \'CANCELLED\'\nGROUP BY order_date::date;\n\nCREATE UNIQUE INDEX daily_sales_day_uq ON daily_sales (day);\n\n-- later, on a schedule, without blocking readers\nREFRESH MATERIALIZED VIEW CONCURRENTLY daily_sales;\n\nSELECT * FROM daily_sales ORDER BY day DESC LIMIT 7;'
    },
    {
      h: '5. CTE patterns and optimisation',
      t: 'CTEs (WITH queries) split one big query into named steps that read top to bottom. A typical pattern is filter → aggregate → rank → present: first select the relevant orders, then total them per customer, then rank customers, then pick the top ten with their names. Each step is easy to test on its own by running just that part.\n\nSince PostgreSQL 12, a CTE that is referenced once and has no side effects is inlined: the planner merges it into the main query and can push filters into it, so it is as fast as a subquery. If a CTE is referenced several times, it is computed once. You can control this: WITH x AS MATERIALIZED (...) forces a single computation (useful to stop an expensive function from running many times), and AS NOT MATERIALIZED forces inlining.\n\nCTEs can also contain INSERT, UPDATE and DELETE with RETURNING. This lets you move rows between tables in one statement: WITH moved AS (DELETE FROM jobs WHERE done RETURNING *) INSERT INTO jobs_archive SELECT * FROM moved;',
      code: 'WITH delivered AS (\n    SELECT customer_id, total_amount\n    FROM orders\n    WHERE status = \'DELIVERED\'\n),\nper_customer AS (\n    SELECT customer_id, SUM(total_amount) AS spent, COUNT(*) AS orders\n    FROM delivered\n    GROUP BY customer_id\n)\nSELECT c.name, p.orders, p.spent\nFROM per_customer p\nJOIN customers c ON c.customer_id = p.customer_id\nORDER BY p.spent DESC;',
      out: '   name    | orders | spent\n-----------+--------+------\n Arjun Rao |      2 |  1587\n Zoya Ali  |      1 |   249\n(2 rows)'
    },
    {
      h: '6. Recursive hierarchies',
      t: 'Hierarchies are everywhere: managers and employees, categories and sub-categories, folders, comment threads, a bill of materials. The usual table design stores a parent_id on each row. A recursive CTE then walks the tree: the anchor selects the starting rows (the root, or one node), and the recursive part joins the table to the rows found in the previous step.\n\nYou can carry useful information down the tree: a level counter, and a path built by concatenating names or appending ids to an array. The path lets you sort the output as an indented tree and show breadcrumbs such as Electronics > Audio > Headphones. To find all ancestors of a node, start at the node and walk upwards by joining on parent_id instead.\n\nFor very large, mostly read trees, the ltree extension stores the path as a label (Electronics.Audio.Headphones) with fast ancestor and descendant searches.',
      code: 'CREATE TABLE categories (id INT PRIMARY KEY, name TEXT, parent_id INT REFERENCES categories);\nINSERT INTO categories VALUES\n (1, \'Electronics\', NULL), (2, \'Audio\', 1), (3, \'Headphones\', 2), (4, \'Laptops\', 1);\n\nWITH RECURSIVE tree AS (\n    SELECT id, name, parent_id, 1 AS level, name::text AS path\n    FROM categories WHERE parent_id IS NULL\n    UNION ALL\n    SELECT c.id, c.name, c.parent_id, t.level + 1, t.path || \' > \' || c.name\n    FROM categories c JOIN tree t ON c.parent_id = t.id\n)\nSELECT level, path FROM tree ORDER BY path;',
      out: ' level |             path\n-------+-------------------------------\n     1 | Electronics\n     2 | Electronics > Audio\n     3 | Electronics > Audio > Headphones\n     2 | Electronics > Laptops\n(4 rows)'
    },
    {
      h: '7. Graph traversal and cycles',
      t: 'Trees have one parent per node, but graphs can have many connections and loops: flight routes, friendships, road networks, dependencies between tasks. A recursive CTE can walk a graph too, for example "every city reachable from Hyderabad with at most two changes".\n\nThe danger is cycles: Hyderabad → Delhi → Hyderabad → ... would loop forever. Protect every graph query in two ways. Keep the visited path in an array and stop when the next node is already in it (WHERE NOT next = ANY(path)), and add a depth limit (WHERE depth < 5). PostgreSQL 14 added standard clauses: CYCLE id SET is_cycle USING path marks and stops cycles automatically, and SEARCH DEPTH FIRST or BREADTH FIRST controls the order.\n\nFor heavy graph analytics, specialised graph databases or extensions such as Apache AGE may fit better, but recursive CTEs handle most business graph questions well.',
      code: 'CREATE TABLE routes (src TEXT, dst TEXT);\nINSERT INTO routes VALUES (\'HYD\',\'DEL\'), (\'DEL\',\'BOM\'), (\'BOM\',\'HYD\'), (\'DEL\',\'BLR\');\n\nWITH RECURSIVE reach AS (\n    SELECT dst, 1 AS hops, ARRAY[\'HYD\', dst] AS path\n    FROM routes WHERE src = \'HYD\'\n    UNION ALL\n    SELECT r.dst, reach.hops + 1, reach.path || r.dst\n    FROM routes r JOIN reach ON r.src = reach.dst\n    WHERE NOT r.dst = ANY(reach.path) AND reach.hops < 3\n)\nSELECT dst, hops, array_to_string(path, \' -> \') AS route\nFROM reach ORDER BY hops, dst;',
      out: ' dst | hops |        route\n-----+------+---------------------\n DEL |    1 | HYD -> DEL\n BLR |    2 | HYD -> DEL -> BLR\n BOM |    2 | HYD -> DEL -> BOM\n(3 rows)'
    },
    {
      h: '8. Temporary and unlogged tables',
      t: 'A temporary table (CREATE TEMP TABLE) exists only for your session and disappears when you disconnect, or at the end of the transaction with ON COMMIT DROP. Other sessions cannot see it, even if they use the same name. Temporary tables are handy for multi-step data processing: load raw rows, clean them, then insert the result into real tables. Remember to ANALYZE large temporary tables, because autovacuum does not process them.\n\nAn unlogged table (CREATE UNLOGGED TABLE) is shared like a normal table but skips the write-ahead log, which makes writes much faster. The price: after a crash, the table is emptied, and it is not copied to replicas. Use unlogged tables for data you can rebuild, such as staging areas for imports, caches or session data.\n\nNever store important business data in temporary or unlogged tables.',
      code: 'CREATE TEMP TABLE import_rows (name TEXT, email TEXT, city TEXT) ON COMMIT PRESERVE ROWS;\n\\copy import_rows FROM \'new_customers.csv\' WITH (FORMAT csv, HEADER)\n\nINSERT INTO customers (name, city)\nSELECT DISTINCT trim(name), initcap(trim(city))\nFROM import_rows\nWHERE email LIKE \'%@%\';\n\nCREATE UNLOGGED TABLE page_view_buffer (page TEXT, viewed_at TIMESTAMPTZ DEFAULT now());'
    },
    {
      h: '9. Rules and query rewriting',
      t: 'PostgreSQL has an older feature called the rule system, which rewrites queries before they run: CREATE RULE ... DO INSTEAD. Views are implemented internally with rules. Writing your own rules is rarely a good idea: they rewrite whole statements rather than acting per row, they behave surprisingly with functions such as now() or nextval(), and they are hard to debug.\n\nThe PostgreSQL documentation itself recommends triggers instead of rules for almost every use. For updatable complex views, use INSTEAD OF triggers. For auditing and derived data, use AFTER triggers. Know that rules exist so you recognise them in old databases, but do not write new ones.'
    },
    {
      h: '10. Foreign tables and foreign data wrappers',
      t: 'Foreign data wrappers (FDWs) let PostgreSQL treat external data as tables. postgres_fdw connects to another PostgreSQL database: you create a server, a user mapping with credentials, and foreign tables (IMPORT FOREIGN SCHEMA copies table definitions automatically). Then you can SELECT, join and even INSERT into remote tables with normal SQL. PostgreSQL pushes filters, joins and aggregates to the remote server when it can.\n\nOther wrappers read CSV files (file_fdw), MySQL, Oracle, MongoDB and more. FDWs are useful for migrations, reporting across databases and gradually splitting a large system.\n\nRemote queries depend on the network and the other server, so they are slower than local tables and can fail. For frequent reporting, combine an FDW with a materialized view that copies the remote data locally on a schedule.',
      code: 'CREATE EXTENSION IF NOT EXISTS postgres_fdw;\n\nCREATE SERVER billing_srv FOREIGN DATA WRAPPER postgres_fdw\n    OPTIONS (host \'10.0.0.20\', port \'5432\', dbname \'billing\');\n\nCREATE USER MAPPING FOR report_user SERVER billing_srv\n    OPTIONS (user \'billing_reader\', password \'S3cret!\');\n\nCREATE SCHEMA billing_remote;\nIMPORT FOREIGN SCHEMA public LIMIT TO (invoices) FROM SERVER billing_srv INTO billing_remote;\n\nSELECT c.name, SUM(i.amount)\nFROM customers c JOIN billing_remote.invoices i ON i.customer_id = c.customer_id\nGROUP BY c.name;'
    },
    {
      h: '11. Choosing the right abstraction',
      t: 'Each tool fits a different need. Use a view for reusable logic and access control when results must always be current and the query is fast enough. Use a materialized view when the query is expensive and slightly stale data is acceptable. Use a CTE to make one complex query readable. Use a recursive CTE for trees and graphs. Use a temporary table for multi-step processing inside a session, and an unlogged table for rebuildable shared scratch data. Use an FDW to reach data in another database.\n\nAvoid stacking many views on top of each other. Deep view chains are hard to understand and debug, and changing a base table can break all of them. Keep views shallow and documented with COMMENT ON VIEW.',
      table: [
        ['Need', 'Best tool', 'Freshness', 'Speed'],
        ['Reusable query, hide columns', 'View', 'Always current', 'Same as the query'],
        ['Expensive report or dashboard', 'Materialized view', 'As of last refresh', 'Very fast reads'],
        ['Readable multi-step query', 'CTE', 'Current', 'Same as a subquery (inlined)'],
        ['Trees and graphs', 'Recursive CTE', 'Current', 'Depends on depth and indexes'],
        ['Session scratch work', 'Temporary table', 'Session only', 'Fast'],
        ['Rebuildable shared scratch', 'Unlogged table', 'Lost after crash', 'Fastest writes'],
        ['Data in another database', 'Foreign table (FDW)', 'Current (remote)', 'Network dependent']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 09: build a reporting layer',
    steps: [
      ['In the Practice Lab, create a view of orders with customer names.', 'CREATE VIEW order_details AS\nSELECT o.order_id, o.order_date, o.status, o.total_amount, c.name AS customer, c.city\nFROM orders o JOIN customers c ON c.customer_id = o.customer_id;\n\nSELECT * FROM order_details WHERE city = \'Hyderabad\';', 'The view hides the join; queries become one line.'],
      ['Build a report on top of the view.', 'SELECT customer, COUNT(*) AS orders, SUM(total_amount) AS spent\nFROM order_details\nWHERE status <> \'CANCELLED\'\nGROUP BY customer\nORDER BY spent DESC;', 'Views can be filtered, grouped and joined like tables.'],
      ['Walk the employee hierarchy with a path.', 'WITH RECURSIVE chain AS (\n  SELECT emp_id, first_name, manager_id, first_name AS path FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.first_name, e.manager_id, chain.path || \' > \' || e.first_name\n  FROM employees e JOIN chain ON e.manager_id = chain.emp_id\n)\nSELECT path FROM chain ORDER BY path;', 'The path column shows each reporting line.'],
      ['On your own PostgreSQL, create a materialized view and refresh it.', 'CREATE MATERIALIZED VIEW city_revenue AS\nSELECT c.city, SUM(o.total_amount) AS revenue\nFROM orders o JOIN customers c USING (customer_id)\nGROUP BY c.city;\nCREATE UNIQUE INDEX ON city_revenue (city);\nREFRESH MATERIALIZED VIEW CONCURRENTLY city_revenue;', 'CONCURRENTLY needs the unique index and keeps readers working.'],
      ['Test WITH CHECK OPTION.', 'CREATE VIEW pune_customers AS SELECT * FROM customers WHERE city = \'Pune\' WITH CHECK OPTION;\nINSERT INTO pune_customers (customer_id, name, city, signup_date) VALUES (20, \'Om\', \'Goa\', \'2026-01-01\');', 'The insert is rejected because the new row would not be visible through the view.']
    ]
  },
  examples: [
    {
      title: 'A CTE report: spend per customer from delivered orders',
      code: 'WITH delivered AS (\n    SELECT customer_id, total_amount FROM orders WHERE status = \'DELIVERED\'\n)\nSELECT c.name, COUNT(*) AS orders, SUM(d.total_amount) AS spent\nFROM delivered d\nJOIN customers c ON c.customer_id = d.customer_id\nGROUP BY c.name\nORDER BY spent DESC;',
      out: '   name    | orders | spent\n-----------+--------+------\n Arjun Rao |      2 |  1587\n Zoya Ali  |      1 |   249\n(2 rows)',
      explanation: 'The CTE names the first step (delivered orders), and the main query reads like plain English.',
      run: true
    },
    {
      title: 'Reporting lines with a recursive CTE',
      code: 'WITH RECURSIVE chain AS (\n    SELECT emp_id, first_name, first_name AS path\n    FROM employees WHERE manager_id IS NULL\n    UNION ALL\n    SELECT e.emp_id, e.first_name, chain.path || \' > \' || e.first_name\n    FROM employees e JOIN chain ON e.manager_id = chain.emp_id\n)\nSELECT path FROM chain ORDER BY path;',
      out: '      path\n----------------\n Aarav\n Aarav > Diya\n Aarav > Vihaan\n Kabir\n Kabir > Ananya\n Meera\n Rohan\n Rohan > Isha\n(8 rows)',
      explanation: 'Each row carries the path from the top manager down, which sorts naturally into a tree.',
      run: true
    }
  ],
  best: [
    'Use views to simplify common joins and to expose only safe columns.',
    'Add WITH CHECK OPTION to filtered updatable views.',
    'Use security_barrier for row-hiding views and security_invoker for convenience views.',
    'Give materialized views a unique index and refresh them CONCURRENTLY on a schedule.',
    'Protect every graph query against cycles with a path array or the CYCLE clause and a depth limit.',
    'Keep view chains shallow and document views with COMMENT ON VIEW.'
  ],
  mistakes: [
    'Expecting a materialized view to update automatically.',
    'Refreshing a large materialized view without CONCURRENTLY during business hours, blocking readers.',
    'Writing recursive queries without cycle protection and hanging the server.',
    'Storing important data in unlogged or temporary tables.',
    'Writing new code with CREATE RULE instead of triggers.',
    'Building views on views on views until nobody understands the logic.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Create a view that shows employees without the salary column and grant SELECT on it to a role reporting.\n2. Create an updatable view of active products with WITH CHECK OPTION and test an insert that should fail.\n3. Create a materialized view of revenue per product category, index it and refresh it concurrently.\n4. Write a recursive CTE that lists all ancestors of the category "Headphones".\n5. Explain when you would choose a materialized view over an ordinary view, with an example.'
  },
  mini: {
    title: 'Mini project: a sales dashboard data layer',
    objective: 'Combine views, materialized views and CTEs into a clean reporting layer.',
    requirements: [
      'A view order_lines joining orders, order_items, products and customers.',
      'A materialized view daily_kpis with orders, revenue and average order value per day, refreshed concurrently.',
      'A CTE query for the top 3 products per category by revenue.',
      'A role dashboard_reader that can read only the views, not the base tables.'
    ],
    deliverable: 'reporting.sql with the objects, grants and a refresh command ready for cron or pg_cron.'
  },
  takeaways: [
    'Views store queries; they simplify, stabilise interfaces and restrict access.',
    'Simple views are updatable; WITH CHECK OPTION keeps changes inside the view.',
    'security_barrier and security_invoker control how views protect data.',
    'Materialized views store results for fast reads and need scheduled refreshes.',
    'CTEs, recursive CTEs, temporary/unlogged tables and FDWs each solve a specific problem.'
  ],
  quickRef: [
    'CREATE OR REPLACE VIEW v AS SELECT ...;  ... WITH CHECK OPTION',
    'CREATE VIEW v WITH (security_invoker = true) AS ...',
    'CREATE MATERIALIZED VIEW mv AS ...; REFRESH MATERIALIZED VIEW CONCURRENTLY mv;',
    'WITH x AS [NOT] MATERIALIZED (...) · WITH RECURSIVE ... CYCLE id SET is_cycle USING path',
    'CREATE TEMP TABLE · CREATE UNLOGGED TABLE · CREATE EXTENSION postgres_fdw'
  ],
  refs: [
    ['CREATE VIEW', 'https://www.postgresql.org/docs/current/sql-createview.html'],
    ['Materialized views', 'https://www.postgresql.org/docs/current/rules-materializedviews.html'],
    ['WITH queries', 'https://www.postgresql.org/docs/current/queries-with.html'],
    ['postgres_fdw', 'https://www.postgresql.org/docs/current/postgres-fdw.html'],
    ['Rules versus triggers', 'https://www.postgresql.org/docs/current/rules-triggers.html']
  ],
  quiz: [
    ['What does an ordinary view store?', ['A copy of the data', 'Only the query definition', 'An index', 'A backup'], 1, 'The query runs each time the view is used, so data is always current.'],
    ['What is required for REFRESH MATERIALIZED VIEW CONCURRENTLY?', ['A primary key on the base table', 'A unique index on the materialized view', 'An unlogged table', 'Superuser rights'], 1, 'The unique index lets PostgreSQL compute the differences between old and new results.'],
    ['What does WITH CHECK OPTION do on a view?', ['Checks permissions', 'Rejects inserts or updates that would create rows not visible through the view', 'Refreshes the view', 'Adds an index'], 1, 'It keeps changes made through the view inside the view\'s filter.'],
    ['What happens to an unlogged table after a crash?', ['Nothing', 'It is emptied', 'It is deleted with its definition', 'It becomes a view'], 1, 'Unlogged tables skip the WAL, so their contents cannot be recovered after a crash.'],
    ['How do you stop a recursive graph query from looping forever?', ['Use UNION instead of UNION ALL only', 'Track visited nodes (path array or CYCLE clause) and limit depth', 'Use a view', 'Add an index'], 1, 'Cycle detection and a depth limit guarantee the recursion ends.']
  ],

  skills: ['Build views and secure them', 'Use materialized views for reports', 'Write recursive queries', 'Pick the right abstraction'],
  prereq: ['Module 06: joins, CTEs and window functions'],
  analogy: 'A view is like a saved Google search: every time you open it, you get fresh results. A materialized view is like a printed report on your desk: you read it instantly, but it shows the numbers from the moment it was printed until you print a new copy.',
  why: 'Reporting layers, dashboards and secure data access in real companies are built from views and materialized views. Recursive queries power category trees, org charts and threaded comments. These topics come up in data engineering and backend interviews, especially the difference between views and materialized views.',
  workflow: {
    title: 'Turning a slow report into a fast dashboard',
    nodes: [
      ['query', 'Write', 'Write the report query', 'Business question', 'Correct but slow query', 'Make it correct first, using CTEs for readability.'],
      ['view', 'View', 'Save it as a view', 'CREATE VIEW', 'Reusable, always current', 'Analysts reuse it; results stay current.'],
      ['measure', 'Measure', 'Is it fast enough?', 'EXPLAIN ANALYZE', 'Timing', 'If it is fast enough, stop here.'],
      ['materialize', 'Materialize', 'Store the result', 'CREATE MATERIALIZED VIEW', 'Instant reads', 'Accept data that is a few minutes old.'],
      ['index', 'Index', 'Unique index', 'CREATE UNIQUE INDEX', 'Concurrent refresh possible', 'Also add indexes for dashboard filters.'],
      ['schedule', 'Schedule', 'Refresh regularly', 'cron or pg_cron', 'Fresh enough data', 'Refresh CONCURRENTLY as often as the business needs.']
    ],
    explanation: 'Start with a correct view, measure, and materialize only when needed. Index and schedule refreshes so the dashboard stays fast and fresh enough.'
  },
  caseStudy: {
    title: 'A leaderboard that froze the app every hour',
    problem: 'A learning app showed a leaderboard built from a materialized view refreshed every hour. During each refresh, all users trying to view the leaderboard waited for 40 seconds.',
    data: 'The materialized view summarised 200 million activity rows. The refresh used REFRESH MATERIALIZED VIEW without CONCURRENTLY.',
    steps: ['The team added a unique index on (user_id) to the materialized view.', 'They switched to REFRESH MATERIALIZED VIEW CONCURRENTLY.', 'They moved the refresh to pg_cron with a 15-minute schedule.', 'They added an index on the score column for the top-100 query.'],
    result: 'Users never waited again, and the leaderboard became fresher (15 minutes instead of an hour).',
    limitations: 'Concurrent refresh takes longer and uses more resources, so the schedule had to match the server\'s capacity.'
  },
  exercises: [
    { title: 'View or materialized view?', objective: 'Choose the right tool.', problem: 'A finance report must always show the exact current balance, and the query takes 20 ms. What should you use?', options: ['Materialized view', 'Ordinary view', 'Unlogged table', 'Temporary table'], answer: 1, hints: ['Must be current and is already fast.'], solution: ['An ordinary view is always current and the query is fast enough.'], explanation: 'Materialize only when the query is slow and staleness is acceptable.' },
    { title: 'Refresh keyword', type: 'Short answer', objective: 'Recall the non-blocking refresh.', problem: 'Which keyword makes REFRESH MATERIALIZED VIEW avoid blocking readers?', accept: ['CONCURRENTLY', 'concurrently'], hints: ['Same word as in CREATE INDEX ...'], solution: ['CONCURRENTLY'], explanation: 'It needs a unique index on the materialized view.' },
    { title: 'Tree depth', objective: 'Trace a recursive CTE.', problem: 'Categories: Electronics (root) > Audio > Headphones > Wireless. If the root has level 1, what level is Wireless?', answer: 4, hints: ['Count each step down.'], solution: ['Electronics 1, Audio 2, Headphones 3, Wireless 4.'], explanation: 'The recursive part adds 1 to the level at each step.' },
    { title: 'Avoid rules', objective: 'Know modern practice.', problem: 'You need to apply complex changes when users update a multi-table view. What should you use?', options: ['CREATE RULE', 'An INSTEAD OF trigger', 'A materialized view', 'An unlogged table'], answer: 1, hints: ['The documentation recommends triggers over rules.'], solution: ['INSTEAD OF triggers handle writes on complex views.'], explanation: 'Rules rewrite whole statements and behave surprisingly.' }
  ],
  checks: [
    ['Since PostgreSQL 12, what usually happens to a CTE referenced once?', ['It is always materialized', 'It is inlined into the main query', 'It is ignored', 'It becomes a view'], 1, 'Simple CTEs are inlined so filters can be pushed into them.'],
    ['Which view option makes PostgreSQL check permissions as the querying user?', ['security_barrier', 'security_invoker', 'check_option', 'materialized'], 1, 'security_invoker (PostgreSQL 15+) runs permission and RLS checks as the caller.'],
    ['Which extension lets you query another PostgreSQL database as local tables?', ['pg_trgm', 'postgres_fdw', 'pgcrypto', 'btree_gist'], 1, 'postgres_fdw creates foreign tables that map to remote tables.']
  ],
  cheat: ['VIEW = saved query, always current', 'MATERIALIZED VIEW = stored result, REFRESH [CONCURRENTLY]', 'WITH CHECK OPTION · security_barrier · security_invoker', 'WITH RECURSIVE + path/CYCLE + depth limit', 'TEMP (session) · UNLOGGED (no WAL) · FDW (remote)'],
  next: 'Module 10 puts logic inside the database: PL/pgSQL functions and procedures, triggers, event triggers, LISTEN/NOTIFY, other languages, custom aggregates and audit trigger patterns.'
};
