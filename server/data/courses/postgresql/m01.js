export default {
  n: 1,
  title: 'Introduction to Databases and PostgreSQL',
  description: 'Data, information and knowledge, what a database and a DBMS are, relational databases and tables, a short history of databases, the main types of databases, what PostgreSQL is and why companies choose it, its architecture, ecosystem, use cases, and your first SQL commands.',
  intro: 'Every app you use keeps data somewhere. When you book a train ticket, pay with UPI, order food or check your marks on a college portal, the app reads and writes data in a database. A database is an organised store of data that many people and programs can use at the same time, safely and quickly.\n\nPostgreSQL (often called Postgres) is one of the most trusted databases in the world. It is free and open source, it follows the SQL standard closely, and it is used by startups and by large companies for banking, e-commerce, analytics, maps and much more. Learning PostgreSQL teaches you SQL, database design and the ideas behind every serious data system.\n\nIn this module you will learn what data and databases are, why we use a database instead of plain files, how a relational database stores data in tables, how PostgreSQL works inside, and how to run your very first SQL commands. No earlier experience with databases is needed.',
  objectives: [
    'Explain the difference between data, information and knowledge with examples.',
    'Describe what a database and a DBMS do, and why databases beat plain files.',
    'Use the vocabulary of relational databases: table, row, column, key and schema.',
    'Compare the main types of databases and say when each one fits.',
    'Explain what PostgreSQL is, its key features and its client-server architecture.',
    'Write and read your first SQL statements: CREATE TABLE, INSERT and SELECT.'
  ],
  terms: [
    ['Data', 'Raw facts such as 87, "Asha" or 2026-03-14, with no meaning on their own.'],
    ['Information', 'Data placed in context so that it means something, such as "Asha scored 87 in DBMS".'],
    ['Database', 'An organised collection of related data stored so that it can be searched and updated easily.'],
    ['DBMS', 'Database Management System: the software that stores, protects and retrieves the data, for example PostgreSQL.'],
    ['RDBMS', 'A relational DBMS that stores data in tables linked by keys.'],
    ['Table', 'A set of rows with the same columns, such as a students table.'],
    ['Row (record)', 'One entry in a table, such as one student.'],
    ['Column (field)', 'One property that every row has, such as name or marks.'],
    ['Primary key', 'A column (or columns) whose value uniquely identifies each row.'],
    ['SQL', 'Structured Query Language: the standard language for working with relational databases.'],
    ['Query', 'A request to the database, usually to read data with SELECT.'],
    ['Open source', 'Software whose source code is public and free to use, study and change.']
  ],
  diagramTitle: 'From your app to the data on disk',
  ascii: '   You / your app              PostgreSQL server                 Disk\n  +----------------+         +---------------------------+      +-----------+\n  | psql, pgAdmin, |  SQL    |  postmaster (listener)    |      | data      |\n  | Java, Python,  | ------> |   -> one backend process  | ---> | files     |\n  | Node.js app    | <------ |      per connection       | <--- | (tables,  |\n  +----------------+  rows   |  shared buffers (cache)   |      |  indexes) |\n                             |  WAL writer, checkpointer |      | WAL files |\n                             +---------------------------+      +-----------+\n\n  Data      ->  Information           ->  Knowledge\n  87, Asha      "Asha scored 87"          "Asha is ready for the final"',
  diagramExplain: 'A client program sends SQL to the PostgreSQL server over a connection. The server gives every connection its own backend process, reads pages from disk into a shared memory cache, and writes every change to the write-ahead log (WAL) first so that nothing is lost after a crash. The rows come back to the client as the answer.',
  sections: [
    {
      h: '1. Data, information and knowledge',
      t: 'Data is a raw fact: a number, a word, a date or a picture. On its own, 87 means nothing. When we add context, data becomes information: "Asha scored 87 out of 100 in the DBMS exam" is information. When we combine many pieces of information and draw conclusions, we get knowledge: "Students who practise SQL every day score about 15 marks more" is knowledge that a college can act on.\n\nDatabases store data in a way that makes it easy to turn into information and knowledge. A college stores every mark of every student, and a simple query can then answer questions such as "Who topped DBMS this semester?" or "Which subject has the lowest average?".\n\nData comes in different shapes. Structured data fits neatly into rows and columns, such as marks or bank transactions. Semi-structured data has some structure but not a fixed one, such as JSON from a mobile app. Unstructured data has no fixed shape, such as photos, videos and long documents. PostgreSQL is excellent at structured data and also handles semi-structured JSON very well.',
      table: [
        ['Level', 'Example', 'Who uses it'],
        ['Data', '87, "Asha", "DBMS"', 'Stored in the database'],
        ['Information', 'Asha scored 87 in DBMS', 'Shown on the marks portal'],
        ['Knowledge', 'Daily SQL practice raises scores', 'Used by the college to plan classes']
      ]
    },
    {
      h: '2. What is a database, and why not just use files?',
      t: 'Think of a library. Books are arranged on shelves, every book has a catalogue card, and a librarian helps you find, borrow and return books. A database is the shelves and catalogue for data, and the DBMS is the librarian. You ask for what you want, and the DBMS finds it, checks that you are allowed to see it, and keeps everything in order.\n\nYou could store data in Excel sheets or text files, and many small projects start that way. Problems appear as soon as several people or programs use the data. Two clerks editing the same file can overwrite each other. The same student may be typed twice with different spellings. A power cut in the middle of saving can leave a half-written file. Searching a file with a million lines is slow, and anyone who can open the file can read everything in it.\n\nA DBMS solves these problems. It lets many users work at the same time without overwriting each other, it enforces rules such as "every roll number must be unique", it makes searches fast with indexes, it controls who can see what, and it recovers to a correct state after a crash. These guarantees are the reason banks, hospitals and online stores all run on databases.',
      table: [
        ['Need', 'Plain files', 'Database (DBMS)'],
        ['Many users at once', 'Changes overwrite each other', 'Safe concurrent access'],
        ['Avoid duplicates and bad data', 'Manual checks', 'Constraints enforced automatically'],
        ['Fast search', 'Read the whole file', 'Indexes find rows quickly'],
        ['Security', 'All or nothing', 'Permissions per user, table or row'],
        ['Crash safety', 'Half-written files', 'Transactions and recovery']
      ]
    },
    {
      h: '3. Relational databases: tables, rows, columns and keys',
      t: 'A relational database stores data in tables. Each table describes one kind of thing, such as students, courses or orders. Each row is one item, and each column is one property. Every row in a table has the same columns, which makes the data predictable and easy to query.\n\nTables are linked with keys. A primary key is a column whose value is unique for every row, such as student_id. A foreign key is a column in one table that points to the primary key of another table. For example, an enrollments table can have student_id and course_id columns that point to the students and courses tables. This way each fact is stored once, and the database can join tables together when you ask a question.\n\nThe idea comes from the relational model, published by the computer scientist Edgar F. Codd at IBM in 1970. It became the foundation of almost every business database. You talk to a relational database with SQL, a language that describes what data you want, not how to find it. The database works out the fastest way to get the answer.',
      code: '-- One table: students\n-- student_id | name         | city       | marks\n-- -----------+--------------+------------+------\n--          1 | Asha Rao     | Hyderabad  |    87\n--          2 | Kiran Reddy  | Pune       |    74\n--          3 | Meera Nair   | Kochi      |    91\n\nSELECT name, marks\nFROM students\nWHERE marks >= 80;',
      out: '    name    | marks\n------------+------\n Asha Rao   |    87\n Meera Nair |    91\n(2 rows)'
    },
    {
      h: '4. A short history and the main types of databases',
      t: 'In the 1960s, data was kept in hierarchical and network databases, where programs had to follow fixed paths from record to record. In 1970 Codd proposed the relational model, and in the late 1970s and 1980s the first relational products and the SQL language appeared. From the 1990s relational databases ran almost every business. In the 2000s, large web companies created NoSQL databases for special needs such as huge scale or flexible documents. Today most teams use a relational database such as PostgreSQL as their main store, and add special databases only when they really need them.\n\nKnowing the main types helps you choose well. Relational databases (PostgreSQL, MySQL, Oracle, SQL Server) store tables and are the best default. Document databases (MongoDB) store JSON-like documents. Key-value stores (Redis) give very fast lookups by key, often used as a cache. Wide-column stores (Cassandra) spread huge write-heavy data across many machines. Graph databases (Neo4j) store connections such as friends of friends. Time-series databases store measurements over time, and vector databases store AI embeddings for similarity search.\n\nPostgreSQL is special because it covers many of these needs in one system: JSONB for documents, extensions such as PostGIS for maps, TimescaleDB for time-series and pgvector for AI search.',
      table: [
        ['Type', 'Stores', 'Example products', 'Typical use'],
        ['Relational', 'Tables with keys', 'PostgreSQL, MySQL, Oracle', 'Banking, orders, HR, most apps'],
        ['Document', 'JSON-like documents', 'MongoDB', 'Flexible product catalogues'],
        ['Key-value', 'Key → value', 'Redis', 'Caches, sessions'],
        ['Wide-column', 'Rows spread over many nodes', 'Cassandra', 'Huge write-heavy logs'],
        ['Graph', 'Nodes and edges', 'Neo4j', 'Social networks, recommendations'],
        ['Time-series / vector', 'Measurements / embeddings', 'TimescaleDB, pgvector', 'Metrics, AI similarity search']
      ]
    },
    {
      h: '5. What is PostgreSQL?',
      t: 'PostgreSQL is a free, open-source object-relational database. It began as the POSTGRES research project at the University of California, Berkeley in 1986. SQL support was added in 1995, and in 1996 the project was renamed PostgreSQL. Since then a worldwide community of developers has released a new major version every year. Versions are numbered 15, 16, 17, 18 and so on; the first number is the major version, and the second number (such as 17.2) is a minor bug-fix release.\n\nCompanies choose PostgreSQL for a few strong reasons. It is reliable: changes are never lost after a commit, even if the power fails. It follows the SQL standard closely. It is powerful: window functions, CTEs, JSONB, full text search, arrays and ranges are all built in. It is extensible: you can add new data types, functions and index types through extensions. And it is free, with no licence cost, which matters a lot to startups and colleges.\n\nPostgreSQL runs on Linux, Windows and macOS, in Docker and on every major cloud as a managed service, such as Amazon RDS and Aurora, Google Cloud SQL, Azure Database for PostgreSQL, Supabase and Neon. The same SQL you learn on your laptop works on all of them.',
      b: [
        'ACID transactions: every change is all-or-nothing and survives crashes.',
        'MVCC: readers never block writers, so many users work at once.',
        'Rich types: numeric, text, date and time, boolean, UUID, JSONB, arrays, ranges.',
        'Advanced SQL: joins, subqueries, CTEs, window functions, UPSERT and MERGE.',
        'Extensions: PostGIS (maps), pg_stat_statements (performance), pgvector (AI).',
        'Replication and backups built in for high availability.'
      ]
    },
    {
      h: '6. How PostgreSQL works inside (architecture overview)',
      t: 'PostgreSQL uses a client-server design. The server runs on a machine and listens for connections, usually on port 5432. A client, such as the psql command-line tool, pgAdmin or your Java or Python program, connects and sends SQL. The main server process, often called the postmaster, accepts each new connection and starts a separate backend process to serve it. This is why each connection uses some memory, and why busy apps use a connection pooler.\n\nWhen a query arrives, the backend parses it, rewrites it (for example, expanding views), plans it (choosing between index scans, sequential scans and join methods) and executes it. Data is stored on disk in 8 KB pages. Pages that are used often are kept in shared buffers, a memory cache shared by all backends, so most reads never touch the disk.\n\nTo keep data safe, PostgreSQL writes every change first to the write-ahead log (WAL) on disk before it changes the data files. If the server crashes, it replays the WAL at start-up and returns to a correct state. Background processes help: the checkpointer and background writer flush changed pages to disk, the WAL writer writes the log, and autovacuum cleans up old row versions left behind by updates and deletes.',
      table: [
        ['Part', 'What it does'],
        ['postmaster', 'Main process; listens on port 5432 and starts one backend per connection'],
        ['Backend process', 'Parses, plans and executes the SQL of one connection'],
        ['Shared buffers', 'Memory cache of 8 KB data pages shared by all backends'],
        ['WAL', 'Write-ahead log; every change is logged first so it survives a crash'],
        ['Checkpointer / background writer', 'Flush changed pages from memory to the data files'],
        ['Autovacuum', 'Removes dead row versions and refreshes planner statistics']
      ]
    },
    {
      h: '7. The ecosystem and where PostgreSQL is used',
      t: 'Around the core database is a large ecosystem. psql is the official command-line client and every DBA uses it daily. pgAdmin and DBeaver are graphical tools for browsing tables and running queries. pg_dump and pg_restore make backups. PgBouncer pools connections. Extensions add features: PostGIS turns PostgreSQL into a geographic database used by mapping and delivery apps, pg_stat_statements shows which queries are slow, pg_trgm adds fuzzy text search, and pgvector stores AI embeddings.\n\nPostgreSQL is used almost everywhere. Fintech and banking apps use it because transactions are safe. E-commerce sites keep products, carts and orders in it. Food delivery and ride-hailing apps use PostGIS to find nearby drivers. SaaS products store each customer\'s data in it, often with row-level security. Analytics teams query it with window functions. Many companies also use PostgreSQL-compatible services such as Amazon Aurora, Google AlloyDB and Supabase.\n\nCompared with MySQL, PostgreSQL follows the SQL standard more strictly and has richer types and SQL features; MySQL is also popular and simple to start with. Compared with Oracle and SQL Server, PostgreSQL offers most enterprise features without licence fees. Compared with MongoDB, PostgreSQL gives you tables, joins and transactions, plus JSONB when you need flexible documents.',
      table: [
        ['Feature', 'PostgreSQL', 'MySQL', 'Oracle / SQL Server', 'MongoDB'],
        ['Cost', 'Free, open source', 'Free (community)', 'Paid licences', 'Free (community)'],
        ['Data model', 'Tables + JSONB', 'Tables + JSON', 'Tables', 'Documents'],
        ['SQL standard', 'Very close', 'Partial', 'Close', 'Not SQL'],
        ['Extensions', 'Many (PostGIS, pgvector)', 'Few', 'Vendor features', 'Limited'],
        ['Best for', 'Almost any app', 'Simple web apps', 'Large enterprises', 'Flexible documents']
      ]
    },
    {
      h: '8. Your first PostgreSQL commands',
      t: 'You will install PostgreSQL in Module 02, but the commands are simple enough to read now. CREATE TABLE makes a new table and lists its columns and their types. INSERT INTO adds rows. SELECT reads rows, WHERE filters them and ORDER BY sorts them. Every SQL statement ends with a semicolon.\n\nSQL keywords are not case-sensitive, so select and SELECT do the same thing. By convention we write keywords in capitals and table and column names in lower case with underscores, such as student_id. Text values go inside single quotes, as in \'Asha Rao\'. Double quotes are used only for unusual names, so avoid them for now.\n\nThe example creates a small students table, adds three students and asks two questions. SERIAL makes PostgreSQL number the rows automatically, and PRIMARY KEY makes sure no two rows share the same id.',
      code: 'CREATE TABLE students (\n    student_id SERIAL PRIMARY KEY,\n    name       VARCHAR(100) NOT NULL,\n    city       VARCHAR(50),\n    marks      INTEGER\n);\n\nINSERT INTO students (name, city, marks) VALUES\n    (\'Asha Rao\', \'Hyderabad\', 87),\n    (\'Kiran Reddy\', \'Pune\', 74),\n    (\'Meera Nair\', \'Kochi\', 91);\n\nSELECT name, marks FROM students ORDER BY marks DESC;\n\nSELECT COUNT(*) AS total_students, ROUND(AVG(marks), 1) AS average\nFROM students;',
      out: '    name     | marks\n-------------+------\n Meera Nair  |    91\n Asha Rao    |    87\n Kiran Reddy |    74\n(3 rows)\n\n total_students | average\n----------------+--------\n              3 |    84.0\n(1 row)'
    }
  ],
  lab: {
    title: 'Hands-on Lab 01: explore a tiny college database',
    steps: [
      ['Open the Practice Lab on this page and choose the SQL tab. It runs SQL in your browser on a small sample company database, so you can practise before installing PostgreSQL.', null, 'The sample database has departments, employees, customers, products, orders and order_items tables.'],
      ['List every department.', 'SELECT * FROM departments;', 'SELECT * returns every column. You should see four departments such as Engineering and Sales.'],
      ['Show only the name and salary of each employee, highest salary first.', 'SELECT first_name, salary\nFROM employees\nORDER BY salary DESC;', 'Choosing columns and sorting are the two most common things you will do in SQL.'],
      ['Count the employees.', 'SELECT COUNT(*) AS employees FROM employees;', 'COUNT(*) counts rows. AS gives the result column a friendly name.'],
      ['Find customers who live in Hyderabad.', 'SELECT name, city\nFROM customers\nWHERE city = \'Hyderabad\';', 'Text values go in single quotes. WHERE keeps only the rows that match.']
    ]
  },
  examples: [
    {
      title: 'Data becomes information with one query',
      code: 'SELECT first_name, salary\nFROM employees\nWHERE salary > 75000\nORDER BY salary DESC;',
      out: ' first_name | salary\n------------+-------\n Aarav      |  98000\n Diya       |  87000\n Vihaan     |  79000\n(3 rows)',
      explanation: 'The table holds raw data. The query adds meaning: it answers "Who earns more than 75,000?" and sorts the answer. This runs in the Practice Lab sample database.',
      run: true
    },
    {
      title: 'Counting and averaging',
      code: 'SELECT COUNT(*) AS products, MIN(price) AS cheapest, MAX(price) AS costliest\nFROM products;',
      out: ' products | cheapest | costliest\n----------+----------+----------\n        5 |       39 |      1299\n(1 row)',
      explanation: 'Aggregate functions turn many rows into one summary row. You will use COUNT, MIN, MAX, SUM and AVG in almost every report.',
      run: true
    }
  ],
  best: [
    'Use a database, not spreadsheets or files, as soon as more than one person or program needs the data.',
    'Give every table a primary key so each row can be identified.',
    'Write SQL keywords in capitals and names in lower_snake_case.',
    'Use single quotes for text values and end every statement with a semicolon.',
    'Ask for only the columns you need instead of SELECT * in real programs.',
    'Learn the standard SQL first; PostgreSQL extras build on top of it.'
  ],
  mistakes: [
    'Thinking PostgreSQL and SQL are the same thing: SQL is the language, PostgreSQL is the database that runs it.',
    'Using double quotes for text: "Asha" means a column named Asha in PostgreSQL; write \'Asha\'.',
    'Forgetting the semicolon, so psql waits for more input.',
    'Storing the same fact in many places instead of linking tables with keys.',
    'Choosing a NoSQL database for a normal business app that really needs joins and transactions.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Write three examples each of data, information and knowledge from your own college life.\n2. List five problems of keeping student records in an Excel file shared by ten teachers.\n3. Draw a students table and a courses table, and show which column links an enrollment to both.\n4. For each of these apps, say which database type fits best and why: a bank, a chat cache, a social network, an IoT temperature logger.\n5. Write SQL to create a table books(book_id, title, author, price) and insert three books.'
  },
  mini: {
    title: 'Mini project: design your class register',
    objective: 'Model a simple attendance register as tables.',
    requirements: [
      'Create a students table with a primary key, name and roll number.',
      'Create a subjects table with a primary key and subject name.',
      'Create an attendance table that records student, subject, date and present (true or false).',
      'Write one SELECT that lists the students present in a given subject on a given date.'
    ],
    deliverable: 'A register.sql file with the CREATE TABLE statements, five sample INSERTs per table and the SELECT query.'
  },
  takeaways: [
    'Data is raw facts, information is data with context, and knowledge is what we learn from information.',
    'A DBMS gives safe multi-user access, rules, fast search, security and crash recovery.',
    'Relational databases store data in tables linked by primary and foreign keys, and use SQL.',
    'PostgreSQL is a free, open-source, standards-based and extensible relational database.',
    'PostgreSQL is client-server: one backend process per connection, shared buffers and the WAL.'
  ],
  quickRef: [
    'CREATE TABLE t (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL);',
    'INSERT INTO t (name) VALUES (\'Asha\');',
    'SELECT col1, col2 FROM t WHERE condition ORDER BY col1 DESC;',
    'COUNT(*) · SUM(x) · AVG(x) · MIN(x) · MAX(x)',
    'Default port 5432 · client psql · text in single quotes'
  ],
  refs: [
    ['About PostgreSQL', 'https://www.postgresql.org/about/'],
    ['PostgreSQL tutorial: getting started', 'https://www.postgresql.org/docs/current/tutorial-start.html'],
    ['Architectural fundamentals', 'https://www.postgresql.org/docs/current/tutorial-arch.html'],
    ['A brief history of PostgreSQL', 'https://www.postgresql.org/docs/current/history.html'],
    ['The SQL language (tutorial)', 'https://www.postgresql.org/docs/current/tutorial-sql.html']
  ],
  quiz: [
    ['Which of these is information rather than raw data?', ['87', '"Asha"', 'Asha scored 87 in DBMS', '2026-03-14'], 2, 'Information is data with context. "Asha scored 87 in DBMS" tells you what the number means.'],
    ['What is the main job of a DBMS?', ['Designing web pages', 'Storing, protecting and retrieving data for many users', 'Compiling Java programs', 'Sending emails'], 1, 'A DBMS such as PostgreSQL stores data, enforces rules, controls access and recovers after crashes.'],
    ['In a relational table, what uniquely identifies each row?', ['A foreign key', 'The primary key', 'The first column always', 'The row number on screen'], 1, 'The primary key holds a unique value for every row.'],
    ['How does PostgreSQL make sure a committed change survives a crash?', ['It saves a copy in the browser', 'It writes the change to the write-ahead log (WAL) first', 'It emails the DBA', 'It keeps everything only in memory'], 1, 'Every change is written to the WAL on disk before data files change, and the WAL is replayed after a crash.'],
    ['How should a text value be written in PostgreSQL SQL?', ['"Asha"', '\'Asha\'', '`Asha`', 'Asha'], 1, 'Text values use single quotes. Double quotes mean an identifier such as a column name.']
  ],

  skills: ['Explain databases and DBMS', 'Read and design simple tables', 'Choose a database type', 'Write first SELECT queries'],
  prereq: ['No database experience needed', 'Basic computer use'],
  analogy: 'A database is like a well-run library. The shelves are tables, every book has a unique accession number (the primary key), the catalogue is the index, and the librarian (the DBMS) finds books for you, checks your library card (permissions) and makes sure no two people borrow the same copy at the same moment.',
  why: 'Almost every software job touches a database. Backend developers write SQL every day, data analysts live in it, and DBAs keep it fast and safe. PostgreSQL is one of the most asked-for database skills in job listings, and the concepts in this module (tables, keys, SQL, transactions) apply to every relational database.',
  workflow: {
    title: 'What happens when you run a query',
    nodes: [
      ['connect', 'Connect', 'Client opens a connection', 'psql or an app', 'A backend process', 'The postmaster accepts the connection and starts a dedicated backend process for it.'],
      ['parse', 'Parse', 'Check the SQL', 'SELECT name FROM students', 'A parse tree', 'Spelling and grammar of the SQL are checked; unknown tables or columns cause an error here.'],
      ['plan', 'Plan', 'Choose the fastest way', 'Parse tree + statistics', 'An execution plan', 'The planner compares a full table scan with index scans and picks the cheapest plan.'],
      ['execute', 'Execute', 'Read the pages', 'The plan', 'Matching rows', 'Pages come from shared buffers or disk; each row is checked against WHERE.'],
      ['return', 'Return', 'Send rows to the client', 'Matching rows', 'A result table', 'The client shows the rows; psql prints them with a row count.']
    ],
    explanation: 'Every query follows the same path: connect, parse, plan, execute and return. Understanding this path helps later when you tune slow queries in Module 08.'
  },
  caseStudy: {
    title: 'A coaching centre outgrows its spreadsheets',
    problem: 'A coaching centre kept fees, attendance and marks in five Excel files edited by four staff. Fees were recorded twice, a student was charged after leaving, and a corrupted file lost a week of attendance.',
    data: '1,200 students, 40 batches, four staff editing files on a shared drive.',
    steps: ['They listed the real things to store: students, batches, enrollments, payments and attendance.', 'They created one PostgreSQL table for each, with primary keys and foreign keys.', 'They added a UNIQUE rule on receipt numbers so a payment could not be entered twice.', 'Staff used a small web form instead of editing files directly.'],
    result: 'Duplicate fees stopped, monthly reports took seconds instead of a day, and no data was lost when a laptop crashed, because the data lived safely in the database.',
    limitations: 'Moving to a database needed a few days of design and training. Good design, not just the database, is what removed the duplicates.'
  },
  exercises: [
    { title: 'Data or information?', objective: 'Tell data from information.', problem: 'Which one is information?', options: ['Hyderabad', '74', 'Kiran lives in Pune and scored 74', 'true'], answer: 2, hints: ['Information has context.'], solution: ['Only the third choice says what the values mean.'], explanation: 'Raw values become information when context explains them.' },
    { title: 'Default port', objective: 'Know the PostgreSQL defaults.', problem: 'On which TCP port does PostgreSQL listen by default?', answer: 5432, hints: ['It is a four-digit number starting with 54.'], solution: ['PostgreSQL listens on port 5432 unless configured otherwise.'], explanation: 'You will see 5432 in connection strings such as postgresql://user@localhost:5432/college.' },
    { title: 'Pick the database type', objective: 'Match a need to a database type.', problem: 'A social app needs to answer "friends of my friends who like cricket". Which type fits best?', options: ['Key-value store', 'Graph database', 'Time-series database', 'Spreadsheet'], answer: 1, hints: ['The question is all about connections.'], solution: ['Graph databases store nodes and edges and follow connections quickly.'], explanation: 'PostgreSQL can also do this with recursive queries, which you will learn in Module 06.' },
    { title: 'Name the language', type: 'Short answer', objective: 'Recall the standard language.', problem: 'What is the three-letter name of the language used to query relational databases?', accept: ['SQL', 'sql'], hints: ['Structured Query Language.'], solution: ['SQL'], explanation: 'SQL is a standard; PostgreSQL implements it very closely.' }
  ],
  checks: [
    ['What does PostgreSQL start for every new client connection?', ['A new database', 'A separate backend process', 'A new table', 'A new WAL file'], 1, 'Each connection is served by its own backend process, started by the postmaster.'],
    ['Which feature lets readers and writers work at the same time without blocking each other?', ['MVCC', 'SERIAL', 'psql', 'COPY'], 0, 'Multi-Version Concurrency Control keeps old row versions so readers see a consistent snapshot.'],
    ['Which is the best default choice for a typical business app with orders and payments?', ['A relational database such as PostgreSQL', 'A text file', 'A key-value cache only', 'A graph database'], 0, 'Orders and payments need tables, joins, constraints and transactions.']
  ],
  cheat: ['Data → information → knowledge', 'Table = rows × columns · primary key unique', 'Client → postmaster → backend → shared buffers → disk', 'WAL first, then data files', 'Text in \'single quotes\' · end with ;'],
  next: 'Module 02 installs PostgreSQL on Windows, Linux, macOS and Docker, and teaches you psql, pgAdmin and the main configuration files.'
};
