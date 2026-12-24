export default {
  n: 1,
  title: 'Introduction, Setup and Workload Design',
  description: "What MongoDB is and how the document model differs from tables, documents, collections and databases, when MongoDB fits and when a relational database fits better, installing MongoDB 8.0 or creating an Atlas cluster, connecting with mongosh and Compass, connection strings, your first commands, the collection lifecycle and designing a database from the questions your application asks.",
  intro: "MongoDB is a document database. Instead of splitting data into rows across many tables, it stores each record as a document: a group of field and value pairs that looks very much like a JSON object. A document can hold simple values such as a title and a price, and also lists and nested objects, such as the tags of a book or the line items of an order. Related data that is used together can live together.\n\nThis matters because most application screens read data in the same shape every time. A book page needs the title, price, stock and tags. An order page needs the customer and every item in the order. When that data sits in one document, MongoDB returns it in one read, and your code receives an object it can use directly.\n\nIn this module you will learn the vocabulary (document, collection, database, namespace), install MongoDB 8.0 or create a free Atlas cluster, connect with mongosh, and run your first commands. Most examples on this page run in the Practice Lab, which contains a small bookstore database: books, authors, customers and orders. Press Try it on any example, change it and run it again. The data resets on every run, so you cannot break anything.",
  objectives: [
    'Explain what a document database is and how documents, collections and databases relate.',
    'Map relational terms (table, row, column, join) to MongoDB terms.',
    'Decide when MongoDB fits a workload and when a relational database is the better choice.',
    'Install MongoDB 8.0 locally or with Docker, or create an Atlas cluster, and connect with mongosh.',
    'Read a connection string and name each of its parts.',
    'Run your first commands and explain how collections are created and dropped.'
  ],
  terms: [
    ['Document', 'One record in MongoDB: an ordered set of field and value pairs, stored as BSON.'],
    ['Field', 'A name and value inside a document, such as title: "River Maps".'],
    ['Collection', 'A group of documents, similar to a table but without a fixed list of columns.'],
    ['Database', 'A group of collections. One MongoDB server can hold many databases.'],
    ['Namespace', 'The full name of a collection: database name and collection name, such as bookstore.books.'],
    ['_id', 'The primary key field. Every document has one, and it is unique within its collection.'],
    ['BSON', 'Binary JSON: the binary format MongoDB uses to store and send documents. Module 02 covers it.'],
    ['mongosh', 'The MongoDB Shell: a command-line tool for running queries and admin commands.'],
    ['Compass', 'The official desktop app for browsing data, building queries and reading query plans.'],
    ['Atlas', 'MongoDB\'s managed cloud service. It runs and backs up clusters for you.'],
    ['Connection string', 'A URI that tells a client where the server is and how to connect, such as mongodb://localhost:27017.'],
    ['Workload', 'The mix of reads and writes your application performs, and how often each one runs.']
  ],
  diagramTitle: 'Server, databases, collections and documents',
  ascii: '  MongoDB server (mongod, port 27017)\n  |\n  +-- database: bookstore\n  |     +-- collection: books\n  |     |     { _id: 1, title: "River Maps", price: 25, tags: ["maps", "outdoors"] }\n  |     |     { _id: 3, title: "Python Basics", price: 40, tags: ["code"] }\n  |     +-- collection: orders\n  |           { _id: 101, customer: "Asha", items: [ { bookId: 1, qty: 2 } ] }\n  |\n  +-- database: admin   (users and server administration)',
  diagramExplain: 'A server holds databases, a database holds collections and a collection holds documents. Each document carries its own field names, so two books in the same collection can have slightly different fields. The order document keeps its line items inside itself as an array.',
  sections: [
    {
      h: '1. What a document database is',
      t: "A relational database stores data in tables with fixed columns. To show one order with its items, it joins an orders table with an order_items table at query time. MongoDB stores the order as one document, and the items sit inside it as an array of small objects.\n\nA document is self-describing: every value travels with its field name. That makes documents easy to read and easy to map to objects in Python, JavaScript or Java. It also means two documents in the same collection do not have to share exactly the same fields. A Travel book may have a maps field that a Tech book does not need.\n\nFlexible does not mean careless. Real applications still agree on field names and types, and MongoDB can enforce rules with schema validation (Module 10). The difference is that the structure lives in your documents and validators, not in a fixed table definition that every row must match.",
      code: 'use bookstore\ndb.orders.findOne({ _id: 104 })',
      run: true
    },
    {
      h: '2. Relational terms and MongoDB terms',
      t: "If you know SQL, this table helps you translate. The biggest difference is the last row. In SQL you split data into many tables and join them back together when you read. In MongoDB you decide, based on how the data is read, whether related data is embedded in one document or kept in a separate collection and joined with $lookup.",
      table: [
        ['Relational database', 'MongoDB', 'Note'],
        ['Database', 'Database', 'Same idea: a container with its own users and permissions.'],
        ['Table', 'Collection', 'No fixed columns; validation rules are optional.'],
        ['Row', 'Document', 'Can contain arrays and nested documents.'],
        ['Column', 'Field', 'Each document names its own fields.'],
        ['Primary key', '_id', 'Created automatically if you do not supply one.'],
        ['Index', 'Index', 'B-tree indexes, very similar in purpose.'],
        ['JOIN', 'Embedding or $lookup', 'Choose based on how the data is read and how it grows.']
      ]
    },
    {
      h: '3. When MongoDB fits and when it does not',
      t: "MongoDB fits well when the application reads and writes related values together, when records of the same kind have some varying attributes (a product catalog with books, phones and shoes), when the data shape changes as the product grows, and when you need to scale reads and writes across machines.\n\nA relational database is often the better choice when the data has many independent entities with many-to-many relationships, when most reports join large numbers of tables in ways you cannot predict, or when the business depends on many foreign-key rules that the database must enforce. MongoDB does not enforce foreign keys between collections.\n\nBoth systems support indexes, transactions and strong consistency. Avoid the old myths: MongoDB has schemas (through validation) and has multi-document ACID transactions. Choose by your access patterns and team skills, not by labels such as NoSQL.",
      table: [
        ['Signal in your project', 'Points towards'],
        ['A screen needs one object with its children, read thousands of times a second', 'MongoDB (embed the children)'],
        ['Products of many types with different attributes', 'MongoDB'],
        ['Fields change often while the product evolves', 'MongoDB'],
        ['Ad hoc reports joining 10 or more entities', 'Relational'],
        ['Strict foreign-key rules everywhere', 'Relational'],
        ['Data must be spread across many servers (sharding)', 'MongoDB is built for this']
      ]
    },
    {
      h: '4. Ways to run MongoDB 8.0',
      t: "You can run MongoDB in three common ways. MongoDB Community Server is free and runs on Windows, macOS and Linux. Docker runs the same server in a container, which is quick to start and easy to delete. MongoDB Atlas runs it for you in the cloud and includes a free cluster that is enough for learning.\n\nFor this course any of them works. Use a disposable server or a separate Atlas project, never a production database, because the labs create and drop collections. On Windows, the installer can also install MongoDB Compass. On macOS, Homebrew installs the server and the shell. With Docker, one command starts a server on port 27017.",
      code: '# Docker: start MongoDB 8.0 in the background on port 27017\ndocker run -d --name mongo8 -p 27017:27017 mongo:8.0\n\n# macOS with Homebrew\nbrew tap mongodb/brew\nbrew install mongodb-community@8.0\nbrew services start mongodb-community@8.0\n\n# Check the shell is installed\nmongosh --version',
      lang: 'bash'
    },
    {
      h: '5. Connecting with mongosh and reading a connection string',
      t: "mongosh connects to a server using a connection string. For a local server, mongosh with no arguments connects to mongodb://127.0.0.1:27017. For Atlas, copy the connection string from the Connect button; it starts with mongodb+srv://, which tells the driver to look up the cluster's hosts in DNS.\n\nEvery part of the string has a job. Keep passwords out of source code and screenshots: put the full string in an environment variable such as MONGODB_URI and read it in your application. If a password contains special characters such as @ or :, they must be percent-encoded.",
      code: '# Local server\nmongosh "mongodb://127.0.0.1:27017"\n\n# Atlas (the password is read from an environment variable)\nmongosh "$MONGODB_URI"',
      lang: 'bash',
      table: [
        ['Part', 'Example', 'Meaning'],
        ['Scheme', 'mongodb:// or mongodb+srv://', 'Plain host list, or DNS seed list (Atlas)'],
        ['Credentials', 'appUser:secret@', 'User name and password (optional for a local lab)'],
        ['Hosts', 'db1.example.com:27017', 'One or more servers; 27017 is the default port'],
        ['Default database', '/bookstore', 'Database used when your code does not name one'],
        ['Options', '?authSource=admin&retryWrites=true', 'Where the user is defined, retry behavior and more']
      ]
    },
    {
      h: '6. Your first commands',
      t: "use selects a database; it does not create anything until you write data. show collections lists the collections in the current database. insertOne adds a document, and find reads documents back. In mongosh every command prints its result, so you see immediately what happened.\n\nThe example below works in the Practice Lab. It switches to a new database called m01, inserts a student, and reads it back. Notice that the insert result shows acknowledged: true and the new document's _id.",
      code: 'use m01\ndb.students.insertOne({ _id: 1, name: "Asha", course: "MongoDB", level: "beginner" })\ndb.students.find()\nshow collections',
      run: true
    },
    {
      h: '7. How collections are created and dropped',
      t: "A collection is created automatically by its first write: an insert, an update with upsert, or createIndex. You can also create it explicitly with db.createCollection(), which you need when you want options such as validation rules (Module 10) or a time-series collection (Module 09).\n\nThere are two very different ways to empty a collection. deleteMany({}) removes all documents but keeps the collection and its indexes. drop() removes the collection, its documents and its indexes in one step. The example proves it: after deleteMany the collection still has two indexes (the automatic _id index and the one we created).",
      code: 'use m01\ndb.lifecycle.drop()\ndb.lifecycle.insertOne({ _id: 1, name: "first" })\ndb.lifecycle.createIndex({ name: 1 })\ndb.lifecycle.deleteMany({})\ndb.lifecycle.getIndexes().length',
      run: true
    },
    {
      h: '8. Design starts with the questions your application asks',
      t: "In SQL you usually model the data first and write queries later. In MongoDB you start with the workload: list the screens and API calls, the questions each one asks, how often it runs and how much data it touches. The answers decide what belongs together in one document.\n\nFor the bookstore, the book page needs title, price, stock, tags and rating together, and it is read far more often than it is changed, so those fields live in one book document. Orders are different: a customer can place hundreds of orders over the years, so orders live in their own collection and point to the customer with customerId. Putting every order inside the customer document would make that document grow without limit.",
      table: [
        ['Question the app asks', 'How often', 'Design decision'],
        ['Show one book with its tags', 'Very often', 'One books document with a tags array'],
        ['List Tech books by price', 'Often', 'Query books by category, sort by price, add an index'],
        ['Show one order with its items', 'Often', 'Embed items inside the order'],
        ['Show all orders of a customer', 'Sometimes', 'Separate orders collection with customerId'],
        ['Monthly revenue report', 'Daily', 'Aggregation pipeline over orders (Module 07)']
      ]
    },
    {
      h: '9. Inspecting what you have',
      t: "A few commands help you find your way around a database. db.getName() shows the current database. show collections and db.getCollectionNames() list collections. countDocuments() counts matching documents, and findOne() shows one document so you can see the field names. Run these whenever you open an unfamiliar database.\n\nIn the Practice Lab the bookstore database already contains data. The counts below are the starting point for every example in this course.",
      code: 'use bookstore\ndb.getName()\ndb.getCollectionNames()\nprint("books:", db.books.countDocuments({}))\nprint("orders:", db.orders.countDocuments({}))',
      run: true
    },
    {
      h: '10. Safe lab habits',
      t: "Labs create, change and drop data. Work in a database whose name says it is disposable, such as m01 or lab_orders, and keep a small seed script that recreates the starting data. Before running any command that deletes or drops, run db.getName() and check that you are where you think you are.\n\nWhat is handled where: the client (mongosh or your application's driver) builds commands, manages connections and turns documents into objects in your language. The server stores the data, checks permissions, runs queries using indexes, applies validation and replicates writes. When something fails, this split tells you where to look first.",
      b: [
        'Use a disposable local server, a Docker container or a separate Atlas project for labs.',
        'Keep a seed script so every lab starts from known data.',
        'Check db.getName() before deleteMany, drop or dropDatabase.',
        'Store connection strings in environment variables, never in code you commit.',
        'Read the result of every write: matchedCount, modifiedCount and deletedCount tell you what really happened.'
      ]
    }
  ],
  lab: {
    title: 'Lab: Set up MongoDB and explore the bookstore data',
    steps: [
      ['Start a server. With Docker this is one command. (You can skip the setup steps and use the Practice Lab, which already has the bookstore data.)', 'docker run -d --name mongo8 -p 27017:27017 mongo:8.0', 'The container runs MongoDB 8.0 in the background. docker stop mongo8 stops it and docker rm mongo8 deletes it.'],
      ['Connect with mongosh.', 'mongosh "mongodb://127.0.0.1:27017"', 'You should see a prompt such as test>. That is the current database name.'],
      ['Create the starter data. Paste this seed script into mongosh.', 'use bookstore\ndb.books.drop()\ndb.books.insertMany([\n  { _id: 1, title: "River Maps", category: "Travel", price: 25, stock: 8, tags: ["maps", "outdoors"], rating: 4.5, authorId: 1 },\n  { _id: 2, title: "City Walks", category: "Travel", price: 15, stock: 0, tags: ["city"], rating: 4, authorId: 1 },\n  { _id: 3, title: "Python Basics", category: "Tech", price: 40, stock: 12, tags: ["code"], rating: 4.8, authorId: 2 }\n])', 'insertMany returns the _id of every inserted document. The full seed with all collections is in the course PDF.'],
      ['Count the books that are in stock.', 'use bookstore\ndb.books.countDocuments({ stock: { $gt: 0 } })', 'In the Practice Lab data this returns 6, because only City Walks has stock 0.', true],
      ['List the collections and look at one order.', 'use bookstore\nshow collections\ndb.orders.findOne()', 'The order contains an items array. That is embedding: the order and its lines are stored together.', true]
    ]
  },
  examples: [
    {
      title: 'Find the Tech books, showing only title and price',
      code: 'use bookstore\ndb.books.find(\n  { category: "Tech" },\n  { _id: 0, title: 1, price: 1 }\n)',
      run: true,
      explanation: 'The first argument is the filter and the second is the projection: 1 includes a field, and _id: 0 hides the _id that is otherwise always returned.'
    },
    {
      title: 'Insert a document without an _id',
      code: 'use m01\ndb.notes.insertOne({ text: "MongoDB creates the _id for me" })\ndb.notes.findOne()',
      run: true,
      explanation: 'When you leave out _id, the shell creates an ObjectId. In the Practice Lab the ObjectId values are predictable so outputs stay the same; on a real server every ObjectId is different.'
    },
    {
      title: 'A document can hold arrays and nested documents',
      code: 'use m01\ndb.profiles.insertOne({\n  _id: "u1",\n  name: "Dev",\n  skills: ["Python", "MongoDB"],\n  address: { city: "Bengaluru", pin: "560001" }\n})\ndb.profiles.findOne({ "address.city": "Bengaluru" })',
      run: true,
      explanation: 'Dot notation ("address.city") reaches inside a nested document. Quotes are required around a dotted field name.'
    },
    {
      title: 'Check the connection and server version',
      code: 'db.runCommand({ ping: 1 })\ndb.version()',
      run: true,
      explanation: 'ping returns { ok: 1 } when the server answers. A successful ping proves the server is reachable, not that your user may read a particular collection.'
    }
  ],
  best: [
    'Start every design by listing the questions your application asks and how often it asks them.',
    'Keep data that is read together in one document, as long as it stays bounded in size.',
    'Put data that grows without limit (orders, events, comments) in its own collection.',
    'Use clear, consistent field names and types across all documents in a collection.',
    'Keep connection strings and passwords in environment variables.',
    'Use a disposable database for labs and keep a seed script to reset it.'
  ],
  mistakes: [
    'Copying every SQL table into its own collection and then joining everything with $lookup.',
    'Believing that MongoDB has no schema, then ending up with price stored as a number in some documents and a string in others.',
    'Embedding a list that grows forever, such as every order inside the customer document.',
    'Running deleteMany or drop in the wrong database because db.getName() was not checked first.',
    'Pasting a connection string with a real password into code, chat or a screenshot.'
  ],
  exercise: 'Design the collections for a small library: books, members and loans. For each collection write one sample document, and explain which data you embed and which you keep separate, based on how often each piece is read and how it grows.',
  mini: 'In the Practice Lab, insert three documents of your own into a collection called m01.movies, then use find() with a filter and a projection to show only the titles of movies released after 2015.',
  takeaways: [
    'MongoDB stores records as documents: field and value pairs that can include arrays and nested documents.',
    'Server → databases → collections → documents; a namespace is database.collection.',
    'Choose MongoDB or a relational database by access patterns, data growth and relationships.',
    'mongosh, Compass and Atlas are the main tools; connection strings say where and how to connect.',
    'Collections are created by the first write; drop removes indexes, deleteMany does not.',
    'Design begins with the workload: the questions your application asks.'
  ],
  quickRef: [
    'use bookstore · show collections · db.getName()',
    'db.books.insertOne({ ... }) · db.books.find(filter, projection)',
    'db.books.countDocuments({ stock: { $gt: 0 } })',
    'db.createCollection("name") · db.coll.drop() · db.coll.deleteMany({})',
    'mongosh "mongodb://127.0.0.1:27017" · mongodb+srv:// for Atlas'
  ],
  refs: [
    ['What is MongoDB?', 'https://www.mongodb.com/docs/manual/introduction/'],
    ['Install MongoDB Community Edition', 'https://www.mongodb.com/docs/manual/administration/install-community/'],
    ['MongoDB Shell (mongosh)', 'https://www.mongodb.com/docs/mongodb-shell/'],
    ['Connection strings', 'https://www.mongodb.com/docs/manual/reference/connection-string/'],
    ['Databases and collections', 'https://www.mongodb.com/docs/manual/core/databases-and-collections/']
  ],
  quiz: [
    ['What is the MongoDB equivalent of a table?', ['Document', 'Collection', 'Field', 'Namespace'], 1, 'A collection groups documents, like a table groups rows.'],
    ['What does use shop do if the database shop does not exist yet?', ['It fails', 'It switches to shop; the database is created by the first write', 'It creates an empty database on disk immediately', 'It deletes the current database'], 1, 'Selecting a database creates nothing. The first insert or index creates it.'],
    ['Which command empties a collection but keeps its indexes?', ['drop()', 'deleteMany({})', 'dropDatabase()', 'remove the server'], 1, 'deleteMany({}) removes documents only. drop() removes the collection and its indexes.'],
    ['Which workload points most strongly towards a relational database?', ['A product page that reads one product with its variants', 'Ad hoc reports that join many independent entities', 'A catalog with varying attributes', 'An event log that grows quickly'], 1, 'Unpredictable joins across many entities are where relational databases shine.'],
    ['What does the mongodb+srv:// scheme do?', ['Encrypts data at rest', 'Looks up the cluster hosts through a DNS record', 'Disables authentication', 'Connects to a local server only'], 1, 'The SRV record lists the hosts, so the string stays short and the host list can change.']
  ],

  skills: ['Explain the document model', 'Install and connect to MongoDB', 'Run first CRUD commands', 'Design from access patterns'],
  prereq: ['Basic computer use and a terminal', 'Helpful but not required: basic JSON or SQL'],
  analogy: 'A relational database is like a filing cabinet where every form is cut into pieces and each piece is filed in a different drawer; to see one order you collect the pieces from several drawers. MongoDB is like keeping each order in its own folder with all its pages inside. Opening one folder gives you everything for that order.',
  why: 'MongoDB is one of the most widely used databases for web and mobile applications. Backend developers use it with Node.js, Python and Java every day, and interviewers expect you to explain documents, collections, embedding and when MongoDB is or is not the right choice.',
  workflow: {
    title: 'From application question to document design',
    nodes: [
      ['list', 'List screens', 'Write down each screen and API call', 'Book page, order page, reports', 'Workload list', 'Design starts from what the application does.'],
      ['ask', 'Questions', 'What data does each one read or write?', 'Book page needs title, price, tags', 'Access patterns', 'Each access pattern becomes a query.'],
      ['size', 'Frequency and growth', 'How often, and does the data grow?', 'Orders grow forever', 'Constraints', 'Unbounded growth must not go inside one document.'],
      ['group', 'Group data', 'Embed what is read together', 'Items inside the order', 'Document shapes', 'Bounded child data is embedded.'],
      ['split', 'Separate collections', 'Reference what grows or is shared', 'orders.customerId → customers', 'Collections', 'Large or shared data gets its own collection.'],
      ['check', 'Check queries', 'Each question is one efficient query', 'find + index, or one pipeline', 'Final design', 'If a common question needs many reads, revisit the design.']
    ],
    explanation: 'Good MongoDB design is driven by the workload. Embed bounded data that is read together, separate data that grows or is shared, and make sure the most frequent questions are answered by a single query.'
  },
  caseStudy: {
    title: 'A catalog with very different products',
    problem: 'An online shop sold books, phones and shoes. In its relational database every product type needed extra tables for its attributes, and the product page ran six joins.',
    data: 'Books have authors and page counts, phones have storage and screen size, shoes have sizes and colors. All share name, price, stock and category.',
    steps: ['The team listed the product page, search results and cart as the main access patterns.', 'They moved products into one products collection with shared fields at the top level and type-specific attributes in an attrs sub-document.', 'They added indexes on category and price for the listing pages.', 'They kept orders in a separate collection that references products by _id and copies the price at the time of purchase.'],
    result: 'The product page became a single findOne by _id, and adding a new product type no longer required a database migration.',
    limitations: 'Because attributes differ by type, the team added schema validation for the shared fields so that every product still has a name, price and category.'
  },
  exercises: [
    { title: 'Name the container', objective: 'Use MongoDB vocabulary.', problem: 'In the namespace bookstore.orders, what is orders?', options: ['A database', 'A collection', 'A field', 'An index'], answer: 1, hints: ['The part before the dot is the database.'], solution: ['orders is the collection inside the bookstore database.'], explanation: 'A namespace is database.collection.' },
    { title: 'Default port', objective: 'Remember the default connection port.', problem: 'What is the default TCP port of a MongoDB server?', answer: 27017, hints: ['It starts with 270.'], solution: ['27017'], explanation: 'mongod listens on 27017 unless you configure another port.' },
    { title: 'Embed or separate?', objective: 'Apply access-pattern thinking.', problem: 'A customer may place thousands of orders over several years. Where should the orders live?', options: ['Embedded in the customer document', 'In a separate orders collection with a customerId field', 'In the admin database', 'In an index'], answer: 1, hints: ['Think about unbounded growth.'], solution: ['A separate orders collection, referencing the customer.'], explanation: 'A document must stay bounded in size (the limit is 16 MB), and huge arrays are slow to update.' },
    { title: 'The primary key', type: 'Short answer', objective: 'Recall the key field.', problem: 'What is the name of the field that acts as the primary key of every MongoDB document?', accept: ['_id', 'id', 'the _id field'], hints: ['It starts with an underscore.'], solution: ['_id'], explanation: 'Every document has a unique _id; MongoDB creates an ObjectId if you do not supply one.' }
  ],
  checks: [
    ['Which statement about MongoDB is true?', ['It cannot run transactions', 'It supports multi-document ACID transactions', 'It has no indexes', 'It stores data as CSV'], 1, 'MongoDB has supported multi-document transactions since version 4.0.'],
    ['When is a collection created?', ['When you run use', 'On the first write or createCollection', 'When the server starts', 'Only by an administrator'], 1, 'Inserts, upserts and createIndex create the collection if it does not exist.'],
    ['What does a successful ping prove?', ['Your user can read every collection', 'The server is reachable and answering', 'Backups are working', 'Indexes are healthy'], 1, 'ping checks connectivity only; permissions are checked per operation.']
  ],
  cheat: ['server → database → collection → document', 'use db · show collections · db.getName()', 'insertOne · find(filter, projection) · countDocuments', 'drop() removes indexes · deleteMany({}) keeps them', 'Design from the workload: embed bounded, separate unbounded'],
  next: 'Module 02 looks inside documents: BSON and its data types, ObjectId, numbers and decimals, dates, arrays, nested documents, Extended JSON and the 16 MB document size limit.'
};
