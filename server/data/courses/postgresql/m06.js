export default {
  n: 6,
  title: 'Advanced SQL',
  description: 'Every kind of join and LATERAL, subqueries with IN, EXISTS, ANY and ALL, correlated subqueries, common table expressions and recursive queries, window functions (ROW_NUMBER, RANK, LAG, LEAD, running totals), advanced aggregation with GROUPING SETS, ROLLUP and CUBE, JSONB queries, arrays and ranges, full text search, fuzzy search with pg_trgm, set-returning functions and an introduction to PostGIS.',
  intro: 'Basic SQL answers simple questions about one table. Real questions need more: "each customer with their latest order", "the top three earners in every department", "month-by-month revenue with a running total", "products whose description mentions wireless headphones, even with a typo". This module gives you the tools for those questions.\n\nJoins combine tables. Subqueries and common table expressions (CTEs) break a hard question into small readable steps. Window functions calculate rankings, running totals and comparisons with the previous row without collapsing rows the way GROUP BY does. PostgreSQL also has first-class support for JSONB, arrays, ranges and full text search, so many problems that need extra tools elsewhere can be solved in SQL.\n\nThese features are where PostgreSQL really shines, and they are exactly what interviewers ask about for data analyst, backend and data engineering roles. Most examples run in the Practice Lab, so try each one and then change it.',
  objectives: [
    'Write inner, left, right, full, cross and self joins, and use LATERAL.',
    'Use subqueries with IN, EXISTS, ANY and ALL, including correlated subqueries.',
    'Structure queries with CTEs and solve hierarchies with recursive CTEs.',
    'Rank, number and compare rows with window functions and frames.',
    'Produce subtotals with GROUPING SETS, ROLLUP and CUBE.',
    'Query JSONB, arrays and ranges, and search text with full text search and pg_trgm.'
  ],
  terms: [
    ['INNER JOIN', 'Returns only rows that have a match in both tables.'],
    ['LEFT JOIN', 'Returns every row from the left table, with NULLs where the right table has no match.'],
    ['LATERAL', 'Lets a subquery in FROM refer to columns of tables listed before it, like a for-each loop.'],
    ['Correlated subquery', 'A subquery that refers to the outer row and runs once per outer row.'],
    ['EXISTS', 'True if the subquery returns at least one row.'],
    ['CTE', 'Common table expression: a named subquery written with WITH.'],
    ['Recursive CTE', 'A CTE that refers to itself to walk hierarchies such as org charts.'],
    ['Window function', 'A function computed over a set of related rows without collapsing them.'],
    ['PARTITION BY', 'Splits rows into groups for a window function.'],
    ['Frame', 'The range of rows a window function looks at, such as all rows up to the current one.'],
    ['tsvector / tsquery', 'Types used by full text search: a processed document and a search query.'],
    ['pg_trgm', 'An extension for similarity and fuzzy matching based on three-letter groups.']
  ],
  diagramTitle: 'Joins at a glance',
  ascii: '  customers            orders\n  +----+-------+       +------+----+\n  | id | name  |       | oid  | cid|\n  | 1  | Arjun |       | 1001 | 1  |\n  | 2  | Sara  |       | 1002 | 2  |\n  | 6  | Ravi  |       | 1009 | 9  |   (no customer 9)\n  +----+-------+       +------+----+\n\n  INNER JOIN  -> Arjun-1001, Sara-1002             (matches only)\n  LEFT JOIN   -> Arjun-1001, Sara-1002, Ravi-NULL  (all customers)\n  RIGHT JOIN  -> Arjun-1001, Sara-1002, NULL-1009  (all orders)\n  FULL JOIN   -> all of the above                  (everything)\n  CROSS JOIN  -> every customer with every order   (3 x 3 = 9 rows)',
  diagramExplain: 'An inner join keeps only matching pairs. Left and right joins keep every row of one side and fill the missing side with NULL. A full join keeps everything. A cross join pairs every row with every row and is rarely what you want unless you need all combinations.',
  sections: [
    {
      h: '1. Joins of every kind',
      t: 'A join combines rows from two tables using a condition, usually a foreign key matching a primary key: JOIN departments d ON d.dept_id = e.dept_id. INNER JOIN (or just JOIN) keeps only rows with a match on both sides. LEFT JOIN keeps every row from the left table and fills the right side with NULL when there is no match; it is how you find "customers with no orders": LEFT JOIN orders and keep rows WHERE o.order_id IS NULL.\n\nRIGHT JOIN is the mirror of LEFT JOIN and is rarely used (swap the tables instead). FULL JOIN keeps unmatched rows from both sides, useful when comparing two lists. CROSS JOIN returns every combination, for example every product in every store. A self join joins a table to itself with two aliases, as in employees and their managers.\n\nUse table aliases (e, d, o) to keep queries short, and qualify every column with its alias when more than one table is involved. Be careful where you put conditions with outer joins: a condition on the right table in WHERE turns a LEFT JOIN back into an inner join; put it in the ON clause instead if you want to keep unmatched left rows.',
      code: '-- every department with its number of employees, including empty ones\nSELECT d.dept_name, COUNT(e.emp_id) AS employees\nFROM departments d\nLEFT JOIN employees e ON e.dept_id = d.dept_id\nGROUP BY d.dept_name\nORDER BY employees DESC, d.dept_name;',
      out: '  dept_name  | employees\n-------------+----------\n Engineering |         3\n Marketing   |         2\n Sales       |         2\n Finance     |         1\n(4 rows)'
    },
    {
      h: '2. LATERAL joins',
      t: 'A normal subquery in FROM cannot see the other tables in the same FROM. LATERAL removes that limit: the subquery can use columns from tables listed before it, and it runs once for each of their rows. Think of it as "for each customer, run this small query".\n\nThe classic use is top-N per group: for each customer, their latest order; for each category, the three cheapest products. LATERAL with ORDER BY and LIMIT 1 inside is clear and, with the right index, very fast. Use LEFT JOIN LATERAL ... ON true to keep customers who have no orders.\n\nLATERAL also works with set-returning functions, for example expanding a JSONB array for each row with jsonb_array_elements.',
      code: '-- each customer with their most recent order (PostgreSQL)\nSELECT c.name, last_order.order_id, last_order.order_date\nFROM customers c\nLEFT JOIN LATERAL (\n    SELECT o.order_id, o.order_date\n    FROM orders o\n    WHERE o.customer_id = c.customer_id\n    ORDER BY o.order_date DESC\n    LIMIT 1\n) AS last_order ON true\nORDER BY c.name;'
    },
    {
      h: '3. Subqueries: IN, EXISTS, ANY and ALL',
      t: 'A subquery is a query inside another query. A scalar subquery returns one value and can be used anywhere a value is allowed: WHERE salary > (SELECT AVG(salary) FROM employees). IN (subquery) checks membership in a list returned by the subquery. EXISTS (subquery) is true when the subquery returns any row, and NOT EXISTS when it returns none.\n\nPrefer NOT EXISTS over NOT IN when the subquery column can contain NULL. If the list has a NULL, x NOT IN (list) is never true, because comparing with NULL is unknown, and the query silently returns nothing. NOT EXISTS has no such trap and is usually just as fast.\n\nANY and ALL compare a value with every value in a list: salary > ALL (subquery) means greater than the largest, and = ANY (...) is the same as IN. In PostgreSQL you can also use them with arrays: \'sql\' = ANY(tags).',
      code: '-- employees paid more than the company average\nSELECT first_name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;\n\n-- products that have never been ordered\nSELECT p.name\nFROM products p\nWHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);',
      out: ' first_name | salary\n------------+-------\n Aarav      |  98000\n Diya       |  87000\n Vihaan     |  79000\n Meera      |  72000\n(4 rows)'
    },
    {
      h: '4. Correlated subqueries',
      t: 'A correlated subquery refers to a column of the outer query, so its result changes for each outer row. "Employees who earn more than the average of their own department" needs a correlated subquery: the inner AVG is calculated for the department of each outer employee.\n\nCorrelated subqueries are easy to read, and PostgreSQL often turns them into efficient joins. When they are slow, rewrite them with a join to a grouped subquery, a CTE or a window function. In the example, the window function version calculates each department average once instead of once per employee.\n\nEXISTS subqueries are almost always correlated, and they stop at the first matching row, which makes them efficient for "has at least one" questions.',
      code: 'SELECT e.first_name, e.dept_id, e.salary\nFROM employees e\nWHERE e.salary > (\n    SELECT AVG(e2.salary)\n    FROM employees e2\n    WHERE e2.dept_id = e.dept_id\n)\nORDER BY e.dept_id;',
      out: ' first_name | dept_id | salary\n------------+---------+-------\n Aarav      |       1 |  98000\n Kabir      |       2 |  64000\n Rohan      |       3 |  61000\n(3 rows)'
    },
    {
      h: '5. Common table expressions and recursion',
      t: 'A CTE gives a name to a subquery with WITH name AS (...) and lets the main query use it like a table. CTEs make long queries readable, because each step has a name: first compute delivered orders, then revenue per customer, then pick the top five. Since PostgreSQL 12, simple CTEs are inlined and optimised like subqueries; add MATERIALIZED if you want PostgreSQL to compute a CTE once and reuse it.\n\nA recursive CTE refers to itself and walks hierarchies: org charts, category trees, folder structures and bill-of-materials. It has two parts joined by UNION ALL: the anchor (the starting rows, such as the top managers) and the recursive part (rows connected to the previous step). PostgreSQL repeats the recursive part until it returns no new rows.\n\nAlways make sure recursion stops. Cycles in the data, such as A manages B and B manages A, would loop forever; PostgreSQL 14 added the CYCLE clause to detect them, and you can also stop at a maximum depth.',
      code: 'WITH RECURSIVE org AS (\n    SELECT emp_id, first_name, manager_id, 1 AS level\n    FROM employees\n    WHERE manager_id IS NULL            -- anchor: top managers\n    UNION ALL\n    SELECT e.emp_id, e.first_name, e.manager_id, org.level + 1\n    FROM employees e\n    JOIN org ON e.manager_id = org.emp_id   -- recursive step\n)\nSELECT level, first_name\nFROM org\nORDER BY level, first_name;',
      out: ' level | first_name\n-------+-----------\n     1 | Aarav\n     1 | Kabir\n     1 | Meera\n     1 | Rohan\n     2 | Ananya\n     2 | Diya\n     2 | Isha\n     2 | Vihaan\n(8 rows)'
    },
    {
      h: '6. Window functions',
      t: 'A window function calculates a value across a set of related rows, but unlike GROUP BY it keeps every row. The OVER clause defines the window: PARTITION BY splits rows into groups (like GROUP BY), and ORDER BY sets the order inside each group. SUM(salary) OVER (PARTITION BY dept_id) shows each employee with the total salary of their department on the same row.\n\nRanking functions: ROW_NUMBER() gives 1, 2, 3 with no ties; RANK() gives ties the same rank and skips the next numbers (1, 1, 3); DENSE_RANK() gives ties the same rank without gaps (1, 1, 2); NTILE(4) splits rows into quartiles. To get the top N per group, rank inside a CTE or subquery and filter WHERE rank <= N.\n\nValue functions: LAG(col) and LEAD(col) read the previous and next row, which makes month-over-month change easy; FIRST_VALUE and LAST_VALUE read the edges of the window. A frame such as ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW defines which rows an aggregate sees, giving running totals and moving averages.',
      code: 'SELECT first_name, dept_id, salary,\n       RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank,\n       SUM(salary) OVER (PARTITION BY dept_id) AS dept_total\nFROM employees\nORDER BY dept_id, dept_rank;',
      out: ' first_name | dept_id | salary | dept_rank | dept_total\n------------+---------+--------+-----------+-----------\n Aarav      |       1 |  98000 |         1 |     264000\n Diya       |       1 |  87000 |         2 |     264000\n Vihaan     |       1 |  79000 |         3 |     264000\n Kabir      |       2 |  64000 |         1 |     122000\n Ananya     |       2 |  58000 |         2 |     122000\n Rohan      |       3 |  61000 |         1 |     116000\n Isha       |       3 |  55000 |         2 |     116000\n Meera      |       4 |  72000 |         1 |      72000\n(8 rows)'
    },
    {
      h: '7. Running totals, LAG and LEAD',
      t: 'With ORDER BY inside OVER, an aggregate becomes cumulative: SUM(total_amount) OVER (ORDER BY order_date) is a running total of revenue. The default frame with ORDER BY is "from the first row up to the current row (including ties)". Write the frame explicitly, ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, when you want exact row-by-row behaviour.\n\nLAG(total_amount) OVER (ORDER BY order_date) returns the previous order\'s amount, so total_amount - LAG(total_amount) is the change from the previous order. LEAD looks forward. Both accept an offset and a default: LAG(x, 1, 0).\n\nMoving averages use a sliding frame: AVG(x) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) is a 7-day moving average, common in sales and metrics dashboards.',
      code: 'SELECT order_id, order_date, total_amount,\n       SUM(total_amount) OVER (ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total,\n       total_amount - LAG(total_amount) OVER (ORDER BY order_date) AS change_vs_prev\nFROM orders\nORDER BY order_date;',
      out: ' order_id | order_date | total_amount | running_total | change_vs_prev\n----------+------------+--------------+---------------+---------------\n     1001 | 2024-06-01 |         1548 |          1548 |\n     1002 | 2024-06-03 |          499 |          2047 |          -1049\n     1003 | 2024-06-10 |           39 |          2086 |           -460\n     1004 | 2024-06-15 |          329 |          2415 |            290\n     1005 | 2024-07-02 |         1338 |          3753 |           1009\n     1006 | 2024-07-04 |          249 |          4002 |          -1089\n(6 rows)'
    },
    {
      h: '8. Advanced aggregation: GROUPING SETS, ROLLUP and CUBE',
      t: 'Reports often need subtotals and grand totals in the same result. GROUPING SETS lists the groupings you want: GROUPING SETS ((city, status), (city), ()) gives totals per city and status, per city, and overall. ROLLUP (city, status) is shorthand for that hierarchy, and CUBE (city, status) gives every combination, including totals per status alone.\n\nIn subtotal rows the grouped-away columns are NULL. The GROUPING(col) function returns 1 in those rows, so you can label them: CASE WHEN GROUPING(city) = 1 THEN \'All cities\' ELSE city END.\n\nOther useful aggregates: STRING_AGG(name, \', \' ORDER BY name) builds a sorted list, ARRAY_AGG collects values into an array, BOOL_AND and BOOL_OR test conditions across a group, and PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) gives the median.',
      code: 'SELECT COALESCE(c.city, \'All cities\') AS city,\n       COUNT(*) AS orders,\n       SUM(o.total_amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nGROUP BY ROLLUP (c.city)\nORDER BY GROUPING(c.city), revenue DESC;'
    },
    {
      h: '9. JSONB, arrays and ranges in queries',
      t: 'JSONB operators let you query documents directly. data->\'key\' returns JSON and data->>\'key\' returns text; data #>> \'{address,city}\' follows a path. data @> \'{"brand": "Acme"}\' tests containment and can use a GIN index. data ? \'warranty\' checks whether a key exists. jsonb_array_elements expands an array into rows, jsonb_set updates a value, and jsonb_build_object and jsonb_agg build JSON for APIs. PostgreSQL 12 added SQL/JSON path queries (jsonb_path_query), and PostgreSQL 17 added JSON_TABLE to turn JSON into rows and columns.\n\nArrays: ANY and ALL test values, @> and && test containment and overlap, unnest() turns an array into rows, and array_agg() builds one. Ranges: @> tests whether a range contains a value, && whether two ranges overlap, and functions lower() and upper() return the ends. Range overlap is the heart of booking systems.\n\nUse these types for data that is naturally a document, list or interval, and keep core business fields as normal columns.',
      code: 'CREATE TABLE events (id INT PRIMARY KEY, payload JSONB);\nINSERT INTO events VALUES\n (1, \'{"type": "order", "amount": 1548, "items": ["laptop", "headphones"]}\'),\n (2, \'{"type": "signup", "plan": "pro"}\');\n\nSELECT id, payload->>\'type\' AS type, (payload->>\'amount\')::numeric AS amount\nFROM events\nWHERE payload @> \'{"type": "order"}\';\n\nSELECT id, jsonb_array_elements_text(payload->\'items\') AS item\nFROM events\nWHERE payload ? \'items\';',
      out: ' id | type  | amount\n----+-------+-------\n  1 | order |   1548\n\n id |    item\n----+------------\n  1 | laptop\n  1 | headphones'
    },
    {
      h: '10. Full text search and fuzzy search',
      t: 'LIKE \'%word%\' is slow on large tables and does not understand language. Full text search does: to_tsvector(\'english\', description) turns text into normalised words (lexemes), removing common words and reducing "running" and "runs" to "run". to_tsquery or the friendlier websearch_to_tsquery(\'wireless headphones -cheap\') builds a query, and @@ matches them. ts_rank orders results by relevance, and a GIN index on the tsvector makes searches fast. A generated column, such as search tsvector GENERATED ALWAYS AS (to_tsvector(\'english\', name || \' \' || description)) STORED, keeps it up to date automatically.\n\nThe pg_trgm extension adds fuzzy matching based on trigrams (groups of three letters). similarity(\'headphnes\', \'headphones\') returns a score between 0 and 1, the % operator finds similar strings, and a GIN or GiST trigram index makes both ILIKE \'%text%\' and fuzzy searches fast. It is ideal for search boxes that must tolerate typos.\n\nFor maps and locations, the PostGIS extension adds geometry and geography types and functions such as ST_DWithin (find places within 2 km) and ST_Distance. Food delivery, ride-hailing and logistics apps rely on it.',
      code: 'SELECT name\nFROM products_catalog\nWHERE to_tsvector(\'english\', name || \' \' || description)\n      @@ websearch_to_tsquery(\'english\', \'wireless headphones\');\n\nCREATE EXTENSION IF NOT EXISTS pg_trgm;\nSELECT name, similarity(name, \'headphnes\') AS score\nFROM products_catalog\nWHERE name % \'headphnes\'\nORDER BY score DESC\nLIMIT 5;\n\n-- PostGIS: restaurants within 2 km of a point\nSELECT name FROM restaurants\nWHERE ST_DWithin(location, ST_MakePoint(78.4867, 17.3850)::geography, 2000);'
    },
    {
      h: '11. Set-returning functions',
      t: 'Some functions return many rows instead of one value. generate_series(1, 10) returns the numbers 1 to 10, and generate_series(\'2026-01-01\'::date, \'2026-12-01\', \'1 month\') returns the first day of every month. This is perfect for reports that must show every day or month, even those with no sales: generate the calendar, then LEFT JOIN the sales to it and use COALESCE(sum, 0).\n\nunnest(array) expands arrays, regexp_split_to_table splits text into rows, and jsonb_each and jsonb_array_elements expand JSON. WITH ORDINALITY adds a row number to the output of any set-returning function.\n\nYou can write your own set-returning functions with RETURNS TABLE or RETURNS SETOF, which you will learn in Module 10.',
      code: '-- every month of 2024 H1 with its revenue, including months with no orders\nSELECT to_char(m, \'YYYY-MM\') AS month,\n       COALESCE(SUM(o.total_amount), 0) AS revenue\nFROM generate_series(DATE \'2024-01-01\', DATE \'2024-06-01\', INTERVAL \'1 month\') AS m\nLEFT JOIN orders o ON date_trunc(\'month\', o.order_date::date) = m\nGROUP BY m\nORDER BY m;'
    }
  ],
  lab: {
    title: 'Hands-on Lab 06: analytics on the sample database',
    steps: [
      ['Open the Practice Lab (SQL tab). Show every order with the customer name and city.', 'SELECT o.order_id, c.name, c.city, o.total_amount\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nORDER BY o.order_id;', 'A basic inner join on the foreign key.'],
      ['Find customers who have never ordered (try both styles).', 'SELECT c.name FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;\n\nSELECT name FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);', 'Both give the same answer. In this sample every customer has ordered, so the result is empty.'],
      ['Rank employees by salary inside each department.', 'SELECT first_name, dept_id, salary,\n  DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS r\nFROM employees;', 'PARTITION BY restarts the ranking for each department.'],
      ['Keep only the top earner of each department.', 'WITH ranked AS (\n  SELECT first_name, dept_id, salary,\n         ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn\n  FROM employees\n)\nSELECT first_name, dept_id, salary FROM ranked WHERE rn = 1;', 'You cannot filter a window function in WHERE directly, so wrap it in a CTE.'],
      ['Build a running total of revenue by order date.', 'SELECT order_date, total_amount,\n  SUM(total_amount) OVER (ORDER BY order_date) AS running_total\nFROM orders;', 'ORDER BY inside OVER makes the sum cumulative.'],
      ['Walk the org chart with a recursive CTE.', 'WITH RECURSIVE org AS (\n  SELECT emp_id, first_name, 1 AS lvl FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.first_name, org.lvl + 1 FROM employees e JOIN org ON e.manager_id = org.emp_id\n)\nSELECT * FROM org ORDER BY lvl, first_name;', 'The anchor finds the top managers; the recursive part finds their reports.']
    ]
  },
  examples: [
    {
      title: 'Top earner in each department',
      code: 'WITH ranked AS (\n    SELECT first_name, dept_id, salary,\n           ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn\n    FROM employees\n)\nSELECT dept_id, first_name, salary\nFROM ranked\nWHERE rn = 1\nORDER BY dept_id;',
      out: ' dept_id | first_name | salary\n---------+------------+-------\n       1 | Aarav      |  98000\n       2 | Kabir      |  64000\n       3 | Rohan      |  61000\n       4 | Meera      |  72000\n(4 rows)',
      explanation: 'ROW_NUMBER numbers employees inside each department by salary; keeping rn = 1 gives the top earner. Change 1 to 2 for the top two.',
      run: true
    },
    {
      title: 'Products never ordered, with NOT EXISTS',
      code: 'SELECT p.name\nFROM products p\nWHERE NOT EXISTS (\n    SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id\n)\nORDER BY p.name;',
      out: ' name\n------\n(0 rows)',
      explanation: 'Every product in the sample has been ordered at least once, so the result is empty. Insert a new product in the Practice Lab and run it again to see it appear.',
      run: true
    },
    {
      title: 'Running total with a window function',
      code: 'SELECT order_id, order_date, total_amount,\n       SUM(total_amount) OVER (ORDER BY order_date) AS running_total\nFROM orders\nORDER BY order_date;',
      out: ' order_id | order_date | total_amount | running_total\n----------+------------+--------------+--------------\n     1001 | 2024-06-01 |         1548 |          1548\n     1002 | 2024-06-03 |          499 |          2047\n     1003 | 2024-06-10 |           39 |          2086\n     1004 | 2024-06-15 |          329 |          2415\n     1005 | 2024-07-02 |         1338 |          3753\n     1006 | 2024-07-04 |          249 |          4002\n(6 rows)',
      explanation: 'Each row keeps its own amount and also shows the total of all orders up to that date.',
      run: true
    }
  ],
  best: [
    'Qualify every column with a table alias in multi-table queries.',
    'Use NOT EXISTS instead of NOT IN when the subquery can return NULL.',
    'Name the steps of long queries with CTEs.',
    'Filter window-function results in an outer query or CTE, never in the same WHERE.',
    'Write frames explicitly (ROWS BETWEEN ...) for running totals and moving averages.',
    'Index JSONB containment and full text search with GIN indexes.'
  ],
  mistakes: [
    'Putting a filter on the right table of a LEFT JOIN in WHERE, which removes the unmatched rows.',
    'Using NOT IN with a subquery that contains NULL and getting no rows.',
    'Joining without a condition and creating a huge accidental cross join.',
    'Writing a recursive CTE that never stops because the data has a cycle.',
    'Using RANK when you need exactly one row per group (use ROW_NUMBER).',
    'Searching big text columns with LIKE \'%word%\' instead of full text search or pg_trgm.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. List each department with its highest-paid employee and their salary (two ways: window function and correlated subquery).\n2. For each order, show the number of items and the order total from order_items.\n3. Show each employee with the difference between their salary and their department average.\n4. Produce revenue per customer city with a grand total row using ROLLUP.\n5. Write a recursive CTE that prints the numbers 1 to 10.'
  },
  mini: {
    title: 'Mini project: an e-commerce analytics pack',
    objective: 'Answer real business questions with advanced SQL.',
    requirements: [
      'Top 3 products by revenue in each category (window functions).',
      'Each customer with their first and latest order dates and days between them.',
      'Month-by-month revenue with a running total and month-over-month change (LAG).',
      'A report of customers who bought electronics but never furniture (EXISTS / NOT EXISTS).'
    ],
    deliverable: 'analytics.sql with four commented queries and their sample output.'
  },
  takeaways: [
    'INNER, LEFT, RIGHT, FULL, CROSS and self joins combine tables; LATERAL runs a subquery per row.',
    'Use EXISTS and NOT EXISTS for "has / has not" questions; beware NOT IN with NULL.',
    'CTEs make queries readable; recursive CTEs walk hierarchies.',
    'Window functions rank, number, compare and accumulate rows without collapsing them.',
    'JSONB, arrays, ranges, full text search, pg_trgm and PostGIS solve special problems inside SQL.'
  ],
  quickRef: [
    'LEFT JOIN ... WHERE right.id IS NULL → rows with no match',
    'WHERE NOT EXISTS (SELECT 1 FROM t WHERE t.fk = outer.id)',
    'WITH RECURSIVE r AS (anchor UNION ALL step JOIN r ...) SELECT * FROM r',
    'ROW_NUMBER() / RANK() / DENSE_RANK() OVER (PARTITION BY a ORDER BY b DESC)',
    'SUM(x) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) · LAG(x)'
  ],
  refs: [
    ['Window functions tutorial', 'https://www.postgresql.org/docs/current/tutorial-window.html'],
    ['WITH queries (CTEs)', 'https://www.postgresql.org/docs/current/queries-with.html'],
    ['JSON functions and operators', 'https://www.postgresql.org/docs/current/functions-json.html'],
    ['Full text search', 'https://www.postgresql.org/docs/current/textsearch.html'],
    ['pg_trgm', 'https://www.postgresql.org/docs/current/pgtrgm.html']
  ],
  quiz: [
    ['Which join returns every customer, even those with no orders?', ['INNER JOIN orders', 'customers LEFT JOIN orders', 'CROSS JOIN orders', 'orders LEFT JOIN customers'], 1, 'A LEFT JOIN keeps every row of the left table.'],
    ['Why can x NOT IN (subquery) return no rows unexpectedly?', ['NOT IN is not valid SQL', 'If the subquery returns a NULL, the comparison is never true', 'It is always slow', 'It ignores duplicates'], 1, 'Comparing with NULL gives unknown, so NOT IN never becomes true. Use NOT EXISTS.'],
    ['Salaries 90, 90, 80 ranked with DENSE_RANK() give:', ['1, 2, 3', '1, 1, 3', '1, 1, 2', '1, 2, 2'], 2, 'DENSE_RANK gives ties the same rank without gaps.'],
    ['Which function reads the value from the previous row?', ['LEAD', 'LAG', 'FIRST_VALUE', 'NTILE'], 1, 'LAG looks back; LEAD looks forward.'],
    ['What are the two parts of a recursive CTE?', ['SELECT and WHERE', 'An anchor and a recursive part joined by UNION ALL', 'Two CTEs', 'A view and a table'], 1, 'The anchor gives the starting rows and the recursive part adds connected rows until none are new.']
  ],

  skills: ['Write complex joins', 'Use subqueries and CTEs', 'Use window functions for analytics', 'Query JSONB and search text'],
  prereq: ['Module 05: SELECT, GROUP BY and functions'],
  analogy: 'GROUP BY is like collecting all exam papers of a class and writing one class average on the board. A window function is like writing the class average at the top of every student\'s own paper: everyone keeps their paper, but now each one also shows information about the whole group.',
  why: 'Analytics, dashboards and APIs depend on these features. Interview questions such as "second highest salary", "top N per group", "running total" and "customers who never ordered" all use joins, subqueries, CTEs or window functions.',
  workflow: {
    title: 'Solving a top-N-per-group question',
    nodes: [
      ['question', 'Question', 'Top 2 earners per department', 'Business need', 'Clear goal', 'Decide what "top" means and how to break ties.'],
      ['partition', 'Partition', 'Group without collapsing', 'PARTITION BY dept_id', 'Separate windows', 'Each department gets its own window.'],
      ['rank', 'Rank', 'Number rows in each window', 'ROW_NUMBER() ORDER BY salary DESC', 'rn = 1, 2, 3...', 'Choose ROW_NUMBER, RANK or DENSE_RANK based on ties.'],
      ['wrap', 'Wrap', 'Put it in a CTE', 'WITH ranked AS (...)', 'A named result', 'Window results can be filtered only in an outer query.'],
      ['filter', 'Filter', 'Keep the top rows', 'WHERE rn <= 2', 'Two rows per department', 'The outer query keeps the wanted ranks.'],
      ['verify', 'Verify', 'Check the answer', 'Small known data', 'Correct result', 'Test with ties and with departments that have only one employee.']
    ],
    explanation: 'Partition, rank, wrap and filter is the standard recipe for every top-N-per-group problem.'
  },
  caseStudy: {
    title: 'A slow "latest order" dashboard',
    problem: 'A dashboard showing each customer\'s latest order took 9 seconds on a table of 12 million orders.',
    data: 'The query used a correlated subquery with MAX(order_date) and then joined back to orders to get the order details.',
    steps: ['The team read the plan with EXPLAIN ANALYZE (Module 08) and saw millions of repeated subquery runs.', 'They rewrote the query with LEFT JOIN LATERAL ... ORDER BY order_date DESC LIMIT 1.', 'They added an index on orders (customer_id, order_date DESC).', 'They tested the new query against the old one on a copy of production.'],
    result: 'The dashboard loaded in 60 milliseconds, and the query was shorter and easier to read.',
    limitations: 'The speed came mostly from the matching index; LATERAL without the index would still be slow.'
  },
  exercises: [
    { title: 'Ranking with ties', objective: 'Compare ranking functions.', problem: 'Scores 95, 90, 90, 85 are ranked with RANK(). What rank does 85 get?', answer: 4, hints: ['RANK skips numbers after ties.'], solution: ['95 → 1, 90 → 2, 90 → 2, 85 → 4.'], explanation: 'DENSE_RANK would give 85 the rank 3.' },
    { title: 'Pick the join', objective: 'Choose a join type.', problem: 'You must list all products, showing order quantities where they exist and NULL otherwise. Which join from products to order_items?', options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'No join'], answer: 1, hints: ['Every product must appear.'], solution: ['products LEFT JOIN order_items keeps products with no orders.'], explanation: 'An inner join would drop products that were never ordered.' },
    { title: 'Safe "not in" check', type: 'Short answer', objective: 'Remember the NULL-safe pattern.', problem: 'Which two-word construct should replace NOT IN when the subquery column can contain NULL?', accept: ['NOT EXISTS', 'not exists'], hints: ['It checks whether any row exists.'], solution: ['NOT EXISTS'], explanation: 'NOT EXISTS is correct even when NULLs are present.' },
    { title: 'Window or group?', objective: 'Know when rows are kept.', problem: 'You need each employee row plus their department\'s average salary on the same row. What do you use?', options: ['GROUP BY dept_id', 'A window function AVG(salary) OVER (PARTITION BY dept_id)', 'HAVING', 'DISTINCT'], answer: 1, hints: ['You must keep every employee row.'], solution: ['A window function keeps rows and adds the group value.'], explanation: 'GROUP BY would collapse employees into one row per department.' }
  ],
  checks: [
    ['What does LATERAL allow a subquery in FROM to do?', ['Run in parallel', 'Refer to columns of tables listed before it', 'Skip indexes', 'Return JSON'], 1, 'LATERAL subqueries can use earlier tables\' columns, like a for-each loop.'],
    ['Which operator tests whether one JSONB document contains another?', ['->>', '@>', '?', '||'], 1, '@> is containment and can use a GIN index.'],
    ['Which function generates a list of dates for a calendar report?', ['unnest', 'generate_series', 'jsonb_each', 'string_agg'], 1, 'generate_series(start, stop, step) returns one row per value.']
  ],
  cheat: ['JOIN · LEFT JOIN · FULL JOIN · CROSS JOIN · LATERAL', 'EXISTS / NOT EXISTS · ANY · ALL', 'WITH · WITH RECURSIVE (anchor UNION ALL step)', 'ROW_NUMBER RANK DENSE_RANK LAG LEAD OVER(PARTITION BY ORDER BY)', '->> @> ? · @@ to_tsvector · similarity() %'],
  next: 'Module 07 makes your data trustworthy with constraints: NOT NULL, UNIQUE, primary and foreign keys, CHECK, defaults, generated columns, exclusion constraints and domains, and how to add them safely to large tables.'
};
