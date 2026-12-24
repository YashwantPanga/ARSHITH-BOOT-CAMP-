export default {
  n: 12,
  title: 'Python, Node.js and Java Integration',
  description: 'Using MongoDB from application code with the official drivers: how drivers connect, pool connections and convert BSON, the client lifecycle, CRUD with PyMongo, the Node.js driver and the Java driver, filters and builders, projections and cursors, dates, decimals and ObjectIds in each language, error handling, aggregation and transactions from code, and connection pool sizing.',
  intro: "mongosh is perfect for learning and administration, but your users never type into it. Real applications talk to MongoDB through a driver: a library for your programming language that opens connections, sends commands, converts documents to native objects and back, retries failed writes and finds the primary after a failover. MongoDB maintains official drivers for every major language.\n\nThe good news is that you already know almost everything. The filter, update and pipeline documents you wrote in mongosh are the same in every driver: { category: \"Tech\" } becomes a dict in Python, an object in Node.js and a Document or filter builder in Java. What changes is the surrounding code: how you connect, how you iterate results, how dates and decimals appear, and how errors are reported.\n\nThis module shows the same operations in Python (PyMongo), Node.js (the mongodb package) and Java (the sync driver), with the output each one prints. Driver code runs on your computer, not in the browser, so each section ends with the equivalent mongosh command you can run in the Practice Lab to check the logic.",
  objectives: [
    'Explain what a driver does: connections, pooling, BSON conversion, retries and server selection.',
    'Create one client per application, configure it from an environment variable and close it cleanly.',
    'Perform CRUD and aggregations with PyMongo, the Node.js driver and the Java driver.',
    'Handle dates, Decimal128 and ObjectId correctly in each language.',
    'Catch and handle duplicate keys, timeouts and other driver errors.',
    'Use transactions from code and size the connection pool sensibly.'
  ],
  terms: [
    ['Driver', 'The official library that connects an application to MongoDB.'],
    ['MongoClient', 'The driver object that owns the connection pool; create one per application.'],
    ['Connection pool', 'A set of reusable connections shared by all requests in the application.'],
    ['Server selection', 'How the driver picks a suitable member (for example the primary) for each operation.'],
    ['PyMongo', 'The official Python driver.'],
    ['Node.js driver', 'The official mongodb package for JavaScript and TypeScript.'],
    ['Java sync driver', 'The official blocking Java driver (mongodb-driver-sync).'],
    ['Builders', 'Java helper classes such as Filters, Updates and Projections that build BSON safely.'],
    ['Cursor', 'An object that streams query results from the server in batches.'],
    ['DuplicateKeyError', 'The error raised when a write violates a unique index (code 11000).'],
    ['ODM', 'Object Document Mapper, such as Mongoose, which adds schemas and models on top of a driver.'],
    ['Retryable writes', 'Driver feature that retries a failed write once after a network error.']
  ],
  diagramTitle: 'From application code to the server',
  ascii: '  Your code                     Driver                              MongoDB\n  books.find({...})  ──▶  build command (BSON)\n                          pick a server (server selection)  ──▶  primary\n                          borrow a pooled connection                 │ runs query\n                          ◀── batches of BSON documents ────────────┘\n  native objects   ◀──  convert BSON → dict / object / Document\n                          return the connection to the pool',
  diagramExplain: 'The driver turns your call into a BSON command, chooses a server, reuses a pooled connection, and converts the BSON reply into native objects. Creating a new client per request would rebuild the pool every time, which is slow and can exhaust server connections.',
  sections: [
    {
      h: '1. What a driver does for you',
      t: "A driver hides a lot of hard work. It parses the connection string, discovers the members of a replica set, monitors them with heartbeats, keeps a pool of open connections, chooses the right member for each operation, retries a failed write or read once after a transient network error, and converts between BSON and your language's types.\n\nBecause the client object holds all of this state, create it once when the application starts and share it. In a web server, every request uses the same client. Close it only when the application shuts down.",
      table: [
        ['Language', 'Package', 'Install'],
        ['Python', 'pymongo', 'pip install pymongo'],
        ['Node.js', 'mongodb', 'npm install mongodb'],
        ['Java', 'mongodb-driver-sync', 'Maven or Gradle dependency (org.mongodb)'],
        ['Python async', 'pymongo (AsyncMongoClient)', 'pip install pymongo'],
        ['Node.js with schemas', 'mongoose (ODM, built on the driver)', 'npm install mongoose']
      ]
    },
    {
      h: '2. Python: connect and run CRUD with PyMongo',
      t: "PyMongo uses Python dictionaries for documents, filters and updates, and snake_case method names: insert_one, find_one, update_many, count_documents. A collection is reached with dictionary syntax, client[\"bookstore\"][\"books\"]. find returns a cursor you can loop over; sort takes a field name and a direction.\n\nThe connection string comes from an environment variable, never from the source code. The output shows the inserted id, the Tech books and the update counts.",
      code: 'import os\nfrom pymongo import MongoClient, DESCENDING\n\nclient = MongoClient(os.environ["MONGODB_URI"])   # create once per application\nbooks = client["bookstore"]["books"]\n\nresult = books.insert_one({"_id": 8, "title": "Night Sky", "category": "Science", "price": 28, "stock": 4})\nprint("inserted", result.inserted_id)\n\nfor book in books.find({"category": "Tech"}, {"_id": 0, "title": 1, "price": 1}).sort("price", DESCENDING):\n    print(book)\n\nr = books.update_one({"_id": 3}, {"$inc": {"stock": -1}})\nprint(r.matched_count, r.modified_count)\nprint(books.count_documents({"stock": {"$gt": 0}}))\n\nclient.close()',
      lang: 'python',
      out: "inserted 8\n{'title': 'Python Basics', 'price': 40}\n{'title': 'Data Patterns', 'price': 35}\n{'title': 'SQL Made Simple', 'price': 30}\n1 1\n7"
    },
    {
      h: '3. Python types: dates, decimals and ObjectIds',
      t: "PyMongo maps BSON types to Python types: strings to str, int and long to int, double to float, arrays to list, documents to dict, Date to datetime, ObjectId to bson.ObjectId and Decimal128 to bson.decimal128.Decimal128. Store datetimes in UTC (datetime.now(timezone.utc)); by default PyMongo returns them as naive UTC datetimes, and MongoClient(uri, tz_aware=True) returns timezone-aware ones.\n\nObjectId and Decimal128 are not JSON-serializable. In an API, convert ObjectId with str(oid) and Decimal128 with str(value) or to_decimal(), or use bson.json_util to produce Extended JSON.",
      code: 'from datetime import datetime, timezone\nfrom decimal import Decimal\nfrom bson import ObjectId\nfrom bson.decimal128 import Decimal128\n\npayments = client["shop"]["payments"]\ndoc = {\n    "orderId": 104,\n    "amount": Decimal128(Decimal("1499.50")),\n    "createdAt": datetime(2026, 3, 10, 4, 45, tzinfo=timezone.utc),\n}\npid = payments.insert_one(doc).inserted_id\nsaved = payments.find_one({"_id": pid})\nprint(type(pid).__name__, saved["amount"].to_decimal(), saved["createdAt"].isoformat())\nprint({"id": str(pid), "amount": str(saved["amount"])})',
      lang: 'python',
      out: "ObjectId 1499.50 2026-03-10T04:45:00\n{'id': '6650a1f2c3d4e5f6a7b8c9d0', 'amount': '1499.50'}"
    },
    {
      h: '4. Python: handling errors',
      t: "Driver errors live in pymongo.errors. DuplicateKeyError means a unique index rejected the write; it is often an expected business case (\"email already registered\") rather than a crash. ServerSelectionTimeoutError means the driver could not reach a suitable server within serverSelectionTimeoutMS (30 seconds by default): a wrong connection string, a firewall, or an Atlas IP access list that does not include your machine. OperationFailure covers server-side failures such as authentication errors or validation failures (code 121).\n\nCatch specific errors, give the user a clear message, and log the details. Never hide every exception with a bare except.",
      code: 'from pymongo.errors import DuplicateKeyError, ServerSelectionTimeoutError, OperationFailure\n\nusers = client["shop"]["users"]\nusers.create_index("email", unique=True)\n\ndef register(email, name):\n    try:\n        users.insert_one({"email": email, "name": name})\n        return "registered"\n    except DuplicateKeyError:\n        return "this email is already registered"\n    except ServerSelectionTimeoutError:\n        return "database unavailable, please try again"\n    except OperationFailure as e:\n        return f"rejected by the server (code {e.code})"\n\nprint(register("asha@example.com", "Asha"))\nprint(register("asha@example.com", "Asha again"))',
      lang: 'python',
      out: 'registered\nthis email is already registered'
    },
    {
      h: '5. Node.js: connect and run CRUD',
      t: "The Node.js driver is asynchronous: every operation returns a Promise, so use await inside an async function (or top-level await in an ES module). Method names match mongosh: insertOne, find, updateOne, countDocuments.\n\nOne difference catches everyone: in the Node.js driver the second argument of find is an options object, so a projection must be written as { projection: { title: 1 } }. Passing { title: 1 } directly, as in mongosh, is silently treated as unknown options and returns full documents.",
      code: 'import { MongoClient } from "mongodb";\n\nconst client = new MongoClient(process.env.MONGODB_URI); // create once, reuse everywhere\nconst books = client.db("bookstore").collection("books");\n\nconst res = await books.insertOne({ _id: 8, title: "Night Sky", category: "Science", price: 28, stock: 4 });\nconsole.log("inserted", res.insertedId);\n\nconst tech = await books\n  .find({ category: "Tech" }, { projection: { _id: 0, title: 1, price: 1 } })\n  .sort({ price: -1 })\n  .toArray();\nconsole.log(tech);\n\nconst r = await books.updateOne({ _id: 3 }, { $inc: { stock: -1 } });\nconsole.log(r.matchedCount, r.modifiedCount);\n\nawait client.close();',
      lang: 'javascript',
      out: "inserted 8\n[\n  { title: 'Python Basics', price: 40 },\n  { title: 'Data Patterns', price: 35 },\n  { title: 'SQL Made Simple', price: 30 }\n]\n1 1"
    },
    {
      h: '6. Node.js: cursors, results and errors',
      t: "toArray() loads every result into memory, which is fine for a page of 20 documents but not for a million-row export. For large results, iterate the cursor with for await, which fetches batches as you go. Always check write results (matchedCount, modifiedCount, upsertedId, deletedCount) instead of assuming success.\n\nServer errors are MongoServerError objects with a numeric code. 11000 is a duplicate key and 121 is a validation failure. In serverless functions (AWS Lambda, Vercel), create the client outside the handler so warm invocations reuse its connections.",
      code: 'import { MongoClient, MongoServerError } from "mongodb";\nconst client = new MongoClient(process.env.MONGODB_URI);\nconst db = client.db("shop");\n\n// stream a large result without loading it all\nfor await (const order of db.collection("orders").find({ status: "paid" }).batchSize(500)) {\n  await writeCsvLine(order);\n}\n\ntry {\n  await db.collection("users").insertOne({ email: "asha@example.com" });\n} catch (err) {\n  if (err instanceof MongoServerError && err.code === 11000) {\n    console.log("email already registered");\n  } else {\n    throw err;\n  }\n}',
      lang: 'javascript',
      out: 'email already registered'
    },
    {
      h: '7. Java: project setup and CRUD',
      t: "Add the sync driver to your build, create a MongoClient with MongoClients.create, and use try-with-resources so the client closes when the program ends. Documents are org.bson.Document objects, which behave like ordered maps.\n\nThe builder classes (Filters, Projections, Sorts, Updates) produce BSON with compile-time checked method names, so a typo becomes a compiler error instead of a silent bug. toJson() prints a document as relaxed Extended JSON.",
      code: '// pom.xml dependency\n// <dependency>\n//   <groupId>org.mongodb</groupId>\n//   <artifactId>mongodb-driver-sync</artifactId>\n//   <version>5.2.0</version>\n// </dependency>\n\nimport com.mongodb.client.*;\nimport com.mongodb.client.result.UpdateResult;\nimport org.bson.Document;\nimport static com.mongodb.client.model.Filters.*;\nimport static com.mongodb.client.model.Projections.*;\nimport static com.mongodb.client.model.Sorts.descending;\nimport static com.mongodb.client.model.Updates.inc;\n\npublic class Books {\n    public static void main(String[] args) {\n        try (MongoClient client = MongoClients.create(System.getenv("MONGODB_URI"))) {\n            MongoCollection<Document> books = client.getDatabase("bookstore").getCollection("books");\n\n            for (Document d : books.find(eq("category", "Tech"))\n                                   .projection(fields(include("title", "price"), excludeId()))\n                                   .sort(descending("price"))) {\n                System.out.println(d.toJson());\n            }\n\n            UpdateResult r = books.updateOne(eq("_id", 3), inc("stock", -1));\n            System.out.println(r.getMatchedCount() + " " + r.getModifiedCount());\n            System.out.println(books.countDocuments(and(eq("category", "Tech"), gt("stock", 5))));\n        }\n    }\n}',
      lang: 'java',
      out: '{"title": "Python Basics", "price": 40}\n{"title": "Data Patterns", "price": 35}\n{"title": "SQL Made Simple", "price": 30}\n1 1\n2'
    },
    {
      h: '8. Java: typed classes and safe filters',
      t: "Working with Document maps everywhere is error-prone. The driver can map documents to your own classes (POJOs, and records in recent driver versions) with a codec registry, so getCollection(\"books\", Book.class) returns Book objects with typed fields. Filters.eq(\"price\", 40) also keeps types honest: passing an int stores and compares an int.\n\nNever build filters by concatenating user input into JSON strings. Builders and parameters prevent injection, just as prepared statements do in SQL.",
      code: '// plus the imports from section 7, com.mongodb.MongoClientSettings and Sorts.ascending\nimport org.bson.codecs.configuration.CodecRegistry;\nimport org.bson.codecs.pojo.PojoCodecProvider;\nimport static org.bson.codecs.configuration.CodecRegistries.*;\n\npublic class Book {\n    private Integer id; private String title; private String category; private int price;\n    public Book() {}\n    // getters and setters omitted for brevity; map _id with @BsonId on the id field\n}\n\nCodecRegistry pojos = fromRegistries(MongoClientSettings.getDefaultCodecRegistry(),\n        fromProviders(PojoCodecProvider.builder().automatic(true).build()));\nMongoCollection<Book> books = client.getDatabase("bookstore")\n        .getCollection("books", Book.class).withCodecRegistry(pojos);\n\nBook cheapestTech = books.find(eq("category", "Tech")).sort(ascending("price")).first();\nSystem.out.println(cheapestTech.getTitle() + " costs " + cheapestTech.getPrice());',
      lang: 'java',
      out: 'SQL Made Simple costs 30'
    },
    {
      h: '9. Aggregation from code',
      t: "A pipeline is a list of stage documents in every language: a list of dicts in Python, an array of objects in Node.js and a List<Bson> (often built with the Aggregates and Accumulators helpers) in Java. The stages are exactly the ones you wrote in Modules 07 and 08.\n\nBuild and debug the pipeline in mongosh or Compass first, then copy it into code.",
      code: '# Python\npipeline = [\n    {"$match": {"status": "paid"}},\n    {"$group": {"_id": "$customer", "spent": {"$sum": "$total"}}},\n    {"$sort": {"spent": -1}},\n]\nfor row in client["bookstore"]["orders"].aggregate(pipeline):\n    print(row)',
      lang: 'python',
      out: "{'_id': 'Priya', 'spent': 100}\n{'_id': 'Dev', 'spent': 88}\n{'_id': 'Asha', 'spent': 50}"
    },
    {
      h: '10. Check the logic in the Practice Lab',
      t: "Before writing driver code, run the same operation in mongosh. If the filter, update or pipeline is right in the shell, only the language wrapping can be wrong. This is the exact pipeline from section 9 and the query from sections 2, 5 and 7.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customer", spent: { $sum: "$total" } } },\n  { $sort: { spent: -1 } }\n])\ndb.books.find({ category: "Tech" }, { _id: 0, title: 1, price: 1 }).sort({ price: -1 })',
      run: true
    },
    {
      h: '11. Transactions from code',
      t: "Drivers provide a convenient transaction API that retries automatically. In Node.js, session.withTransaction(async () => { ... }) runs your callback, commits, and retries the whole callback on transient errors. Pass { session } to every operation inside, or the operation runs outside the transaction. PyMongo works the same way: open a session in a with block (with client.start_session() as s:) and call s.with_transaction(callback).\n\nKeep the callback short and free of side effects such as sending emails, because it may run more than once.",
      code: 'const session = client.startSession();\ntry {\n  await session.withTransaction(async () => {\n    const accounts = client.db("bank").collection("accounts");\n    const debit = await accounts.updateOne(\n      { _id: "A", balance: { $gte: 30 } }, { $inc: { balance: -30 } }, { session }\n    );\n    if (debit.modifiedCount !== 1) throw new Error("Insufficient funds");\n    await accounts.updateOne({ _id: "B" }, { $inc: { balance: 30 } }, { session });\n  });\n  console.log("transfer committed");\n} finally {\n  await session.endSession();\n}',
      lang: 'javascript',
      out: 'transfer committed'
    },
    {
      h: '12. Connection pools and performance',
      t: "Each MongoClient keeps a pool of connections (maxPoolSize is 100 by default in the official drivers). Requests borrow a connection and return it when the operation finishes. The pool is shared, so a web server with one client can serve many concurrent requests.\n\nSize the pool for the work, not for the number of users: total connections to the server equal pool size × number of application instances. Twenty containers with a pool of 100 can open 2,000 connections, which may exceed what a small cluster allows. Set timeouts so that a slow database fails fast instead of piling up waiting requests.",
      b: [
        'Create one client per process and reuse it; never create one per request.',
        'maxPoolSize: default 100; lower it when you run many application instances.',
        'serverSelectionTimeoutMS: how long to wait for a usable server (default 30 seconds).',
        'Use projections so drivers do not transfer and decode fields you do not use.',
        'Use bulk operations (insert_many, bulkWrite) for batches.',
        'Close the client on shutdown so connections are released cleanly.'
      ]
    }
  ],
  lab: {
    title: 'Lab: A small Python command-line catalog',
    steps: [
      ['Create a virtual environment and install PyMongo.', 'python -m venv .venv\nsource .venv/bin/activate      # Windows: .venv\\Scripts\\activate\npip install pymongo', 'A virtual environment keeps the project\'s packages separate from other projects.'],
      ['Set the connection string as an environment variable.', 'export MONGODB_URI="mongodb://127.0.0.1:27017"   # Windows PowerShell: $env:MONGODB_URI = "mongodb://127.0.0.1:27017"', 'For Atlas, paste your cluster\'s connection string instead. Never commit it to Git.'],
      ['Write catalog.py with list and add commands.', 'import os, sys\nfrom pymongo import MongoClient\n\nbooks = MongoClient(os.environ["MONGODB_URI"])["bookstore"]["books"]\n\nif sys.argv[1] == "list":\n    for b in books.find({}, {"_id": 0, "title": 1, "price": 1}).sort("price", 1):\n        print(f"{b[\'title\']:<18} {b[\'price\']:>4}")\nelif sys.argv[1] == "add":\n    title, price = sys.argv[2], int(sys.argv[3])\n    books.insert_one({"title": title, "price": price, "stock": 0})\n    print("added", title)', 'int() converts the price from text, so it is stored as a number, not a string (Module 02).'],
      ['Run it.', 'python catalog.py add "Cloud Notes" 33\npython catalog.py list', 'You should see the new book in the list, sorted by price.'],
      ['Check the same data from mongosh in the Practice Lab style.', 'use bookstore\ndb.books.find({}, { _id: 0, title: 1, price: 1 }).sort({ price: 1 }).limit(3)', 'The shell and the program read the same collection; only the language differs.', true]
    ]
  },
  examples: [
    {
      title: 'PyMongo: upsert a daily counter',
      lang: 'python',
      code: 'views = client["shop"]["views"]\nr = views.update_one({"page": "/home", "day": "2026-03-10"}, {"$inc": {"count": 1}}, upsert=True)\nprint(r.upserted_id is not None, r.modified_count)',
      out: 'True 0',
      explanation: 'The first call inserts (upserted_id is set, nothing modified); later calls increment and print False 1.'
    },
    {
      title: 'Node.js: findOneAndUpdate returns the new document',
      lang: 'javascript',
      code: 'const doc = await db.collection("counters").findOneAndUpdate(\n  { _id: "invoice" }, { $inc: { seq: 1 } }, { returnDocument: "after", upsert: true }\n);\nconsole.log(doc.seq);',
      out: '1',
      explanation: 'In driver version 6, findOneAndUpdate returns the document directly (earlier versions wrapped it in { value }).'
    },
    {
      title: 'The same upsert in mongosh',
      code: 'use m12\ndb.views.updateOne({ page: "/home", day: "2026-03-10" }, { $inc: { count: 1 } }, { upsert: true })\ndb.views.updateOne({ page: "/home", day: "2026-03-10" }, { $inc: { count: 1 } }, { upsert: true })\ndb.views.findOne({}, { _id: 0 })',
      run: true,
      explanation: 'Run the logic in the Practice Lab first; the Python and Node.js versions send exactly these documents.'
    },
    {
      title: 'Java: insert and read back a document',
      lang: 'java',
      code: 'Document student = new Document("name", "Asha").append("score", 88).append("skills", List.of("Python", "MongoDB"));\nstudents.insertOne(student);\nDocument found = students.find(eq("name", "Asha")).projection(excludeId()).first();\nSystem.out.println(found.toJson());',
      out: '{"name": "Asha", "score": 88, "skills": ["Python", "MongoDB"]}',
      explanation: 'Document.append builds an ordered document; insertOne adds an _id to the object you passed.'
    }
  ],
  best: [
    'Create one MongoClient per application and reuse it for every request.',
    'Read the connection string from an environment variable or a secret manager.',
    'Use projections and cursors (not toArray) for large results.',
    'Catch specific errors such as duplicate keys and timeouts.',
    'Convert ObjectId and Decimal128 explicitly when returning JSON from an API.',
    'Prototype filters and pipelines in mongosh, then move them into code.'
  ],
  mistakes: [
    'Creating a new client for every request and running out of connections.',
    'Writing find({}, { title: 1 }) in Node.js and getting full documents, because the projection belongs in { projection }.',
    'Forgetting await in Node.js and reading a Promise instead of the result.',
    'Storing local times without a time zone and getting dates off by five and a half hours.',
    'Building filters by string concatenation with user input.'
  ],
  exercise: 'Choose Python or Node.js and write a module with three functions for a course platform: enroll(studentId, courseId) that inserts an enrollment and returns "already enrolled" on a duplicate (unique index on both fields), completeLesson(studentId, courseId, lessonId) using $addToSet, and progressReport(courseId) that runs an aggregation returning average progress. Include the client setup and error handling.',
  mini: 'In the Practice Lab, write the mongosh version of the progressReport pipeline from the exercise using a small enrollments collection you insert first, so you know the driver code will send a correct pipeline.',
  takeaways: [
    'Drivers handle connections, pooling, BSON conversion, retries and server selection.',
    'Create one client per application and keep the connection string out of code.',
    'Filters, updates and pipelines are the same documents in every language.',
    'Node.js find takes options: put projections in { projection }.',
    'Map BSON types (dates, Decimal128, ObjectId) deliberately in each language.',
    'Handle specific errors and size connection pools for all application instances.'
  ],
  quickRef: [
    'Python: MongoClient(os.environ["MONGODB_URI"])["db"]["coll"].find_one({...})',
    'Node.js: await client.db("db").collection("c").find(f, { projection }).toArray()',
    'Java: MongoClients.create(uri).getDatabase("db").getCollection("c").find(eq("f", v))',
    'Duplicate key: DuplicateKeyError (Python) · err.code === 11000 (Node.js)',
    'session.withTransaction(async () => { ..., { session } })'
  ],
  refs: [
    ['PyMongo documentation', 'https://www.mongodb.com/docs/languages/python/pymongo-driver/current/'],
    ['Node.js driver documentation', 'https://www.mongodb.com/docs/drivers/node/current/'],
    ['Java sync driver documentation', 'https://www.mongodb.com/docs/drivers/java/sync/current/'],
    ['Connection pool overview', 'https://www.mongodb.com/docs/manual/administration/connection-pool-overview/'],
    ['Retryable writes', 'https://www.mongodb.com/docs/manual/core/retryable-writes/']
  ],
  quiz: [
    ['How many MongoClient objects should a web application normally create?', ['One per request', 'One per application process, shared by all requests', 'One per query', 'One per collection'], 1, 'The client owns the connection pool; reuse it.'],
    ['In the Node.js driver, how do you pass a projection to find?', ['find(filter, { title: 1 })', 'find(filter, { projection: { title: 1 } })', 'find(filter).fields({ title: 1 })', 'Projections are not supported'], 1, 'The second argument is an options object.'],
    ['Which PyMongo exception signals a unique index violation?', ['OperationFailure only', 'DuplicateKeyError', 'ValueError', 'KeyError'], 1, 'DuplicateKeyError (a subclass of OperationFailure, code 11000).'],
    ['Why is ObjectId a problem when returning JSON from an API?', ['It is too long', 'It is not JSON-serializable by default and must be converted, for example with str()', 'It changes every time', 'It contains the password'], 1, 'Convert it to a string or use Extended JSON helpers.'],
    ['With 20 app instances each using maxPoolSize 100, how many connections can be opened at most?', ['100', '120', '2,000', '20'], 2, 'Pool size multiplied by instances: plan this against the cluster limit.']
  ],

  skills: ['Connect from Python, Node.js and Java', 'Write CRUD and aggregations in code', 'Handle types and errors', 'Manage client lifecycle and pools'],
  prereq: ['Modules 03 to 07: CRUD and aggregation in mongosh', 'Basic Python, JavaScript or Java'],
  analogy: 'A driver is like a translator with a team of couriers. You speak your own language (Python, JavaScript, Java); the translator turns your request into MongoDB\'s language (BSON), a courier from a shared team (the connection pool) carries it to the right office (server selection), and the reply comes back translated into your language.',
  why: 'Every MongoDB job involves application code. Employers expect you to connect safely, reuse clients, handle errors and avoid classic mistakes such as one client per request. Coding interviews often ask you to write a small data access layer with a driver.',
  workflow: {
    title: 'An API request using a driver',
    nodes: [
      ['start', 'App start', 'Create one MongoClient', 'MongoClient(MONGODB_URI)', 'Shared pool', 'Connections are opened and monitored.'],
      ['request', 'Request', 'A user calls an endpoint', 'GET /books?category=Tech', 'Parameters', 'Input is validated and converted to the right types.'],
      ['build', 'Build query', 'Create filter and options', '{ category: "Tech" }, projection', 'Driver call', 'The same documents as in mongosh.'],
      ['execute', 'Execute', 'Driver picks a server and a pooled connection', 'find → cursor', 'BSON batches', 'Retries and failover are handled by the driver.'],
      ['convert', 'Convert', 'BSON becomes native objects', 'dict / object / Document', 'Data in your language', 'Convert ObjectId and decimals for JSON.'],
      ['respond', 'Respond', 'Return JSON and release the connection', '200 OK', 'Response', 'The connection goes back to the pool for the next request.']
    ],
    explanation: 'The client is created once; each request only builds a query, borrows a pooled connection, converts the result and returns it. This keeps latency low and connection counts under control.'
  },
  caseStudy: {
    title: 'Returning only public fields from a PyMongo API',
    problem: 'A security review found that a Flask endpoint returned users\' password hashes and internal flags in its JSON.',
    data: 'The endpoint ran users.find_one({"_id": user_id}) and returned the whole dictionary, after converting ObjectId with a custom encoder.',
    steps: ['The team added an explicit projection: {"_id": 1, "name": 1, "avatar": 1}.', 'They wrote a to_public(user) function that builds the response from allowed fields only, converting _id with str().', 'They added a test asserting that "password_hash" never appears in any API response.', 'They moved the client creation to application start-up, which also fixed slow first requests.'],
    result: 'No sensitive fields appear in responses, and payload size dropped by about 70 percent.',
    limitations: 'Every new endpoint must follow the same pattern; the team added a code review checklist item for projections.'
  },
  exercises: [
    { title: 'Projection in Node.js', objective: 'Spot the driver difference.', problem: 'Which Node.js call returns only the title field (and _id)?', options: ['find({}, { title: 1 })', 'find({}, { projection: { title: 1 } })', 'find({ title: 1 })', 'find().title()'], answer: 1, hints: ['The second argument holds options.'], solution: ['find({}, { projection: { title: 1 } })'], explanation: 'In mongosh the projection is the second argument; in the Node.js driver it is an option.' },
    { title: 'Total connections', objective: 'Size connection pools.', problem: 'Five application servers each use maxPoolSize 50. What is the maximum number of connections they can open?', answer: 250, hints: ['Multiply.'], solution: ['5 × 50 = 250'], explanation: 'Plan pool sizes against the server\'s connection limit.' },
    { title: 'Error code', objective: 'Recall the duplicate key code.', problem: 'What numeric error code does MongoDB use for a duplicate key?', answer: 11000, hints: ['It appears as E11000 in messages.'], solution: ['11000'], explanation: 'Check err.code === 11000 in Node.js or catch DuplicateKeyError in Python.' },
    { title: 'Name the method', type: 'Short answer', objective: 'Recall PyMongo naming.', problem: 'What is the PyMongo method name for counting documents that match a filter?', accept: ['count_documents', 'count_documents()', 'collection.count_documents'], keywords: ['count_documents'], hints: ['PyMongo uses snake_case.'], solution: ['count_documents'], explanation: 'mongosh countDocuments becomes count_documents in Python.' }
  ],
  checks: [
    ['Where should the connection string live?', ['In the source code', 'In an environment variable or secret manager', 'In the database', 'In a comment'], 1, 'Keep credentials out of code and version control.'],
    ['What does a driver do after a primary fails over?', ['Crashes the app', 'Discovers the new primary and retries eligible operations', 'Waits for a manual restart', 'Switches to read-only forever'], 1, 'Server discovery and retryable writes handle most failovers.'],
    ['Why use builders such as Filters.eq in Java?', ['They are faster at runtime', 'They produce correct BSON with checked method names and avoid string concatenation', 'They are required by the server', 'They encrypt filters'], 1, 'Builders catch mistakes at compile time and prevent injection.']
  ],
  cheat: ['One client per app · URI from env', 'PyMongo: insert_one · find · update_many · count_documents', 'Node.js: await · { projection } · for await cursors · err.code 11000', 'Java: MongoClients.create · Filters · Updates · Projections · toJson()', 'withTransaction · maxPoolSize × instances'],
  next: 'Module 13 builds REST APIs on MongoDB: designing endpoints from collections, a complete course API, input validation at the boundary, mapping database errors to HTTP status codes, pagination, idempotency and transactional order placement.'
};
