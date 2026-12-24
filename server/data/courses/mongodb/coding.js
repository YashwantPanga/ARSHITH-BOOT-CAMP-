// MongoDB coding exercises: two per module. Each one runs in the Practice Lab's MongoDB shell on a
// fresh copy of the sample bookstore data, and "Check answer" compares what the code prints with the
// expected output. The expected output is generated from the solution by
// scripts/gen-mongodb-outputs.mjs (stored in outputs.js) and shown to the student in the exercise.
export const CODING = {
  1: [
    {
      title: 'Count the Travel books',
      objective: 'Use countDocuments with a filter.',
      problem: 'Print the number of books in the Travel category.',
      starter: 'use bookstore\n// count the books whose category is "Travel"\n',
      solution: 'use bookstore\ndb.books.countDocuments({ category: "Travel" })',
      hints: ['countDocuments takes a filter object.', 'The filter is { category: "Travel" }.'],
      explanation: 'countDocuments returns the number of documents that match the filter: River Maps and City Walks.'
    },
    {
      title: 'Show one customer',
      objective: 'Use findOne with a projection.',
      problem: 'Show the customer named "Priya", returning only the name and city fields (no _id).',
      starter: 'use bookstore\n// find Priya and show only name and city\n',
      solution: 'use bookstore\ndb.customers.findOne({ name: "Priya" }, { _id: 0, name: 1, city: 1 })',
      hints: ['findOne(filter, projection).', 'Hide _id with _id: 0.'],
      explanation: 'The projection includes name and city and excludes _id, which is otherwise always returned.'
    }
  ],
  2: [
    {
      title: 'Count prices stored as text',
      objective: 'Find wrong types with $type.',
      problem: 'The starter code inserts four products. Add one line that prints how many of them store price as a string.',
      starter: 'use m02\ndb.products.insertMany([\n  { _id: 1, name: "Pen", price: 20 },\n  { _id: 2, name: "Pad", price: "45" },\n  { _id: 3, name: "Bag", price: 899.5 },\n  { _id: 4, name: "Ink", price: "12" }\n])\n// count the products whose price is a string\n',
      solution: 'use m02\ndb.products.insertMany([\n  { _id: 1, name: "Pen", price: 20 },\n  { _id: 2, name: "Pad", price: "45" },\n  { _id: 3, name: "Bag", price: 899.5 },\n  { _id: 4, name: "Ink", price: "12" }\n])\ndb.products.countDocuments({ price: { $type: "string" } })',
      hints: ['Use the $type operator.', '{ price: { $type: "string" } }'],
      explanation: 'Pad and Ink store their prices as text, so 2 documents match.'
    },
    {
      title: 'Books without a rating',
      objective: 'Tell missing fields apart from null.',
      problem: 'List the titles (title only, no _id) of books that have no rating field at all.',
      starter: 'use bookstore\n// books where the rating field does not exist\n',
      solution: 'use bookstore\ndb.books.find({ rating: { $exists: false } }, { _id: 0, title: 1 })',
      hints: ['Use $exists.', '$exists: false matches documents without the field.'],
      explanation: 'Only Kitchen Basics has no rating field.'
    }
  ],
  3: [
    {
      title: 'Second page of books',
      objective: 'Paginate with sort, skip and limit.',
      problem: 'Show page 2 of the books sorted by price ascending (use _id as the tie-breaker), with 2 books per page. Return only title and price.',
      starter: 'use bookstore\ndb.books.find({}, { _id: 0, title: 1, price: 1 })\n// add sort, skip and limit\n',
      solution: 'use bookstore\ndb.books.find({}, { _id: 0, title: 1, price: 1 }).sort({ price: 1, _id: 1 }).skip(2).limit(2)',
      hints: ['skip = (page − 1) × size.', 'Sort first: { price: 1, _id: 1 }.'],
      explanation: 'Page 1 holds the two cheapest books; skip(2) moves to the third and fourth.'
    },
    {
      title: 'Cities of customers',
      objective: 'Get distinct values.',
      problem: 'Print the list of different cities your customers live in.',
      starter: 'use bookstore\n// each city once\n',
      solution: 'use bookstore\ndb.customers.distinct("city")',
      hints: ['There is a method that returns each value once.'],
      explanation: 'distinct returns each value once, sorted: Bengaluru, Chennai and Hyderabad.'
    }
  ],
  4: [
    {
      title: 'Price band in two categories',
      objective: 'Combine range and list operators.',
      problem: 'Find books priced from 20 to 35 (both included) in the Tech or Travel category. Show only the title, sorted by price ascending.',
      starter: 'use bookstore\ndb.books.find(\n  { /* your filter */ },\n  { _id: 0, title: 1 }\n).sort({ price: 1 })\n',
      solution: 'use bookstore\ndb.books.find(\n  { price: { $gte: 20, $lte: 35 }, category: { $in: ["Tech", "Travel"] } },\n  { _id: 0, title: 1 }\n).sort({ price: 1 })',
      hints: ['Use $gte and $lte together on price.', 'Use $in for the categories.'],
      explanation: 'River Maps (25), SQL Made Simple (30) and Data Patterns (35) qualify.'
    },
    {
      title: 'Conditions on the same item',
      objective: 'Use $elemMatch.',
      problem: 'Find orders that contain one line item with bookId 6 and a quantity of at least 2 in that same item. Show only _id.',
      starter: 'use bookstore\ndb.orders.find({ /* your filter */ }, { _id: 1 })\n',
      solution: 'use bookstore\ndb.orders.find({ items: { $elemMatch: { bookId: 6, qty: { $gte: 2 } } } }, { _id: 1 })',
      hints: ['Both conditions must hold for one array element.', 'items: { $elemMatch: { ... } }'],
      explanation: 'Order 104 has an item with bookId 6 and qty 2.'
    }
  ],
  5: [
    {
      title: 'Reserve stock safely',
      objective: 'Write a conditional atomic update.',
      problem: 'Reduce the stock of Garden Notes (_id 5) by 3, but only if at least 3 copies are in stock. Then show its title and stock.',
      starter: 'use bookstore\n// conditional update here\n\ndb.books.findOne({ _id: 5 }, { _id: 0, title: 1, stock: 1 })',
      solution: 'use bookstore\ndb.books.updateOne({ _id: 5, stock: { $gte: 3 } }, { $inc: { stock: -3 } })\n\ndb.books.findOne({ _id: 5 }, { _id: 0, title: 1, stock: 1 })',
      hints: ['Put stock: { $gte: 3 } in the filter.', 'Use $inc with -3.'],
      explanation: 'The filter makes the update safe: it only matches when enough stock exists. Stock goes from 3 to 0.'
    },
    {
      title: 'Add tags without duplicates',
      objective: 'Use $addToSet with $each.',
      problem: 'Add the tags "bestseller" and "code" to Python Basics (_id 3) without creating duplicates, then show only its tags.',
      starter: 'use bookstore\n// update the tags here\n\ndb.books.findOne({ _id: 3 }, { _id: 0, tags: 1 })',
      solution: 'use bookstore\ndb.books.updateOne({ _id: 3 }, { $addToSet: { tags: { $each: ["bestseller", "code"] } } })\n\ndb.books.findOne({ _id: 3 }, { _id: 0, tags: 1 })',
      hints: ['$addToSet skips values already present.', 'Use $each to add several values.'],
      explanation: '"code" is already there, so only "bestseller" is added.'
    }
  ],
  6: [
    {
      title: 'Remove the in-memory sort',
      objective: 'Design an index with the ESR rule.',
      problem: 'The query find({ customerId: "c2" }).sort({ orderDate: -1 }) needs a SORT stage. Create an index so that the top stage of the winning plan becomes FETCH, then print that stage.',
      starter: 'use bookstore\n// create the index here\n\ndb.orders.find({ customerId: "c2" }).sort({ orderDate: -1 }).explain().queryPlanner.winningPlan.stage',
      solution: 'use bookstore\ndb.orders.createIndex({ customerId: 1, orderDate: -1 })\n\ndb.orders.find({ customerId: "c2" }).sort({ orderDate: -1 }).explain().queryPlanner.winningPlan.stage',
      hints: ['Equality field first, then the sort field.', '{ customerId: 1, orderDate: -1 }'],
      explanation: 'With customerId (equality) followed by orderDate (sort), the index returns documents already in order, so no SORT stage is needed.'
    },
    {
      title: 'One account per email',
      objective: 'Create a unique index.',
      problem: 'Create a unique index on the email field of customers, then try to insert a customer with the email "dev@example.com", which already exists.',
      starter: 'use bookstore\n// create the unique index here\n\ndb.customers.insertOne({ _id: "c9", name: "Copy", email: "dev@example.com" })',
      solution: 'use bookstore\ndb.customers.createIndex({ email: 1 }, { unique: true })\n\ndb.customers.insertOne({ _id: "c9", name: "Copy", email: "dev@example.com" })',
      hints: ['createIndex takes an options object.', '{ unique: true }'],
      explanation: 'The unique index rejects the duplicate with error E11000.',
      expectError: true
    }
  ],
  7: [
    {
      title: 'Revenue per status',
      objective: 'Group and sort with an aggregation.',
      problem: 'Show the total revenue (sum of total) for each order status, sorted from highest to lowest revenue. Name the sum field revenue.',
      starter: 'use bookstore\ndb.orders.aggregate([\n  // your stages\n])',
      solution: 'use bookstore\ndb.orders.aggregate([\n  { $group: { _id: "$status", revenue: { $sum: "$total" } } },\n  { $sort: { revenue: -1 } }\n])',
      hints: ['$group by "$status".', '$sum: "$total", then $sort.'],
      explanation: 'Paid orders bring 238, pending 105 and cancelled 20.'
    },
    {
      title: 'Copies sold per category',
      objective: 'Combine $unwind, $lookup and $group.',
      problem: 'For paid orders only, compute the number of copies sold per book category (sum of items.qty), sorted by category name. Name the field copies.',
      starter: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  // unwind the items, look up each book, group by its category\n])',
      solution: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $unwind: "$items" },\n  { $lookup: { from: "books", localField: "items.bookId", foreignField: "_id", as: "book" } },\n  { $unwind: "$book" },\n  { $group: { _id: "$book.category", copies: { $sum: "$items.qty" } } },\n  { $sort: { _id: 1 } }\n])',
      hints: ['$unwind "$items" first.', 'Look up books on items.bookId, then group by "$book.category".'],
      explanation: 'Each line item is joined to its book and the quantities are added per category.'
    }
  ],
  8: [
    {
      title: 'Rank books by rating in each category',
      objective: 'Use $setWindowFields with partitionBy.',
      problem: 'For books that have a rating, add rank: the dense rank of the book within its category by rating (highest first). Show category, title, rating and rank (no _id).',
      starter: 'use bookstore\ndb.books.aggregate([\n  { $match: { rating: { $exists: true } } },\n  // add the window stage\n  { $project: { _id: 0, category: 1, title: 1, rating: 1, rank: 1 } }\n])',
      solution: 'use bookstore\ndb.books.aggregate([\n  { $match: { rating: { $exists: true } } },\n  { $setWindowFields: { partitionBy: "$category", sortBy: { rating: -1 }, output: { rank: { $denseRank: {} } } } },\n  { $project: { _id: 0, category: 1, title: 1, rating: 1, rank: 1 } }\n])',
      hints: ['partitionBy: "$category", sortBy: { rating: -1 }.', 'output: { rank: { $denseRank: {} } }'],
      explanation: 'The rank restarts in every category; Kitchen Basics is excluded because it has no rating.'
    },
    {
      title: 'Price buckets',
      objective: 'Group values into ranges with $bucket.',
      problem: 'Count the books in two price ranges: 0 to below 25, and 25 to below 50. Use $bucket on price with the boundaries [0, 25, 50].',
      starter: 'use bookstore\ndb.books.aggregate([\n  // $bucket here\n])',
      solution: 'use bookstore\ndb.books.aggregate([\n  { $bucket: { groupBy: "$price", boundaries: [0, 25, 50] } }\n])',
      hints: ['groupBy: "$price".', 'Without output, $bucket counts documents in a field called count.'],
      explanation: 'Three books cost less than 25 and four cost from 25 to 40.'
    }
  ],
  9: [
    {
      title: 'Keep the latest two comments',
      objective: 'Apply the subset pattern with $push modifiers.',
      problem: 'Push the three comments one at a time so that the post keeps only the latest two (highest at first). Then show only the comments.',
      starter: 'use m09\ndb.posts.insertOne({ _id: 1, comments: [] })\nfor (const c of [ { by: "Asha", at: 1 }, { by: "Dev", at: 2 }, { by: "Ravi", at: 3 } ]) {\n  db.posts.updateOne({ _id: 1 }, { $push: { comments: c } })\n}\ndb.posts.findOne({ _id: 1 }, { _id: 0, comments: 1 })',
      solution: 'use m09\ndb.posts.insertOne({ _id: 1, comments: [] })\nfor (const c of [ { by: "Asha", at: 1 }, { by: "Dev", at: 2 }, { by: "Ravi", at: 3 } ]) {\n  db.posts.updateOne({ _id: 1 }, { $push: { comments: { $each: [c], $sort: { at: -1 }, $slice: 2 } } })\n}\ndb.posts.findOne({ _id: 1 }, { _id: 0, comments: 1 })',
      hints: ['Use $each with $sort and $slice.', '$sort: { at: -1 }, $slice: 2'],
      explanation: 'Each push keeps the list sorted newest first and cut to two elements.'
    },
    {
      title: 'Computed average rating',
      objective: 'Apply the computed pattern.',
      problem: 'The product has ratingSum 9 and ratingCount 2. Record two new ratings, 4 and 5, with $inc, then print the average rating (ratingSum / ratingCount) in a field called avg, without _id.',
      starter: 'use m09\ndb.products.insertOne({ _id: 1, name: "Pen", ratingSum: 9, ratingCount: 2 })\n// record the ratings 4 and 5\n\n// print the average\n',
      solution: 'use m09\ndb.products.insertOne({ _id: 1, name: "Pen", ratingSum: 9, ratingCount: 2 })\ndb.products.updateOne({ _id: 1 }, { $inc: { ratingSum: 4, ratingCount: 1 } })\ndb.products.updateOne({ _id: 1 }, { $inc: { ratingSum: 5, ratingCount: 1 } })\ndb.products.aggregate([ { $project: { _id: 0, avg: { $divide: ["$ratingSum", "$ratingCount"] } } } ])',
      hints: ['Each rating adds to ratingSum and adds 1 to ratingCount.', 'Use $divide in a $project.'],
      explanation: '(9 + 4 + 5) / 4 = 4.5.'
    }
  ],
  10: [
    {
      title: 'Reject impossible scores',
      objective: 'Create a collection with a validator.',
      problem: 'Create the collection scores with a $jsonSchema validator that requires score to be an int from 0 to 100. Insert { score: 95 }, then { score: 101 }, then print how many documents were stored.',
      starter: 'use m10\n// create the collection with its validator\n\ndb.scores.insertOne({ score: 95 })\ndb.scores.insertOne({ score: 101 })\ndb.scores.countDocuments()',
      solution: 'use m10\ndb.createCollection("scores", { validator: { $jsonSchema: { required: ["score"], properties: { score: { bsonType: "int", minimum: 0, maximum: 100 } } } } })\n\ndb.scores.insertOne({ score: 95 })\ndb.scores.insertOne({ score: 101 })\ndb.scores.countDocuments()',
      hints: ['db.createCollection(name, { validator: { $jsonSchema: {...} } })', 'Use bsonType, minimum and maximum.'],
      explanation: 'The second insert fails validation, so only one document is stored.',
      expectError: true
    },
    {
      title: 'Find documents that break a rule',
      objective: 'Use $jsonSchema as a query.',
      problem: 'List the _id of every member that does not have an email field, using $nor with a $jsonSchema that requires email.',
      starter: 'use m10\ndb.members.insertMany([ { _id: 1, email: "a@example.com" }, { _id: 2 }, { _id: 3, email: "c@example.com" }, { _id: 4 } ])\n// find the members that break the rule\n',
      solution: 'use m10\ndb.members.insertMany([ { _id: 1, email: "a@example.com" }, { _id: 2 }, { _id: 3, email: "c@example.com" }, { _id: 4 } ])\ndb.members.find({ $nor: [ { $jsonSchema: { required: ["email"] } } ] }, { _id: 1 })',
      hints: ['{ $nor: [ { $jsonSchema: schema } ] }', 'The schema is { required: ["email"] }.'],
      explanation: 'Members 2 and 4 have no email.'
    }
  ],
  11: [
    {
      title: 'Transfer inside a transaction',
      objective: 'Run a multi-document transaction.',
      problem: 'Inside the transaction, move 50 from wallet A to wallet B (debit A only if its balance is at least 50), commit, and then list the wallets.',
      starter: 'use bank\ndb.wallets.insertMany([ { _id: "A", balance: 100 }, { _id: "B", balance: 20 } ])\nconst s = db.getMongo().startSession()\nconst w = s.getDatabase("bank").wallets\ns.startTransaction()\n// debit A and credit B here\n\ns.commitTransaction()\ndb.wallets.find()',
      solution: 'use bank\ndb.wallets.insertMany([ { _id: "A", balance: 100 }, { _id: "B", balance: 20 } ])\nconst s = db.getMongo().startSession()\nconst w = s.getDatabase("bank").wallets\ns.startTransaction()\nw.updateOne({ _id: "A", balance: { $gte: 50 } }, { $inc: { balance: -50 } })\nw.updateOne({ _id: "B" }, { $inc: { balance: 50 } })\ns.commitTransaction()\ndb.wallets.find()',
      hints: ['Use the w collection from the session.', 'Two updateOne calls with $inc.'],
      explanation: 'Both updates commit together: A ends with 50 and B with 70.'
    },
    {
      title: 'Stop a stale edit',
      objective: 'Use optimistic concurrency.',
      problem: 'Two admins edited version 1 of the product. Apply the first edit (price 22) and then the second (price 25), both with version 1 in the filter and $inc on version. Finally show price and version.',
      starter: 'use m11\ndb.products.insertOne({ _id: 1, name: "Pen", price: 20, version: 1 })\n// first edit, then second edit\n\ndb.products.findOne({ _id: 1 }, { _id: 0, price: 1, version: 1 })',
      solution: 'use m11\ndb.products.insertOne({ _id: 1, name: "Pen", price: 20, version: 1 })\ndb.products.updateOne({ _id: 1, version: 1 }, { $set: { price: 22 }, $inc: { version: 1 } })\ndb.products.updateOne({ _id: 1, version: 1 }, { $set: { price: 25 }, $inc: { version: 1 } })\ndb.products.findOne({ _id: 1 }, { _id: 0, price: 1, version: 1 })',
      hints: ['Put version: 1 in both filters.', 'The second update matches nothing.'],
      explanation: 'The second edit is based on an old version, so it changes nothing and the price stays 22.'
    }
  ],
  12: [
    {
      title: 'Translate a Node.js query',
      objective: 'Map driver code back to mongosh.',
      problem: 'A Node.js API runs: books.find({ stock: { $lt: 5 } }, { projection: { _id: 0, title: 1, stock: 1 } }).sort({ stock: 1 }). Write the same query in mongosh.',
      starter: 'use bookstore\n// the mongosh version of the Node.js query\n',
      solution: 'use bookstore\ndb.books.find({ stock: { $lt: 5 } }, { _id: 0, title: 1, stock: 1 }).sort({ stock: 1 })',
      hints: ['In mongosh the projection is the second argument itself.', 'No projection: wrapper.'],
      explanation: 'City Walks (0) and Garden Notes (3) are the low-stock books.'
    },
    {
      title: 'Translate a PyMongo upsert',
      objective: 'Map driver code back to mongosh.',
      problem: 'A Python job calls counters.update_one({"_id": "signups"}, {"$inc": {"count": 1}}, upsert=True) three times. Run the same three calls in mongosh on db m12, without printing their results, then show the document.',
      starter: 'use m12\n// three upserts here\n\ndb.counters.findOne({ _id: "signups" })',
      solution: 'use m12\nfor (let i = 0; i < 3; i++) {\n  db.counters.updateOne({ _id: "signups" }, { $inc: { count: 1 } }, { upsert: true })\n}\ndb.counters.findOne({ _id: "signups" })',
      hints: ['Calls inside a loop do not print their results.', 'upsert=True becomes { upsert: true }.'],
      explanation: 'The first call inserts the counter with count 1; the next two increase it to 3.'
    }
  ],
  13: [
    {
      title: 'Block an injection attempt',
      objective: 'Validate types before querying.',
      problem: 'The request body tries to inject an operator. Print "rejected" if body.passwordHash is not a string; otherwise print the email of the matching user, or "no match".',
      starter: 'use learning\ndb.users.insertOne({ _id: 1, email: "asha@example.com", passwordHash: "h1" })\nconst body = { email: "asha@example.com", passwordHash: { $ne: null } }\n// your check here\n',
      solution: 'use learning\ndb.users.insertOne({ _id: 1, email: "asha@example.com", passwordHash: "h1" })\nconst body = { email: "asha@example.com", passwordHash: { $ne: null } }\nif (typeof body.passwordHash !== "string") {\n  print("rejected")\n} else {\n  const u = db.users.findOne({ email: body.email, passwordHash: body.passwordHash })\n  print(u ? u.email : "no match")\n}',
      hints: ['Check typeof body.passwordHash first.', 'Never pass an object from the request into the filter.'],
      explanation: 'The type check stops the { $ne: null } object before it can reach the query.'
    },
    {
      title: 'Soft delete a course',
      objective: 'Implement a soft delete and filter it out.',
      problem: 'Soft-delete course "b" by setting deletedAt to ISODate("2026-03-10T00:00:00Z") (do not print the update result), then list the titles (no _id) of courses that are not deleted.',
      starter: 'use learning\ndb.courses.insertMany([ { _id: "a", title: "HTML" }, { _id: "b", title: "CSS" }, { _id: "c", title: "MongoDB" } ])\n// soft delete b\n\n// list the remaining titles\n',
      solution: 'use learning\ndb.courses.insertMany([ { _id: "a", title: "HTML" }, { _id: "b", title: "CSS" }, { _id: "c", title: "MongoDB" } ])\nconst r = db.courses.updateOne({ _id: "b" }, { $set: { deletedAt: ISODate("2026-03-10T00:00:00Z") } })\n\ndb.courses.find({ deletedAt: { $exists: false } }, { _id: 0, title: 1 })',
      hints: ['Assign the update result to a variable so it is not printed.', 'Filter with deletedAt: { $exists: false }.'],
      explanation: 'The document still exists, but normal reads hide it.'
    }
  ],
  14: [
    {
      title: 'A view of expensive books',
      objective: 'Create a read-only view.',
      problem: 'Create a view called expensive_books on books that keeps books priced 30 or more and shows only title and price (no _id). Then list everything in the view.',
      starter: 'use bookstore\n// create the view\n\ndb.expensive_books.find()',
      solution: 'use bookstore\ndb.createView("expensive_books", "books", [ { $match: { price: { $gte: 30 } } }, { $project: { _id: 0, title: 1, price: 1 } } ])\n\ndb.expensive_books.find()',
      hints: ['db.createView(name, source, pipeline)', 'The pipeline needs a $match and a $project.'],
      explanation: 'Python Basics, Data Patterns and SQL Made Simple cost 30 or more.'
    },
    {
      title: 'A read-only reporting user',
      objective: 'Create a least-privilege user.',
      problem: 'Create the user reportsApp in the bookstore database with only the read role on bookstore, using passwordPrompt() for the password. Then print the user\'s roles.',
      starter: 'use bookstore\n// create the user\n\ndb.getUser("reportsApp").roles',
      solution: 'use bookstore\ndb.createUser({ user: "reportsApp", pwd: passwordPrompt(), roles: [ { role: "read", db: "bookstore" } ] })\n\ndb.getUser("reportsApp").roles',
      hints: ['roles: [ { role: "read", db: "bookstore" } ]', 'Use pwd: passwordPrompt().'],
      explanation: 'The read role lets the reporting app read data but never change it.'
    }
  ],
  15: [
    {
      title: 'Enroll twice, store once',
      objective: 'Make an operation idempotent.',
      problem: 'Call the enroll upsert twice for learner s5 in course mdb (the _id is "s5:mdb") without printing the results, then print how many enrollments exist.',
      starter: 'use m15\nfunction enroll(id) {\n  // upsert with $setOnInsert here\n}\nenroll("s5:mdb")\nenroll("s5:mdb")\ndb.enrollments.countDocuments()',
      solution: 'use m15\nfunction enroll(id) {\n  db.enrollments.updateOne({ _id: id }, { $setOnInsert: { completed: [], completedCount: 0 } }, { upsert: true })\n}\nenroll("s5:mdb")\nenroll("s5:mdb")\ndb.enrollments.countDocuments()',
      hints: ['updateOne with { upsert: true }.', 'Starting values go in $setOnInsert.'],
      explanation: 'The second call finds the existing enrollment and changes nothing, so there is 1 enrollment.'
    },
    {
      title: 'Best score per learner',
      objective: 'Aggregate attempts.',
      problem: 'Show each learner\'s best score in a field called best, sorted from highest to lowest best score.',
      starter: 'use m15\ndb.attempts.insertMany([\n  { learnerId: "s1", score: 64 }, { learnerId: "s1", score: 88 },\n  { learnerId: "s2", score: 91 }, { learnerId: "s3", score: 59 }, { learnerId: "s3", score: 72 }\n])\n// your aggregation here\n',
      solution: 'use m15\ndb.attempts.insertMany([\n  { learnerId: "s1", score: 64 }, { learnerId: "s1", score: 88 },\n  { learnerId: "s2", score: 91 }, { learnerId: "s3", score: 59 }, { learnerId: "s3", score: 72 }\n])\ndb.attempts.aggregate([\n  { $group: { _id: "$learnerId", best: { $max: "$score" } } },\n  { $sort: { best: -1 } }\n])',
      hints: ['$group by "$learnerId".', 'Use $max, then $sort descending.'],
      explanation: 's2 has 91, s1 88 and s3 72.'
    }
  ]
};
