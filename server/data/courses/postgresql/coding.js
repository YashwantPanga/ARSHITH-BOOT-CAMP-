// SQL practice exercises for the PostgreSQL course: two per module. They run in the browser Practice Lab
// on the sample database (sql.js), and Check answer compares the rows returned with `rows`. Generated and
// verified by running every solution; the queries use SQL that works in both PostgreSQL and the lab.

export const CODING = {
  1: [
    {
      title: "All departments",
      objective: "Read a whole table with SELECT.",
      problem: "Return the name and location of every department, sorted by department name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT \nFROM departments\nORDER BY ;",
      solution: "SELECT dept_name, location\nFROM departments\nORDER BY dept_name;",
      ordered: true,
      hints: [
        "SELECT dept_name, location FROM departments",
        "ORDER BY dept_name"
      ],
      explanation: "Choosing columns and sorting are the first things you do with any table.",
      rows: [
        [
          "Engineering",
          "Hyderabad"
        ],
        [
          "Finance",
          "Chennai"
        ],
        [
          "Marketing",
          "Bengaluru"
        ],
        [
          "Sales",
          "Mumbai"
        ]
      ]
    },
    {
      title: "Count the customers",
      objective: "Use an aggregate function.",
      problem: "Return one number: how many customers are in the customers table. Name the column total_customers.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT  AS total_customers\nFROM customers;",
      solution: "SELECT COUNT(*) AS total_customers\nFROM customers;",
      ordered: true,
      hints: [
        "COUNT(*) counts rows."
      ],
      explanation: "Aggregates turn many rows into one summary value.",
      rows: [
        [
          5
        ]
      ]
    }
  ],
  2: [
    {
      title: "Hyderabad customers",
      objective: "Filter with WHERE and text values.",
      problem: "Return the name of every customer who lives in Hyderabad, sorted by name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT name\nFROM customers\nWHERE ;",
      solution: "SELECT name\nFROM customers\nWHERE city = 'Hyderabad'\nORDER BY name;",
      ordered: true,
      hints: [
        "Text values go in single quotes.",
        "WHERE city = 'Hyderabad'"
      ],
      explanation: "Remember: single quotes for values, double quotes only for unusual identifiers.",
      rows: [
        [
          "Arjun Rao"
        ],
        [
          "Zoya Ali"
        ]
      ]
    },
    {
      title: "Recent hires",
      objective: "Compare dates stored as ISO text.",
      problem: "Return the first name and hire date of employees hired on or after 2023-01-01, oldest hire first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT first_name, hire_date\nFROM employees\nWHERE \nORDER BY hire_date;",
      solution: "SELECT first_name, hire_date\nFROM employees\nWHERE hire_date >= '2023-01-01'\nORDER BY hire_date;",
      ordered: true,
      hints: [
        "ISO dates (YYYY-MM-DD) compare correctly as text."
      ],
      explanation: "In real PostgreSQL the column would be DATE and the comparison works the same way.",
      rows: [
        [
          "Ananya",
          "2023-01-09"
        ],
        [
          "Vihaan",
          "2024-02-12"
        ],
        [
          "Isha",
          "2024-07-01"
        ]
      ]
    }
  ],
  3: [
    {
      title: "Top-level managers",
      objective: "Test for NULL correctly.",
      problem: "Return the first name of every employee who has no manager (manager_id is NULL), sorted by first name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT first_name\nFROM employees\nWHERE manager_id ;",
      solution: "SELECT first_name\nFROM employees\nWHERE manager_id IS NULL\nORDER BY first_name;",
      ordered: true,
      hints: [
        "= NULL never matches. Use IS NULL."
      ],
      explanation: "NULL means unknown, so it needs IS NULL / IS NOT NULL.",
      rows: [
        [
          "Aarav"
        ],
        [
          "Kabir"
        ],
        [
          "Meera"
        ],
        [
          "Rohan"
        ]
      ]
    },
    {
      title: "A default for missing values",
      objective: "Use COALESCE.",
      problem: "Return each employee's first name and manager_id, but show 0 when manager_id is NULL. Name the second column manager. Sort by emp_id.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT first_name, COALESCE(, ) AS manager\nFROM employees\nORDER BY emp_id;",
      solution: "SELECT first_name, COALESCE(manager_id, 0) AS manager\nFROM employees\nORDER BY emp_id;",
      ordered: true,
      hints: [
        "COALESCE(value, fallback) returns the first non-null value."
      ],
      explanation: "COALESCE is the standard way to display a default for missing data.",
      rows: [
        [
          "Aarav",
          0
        ],
        [
          "Diya",
          101
        ],
        [
          "Kabir",
          0
        ],
        [
          "Ananya",
          103
        ],
        [
          "Rohan",
          0
        ],
        [
          "Meera",
          0
        ],
        [
          "Vihaan",
          101
        ],
        [
          "Isha",
          105
        ]
      ]
    }
  ],
  4: [
    {
      title: "Employees with their department",
      objective: "Join two normalized tables.",
      problem: "Return each employee's first name with their department name, sorted by first name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT e.first_name, d.dept_name\nFROM employees e\nJOIN departments d ON \nORDER BY e.first_name;",
      solution: "SELECT e.first_name, d.dept_name\nFROM employees e\nJOIN departments d ON d.dept_id = e.dept_id\nORDER BY e.first_name;",
      ordered: true,
      hints: [
        "Join on the foreign key: d.dept_id = e.dept_id"
      ],
      explanation: "The department name is stored once; a join brings it back for each employee.",
      rows: [
        [
          "Aarav",
          "Engineering"
        ],
        [
          "Ananya",
          "Sales"
        ],
        [
          "Diya",
          "Engineering"
        ],
        [
          "Isha",
          "Marketing"
        ],
        [
          "Kabir",
          "Sales"
        ],
        [
          "Meera",
          "Finance"
        ],
        [
          "Rohan",
          "Marketing"
        ],
        [
          "Vihaan",
          "Engineering"
        ]
      ]
    },
    {
      title: "Employees and their managers",
      objective: "Write a self join.",
      problem: "Return each employee who has a manager, with the manager's first name. Columns: employee, manager. Sort by employee.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT e.first_name AS employee, m.first_name AS manager\nFROM employees e\nJOIN employees m ON \nORDER BY employee;",
      solution: "SELECT e.first_name AS employee, m.first_name AS manager\nFROM employees e\nJOIN employees m ON m.emp_id = e.manager_id\nORDER BY employee;",
      ordered: true,
      hints: [
        "Use two aliases of the same table.",
        "m.emp_id = e.manager_id"
      ],
      explanation: "Self-referencing relationships model org charts.",
      rows: [
        [
          "Ananya",
          "Kabir"
        ],
        [
          "Diya",
          "Aarav"
        ],
        [
          "Isha",
          "Rohan"
        ],
        [
          "Vihaan",
          "Aarav"
        ]
      ]
    }
  ],
  5: [
    {
      title: "Orders per status",
      objective: "Group and count.",
      problem: "Return each order status with the number of orders in that status, most orders first, then by status name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY \nORDER BY orders DESC, status;",
      solution: "SELECT status, COUNT(*) AS orders\nFROM orders\nGROUP BY status\nORDER BY orders DESC, status;",
      ordered: true,
      hints: [
        "GROUP BY status",
        "Add a tie-breaker in ORDER BY."
      ],
      explanation: "Every non-aggregated column in SELECT must be in GROUP BY.",
      rows: [
        [
          "DELIVERED",
          3
        ],
        [
          "CANCELLED",
          1
        ],
        [
          "PENDING",
          1
        ],
        [
          "SHIPPED",
          1
        ]
      ]
    },
    {
      title: "Departments with a big payroll",
      objective: "Filter groups with HAVING.",
      problem: "Return each department id with its total salary, only for departments whose total salary is above 120000. Sort by total salary, highest first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT dept_id, SUM(salary) AS total_salary\nFROM employees\nGROUP BY dept_id\nHAVING \nORDER BY total_salary DESC;",
      solution: "SELECT dept_id, SUM(salary) AS total_salary\nFROM employees\nGROUP BY dept_id\nHAVING SUM(salary) > 120000\nORDER BY total_salary DESC;",
      ordered: true,
      hints: [
        "Conditions on aggregates go in HAVING."
      ],
      explanation: "WHERE filters rows before grouping; HAVING filters groups after.",
      rows: [
        [
          1,
          264000
        ],
        [
          2,
          122000
        ]
      ]
    }
  ],
  6: [
    {
      title: "Top earner per department",
      objective: "Rank with a window function.",
      problem: "Return dept_id, first_name and salary of the highest-paid employee in each department, sorted by dept_id.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nWITH ranked AS (\n    SELECT dept_id, first_name, salary,\n           ROW_NUMBER() OVER (PARTITION BY  ORDER BY ) AS rn\n    FROM employees\n)\nSELECT dept_id, first_name, salary\nFROM ranked\nWHERE rn = 1\nORDER BY dept_id;",
      solution: "WITH ranked AS (\n    SELECT dept_id, first_name, salary,\n           ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rn\n    FROM employees\n)\nSELECT dept_id, first_name, salary\nFROM ranked\nWHERE rn = 1\nORDER BY dept_id;",
      ordered: true,
      hints: [
        "PARTITION BY dept_id",
        "ORDER BY salary DESC"
      ],
      explanation: "Partition, rank and filter is the recipe for every top-N-per-group question.",
      rows: [
        [
          1,
          "Aarav",
          98000
        ],
        [
          2,
          "Kabir",
          64000
        ],
        [
          3,
          "Rohan",
          61000
        ],
        [
          4,
          "Meera",
          72000
        ]
      ]
    },
    {
      title: "Running revenue",
      objective: "Build a running total.",
      problem: "Return order_id, order_date and a running total of total_amount ordered by order_date (column running_total). Sort by order_date.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT order_id, order_date,\n       SUM(total_amount) OVER (ORDER BY ) AS running_total\nFROM orders\nORDER BY order_date;",
      solution: "SELECT order_id, order_date,\n       SUM(total_amount) OVER (ORDER BY order_date) AS running_total\nFROM orders\nORDER BY order_date;",
      ordered: true,
      hints: [
        "ORDER BY inside OVER makes the sum cumulative."
      ],
      explanation: "Window functions keep every row and add group information to it.",
      rows: [
        [
          1001,
          "2024-06-01",
          1548
        ],
        [
          1002,
          "2024-06-03",
          2047
        ],
        [
          1003,
          "2024-06-10",
          2086
        ],
        [
          1004,
          "2024-06-15",
          2415
        ],
        [
          1005,
          "2024-07-02",
          3753
        ],
        [
          1006,
          "2024-07-04",
          4002
        ]
      ]
    }
  ],
  7: [
    {
      title: "Find rule breakers first",
      objective: "Check data before adding a constraint.",
      problem: "Before adding CHECK (price > 0) to products, list any product with a price of zero or less, or a missing price. (Expect no rows.)",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT product_id, name, price\nFROM products\nWHERE ;",
      solution: "SELECT product_id, name, price\nFROM products\nWHERE price <= 0 OR price IS NULL;",
      ordered: true,
      hints: [
        "Combine price <= 0 with price IS NULL using OR."
      ],
      explanation: "Finding violators first tells you whether the constraint can be added and validated safely.",
      rows: []
    },
    {
      title: "Duplicate check",
      objective: "Find duplicates before adding UNIQUE.",
      problem: "Return any email that appears more than once in employees, with its count (expect no rows).",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT email, COUNT(*) AS copies\nFROM employees\nGROUP BY email\nHAVING ;",
      solution: "SELECT email, COUNT(*) AS copies\nFROM employees\nGROUP BY email\nHAVING COUNT(*) > 1;",
      ordered: true,
      hints: [
        "GROUP BY the column and keep groups with COUNT(*) > 1."
      ],
      explanation: "A UNIQUE constraint can only be added when no duplicates exist.",
      rows: []
    }
  ],
  8: [
    {
      title: "Index-friendly date range",
      objective: "Write a sargable condition.",
      problem: "Return order_id and order_date of orders placed in June 2024, using a range on order_date (not a function on the column). Sort by order_date.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT order_id, order_date\nFROM orders\nWHERE order_date >= '2024-06-01' AND order_date < \nORDER BY order_date;",
      solution: "SELECT order_id, order_date\nFROM orders\nWHERE order_date >= '2024-06-01' AND order_date < '2024-07-01'\nORDER BY order_date;",
      ordered: true,
      hints: [
        "Use a half-open range: >= start AND < next month."
      ],
      explanation: "A range on the raw column can use an index on order_date; wrapping the column in a function cannot.",
      rows: [
        [
          1001,
          "2024-06-01"
        ],
        [
          1002,
          "2024-06-03"
        ],
        [
          1003,
          "2024-06-10"
        ],
        [
          1004,
          "2024-06-15"
        ]
      ]
    },
    {
      title: "Only the columns you need",
      objective: "Prefer narrow queries.",
      problem: "Return only the name and price of products in the Electronics category, most expensive first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT \nFROM products\nWHERE category = 'Electronics'\nORDER BY price DESC;",
      solution: "SELECT name, price\nFROM products\nWHERE category = 'Electronics'\nORDER BY price DESC;",
      ordered: true,
      hints: [
        "Avoid SELECT *."
      ],
      explanation: "Narrow queries move less data and make index-only scans possible.",
      rows: [
        [
          "Laptop Pro 14",
          1299
        ],
        [
          "Noise-Cancel Headphones",
          249
        ]
      ]
    }
  ],
  9: [
    {
      title: "Spend per customer with a CTE",
      objective: "Structure a query with WITH.",
      problem: "Using a CTE named delivered (orders with status DELIVERED), return each customer's name and total spend (column spent), highest first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nWITH delivered AS (\n    SELECT customer_id, total_amount FROM orders WHERE \n)\nSELECT c.name, SUM(d.total_amount) AS spent\nFROM delivered d\nJOIN customers c ON c.customer_id = d.customer_id\nGROUP BY c.name\nORDER BY spent DESC;",
      solution: "WITH delivered AS (\n    SELECT customer_id, total_amount FROM orders WHERE status = 'DELIVERED'\n)\nSELECT c.name, SUM(d.total_amount) AS spent\nFROM delivered d\nJOIN customers c ON c.customer_id = d.customer_id\nGROUP BY c.name\nORDER BY spent DESC;",
      ordered: true,
      hints: [
        "WHERE status = 'DELIVERED'"
      ],
      explanation: "Each CTE step has a name, which makes long queries easy to read and test.",
      rows: [
        [
          "Arjun Rao",
          1587
        ],
        [
          "Zoya Ali",
          249
        ]
      ]
    },
    {
      title: "Reporting levels",
      objective: "Walk a hierarchy with a recursive CTE.",
      problem: "Return every employee's first name and level in the org chart (top managers are level 1), sorted by level then first name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nWITH RECURSIVE org AS (\n    SELECT emp_id, first_name, 1 AS level FROM employees WHERE manager_id IS NULL\n    UNION ALL\n    SELECT e.emp_id, e.first_name, org.level + 1\n    FROM employees e JOIN org ON \n)\nSELECT first_name, level FROM org ORDER BY level, first_name;",
      solution: "WITH RECURSIVE org AS (\n    SELECT emp_id, first_name, 1 AS level FROM employees WHERE manager_id IS NULL\n    UNION ALL\n    SELECT e.emp_id, e.first_name, org.level + 1\n    FROM employees e JOIN org ON e.manager_id = org.emp_id\n)\nSELECT first_name, level FROM org ORDER BY level, first_name;",
      ordered: true,
      hints: [
        "Join employees whose manager_id is an emp_id already found."
      ],
      explanation: "The anchor finds the top; the recursive part repeats until no new rows appear.",
      rows: [
        [
          "Aarav",
          1
        ],
        [
          "Kabir",
          1
        ],
        [
          "Meera",
          1
        ],
        [
          "Rohan",
          1
        ],
        [
          "Ananya",
          2
        ],
        [
          "Diya",
          2
        ],
        [
          "Isha",
          2
        ],
        [
          "Vihaan",
          2
        ]
      ]
    }
  ],
  10: [
    {
      title: "Price with GST",
      objective: "Compute values as a function would.",
      problem: "Return each product name with its price including 18% GST, rounded to 2 decimals (column price_with_gst). Sort by name.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT name, ROUND(, 2) AS price_with_gst\nFROM products\nORDER BY name;",
      solution: "SELECT name, ROUND(price * 1.18, 2) AS price_with_gst\nFROM products\nORDER BY name;",
      ordered: true,
      hints: [
        "price * 1.18"
      ],
      explanation: "In PostgreSQL you would wrap this in an IMMUTABLE SQL function and reuse it everywhere.",
      rows: [
        [
          "Ergo Chair",
          388.22
        ],
        [
          "Laptop Pro 14",
          1532.82
        ],
        [
          "Noise-Cancel Headphones",
          293.82
        ],
        [
          "Python Crash Course",
          46.02
        ],
        [
          "Standing Desk",
          588.82
        ]
      ]
    },
    {
      title: "Salary bands with CASE",
      objective: "Use conditional logic.",
      problem: "Return first_name and a band: Senior if salary >= 90000, Mid if salary >= 65000, otherwise Junior. Sort by salary, highest first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT first_name,\n       CASE WHEN  THEN 'Senior'\n            WHEN  THEN 'Mid'\n            ELSE 'Junior' END AS band\nFROM employees\nORDER BY salary DESC;",
      solution: "SELECT first_name,\n       CASE WHEN salary >= 90000 THEN 'Senior'\n            WHEN salary >= 65000 THEN 'Mid'\n            ELSE 'Junior' END AS band\nFROM employees\nORDER BY salary DESC;",
      ordered: true,
      hints: [
        "The first true WHEN wins, so check the highest band first."
      ],
      explanation: "The same IF/ELSIF logic is written in PL/pgSQL functions.",
      rows: [
        [
          "Aarav",
          "Senior"
        ],
        [
          "Diya",
          "Mid"
        ],
        [
          "Vihaan",
          "Mid"
        ],
        [
          "Meera",
          "Mid"
        ],
        [
          "Kabir",
          "Junior"
        ],
        [
          "Rohan",
          "Junior"
        ],
        [
          "Ananya",
          "Junior"
        ],
        [
          "Isha",
          "Junior"
        ]
      ]
    }
  ],
  11: [
    {
      title: "Safe stock-style update",
      objective: "Change and check in one statement.",
      problem: "Reduce the price of product 5 by 10 only if its price is above 10, and return its name and new price. (Use RETURNING; reset the lab afterwards.)",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nUPDATE products\nSET price = price - 10\nWHERE product_id = 5 AND \nRETURNING name, price;",
      solution: "UPDATE products\nSET price = price - 10\nWHERE product_id = 5 AND price > 10\nRETURNING name, price;",
      ordered: true,
      hints: [
        "Put the condition in the WHERE clause of the same UPDATE."
      ],
      explanation: "Checking and changing in one statement prevents lost updates under concurrency.",
      rows: [
        [
          "Python Crash Course",
          29
        ]
      ]
    },
    {
      title: "Pending work queue",
      objective: "Pick the next job.",
      problem: "Treat orders with status PENDING or SHIPPED as open work. Return the order_id and status of the oldest open order (one row).",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT order_id, status\nFROM orders\nWHERE status IN ('PENDING', 'SHIPPED')\nORDER BY \nLIMIT 1;",
      solution: "SELECT order_id, status\nFROM orders\nWHERE status IN ('PENDING', 'SHIPPED')\nORDER BY order_date\nLIMIT 1;",
      ordered: true,
      hints: [
        "Oldest first: ORDER BY order_date."
      ],
      explanation: "In PostgreSQL a worker adds FOR UPDATE SKIP LOCKED so parallel workers never take the same job.",
      rows: [
        [
          1002,
          "SHIPPED"
        ]
      ]
    }
  ],
  12: [
    {
      title: "Table sizes by row count",
      objective: "Monitor data volume.",
      problem: "Return one row with the number of rows in employees, customers and orders (columns employees, customers, orders).",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT (SELECT COUNT(*) FROM employees) AS employees,\n       ( ) AS customers,\n       ( ) AS orders;",
      solution: "SELECT (SELECT COUNT(*) FROM employees) AS employees,\n       (SELECT COUNT(*) FROM customers) AS customers,\n       (SELECT COUNT(*) FROM orders) AS orders;",
      ordered: true,
      hints: [
        "Use one scalar subquery per table."
      ],
      explanation: "Administrators track table growth; in PostgreSQL pg_stat_user_tables gives these numbers without counting.",
      rows: [
        [
          8,
          5,
          6
        ]
      ]
    },
    {
      title: "Monthly order counts",
      objective: "Group by a time bucket (like partitions).",
      problem: "Return each month (YYYY-MM, column month) with its number of orders, sorted by month.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT substr(order_date, 1, 7) AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY \nORDER BY month;",
      solution: "SELECT substr(order_date, 1, 7) AS month, COUNT(*) AS orders\nFROM orders\nGROUP BY month\nORDER BY month;",
      ordered: true,
      hints: [
        "substr(order_date, 1, 7) gives YYYY-MM."
      ],
      explanation: "In PostgreSQL you would use date_trunc('month', order_date); monthly buckets are also how tables are partitioned.",
      rows: [
        [
          "2024-06",
          4
        ],
        [
          "2024-07",
          2
        ]
      ]
    }
  ],
  13: [
    {
      title: "A safe column list",
      objective: "Expose only non-sensitive columns.",
      problem: "Return emp_id, first_name and dept_id for all employees (no salary or email), sorted by emp_id.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT \nFROM employees\nORDER BY emp_id;",
      solution: "SELECT emp_id, first_name, dept_id\nFROM employees\nORDER BY emp_id;",
      ordered: true,
      hints: [
        "List only the three allowed columns."
      ],
      explanation: "This is the query behind a view or a column GRANT that hides salaries.",
      rows: [
        [
          101,
          "Aarav",
          1
        ],
        [
          102,
          "Diya",
          1
        ],
        [
          103,
          "Kabir",
          2
        ],
        [
          104,
          "Ananya",
          2
        ],
        [
          105,
          "Rohan",
          3
        ],
        [
          106,
          "Meera",
          4
        ],
        [
          107,
          "Vihaan",
          1
        ],
        [
          108,
          "Isha",
          3
        ]
      ]
    },
    {
      title: "Tenant-style filter",
      objective: "Filter rows for one group, as RLS would.",
      problem: "Return order_id and total_amount of orders for customer 1 only, sorted by order_id.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT order_id, total_amount\nFROM orders\nWHERE \nORDER BY order_id;",
      solution: "SELECT order_id, total_amount\nFROM orders\nWHERE customer_id = 1\nORDER BY order_id;",
      ordered: true,
      hints: [
        "WHERE customer_id = 1"
      ],
      explanation: "A row-level security policy adds exactly this kind of condition to every query automatically.",
      rows: [
        [
          1001,
          1548
        ],
        [
          1003,
          39
        ]
      ]
    }
  ],
  14: [
    {
      title: "A backup sanity check",
      objective: "Verify data after a restore.",
      problem: "After a restore you compare key numbers. Return the number of orders and the sum of total_amount (columns orders, revenue).",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT COUNT(*) AS orders,  AS revenue\nFROM orders;",
      solution: "SELECT COUNT(*) AS orders, SUM(total_amount) AS revenue\nFROM orders;",
      ordered: true,
      hints: [
        "SUM(total_amount)"
      ],
      explanation: "Comparing counts and totals between the original and the restored database is a simple, effective restore test.",
      rows: [
        [
          6,
          4002
        ]
      ]
    },
    {
      title: "Rows changed after a time",
      objective: "Find data newer than a recovery point.",
      problem: "Return order_id and order_date of orders placed after 2024-06-30, as you would to see what a recovery to that date would lose. Sort by order_date.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT order_id, order_date\nFROM orders\nWHERE \nORDER BY order_date;",
      solution: "SELECT order_id, order_date\nFROM orders\nWHERE order_date > '2024-06-30'\nORDER BY order_date;",
      ordered: true,
      hints: [
        "order_date > '2024-06-30'"
      ],
      explanation: "Knowing what changed after a recovery point helps you decide between restoring and repairing.",
      rows: [
        [
          1005,
          "2024-07-02"
        ],
        [
          1006,
          "2024-07-04"
        ]
      ]
    }
  ],
  15: [
    {
      title: "Second-highest salary",
      objective: "Solve a classic interview question.",
      problem: "Return the second-highest distinct salary in employees (one row, one column named salary).",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT salary\nFROM (\n    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r\n    FROM employees\n) ranked\nWHERE \nLIMIT 1;",
      solution: "SELECT salary\nFROM (\n    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r\n    FROM employees\n) ranked\nWHERE r = 2\nLIMIT 1;",
      ordered: true,
      hints: [
        "DENSE_RANK handles ties.",
        "Keep r = 2."
      ],
      explanation: "Interviewers like DENSE_RANK because it stays correct when salaries tie.",
      rows: [
        [
          87000
        ]
      ]
    },
    {
      title: "Revenue per product",
      objective: "Join and aggregate like a real report.",
      problem: "Return each product name with its revenue from order_items (quantity × unit_price), highest revenue first.",
      starter: "-- tables: departments, employees, customers, products, orders, order_items\nSELECT p.name, SUM() AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.name\nORDER BY revenue DESC;",
      solution: "SELECT p.name, SUM(oi.quantity * oi.unit_price) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.name\nORDER BY revenue DESC;",
      ordered: true,
      hints: [
        "SUM(oi.quantity * oi.unit_price)"
      ],
      explanation: "This is the core query of every e-commerce dashboard.",
      rows: [
        [
          "Laptop Pro 14",
          2598
        ],
        [
          "Standing Desk",
          499
        ],
        [
          "Noise-Cancel Headphones",
          498
        ],
        [
          "Ergo Chair",
          329
        ],
        [
          "Python Crash Course",
          78
        ]
      ]
    }
  ]
};
