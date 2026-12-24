export default {
  n: 9,
  title: 'Data Modeling and Storage Patterns',
  description: 'Designing documents for real workloads: embedding versus referencing, one-to-one, one-to-many and many-to-many relationships, the extended reference, historical snapshot, subset, computed, bucket and polymorphic patterns, time-series collections, schema versioning and safe migrations, archiving and retention, and the anti-patterns that hurt performance.',
  intro: "In a relational database there is usually one correct normalized design for a set of entities. In MongoDB the right design depends on how the application uses the data. The same blog can be modeled with comments inside each post or in their own collection, and both can be correct for different workloads. This freedom is powerful, but it means you must decide on purpose.\n\nThe guiding rule is simple: data that is accessed together should be stored together. Then you adjust for growth (arrays that grow without limit must move out), for change (data copied into many documents is expensive to update) and for sharing (data used by many parents is usually referenced). MongoDB engineers have collected proven solutions to common situations, called schema design patterns, and you will learn the most useful ones here.\n\nModelling is where most long-term performance is won or lost. A good model makes common reads a single query on a single document. A poor model forces many queries, huge documents or painful migrations. Work through the examples in the Practice Lab and, for each pattern, ask: which question does this design make fast, and what does it make harder?",
  objectives: [
    'Decide between embedding and referencing using access patterns, growth and change.',
    'Model one-to-one, one-to-many, one-to-squillions and many-to-many relationships.',
    'Apply the extended reference, snapshot, subset, computed and bucket patterns.',
    'Store different kinds of items together with the polymorphic pattern.',
    'Evolve a schema safely with versioning and lazy or batch migrations.',
    'Recognize anti-patterns such as unbounded arrays and unnecessary joins.'
  ],
  terms: [
    ['Embedding', 'Storing related data inside the parent document.'],
    ['Referencing', 'Storing the _id of a related document and reading it separately or with $lookup.'],
    ['Cardinality', 'How many related items there are: one, a few, many or a huge number.'],
    ['Extended reference', 'Copying a few frequently read fields of a referenced document into the parent.'],
    ['Snapshot', 'Copying values as they were at a moment, such as the price at purchase time.'],
    ['Subset pattern', 'Embedding only the most used part of a large list, such as the latest reviews.'],
    ['Computed pattern', 'Storing precomputed values (counts, totals) updated when data changes.'],
    ['Bucket pattern', 'Grouping many small records, such as readings, into one document per time period.'],
    ['Time-series collection', 'A special collection type optimized for measurements over time.'],
    ['Polymorphic pattern', 'Keeping documents of different but related shapes in one collection with a type field.'],
    ['Schema versioning', 'A version field that tells the application which document shape it is reading.'],
    ['Anti-pattern', 'A common design that looks reasonable but causes problems at scale.']
  ],
  diagramTitle: 'Embed or reference?',
  ascii: '                      Is the data read together with the parent?\n                         │ yes                         │ no\n                         ▼                              ▼\n             Is it bounded (a few items)?          REFERENCE\n                │ yes            │ no\n                ▼                ▼\n     Does it change often     REFERENCE (or subset: embed the\n     and appear in many        latest few, reference the rest)\n     parents?\n      │ no        │ yes\n      ▼           ▼\n    EMBED      REFERENCE (or extended reference:\n               copy only the stable fields you display)',
  diagramExplain: 'Start from how the data is read, then check size and change. Embedding wins for bounded data read with its parent. Referencing wins for large, growing or shared data. Hybrid patterns sit in between.',
  sections: [
    {
      h: '1. Embedding versus referencing',
      t: "Embedding puts related data inside the parent document. One read returns everything, the parent and its children are updated atomically together, and there is no join. Its limits: the document must stay well under 16 MB, and data copied into many documents must be updated in many places.\n\nReferencing stores an _id and keeps the related data in its own collection. It suits data that is large, grows without limit, is shared by many parents or is often read on its own. The cost is an extra query or a $lookup when you need both.",
      table: [
        ['Question', 'Embed when...', 'Reference when...'],
        ['Read together?', 'Almost always read with the parent', 'Often read on its own'],
        ['How many?', 'A few, with a known upper limit', 'Many, or growing without limit'],
        ['Changes?', 'Rarely, or only with the parent', 'Often, independently'],
        ['Shared?', 'Belongs to one parent', 'Used by many parents'],
        ['Atomic updates?', 'Parent and children change together', 'Separate changes are fine']
      ]
    },
    {
      h: '2. One-to-one and one-to-few',
      t: "A user's address, a book's dimensions or an order's shipping details belong to one parent and are read with it, so embed them. Use a nested document to group them, which keeps the top level tidy and lets you query \"shipping.city\".\n\nThe same goes for a few items with a natural limit: the phone numbers of a contact, the line items of an order, the three addresses a customer may save. Our orders already embed their items for exactly this reason.",
      code: 'use m09\ndb.users.insertOne({\n  _id: "u1", name: "Asha",\n  address: { line1: "12 MG Road", city: "Hyderabad", pin: "500001" },\n  phones: [ { type: "mobile", number: "98xxxxxx01" }, { type: "home", number: "40xxxxxx02" } ]\n})\ndb.users.findOne({ "address.city": "Hyderabad" }, { _id: 0, name: 1, "phones.type": 1 })',
      run: true
    },
    {
      h: '3. One-to-many: reference from the child',
      t: "When a parent can have many children, such as a book with thousands of reviews, keep the children in their own collection and store the parent's _id in each child. This is the same as a foreign key column in SQL. An index on the reference field (bookId) makes \"all reviews of book 3\" fast.\n\nFor one-to-squillions, such as millions of log lines per server, always reference from the child. An array of millions of ids in the parent would be enormous and slow to update.",
      code: 'use bookstore\ndb.reviews.insertMany([\n  { _id: 1, bookId: 3, user: "Asha", stars: 5, text: "Clear and practical" },\n  { _id: 2, bookId: 3, user: "Dev", stars: 4, text: "Good examples" },\n  { _id: 3, bookId: 1, user: "Priya", stars: 5, text: "Great maps" }\n])\ndb.reviews.createIndex({ bookId: 1 })\ndb.reviews.find({ bookId: 3 }, { _id: 0, user: 1, stars: 1 })',
      run: true
    },
    {
      h: '4. Many-to-many',
      t: "Students take many courses and courses have many students. Two common designs exist. For small, stable lists, store an array of ids on one side, such as courseIds on the student, and index it (a multikey index). When the relationship has its own data (enrollment date, progress, grade) or the lists are large, create a separate collection for the relationship itself: enrollments with studentId and courseId.\n\nThe enrollments collection is how most learning platforms do it, because progress and dates naturally belong to the enrollment.",
      code: 'use m09\ndb.courses.insertMany([ { _id: "mdb", title: "MongoDB" }, { _id: "py", title: "Python" } ])\ndb.enrollments.insertMany([\n  { studentId: "s1", courseId: "mdb", progress: 40 },\n  { studentId: "s1", courseId: "py", progress: 100 },\n  { studentId: "s2", courseId: "mdb", progress: 75 }\n])\ndb.enrollments.aggregate([\n  { $match: { studentId: "s1" } },\n  { $lookup: { from: "courses", localField: "courseId", foreignField: "_id", as: "c" } },\n  { $project: { _id: 0, course: { $first: "$c.title" }, progress: 1 } }\n])',
      run: true
    },
    {
      h: '5. Extended reference: copy what you display',
      t: "An order references its customer by customerId, but the order list shows the customer's name. Instead of a $lookup on every page view, copy the name into the order. That is the extended reference pattern: keep the reference for the full record, and duplicate a few fields that are displayed often and change rarely.\n\nThe cost is that if a copied field changes, you may need to update it in many documents, or you may decide the copy is a snapshot that should not change. Our orders already store customer next to customerId.",
      code: 'use bookstore\ndb.orders.find({ status: "paid" }, { _id: 1, customer: 1, total: 1 }).limit(2)'
      ,run: true
    },
    {
      h: '6. Historical snapshots',
      t: "Some copies must never change. An order must remember the price the customer actually paid, even if the book's price changes tomorrow. That is why each order item stores its own price. Invoices, shipping addresses at the time of dispatch and exam questions as they were asked are other examples.\n\nIn the example, the book price goes up, but the old order still shows 25: exactly right for an invoice.",
      code: 'use bookstore\ndb.books.updateOne({ _id: 1 }, { $set: { price: 30 } })\ndb.books.findOne({ _id: 1 }, { _id: 0, title: 1, price: 1 })\ndb.orders.findOne({ _id: 101 }, { _id: 0, items: 1 })',
      run: true
    },
    {
      h: '7. Subset pattern: embed the part you show',
      t: "A product page shows the three latest reviews, but a popular book may have thousands. Embedding all of them makes the book document huge; referencing all of them needs a second query on every page view. The subset pattern does both: keep the full list in the reviews collection and embed only the latest few in the book.\n\n$push with $each, $sort and $slice keeps the embedded list bounded automatically: new reviews go to the front and the list never exceeds three.",
      code: 'use bookstore\ndb.books.updateOne({ _id: 3 }, { $set: { latestReviews: [] } })\nfor (const r of [ { user: "Asha", stars: 5, at: 1 }, { user: "Dev", stars: 4, at: 2 }, { user: "Priya", stars: 5, at: 3 }, { user: "Ravi", stars: 3, at: 4 } ]) {\n  db.books.updateOne({ _id: 3 }, { $push: { latestReviews: { $each: [r], $sort: { at: -1 }, $slice: 3 } } })\n}\ndb.books.findOne({ _id: 3 }, { _id: 0, title: 1, latestReviews: 1 })',
      run: true
    },
    {
      h: '8. Computed pattern: store the numbers you show',
      t: "If every book page shows the number of reviews and the average rating, calculating them from the reviews collection on every view repeats the same work millions of times. The computed pattern stores reviewCount and ratingSum on the book and updates them with $inc whenever a review is added. The average is ratingSum / reviewCount.\n\nUse it when reads greatly outnumber writes. If the stored values ever drift, a periodic aggregation can recompute them from the source data.",
      code: 'use bookstore\nfunction addReview(bookId, stars) {\n  db.reviews.insertOne({ bookId, stars })\n  db.books.updateOne({ _id: bookId }, { $inc: { reviewCount: 1, ratingSum: stars } })\n}\naddReview(6, 5)\naddReview(6, 4)\ndb.books.aggregate([\n  { $match: { _id: 6 } },\n  { $project: { _id: 0, title: 1, reviewCount: 1, avg: { $divide: ["$ratingSum", "$reviewCount"] } } }\n])',
      run: true
    },
    {
      h: '9. Bucket pattern and time-series collections',
      t: "A temperature sensor sending one reading per minute creates 525,600 tiny documents a year. The bucket pattern groups readings into one document per sensor per hour, with an array of readings and precomputed summary fields. Fewer, larger documents mean smaller indexes and faster range queries.\n\nMongoDB automates this with time-series collections (MongoDB 5.0 and later): you insert one document per reading, and the server stores them in compressed buckets internally. Create one with a timeField (the time of the reading) and a metaField (what identifies the source). In the Practice Lab the collection behaves like a normal collection.",
      code: 'use m09\ndb.createCollection("readings", { timeseries: { timeField: "ts", metaField: "sensor", granularity: "minutes" } })\ndb.readings.insertMany([\n  { sensor: { id: "s1", room: "lab" }, ts: ISODate("2026-03-10T09:00:00Z"), tempC: 24.5 },\n  { sensor: { id: "s1", room: "lab" }, ts: ISODate("2026-03-10T09:01:00Z"), tempC: 25 },\n  { sensor: { id: "s1", room: "lab" }, ts: ISODate("2026-03-10T09:02:00Z"), tempC: 25.5 }\n])\ndb.readings.aggregate([\n  { $match: { "sensor.id": "s1" } },\n  { $group: { _id: "$sensor.room", avgTemp: { $avg: "$tempC" }, readings: { $sum: 1 } } }\n])',
      run: true
    },
    {
      h: '10. Polymorphic pattern',
      t: "A catalog sells books, electronics and courses. They share name, price and stock, but each type has its own attributes. Keep them in one products collection with a type field, shared fields at the top level and type-specific fields in their own sub-document. One index on { type: 1, price: 1 } serves listings of every type.\n\nThe application checks type to know which attributes to expect, and schema validation (Module 10) can enforce the shared fields for all types.",
      code: 'use m09\ndb.products.insertMany([\n  { _id: 1, type: "book", name: "Python Basics", price: 40, attrs: { pages: 320, author: "Arjun Mehta" } },\n  { _id: 2, type: "device", name: "Reader X", price: 7999, attrs: { screenInches: 6, storageGb: 16 } },\n  { _id: 3, type: "course", name: "MongoDB", price: 299, attrs: { modules: 15, certificate: true } }\n])\ndb.products.find({ price: { $lt: 1000 } }, { _id: 0, type: 1, name: 1, price: 1 })\ndb.products.findOne({ type: "device" }, { _id: 0, attrs: 1 })',
      run: true
    },
    {
      h: '11. Schema versioning and safe migrations',
      t: "Applications change. Suppose users had a single name field and you now want firstName and lastName. With millions of documents, you cannot stop the app to convert everything. Add a schemaVersion field. New code understands both versions: it reads version 1 by splitting name, and writes version 2. Documents are upgraded lazily when they are next saved, or in background batches.\n\nThe rule for safe migrations: first deploy code that reads both shapes, then migrate the data, then remove support for the old shape. Never the other way round.",
      code: 'use m09\ndb.people.insertMany([\n  { _id: 1, name: "Asha Rao", schemaVersion: 1 },\n  { _id: 2, firstName: "Dev", lastName: "Kumar", schemaVersion: 2 }\n])\ndb.people.updateMany({ schemaVersion: 1 }, [\n  { $set: {\n    firstName: { $arrayElemAt: [ { $split: ["$name", " "] }, 0 ] },\n    lastName: { $arrayElemAt: [ { $split: ["$name", " "] }, 1 ] },\n    schemaVersion: 2\n  } },\n  { $unset: "name" }\n])\ndb.people.find({}, { _id: 0 })',
      run: true
    },
    {
      h: '12. Retention, archiving and anti-patterns',
      t: "Data that grows forever eventually slows everything down. Plan retention from the start: TTL indexes delete short-lived data automatically (Module 06), old orders can move to an archive collection or cheaper storage, and Atlas Online Archive can tier old data to object storage automatically.\n\nAnd avoid the classic anti-patterns below. Each one appears reasonable at first and becomes painful at scale.",
      b: [
        'Unbounded arrays: an array that grows forever (every login, every comment). Move it to its own collection.',
        'Massive numbers of collections: one collection per user or per day. Use one collection with a field instead.',
        'Unnecessary $lookup: joining on every read for data that could be embedded or copied.',
        'Bloated documents: storing rarely used, large fields in a hot document. Split them out.',
        'Too many indexes: every index slows writes (Module 06).',
        'Case-insensitive duplicates: "Asha" and "asha" as different users. Normalize or use collation.'
      ]
    }
  ],
  lab: {
    title: 'Lab: Model a course platform',
    steps: [
      ['Create a course with its modules embedded (a bounded list read together).', 'use m09\ndb.courses.insertOne({ _id: "mdb", title: "MongoDB", modules: [ { n: 1, title: "Introduction" }, { n: 2, title: "BSON" } ], enrolledCount: 0 })\ndb.courses.findOne({ _id: "mdb" }, { _id: 0, title: 1, "modules.title": 1 })', 'Modules are always shown with the course and there are only 15, so embedding is right.', true],
      ['Enroll two students with a separate enrollments collection, and keep a computed count on the course.', 'use m09\ndb.courses.insertOne({ _id: "mdb", title: "MongoDB", enrolledCount: 0 })\nfor (const s of ["s1", "s2"]) {\n  db.enrollments.insertOne({ studentId: s, courseId: "mdb", progress: 0, completed: [] })\n  db.courses.updateOne({ _id: "mdb" }, { $inc: { enrolledCount: 1 } })\n}\ndb.courses.findOne({ _id: "mdb" }, { _id: 0, enrolledCount: 1 })', 'Enrollments can grow to millions, so they live in their own collection; the count is computed on write.', true],
      ['Mark lessons complete without duplicates.', 'use m09\ndb.enrollments.insertOne({ studentId: "s1", courseId: "mdb", completed: [] })\ndb.enrollments.updateOne({ studentId: "s1", courseId: "mdb" }, { $addToSet: { completed: 1 } })\ndb.enrollments.updateOne({ studentId: "s1", courseId: "mdb" }, { $addToSet: { completed: 1 } })\ndb.enrollments.findOne({}, { _id: 0, completed: 1 })', 'The completed list is bounded by the number of lessons, so embedding it in the enrollment is safe.', true],
      ['Make enrollment unique per student and course.', 'use m09\ndb.enrollments.createIndex({ studentId: 1, courseId: 1 }, { unique: true })', 'A compound unique index stops the same student from enrolling twice, even when two requests arrive together.', true]
    ]
  },
  examples: [
    {
      title: 'Count reviews per book from the referenced collection',
      code: 'use bookstore\ndb.reviews.insertMany([ { bookId: 3, stars: 5 }, { bookId: 3, stars: 4 }, { bookId: 1, stars: 5 } ])\ndb.reviews.aggregate([ { $group: { _id: "$bookId", reviews: { $sum: 1 }, avgStars: { $avg: "$stars" } } }, { $sort: { _id: 1 } } ])',
      run: true,
      explanation: 'With references from the child, per-parent statistics are a simple $group on the child collection.'
    },
    {
      title: 'Students of a course through the enrollments collection',
      code: 'use m09\ndb.enrollments.insertMany([\n  { studentId: "s1", courseId: "mdb", progress: 40 },\n  { studentId: "s2", courseId: "mdb", progress: 75 },\n  { studentId: "s3", courseId: "py", progress: 10 }\n])\ndb.enrollments.find({ courseId: "mdb" }, { _id: 0, studentId: 1, progress: 1 }).sort({ progress: -1 })',
      run: true,
      explanation: 'The same collection answers both directions of the many-to-many relationship: courses of a student and students of a course.'
    },
    {
      title: 'An order that copies the shipping address as a snapshot',
      code: 'use m09\ndb.orders.insertOne({ _id: 501, customerId: "c1", shipTo: { name: "Asha", city: "Hyderabad", pin: "500001" }, items: [ { sku: "PEN", qty: 2, price: 20 } ] })\ndb.orders.findOne({ _id: 501 }, { _id: 0, shipTo: 1 })',
      run: true,
      explanation: 'If the customer later moves, the order still shows where it was actually shipped.'
    },
    {
      title: 'Hourly buckets built with an upsert',
      code: 'use m09\nfor (const [min, t] of [[0, 24.5], [1, 25], [2, 25.5]]) {\n  db.buckets.updateOne(\n    { sensor: "s1", hour: "2026-03-10T09" },\n    { $push: { readings: { min, t } }, $inc: { count: 1, sum: t } },\n    { upsert: true }\n  )\n}\ndb.buckets.findOne({}, { _id: 0 })',
      run: true,
      explanation: 'This is the manual bucket pattern: one document per sensor per hour, created by the first reading. Time-series collections do this for you.'
    }
  ],
  best: [
    'Start from the access patterns: list the reads and writes and their frequency.',
    'Embed bounded data that is read with its parent; reference large, growing or shared data.',
    'Copy only stable, frequently displayed fields (extended reference) and decide how copies are updated.',
    'Snapshot values that must not change, such as prices on orders.',
    'Add a schemaVersion field before you need it.',
    'Plan retention and archiving at design time.'
  ],
  mistakes: [
    'Designing collections as if they were normalized SQL tables, then joining on every read.',
    'Embedding arrays that grow without limit.',
    'Copying data that changes often into thousands of documents.',
    'Migrating data before deploying code that can read both the old and new shapes.',
    'Creating one collection per customer or per day.'
  ],
  exercise: 'Model a food-delivery app: restaurants with menus, customers with saved addresses, orders with items and a delivery partner, and ratings. For each relationship decide embed or reference, name the pattern you use (snapshot, extended reference, subset, computed), and write one sample document per collection.',
  mini: 'In the Practice Lab, add a reviews collection for the bookstore, then use the computed pattern to keep reviewCount and ratingSum on two books and print each book\'s average rating.',
  takeaways: [
    'Store together what is read together, adjusted for growth, change and sharing.',
    'Embed bounded children; reference unbounded or shared ones from the child.',
    'Many-to-many relationships with their own data get their own collection.',
    'Extended reference, snapshot, subset, computed, bucket and polymorphic patterns solve common problems.',
    'Version your schema and migrate in the safe order: code first, then data.',
    'Avoid unbounded arrays, collection explosions and unnecessary joins.'
  ],
  quickRef: [
    'Embed: bounded + read together · Reference: unbounded, shared or independent',
    'Child reference: { bookId } + index · Many-to-many: enrollments collection',
    '$push: { list: { $each: [x], $sort: {...}, $slice: 3 } } (subset)',
    '$inc: { reviewCount: 1, ratingSum: stars } (computed)',
    'createCollection("r", { timeseries: { timeField, metaField } }) · schemaVersion'
  ],
  refs: [
    ['Data modeling introduction', 'https://www.mongodb.com/docs/manual/data-modeling/'],
    ['Embedded versus referenced data', 'https://www.mongodb.com/docs/manual/data-modeling/concepts/embedding-vs-references/'],
    ['Schema design patterns', 'https://www.mongodb.com/docs/manual/data-modeling/design-patterns/'],
    ['Time series collections', 'https://www.mongodb.com/docs/manual/core/timeseries-collections/'],
    ['Schema design anti-patterns', 'https://www.mongodb.com/docs/manual/data-modeling/design-antipatterns/']
  ],
  quiz: [
    ['A book can have tens of thousands of reviews. Where should the reviews live?', ['Embedded in the book', 'In a reviews collection with a bookId field', 'In the authors collection', 'In an index'], 1, 'Unbounded children are referenced from the child.'],
    ['Why does an order item store its own price?', ['To save space', 'As a snapshot of the price actually paid', 'Because books have no price', 'To speed up indexes'], 1, 'The order must not change when the book price changes later.'],
    ['Which pattern embeds only the latest few items of a long list?', ['Computed', 'Subset', 'Bucket', 'Polymorphic'], 1, 'The full list stays in its own collection.'],
    ['What is the safe order for a schema migration?', ['Migrate data, then deploy code', 'Deploy code that reads both shapes, then migrate data', 'Delete old data first', 'Stop the application for a day'], 1, 'Code that understands both shapes keeps the app working during migration.'],
    ['Which is an anti-pattern?', ['A reviews collection with bookId', 'An array of every login event inside the user document', 'An enrollments collection', 'A schemaVersion field'], 1, 'Arrays that grow forever make documents huge and slow.']
  ],

  skills: ['Choose embed or reference', 'Model relationships of any cardinality', 'Apply schema design patterns', 'Plan migrations and retention'],
  prereq: ['Module 05: updates and array operators', 'Module 07: $lookup and $group'],
  analogy: 'Modeling is like packing for a trip. Things you use together every day (toothbrush and toothpaste) go in the same bag. Bulky things you rarely need stay at home and you fetch them when required. You do not carry your entire wardrobe (an unbounded array) in your hand luggage.',
  why: 'Data modeling decides how fast and how maintainable an application will be for years. It is the most important MongoDB design skill and a standard system design interview topic: "How would you model a social feed, a chat app or an e-commerce store in MongoDB?"',
  workflow: {
    title: 'Designing a document model',
    nodes: [
      ['workload', 'Workload', 'List operations and frequency', 'Book page 10,000/min, add review 50/min', 'Access patterns', 'Know which reads and writes matter most.'],
      ['entities', 'Entities', 'Identify things and relationships', 'books, reviews, authors', 'Relationship map', 'Note the cardinality of each relationship.'],
      ['decide', 'Embed or reference', 'Apply the decision rules', 'reviews: reference', 'First draft', 'Bounded and read together → embed.'],
      ['patterns', 'Apply patterns', 'Subset, computed, snapshot...', 'latest 3 reviews + reviewCount', 'Optimized draft', 'Patterns make the hottest reads cheap.'],
      ['validate', 'Validate', 'Check each access pattern is one efficient query', 'book page = 1 findOne', 'Verified model', 'If a hot read needs many queries, revisit.'],
      ['evolve', 'Evolve', 'Version and migrate safely', 'schemaVersion: 2', 'Maintainable model', 'Designs change; plan for it.']
    ],
    explanation: 'Design from the workload, map the relationships, choose embed or reference, apply patterns for the hottest operations and confirm every important access pattern is a single efficient query.'
  },
  caseStudy: {
    title: 'Migrating a display name without downtime',
    problem: 'A learning platform stored one name field and needed separate first and last names for certificates, without taking the site offline for its 3 million users.',
    data: 'users: { _id, name, email }. Certificates, profiles and emails all read name.',
    steps: ['The team released version A of the code: it read firstName/lastName if present, otherwise split name, and wrote both shapes with schemaVersion: 2.', 'A background job converted version 1 documents in batches of 1,000 with a pipeline update, pausing when load was high.', 'They monitored the count of { schemaVersion: 1 } until it reached zero.', 'Version B of the code removed the fallback and stopped writing name.'],
    result: 'The migration finished in two days with no downtime and no errors on certificates.',
    limitations: 'Names that do not split cleanly into two parts (single names, three-part names) were flagged for the users to confirm on their profile page.'
  },
  exercises: [
    { title: 'Embed or reference?', objective: 'Apply the decision rules.', problem: 'A customer has at most 5 saved addresses, always shown on the checkout page. How should they be stored?', options: ['Separate addresses collection', 'Embedded array in the customer document', 'One collection per customer', 'In the orders collection only'], answer: 1, hints: ['Bounded and read together.'], solution: ['Embed the addresses array.'], explanation: 'A small, bounded list read with its parent should be embedded.' },
    { title: 'Subset size', objective: 'Trace $push with $slice.', problem: 'Four reviews are pushed one at a time with $push: { latest: { $each: [r], $sort: { at: -1 }, $slice: 3 } }. How many reviews are embedded at the end?', answer: 3, hints: ['$slice caps the array.'], solution: ['3'], explanation: 'The oldest review is dropped when the fourth is added.' },
    { title: 'Average from computed fields', objective: 'Use computed values.', problem: 'A book has reviewCount 4 and ratingSum 18. What is its average rating?', answer: 4.5, tolerance: 0.001, hints: ['Divide the sum by the count.'], solution: ['18 / 4 = 4.5'], explanation: 'Store the sum and the count; compute the average when you display it.' },
    { title: 'Name the pattern', type: 'Short answer', objective: 'Recall pattern names.', problem: 'Which pattern copies a few frequently displayed fields of a referenced document (such as the customer name) into the referencing document?', accept: ['extended reference', 'extended reference pattern', 'the extended reference pattern'], keywords: ['extended', 'reference'], hints: ['It extends a reference.'], solution: ['The extended reference pattern'], explanation: 'It avoids a $lookup for data that is displayed often and changes rarely.' }
  ],
  checks: [
    ['Which relationship is best modeled with a separate collection holding both ids?', ['A user and their one profile photo', 'Students and courses with progress per enrollment', 'An order and its three items', 'A book and its two dimensions'], 1, 'Many-to-many with its own data gets its own collection.'],
    ['What does a time-series collection do internally?', ['Stores each reading in its own collection', 'Groups measurements into compressed buckets', 'Deletes data every hour', 'Disables indexes'], 1, 'It applies the bucket pattern automatically.'],
    ['Why add a schemaVersion field?', ['It speeds up indexes', 'The application can tell which document shape it is reading during migrations', 'MongoDB requires it', 'It encrypts documents'], 1, 'Versioning lets old and new shapes coexist safely.']
  ],
  cheat: ['Read together → embed · grows / shared → reference', 'Child reference + index for one-to-many', 'Many-to-many with data → enrollments collection', 'Patterns: extended reference · snapshot · subset · computed · bucket · polymorphic', 'Migrate: code reads both → move data → drop old shape'],
  next: 'Module 10 protects your data: schema validation with $jsonSchema, required fields, types, ranges, enums and patterns, validation levels and actions, finding invalid documents, rolling out rules safely and combining validation with unique indexes.'
};
