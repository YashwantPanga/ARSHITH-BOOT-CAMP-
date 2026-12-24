export default {
  n: 7,
  title: 'Aggregation Fundamentals',
  description: 'The aggregation pipeline and how documents flow through stages: $match, $project, $addFields and $set, $group with accumulators, $sort, $limit, $skip and $count, $unwind for arrays, $lookup joins, arithmetic and string expressions, conditional expressions ($cond, $ifNull, $switch), array expressions ($size, $filter, $map, $reduce), date grouping, safe type conversion and pipeline performance.',
  intro: "find() returns documents as they are stored. Reports and dashboards need more: total revenue per month, the best-selling book, the average order value per city, how many books carry each tag. The aggregation framework answers these questions on the server, close to the data, instead of downloading everything into your application.\n\nAn aggregation is a pipeline: a list of stages. Documents enter the first stage, each stage transforms the stream (filters it, reshapes it, groups it, joins it) and passes the result to the next stage, like an assembly line in a factory. Because every stage does one simple job, even complex reports stay readable: filter paid orders, split them into line items, group by book, sort by quantity, keep the top three.\n\nIn this module you will learn the stages and expressions used in almost every real pipeline. Build the examples step by step in the Practice Lab: run the pipeline with one stage, look at the output, then add the next stage. That is exactly how experienced developers write aggregations.",
  objectives: [
    'Explain how documents flow through an aggregation pipeline.',
    'Filter and reshape documents with $match, $project, $addFields, $set and $unset.',
    'Summarize data with $group and accumulators, then $sort, $limit and $count.',
    'Turn array elements into documents with $unwind and join collections with $lookup.',
    'Compute values with arithmetic, string, conditional, array and date expressions.',
    'Write pipelines that are efficient and robust against bad data.'
  ],
  terms: [
    ['Pipeline', 'An ordered array of stages that transforms a stream of documents.'],
    ['Stage', 'One step of a pipeline, such as { $match: {...} } or { $group: {...} }.'],
    ['Expression', 'A formula evaluated for each document, such as { $multiply: ["$price", "$qty"] }.'],
    ['Field path', 'A string starting with $ that refers to a field value, such as "$price".'],
    ['$match', 'Keeps only documents that match a filter.'],
    ['$project / $addFields', 'Reshape documents: choose fields / add computed fields.'],
    ['$group', 'Groups documents by a key and computes values per group.'],
    ['Accumulator', 'An operator that combines values in a group: $sum, $avg, $min, $max, $push.'],
    ['$unwind', 'Outputs one document per element of an array field.'],
    ['$lookup', 'Joins documents from another collection into an array field.'],
    ['$cond', 'Returns one value if a condition is true and another if it is false.'],
    ['allowDiskUse', 'Lets large stages use temporary files instead of failing at the memory limit.']
  ],
  diagramTitle: 'Documents flowing through a pipeline',
  ascii: '  orders (6 documents)\n     │\n  { $match: { status: "paid" } }                    4 paid orders\n     │\n  { $unwind: "$items" }                              6 line items, one per document\n     │\n  { $group: { _id: "$items.bookId",\n              copies: { $sum: "$items.qty" } } }    one document per book\n     │\n  { $sort: { copies: -1 } }                          best sellers first\n     │\n  { $limit: 3 }                                      top 3\n     ▼\n  result',
  diagramExplain: 'Each stage receives the output of the previous stage. The number of documents can shrink ($match, $group, $limit), grow ($unwind) or stay the same ($project, $sort), and the shape of the documents can change completely.',
  sections: [
    {
      h: '1. Your first pipeline',
      t: "db.collection.aggregate([...]) runs a pipeline. This one answers \"how much did each customer spend on paid orders?\". $match keeps paid orders, $group creates one document per customer with the sum of their totals, and $sort puts the biggest spenders first.\n\nIn $group, _id is the grouping key and every other field is an accumulator. \"$customer\" and \"$total\" are field paths: the $ in front means \"the value of this field\".",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customer", spent: { $sum: "$total" }, orders: { $sum: 1 } } },\n  { $sort: { spent: -1 } }\n])',
      run: true
    },
    {
      h: '2. Reshaping with $project, $addFields, $set and $unset',
      t: "$project chooses and renames fields and can compute new ones. Like a find projection, 1 keeps a field and 0 removes it; any other expression creates a computed field. $addFields (or its alias $set) keeps every existing field and adds or overwrites the ones you list. $unset removes fields.\n\nUse $project at the end of a pipeline to return exactly the shape your API needs, and $set in the middle when later stages need extra values.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $match: { category: "Tech" } },\n  { $set: { stockValue: { $multiply: ["$price", "$stock"] } } },\n  { $project: { _id: 0, book: "$title", price: 1, stock: 1, stockValue: 1 } }\n])',
      run: true
    },
    {
      h: '3. $group and accumulators',
      t: "$group collapses many documents into one per key. Accumulators compute a value per group: $sum adds (and { $sum: 1 } counts), $avg averages, $min and $max find extremes, $push collects values into an array, $addToSet collects distinct values, and $first and $last take the first or last value in the current order.\n\nThe key can be a field, an object of several fields, or null to put every document into a single group, which gives grand totals.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $group: {\n    _id: "$category",\n    books: { $sum: 1 },\n    avgPrice: { $avg: "$price" },\n    cheapest: { $min: "$price" },\n    titles: { $push: "$title" }\n  } },\n  { $sort: { _id: 1 } }\n])\ndb.books.aggregate([{ $group: { _id: null, totalStock: { $sum: "$stock" }, maxPrice: { $max: "$price" } } }])',
      run: true
    },
    {
      h: '4. $sort, $limit, $skip and $count',
      t: "$sort orders the stream, $limit keeps the first n documents and $skip drops the first n, just like the cursor methods in Module 03. A $sort followed by $limit is optimized by the server to keep only the top n documents in memory. $count replaces the stream with a single document holding the number of documents that reached it.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $set: { stockValue: { $multiply: ["$price", "$stock"] } } },\n  { $sort: { stockValue: -1 } },\n  { $limit: 3 },\n  { $project: { _id: 0, title: 1, stockValue: 1 } }\n])\ndb.books.aggregate([{ $match: { stock: { $lt: 5 } } }, { $count: "lowStockBooks" }])',
      run: true
    },
    {
      h: '5. $unwind: one document per array element',
      t: "Many questions are about array elements: copies sold per book (items inside orders), books per tag. $unwind takes a document with an array and outputs one copy of the document for each element, with the array field replaced by that single element.\n\nBy default documents whose array is empty or missing disappear, which can silently drop data from a report. Kitchen Basics has no tags, so it vanishes from the first count. With preserveNullAndEmptyArrays: true it is kept, without the field.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $unwind: "$tags" },\n  { $group: { _id: "$tags", books: { $sum: 1 } } },\n  { $sort: { books: -1, _id: 1 } }\n])\ndb.books.aggregate([{ $unwind: "$tags" }, { $count: "rows" }])\ndb.books.aggregate([{ $unwind: { path: "$tags", preserveNullAndEmptyArrays: true } }, { $count: "rows" }])',
      run: true
    },
    {
      h: '6. $lookup: joining another collection',
      t: "$lookup adds an array field containing the matching documents from another collection: from names the collection, localField and foreignField name the fields to match, and as names the new array. It is MongoDB's left outer join: documents with no match get an empty array.\n\nA lookup usually returns one match, so it is often followed by $unwind to turn the one-element array into an embedded document. Always index the foreignField; without an index, every lookup scans the other collection.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $match: { category: "Tech" } },\n  { $lookup: { from: "authors", localField: "authorId", foreignField: "_id", as: "author" } },\n  { $unwind: "$author" },\n  { $project: { _id: 0, title: 1, author: "$author.name", country: "$author.country" } }\n])',
      run: true
    },
    {
      h: '7. Best sellers: $unwind and $lookup together',
      t: "This is a real report and combines everything so far. Keep paid orders, unwind the items, group by book to sum the copies and revenue, sort by copies (and by revenue when copies are equal), keep the top three, then look up each book's title. Notice that $lookup runs after $limit, so only three lookups are needed instead of one per line item.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $unwind: "$items" },\n  { $group: {\n    _id: "$items.bookId",\n    copies: { $sum: "$items.qty" },\n    revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } }\n  } },\n  { $sort: { copies: -1, revenue: -1 } },\n  { $limit: 3 },\n  { $lookup: { from: "books", localField: "_id", foreignField: "_id", as: "book" } },\n  { $project: { _id: 0, title: { $first: "$book.title" }, copies: 1, revenue: 1 } }\n])',
      run: true
    },
    {
      h: '8. Arithmetic and string expressions',
      t: "Expressions compute values for each document. Arithmetic: $add, $subtract, $multiply, $divide, $round, $mod. Strings: $concat, $toUpper, $toLower, $substrCP, $split, $strLenCP. An expression takes its arguments in an array and can be nested inside another expression.\n\nIf you need a literal string that starts with $, wrap it in $literal so MongoDB does not read it as a field path.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $match: { _id: { $in: [1, 3] } } },\n  { $project: {\n    _id: 0,\n    label: { $concat: [ { $toUpper: "$category" }, ": ", "$title" ] },\n    priceWithGst: { $round: [ { $multiply: ["$price", 1.18] }, 2 ] },\n    code: { $literal: "$BOOK" }\n  } }\n])',
      run: true
    },
    {
      h: '9. Conditional expressions',
      t: "$cond chooses between two values: { $cond: [condition, valueIfTrue, valueIfFalse] }. $ifNull returns a fallback when a value is null or missing, which keeps reports tidy. $switch checks several cases in order and needs a default if none match.\n\nKitchen Basics has no rating; $ifNull shows \"not rated\" instead of leaving the field out.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $project: {\n    _id: 0, title: 1,\n    availability: { $cond: [ { $gt: ["$stock", 0] }, "in stock", "sold out" ] },\n    rating: { $ifNull: ["$rating", "not rated"] },\n    band: { $switch: { branches: [\n      { case: { $lt: ["$price", 20] }, then: "budget" },\n      { case: { $lt: ["$price", 35] }, then: "standard" }\n    ], default: "premium" } }\n  } },\n  { $match: { $or: [ { availability: "sold out" }, { rating: "not rated" }, { band: "premium" } ] } }\n])',
      run: true
    },
    {
      h: '10. Array expressions',
      t: "Array expressions work on an array inside one document without unwinding it. $size counts elements. $filter keeps elements that pass a condition, $map transforms each element, and $reduce combines all elements into one value. Inside them, $$this (or the name you give with as) refers to the current element; the double $$ marks a variable.\n\nThe example calculates, for each order, the number of lines, the number of copies and the lines priced at 30 or more, all without $unwind.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { _id: { $in: [104, 106] } } },\n  { $project: {\n    lines: { $size: "$items" },\n    copies: { $reduce: { input: "$items", initialValue: 0, in: { $add: ["$$value", "$$this.qty"] } } },\n    lineTotals: { $map: { input: "$items", as: "i", in: { $multiply: ["$$i.qty", "$$i.price"] } } },\n    expensive: { $filter: { input: "$items", as: "i", cond: { $gte: ["$$i.price", 30] } } }\n  } }\n])',
      run: true
    },
    {
      h: '11. Grouping by date',
      t: "Date operators extract parts of a date ($year, $month, $dayOfMonth, $hour) or format it ($dateToString). Grouping by a formatted date string is the simplest way to build daily or monthly totals. All of these work in UTC unless you pass a timezone option; on a real server, add timezone: \"Asia/Kolkata\" so that an order at 1 a.m. Indian time lands on the right day.\n\nFilter the date range with $match first, so the server only reads the period you report on.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: { $ne: "cancelled" } } },\n  { $group: {\n    _id: { $dateToString: { format: "%Y-%m", date: "$orderDate" } },\n    orders: { $sum: 1 },\n    revenue: { $sum: "$total" }\n  } },\n  { $sort: { _id: 1 } }\n])',
      run: true
    },
    {
      h: '12. Converting types safely',
      t: "Real data is messy: a price stored as \"45\", a quantity typed as \"two\". $toInt and $toDouble convert but fail the whole pipeline on a value they cannot read. $convert accepts onError and onNull values, so one bad document does not break the report, and you can flag it for cleaning instead.",
      code: 'use m07\ndb.imports.insertMany([{ _id: 1, qty: "3" }, { _id: 2, qty: "two" }, { _id: 3 }, { _id: 4, qty: 5 }])\ndb.imports.aggregate([\n  { $project: { qty: { $convert: { input: "$qty", to: "int", onError: -1, onNull: 0 } } } }\n])',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Build a sales dashboard step by step',
    steps: [
      ['Start with paid orders only and count them.', 'use bookstore\ndb.orders.aggregate([{ $match: { status: "paid" } }, { $count: "paidOrders" }])', 'Always filter first. 4 orders are paid.', true],
      ['Add revenue and average order value for those orders.', 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: null, revenue: { $sum: "$total" }, avgOrder: { $avg: "$total" } } },\n  { $project: { _id: 0, revenue: 1, avgOrder: { $round: ["$avgOrder", 2] } } }\n])', 'Grouping by null produces one document with totals for everything.', true],
      ['Break revenue down by category of the book sold.', 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $unwind: "$items" },\n  { $lookup: { from: "books", localField: "items.bookId", foreignField: "_id", as: "book" } },\n  { $unwind: "$book" },\n  { $group: { _id: "$book.category", revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },\n  { $sort: { revenue: -1 } }\n])', 'Unwind the items, join each to its book, then group by the book\'s category.', true],
      ['Find the customer with the most paid orders.', 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customer", orders: { $sum: 1 } } },\n  { $sort: { orders: -1, _id: 1 } },\n  { $limit: 1 }\n])', 'A tie-breaker on _id makes the result predictable when two customers have the same count.', true]
    ]
  },
  examples: [
    {
      title: 'Average rating per category, ignoring missing ratings',
      code: 'use bookstore\ndb.books.aggregate([\n  { $group: { _id: "$category", avgRating: { $avg: "$rating" }, rated: { $sum: { $cond: [ { $ifNull: ["$rating", false] }, 1, 0 ] } } } },\n  { $project: { avgRating: { $round: ["$avgRating", 2] }, rated: 1 } },\n  { $sort: { _id: 1 } }\n])',
      run: true,
      explanation: '$avg skips missing values, so Home averages only Garden Notes. The rated field shows how many values were used.'
    },
    {
      title: 'Count orders by status with $sortByCount',
      code: 'use bookstore\ndb.orders.aggregate([{ $sortByCount: "$status" }])',
      run: true,
      explanation: '$sortByCount is a shortcut for grouping by a value, counting and sorting by the count.'
    },
    {
      title: 'Orders with the customer\'s city',
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $lookup: { from: "customers", localField: "customerId", foreignField: "_id", as: "c" } },\n  { $project: { _id: 1, total: 1, city: { $first: "$c.city" } } }\n])',
      run: true,
      explanation: '$first takes the first element of the joined array, a compact alternative to $unwind.'
    },
    {
      title: 'Revenue per city',
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $lookup: { from: "customers", localField: "customerId", foreignField: "_id", as: "c" } },\n  { $group: { _id: { $first: "$c.city" }, revenue: { $sum: "$total" } } },\n  { $sort: { revenue: -1 } }\n])',
      run: true,
      explanation: 'The group key can be any expression, including a value taken from a joined document.'
    }
  ],
  best: [
    'Put $match as early as possible so less data flows through the pipeline and indexes can be used.',
    'Build pipelines one stage at a time and check the output after each stage.',
    'Use $project at the end to return only what the caller needs.',
    'Run $lookup after $limit when possible, and index the foreign field.',
    'Remember that $unwind drops empty and missing arrays unless you preserve them.',
    'Use $convert with onError when reading data you do not fully trust.'
  ],
  mistakes: [
    'Forgetting the $ in field paths: "price" is the text price, "$price" is the field value.',
    'Placing $match after $group when it could filter the raw documents first.',
    'Losing documents with $unwind on empty arrays.',
    'Adding up money stored as strings, which $sum silently ignores.',
    'Grouping dates in UTC when the business reports in Indian time.'
  ],
  exercise: 'Write one pipeline for a learning platform\'s enrollments collection ({ studentId, courseId, progress, enrolledAt }) that returns, for each course, the number of students, the average progress rounded to one decimal place and the number of students who completed it (progress 100), sorted by number of students.',
  mini: 'In the Practice Lab, write a pipeline that lists each author with the number of books they wrote and the total stock of those books, using $group on books and then $lookup into authors for the name.',
  takeaways: [
    'A pipeline is an array of stages; each stage transforms the output of the previous one.',
    '$match filters, $project and $set reshape, $group summarizes.',
    '$unwind turns array elements into documents; $lookup joins another collection.',
    'Expressions compute values: arithmetic, strings, conditions, arrays and dates.',
    'Filter early, join late and project at the end.',
    'Handle bad data explicitly with $ifNull and $convert.'
  ],
  quickRef: [
    'aggregate([ { $match }, { $group: { _id: "$f", n: { $sum: 1 } } }, { $sort } ])',
    '$project · $set/$addFields · $unset · $limit · $skip · $count · $sortByCount',
    '{ $unwind: { path: "$arr", preserveNullAndEmptyArrays: true } }',
    '{ $lookup: { from, localField, foreignField, as } }',
    '$cond · $ifNull · $switch · $filter · $map · $reduce · $dateToString'
  ],
  refs: [
    ['Aggregation operations', 'https://www.mongodb.com/docs/manual/aggregation/'],
    ['Aggregation stages', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation-pipeline/'],
    ['$group', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/group/'],
    ['$lookup', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/lookup/'],
    ['Aggregation pipeline optimization', 'https://www.mongodb.com/docs/manual/core/aggregation-pipeline-optimization/']
  ],
  quiz: [
    ['What does { $sum: 1 } inside $group compute?', ['The sum of a field called 1', 'The number of documents in each group', 'Always 1', 'An error'], 1, 'Adding 1 for every document counts the documents.'],
    ['What happens to a document with an empty array in a plain $unwind?', ['It is kept unchanged', 'It disappears from the output', 'It causes an error', 'It is duplicated'], 1, 'Use preserveNullAndEmptyArrays: true to keep it.'],
    ['What kind of join is $lookup with localField and foreignField?', ['Inner join', 'Left outer join', 'Cross join', 'Full outer join'], 1, 'Documents without a match get an empty array.'],
    ['Why should $match usually come first?', ['It is required by MongoDB', 'It reduces the documents later stages process and can use indexes', 'It sorts the data', 'It makes $group optional'], 1, 'Less data through the pipeline means less work.'],
    ['Inside $map, what does $$this refer to?', ['The whole collection', 'The current array element', 'The previous stage', 'The _id field'], 1, '$$ marks a variable; $$this is the current element unless you name it with as.']
  ],

  skills: ['Build aggregation pipelines', 'Group and summarize data', 'Unwind arrays and join collections', 'Use conditional, array and date expressions'],
  prereq: ['Module 04: query operators (used inside $match)', 'Module 05: pipeline updates'],
  analogy: 'A pipeline is like a factory assembly line. Raw parts (documents) enter at one end. One station removes faulty parts ($match), the next cuts large pieces into smaller ones ($unwind), the next packs similar parts into boxes ($group), and the last puts labels on the boxes ($project).',
  why: 'Reports, dashboards, analytics APIs and data exports all use aggregation. It is one of the most valued MongoDB skills in jobs, and interview tasks such as "top 3 products by revenue per month" are solved with exactly the stages in this module.',
  workflow: {
    title: 'Writing a pipeline the professional way',
    nodes: [
      ['question', 'Question', 'Write the report question in words', 'Top 3 books by copies sold', 'Clear goal', 'Know exactly what one output document should look like.'],
      ['filter', 'Filter', 'Keep only relevant documents', '$match status: "paid"', 'Smaller stream', 'Early filtering saves work and can use indexes.'],
      ['shape', 'Shape', 'Unwind arrays or add fields', '$unwind: "$items"', 'One row per item', 'Prepare the data for grouping.'],
      ['group', 'Group', 'Summarize per key', '$group by bookId', 'One document per book', 'Accumulators compute totals and averages.'],
      ['order', 'Order and cut', 'Sort and limit', '$sort copies, $limit 3', 'Top results', 'Sort plus limit keeps only what is needed.'],
      ['present', 'Present', 'Join names and project', '$lookup books, $project', 'Final report', 'Join late, after the stream is small.']
    ],
    explanation: 'Start from the question, filter first, shape, group, then sort and limit, and only at the end join extra data and choose the output fields. Check the output after each stage.'
  },
  caseStudy: {
    title: 'A revenue report that counted cancelled orders',
    problem: 'Finance noticed the dashboard showed more revenue than the bank received.',
    data: 'The pipeline grouped all orders by month and summed total. Cancelled and pending orders were included, and some totals were stored as strings.',
    steps: ['The team added { $match: { status: "paid" } } as the first stage.', 'They counted documents per type of total with $type and found strings from an old import.', 'They used $convert with onError: null and a separate pipeline that listed the bad documents for cleaning.', 'They grouped by month in the Asia/Kolkata time zone so late-night orders landed on the right day.'],
    result: 'Dashboard revenue matched the bank statements within a day of the fix.',
    limitations: 'Refunds after payment were still counted until a later change subtracted them.'
  },
  exercises: [
    { title: 'Choose the stage', objective: 'Pick the stage for array elements.', problem: 'You need copies sold per book, but each order stores several items in an array. Which stage turns each item into its own document?', options: ['$group', '$unwind', '$lookup', '$project'], answer: 1, hints: ['You want one document per array element.'], solution: ['$unwind: "$items"'], explanation: 'After unwinding, $group can sum items.qty per items.bookId.' },
    { title: 'Count the rows', objective: 'Predict $unwind output.', problem: 'In the Practice Lab, db.books.aggregate([{ $unwind: "$tags" }, { $count: "rows" }]) returns how many rows?', answer: 9, hints: ['Add up the tags of every book; Kitchen Basics has none.'], solution: ['2 + 1 + 1 + 2 + 1 + 2 + 0 = 9'], explanation: 'Books with no tags disappear from a plain $unwind.' },
    { title: 'Paid revenue', objective: 'Compute a group total.', problem: 'What is the total of paid orders in the Practice Lab data (orders 101, 102, 104 and 106)?', answer: 238, hints: ['50 + 40 + 100 + 48.'], solution: ['238'], explanation: '$match status "paid", then $group with $sum: "$total".' },
    { title: 'Name the accumulator', type: 'Short answer', objective: 'Recall accumulators.', problem: 'Which accumulator collects the distinct values of a field into an array inside $group?', accept: ['$addToSet', 'addToSet'], hints: ['Its name sounds like adding to a set.'], solution: ['$addToSet'], explanation: '$push keeps duplicates; $addToSet does not.' }
  ],
  checks: [
    ['Which stage adds fields while keeping all existing ones?', ['$project', '$addFields or $set', '$group', '$match'], 1, '$project keeps only what you list; $addFields keeps everything.'],
    ['What is "$total" inside an expression?', ['The text "$total"', 'The value of the total field', 'A variable called total', 'An operator'], 1, 'A string starting with $ is a field path.'],
    ['What does $ifNull: ["$rating", 0] return for a book with no rating?', ['null', '0', 'An error', '"$rating"'], 1, 'The fallback is used when the value is null or missing.']
  ],
  cheat: ['$match early · $project late', '$group: { _id: key, n: { $sum: 1 }, avg: { $avg: "$f" } }', '$unwind (preserveNullAndEmptyArrays) · $lookup (index foreignField)', '$cond · $ifNull · $switch · $concat · $round', '$size · $filter · $map · $reduce · $dateToString'],
  next: 'Module 08 goes further with reporting: $facet for several reports at once, $bucket, window functions with $setWindowFields (rankings and running totals), $unionWith, pipeline lookups, saving results with $merge and $out, and aggregation memory limits.'
};
