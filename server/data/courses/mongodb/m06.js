const SUMMARY = 'function summary(p) {\n  const stages = []\n  let s = p.queryPlanner.winningPlan\n  while (s) { stages.push(s.indexName ? s.stage + " " + s.indexName : s.stage); s = s.inputStage }\n  const e = p.executionStats\n  return { plan: stages.join(" <- "), returned: e.nReturned, keysExamined: e.totalKeysExamined, docsExamined: e.totalDocsExamined }\n}\n';

export default {
  n: 6,
  title: 'Indexes and Query Performance',
  description: 'How indexes turn full collection scans into fast lookups, creating single-field and compound indexes, reading explain() output (COLLSCAN, IXSCAN, FETCH, SORT), the prefix rule, the ESR rule (Equality, Sort, Range), sorting with indexes, covered queries, multikey indexes on arrays, unique, partial, sparse and TTL indexes, text indexes, and managing indexes in production.',
  intro: "Without an index, MongoDB answers a query by reading every document in the collection and checking each one. That is called a collection scan. With seven books it does not matter. With seven million it means reading gigabytes of data for every page load, and your application slows to a crawl as it grows.\n\nAn index is a sorted list of the values of one or more fields, each pointing to the document that holds it, like the index at the back of a textbook. MongoDB stores indexes as B-trees, so it can jump straight to \"category Tech, price from 30\" and read only the matching entries. A good index can make a query thousands of times faster.\n\nIndexes are not free: each one uses memory and disk, and every insert, update and delete must update every index on the collection. The skill is choosing the few indexes that serve your real queries. In this module you will create indexes, read explain() output to prove what a query does, and learn the rules that experienced developers use to design compound indexes. The Practice Lab's explain() is a simplified teaching planner, but it follows the same rules and counts keys and documents the way a real server does.",
  objectives: [
    'Explain the difference between a collection scan and an index scan.',
    'Create, list, hide and drop indexes.',
    'Read explain("executionStats") and judge a query by keys and documents examined.',
    'Design compound indexes with the prefix rule and the ESR rule.',
    'Use indexes for sorting and build covered queries.',
    'Choose unique, partial, sparse, TTL, multikey and text indexes for the right jobs.'
  ],
  terms: [
    ['Index', 'A sorted structure of field values that points to documents, used to find them quickly.'],
    ['B-tree', 'The balanced tree structure MongoDB uses for indexes; lookups stay fast as data grows.'],
    ['COLLSCAN', 'A plan stage that reads every document in the collection.'],
    ['IXSCAN', 'A plan stage that reads a range of index keys.'],
    ['FETCH', 'A plan stage that loads the full documents for the keys found by IXSCAN.'],
    ['Compound index', 'One index on several fields, in a fixed order, such as { category: 1, price: 1 }.'],
    ['Index prefix', 'The leading fields of a compound index; a query must use them to use the index.'],
    ['ESR rule', 'Order compound index fields: Equality fields first, then Sort fields, then Range fields.'],
    ['Covered query', 'A query answered entirely from the index, without fetching documents.'],
    ['Multikey index', 'An index on an array field, with one key per array element.'],
    ['Partial index', 'An index that only contains documents matching a filter expression.'],
    ['TTL index', 'An index that makes MongoDB delete documents automatically after a time.']
  ],
  diagramTitle: 'Collection scan versus index scan',
  ascii: '  Query: { category: "Tech", price: { $gte: 30 } }\n\n  Without an index (COLLSCAN)          With { category: 1, price: 1 } (IXSCAN + FETCH)\n  read every document:                 jump into the sorted keys:\n  [River Maps]   no                     ("Home", 18) ("Home", 20)\n  [City Walks]   no                     ("Tech", 30) ─┐\n  [Python Basics] yes                   ("Tech", 35)  ├─ read 3 keys, fetch 3 documents\n  [Data Patterns] yes                   ("Tech", 40) ─┘\n  [Garden Notes] no                     ("Travel", 15) ("Travel", 25)\n  ... 7 documents examined              3 keys, 3 documents examined',
  diagramExplain: 'The index keeps (category, price) pairs in sorted order, so all Tech books priced 30 or more sit next to each other. The server reads only that slice instead of every document.',
  sections: [
    {
      h: '1. Why queries need indexes',
      t: "Every query plan has a cost: how many index keys and how many documents the server must examine to return the result. The ideal is close to one key and one document per returned result. A collection scan examines every document, however few match.\n\nThe summary function below is used throughout this module. It walks the winning plan and prints the stages together with three numbers: documents returned, keys examined and documents examined. Without any index on category, the query examines all 7 books to return 3.",
      code: SUMMARY + 'summary(db.books.find({ category: "Tech" }).explain("executionStats"))',
      run: true
    },
    {
      h: '2. Creating your first index',
      t: "createIndex({ field: 1 }) builds an ascending index (-1 is descending; for a single field the direction does not matter, because the index can be read in both directions). The index name is built from the fields, such as category_1. Building an index on a large collection takes time and resources, so plan index builds on busy production systems.\n\nAfter creating the index, the same query becomes FETCH <- IXSCAN: it reads 3 index keys and fetches 3 documents. Nothing is wasted.",
      code: SUMMARY + 'db.books.createIndex({ category: 1 })\nsummary(db.books.find({ category: "Tech" }).explain("executionStats"))\ndb.books.getIndexes()',
      run: true
    },
    {
      h: '3. Reading explain() output',
      t: "explain() shows the plan the server chose; explain(\"executionStats\") also runs the query and reports counts. Read the plan from the bottom up: IXSCAN finds keys, FETCH loads documents, SORT sorts in memory, LIMIT stops early. Then compare the numbers. If keysExamined or docsExamined is much larger than nReturned, the query reads data it then throws away, and a better index may help.\n\nThe Practice Lab prints a simplified plan. A real server's explain output is longer (it includes rejected plans, timings and engine details), but these stages and counters are the parts you read first.",
      table: [
        ['Stage', 'Meaning', 'Good or bad?'],
        ['COLLSCAN', 'Read every document', 'Bad for large collections'],
        ['IXSCAN', 'Read a range of index keys', 'Good'],
        ['FETCH', 'Load documents for the keys found', 'Normal'],
        ['SORT', 'Sort in memory because no index gives the order', 'Costly for large results'],
        ['PROJECTION_COVERED', 'Answered from the index alone', 'Best'],
        ['LIMIT', 'Stop after n results', 'Good']
      ]
    },
    {
      h: '4. Compound indexes and the prefix rule',
      t: "A compound index sorts by its first field, then by the second within equal first values, and so on, like a phone book sorted by surname and then first name. A query can use the index when it filters on a prefix: the first field, the first two fields, and so on.\n\nAn index on { category: 1, price: 1 } therefore serves queries on category, and on category plus price, but not on price alone, just as a phone book cannot help you find everyone named Asha. In the example the price-only query falls back to a collection scan.",
      code: SUMMARY + 'db.books.createIndex({ category: 1, price: 1 })\nsummary(db.books.find({ category: "Tech", price: { $gte: 35 } }).explain("executionStats"))\nsummary(db.books.find({ price: { $gte: 35 } }).explain("executionStats"))',
      run: true
    },
    {
      h: '5. The ESR rule: Equality, Sort, Range',
      t: "Field order in a compound index decides how much of it a query can use. The guideline used by MongoDB engineers is ESR: put fields tested for Equality first, then fields used to Sort, then fields filtered by a Range ($gt, $lt and similar).\n\nThe reason is the sorted order. With equality first, all matching keys are next to each other and the range is one contiguous slice. With the range first, the server must walk through every key in the price range, including other categories, and skip the ones that do not match. The example shows it: { price: 1, category: 1 } examines 5 keys, while { category: 1, price: 1 } examines exactly 3.",
      code: SUMMARY + 'db.books.createIndex({ price: 1, category: 1 })\nsummary(db.books.find({ category: "Tech", price: { $gte: 20 } }).hint("price_1_category_1").explain("executionStats"))\ndb.books.createIndex({ category: 1, price: 1 })\nsummary(db.books.find({ category: "Tech", price: { $gte: 20 } }).hint("category_1_price_1").explain("executionStats"))',
      run: true
    },
    {
      h: '6. Sorting with an index',
      t: "If no index provides the requested order, the server collects the matching documents and sorts them in memory, shown as a SORT stage. In-memory sorts are slow for large results and have memory limits. If an index already stores the documents in the right order after the equality fields, the SORT stage disappears.\n\nWith a sort and a limit, an index in sort order lets the server stop as soon as it has enough results. In the second example it examines only 4 keys to return the 2 cheapest books that have more than 5 in stock. For compound sorts, directions matter: an index on { a: 1, b: -1 } supports sort({ a: 1, b: -1 }) and its exact reverse, but not sort({ a: 1, b: 1 }).",
      code: SUMMARY + 'db.books.createIndex({ category: 1 })\nsummary(db.books.find({ category: "Tech" }).sort({ price: -1 }).explain("executionStats"))\ndb.books.createIndex({ price: 1 })\nsummary(db.books.find({ stock: { $gt: 5 } }).sort({ price: 1 }).limit(2).explain("executionStats"))',
      run: true
    },
    {
      h: '7. Covered queries',
      t: "A query is covered when every field it filters on and every field it returns is in the index. The server answers from the index alone and never loads a document: docsExamined is 0. Covered queries are the fastest reads MongoDB can do.\n\nTo cover a query you must exclude _id in the projection (unless _id is in the index) and return only indexed fields. Indexes on array fields cannot cover queries.",
      code: SUMMARY + 'db.books.createIndex({ category: 1, price: 1 })\nsummary(db.books.find({ category: "Tech" }, { _id: 0, category: 1, price: 1 }).explain("executionStats"))\nsummary(db.books.find({ category: "Tech" }, { _id: 0, category: 1, price: 1, title: 1 }).explain("executionStats"))',
      run: true
    },
    {
      h: '8. Indexes on arrays (multikey)',
      t: "When you index a field that holds arrays, MongoDB creates one index key per element. A book with tags [\"code\", \"data\"] gets two keys. This multikey index makes queries such as { tags: \"code\" } fast. explain marks it with isMultiKey: true.\n\nOne restriction: a compound index can contain at most one array field per document, because indexing every combination of two arrays could explode in size. Multikey indexes also cannot cover queries.",
      code: 'db.books.createIndex({ tags: 1 })\nconst plan = db.books.find({ tags: "code" }).explain("executionStats")\nplan.queryPlanner.winningPlan.inputStage\nplan.executionStats.nReturned',
      run: true
    },
    {
      h: '9. Unique, partial and sparse indexes',
      t: "A unique index guarantees that no two documents share the same value, for example one account per email. Inserts and updates that would create a duplicate fail with error E11000. If documents may lack the field, a normal unique index treats all missing values as null, so only one document could be missing it.\n\nA partial index only includes documents that match a filter. A unique index with partialFilterExpression: { email: { $exists: true } } enforces unique emails while allowing any number of documents without an email. Partial indexes are also smaller, for example indexing only orders with status \"pending\". Sparse indexes are the older way to skip documents that lack the field; prefer partial indexes for new work.",
      code: 'use m06\ndb.users.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $exists: true } } })\ndb.users.insertOne({ _id: 1, name: "Asha", email: "asha@example.com" })\ndb.users.insertOne({ _id: 2, name: "Dev" })\ndb.users.insertOne({ _id: 3, name: "Guest" })\ndb.users.insertOne({ _id: 4, name: "Asha again", email: "asha@example.com" })',
      run: true,
      expectError: true
    },
    {
      h: '10. TTL indexes: automatic expiry',
      t: "A TTL (time to live) index is a single-field index on a date field with an expireAfterSeconds option. A background task, which runs about once a minute, deletes documents whose date is older than that many seconds. It is perfect for login sessions, password reset tokens, temporary carts and old logs.\n\nTTL deletion is not instant (expect up to a minute or more of delay), so your application should still check the expiry time when it reads a token. The Practice Lab stores the TTL setting but does not delete documents in the background.",
      code: 'use m06\ndb.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })\ndb.sessions.getIndexes()[1]',
      run: true
    },
    {
      h: '11. Other index types',
      t: "MongoDB offers specialized indexes for specific query types. A text index supports $text word search with simple stemming; for serious search features, Atlas Search (Module 14) is far more capable. Geospatial 2dsphere indexes answer \"nearest shops to me\". Hashed indexes spread values evenly and are used for hashed sharding (Module 11). Wildcard indexes index many unknown field names, useful for user-defined attributes.",
      code: 'db.books.createIndex({ title: "text" })\ndb.books.find({ $text: { $search: "basics" } }, { _id: 0, title: 1 })',
      run: true,
      table: [
        ['Index type', 'Example', 'Used for'],
        ['Text', '{ title: "text" }', '$text keyword search'],
        ['2dsphere', '{ location: "2dsphere" }', 'Near, within and intersects queries on maps'],
        ['Hashed', '{ userId: "hashed" }', 'Even distribution for hashed shard keys'],
        ['Wildcard', '{ "attrs.$**": 1 }', 'Queries on many unpredictable field names'],
        ['Clustered collection', 'createCollection(..., { clusteredIndex })', 'Storing documents in _id order']
      ]
    },
    {
      h: '12. Managing indexes in production',
      t: "Every index slows down writes a little and uses memory. The working set (the indexes and documents you use often) should fit in RAM. Remove indexes that no query uses, and avoid indexes that are a prefix of another index: { category: 1 } is redundant if { category: 1, price: 1 } exists.\n\nBefore dropping an index, hide it with hideIndex: the planner stops using it but it is still maintained, so you can unhide it instantly if queries slow down. $indexStats shows how often each index is used. Use getIndexes to list indexes and dropIndex to remove one.",
      code: SUMMARY + 'db.books.createIndex({ category: 1 })\ndb.books.hideIndex("category_1")\nsummary(db.books.find({ category: "Tech" }).explain("executionStats"))\ndb.books.unhideIndex("category_1")\ndb.books.dropIndex("category_1")\ndb.books.getIndexes().length',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Index the "my orders" page',
    steps: [
      ['Run the query for the "my orders" page and look at the plan before indexing.', SUMMARY + 'summary(db.orders.find({ customerId: "c1" }).sort({ orderDate: -1 }).explain("executionStats"))', 'COLLSCAN plus SORT: every order is read and then sorted in memory.', true],
      ['Create an index following ESR: customerId is equality, orderDate is the sort.', SUMMARY + 'db.orders.createIndex({ customerId: 1, orderDate: -1 })\nsummary(db.orders.find({ customerId: "c1" }).sort({ orderDate: -1 }).explain("executionStats"))', 'The SORT stage is gone and only Asha\'s 2 orders are examined.', true],
      ['Add a status range to the query and check that the index still helps.', SUMMARY + 'db.orders.createIndex({ customerId: 1, orderDate: -1 })\nsummary(db.orders.find({ customerId: "c1", orderDate: { $gte: ISODate("2026-03-03T00:00:00Z") } }).sort({ orderDate: -1 }).explain("executionStats"))', 'orderDate is used for both the sort and the range, so one key is examined for one result.', true],
      ['Make sure one customer can never have two accounts with the same email.', 'use bookstore\ndb.customers.createIndex({ email: 1 }, { unique: true })\ndb.customers.insertOne({ _id: "c9", name: "Copy", email: "dev@example.com" })', 'The insert fails with E11000 because dev@example.com already exists.', false]
    ]
  },
  examples: [
    {
      title: 'Find a book by an exact title quickly',
      code: SUMMARY + 'db.books.createIndex({ title: 1 })\nsummary(db.books.find({ title: "Garden Notes" }).explain("executionStats"))',
      run: true,
      explanation: 'One key examined, one document fetched, one returned: the ideal plan.'
    },
    {
      title: 'Create an index with a readable name',
      code: 'db.orders.createIndex({ status: 1, orderDate: -1 }, { name: "status_recent" })\ndb.orders.getIndexes().map((i) => i.name)',
      run: true,
      explanation: 'Custom names make index lists easier to read, especially for long compound indexes.'
    },
    {
      title: 'A unique index refuses existing duplicates',
      code: 'use m06\ndb.codes.insertMany([{ code: "A1" }, { code: "A1" }])\ndb.codes.createIndex({ code: 1 }, { unique: true })',
      run: true,
      expectError: true,
      explanation: 'You cannot build a unique index while duplicates exist. Find and fix them first, for example with a $group by code and count.'
    },
    {
      title: 'Index only pending orders with a partial index',
      code: SUMMARY + 'db.orders.createIndex({ orderDate: 1 }, { partialFilterExpression: { status: "pending" } })\nsummary(db.orders.find({ status: "pending", orderDate: { $gte: ISODate("2026-03-01T00:00:00Z") } }).explain("executionStats"))',
      run: true,
      explanation: 'The query includes the partial filter (status: "pending"), so the small partial index can be used.'
    }
  ],
  best: [
    'Create indexes for your most frequent and most important queries, not for every field.',
    'Order compound index fields by ESR: Equality, Sort, Range.',
    'Check every important query with explain("executionStats").',
    'Aim for keysExamined and docsExamined close to nReturned.',
    'Drop unused and redundant indexes; hide them first to test.',
    'Use partial indexes to keep indexes small and to enforce conditional uniqueness.'
  ],
  mistakes: [
    'Creating an index on every field "just in case" and slowing down every write.',
    'Putting the range field first in a compound index.',
    'Expecting { category: 1, price: 1 } to help a query on price alone.',
    'Sorting large results without an index and hitting memory limits.',
    'Relying on a TTL index for exact, to-the-second expiry.'
  ],
  exercise: 'A course platform runs these queries often: lessons of one course ordered by position; enrollments of one student sorted by enrolledAt descending; and enrollments of one course with progress above 50. Design one index for each query, explain the field order with the ESR rule, and say which queries could be covered.',
  mini: 'In the Practice Lab, create an index that removes the SORT stage from db.books.find({ category: "Travel" }).sort({ rating: -1 }) and prove it with the summary function.',
  takeaways: [
    'Indexes turn collection scans into index scans that read only matching keys.',
    'explain("executionStats") shows stages and how many keys and documents were examined.',
    'A compound index serves queries on its prefixes only.',
    'ESR: Equality fields, then Sort fields, then Range fields.',
    'Covered queries need only the index; multikey indexes cannot cover.',
    'Unique, partial, TTL and text indexes each solve a specific problem.'
  ],
  quickRef: [
    'db.c.createIndex({ a: 1, b: -1 }, { name, unique, partialFilterExpression })',
    'db.c.find(q).explain("executionStats") → nReturned, totalKeysExamined, totalDocsExamined',
    'ESR: equality → sort → range',
    'db.c.getIndexes() · hideIndex · unhideIndex · dropIndex',
    'TTL: createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })'
  ],
  refs: [
    ['Indexes', 'https://www.mongodb.com/docs/manual/indexes/'],
    ['Compound indexes', 'https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/'],
    ['The ESR (Equality, Sort, Range) guideline', 'https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/'],
    ['Explain results', 'https://www.mongodb.com/docs/manual/reference/explain-results/'],
    ['TTL indexes', 'https://www.mongodb.com/docs/manual/core/index-ttl/']
  ],
  quiz: [
    ['Which plan stage means every document was read?', ['IXSCAN', 'COLLSCAN', 'FETCH', 'LIMIT'], 1, 'COLLSCAN is a full collection scan.'],
    ['An index exists on { category: 1, price: 1 }. Which query cannot use it efficiently?', ['{ category: "Tech" }', '{ category: "Tech", price: { $lt: 30 } }', '{ price: { $lt: 30 } }', '{ category: "Tech" } sorted by price'], 2, 'price alone is not a prefix of the index.'],
    ['According to ESR, where does a range field go in a compound index?', ['First', 'After equality and sort fields', 'Before equality fields', 'It cannot be indexed'], 1, 'Equality, then Sort, then Range.'],
    ['What makes a query covered?', ['It uses any index', 'All filtered and returned fields are in the index', 'It returns one document', 'It uses a text index'], 1, 'Then no documents need to be fetched.'],
    ['What does a TTL index do?', ['Speeds up text search', 'Deletes documents automatically after a time', 'Prevents duplicates', 'Compresses data'], 1, 'A background task removes expired documents about once a minute.']
  ],

  skills: ['Create and manage indexes', 'Read explain plans', 'Design compound indexes with ESR', 'Use special index types'],
  prereq: ['Module 03: find, sort and pagination', 'Module 04: query operators'],
  analogy: 'An index is like the index at the back of a textbook. To find every page about "transactions", you do not read the whole book; you look up the word and jump to the pages listed. A compound index is like a phone book sorted by surname and then first name: perfect for finding Rao, Meera, useless for finding everyone called Meera.',
  why: 'Performance problems in MongoDB are almost always index problems. Companies need developers who can read an explain plan and design the right compound index, and "how would you speed up this query?" is one of the most common MongoDB interview questions.',
  workflow: {
    title: 'How the query planner chooses and runs a plan',
    nodes: [
      ['parse', 'Parse', 'Read the filter, sort and projection', '{ category, price } sort price', 'Query shape', 'The planner looks at which fields are filtered and sorted.'],
      ['candidates', 'Candidates', 'Find indexes that can help', 'category_1_price_1, price_1', 'Candidate plans', 'Indexes whose prefix matches the query are candidates.'],
      ['trial', 'Trial', 'Race the candidate plans briefly', 'first 101 results', 'Winning plan', 'The plan that does the least work wins.'],
      ['cache', 'Plan cache', 'Remember the winner for this query shape', 'cached plan', 'Faster planning', 'Later queries of the same shape reuse the plan.'],
      ['execute', 'Execute', 'IXSCAN, FETCH, SORT, LIMIT', 'keys and documents examined', 'Results', 'The chosen stages run in order.'],
      ['explain', 'Explain', 'Inspect what happened', 'explain("executionStats")', 'Evidence', 'You verify the plan and tune indexes.']
    ],
    explanation: 'MongoDB tries the candidate plans for a short time and keeps the one that returns results with the least work. explain() lets you see that choice and the work it did.'
  },
  caseStudy: {
    title: 'A product listing that slowed down every month',
    problem: 'The category page of an online shop got slower as the catalog grew, reaching 3 seconds at 4 million products.',
    data: 'The query was find({ category, inStock: true, price: { $lte: maxPrice } }).sort({ popularity: -1 }).limit(24). The only index was { price: 1 }.',
    steps: ['explain showed IXSCAN on price_1 examining 1.9 million keys, then an in-memory SORT.', 'Following ESR, the team created { category: 1, inStock: 1, popularity: -1, price: 1 }.', 'The new plan had no SORT stage and stopped after reading about 30 keys because of the limit.', 'They dropped the old price_1 index after hiding it for a week with no regressions.'],
    result: 'The page loaded in 15 milliseconds, and write throughput improved slightly because an unused index was removed.',
    limitations: 'Users who sort by price instead of popularity needed a second index; the team added it only after measuring how often that sort was used.'
  },
  exercises: [
    { title: 'Prefix rule', objective: 'Decide whether an index applies.', problem: 'With only the index { customerId: 1, orderDate: -1 }, which query can use it?', options: ['{ orderDate: { $gte: d } }', '{ customerId: "c1" }', '{ total: { $gt: 50 } }', '{ status: "paid" }'], answer: 1, hints: ['A query must use the first field.'], solution: ['{ customerId: "c1" } uses the prefix.'], explanation: 'Queries on orderDate alone cannot use the index efficiently.' },
    { title: 'Keys examined', objective: 'Read the ESR example.', problem: 'In the Practice Lab ESR example, how many keys does the query examine with the index { price: 1, category: 1 }?', answer: 5, hints: ['Every book priced 20 or more is walked.'], solution: ['5 keys: prices 20, 25, 30, 35 and 40.'], explanation: 'With the range first, keys from other categories are walked and skipped.' },
    { title: 'Docs examined when covered', objective: 'Recall covered query stats.', problem: 'What is totalDocsExamined for a covered query?', answer: 0, hints: ['No document is loaded.'], solution: ['0'], explanation: 'A covered query is answered from the index alone.' },
    { title: 'Name the rule', type: 'Short answer', objective: 'Recall the compound index guideline.', problem: 'What do the letters in the ESR rule stand for? Write the three words in order.', accept: ['equality sort range', 'equality, sort, range', 'equality,sort,range'], keywords: ['equality', 'sort', 'range'], hints: ['E, S, R.'], solution: ['Equality, Sort, Range'], explanation: 'Equality fields first, then sort fields, then range fields.' }
  ],
  checks: [
    ['Why can too many indexes hurt?', ['Reads become slower', 'Every write must update every index, and indexes use memory', 'MongoDB limits you to two indexes', 'Indexes delete data'], 1, 'Index only what your workload needs.'],
    ['What does hideIndex do?', ['Deletes the index', 'Stops the planner from using the index while keeping it maintained', 'Encrypts the index', 'Makes it unique'], 1, 'It lets you test removing an index safely.'],
    ['Which index lets unique emails coexist with documents that have no email?', ['A sparse text index', 'A unique index with a partialFilterExpression on email existing', 'A TTL index', 'A hashed index'], 1, 'Only documents that have an email are in the partial index.']
  ],
  cheat: ['createIndex({ f: 1 }) · getIndexes · dropIndex', 'explain("executionStats"): returned vs keys vs docs', 'COLLSCAN bad · IXSCAN good · SORT costly · COVERED best', 'Compound prefix rule · ESR order', 'unique · partial · sparse · TTL · multikey · text · 2dsphere · hashed'],
  next: 'Module 07 starts the aggregation framework: pipelines and stages, $match, $group, $project, $sort, $unwind and $lookup, computed fields, conditional expressions, array expressions and date grouping for reports.'
};
