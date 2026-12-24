export default {
  n: 13,
  title: 'REST APIs and Application Projects',
  description: 'Building a production-style REST API on MongoDB with Node.js and Express: designing endpoints from collections, one shared client, listing with filters, projections and pagination, reading by id, creating with input validation, partial updates without mass assignment, soft deletes, mapping database errors to HTTP status codes, NoSQL injection, idempotency keys, transactional order placement and atomic progress tracking.',
  intro: "Most MongoDB code in the real world sits behind an API. A React or mobile app calls GET /courses, POST /enrollments or PATCH /profile, and the API translates each call into a MongoDB query, checks the input, handles errors and returns JSON. Getting this layer right is what turns database knowledge into a working product.\n\nA good API is predictable and safe. It returns the same shape every time, uses the right HTTP status codes (201 for created, 404 for not found, 409 for a duplicate), never trusts input from the client, never leaks internal fields or error details, and behaves correctly when a request is retried or two requests arrive at once.\n\nIn this module you will build a course API step by step with Node.js, Express and the official driver, using everything from the earlier modules: projections, range pagination, unique indexes, validation, conditional updates, idempotency and transactions. The JavaScript runs on your own computer; each section also shows the MongoDB operation in mongosh so you can test the database logic in the Practice Lab.",
  objectives: [
    'Design REST endpoints around collections and access patterns.',
    'Structure an Express application with one shared MongoDB client.',
    'Implement list, get, create, update and delete endpoints with correct status codes.',
    'Validate input at the API boundary and prevent NoSQL injection and mass assignment.',
    'Map MongoDB errors to HTTP responses and make POST requests idempotent.',
    'Use transactions and atomic updates for orders and learning progress.'
  ],
  terms: [
    ['REST', 'An API style where URLs name resources and HTTP methods (GET, POST, PATCH, DELETE) act on them.'],
    ['Endpoint', 'One method and URL, such as GET /courses/:id.'],
    ['Status code', 'The number in an HTTP response that tells the client what happened (200, 201, 400, 404, 409, 500).'],
    ['Express', 'A minimal web framework for Node.js.'],
    ['Middleware', 'A function that runs before route handlers, for example to parse JSON or check authentication.'],
    ['Input validation', 'Checking that request data has the right fields, types and ranges before using it.'],
    ['Mass assignment', 'A bug where a client can set any field (such as role: "admin") by sending it in the body.'],
    ['NoSQL injection', 'An attack where operators such as { "$ne": null } are sent in place of plain values.'],
    ['Idempotency key', 'A unique id sent with a request so that retrying it has no extra effect.'],
    ['Soft delete', 'Marking a document as deleted instead of removing it.'],
    ['Cursor pagination', 'Returning a token for the next page based on the last item (range pagination).'],
    ['Zod', 'A popular TypeScript/JavaScript library for validating request data.']
  ],
  diagramTitle: 'The layers of a MongoDB-backed API',
  ascii: '  client (React / mobile)\n      │  HTTP + JSON\n      ▼\n  ┌─ Express ───────────────────────────────────────────┐\n  │ middleware: JSON parsing · auth · rate limit          │\n  │ route: validate input (types, ranges, allowed fields) │\n  │ service: build filter / update / pipeline             │\n  │ driver: one shared MongoClient (pool)                 │\n  │ errors: duplicate → 409 · not found → 404 · ... → 5xx │\n  └───────────────────────────────────────────────────────┘\n      │  BSON\n      ▼\n  MongoDB: indexes · validators · unique keys · transactions',
  diagramExplain: 'Each layer has one job. The route validates and shapes input, the service builds MongoDB operations, the driver executes them, and an error handler turns database errors into clear HTTP responses. MongoDB itself is the last line of defense with validators and unique indexes.',
  sections: [
    {
      h: '1. Designing endpoints from collections',
      t: "Start with the resources (courses, enrollments, orders) and the operations the client needs. Each endpoint should map to one efficient MongoDB operation, ideally backed by an index. Nested URLs express ownership (the enrollments of a student), and query parameters express filters and pages.\n\nWrite this table before writing code. It doubles as documentation for the frontend team.",
      table: [
        ['Endpoint', 'MongoDB operation', 'Index'],
        ['GET /courses?level=&after=', 'find + sort + limit (range pagination)', '{ level: 1, _id: 1 }'],
        ['GET /courses/:id', 'findOne({ _id })', '_id (automatic)'],
        ['POST /courses', 'insertOne', 'unique { slug: 1 }'],
        ['PATCH /courses/:id', 'updateOne({ _id, version }, { $set })', '_id'],
        ['DELETE /courses/:id', 'updateOne($set deletedAt) (soft delete)', '_id'],
        ['POST /enrollments', 'insertOne (unique student + course)', 'unique { studentId: 1, courseId: 1 }'],
        ['POST /orders', 'transaction: reserve stock + insert order', 'unique { idempotencyKey: 1 }']
      ]
    },
    {
      h: '2. Project structure and one shared client',
      t: "Create the MongoClient once, when the server starts, and pass the database handle to the routes. Create indexes at start-up as well (createIndex does nothing if the index already exists). Use express.json() to parse request bodies, and close the client on shutdown signals.\n\nKeep secrets in environment variables: MONGODB_URI for the database and PORT for the server.",
      code: '// app.js\nimport express from "express";\nimport { MongoClient } from "mongodb";\n\nconst client = new MongoClient(process.env.MONGODB_URI);\nconst db = client.db("learning");\nconst courses = db.collection("courses");\n\nawait courses.createIndex({ slug: 1 }, { unique: true });\nawait courses.createIndex({ level: 1, _id: 1 });\n\nconst app = express();\napp.use(express.json({ limit: "100kb" }));\napp.use("/courses", coursesRouter(courses));\napp.use(errorHandler);\n\nconst server = app.listen(process.env.PORT || 3000);\nprocess.on("SIGTERM", async () => { server.close(); await client.close(); });',
      lang: 'javascript'
    },
    {
      h: '3. Listing with filters, projection and pagination',
      t: "A list endpoint reads filters from the query string, converts them to the right types, returns only the fields the screen needs and pages with a range condition (Module 03). Cap the page size so a client cannot request a million documents. Return a nextCursor the client sends back to get the following page.\n\nThe mongosh version underneath is exactly what the handler sends for level=beginner, the second page, with a page size of 2.",
      code: 'router.get("/", async (req, res, next) => {\n  try {\n    const limit = Math.min(Number(req.query.limit) || 20, 50);\n    const filter = { deletedAt: { $exists: false } };\n    if (typeof req.query.level === "string") filter.level = req.query.level;\n    if (req.query.after) filter._id = { $gt: req.query.after };\n    const items = await courses.find(filter, { projection: { title: 1, level: 1, price: 1 } })\n      .sort({ _id: 1 }).limit(limit).toArray();\n    const nextCursor = items.length === limit ? items[items.length - 1]._id : null;\n    res.json({ items, nextCursor });\n  } catch (err) { next(err); }\n});',
      lang: 'javascript'
    },
    {
      h: '4. The same list query in mongosh',
      t: "Testing the query in the shell first saves time: if the documents, filter and sort are right here, only the HTTP wrapping can be wrong. Course ids are readable slugs, so range pagination on _id works naturally.",
      code: 'use learning\ndb.courses.insertMany([\n  { _id: "html-basics", title: "HTML Basics", level: "beginner", price: 0 },\n  { _id: "java-core", title: "Core Java", level: "beginner", price: 299 },\n  { _id: "mongodb", title: "MongoDB", level: "beginner", price: 299 },\n  { _id: "system-design", title: "System Design", level: "advanced", price: 399 }\n])\n// page 1\ndb.courses.find({ level: "beginner", deletedAt: { $exists: false } }, { title: 1, price: 1 }).sort({ _id: 1 }).limit(2)\n// page 2: the client sent after=java-core\ndb.courses.find({ level: "beginner", deletedAt: { $exists: false }, _id: { $gt: "java-core" } }, { title: 1, price: 1 }).sort({ _id: 1 }).limit(2)',
      run: true
    },
    {
      h: '5. Reading one document by id',
      t: "GET /courses/:id returns one document or 404. If your ids are ObjectIds, check the format first with ObjectId.isValid(id) and return 400 for a malformed id; otherwise new ObjectId(id) throws and becomes a confusing 500. Exclude internal fields with a projection, and treat soft-deleted documents as not found.",
      code: 'import { ObjectId } from "mongodb";\n\nrouter.get("/:id", async (req, res, next) => {\n  try {\n    const course = await courses.findOne(\n      { _id: req.params.id, deletedAt: { $exists: false } },\n      { projection: { internalNotes: 0 } }\n    );\n    if (!course) return res.status(404).json({ error: "Course not found" });\n    res.json(course);\n  } catch (err) { next(err); }\n});\n\n// with ObjectId keys:\n// if (!ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid id" });\n// const doc = await coll.findOne({ _id: new ObjectId(id) });',
      lang: 'javascript'
    },
    {
      h: '6. Creating documents with validation',
      t: "Never insert req.body directly. Validate it against a schema that lists the allowed fields, their types and ranges, and build the document from the validated values. Zod returns a typed object or a list of problems you can send back with status 400. Then insert, and return 201 with the new resource.\n\nA unique index on slug turns a duplicate into error code 11000, which the error handler maps to 409 Conflict.",
      code: 'import { z } from "zod";\n\nconst CourseInput = z.object({\n  slug: z.string().regex(/^[a-z0-9-]{3,50}$/),\n  title: z.string().min(3).max(100),\n  level: z.enum(["beginner", "intermediate", "advanced"]),\n  price: z.number().int().min(0)\n}).strict(); // unknown fields are rejected\n\nrouter.post("/", async (req, res, next) => {\n  const parsed = CourseInput.safeParse(req.body);\n  if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });\n  try {\n    const { slug, ...rest } = parsed.data;\n    const doc = { _id: slug, ...rest, version: 1, createdAt: new Date() };\n    await courses.insertOne(doc);\n    res.status(201).location(`/courses/${slug}`).json(doc);\n  } catch (err) { next(err); }\n});',
      lang: 'javascript'
    },
    {
      h: '7. Partial updates without mass assignment',
      t: "PATCH changes only the fields the client sends, but only fields it is allowed to change. If you pass req.body straight into $set, a client can send { \"role\": \"admin\" } or { \"price\": 0 } and you will save it: that is mass assignment. Validate the body with a schema of editable fields, then build $set from the result.\n\nCombine this with optimistic concurrency (Module 11): the client sends the version it edited, the filter includes it, and matchedCount 0 means either not found (404) or edited by someone else (409).",
      code: 'const CoursePatch = z.object({ title: z.string().min(3).max(100).optional(), price: z.number().int().min(0).optional() }).strict();\n\nrouter.patch("/:id", async (req, res, next) => {\n  const parsed = CoursePatch.safeParse(req.body.changes);\n  const version = Number(req.body.version);\n  if (!parsed.success || !Number.isInteger(version)) return res.status(400).json({ error: "Invalid input" });\n  try {\n    const r = await courses.updateOne(\n      { _id: req.params.id, version, deletedAt: { $exists: false } },\n      { $set: { ...parsed.data, updatedAt: new Date() }, $inc: { version: 1 } }\n    );\n    if (r.matchedCount === 0) {\n      const exists = await courses.countDocuments({ _id: req.params.id, deletedAt: { $exists: false } });\n      return res.status(exists ? 409 : 404).json({ error: exists ? "Edited by someone else, reload" : "Course not found" });\n    }\n    res.json({ ok: true, version: version + 1 });\n  } catch (err) { next(err); }\n});',
      lang: 'javascript'
    },
    {
      h: '8. NoSQL injection: never trust value types',
      t: "Express parses JSON bodies into objects, so a client can send an object where you expect a string. A login handler that runs findOne({ email: req.body.email, password: req.body.password }) can be fooled with { \"password\": { \"$ne\": null } }: the filter now means \"any password that is not null\" and matches the user. The mongosh example shows the attack working.\n\nThe fix is to validate types (z.string() rejects objects), never compare plain-text passwords (store a bcrypt or argon2 hash and verify it in code), and reject keys that start with $ in user input.",
      code: 'use learning\ndb.users.insertOne({ email: "asha@example.com", password: "s3cret-from-a-bad-old-design", role: "student" })\n// what an attacker sends as the password field:\nconst body = { email: "asha@example.com", password: { $ne: null } }\ndb.users.findOne({ email: body.email, password: body.password }, { _id: 0, email: 1, role: 1 })\n// the safe version checks the type first\nconst safe = typeof body.password === "string" ? db.users.findOne({ email: body.email, password: body.password }) : "rejected: password must be a string"\nsafe',
      run: true
    },
    {
      h: '9. Mapping database errors to HTTP responses',
      t: "Put error translation in one Express error handler. Expected database errors become clear 4xx responses; anything unexpected becomes a 500 with a generic message, while the details go to your logs. Never send stack traces or raw driver messages to clients: they reveal collection names, index names and sometimes data.",
      code: 'import { MongoServerError, MongoServerSelectionError } from "mongodb";\n\nexport function errorHandler(err, req, res, next) {\n  if (err instanceof MongoServerError && err.code === 11000) return res.status(409).json({ error: "Already exists" });\n  if (err instanceof MongoServerError && err.code === 121) return res.status(400).json({ error: "Data failed validation" });\n  if (err instanceof MongoServerSelectionError) return res.status(503).json({ error: "Service temporarily unavailable" });\n  console.error(err); // full details only in server logs\n  res.status(500).json({ error: "Something went wrong" });\n}',
      lang: 'javascript',
      table: [
        ['Situation', 'MongoDB signal', 'HTTP status'],
        ['Bad input', 'Rejected by your validation before MongoDB', '400 Bad Request'],
        ['Not found', 'findOne returns null / matchedCount 0', '404 Not Found'],
        ['Duplicate', 'MongoServerError code 11000', '409 Conflict'],
        ['Edited by someone else', 'Version mismatch, matchedCount 0', '409 Conflict'],
        ['Breaks a validator', 'MongoServerError code 121', '400 or 422'],
        ['Database unreachable', 'MongoServerSelectionError', '503 Service Unavailable']
      ]
    },
    {
      h: '10. Idempotent order creation',
      t: "A customer taps \"Pay\" and the network drops. The app retries. Without protection, the customer is charged twice. The client generates a unique Idempotency-Key header per order attempt; the API stores it on the order with a unique index. A retry hits error 11000, and the API looks up and returns the original order instead of creating a new one.",
      code: 'router.post("/orders", async (req, res, next) => {\n  const key = req.get("Idempotency-Key");\n  if (!key || key.length > 100) return res.status(400).json({ error: "Idempotency-Key header required" });\n  try {\n    const order = { ...buildOrder(req.body), idempotencyKey: key, createdAt: new Date() };\n    await orders.insertOne(order);\n    res.status(201).json(order);\n  } catch (err) {\n    if (err instanceof MongoServerError && err.code === 11000) {\n      const original = await orders.findOne({ idempotencyKey: key });\n      return res.status(200).json(original); // same result as the first attempt\n    }\n    next(err);\n  }\n});',
      lang: 'javascript'
    },
    {
      h: '11. Reserving stock and inserting the order together',
      t: "Placing an order changes two collections: it reduces stock on each book and inserts the order. Both must happen or neither (Module 11). In the API, run them in session.withTransaction, check each conditional update, and throw to abort when stock is insufficient; the handler turns that into 409 \"out of stock\".\n\nThe mongosh version runs the same logic in the Practice Lab. City Walks is sold out, so the order is rejected and the two copies of Python Basics reserved earlier in the same transaction are released again: its stock is still 12 and no order is inserted.",
      code: 'use bookstore\nconst s = db.getMongo().startSession()\nconst sdb = s.getDatabase("bookstore")\nconst items = [ { bookId: 3, qty: 2, price: 40 }, { bookId: 2, qty: 1, price: 15 } ]\nlet result = "placed"\ns.startTransaction()\nfor (const it of items) {\n  const r = sdb.books.updateOne({ _id: it.bookId, stock: { $gte: it.qty } }, { $inc: { stock: -it.qty } })\n  if (r.modifiedCount !== 1) result = "out of stock: book " + it.bookId\n}\nif (result === "placed") { sdb.orders.insertOne({ _id: 400, customerId: "c2", items, total: 95, status: "paid" }); s.commitTransaction() }\nelse s.abortTransaction()\nresult\ndb.books.find({ _id: { $in: [2, 3] } }, { _id: 0, title: 1, stock: 1 })\ndb.orders.countDocuments({ _id: 400 })',
      run: true
    },
    {
      h: '12. Tracking learning progress atomically',
      t: "A learning platform's most frequent write is \"lesson completed\". One updateOne can do everything atomically: add the lesson to the completed set with $addToSet (so double clicks do not count twice), record the time of the last activity, and keep a counter in step only when the lesson was new. Putting the lesson id in the filter with $ne makes the counter increment exactly once per lesson.\n\nThis pattern (condition in the filter, several operators in one update) appears in almost every real MongoDB application.",
      code: 'use learning\ndb.enrollments.insertOne({ _id: "s1:mongodb", studentId: "s1", courseId: "mongodb", completed: [], completedCount: 0 })\nfunction complete(lesson) {\n  return db.enrollments.updateOne(\n    { _id: "s1:mongodb", completed: { $ne: lesson } },\n    { $addToSet: { completed: lesson }, $inc: { completedCount: 1 }, $set: { lastLesson: lesson } }\n  ).modifiedCount\n}\nprint(complete(1), complete(2), complete(2))\ndb.enrollments.findOne({}, { _id: 0, completed: 1, completedCount: 1, lastLesson: 1 })',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Build and test the enrollments API',
    steps: [
      ['Create the project and install the packages.', 'mkdir course-api && cd course-api\nnpm init -y\nnpm install express mongodb zod\n# add "type": "module" to package.json to use import syntax', 'Express serves HTTP, mongodb is the official driver and zod validates input.'],
      ['Write the enroll endpoint with a unique index on student and course.', 'await enrollments.createIndex({ studentId: 1, courseId: 1 }, { unique: true });\n\nconst EnrollInput = z.object({ studentId: z.string().min(1), courseId: z.string().min(1) }).strict();\n\napp.post("/enrollments", async (req, res, next) => {\n  const p = EnrollInput.safeParse(req.body);\n  if (!p.success) return res.status(400).json({ error: "Invalid input" });\n  try {\n    const doc = { ...p.data, completed: [], completedCount: 0, enrolledAt: new Date() };\n    await enrollments.insertOne(doc);\n    res.status(201).json(doc);\n  } catch (err) { next(err); } // 11000 → 409 in the error handler\n});', 'The unique index makes double enrollment impossible, even with two simultaneous requests.'],
      ['Test it with curl: the first request returns 201, the repeat returns 409.', 'curl -i -X POST localhost:3000/enrollments -H "Content-Type: application/json" -d \'{"studentId":"s1","courseId":"mongodb"}\'\ncurl -i -X POST localhost:3000/enrollments -H "Content-Type: application/json" -d \'{"studentId":"s1","courseId":"mongodb"}\'', 'Check the status line of each response: HTTP/1.1 201 Created, then HTTP/1.1 409 Conflict.'],
      ['Try an injection attempt and confirm it is rejected with 400.', 'curl -i -X POST localhost:3000/enrollments -H "Content-Type: application/json" -d \'{"studentId":{"$ne":null},"courseId":"mongodb"}\'', 'z.string() refuses the object, so the operator never reaches MongoDB.'],
      ['Check the database logic in the Practice Lab.', 'use learning\ndb.enrollments.createIndex({ studentId: 1, courseId: 1 }, { unique: true })\ndb.enrollments.insertOne({ studentId: "s1", courseId: "mongodb" })\ndb.enrollments.countDocuments()', 'This is the operation behind a successful POST /enrollments.', true]
    ]
  },
  examples: [
    {
      title: 'Soft delete and hide deleted documents',
      code: 'use learning\ndb.courses.insertMany([ { _id: "a", title: "A" }, { _id: "b", title: "B" } ])\ndb.courses.updateOne({ _id: "a", deletedAt: { $exists: false } }, { $set: { deletedAt: ISODate("2026-03-10T00:00:00Z") } })\ndb.courses.find({ deletedAt: { $exists: false } }, { title: 1 })',
      run: true,
      explanation: 'DELETE /courses/a sets deletedAt and returns 204. Every read filters deleted documents out, and an admin can restore them.'
    },
    {
      title: 'Atomic "like" toggle that cannot double count',
      code: 'use learning\ndb.posts.insertOne({ _id: 1, likes: 0, likedBy: [] })\ndb.posts.updateOne({ _id: 1, likedBy: { $ne: "s1" } }, { $addToSet: { likedBy: "s1" }, $inc: { likes: 1 } })\ndb.posts.updateOne({ _id: 1, likedBy: { $ne: "s1" } }, { $addToSet: { likedBy: "s1" }, $inc: { likes: 1 } })\ndb.posts.findOne({ _id: 1 })',
      run: true,
      explanation: 'The second request matches nothing because s1 already liked the post, so likes stays 1. For posts with millions of likes, store likes in their own collection instead.'
    },
    {
      title: 'Search endpoint query with a safe regular expression',
      code: 'use bookstore\nconst q = "python"\nconst safe = q.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")\ndb.books.find({ title: { $regex: "^" + safe, $options: "i" } }, { _id: 0, title: 1 }).limit(5)',
      run: true,
      explanation: 'Escape user input before building a regular expression, or characters such as .* can create slow or unexpected matches. For real search, use Atlas Search (Module 14).'
    },
    {
      title: 'Course progress report for a dashboard endpoint',
      code: 'use learning\ndb.enrollments.insertMany([\n  { studentId: "s1", courseId: "mongodb", completedCount: 15 },\n  { studentId: "s2", courseId: "mongodb", completedCount: 6 },\n  { studentId: "s3", courseId: "mongodb", completedCount: 0 }\n])\ndb.enrollments.aggregate([\n  { $match: { courseId: "mongodb" } },\n  { $group: { _id: "$courseId", students: { $sum: 1 }, avgLessons: { $avg: "$completedCount" }, finished: { $sum: { $cond: [ { $gte: ["$completedCount", 15] }, 1, 0 ] } } } }\n])',
      run: true,
      explanation: 'GET /courses/mongodb/stats can return this document directly. For large courses, precompute it with $merge (Module 08).'
    }
  ],
  best: [
    'Design endpoints from access patterns and back each one with an index.',
    'Create one MongoClient at start-up and indexes at deployment or start-up.',
    'Validate every request body and query parameter with a schema; reject unknown fields.',
    'Build $set from validated fields only; never pass req.body to MongoDB directly.',
    'Translate database errors in one error handler and log details server-side.',
    'Use idempotency keys for payments and orders, and transactions for multi-collection writes.'
  ],
  mistakes: [
    'Inserting or updating with req.body as is (mass assignment).',
    'Comparing user input directly in filters, allowing { "$ne": null } injection.',
    'Returning raw error messages and stack traces to clients.',
    'Unbounded list endpoints without a maximum page size.',
    'Creating a MongoClient inside each route handler.'
  ],
  exercise: 'Extend the course API with: GET /students/:id/enrollments (with course titles via $lookup and range pagination), POST /enrollments/:id/lessons/:lessonId/complete (the atomic progress update from section 12, returning 404, 200 or 409 as appropriate) and DELETE /enrollments/:id as a soft delete. Write the route code and the matching mongosh commands.',
  mini: 'In the Practice Lab, reproduce the injection problem from section 8 with your own users collection, then write the version that checks types and prove it rejects the attack.',
  takeaways: [
    'Each endpoint should map to one efficient, indexed MongoDB operation.',
    'Share one client; validate input at the boundary; build documents from validated data.',
    'Status codes communicate outcomes: 201, 400, 404, 409, 503.',
    'Type validation and password hashing defeat NoSQL injection.',
    'Idempotency keys and unique indexes make retries safe.',
    'Transactions and single atomic updates keep orders and progress correct.'
  ],
  quickRef: [
    'app.use(express.json()) · one MongoClient · createIndex at start-up',
    'find(filter, { projection }).sort({ _id: 1 }).limit(min(n, 50)) → nextCursor',
    'zod: z.object({...}).strict() · safeParse → 400 on failure',
    'updateOne({ _id, version }, { $set: validated, $inc: { version: 1 } }) → 404 / 409',
    '11000 → 409 · 121 → 400 · server selection → 503 · Idempotency-Key + unique index'
  ],
  refs: [
    ['Node.js driver: CRUD operations', 'https://www.mongodb.com/docs/drivers/node/current/crud/'],
    ['Node.js driver: transactions', 'https://www.mongodb.com/docs/drivers/node/current/crud/transactions/'],
    ['Express documentation', 'https://expressjs.com/en/guide/routing.html'],
    ['OWASP: Injection prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html'],
    ['MDN: HTTP response status codes', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status']
  ],
  quiz: [
    ['Which status code fits a duplicate key error on POST?', ['200', '404', '409', '500'], 2, '409 Conflict says the resource already exists.'],
    ['What is mass assignment?', ['Inserting many documents at once', 'Letting clients set any field by passing the request body straight to $set or insertOne', 'Assigning indexes', 'A bulk write'], 1, 'Validate and whitelist fields before writing.'],
    ['What does the body { "password": { "$ne": null } } try to do in an unsafe login query?', ['Reset the password', 'Match any user whose password is not null', 'Delete the user', 'Nothing'], 1, 'It injects an operator in place of a value.'],
    ['How should a retried POST /orders with the same Idempotency-Key behave?', ['Create a second order', 'Return the original order', 'Return 500', 'Delete the first order'], 1, 'The unique key detects the retry and the original result is returned.'],
    ['Where should database error details be shown?', ['In the API response', 'In server logs only', 'In the browser console', 'Nowhere'], 1, 'Clients get a generic message; logs keep the details.']
  ],

  skills: ['Design REST endpoints', 'Build an Express + MongoDB API', 'Validate input and prevent injection', 'Handle errors, retries and transactions'],
  prereq: ['Module 11: transactions and idempotency', 'Module 12: the Node.js driver'],
  analogy: 'An API is like the counter at a bank branch. Customers never walk into the vault (the database). The cashier checks the slip (validation), refuses forged slips (injection), records each slip number so the same slip is never paid twice (idempotency) and gives clear answers: done, not found, or already processed (status codes).',
  why: 'Backend and full-stack roles are mostly about building APIs on databases. MERN and similar stacks are very common in Indian startups and service companies, and interviews often include a take-home assignment to build exactly this kind of API.',
  workflow: {
    title: 'Handling one API request',
    nodes: [
      ['receive', 'Receive', 'Express parses the request', 'POST /enrollments + JSON', 'Raw input', 'Body and parameters arrive as untrusted data.'],
      ['validate', 'Validate', 'Check fields, types and ranges', 'zod schema, strict', 'Clean input or 400', 'Bad input never reaches MongoDB.'],
      ['build', 'Build operation', 'Create document, filter or pipeline', 'insertOne({ studentId, courseId })', 'MongoDB call', 'Only validated values are used.'],
      ['execute', 'Execute', 'Driver runs it with the shared client', 'unique index check', 'Result or error', 'Indexes, validators and transactions enforce rules.'],
      ['map', 'Map result', 'Translate to HTTP', '201 / 404 / 409', 'Status + JSON', 'One error handler keeps responses consistent.'],
      ['respond', 'Respond and log', 'Send the response, log details', 'res.json(...)', 'Client update', 'Clients get clear answers; logs keep the details.']
    ],
    explanation: 'Every request passes the same gates: parse, validate, build, execute, map and respond. Keeping these steps separate makes the API safe, consistent and easy to test.'
  },
  caseStudy: {
    title: 'Double charges after flaky mobile networks',
    problem: 'A course marketplace saw about 30 duplicate orders a week, each one a support ticket and a refund.',
    data: 'The mobile app retried POST /orders after a timeout. The API created a new order on every request.',
    steps: ['The app started generating a UUID Idempotency-Key per checkout attempt and sending it with every retry.', 'The API stored the key on the order with a unique index and returned the original order on error 11000.', 'Stock reservation and order insertion moved into one transaction, so a failed attempt left no partial changes.', 'They added an automated test that sends the same request twice in parallel.'],
    result: 'Duplicate orders dropped to zero, and related support tickets disappeared.',
    limitations: 'Keys are kept for 30 days with a TTL index; a retry after that would be treated as a new order, which never happens in practice.'
  },
  exercises: [
    { title: 'Pick the status code', objective: 'Map outcomes to HTTP.', problem: 'GET /courses/unknown-slug finds no document. Which status should the API return?', options: ['200 with null', '404 Not Found', '409 Conflict', '500 Internal Server Error'], answer: 1, hints: ['The resource does not exist.'], solution: ['404 Not Found'], explanation: 'findOne returned null, so the resource was not found.' },
    { title: 'Page size cap', objective: 'Apply a safe limit.', problem: 'The handler uses Math.min(Number(req.query.limit) || 20, 50). What limit is used when a client sends limit=1000?', answer: 50, hints: ['Math.min picks the smaller value.'], solution: ['50'], explanation: 'Capping the page size protects the database from huge requests.' },
    { title: 'Completed count', objective: 'Trace the atomic progress update.', problem: 'complete(1), complete(2) and complete(2) run in that order on a fresh enrollment (section 12). What is completedCount afterwards?', answer: 2, hints: ['The filter has completed: { $ne: lesson }.'], solution: ['2: the second complete(2) matches nothing.'], explanation: 'The condition in the filter makes the counter increase once per lesson.' },
    { title: 'Name the header', type: 'Short answer', objective: 'Recall the retry-safety technique.', problem: 'What do we call the unique value a client sends with a POST so that retries do not create duplicates?', accept: ['idempotency key', 'idempotency-key', 'an idempotency key', 'Idempotency-Key header'], keywords: ['idempotency'], hints: ['Idempotent means repeating has no extra effect.'], solution: ['An idempotency key (for example the Idempotency-Key header).'], explanation: 'Store it with a unique index and return the original result on a duplicate.' }
  ],
  checks: [
    ['Why should z.object(...).strict() be used for request bodies?', ['It makes requests faster', 'It rejects unknown fields, preventing mass assignment', 'It encrypts data', 'It creates indexes'], 1, 'Only known, allowed fields pass through.'],
    ['Which error should map to 503?', ['Duplicate key', 'Server selection timeout (database unreachable)', 'Validation failure', 'Not found'], 1, 'The service is temporarily unavailable.'],
    ['Why put completed: { $ne: lesson } in the progress update filter?', ['To speed up the query', 'So the counter increments only when the lesson is new', 'To delete duplicates', 'It is required by $addToSet'], 1, 'The condition and the change happen atomically.']
  ],
  cheat: ['Endpoint → one indexed operation', 'One client · express.json() · createIndex at start-up', 'Validate (zod strict) → build → execute → map errors', '11000 → 409 · 121 → 400 · null → 404 · 503 when unreachable', 'Idempotency-Key + unique index · withTransaction for orders'],
  next: 'Module 14 prepares you for production: authentication and role-based access control, TLS and encryption, network access, auditing, backups and restores, monitoring and profiling, Atlas features including Atlas Search and Vector Search, and an operations checklist.'
};
