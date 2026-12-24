export default {
  n: 4,
  title: 'Query Operators and Missing Fields',
  description: 'Comparison operators ($eq, $ne, $gt, $gte, $lt, $lte), lists with $in and $nin, logical operators ($and, $or, $nor, $not), how negative operators treat missing fields, array operators ($all, $size, positions), matching one array element with $elemMatch, regular expressions, comparing two fields with $expr, and querying nested fields.',
  intro: "A filter describes which documents you want. Simple filters such as { category: \"Tech\" } test equality, but real questions need more: books under 30 rupees, orders that are paid or pending, products whose stock has fallen below their reorder level, titles that start with \"Py\". MongoDB answers these with query operators, which all start with a dollar sign.\n\nOperators are easy to read once you know the pattern: the field name comes first, then an object with the operator and its value, such as { price: { $lt: 30 } }. Several conditions on different fields are combined with AND automatically. $or, $nor and $not handle the rest.\n\nThis module also covers the cases that trip people up in real projects: negative operators that unexpectedly match documents without the field, arrays where two conditions are met by two different elements, and comparisons between values of different types. Every example runs in the Practice Lab, so test each rule yourself.",
  objectives: [
    'Filter with comparison operators and with $in and $nin.',
    'Combine conditions with implicit AND, $and, $or, $nor and $not.',
    'Explain how $ne, $nin and $not treat documents that lack the field.',
    'Query arrays with $all, $size and positions, and match one element with $elemMatch.',
    'Search text patterns with $regex and know when they are slow.',
    'Compare two fields of the same document with $expr.'
  ],
  terms: [
    ['Query operator', 'A keyword starting with $ that describes a condition, such as $gt.'],
    ['$eq / $ne', 'Equal to / not equal to.'],
    ['$gt / $gte / $lt / $lte', 'Greater than / greater or equal / less than / less or equal.'],
    ['$in / $nin', 'Matches any value in a list / none of the values in a list.'],
    ['Implicit AND', 'Several conditions in one filter object must all be true.'],
    ['$or / $nor', 'At least one condition is true / none of the conditions is true.'],
    ['$not', 'Inverts the operator expression it wraps.'],
    ['$all', 'The array contains every listed value, in any order.'],
    ['$size', 'The array has exactly this many elements.'],
    ['$elemMatch', 'At least one single array element satisfies all the conditions.'],
    ['$regex', 'Matches strings against a regular expression pattern.'],
    ['$expr', 'Lets a filter use aggregation expressions, for example to compare two fields.']
  ],
  diagramTitle: 'Reading a filter',
  ascii: '  {\n    category: { $in: ["Tech", "Home"] },      field  operator  value\n    price:    { $gte: 18, $lt: 35 },          two conditions on one field (AND)\n    $or: [                                    at least one of these:\n      { stock: { $gt: 5 } },\n      { tags: "plants" }\n    ]\n  }\n\n  Result: (Tech or Home) AND (18 <= price < 35) AND (stock > 5 OR tag "plants")',
  diagramExplain: 'Top-level fields are combined with AND. Several operators on one field also form an AND. $or takes an array of complete filters and needs only one of them to match.',
  sections: [
    {
      h: '1. Comparison operators',
      t: "Comparison operators compare a field with a value. { price: { $gt: 30 } } means greater than 30; $gte includes 30 itself. Putting two operators on one field builds a range: { price: { $gte: 20, $lt: 35 } } means from 20 up to, but not including, 35.\n\nComparisons only match values of a comparable type. A number is compared with numbers, a string with strings and a date with dates. That is why { price: { $gt: \"20\" } } finds nothing: no book stores its price as text.",
      code: 'use bookstore\ndb.books.find({ price: { $gte: 20, $lt: 35 } }, { _id: 0, title: 1, price: 1 })\ndb.books.find({ stock: { $lte: 3 } }, { _id: 0, title: 1, stock: 1 })\ndb.books.countDocuments({ price: { $gt: "20" } })',
      run: true,
      table: [
        ['Operator', 'Meaning', 'Example'],
        ['$eq', 'equal to', '{ category: { $eq: "Tech" } } (same as { category: "Tech" })'],
        ['$ne', 'not equal to', '{ status: { $ne: "cancelled" } }'],
        ['$gt / $gte', 'greater than / or equal', '{ price: { $gt: 30 } }'],
        ['$lt / $lte', 'less than / or equal', '{ stock: { $lte: 3 } }']
      ]
    },
    {
      h: '2. Lists with $in and $nin',
      t: "$in matches if the field equals any value in the list. It is shorter and clearer than a long $or on the same field. $nin is the opposite: the field equals none of the values.\n\nBoth work naturally with arrays. { tags: { $in: [\"maps\", \"plants\"] } } finds books that have either tag. Keep $in lists to a reasonable size; a list of thousands of values usually means the data model needs another look.",
      code: 'use bookstore\ndb.orders.find({ status: { $in: ["paid", "pending"] } }, { _id: 1, status: 1 })\ndb.books.find({ tags: { $in: ["maps", "plants"] } }, { _id: 0, title: 1 })\ndb.orders.countDocuments({ status: { $nin: ["paid"] } })',
      run: true
    },
    {
      h: '3. $and, $or, $nor and $not',
      t: "Several fields in one filter are already joined with AND. You need an explicit $and only when the same field or the same operator must appear twice, for example two different $or groups. $or needs at least one of its filters to match. $nor matches when none of them match.\n\n$not wraps an operator expression and inverts it: { price: { $not: { $gt: 30 } } } means \"price is not greater than 30\". Note that this also matches documents that have no price at all, because they are not greater than 30 either.",
      code: 'use bookstore\ndb.books.find({ $or: [ { category: "Home" }, { price: { $gte: 40 } } ] }, { _id: 0, title: 1 })\ndb.books.find({ $and: [\n  { $or: [ { category: "Tech" }, { category: "Travel" } ] },\n  { $or: [ { stock: 0 }, { rating: { $gte: 4.6 } } ] }\n] }, { _id: 0, title: 1 })\ndb.books.find({ $nor: [ { category: "Tech" }, { stock: { $lt: 5 } } ] }, { _id: 0, title: 1 })',
      run: true
    },
    {
      h: '4. Missing fields in negative queries',
      t: "Negative operators ($ne, $nin, $not and $nor) match documents where the field does not exist. Kitchen Basics has no rating, so it is not equal to 4.5, and { rating: { $ne: 4.5 } } returns it. Sometimes that is what you want; often it is a hidden bug, for example a report of \"customers not in Hyderabad\" that includes customers with no city recorded.\n\nWhen the field must exist, say so: add $exists: true next to the negative condition.",
      code: 'use bookstore\ndb.books.countDocuments({ rating: { $ne: 4.5 } })\ndb.books.find({ rating: { $ne: 4.5 } }, { _id: 0, title: 1 }).sort({ _id: -1 }).limit(1)\ndb.books.countDocuments({ rating: { $ne: 4.5, $exists: true } })',
      run: true
    },
    {
      h: '5. Querying arrays',
      t: "A single value matches any element: { tags: \"data\" }. $all requires every listed value, in any order, which fixes the order problem from Module 02. $size matches the exact number of elements; it cannot take a range, so store a separate count field if you need \"more than three tags\".\n\nYou can also address a position with dot notation: \"tags.0\" is the first element. Kitchen Basics has an empty tags array, which $size: 0 finds.",
      code: 'use bookstore\ndb.books.find({ tags: { $all: ["data", "code"] } }, { _id: 0, title: 1 })\ndb.books.find({ tags: { $size: 2 } }, { _id: 0, title: 1, tags: 1 })\ndb.books.find({ "tags.0": "code" }, { _id: 0, title: 1 })\ndb.books.find({ tags: { $size: 0 } }, { _id: 0, title: 1 })',
      run: true
    },
    {
      h: '6. $elemMatch: one element must satisfy every condition',
      t: "This is one of the most important rules in MongoDB querying. With dot notation, each condition on an array of documents can be satisfied by a different element. Order 104 has an item with bookId 3 (qty 1) and another item with qty 2 (bookId 6). The filter { \"items.bookId\": 3, \"items.qty\": 2 } matches it, even though no single item has bookId 3 and qty 2.\n\n$elemMatch requires one element to meet all conditions together, so the count for bookId 3 with qty 2 is 0. Use it whenever two or more conditions describe the same array element: the same line item, the same address, the same exam attempt.",
      code: 'use bookstore\ndb.orders.find({ "items.bookId": 3, "items.qty": 2 }, { _id: 1 })\ndb.orders.countDocuments({ items: { $elemMatch: { bookId: 3, qty: 2 } } })\ndb.orders.find({ items: { $elemMatch: { bookId: 6, qty: { $gte: 2 } } } }, { _id: 1 })',
      run: true
    },
    {
      h: '7. Regular expressions',
      t: "$regex matches strings against a pattern. /^Py/ means \"starts with Py\". The i flag ignores case, so /walks/i matches \"City Walks\". Regular expressions work on strings and on arrays of strings.\n\nPerformance matters here. A pattern anchored at the start with ^ and without the i flag can use an index on the field, because it describes a range of keys. Patterns such as /walk/i must test every value and become slow on large collections. For real search features use Atlas Search (Module 14) or store a lowercase copy of the field.",
      code: 'use bookstore\ndb.books.find({ title: /^Py/ }, { _id: 0, title: 1 })\ndb.books.find({ title: { $regex: "walks", $options: "i" } }, { _id: 0, title: 1 })\ndb.customers.find({ email: /@example\\.com$/ }, { _id: 0, name: 1 }).limit(2)',
      run: true
    },
    {
      h: '8. Comparing two fields with $expr',
      t: "Normal filters compare a field with a constant. To compare two fields of the same document, use $expr with an aggregation expression. Field values are written as \"$fieldName\". The example finds products whose stock is below their reorder level and orders whose stored total does not equal the sum of their line items, a useful data quality check. A count of 0 means every stored total is correct.\n\n$expr is flexible, but most $expr conditions cannot use an index efficiently. Combine it with a normal, indexable filter when you can, so that $expr only checks a small number of documents.",
      code: 'use m04\ndb.products.insertMany([\n  { _id: 1, name: "Pen", stock: 40, reorderLevel: 25 },\n  { _id: 2, name: "Pad", stock: 8, reorderLevel: 10 },\n  { _id: 3, name: "Ink", stock: 3, reorderLevel: 5 }\n])\ndb.products.find({ $expr: { $lt: ["$stock", "$reorderLevel"] } }, { _id: 0, name: 1 })\nuse bookstore\ndb.orders.countDocuments({ $expr: { $ne: ["$total", { $sum: { $map: { input: "$items", as: "i", in: { $multiply: ["$$i.qty", "$$i.price"] } } } }] } })',
      run: true
    },
    {
      h: '9. $exists, $type and $mod',
      t: "$exists: true finds documents that have the field, whatever its value; $exists: false finds documents without it. $type (Module 02) checks the BSON type. $mod: [divisor, remainder] matches numbers with that remainder, for example even ids.\n\n$exists and $type are mostly used for data quality checks and migrations: finding documents written by an old version of the app.",
      code: 'use bookstore\ndb.books.countDocuments({ rating: { $exists: true } })\ndb.books.find({ _id: { $mod: [2, 0] } }, { _id: 1, title: 1 })',
      run: true
    },
    {
      h: '10. Nested fields and arrays of documents',
      t: "Dot notation reaches any depth: \"address.city\", \"items.price\", even \"items.0.qty\" for the first item. A range on an array field matches if any element is in range. The example finds orders that contain at least one item priced 35 or more, and customers who joined in 2026.\n\nWhen a filter combines conditions on an array of documents, ask yourself: must they be true for the same element? If yes, use $elemMatch.",
      code: 'use bookstore\ndb.orders.find({ "items.price": { $gte: 35 } }, { _id: 1, customer: 1 })\ndb.customers.find({ joined: { $gte: ISODate("2026-01-01T00:00:00Z") } }, { _id: 0, name: 1 })',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Answer business questions with filters',
    steps: [
      ['Find paid orders worth at least 50.', 'use bookstore\ndb.orders.find({ status: "paid", total: { $gte: 50 } }, { _id: 1, customer: 1, total: 1 })', 'Two conditions on different fields: implicit AND.', true],
      ['Find books that are either out of stock or rated below 4.', 'use bookstore\ndb.books.find({ $or: [ { stock: 0 }, { rating: { $lt: 4 } } ] }, { _id: 0, title: 1, stock: 1, rating: 1 })', '$or takes a list of complete filters.', true],
      ['Find orders where one line has more than one copy of book 4.', 'use bookstore\ndb.orders.find({ items: { $elemMatch: { bookId: 4, qty: { $gt: 1 } } } }, { _id: 1, customer: 1 })', 'Both conditions apply to the same item, so $elemMatch is required.', true],
      ['Find customers whose email does not end with example.com, making sure the field exists.', 'use bookstore\ndb.customers.countDocuments({ email: { $exists: true, $not: /@example\\.com$/ } })', 'Every sample customer uses example.com, so the answer is 0. Without $exists, customers with no email would also be counted.', true]
    ]
  },
  examples: [
    {
      title: 'Books in a price band, cheapest first',
      code: 'use bookstore\ndb.books.find({ price: { $gte: 15, $lte: 25 } }, { _id: 0, title: 1, price: 1 }).sort({ price: 1 })',
      run: true,
      explanation: '$gte and $lte include both ends of the band.'
    },
    {
      title: 'Books with all of several tags',
      code: 'use bookstore\ndb.books.find({ tags: { $all: ["code", "data"] } }, { _id: 0, title: 1, tags: 1 })',
      run: true,
      explanation: '$all ignores the order of the tags inside the document.'
    },
    {
      title: 'Exclude a list of statuses, but only where status exists',
      code: 'use bookstore\ndb.orders.find({ status: { $exists: true, $nin: ["cancelled", "pending"] } }, { _id: 1, status: 1 })',
      run: true,
      explanation: 'Adding $exists: true protects the query from documents that have no status.'
    },
    {
      title: 'Orders where any item has a quantity of at least 2',
      code: 'use bookstore\ndb.orders.find({ "items.qty": { $gte: 2 } }, { _id: 1, customer: 1 })',
      run: true,
      explanation: 'With a single condition on the array, dot notation is enough.'
    }
  ],
  best: [
    'Use $in instead of a long $or on the same field.',
    'Use $elemMatch whenever several conditions describe the same array element.',
    'Add $exists: true to negative conditions when the field must be present.',
    'Anchor regular expressions with ^ when you want them to use an index.',
    'Combine $expr with an ordinary, indexable condition.',
    'Keep each field\'s type consistent so comparisons behave.'
  ],
  mistakes: [
    'Writing { price: { $gt: 20 }, price: { $lt: 30 } }; the second key replaces the first in JavaScript. Put both operators in one object.',
    'Using dot notation for two conditions on the same array element instead of $elemMatch.',
    'Forgetting that $ne and $nin also return documents without the field.',
    'Running unanchored, case-insensitive regex searches on large collections.',
    'Trying { tags: { $size: { $gt: 2 } } }; $size only accepts an exact number.'
  ],
  exercise: 'Write filters for an exam portal: students who scored between 60 and 80 inclusive; students in batch A or B; students who have taken an attempt with score above 90 and status "final" in the same attempt; and students who have no phone number stored.',
  mini: 'In the Practice Lab, find every book that is in the Tech category, costs less than 40 and has the tag data, showing only the title.',
  takeaways: [
    'Comparison operators compare only values of comparable types.',
    'Multiple fields mean AND; use $or, $nor and $not for other logic.',
    'Negative operators match documents that lack the field.',
    '$all, $size and positions query arrays; $elemMatch ties conditions to one element.',
    'Anchored, case-sensitive regex can use an index; others scan.',
    '$expr compares fields with each other using aggregation expressions.'
  ],
  quickRef: [
    '{ price: { $gte: 20, $lt: 35 } } · { status: { $in: ["paid", "pending"] } }',
    '{ $or: [ {...}, {...} ] } · { $nor: [...] } · { f: { $not: { $gt: 5 } } }',
    '{ tags: { $all: ["a", "b"] } } · { tags: { $size: 2 } } · { "tags.0": "a" }',
    '{ items: { $elemMatch: { bookId: 3, qty: { $gt: 1 } } } }',
    '{ title: /^Py/ } · { $expr: { $lt: ["$stock", "$reorderLevel"] } }'
  ],
  refs: [
    ['Query and projection operators', 'https://www.mongodb.com/docs/manual/reference/operator/query/'],
    ['Query an array', 'https://www.mongodb.com/docs/manual/tutorial/query-arrays/'],
    ['Query an array of embedded documents', 'https://www.mongodb.com/docs/manual/tutorial/query-array-of-documents/'],
    ['$elemMatch', 'https://www.mongodb.com/docs/manual/reference/operator/query/elemMatch/'],
    ['Query for null or missing fields', 'https://www.mongodb.com/docs/manual/tutorial/query-for-null-fields/']
  ],
  quiz: [
    ['Which filter means "price from 20 up to but not including 35"?', ['{ price: { $gt: 20, $lte: 35 } }', '{ price: { $gte: 20, $lt: 35 } }', '{ price: [20, 35] }', '{ price: { $in: [20, 35] } }'], 1, '$gte includes 20 and $lt excludes 35.'],
    ['Does { rating: { $ne: 5 } } return documents that have no rating field?', ['No', 'Yes', 'Only if rating is null', 'Only with an index'], 1, 'Negative operators match documents where the field is missing.'],
    ['When do you need $elemMatch?', ['For any array query', 'When several conditions must be true for the same array element', 'Only for arrays of strings', 'To count array elements'], 1, 'Without it, different elements can satisfy different conditions.'],
    ['Which regular expression can use an index on title?', ['/walk/i', '/^Py/', '/s$/', '/.*data.*/'], 1, 'A case-sensitive pattern anchored with ^ describes a range of index keys.'],
    ['How do you find documents where stock is less than reorderLevel?', ['{ stock: { $lt: "reorderLevel" } }', '{ $expr: { $lt: ["$stock", "$reorderLevel"] } }', '{ stock: { $lt: "$reorderLevel" } }', 'It is not possible'], 1, '$expr lets a filter compare two fields of the same document.']
  ],

  skills: ['Write comparison and logical filters', 'Query arrays correctly', 'Avoid missing-field traps', 'Compare fields with $expr'],
  prereq: ['Module 02: arrays, null and types', 'Module 03: find and projection'],
  analogy: 'Query operators are like the filters on a shopping website: a price slider is $gte and $lte, ticking several brands is $in, and "exclude refurbished" is $ne. $elemMatch is like insisting that the same shoe is both size 9 and black, not that the shop has some size 9 shoes and some black shoes.',
  why: 'Every API endpoint and report filters data. Wrong filters return wrong data without any error, so precise operator knowledge (especially $elemMatch and missing fields) separates a reliable backend developer from a careless one. Interviewers often ask about exactly these traps.',
  workflow: {
    title: 'How MongoDB evaluates a filter on one document',
    nodes: [
      ['doc', 'Document', 'Take the next document', 'order 104', 'Candidate', 'The filter is tested against each candidate.'],
      ['fields', 'Top-level fields', 'Split the filter into conditions', 'status, total, $or', 'Conditions', 'Top-level conditions are joined with AND.'],
      ['paths', 'Resolve paths', 'Follow dot notation into arrays', '"items.qty" → [1, 2]', 'Values', 'A path can produce several values from an array.'],
      ['ops', 'Apply operators', 'Test each value', '$gte: 2 → true for 2', 'True or false per condition', 'One matching value is enough unless $elemMatch is used.'],
      ['logic', 'Combine', 'Apply AND, $or, $nor, $not', 'all true?', 'Match or not', 'Logical operators combine the results.'],
      ['result', 'Result', 'Keep or drop the document', 'match', 'Result set', 'Matching documents go on to sort, skip and limit.']
    ],
    explanation: 'Each condition is tested separately, and a path into an array produces several values. That is why conditions on an array can be satisfied by different elements unless $elemMatch groups them.'
  },
  caseStudy: {
    title: 'The discount that went to the wrong orders',
    problem: 'A bookstore gave a discount to "orders containing at least two copies of the Python book", but customers who bought one Python book plus two other books also received it.',
    data: 'The filter was { "items.bookId": 3, "items.qty": { $gte: 2 } }. Order 104 has bookId 3 with qty 1 and a different item with qty 2, so it matched.',
    steps: ['The team reproduced the problem in a test database with the exact order documents.', 'They rewrote the filter with $elemMatch so that bookId and qty are checked on the same item.', 'They added an automated test with a mixed order that must not match.', 'They reviewed other filters on arrays of documents and found two more with the same mistake.'],
    result: 'Discounts were applied only to the right orders, and the extra cost stopped immediately.',
    limitations: 'Discounts already given could not be taken back; the company honored them.'
  },
  exercises: [
    { title: 'Which operator?', objective: 'Pick the operator for a list.', problem: 'You want orders whose status is "paid", "shipped" or "delivered". Which operator is the best fit?', options: ['$all', '$in', '$elemMatch', '$size'], answer: 1, hints: ['The field must equal any value from a list.'], solution: ['{ status: { $in: ["paid", "shipped", "delivered"] } }'], explanation: '$in is shorter and clearer than an $or on the same field.' },
    { title: 'Count with $ne', objective: 'Predict a negative query.', problem: 'In the Practice Lab bookstore, how many books does db.books.countDocuments({ rating: { $ne: 4.5 } }) return?', answer: 6, hints: ['Seven books, one has rating 4.5, and remember the book with no rating.'], solution: ['7 books minus River Maps = 6, including Kitchen Basics, which has no rating.'], explanation: '$ne matches documents without the field.' },
    { title: 'Mixed order trap', objective: 'Predict a dot-notation match.', problem: 'Does order 104 match { "items.bookId": 3, "items.qty": 2 }?', options: ['No, because no single item has both values', 'Yes, because different items can satisfy each condition', 'Only with an index', 'It causes an error'], answer: 1, hints: ['Each condition is checked on its own.'], solution: ['Yes. Item one has bookId 3, item two has qty 2.'], explanation: 'Use $elemMatch when both conditions must hold for the same item.' },
    { title: 'Name the operator', type: 'Short answer', objective: 'Recall the array size operator.', problem: 'Which operator matches arrays with an exact number of elements?', accept: ['$size', 'size'], hints: ['It describes how big the array is.'], solution: ['$size'], explanation: 'For example { tags: { $size: 2 } }. It cannot take ranges.' }
  ],
  checks: [
    ['What does { price: { $gt: "20" } } return in the bookstore data?', ['Books above 20', 'Nothing, because prices are numbers', 'An error', 'Every book'], 1, 'Comparison operators only compare values of comparable types.'],
    ['Which filter finds books that have both tags code and data in any order?', ['{ tags: ["code", "data"] }', '{ tags: { $all: ["code", "data"] } }', '{ tags: { $in: ["code", "data"] } }', '{ tags: { $size: 2 } }'], 1, '$all requires every value; the plain array requires exact order.'],
    ['Why is $expr often slower than a normal filter?', ['It runs on the client', 'Most $expr conditions cannot use an index efficiently', 'It returns more fields', 'It is deprecated'], 1, 'Pair $expr with an indexable condition to limit the documents it must check.']
  ],
  cheat: ['$eq $ne $gt $gte $lt $lte · $in $nin', '$and $or $nor $not · fields join with AND', 'negative operators match missing fields → add $exists: true', '$all $size "arr.0" · $elemMatch for one element', '/^prefix/ can use an index · $expr compares fields'],
  next: 'Module 05 changes data: updateOne and updateMany with $set, $inc, $push, $pull and $addToSet, positional updates, upserts, replacing documents, deleting safely, bulk writes and pipeline updates.'
};
