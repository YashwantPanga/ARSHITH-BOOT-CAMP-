export default {
  n: 3,
  title: 'Creating, Reading and Pagination',
  description: 'Inserting one or many documents and reading the acknowledgement, ordered and unordered inserts, find and findOne with filters, projections, sorting with tie-breakers, limit and skip, cursors and how they are consumed, counting documents, distinct values, collation for case-insensitive matching, and fast, stable pagination with range queries.',
  intro: "Creating and reading data are the operations your application runs most. A sign-up form inserts a document. A product listing reads twenty documents, sorted by price, one page at a time. A search box counts how many results there are. In this module you will learn the commands behind all of these and how to use them correctly.\n\nReading data well is more than calling find(). You need to return only the fields the screen uses (projection), in a predictable order (sort with a tie-breaker), and in pages that stay correct while other users add data. Small mistakes here cause real bugs: the same product shown on two pages, missing results, or slow pages because the server skips thousands of documents.\n\nEvery example on this page runs in the Practice Lab on the bookstore data. Change the filters, sort orders and page sizes and watch how the results change.",
  objectives: [
    'Insert documents with insertOne and insertMany and read the acknowledgement.',
    'Explain ordered and unordered inserts and what happens on a duplicate key.',
    'Read documents with find and findOne using filters and projections.',
    'Sort results with a unique tie-breaker and page through them with limit and skip.',
    'Work with cursors, counts and distinct values.',
    'Build stable range-based pagination and use collation for case-insensitive queries.'
  ],
  terms: [
    ['insertOne', 'Inserts one document and returns its _id.'],
    ['insertMany', 'Inserts an array of documents in one request and returns all their _ids.'],
    ['Acknowledgement', 'The server\'s reply confirming a write, such as { acknowledged: true, insertedId: 1 }.'],
    ['Ordered insert', 'The default: insertMany stops at the first error.'],
    ['Filter', 'The first argument of find: the conditions documents must match.'],
    ['Projection', 'The second argument of find: which fields to return.'],
    ['Cursor', 'A pointer to a query result that returns documents in batches.'],
    ['sort / limit / skip', 'Cursor methods that order, cap and offset the result.'],
    ['Tie-breaker', 'A unique field (usually _id) added to a sort so the order is always the same.'],
    ['countDocuments', 'Counts the documents that match a filter exactly.'],
    ['Collation', 'Language-aware rules for comparing strings, for example ignoring case.'],
    ['Range pagination', 'Fetching the next page with a filter that starts after the last item seen, instead of skip.']
  ],
  diagramTitle: 'What happens when you run find()',
  ascii: '  db.books.find({ category: "Tech" }, { title: 1, price: 1, _id: 0 })\n          .sort({ price: 1, _id: 1 }).skip(0).limit(2)\n\n  1. FILTER     keep documents with category "Tech"        (3 books)\n  2. SORT       order by price, then _id for ties\n  3. SKIP       jump over the first N documents            (0)\n  4. LIMIT      keep at most 2                              (2 books)\n  5. PROJECT    return only title and price\n  6. CURSOR     the client receives the result in batches',
  diagramExplain: 'You can chain sort, skip and limit in any order in your code; the server always applies them in the order shown. Projection only shapes what is returned; it does not change which documents match.',
  sections: [
    {
      h: '1. Inserting documents',
      t: "insertOne adds one document and returns { acknowledged: true, insertedId: ... }. insertMany takes an array and sends all the documents in one request, which is much faster than many separate inserts. Its result lists every _id by its position in the array.\n\nacknowledged: true means the server accepted the write under the current write concern (Module 11 explains write concerns). Always check results in real code: a write can fail because of a duplicate key, a validation rule or a lost connection.",
      code: 'use m03\ndb.students.insertOne({ _id: 1, name: "Asha", city: "Hyderabad", score: 88 })\ndb.students.insertMany([\n  { _id: 2, name: "Dev", city: "Bengaluru", score: 74 },\n  { _id: 3, name: "Priya", city: "Chennai", score: 91 }\n])\ndb.students.countDocuments()',
      run: true
    },
    {
      h: '2. Ordered and unordered inserts',
      t: "By default insertMany is ordered: it inserts documents one after another and stops at the first error. Documents before the error stay inserted; documents after it are not attempted. With { ordered: false } MongoDB tries every document and reports all errors at the end, which is useful for bulk loads where a few duplicates are expected.\n\nIn the example, _id 2 already exists. The ordered insert stops there, so _id 5 is never inserted. The unordered insert skips the duplicate and still inserts _id 7.",
      code: 'use m03\ndb.s.insertMany([{ _id: 1 }, { _id: 2 }])\ndb.s.insertMany([{ _id: 4 }, { _id: 2 }, { _id: 5 }])\ndb.s.find()\ndb.s.insertMany([{ _id: 6 }, { _id: 2 }, { _id: 7 }], { ordered: false })\ndb.s.countDocuments()',
      run: true,
      expectError: true
    },
    {
      h: '3. Reading with find and findOne',
      t: "find(filter) returns every matching document; findOne(filter) returns the first match or null. An empty filter {} matches everything. Several fields in one filter are combined with AND: { category: \"Tech\", stock: { $gt: 6 } } means Tech and more than six in stock.\n\nfind() returns a cursor, not an array. mongosh prints the first 20 documents of a cursor and lets you type it to see more. When nothing matches, find prints nothing at all, while findOne prints null. Your application loops over the cursor or converts it with toArray().",
      code: 'use bookstore\ndb.books.find({ category: "Tech", stock: { $gt: 6 } }, { _id: 0, title: 1, stock: 1 })\ndb.books.findOne({ title: "City Walks" }, { _id: 0, title: 1, stock: 1 })\ndb.books.findOne({ title: "No Such Book" })',
      run: true
    },
    {
      h: '4. Projections: return only what you need',
      t: "A projection lists fields to include (1) or to exclude (0). _id is always included unless you write _id: 0. You cannot mix inclusion and exclusion in one projection, except for _id. Dot notation projects fields inside embedded documents and arrays: \"items.qty\" returns only qty from every item.\n\nProjections reduce network traffic and memory. A listing page that shows title and price should not download every field of every book.",
      code: 'use bookstore\ndb.orders.find({ _id: 104 }, { _id: 0, customer: 1, "items.qty": 1 })\ndb.books.find({ _id: 1 }, { tags: 0, authorId: 0, _id: 0 })\ndb.books.find({}, { title: 1, price: 0 })',
      run: true,
      expectError: true
    },
    {
      h: '5. Sorting and tie-breakers',
      t: "sort({ price: 1 }) sorts ascending and sort({ price: -1 }) descending. With several keys, the second key orders documents that have the same first key. Without a sort, documents come back in no guaranteed order.\n\nIf two documents have the same price, their order may change from one query to the next. Add a unique field, usually _id, as the last sort key. This tie-breaker makes the order stable, which is essential for pagination.",
      code: 'use bookstore\ndb.books.find({}, { _id: 1, title: 1, category: 1, price: 1 }).sort({ category: 1, price: -1, _id: 1 })',
      run: true
    },
    {
      h: '6. limit, skip and page numbers',
      t: "limit(n) returns at most n documents and skip(n) jumps over the first n. Together they make numbered pages: page p with size s is skip((p - 1) * s).limit(s). Always sort before paging, with a tie-breaker.\n\nskip is simple but it gets slower as the page number grows, because the server still walks over every skipped document. For page 2 of 20 that is nothing; for page 5,000 it is a lot of wasted work. Section 9 shows the faster method.",
      code: 'use bookstore\nconst size = 3\nconst page = 2\ndb.books.find({}, { _id: 1, title: 1, price: 1 })\n  .sort({ price: 1, _id: 1 })\n  .skip((page - 1) * size)\n  .limit(size)',
      run: true
    },
    {
      h: '7. Working with cursors',
      t: "A cursor hands out documents one at a time or in batches. toArray() loads all remaining documents into an array, forEach runs a function for each one, and hasNext() and next() step through them manually. Once a cursor has returned everything it is exhausted, and iterating again returns nothing; run the query again for a fresh cursor.\n\nbatchSize controls how many documents travel per network round trip; limit controls how many documents you get in total. They are not the same thing. In real applications, close cursors you stop reading early, or let the driver do it for you.",
      code: 'use bookstore\nconst cur = db.books.find({ category: "Travel" }, { _id: 0, title: 1 })\ncur.hasNext()\ncur.next()\ncur.next()\ncur.hasNext()\ndb.books.find({ category: "Home" }).forEach((b) => print(b.title, "costs", b.price))',
      run: true
    },
    {
      h: '8. Counting and distinct values',
      t: "countDocuments(filter) counts matching documents exactly. estimatedDocumentCount() returns the total number of documents in the collection from metadata, which is instant but ignores filters. distinct(field, filter) returns each different value once, and it looks inside arrays.\n\nA count and a page of results are separate queries. If other users insert data between them, the count can be slightly out of date. For a screen that says \"showing 1 to 20 of 1,312\", that is usually acceptable.",
      code: 'use bookstore\ndb.books.countDocuments({ price: { $lt: 30 } })\ndb.books.estimatedDocumentCount()\ndb.books.distinct("category")\ndb.books.distinct("tags", { category: "Tech" })',
      run: true
    },
    {
      h: '9. Fast and stable pagination with ranges',
      t: "Instead of skipping documents, remember the sort values of the last document on the current page and ask for documents that come after it. With sort { price: 1, _id: 1 }, the next page is: price greater than the last price, or the same price with a greater _id. The server jumps straight to the right place in the index (Module 06), so page 5,000 is as fast as page 1.\n\nRange pagination is also stable: if a new book is added to page 1 while a user reads page 2, nobody sees a duplicate or misses an item. The trade-off is that users move with Next and Previous rather than jumping to page 37.",
      code: 'use bookstore\n// page 1\ndb.books.find({}, { _id: 1, title: 1, price: 1 }).sort({ price: 1, _id: 1 }).limit(3)\n// the last book on page 1 was price 20, _id 5, so page 2 starts after it\ndb.books.find(\n  { $or: [ { price: { $gt: 20 } }, { price: 20, _id: { $gt: 5 } } ] },\n  { _id: 1, title: 1, price: 1 }\n).sort({ price: 1, _id: 1 }).limit(3)',
      run: true
    },
    {
      h: '10. Collation: matching and sorting text the human way',
      t: "By default string comparison is binary: uppercase letters sort before lowercase, and \"asha\" does not equal \"Asha\". A collation applies language rules. With { locale: \"en\" } names sort alphabetically regardless of case, and strength 2 makes comparisons ignore case entirely, so a search for \"asha\" finds \"Asha\".\n\nFor collation to use an index, the index must be created with the same collation. A common alternative is to store a normalized copy of the field, such as nameLower, and query that.",
      code: 'use m03\ndb.names.insertMany([{ _id: 1, name: "asha" }, { _id: 2, name: "Bala" }, { _id: 3, name: "Asha" }, { _id: 4, name: "bala" }])\ndb.names.find({}, { _id: 0, name: 1 }).sort({ name: 1 })\ndb.names.find({}, { _id: 0, name: 1 }).sort({ name: 1 }).collation({ locale: "en" })\ndb.names.find({ name: "asha" }).collation({ locale: "en", strength: 2 })',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Build the data for a book listing page',
    steps: [
      ['Show the cheapest three books that are in stock, with title and price only.', 'use bookstore\ndb.books.find({ stock: { $gt: 0 } }, { _id: 0, title: 1, price: 1 }).sort({ price: 1, _id: 1 }).limit(3)', 'Filter, project, sort with a tie-breaker, then limit: the standard listing query.', true],
      ['Count how many books the listing has in total, for the "1 to 3 of N" label.', 'use bookstore\ndb.books.countDocuments({ stock: { $gt: 0 } })', 'Use the same filter as the listing query, or the label will not match the results.', true],
      ['Fetch page 2 with range pagination. The last book on page 1 was Kitchen Basics (price 18, _id 7).', 'use bookstore\ndb.books.find(\n  { stock: { $gt: 0 }, $or: [ { price: { $gt: 18 } }, { price: 18, _id: { $gt: 7 } } ] },\n  { _id: 0, title: 1, price: 1 }\n).sort({ price: 1, _id: 1 }).limit(3)', 'The stock filter stays; the $or condition starts the page after the last item.', true],
      ['List the categories for a filter menu.', 'use bookstore\ndb.books.distinct("category")', 'distinct returns each value once, already sorted.', true]
    ]
  },
  examples: [
    {
      title: 'Insert a document and read it back by _id',
      code: 'use m03\nconst res = db.courses.insertOne({ title: "MongoDB", modules: 15, free: false })\nres.insertedId\ndb.courses.findOne({ _id: res.insertedId })',
      run: true,
      explanation: 'Keep the insertedId from the result when you need to refer to the new document, for example to redirect to its page.'
    },
    {
      title: 'Most expensive book in each sort direction',
      code: 'use bookstore\ndb.books.find({}, { _id: 0, title: 1, price: 1 }).sort({ price: -1 }).limit(1)\ndb.books.find({}, { _id: 0, title: 1, price: 1 }).sort({ price: 1 }).limit(1)',
      run: true,
      explanation: 'sort plus limit(1) is the usual way to get the maximum or minimum document.'
    },
    {
      title: 'Turn a cursor into an array of titles',
      code: 'use bookstore\ndb.books.find({ category: "Tech" }).sort({ title: 1 }).toArray().map((b) => b.title)',
      run: true,
      explanation: 'toArray() returns a normal JavaScript array, so array methods such as map work on it. Only do this for small results.'
    },
    {
      title: 'Orders of one customer, newest first',
      code: 'use bookstore\ndb.orders.find({ customerId: "c2" }, { _id: 1, total: 1, status: 1 }).sort({ orderDate: -1 })',
      run: true,
      explanation: 'A "my orders" page: filter by the customer, sort by date descending. An index on { customerId: 1, orderDate: -1 } makes this fast (Module 06).'
    }
  ],
  best: [
    'Insert in batches with insertMany when loading many documents.',
    'Return only the fields the screen needs with a projection.',
    'Always sort before paging and add _id as a tie-breaker.',
    'Use range pagination for large collections and infinite scroll.',
    'Use countDocuments with the same filter as the listing query.',
    'Check every write result instead of assuming success.'
  ],
  mistakes: [
    'Paging without a sort, so the same document appears on two pages.',
    'Sorting on a field with ties and no tie-breaker.',
    'Using skip for deep pages on large collections and wondering why they are slow.',
    'Mixing inclusion and exclusion in one projection.',
    'Calling toArray() on a huge result and running out of memory.'
  ],
  exercise: 'Write the queries for a "My orders" screen: show the latest five orders of customer c1 with _id, total and status; show the total number of orders for the label; and write the query for the next page using range pagination on orderDate and _id.',
  mini: 'In the Practice Lab, list all books cheaper than 30, sorted by price descending and then by title, showing only title and price.',
  takeaways: [
    'insertOne and insertMany return acknowledgements with the new _ids.',
    'Ordered inserts stop at the first error; unordered inserts try every document.',
    'find returns a cursor; findOne returns one document or null.',
    'Projection controls fields; sort, skip and limit control order and size.',
    'Add a unique tie-breaker to every sort used for paging.',
    'Range pagination is fast and stable; skip is simple but slow for deep pages.'
  ],
  quickRef: [
    'insertOne(doc) · insertMany([docs], { ordered: false })',
    'find(filter, { _id: 0, title: 1 }) · findOne(filter)',
    '.sort({ price: 1, _id: 1 }).skip(n).limit(n)',
    'countDocuments(filter) · estimatedDocumentCount() · distinct("field")',
    '.collation({ locale: "en", strength: 2 })'
  ],
  refs: [
    ['Insert documents', 'https://www.mongodb.com/docs/manual/tutorial/insert-documents/'],
    ['Query documents', 'https://www.mongodb.com/docs/manual/tutorial/query-documents/'],
    ['Project fields to return', 'https://www.mongodb.com/docs/manual/tutorial/project-fields-from-query-results/'],
    ['Iterate a cursor in mongosh', 'https://www.mongodb.com/docs/manual/tutorial/iterate-a-cursor/'],
    ['Collation', 'https://www.mongodb.com/docs/manual/reference/collation/']
  ],
  quiz: [
    ['What does insertMany do by default when it hits a duplicate key?', ['Skips it and continues', 'Stops; earlier documents stay inserted', 'Rolls back every document', 'Overwrites the old document'], 1, 'Ordered inserts stop at the first error without undoing earlier inserts.'],
    ['Which projection returns only title, without _id?', ['{ title: 1 }', '{ title: 1, _id: 0 }', '{ _id: 1 }', '{ title: 0 }'], 1, '_id is included unless you exclude it.'],
    ['Why add _id to a sort used for pages?', ['It makes the query faster', 'It breaks ties so the order is stable', 'It is required by MongoDB', 'It hides duplicates'], 1, 'Without a unique tie-breaker, documents with equal sort values can swap places.'],
    ['What does findOne return when nothing matches?', ['An empty array', 'null', 'An error', '0'], 1, 'findOne returns null; find returns an empty cursor.'],
    ['Why is range pagination faster than large skip values?', ['It uses less memory per document', 'The server does not walk over the skipped documents', 'It caches pages', 'It returns fewer fields'], 1, 'A range filter jumps straight to the first document of the page.']
  ],

  skills: ['Insert documents safely', 'Write filters and projections', 'Sort and paginate correctly', 'Use cursors, counts and collation'],
  prereq: ['Module 01: first commands', 'Module 02: types, arrays and null'],
  analogy: 'Reading from MongoDB is like asking a librarian for books. The filter is what you ask for ("Tech books"), the projection is "just tell me the titles", sort is "cheapest first" and limit is "only three". Range pagination is "show me the next books after the one I am holding", instead of counting from the first shelf every time.',
  why: 'Listing pages, search results, dashboards and APIs are all built on find, sort and pagination. Interviewers often ask how you would paginate a large collection, and the skip versus range answer shows real-world experience.',
  workflow: {
    title: 'How a paged listing query is answered',
    nodes: [
      ['request', 'Request', 'The page asks for results', 'GET /books?after=20_5', 'Page request', 'The client sends the last sort values it saw.'],
      ['filter', 'Filter', 'Keep matching documents', 'stock > 0 and after (20, 5)', 'Candidates', 'The range condition starts after the last item.'],
      ['sort', 'Sort', 'Order with a tie-breaker', '{ price: 1, _id: 1 }', 'Ordered candidates', 'A unique last key makes the order stable.'],
      ['limit', 'Limit', 'Take one page', 'limit(3)', 'Three documents', 'Only one page is read.'],
      ['project', 'Project', 'Return needed fields', '{ title: 1, price: 1 }', 'Small documents', 'Less data crosses the network.'],
      ['next', 'Next cursor', 'Remember the last item', 'price 25, _id 1', 'Link to next page', 'The last document becomes the start of the next page.']
    ],
    explanation: 'Each page starts exactly where the previous one ended, so pages never overlap or skip items, and every page costs the same regardless of how deep the user scrolls.'
  },
  caseStudy: {
    title: 'Products that appeared twice in an infinite scroll',
    problem: 'Shoppers complained that the same products appeared again while they scrolled, and that deep pages took several seconds.',
    data: 'The app sorted by price only and used skip with page numbers. Many products shared the same price, and the catalog held 2 million documents.',
    steps: ['The team added _id as a tie-breaker: sort({ price: 1, _id: 1 }).', 'They replaced skip with range pagination using the last price and _id of each page.', 'They created an index on { price: 1, _id: 1 } so each page starts with an index seek.', 'They kept numbered pages only for the first ten pages of admin screens.'],
    result: 'Duplicates disappeared, and every page loaded in under 20 milliseconds no matter how far the user scrolled.',
    limitations: 'Users can no longer jump to an arbitrary page number in the shop; product search with facets was added instead.'
  },
  exercises: [
    { title: 'Page offset', objective: 'Compute skip for a page.', problem: 'With 20 results per page, what value do you pass to skip() for page 6?', answer: 100, hints: ['Pages 1 to 5 are skipped.'], solution: ['(6 − 1) × 20 = 100'], explanation: 'skip = (page − 1) × size.' },
    { title: 'findOne with no match', objective: 'Predict the result.', problem: 'What does db.books.findOne({ title: "Unknown" }) print when no book has that title?', options: ['[]', 'null', 'undefined', 'An error'], answer: 1, hints: ['findOne returns a single document or nothing.'], solution: ['null'], explanation: 'find would return an empty cursor; findOne returns null.' },
    { title: 'Distinct categories', objective: 'Count distinct values.', problem: 'In the Practice Lab bookstore, how many values does db.books.distinct("category") return?', answer: 3, hints: ['Travel, Tech and one more.'], solution: ['Home, Tech and Travel: 3 values.'], explanation: 'distinct returns each category once.' },
    { title: 'Unordered inserts', type: 'Short answer', objective: 'Recall the insert option.', problem: 'Which option makes insertMany continue after an error? Write the option as it appears in the call.', accept: ['ordered: false', '{ ordered: false }', 'ordered false', 'ordered:false'], keywords: ['ordered', 'false'], hints: ['The default is true.'], solution: ['{ ordered: false }'], explanation: 'Unordered inserts attempt every document and report all errors.' }
  ],
  checks: [
    ['Which is evaluated first by the server?', ['limit', 'skip', 'sort', 'projection'], 2, 'The server sorts, then skips, then limits, regardless of the order you chain them.'],
    ['What does estimatedDocumentCount() ignore?', ['Deleted documents', 'Filters', 'Indexes', 'Large documents'], 1, 'It returns the collection total from metadata and takes no filter.'],
    ['What happens when you iterate an exhausted cursor again?', ['It restarts', 'It returns nothing', 'It throws away the collection', 'It doubles the results'], 1, 'Run the query again to get a fresh cursor.']
  ],
  cheat: ['insertOne · insertMany · { ordered: false }', 'find(filter, projection) · findOne', 'sort({ f: 1, _id: 1 }) · skip · limit', 'countDocuments · estimatedDocumentCount · distinct', 'Range pages: $or [{ f: { $gt: last } }, { f: last, _id: { $gt: lastId } }]'],
  next: 'Module 04 sharpens your filters: comparison and logical operators, $in and $nin, arrays with $all, $size and $elemMatch, regular expressions, comparing two fields with $expr, and the traps around missing fields.'
};
