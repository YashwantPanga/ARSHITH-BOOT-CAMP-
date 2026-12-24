export default {
  n: 5,
  title: 'Updates, Deletes and Bulk Operations',
  description: 'Changing documents with updateOne and updateMany, field operators ($set, $unset, $inc, $mul, $min, $max, $rename, $currentDate), array operators ($push with modifiers, $addToSet, $pull, $pop), positional updates with $, $[] and array filters, safe conditional updates that never oversell, upserts, replacing documents, deleting, findOneAndUpdate, bulk writes, pipeline updates and idempotent retries.',
  intro: "Applications change data all day. A customer edits their address, a sale reduces stock, a student completes a lesson, an admin removes spam. In MongoDB, updates do not send the whole document back to the server. You send a filter that selects documents and an update that describes the change, such as \"increase stock by 5\" or \"add this tag\". The server applies the change atomically to each document.\n\nAtomic means that a change to a single document is all or nothing, even when it touches several fields and arrays at once, and even when many users update the same document at the same moment. This lets you write safe code without locks: \"reduce stock by 2, but only if at least 2 are left\" is one update statement that can never oversell.\n\nIn this module you will learn every common update operator, how to update elements inside arrays, how upserts insert-or-update, how to delete safely, and how to send many writes in one bulk request. Run the examples in the Practice Lab and read the result of each write carefully: matchedCount and modifiedCount tell you exactly what happened.",
  objectives: [
    'Update one or many documents and interpret matchedCount and modifiedCount.',
    'Use field operators: $set, $unset, $inc, $mul, $min, $max, $rename and $currentDate.',
    'Change arrays with $push, $addToSet, $pull, $pop and positional operators.',
    'Write conditional updates that are safe when many users act at once.',
    'Use upserts, replaceOne, deletes and findOneAndUpdate correctly.',
    'Combine many writes with bulkWrite and compute fields with pipeline updates.'
  ],
  terms: [
    ['updateOne / updateMany', 'Change the first matching document / every matching document.'],
    ['Update operator', 'A $ keyword that describes a change, such as $set or $inc.'],
    ['matchedCount', 'How many documents matched the filter.'],
    ['modifiedCount', 'How many documents were actually changed (a $set to the same value changes nothing).'],
    ['Atomic', 'A single-document write is applied completely or not at all.'],
    ['Upsert', 'Update if a match exists, otherwise insert a new document.'],
    ['$setOnInsert', 'Sets fields only when an upsert inserts a new document.'],
    ['Positional $', 'Updates the first array element that matched the filter.'],
    ['Array filters', 'Named conditions ($[name]) that choose which array elements to update.'],
    ['replaceOne', 'Replaces a whole document, keeping only its _id.'],
    ['bulkWrite', 'Sends many inserts, updates and deletes in one request.'],
    ['Pipeline update', 'An update written as an array of stages, which can compute values from other fields.']
  ],
  diagramTitle: 'Anatomy of an update',
  ascii: '  db.books.updateOne(\n    { _id: 3, stock: { $gte: 2 } },        filter: which document, and a safety condition\n    { $inc: { stock: -2 },                 update: what to change\n      $set: { lastSold: "2026-03-10" } },\n    { upsert: false }                      options\n  )\n\n  Result: { acknowledged: true, matchedCount: 1, modifiedCount: 1, ... }\n          matchedCount 0 → no document passed the filter (not found, or too little stock)',
  diagramExplain: 'The filter selects documents and can also carry conditions that make the change safe. The update describes the change with operators. The result tells you whether anything matched and whether anything changed.',
  sections: [
    {
      h: '1. updateOne and updateMany',
      t: "updateOne changes the first document that matches the filter; updateMany changes all of them. Both take a filter, an update document made of operators, and optional settings. The result reports matchedCount (documents that matched) and modifiedCount (documents that actually changed).\n\nA good habit: run find() with the same filter first, check the documents, then run the update. An empty filter {} matches every document in the collection.",
      code: 'use bookstore\ndb.books.updateOne({ _id: 2 }, { $set: { stock: 6 } })\ndb.books.updateMany({ category: "Travel" }, { $set: { shelf: "T1" } })\ndb.books.find({ category: "Travel" }, { _id: 0, title: 1, stock: 1, shelf: 1 })',
      run: true
    },
    {
      h: '2. Field operators',
      t: "$set sets a field (creating it if needed, including nested paths). $unset removes a field. $inc adds a number (negative to subtract) and $mul multiplies. $min and $max only change the field if the new value is lower or higher, which is perfect for \"lowest price seen\" or \"best score\". $rename changes a field name. $currentDate sets a field to the current date and time.\n\nOne update can use several operators at once, as long as they do not touch the same field. Notice in the example that $max with a lower value changes nothing, so modifiedCount is 0.",
      code: 'use bookstore\ndb.books.updateOne({ _id: 3 }, {\n  $inc: { stock: -1 }, $mul: { price: 1.1 }, $set: { "meta.edition": 2 }, $unset: { authorId: "" }\n})\ndb.books.findOne({ _id: 3 }, { _id: 0, title: 1, stock: 1, price: 1, meta: 1, authorId: 1 })\ndb.books.updateOne({ _id: 3 }, { $max: { rating: 4.1 } })\ndb.books.updateOne({ _id: 3 }, { $rename: { rating: "stars" }, $currentDate: { updatedAt: true } })\ndb.books.findOne({ _id: 3 }).updatedAt instanceof Date',
      run: true
    },
    {
      h: '3. Updating arrays',
      t: "$push appends a value. With $each it appends several, and you can add $sort and $slice to keep a sorted, bounded list, for example only the three latest scores. $addToSet adds a value only if it is not already present, which makes the operation idempotent: running it twice gives the same result. $pull removes every element that equals a value or matches a condition, and $pop removes the first (-1) or last (1) element.",
      code: 'use m05\ndb.players.insertOne({ _id: 1, name: "Asha", scores: [70, 85], badges: ["starter"] })\ndb.players.updateOne({ _id: 1 }, { $push: { scores: { $each: [92, 60], $sort: -1, $slice: 3 } } })\ndb.players.updateOne({ _id: 1 }, { $addToSet: { badges: "starter" } })\ndb.players.updateOne({ _id: 1 }, { $addToSet: { badges: { $each: ["fast", "streak"] } } })\ndb.players.updateOne({ _id: 1 }, { $pull: { scores: { $lt: 80 } } })\ndb.players.findOne({ _id: 1 })',
      run: true
    },
    {
      h: '4. Updating elements inside arrays',
      t: "To change one element of an array of documents, MongoDB offers three positional operators. $ updates the first element that matched the array condition in the filter. $[] updates every element. $[name] updates the elements that pass a condition you give in arrayFilters.\n\nIn order 104, the filter finds the item with bookId 6, and \"items.$.qty\" changes that item only. The array filter example adds 1 to the price of every item priced at 35 or more.",
      code: 'use bookstore\ndb.orders.updateOne({ _id: 104, "items.bookId": 6 }, { $set: { "items.$.qty": 3 } })\ndb.orders.updateOne({ _id: 104 }, { $inc: { "items.$[it].price": 1 } }, { arrayFilters: [ { "it.price": { $gte: 35 } } ] })\ndb.orders.findOne({ _id: 104 }, { _id: 0, items: 1 })\ndb.orders.updateOne({ _id: 106 }, { $set: { "items.$[].packed": true } })\ndb.orders.findOne({ _id: 106 }, { _id: 0, items: 1 })',
      run: true
    },
    {
      h: '5. Conditional updates that never oversell',
      t: "Imagine two customers buying the last two copies of a book at the same moment. If your code first reads the stock, checks it in the application and then writes the new value, both requests can read stock 2 and both can sell. This is a race condition.\n\nThe fix is to put the condition in the filter: update the book only if stock is at least the quantity requested. The server checks and changes the document in one atomic step. If modifiedCount is 1 the sale succeeded; if it is 0 there was not enough stock, and you tell the customer.",
      code: 'use bookstore\n// Garden Notes has 3 copies\ndb.books.updateOne({ _id: 5, stock: { $gte: 2 } }, { $inc: { stock: -2 } })\n// a second customer also wants 2: only 1 is left, so nothing changes\ndb.books.updateOne({ _id: 5, stock: { $gte: 2 } }, { $inc: { stock: -2 } })\ndb.books.findOne({ _id: 5 }, { _id: 0, title: 1, stock: 1 })',
      run: true
    },
    {
      h: '6. Upserts',
      t: "With { upsert: true }, an update that matches nothing inserts a new document instead. The new document is built from the equality conditions in the filter plus the update. $setOnInsert sets fields only on that insert, so values such as createdAt are written once and never overwritten.\n\nUpserts are ideal for counters and \"create or update\" APIs, such as a daily page-view counter. When many requests can upsert the same key at once, create a unique index on the key (Module 06) so that two requests can never create two documents.",
      code: 'use m05\nconst today = { page: "/courses/mongodb", day: "2026-03-10" }\ndb.views.updateOne(today, { $inc: { count: 1 }, $setOnInsert: { firstSeen: "09:00" } }, { upsert: true })\ndb.views.updateOne(today, { $inc: { count: 1 }, $setOnInsert: { firstSeen: "09:05" } }, { upsert: true })\ndb.views.find({}, { _id: 0 })',
      run: true
    },
    {
      h: '7. Replacing a document',
      t: "replaceOne swaps the whole document for a new one; only _id is kept. Every field you leave out is gone. That is useful when your application builds the complete document, but dangerous when you only meant to change one field.\n\nAn update document must use operators. If you pass a plain document to updateOne, mongosh refuses, which protects you from accidentally replacing data.",
      code: 'use bookstore\ndb.customers.replaceOne({ _id: "c4" }, { name: "Ravi Kumar", city: "Hyderabad" })\ndb.customers.findOne({ _id: "c4" })\ndb.customers.updateOne({ _id: "c3" }, { city: "Madurai" })',
      run: true,
      expectError: true
    },
    {
      h: '8. Deleting documents',
      t: "deleteOne removes the first matching document and deleteMany removes all matches. Deletion is permanent, so the same habit applies: run find() or countDocuments() with the filter first. deleteMany() without a filter is refused in mongosh; you must write deleteMany({}) to empty a collection on purpose.\n\nMany applications use soft deletes instead: set deletedAt or status: \"deleted\" and filter those documents out of normal queries. This keeps an undo path and an audit trail. A TTL index (Module 06) can remove them for good later.",
      code: 'use bookstore\ndb.orders.countDocuments({ status: "cancelled" })\ndb.orders.deleteMany({ status: "cancelled" })\ndb.books.updateOne({ _id: 7 }, { $set: { deletedAt: ISODate("2026-03-10T00:00:00Z") } })\ndb.books.countDocuments({ deletedAt: { $exists: false } })',
      run: true
    },
    {
      h: '9. findOneAndUpdate: change and return in one step',
      t: "updateOne tells you how many documents changed, not what they look like. findOneAndUpdate changes one document and returns it, either as it was before (the default) or after the change with { returnDocument: \"after\" }. It is the standard way to build counters and sequence numbers, or to claim the next job in a queue.\n\nIn the example, each call atomically increases the invoice counter and returns the new number, so two requests can never receive the same invoice number.",
      code: 'use m05\ndb.counters.insertOne({ _id: "invoice", seq: 1000 })\ndb.counters.findOneAndUpdate({ _id: "invoice" }, { $inc: { seq: 1 } }, { returnDocument: "after" })\ndb.counters.findOneAndUpdate({ _id: "invoice" }, { $inc: { seq: 1 } }, { returnDocument: "after" }).seq',
      run: true
    },
    {
      h: '10. Bulk writes',
      t: "bulkWrite sends a list of operations (insertOne, updateOne, updateMany, replaceOne, deleteOne, deleteMany) in one request. It saves round trips when you sync data, apply a batch of changes or import records.\n\nLike insertMany, bulkWrite is ordered by default and stops at the first error. With { ordered: false } it tries every operation and reports all failures together. The result adds up the counts of all operations.",
      code: 'use bookstore\ndb.books.bulkWrite([\n  { insertOne: { document: { _id: 8, title: "Night Sky", category: "Science", price: 28, stock: 4 } } },\n  { updateOne: { filter: { _id: 1 }, update: { $inc: { stock: -1 } } } },\n  { updateMany: { filter: { category: "Tech" }, update: { $set: { featured: true } } } },\n  { deleteOne: { filter: { _id: 7 } } }\n])',
      run: true
    },
    {
      h: '11. Pipeline updates: compute from other fields',
      t: "Normal update operators cannot read other fields of the document. An update written as an array is a pipeline update: it uses aggregation stages such as $set, so a new value can be calculated from existing ones. Use it to store derived values, to convert types (Module 02 lab) or to migrate a field name and format in one pass.\n\nThe example stores the value of each book's stock (price × stock) and a stock level label.",
      code: 'use bookstore\ndb.books.updateMany({}, [\n  { $set: {\n    stockValue: { $multiply: ["$price", "$stock"] },\n    level: { $cond: [ { $lt: ["$stock", 5] }, "low", "ok" ] }\n  } }\n])\ndb.books.find({ category: "Travel" }, { _id: 0, title: 1, stockValue: 1, level: 1 })',
      run: true
    },
    {
      h: '12. Retries and idempotency',
      t: "Networks fail. If your application sends an update and the connection drops before the reply arrives, you do not know whether the write happened. MongoDB drivers have retryable writes turned on by default: a write that failed with a network error is retried once, and the server makes sure it is applied only once.\n\nYour own retries need the same care. Design writes so that repeating them is harmless (idempotent): $set to a value and $addToSet are safe to repeat, while $inc and $push are not. For payments and orders, store an idempotency key from the client in a field with a unique index; a repeated request then fails with a duplicate key instead of charging twice.",
      b: [
        'Safe to repeat: $set to a fixed value, $unset, $addToSet, upsert on a unique key.',
        'Not safe to repeat: $inc, $push, insertOne without a unique key.',
        'Store requestId with a unique index for payments and orders.',
        'Check modifiedCount and matchedCount to know what really happened.'
      ]
    }
  ],
  lab: {
    title: 'Lab: Process an order safely',
    steps: [
      ['Reserve 2 copies of SQL Made Simple only if enough stock exists.', 'use bookstore\ndb.books.updateOne({ _id: 6, stock: { $gte: 2 } }, { $inc: { stock: -2 } })', 'modifiedCount 1 means the reservation succeeded. Stock goes from 7 to 5.', true],
      ['Record the sale on the book: add a sold counter and the buyer\'s id to a set of buyers.', 'use bookstore\ndb.books.updateOne({ _id: 6 }, { $inc: { sold: 2 }, $addToSet: { buyers: "c2" } })\ndb.books.findOne({ _id: 6 }, { _id: 0, sold: 1, buyers: 1 })', '$inc creates sold if it does not exist; $addToSet will not add c2 twice. Each lab step runs on fresh sample data in the Practice Lab, so run all steps in one script to see them build on each other.', true],
      ['Mark the order as shipped and set the packed flag on every item.', 'use bookstore\ndb.orders.updateOne({ _id: 104, status: "paid" }, { $set: { status: "shipped", "items.$[].packed": true } })\ndb.orders.findOne({ _id: 104 }, { _id: 0, status: 1, items: 1 })', 'The status condition in the filter stops a cancelled order from being shipped by mistake.', true],
      ['Archive cancelled orders: copy them to orders_archive, then delete them.', 'use bookstore\nconst cancelled = db.orders.find({ status: "cancelled" }).toArray()\ndb.orders_archive.insertMany(cancelled)\ndb.orders.deleteMany({ status: "cancelled" })\ndb.orders_archive.countDocuments()', 'In production, wrap a move like this in a transaction (Module 11) so it cannot half-finish.', true]
    ]
  },
  examples: [
    {
      title: 'Give every Tech book a 10 percent discount, rounded',
      code: 'use bookstore\ndb.books.updateMany({ category: "Tech" }, [ { $set: { price: { $round: [ { $multiply: ["$price", 0.9] }, 0 ] } } } ])\ndb.books.find({ category: "Tech" }, { _id: 0, title: 1, price: 1 })',
      run: true,
      explanation: 'A pipeline update can round the result in the same step, so prices stay whole numbers.'
    },
    {
      title: 'Setting the same value changes nothing',
      code: 'use bookstore\ndb.books.updateOne({ _id: 1 }, { $set: { price: 25 } })',
      run: true,
      explanation: 'The book already costs 25, so matchedCount is 1 but modifiedCount is 0. This is how you detect a no-op.'
    },
    {
      title: 'Remove one tag from every book that has it',
      code: 'use bookstore\ndb.books.updateMany({ tags: "data" }, { $pull: { tags: "data" } })\ndb.books.find({ category: "Tech" }, { _id: 0, title: 1, tags: 1 })',
      run: true,
      explanation: 'Filtering on tags first means only the documents that need the change are touched.'
    },
    {
      title: 'Delete and get the deleted document back',
      code: 'use bookstore\ndb.orders.findOneAndDelete({ status: "pending" }, { projection: { _id: 1, customer: 1, total: 1 } })\ndb.orders.countDocuments({ status: "pending" })',
      run: true,
      explanation: 'findOneAndDelete returns what it removed, which is handy for queues and for logging.'
    }
  ],
  best: [
    'Check the filter with find() before updating or deleting.',
    'Put safety conditions (stock, status, version) in the filter, not in application code.',
    'Read matchedCount and modifiedCount after every write.',
    'Use $addToSet and $set for operations that may be retried.',
    'Use upserts with a unique index for create-or-update logic.',
    'Prefer soft deletes when users may need to undo or when you need an audit trail.'
  ],
  mistakes: [
    'Reading a value, changing it in code and writing it back, which loses concurrent updates.',
    'Using replaceOne (or an old driver\'s update) and accidentally wiping all other fields.',
    'Forgetting the filter and updating or deleting every document.',
    'Using dot notation instead of $elemMatch in the filter of a positional $ update.',
    'Retrying $inc or $push after a timeout and counting twice.'
  ],
  exercise: 'For a course platform, write updates that: mark lesson 4 complete for a student without duplicates; increase the student\'s points by 10; keep only the five latest quiz scores; change the score of a quiz attempt whose attemptId is "a2"; and create the progress document if it does not exist yet.',
  mini: 'In the Practice Lab, reduce the stock of River Maps by 3 only if at least 3 copies exist, then try to reduce it by 10 and explain the result you get.',
  takeaways: [
    'updateOne and updateMany apply operators atomically to each document.',
    'matchedCount says what matched; modifiedCount says what changed.',
    '$push, $addToSet, $pull, $pop and positional operators change arrays in place.',
    'Conditions in the filter make updates safe under concurrency.',
    'Upserts insert when nothing matches; $setOnInsert runs only on insert.',
    'bulkWrite batches writes; pipeline updates compute values from other fields.'
  ],
  quickRef: [
    'updateOne(filter, { $set: {...}, $inc: {...} }) · updateMany(...)',
    '$unset $mul $min $max $rename $currentDate',
    '$push: { arr: { $each: [...], $sort: -1, $slice: 3 } } · $addToSet · $pull · $pop',
    '"items.$.qty" · "items.$[].x" · "items.$[it].x" + arrayFilters',
    '{ upsert: true } · $setOnInsert · findOneAndUpdate(..., { returnDocument: "after" })'
  ],
  refs: [
    ['Update documents', 'https://www.mongodb.com/docs/manual/tutorial/update-documents/'],
    ['Update operators', 'https://www.mongodb.com/docs/manual/reference/operator/update/'],
    ['Array update operators', 'https://www.mongodb.com/docs/manual/reference/operator/update-array/'],
    ['Updates with aggregation pipelines', 'https://www.mongodb.com/docs/manual/tutorial/update-documents-with-aggregation-pipeline/'],
    ['Bulk write operations', 'https://www.mongodb.com/docs/manual/core/bulk-write-operations/']
  ],
  quiz: [
    ['An update sets price to the value it already has. What is modifiedCount?', ['1', '0', '-1', 'It throws an error'], 1, 'The document matched but nothing changed, so modifiedCount is 0.'],
    ['Which operator adds a value to an array only if it is not already there?', ['$push', '$addToSet', '$set', '$inc'], 1, '$addToSet treats the array like a set.'],
    ['How do you prevent selling more copies than are in stock when many users buy at once?', ['Read stock, check it in code, then write', 'Put stock: { $gte: qty } in the update filter', 'Use a bigger server', 'Use replaceOne'], 1, 'The condition and the change happen in one atomic step on the server.'],
    ['What does $setOnInsert do?', ['Sets fields on every update', 'Sets fields only when an upsert inserts a new document', 'Inserts a second document', 'Deletes fields'], 1, 'It is ignored when the upsert updates an existing document.'],
    ['What does replaceOne keep from the old document?', ['All fields', 'Only _id', 'Only indexed fields', 'Nothing'], 1, 'Every other field is replaced by the new document.']
  ],

  skills: ['Use update operators', 'Update arrays and array elements', 'Write race-free conditional updates', 'Use upserts, deletes and bulk writes'],
  prereq: ['Module 03: insert and find', 'Module 04: filters and $elemMatch'],
  analogy: 'An update is like a bank instruction slip, not a new copy of your passbook: "add 500 to account 42 if the balance is above 100". The bank applies it atomically. You never send the whole passbook back, and two slips at the same moment cannot both spend the same money.',
  why: 'Every real application changes data, and most production bugs in this area are lost updates, double counting and accidental mass updates. Knowing atomic operators, conditional filters and idempotent retries is exactly what interviewers test with questions such as "how would you implement stock reservation?"',
  workflow: {
    title: 'How the server applies an update',
    nodes: [
      ['find', 'Match', 'Find documents with the filter', '{ _id: 5, stock: { $gte: 2 } }', 'Matched documents', 'Filter conditions decide which documents qualify.'],
      ['lock', 'Isolate', 'Work on one document at a time', 'document _id 5', 'Exclusive change', 'Each single-document write is atomic.'],
      ['apply', 'Apply operators', 'Run $inc, $set, $push ...', 'stock 3 → 1', 'New version', 'All operators in the update apply together.'],
      ['validate', 'Validate', 'Check schema rules and unique indexes', 'validator, unique keys', 'Valid document', 'An invalid result is rejected and nothing changes.'],
      ['write', 'Write', 'Store the new version and update indexes', 'journal + indexes', 'Durable change', 'Indexes are kept in sync with the document.'],
      ['report', 'Report', 'Return counts', 'matchedCount 1, modifiedCount 1', 'Result', 'The client learns exactly what happened.']
    ],
    explanation: 'Because matching and changing happen together on the server, conditions in the filter are reliable even when many clients write at once.'
  },
  caseStudy: {
    title: 'Overselling concert tickets',
    problem: 'During a ticket sale, 1,200 tickets were sold for a hall with 1,000 seats.',
    data: 'The API read the remaining seat count, checked it in Node.js, and then wrote remaining - qty with $set. Under heavy load many requests read the same count.',
    steps: ['The team reproduced the bug with a load test of 500 parallel requests.', 'They replaced read-check-write with one updateOne({ _id: eventId, remaining: { $gte: qty } }, { $inc: { remaining: -qty } }).', 'If modifiedCount was 0 the API returned "sold out" immediately.', 'They added an idempotency key with a unique index to the bookings collection so retried requests could not book twice.'],
    result: 'Load tests with 5,000 parallel buyers sold exactly 1,000 seats, and no duplicate bookings were created.',
    limitations: 'Refunds for the original oversold tickets had to be handled manually.'
  },
  exercises: [
    { title: 'Pick the operator', objective: 'Choose the right array operator.', problem: 'A user follows a topic. Clicking "follow" twice must not add the topic twice. Which operator do you use?', options: ['$push', '$addToSet', '$inc', '$set'], answer: 1, hints: ['You want set behavior.'], solution: ['$addToSet'], explanation: '$addToSet is idempotent; $push would add a duplicate.' },
    { title: 'Stock after two sales', objective: 'Trace conditional updates.', problem: 'Garden Notes has stock 3. Two requests each run updateOne({ _id: 5, stock: { $gte: 2 } }, { $inc: { stock: -2 } }). What is the stock afterwards?', answer: 1, hints: ['The second request no longer passes the filter.'], solution: ['3 − 2 = 1; the second update matches nothing.'], explanation: 'The filter protects against overselling.' },
    { title: 'Counts after a no-op', objective: 'Interpret write results.', problem: 'db.books.updateOne({ _id: 1 }, { $set: { price: 25 } }) runs on River Maps, which already costs 25. What is modifiedCount?', answer: 0, hints: ['Nothing changes.'], solution: ['0 (matchedCount is 1).'], explanation: 'A write that changes nothing is reported as matched but not modified.' },
    { title: 'Create or update', type: 'Short answer', objective: 'Recall the upsert option.', problem: 'Which option makes updateOne insert a new document when nothing matches? Write it as it appears in the options object.', accept: ['upsert: true', '{ upsert: true }', 'upsert true', 'upsert:true'], keywords: ['upsert', 'true'], hints: ['Update + insert.'], solution: ['{ upsert: true }'], explanation: 'Combine it with $setOnInsert for values that should be written only once.' }
  ],
  checks: [
    ['Which positional operator updates every element of an array?', ['$', '$[]', '$[name]', '$each'], 1, '$[] means all elements; $ means the first matched one.'],
    ['Why does mongosh reject updateOne({ _id: 1 }, { price: 30 })?', ['price is reserved', 'An update document must use operators such as $set', 'The filter is wrong', '_id cannot be used'], 1, 'This protects you from replacing the document by accident.'],
    ['Which write is safe to repeat after a network timeout?', ['$inc: { points: 10 }', '$push: { log: "x" }', '$set: { status: "paid" }', 'insertOne without a unique key'], 2, 'Setting a fixed value gives the same result however many times it runs.']
  ],
  cheat: ['$set $unset $inc $mul $min $max $rename $currentDate', '$push ($each $sort $slice) · $addToSet · $pull · $pop', '$ · $[] · $[x] + arrayFilters', 'filter conditions = safe concurrency · upsert + $setOnInsert', 'bulkWrite · findOneAndUpdate · pipeline updates [ { $set } ]'],
  next: 'Module 06 makes queries fast: how indexes work, single-field, compound and multikey indexes, the ESR rule, reading explain() output, covered queries, unique, partial, TTL and text indexes, and choosing indexes for a real workload.'
};
