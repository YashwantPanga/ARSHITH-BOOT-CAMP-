export default {
  n: 2,
  title: 'BSON, Documents and Data Types',
  description: 'How MongoDB stores documents as BSON, the data types you will use every day (strings, 32-bit and 64-bit integers, doubles, Decimal128, booleans, dates, null, ObjectId, arrays and nested documents), checking types with $type, money and precision, dates and time zones, missing fields versus null, field name rules, the 16 MB document limit and Extended JSON.',
  intro: "Every document you insert is stored as BSON, short for Binary JSON. BSON looks like JSON when you print it, but it is a binary format with many more data types. JSON has only one kind of number; BSON has 32-bit integers, 64-bit integers, doubles and Decimal128. JSON has no date type; BSON stores real dates. These types decide how values sort, how they compare and how much space they take.\n\nTypes matter more than beginners expect. If one document stores a price as the number 25 and another stores it as the string \"25\", a query for price greater than 20 finds only the first one. A total calculated with doubles may show 0.30000000000000004 instead of 0.3. A date stored as a string cannot be grouped by month. Choosing the right type once saves many bugs later.\n\nIn this module you will meet each important type, inspect types with $type, learn when to use Decimal128 for money, see how arrays and nested documents behave in queries, and understand the difference between a missing field and a null value. Run the examples in the Practice Lab and change the values to see how the results change.",
  objectives: [
    'Explain what BSON is and why MongoDB uses it instead of plain JSON.',
    'Choose the right type for text, whole numbers, decimals, money, dates and flags.',
    'Inspect the type of any field with $type in a query or an aggregation.',
    'Explain the parts of an ObjectId and when to use your own _id values.',
    'Predict how arrays and nested documents match in queries.',
    'Tell apart a missing field and a null value, and know the document size limits.'
  ],
  terms: [
    ['BSON', 'Binary JSON: the typed binary format for documents on disk and on the network.'],
    ['int (Int32)', 'A 32-bit whole number, from about -2.1 billion to 2.1 billion.'],
    ['long (Int64)', 'A 64-bit whole number for very large counts and ids.'],
    ['double', 'A 64-bit floating-point number. Fast, but cannot store some decimals exactly.'],
    ['Decimal128', 'A 128-bit decimal number that stores values such as 0.1 exactly. Used for money.'],
    ['Date', 'A point in time stored as milliseconds since 1 January 1970 UTC.'],
    ['ObjectId', 'A 12-byte unique id with a creation timestamp inside it; the default _id.'],
    ['Array', 'An ordered list of values, which can be of any type, including documents.'],
    ['Embedded document', 'A document stored as the value of a field inside another document.'],
    ['$type', 'An operator that matches or returns the BSON type of a value.'],
    ['Extended JSON', 'A JSON format that keeps BSON types, such as {"$date": ...} and {"$numberDecimal": ...}.'],
    ['16 MB limit', 'The maximum size of one BSON document.']
  ],
  diagramTitle: 'One document, many BSON types',
  ascii: '  {\n    _id:      ObjectId("665f1c2e...")      objectId   unique id + creation time\n    title:    "River Maps"                 string     UTF-8 text\n    price:    25                           int        32-bit whole number\n    rating:   4.5                          double     floating point\n    fee:      Decimal128("1499.50")        decimal    exact decimal for money\n    inStock:  true                         bool\n    released: ISODate("2026-01-15T00:00Z") date       UTC milliseconds\n    tags:     ["maps", "outdoors"]         array      ordered list\n    author:   { name: "Meera", id: 1 }     object     embedded document\n    notes:    null                         null       value is known to be empty\n  }',
  diagramExplain: 'Each value carries its type. Queries compare values by type, sorting follows a fixed type order, and the type decides how much space the value takes. Printing hides some of this detail, so use $type when you need to be sure.',
  sections: [
    {
      h: '1. JSON and BSON',
      t: "JSON is a text format that people can read. BSON is the binary form MongoDB actually stores. BSON adds types that JSON lacks (dates, ObjectId, exact decimals, binary data, separate integer sizes) and stores lengths up front, so the server can skip quickly over fields it does not need.\n\nYou rarely see BSON directly. mongosh, Compass and the drivers convert it into objects in your language and print it in a JSON-like form. When you export data as text, MongoDB uses Extended JSON so that the types survive the trip (section 12).",
      table: [
        ['', 'JSON', 'BSON'],
        ['Format', 'Text', 'Binary'],
        ['Numbers', 'One number type', 'int, long, double, Decimal128'],
        ['Dates', 'Only as strings', 'Real Date type'],
        ['Ids', 'Strings or numbers', 'ObjectId plus any other type'],
        ['Binary data', 'Must be base64 text', 'Binary type'],
        ['Used for', 'APIs, config files', 'MongoDB storage and network traffic']
      ]
    },
    {
      h: '2. The types you will use every day',
      t: "The example inserts one document with eleven different values and then asks MongoDB to report the type of each field with the $type expression. Notice three things. Whole numbers typed in mongosh are stored as int when they fit in 32 bits, while 1.62 is a double. Decimal128 must be created with NumberDecimal (or Decimal128) from a string. A field that does not exist reports the type missing, which is different from null.",
      code: 'use m02\ndb.types.insertOne({\n  _id: 1, name: "Asha", age: 21, height: 1.62,\n  joined: ISODate("2026-01-15T00:00:00Z"), active: true, nickname: null,\n  skills: ["Python"], address: { city: "Pune" },\n  fee: NumberDecimal("1499.50"), views: NumberLong("9000000000")\n})\ndb.types.aggregate([{ $project: {\n  _id: 0, name: { $type: "$name" }, age: { $type: "$age" }, height: { $type: "$height" },\n  joined: { $type: "$joined" }, active: { $type: "$active" }, nickname: { $type: "$nickname" },\n  skills: { $type: "$skills" }, address: { $type: "$address" }, fee: { $type: "$fee" },\n  views: { $type: "$views" }, phone: { $type: "$phone" }\n} }])',
      run: true
    },
    {
      h: '3. Finding values by type',
      t: "$type also works in a query filter. It is the fastest way to find documents where a field has the wrong type, for example a price saved as a string by an old version of your app. You can name a type (\"string\", \"int\", \"double\", \"date\") or use the alias \"number\", which matches every numeric type.\n\nIn the bookstore data, most ratings are doubles such as 4.5, but City Walks has rating 4, which mongosh stored as an int. A query for doubles misses it; a query for \"number\" finds all of them. Kitchen Basics has no rating at all, so neither query returns it.",
      code: 'use bookstore\ndb.books.find({ rating: { $type: "double" } }, { _id: 0, title: 1, rating: 1 })\ndb.books.countDocuments({ rating: { $type: "number" } })',
      run: true
    },
    {
      h: '4. ObjectId and choosing your own _id',
      t: "If you insert a document without _id, a 12-byte ObjectId is created for you. The first 4 bytes are the creation time in seconds, the next 5 are random for each process, and the last 3 are a counter. Because the time comes first, ObjectIds created later usually sort after earlier ones, and getTimestamp() reads the creation time back.\n\nYou may use any unique, immutable value as _id: an order number, an email address or a code such as \"c1\". A natural key saves an extra index and makes documents easy to find. Do not use a value that can change, such as a phone number, because _id can never be updated. The _id field can be any type except an array.",
      code: 'const id = ObjectId("665f1c2e0000000000000001")\nid.getTimestamp()\ntypeof id.toString()',
      run: true
    },
    {
      h: '5. Numbers, precision and money',
      t: "Doubles are binary fractions, so some decimal values cannot be stored exactly. 0.1 + 0.2 gives 0.30000000000000004. That is fine for a rating or a temperature, but not for money, where every paisa must add up.\n\nFor money you have two good choices. Store integer minor units (paise or cents) as int or long: 1499.50 rupees becomes 149950. Or store Decimal128 values, which keep decimal digits exactly. Whatever you choose, use it everywhere and store the currency too. Mixing doubles, decimals and strings for the same field is the real danger.\n\nWhole numbers that fit in 32 bits (up to 2,147,483,647) are stored as int. Larger counters, such as total views of a popular video, need long (NumberLong).",
      code: '0.1 + 0.2\nuse m02\ndb.money.insertOne({ _id: 1, a: NumberDecimal("0.1"), b: NumberDecimal("0.2") })\ndb.money.aggregate([{ $project: { _id: 0, exact: { $add: ["$a", "$b"] } } }])',
      run: true
    },
    {
      h: '6. Dates and time zones',
      t: "A BSON Date stores milliseconds since 1 January 1970 in UTC. mongosh prints dates as ISODate(\"...Z\"), where Z means UTC. Store real dates, not strings: dates sort correctly, compare with $gte and $lt, and can be grouped by day or month in aggregations.\n\nConvert to the user's time zone only when you display the date. 10:15 in Hyderabad (UTC+5:30) is 04:45 UTC. To find a whole month, use a half-open range: greater than or equal to the first instant of the month and less than the first instant of the next month. This never misses the last milliseconds of a day.",
      code: 'use bookstore\ndb.orders.find(\n  { orderDate: { $gte: ISODate("2026-03-01T00:00:00Z"), $lt: ISODate("2026-04-01T00:00:00Z") } },\n  { _id: 1, customer: 1, orderDate: 1 }\n)',
      run: true
    },
    {
      h: '7. Arrays',
      t: "An array is an ordered list. A query for a single value matches when any element equals it: { tags: \"code\" } finds every book that has code among its tags. A query with an array value means exact equality of the whole array, including the order of the elements.\n\nThe example shows both. [\"code\", \"data\"] matches Data Patterns and SQL Made Simple, whose tags are stored in that order. The reversed array matches nothing. Use $all (Module 04) when you want \"contains all of these, in any order\".",
      code: 'use bookstore\ndb.books.find({ tags: "code" }, { _id: 0, title: 1 })\ndb.books.find({ tags: ["code", "data"] }, { _id: 0, title: 1 })\ndb.books.countDocuments({ tags: ["data", "code"] })',
      run: true
    },
    {
      h: '8. Embedded documents and dot notation',
      t: "A field can hold a whole document, such as an address. To query a field inside it, use dot notation in quotes: \"address.city\". Matching the whole embedded document is strict: the fields must be the same, with the same values, in the same order. That is why dot notation is almost always what you want.\n\nDot notation also reaches into arrays of documents. { \"items.bookId\": 3 } finds orders where any item has bookId 3.",
      code: 'use m02\ndb.people.insertOne({ _id: 1, name: "Ravi", address: { city: "Hyderabad", pin: "500001" } })\ndb.people.countDocuments({ "address.city": "Hyderabad" })\ndb.people.countDocuments({ address: { pin: "500001", city: "Hyderabad" } })\nuse bookstore\ndb.orders.find({ "items.bookId": 3 }, { _id: 1, customer: 1 })',
      run: true
    },
    {
      h: '9. Missing fields and null',
      t: "A field can be missing (not present at all) or present with the value null. The query { rating: null } matches both, which surprises many people. Kitchen Basics has no rating field, so it matches.\n\nTo find only documents where the field is absent, use { rating: { $exists: false } }. To find only explicit nulls, use { rating: { $type: \"null\" } }. Decide in your design whether \"unknown\" is stored as null or simply left out, and be consistent.",
      code: 'use bookstore\ndb.books.find({ rating: null }, { _id: 0, title: 1 })\ndb.books.countDocuments({ rating: { $exists: false } })\ndb.books.countDocuments({ rating: { $type: "null" } })',
      run: true
    },
    {
      h: '10. Field name rules',
      t: "_id is reserved for the primary key and is always the first field. Field names are case-sensitive: price and Price are different fields. A field name cannot contain the null character. MongoDB 5.0 and later allow names that contain dots or start with $, but they are awkward to query and need special operators such as $getField, so avoid them.\n\nKeep names short but clear. Every document repeats its field names, so a 30-character name stored in 100 million documents adds real storage. Prefer camelCase or snake_case and use one style across the whole database.",
      b: [
        'Good: title, unitPrice, createdAt, customerId',
        'Avoid: "unit.price" (a dot inside the name), "$total" (leading $), Title next to title',
        'Store the same concept with the same name and type in every document'
      ]
    },
    {
      h: '11. Document size limits',
      t: "One BSON document can be at most 16 MB, and documents can be nested at most 100 levels deep. These limits protect memory and network traffic. A typical book or order document is a few hundred bytes, far below the limit.\n\nIf a document keeps growing, for example an array that collects every page view, the design is wrong long before 16 MB: each update rewrites a larger and larger document. Move growing data into its own collection (Module 09). Files such as videos or large PDFs belong in object storage or in GridFS, which splits a file into chunks. Object.bsonsize() tells you how big a document is.",
      code: 'use bookstore\nObject.bsonsize(db.books.findOne({ _id: 1 }))\nObject.bsonsize(db.orders.findOne({ _id: 104 }))',
      run: true
    },
    {
      h: '12. Extended JSON for import and export',
      t: "Plain JSON would lose types: a date would become a string and a Decimal128 would become an ordinary number. Extended JSON keeps them by wrapping special values. Tools such as mongoexport and mongoimport, and the EJSON helpers in drivers, use it.\n\nRelaxed mode keeps ordinary numbers readable. Canonical mode wraps every number so that the exact type survives, which is useful when moving data between systems.",
      code: '{\n  "_id": { "$oid": "665f1c2e0000000000000001" },\n  "title": "River Maps",\n  "price": 25,\n  "fee": { "$numberDecimal": "1499.50" },\n  "released": { "$date": "2026-01-15T00:00:00Z" }\n}',
      lang: 'json'
    }
  ],
  lab: {
    title: 'Lab: Find and fix wrong types',
    steps: [
      ['Insert three products. One of them has its price stored as text by mistake.', 'use m02\ndb.products.insertMany([\n  { _id: 1, name: "Pen", price: 20 },\n  { _id: 2, name: "Pad", price: "45" },\n  { _id: 3, name: "Bag", price: 899.5 }\n])\ndb.products.find({ price: { $gt: 10 } }, { _id: 0, name: 1 })', 'Only Pen and Bag are found. The string "45" is never compared with numbers.', true],
      ['Find documents whose price is not a number.', 'use m02\ndb.products.insertMany([{ _id: 1, name: "Pen", price: 20 }, { _id: 2, name: "Pad", price: "45" }])\ndb.products.find({ price: { $not: { $type: "number" } } })', '$type with $not lists the bad documents. Run this check whenever you import data.', true],
      ['Convert the string to a number with a pipeline update.', 'use m02\ndb.products.insertOne({ _id: 2, name: "Pad", price: "45" })\ndb.products.updateMany(\n  { price: { $type: "string" } },\n  [{ $set: { price: { $toInt: "$price" } } }]\n)\ndb.products.findOne({ _id: 2 })', 'An update written as an array is a pipeline update, so $toInt can read the old value. Module 05 explains pipeline updates.', true],
      ['Check the size of a document.', 'use bookstore\nObject.bsonsize(db.customers.findOne({ _id: "c1" }))', 'Small documents are quick to read, cache and send over the network.', true]
    ]
  },
  examples: [
    {
      title: 'Compare a number with a string',
      code: 'use m02\ndb.t.insertMany([{ _id: 1, v: 5 }, { _id: 2, v: "5" }])\ndb.t.find({ v: 5 })\ndb.t.find({ v: "5" })',
      run: true,
      explanation: 'The number 5 and the string "5" are different values of different types. Each query finds only its own type.'
    },
    {
      title: 'Read the type of every field in a book',
      code: 'use bookstore\ndb.books.aggregate([\n  { $match: { _id: 7 } },\n  { $project: { _id: 0, title: { $type: "$title" }, price: { $type: "$price" }, tags: { $type: "$tags" }, rating: { $type: "$rating" } } }\n])',
      run: true,
      explanation: 'Kitchen Basics has an empty tags array and no rating, so rating reports missing.'
    },
    {
      title: 'Use integer paise for money',
      code: 'use m02\ndb.payments.insertMany([\n  { _id: 1, amountPaise: 149950, currency: "INR" },\n  { _id: 2, amountPaise: 9999, currency: "INR" }\n])\ndb.payments.aggregate([\n  { $group: { _id: "$currency", totalPaise: { $sum: "$amountPaise" } } },\n  { $project: { _id: 0, currency: "$_id", totalRupees: { $divide: ["$totalPaise", 100] } } }\n])',
      run: true,
      explanation: 'Adding whole numbers is always exact. Divide by 100 only when you display the amount.'
    },
    {
      title: 'Sort order across types',
      code: 'use m02\ndb.mixed.insertMany([{ _id: 1, v: "apple" }, { _id: 2, v: 10 }, { _id: 3, v: null }, { _id: 4, v: true }, { _id: 5, v: 2 }])\ndb.mixed.find({}, { _id: 0, v: 1 }).sort({ v: 1 })',
      run: true,
      explanation: 'When types are mixed, MongoDB sorts by type first: null, then numbers, then strings, then booleans and so on. Mixed types are a sign of a data quality problem.'
    }
  ],
  best: [
    'Pick one type per field and use it in every document.',
    'Store money as integer minor units or Decimal128, never as doubles or strings.',
    'Store dates as BSON Date in UTC and convert to local time only for display.',
    'Use natural, immutable keys for _id when they exist; otherwise let MongoDB create an ObjectId.',
    'Check imported data with $type before using it.',
    'Keep documents small and move growing lists into their own collection.'
  ],
  mistakes: [
    'Saving numbers from a web form as strings, so range queries and sums silently skip them.',
    'Using doubles for money and getting totals such as 99.99000000000001.',
    'Storing dates as strings such as "05/03/2026", which sort and compare incorrectly.',
    'Expecting { tags: ["data", "code"] } to match regardless of order.',
    'Treating { field: null } as "field is missing only"; it also matches explicit nulls.'
  ],
  exercise: 'Design a payments document for an Indian e-commerce app: payment id, order id, amount, currency, method, status and created time. Choose a BSON type for each field, explain each choice, and write one sample document using the right constructors (NumberDecimal or integer paise, ISODate).',
  mini: 'In the Practice Lab, insert five documents into m02.scores where score is sometimes an int, sometimes a double and once a string. Then write one query that counts only numeric scores and one that lists the bad document.',
  takeaways: [
    'MongoDB stores documents as BSON, which has more types than JSON.',
    'Use int or long for whole numbers, double for measurements and Decimal128 or minor units for money.',
    'Dates are UTC milliseconds; query them with half-open ranges.',
    'An array matches a single value if any element equals it; whole-array equality is order-sensitive.',
    '{ field: null } matches missing and null; $exists and $type tell them apart.',
    'A document can be at most 16 MB and 100 levels deep.'
  ],
  quickRef: [
    '{ price: { $type: "number" } } · { price: { $type: "string" } }',
    '{ $project: { t: { $type: "$field" } } }',
    'NumberDecimal("9.99") · NumberLong("9000000000") · ISODate("2026-01-15T00:00:00Z")',
    'ObjectId("...").getTimestamp() · Object.bsonsize(doc)',
    '{ rating: { $exists: false } } · { "address.city": "Pune" }'
  ],
  refs: [
    ['BSON types', 'https://www.mongodb.com/docs/manual/reference/bson-types/'],
    ['$type query operator', 'https://www.mongodb.com/docs/manual/reference/operator/query/type/'],
    ['ObjectId', 'https://www.mongodb.com/docs/manual/reference/method/ObjectId/'],
    ['Model monetary data', 'https://www.mongodb.com/docs/manual/tutorial/model-monetary-data/'],
    ['MongoDB Extended JSON', 'https://www.mongodb.com/docs/manual/reference/mongodb-extended-json/']
  ],
  quiz: [
    ['Which type stores 0.1 exactly?', ['double', 'Decimal128', 'int', 'string with a number inside'], 1, 'Decimal128 stores decimal digits exactly; doubles are binary fractions.'],
    ['What does { tags: "code" } match?', ['Only documents whose tags array is exactly ["code"]', 'Documents where any element of tags equals "code"', 'Documents without tags', 'Nothing, because tags is an array'], 1, 'A single value matches any array element.'],
    ['What is the maximum size of one BSON document?', ['1 MB', '16 MB', '100 MB', 'Unlimited'], 1, 'The limit is 16 MB per document.'],
    ['Which query finds only documents that have no rating field at all?', ['{ rating: null }', '{ rating: { $exists: false } }', '{ rating: 0 }', '{ rating: "" }'], 1, '{ rating: null } also matches explicit nulls; $exists: false matches only missing fields.'],
    ['What is stored in the first 4 bytes of an ObjectId?', ['A random number', 'The creation time in seconds', 'The collection name', 'A counter'], 1, 'The timestamp comes first, which is why getTimestamp() works.']
  ],

  skills: ['Choose correct BSON types', 'Inspect and fix field types', 'Handle money and dates safely', 'Query arrays and nested documents'],
  prereq: ['Module 01: documents and collections'],
  analogy: 'BSON types are like the labels on kitchen containers. Sugar and salt look the same, so you label them. A value printed as 25 might be a number or text; the BSON type is the label that tells MongoDB how to compare, sort and add it.',
  why: 'Type mistakes are among the most common bugs in real MongoDB applications: wrong totals, missing search results and broken reports. Knowing BSON types, money handling and null versus missing is also a favorite interview topic.',
  workflow: {
    title: 'From a value in your code to a stored BSON field',
    nodes: [
      ['value', 'Your value', 'A value in your program', '1499.50 rupees', 'Raw value', 'Every value starts in your application.'],
      ['choose', 'Choose type', 'Pick the BSON type on purpose', 'Decimal128 or 149950 paise', 'Typed value', 'Money needs an exact type.'],
      ['encode', 'Encode', 'The driver turns it into BSON', 'NumberDecimal("1499.50")', 'BSON bytes', 'The driver serializes documents to BSON.'],
      ['store', 'Store', 'The server writes the document', 'payments collection', 'Stored document', 'The type is saved with the value.'],
      ['query', 'Query', 'Filters compare by type', '{ amount: { $gt: 1000 } }', 'Matching documents', 'Only values of a comparable type match.'],
      ['check', 'Check', 'Audit with $type', '{ amount: { $not: { $type: "number" } } }', 'Clean data', 'Regular checks catch wrong types early.']
    ],
    explanation: 'The type you choose in your application travels all the way to storage and decides how every later query behaves. Choose deliberately and check regularly.'
  },
  caseStudy: {
    title: 'The report that missed half the sales',
    problem: 'A shop\'s daily revenue report showed far less money than the payment gateway reported.',
    data: 'An old mobile app version had saved amount as a string ("499.00"), while the website saved it as a double. $sum silently ignores strings.',
    steps: ['The team counted documents by type with { amount: { $type: "string" } } and found 41 percent were strings.', 'They wrote a pipeline update that converted every amount to integer paise with $toDecimal, $multiply and $toLong.', 'They fixed the mobile app to send numbers and added a schema validator requiring amountPaise to be a long or int (Module 10).', 'They re-ran the report and compared it with the gateway totals.'],
    result: 'Reported revenue matched the gateway to the paisa, and the validator rejected the next bad write during testing.',
    limitations: 'The conversion ran in batches during low traffic, and the team kept a backup of the original values until the numbers were verified.'
  },
  exercises: [
    { title: 'Pick the money type', objective: 'Choose a safe type for currency.', problem: 'Which storage choice is safe for prices in an online shop?', options: ['double', 'Integer paise or Decimal128', 'A string such as "499.00"', 'A boolean'], answer: 1, hints: ['Think about 0.1 + 0.2.'], solution: ['Integer minor units or Decimal128.'], explanation: 'Both store exact values; doubles do not.' },
    { title: 'Count the matches', objective: 'Predict array matching.', problem: 'In the Practice Lab bookstore, how many books does db.books.countDocuments({ tags: "code" }) return?', answer: 3, hints: ['Python Basics, Data Patterns and one more.'], solution: ['Python Basics, Data Patterns and SQL Made Simple: 3.'], explanation: 'A single value matches any element of the tags array.' },
    { title: 'ObjectId size', objective: 'Recall the ObjectId structure.', problem: 'How many bytes long is an ObjectId?', answer: 12, hints: ['4 + 5 + 3.'], solution: ['12 bytes: timestamp, random value and counter.'], explanation: 'Printed as hex, 12 bytes become 24 characters.' },
    { title: 'Name the operator', type: 'Short answer', objective: 'Recall type checking.', problem: 'Which query operator matches documents by the BSON type of a field?', accept: ['$type', 'type'], hints: ['It starts with $ and names what you are checking.'], solution: ['$type'], explanation: 'For example { price: { $type: "string" } }.' }
  ],
  checks: [
    ['How is a whole number such as 25 typed in mongosh stored?', ['As a string', 'As a 32-bit int', 'As Decimal128', 'As a date'], 1, 'mongosh stores whole numbers that fit in 32 bits as int; 4.5 is stored as a double.'],
    ['Which range finds every order placed in March 2026?', ['$gte March 1 and $lte March 31 00:00', '$gte March 1 and $lt April 1', '$gt March 1 and $lt March 31', '$eq "2026-03"'], 1, 'A half-open range includes the whole of 31 March.'],
    ['Why should files such as videos not be stored inside normal documents?', ['MongoDB cannot store binary data', 'Documents are limited to 16 MB and large documents are slow', 'Videos are not allowed', 'It disables indexes'], 1, 'Use object storage or GridFS for large files.']
  ],
  cheat: ['int · long · double · Decimal128 · string · bool · date · null · objectId · array · object', '$type: "number" matches every numeric type', 'Money: integer paise or NumberDecimal("...")', 'Dates: UTC, half-open ranges', 'null matches missing too · $exists: false for missing only'],
  next: 'Module 03 puts documents to work: inserting one or many, reading with find and findOne, projections, sorting, limits and skips, cursors, counting, collation and reliable pagination.'
};
