export default {
  n: 8,
  title: 'Advanced Aggregation and Reporting',
  description: 'Reporting techniques for real dashboards: several reports in one pass with $facet, numeric ranges with $bucket, window functions with $setWindowFields (running totals, moving averages, rankings within groups), correlated $lookup with let and pipeline, combining collections with $unionWith, reshaping with $replaceRoot, saving results with $merge and $out, filling gaps in time series, and aggregation memory limits.',
  intro: "Module 07 gave you the core stages. Real reporting asks harder questions. A shop's category page needs counts per category, price ranges and the top-rated books, all at once. A finance dashboard needs a running total of revenue and a seven-day moving average. A teacher wants each student's rank within their own class, not across the whole school. A daily report should not recompute months of history every time someone opens it.\n\nMongoDB has stages for each of these. $facet runs several pipelines over the same input in one pass. $bucket groups numbers into ranges. $setWindowFields computes values over a window of neighboring documents, which gives running totals, moving averages and rankings. $merge saves results into a collection so dashboards read a small, precomputed summary.\n\nThese are the tools behind analytics features in real products. Run each example in the Practice Lab, then change the window sizes, boundaries and groups to see how the results respond.",
  objectives: [
    'Produce several summaries in one query with $facet and group ranges with $bucket.',
    'Calculate running totals, moving averages and rankings with $setWindowFields.',
    'Write correlated joins with $lookup using let and pipeline.',
    'Combine collections with $unionWith and reshape documents with $replaceRoot.',
    'Store and refresh report results with $merge and $out.',
    'Understand aggregation memory limits and how to stay within them.'
  ],
  terms: [
    ['$facet', 'Runs several sub-pipelines on the same input and returns their results in one document.'],
    ['$bucket', 'Groups documents into ranges defined by boundaries.'],
    ['Window function', 'A calculation over a set of related documents (the window) around the current one.'],
    ['$setWindowFields', 'The stage that adds window function results to each document.'],
    ['partitionBy', 'Splits documents into independent groups for window calculations.'],
    ['Running total', 'A cumulative sum from the first document up to the current one.'],
    ['Moving average', 'The average of the current document and a fixed number of neighbors.'],
    ['$rank / $denseRank', 'Position in sorted order; ties share a rank (dense rank leaves no gaps).'],
    ['Correlated lookup', 'A $lookup whose sub-pipeline uses values from the outer document via let.'],
    ['$unionWith', 'Appends documents from another collection to the pipeline.'],
    ['$merge / $out', 'Write pipeline results into a collection (merge into it / replace it).'],
    ['Materialized view', 'A collection that stores precomputed results, refreshed on a schedule.']
  ],
  diagramTitle: 'A window moving over sorted documents',
  ascii: '  paid orders sorted by date      total   running total   2-order moving avg\n  101  2 Mar                       50          50              50\n  102  2 Mar                       40          90              45   (50 + 40) / 2\n  104  9 Mar                      100         190              70   (40 + 100) / 2\n  106  1 Apr                       48         238              74   (100 + 48) / 2\n\n  running total: window = [ unbounded ... current ]\n  moving avg:    window = [ previous, current ]',
  diagramExplain: 'For each document, the window defines which neighboring documents are included in the calculation. The window moves forward one document at a time, so every row gets its own value without collapsing the rows like $group does.',
  sections: [
    {
      h: '1. Several reports in one pass with $facet',
      t: "A catalog page often needs a filter menu with counts, price ranges and a highlight list. Running three separate queries means three round trips. $facet runs several sub-pipelines on the same input documents and returns one document with one array per facet.\n\nPut shared filtering in a $match before $facet so it happens once. The whole $facet result is a single document, so it must stay below the 16 MB document limit: facets should summarize, not return thousands of documents.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $match: { stock: { $gt: 0 } } },\n  { $facet: {\n    byCategory: [ { $group: { _id: "$category", n: { $sum: 1 } } }, { $sort: { _id: 1 } } ],\n    priceRange: [ { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }, { $project: { _id: 0 } } ],\n    topRated: [ { $match: { rating: { $exists: true } } }, { $sort: { rating: -1 } }, { $limit: 2 }, { $project: { _id: 0, title: 1, rating: 1 } } ]\n  } }\n])',
      run: true
    },
    {
      h: '2. Ranges with $bucket',
      t: "$bucket puts each document into a range based on a value. boundaries lists the edges: [0, 20, 30, 50] makes the ranges 0 to below 20, 20 to below 30, and 30 to below 50. Each bucket's _id is its lower edge. Documents outside every range go into the default bucket; without a default, such a document makes the pipeline fail.\n\nYou choose what to compute per bucket with output, using the same accumulators as $group.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $bucket: {\n    groupBy: "$price",\n    boundaries: [0, 20, 30, 50],\n    default: "other",\n    output: { books: { $sum: 1 }, titles: { $push: "$title" } }\n  } }\n])',
      run: true
    },
    {
      h: '3. Running totals and moving averages',
      t: "$setWindowFields adds window calculations to each document without merging documents together. sortBy orders the documents, and each output field names an accumulator and a window. documents: [\"unbounded\", \"current\"] means from the first document up to this one, which gives a running total. documents: [-1, 0] means the previous document and this one, which gives a two-order moving average.\n\nThis is how finance dashboards show cumulative revenue and smoothed trends.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $setWindowFields: {\n    sortBy: { orderDate: 1 },\n    output: {\n      runningTotal: { $sum: "$total", window: { documents: ["unbounded", "current"] } },\n      movingAvg: { $avg: "$total", window: { documents: [-1, 0] } }\n    }\n  } },\n  { $project: { _id: 1, total: 1, runningTotal: 1, movingAvg: 1 } }\n])',
      run: true
    },
    {
      h: '4. Rankings within groups',
      t: "partitionBy splits documents into independent groups. Rankings then restart in every partition: the most expensive Tech book gets rank 1 in Tech, and the most expensive Home book gets rank 1 in Home. $rank gives tied values the same rank and leaves a gap after them (1, 1, 3); $denseRank leaves no gap (1, 1, 2); $documentNumber numbers rows 1, 2, 3 regardless of ties.\n\nA common follow-up is a $match on the rank to keep the top n of each group, for example the best-selling product in each category.",
      code: 'use bookstore\ndb.books.aggregate([\n  { $setWindowFields: {\n    partitionBy: "$category",\n    sortBy: { price: -1 },\n    output: { rank: { $rank: {} } }\n  } },\n  { $match: { rank: { $lte: 2 } } },\n  { $project: { _id: 0, category: 1, title: 1, price: 1, rank: 1 } }\n])',
      run: true
    },
    {
      h: '5. Ties: $rank, $denseRank and $documentNumber',
      t: "When two documents share a value, the ranking functions behave differently. In the example two students both scored 90. $rank gives both rank 1 and the next student rank 3. $denseRank gives the next student rank 2. $documentNumber gives every row its own number. Choose based on what your users expect: sports tables usually use rank with gaps, while \"top three distinct scores\" needs a dense rank.",
      code: 'use m08\ndb.results.insertMany([\n  { _id: 1, name: "Asha", score: 90 }, { _id: 2, name: "Dev", score: 90 },\n  { _id: 3, name: "Priya", score: 85 }, { _id: 4, name: "Ravi", score: 70 }\n])\ndb.results.aggregate([\n  { $setWindowFields: { sortBy: { score: -1 }, output: {\n    rank: { $rank: {} }, dense: { $denseRank: {} }, row: { $documentNumber: {} }\n  } } },\n  { $project: { _id: 0 } }\n])',
      run: true
    },
    {
      h: '6. Correlated joins with let and pipeline',
      t: "The simple form of $lookup matches one field to another. The pipeline form is more powerful: let copies values from the outer document into variables, and pipeline runs a small aggregation on the other collection that can use those variables in $expr. You can filter, sort, limit and project the joined documents before they are attached.\n\nThe example attaches only paid orders to each customer, keeping just the _id and total, and counts them. Ravi has no paid order, so he gets an empty array.",
      code: 'use bookstore\ndb.customers.aggregate([\n  { $lookup: {\n    from: "orders",\n    let: { cid: "$_id" },\n    pipeline: [\n      { $match: { $expr: { $and: [ { $eq: ["$customerId", "$$cid"] }, { $eq: ["$status", "paid"] } ] } } },\n      { $project: { _id: 1, total: 1 } }\n    ],\n    as: "paidOrders"\n  } },\n  { $project: { _id: 0, name: 1, paid: { $size: "$paidOrders" }, paidOrders: 1 } }\n])',
      run: true
    },
    {
      h: '7. Combining collections with $unionWith',
      t: "$unionWith appends the documents of another collection to the current stream, like SQL's UNION ALL. It is useful when similar data is split across collections, for example current orders and archived orders, or sales from two regions. You can run a pipeline on the other collection first so both streams have the same shape.",
      code: 'use bookstore\ndb.orders_archive.insertOne({ _id: 90, customer: "Asha", total: 70, status: "paid" })\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $project: { customer: 1, total: 1 } },\n  { $unionWith: { coll: "orders_archive", pipeline: [ { $project: { customer: 1, total: 1 } } ] } },\n  { $group: { _id: "$customer", lifetime: { $sum: "$total" } } },\n  { $sort: { lifetime: -1 } }\n])',
      run: true
    },
    {
      h: '8. Reshaping with $replaceRoot and $mergeObjects',
      t: "$replaceRoot (or its alias $replaceWith) replaces each document with another document, often an embedded one. $mergeObjects combines several documents into one; later fields win when names clash. Together they flatten nested data: after $unwind, you can promote each item to the top level while keeping the order id.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { _id: 104 } },\n  { $unwind: "$items" },\n  { $replaceRoot: { newRoot: { $mergeObjects: [ { orderId: "$_id", customer: "$customer" }, "$items" ] } } }\n])',
      run: true
    },
    {
      h: '9. Saving results with $merge and $out',
      t: "A dashboard that recomputes a year of orders on every page view wastes resources. Instead, compute the summary once and store it in a collection, a pattern often called a materialized view. $merge writes the results into a collection: matching documents (by _id by default) can be replaced, merged or kept, and new ones inserted. Run it on a schedule or after new data arrives. $out replaces the whole target collection with the results.\n\nThe aggregate call itself prints nothing, because $merge writes the results into the collection instead of returning them. The dashboard then reads the small daily_sales collection directly. Both $merge and $out must be the last stage of a pipeline.",
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$orderDate" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },\n  { $merge: { into: "daily_sales", whenMatched: "replace", whenNotMatched: "insert" } }\n])\ndb.daily_sales.find().sort({ _id: 1 })',
      run: true
    },
    {
      h: '10. Refreshing a summary incrementally',
      t: "Recomputing everything each night becomes slow as history grows. An incremental refresh only processes recent data: match orders from the last day or two, group them, and $merge into the summary with whenMatched: \"replace\". Days that already exist are recalculated and new days are inserted; older days are untouched.\n\nPick a window that covers late-arriving data. If payments can be confirmed up to 48 hours late, recompute the last three days.",
      code: 'use bookstore\ndb.daily_sales.insertOne({ _id: "2026-03-02", revenue: 0, orders: 0 })\ndb.orders.aggregate([\n  { $match: { status: "paid", orderDate: { $gte: ISODate("2026-03-01T00:00:00Z"), $lt: ISODate("2026-03-03T00:00:00Z") } } },\n  { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$orderDate" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },\n  { $merge: { into: "daily_sales", whenMatched: "replace" } }\n])\ndb.daily_sales.find()',
      run: true
    },
    {
      h: '11. Filling gaps in time series',
      t: "A daily chart looks wrong when days with no sales are missing: the line jumps straight from 2 March to 9 March. MongoDB 5.1 and later add $densify, which creates the missing dates, and $fill, which fills their values (for example revenue 0, or the last known value for a stock level). These stages are not available in the Practice Lab, so run this example on your own MongoDB 8.0 server.",
      code: 'db.daily_sales.aggregate([\n  { $set: { day: { $dateFromString: { dateString: "$_id" } } } },\n  { $densify: { field: "day", range: { step: 1, unit: "day", bounds: "full" } } },\n  { $fill: { output: { revenue: { value: 0 }, orders: { value: 0 } } } },\n  { $sort: { day: 1 } }\n])'
    },
    {
      h: '12. Memory limits and big pipelines',
      t: "Each blocking stage ($group, $sort, $bucket, $setWindowFields) may use up to 100 MB of memory. Since MongoDB 6.0, stages that exceed it can spill to temporary files on disk by default (the allowDiskUseByDefault setting), which is slower but completes. Every output document, including a $facet result, is limited to 16 MB.\n\nKeep pipelines lean: filter early, project away fields you do not need before heavy stages, use $sort with $limit so the server keeps only the top n, and check aggregation plans with explain(). For reports over very large data, precompute with $merge.",
      b: [
        '100 MB per blocking stage; larger stages spill to disk by default in 6.0 and later.',
        'Every result document, including $facet output, must be under 16 MB.',
        '$sort followed by $limit keeps only the top n documents in memory.',
        'Use db.collection.explain().aggregate([...]) to see how a pipeline runs.'
      ]
    }
  ],
  lab: {
    title: 'Lab: A reporting dashboard for the bookstore',
    steps: [
      ['Build the catalog page summary with $facet: count per category and number of books in stock.', 'use bookstore\ndb.books.aggregate([\n  { $facet: {\n    perCategory: [ { $sortByCount: "$category" } ],\n    inStock: [ { $match: { stock: { $gt: 0 } } }, { $count: "n" } ]\n  } }\n])', 'Both answers come back in one document from one query.', true],
      ['Rank customers by total paid spending.', 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customer", spent: { $sum: "$total" } } },\n  { $setWindowFields: { sortBy: { spent: -1 }, output: { rank: { $rank: {} } } } }\n])', 'Group first, then rank the groups with a window function.', true],
      ['Find the most expensive book in each category.', 'use bookstore\ndb.books.aggregate([\n  { $setWindowFields: { partitionBy: "$category", sortBy: { price: -1 }, output: { pos: { $documentNumber: {} } } } },\n  { $match: { pos: 1 } },\n  { $project: { _id: 0, category: 1, title: 1, price: 1 } }\n])', 'Numbering within each partition and keeping position 1 gives the top item per group.', true],
      ['Save monthly revenue into a summary collection and read it back.', 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$orderDate" } }, revenue: { $sum: "$total" } } },\n  { $merge: { into: "monthly_sales" } }\n])\ndb.monthly_sales.find().sort({ _id: 1 })', 'Dashboards read monthly_sales directly instead of scanning every order.', true]
    ]
  },
  examples: [
    {
      title: 'Price bands with $bucket and a default bucket',
      code: 'use bookstore\ndb.books.aggregate([\n  { $bucket: { groupBy: "$rating", boundaries: [4, 4.5, 5], default: "below 4 or unrated", output: { n: { $sum: 1 } } } }\n])',
      run: true,
      explanation: 'Garden Notes (3.9) and Kitchen Basics (no rating) fall outside the boundaries, so they land in the default bucket.'
    },
    {
      title: 'Difference from the previous order with $shift',
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $setWindowFields: { sortBy: { orderDate: 1 }, output: { prev: { $shift: { output: "$total", by: -1, default: null } } } } },\n  { $project: { _id: 1, total: 1, prev: 1, change: { $subtract: ["$total", "$prev"] } } }\n])',
      run: true,
      explanation: '$shift reads a value from a neighboring document. The first order has no previous order, so prev is null and change is null.'
    },
    {
      title: 'Share of total revenue per customer',
      code: 'use bookstore\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customer", spent: { $sum: "$total" } } },\n  { $setWindowFields: { output: { all: { $sum: "$spent" } } } },\n  { $project: { spent: 1, sharePct: { $round: [ { $multiply: [ { $divide: ["$spent", "$all"] }, 100 ] }, 1 ] } } },\n  { $sort: { spent: -1 } }\n])',
      run: true,
      explanation: 'A window with no sortBy and no window bounds covers the whole partition, so all holds the grand total on every document.'
    },
    {
      title: 'Latest order of each customer',
      code: 'use bookstore\ndb.orders.aggregate([\n  { $sort: { orderDate: -1 } },\n  { $group: { _id: "$customerId", lastOrder: { $first: "$_id" }, lastDate: { $first: "$orderDate" } } },\n  { $sort: { _id: 1 } }\n])',
      run: true,
      explanation: 'Sort by date descending, then $first in each group picks the newest order. An index on orderDate helps the sort.'
    }
  ],
  best: [
    'Filter with $match before $facet, $bucket and window stages.',
    'Use $setWindowFields instead of self-joins for running totals and rankings.',
    'Choose $rank, $denseRank or $documentNumber deliberately for ties.',
    'Precompute heavy reports with $merge and refresh them incrementally.',
    'Keep $facet outputs small; they share one 16 MB document.',
    'Index the fields used in correlated $lookup conditions.'
  ],
  mistakes: [
    'Running a full-history aggregation on every dashboard page view.',
    'Forgetting a default bucket and crashing the pipeline on out-of-range values.',
    'Using $group when every row is still needed; window functions keep rows.',
    'Expecting $merge to remove stale documents; it only inserts and updates.',
    'Returning huge arrays from $facet and hitting the 16 MB limit.'
  ],
  exercise: 'For a learning platform, write pipelines that: rank students within each course by score; compute each course\'s running number of enrollments by date; return in one query the number of students per level and the five most recent enrollments; and store daily enrollment counts in a summary collection with $merge.',
  mini: 'In the Practice Lab, rank the books inside each category by rating (highest first) using $denseRank, and show only category, title, rating and rank.',
  takeaways: [
    '$facet runs several summaries on the same input in one query.',
    '$bucket groups values into ranges; always consider a default bucket.',
    '$setWindowFields computes running totals, moving averages and rankings while keeping every row.',
    'partitionBy restarts window calculations for each group.',
    'Correlated $lookup with let and pipeline joins filtered, shaped data.',
    '$merge and $out store results for fast dashboards.'
  ],
  quickRef: [
    '{ $facet: { a: [...], b: [...] } } · { $bucket: { groupBy, boundaries, default, output } }',
    '{ $setWindowFields: { partitionBy, sortBy, output: { f: { $sum: "$x", window: { documents: ["unbounded", "current"] } } } } }',
    '$rank · $denseRank · $documentNumber · $shift',
    '{ $lookup: { from, let: { v: "$f" }, pipeline: [ { $match: { $expr: ... "$$v" } } ], as } }',
    '$unionWith · $replaceRoot · { $merge: { into, whenMatched, whenNotMatched } } · $out'
  ],
  refs: [
    ['$setWindowFields', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/setWindowFields/'],
    ['$facet', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/facet/'],
    ['$bucket', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/bucket/'],
    ['$merge', 'https://www.mongodb.com/docs/manual/reference/operator/aggregation/merge/'],
    ['On-demand materialized views', 'https://www.mongodb.com/docs/manual/core/materialized-views/']
  ],
  quiz: [
    ['Which stage returns several independent summaries of the same input in one document?', ['$group', '$facet', '$bucket', '$unionWith'], 1, '$facet runs sub-pipelines side by side.'],
    ['Which window gives a running total?', ['documents: [-1, 0]', 'documents: ["unbounded", "current"]', 'documents: [0, 1]', 'No window'], 1, 'From the first document up to the current one.'],
    ['Two students tie for first place. What rank does the next student get with $rank?', ['1', '2', '3', '0'], 2, '$rank leaves a gap after ties: 1, 1, 3.'],
    ['What does $merge do with existing documents that have the same _id?', ['Always deletes them', 'Depends on whenMatched: replace, merge, keepExisting or fail', 'Ignores the whole pipeline', 'Creates duplicates'], 1, 'whenMatched decides; the default is merge.'],
    ['What happens if $bucket meets a value outside all boundaries and no default is set?', ['It is ignored', 'The pipeline fails', 'It goes into the first bucket', 'It goes into the last bucket'], 1, 'Add a default bucket to handle unexpected values.']
  ],

  skills: ['Build multi-facet reports', 'Use window functions', 'Write correlated lookups', 'Maintain materialized summaries'],
  prereq: ['Module 07: aggregation fundamentals'],
  analogy: 'A window function is like a cricket scoreboard that shows the score after every over. Each over is still listed separately (unlike $group, which would only give the final score), but next to it you see the running total and the run rate over the last few overs.',
  why: 'Analytics features (dashboards, leaderboards, trends, admin reports) are in almost every product. Window functions and materialized summaries are what make them fast and correct, and they are increasingly common in data and backend interviews.',
  workflow: {
    title: 'From raw events to a fast dashboard',
    nodes: [
      ['events', 'Raw data', 'Orders arrive all day', 'orders collection', 'Growing history', 'Raw data keeps growing and is expensive to scan.'],
      ['window', 'Choose a window', 'Only recent data needs recomputing', 'last 3 days', 'Small input', 'Incremental refresh limits the work.'],
      ['aggregate', 'Aggregate', 'Group by day and compute totals', '$group by date', 'Daily rows', 'The heavy computation runs once.'],
      ['merge', 'Merge', 'Upsert into the summary collection', '$merge into daily_sales', 'Up-to-date summary', 'Existing days are replaced, new days inserted.'],
      ['analyze', 'Analyze', 'Running totals and ranks on the summary', '$setWindowFields', 'Trends', 'Window functions run on the small summary.'],
      ['serve', 'Serve', 'The dashboard reads the summary', 'find on daily_sales', 'Fast page', 'Users read precomputed results in milliseconds.']
    ],
    explanation: 'Heavy aggregation runs on a schedule over recent data and is merged into a summary. Dashboards then query the small summary, which stays fast no matter how large the raw history grows.'
  },
  caseStudy: {
    title: 'Ranking learners within each course',
    problem: 'An e-learning platform showed one global leaderboard. Students in small or new courses never saw themselves near the top and stopped engaging.',
    data: 'attempts: { learnerId, courseId, score, submittedAt }. The old code sorted all attempts by score and numbered them in the application.',
    steps: ['The team grouped attempts to each learner\'s best score per course with $group and $max.', 'They used $setWindowFields with partitionBy: "$courseId", sortBy: { best: -1 } and $rank to rank learners inside each course.', 'They stored the result in a leaderboard collection with $merge every 15 minutes.', 'Course pages read the top 10 of their course from the leaderboard with an index on { courseId: 1, rank: 1 }.'],
    result: 'Every course got a meaningful leaderboard, page loads dropped below 30 milliseconds and weekly active learners rose noticeably.',
    limitations: 'The leaderboard can be up to 15 minutes old; the team shows the last refresh time on the page.'
  },
  exercises: [
    { title: 'Choose the stage', objective: 'Pick the stage for rankings.', problem: 'You need each book\'s price rank within its own category, keeping every book in the output. Which stage do you use?', options: ['$group', '$setWindowFields with partitionBy', '$bucket', '$facet'], answer: 1, hints: ['$group would merge the books together.'], solution: ['$setWindowFields with partitionBy: "$category" and $rank.'], explanation: 'Window functions keep each document and add the rank.' },
    { title: 'Running total', objective: 'Compute a window result.', problem: 'Paid order totals in date order are 50, 40, 100 and 48. What is the running total on the third order?', answer: 190, hints: ['Add the first three.'], solution: ['50 + 40 + 100 = 190'], explanation: 'A running total sums from the first document to the current one.' },
    { title: 'Dense rank', objective: 'Apply tie rules.', problem: 'Scores sorted descending are 90, 90, 85. What $denseRank does the student with 85 get?', answer: 2, hints: ['Dense ranks leave no gaps.'], solution: ['1, 1, 2'], explanation: '$rank would give 3; $denseRank gives 2.' },
    { title: 'Name the stage', type: 'Short answer', objective: 'Recall the union stage.', problem: 'Which stage appends the documents of another collection to the pipeline, like UNION ALL in SQL?', accept: ['$unionWith', 'unionWith'], hints: ['Union with another collection.'], solution: ['$unionWith'], explanation: 'It can run a pipeline on the other collection first.' }
  ],
  checks: [
    ['Where must $merge appear in a pipeline?', ['First', 'Anywhere', 'Last', 'Inside $facet'], 2, '$merge and $out must be the final stage.'],
    ['What does partitionBy do in $setWindowFields?', ['Sorts documents', 'Restarts window calculations for each group', 'Deletes duplicates', 'Writes to disk'], 1, 'Each partition is calculated independently.'],
    ['Why is $densify used?', ['To compress data', 'To create missing points in a series, such as days without sales', 'To delete gaps', 'To index dates'], 1, 'It fills in the missing dates so charts are continuous.']
  ],
  cheat: ['$facet · $bucket (+ default) · $sortByCount', '$setWindowFields: partitionBy · sortBy · window documents', '$rank (gaps) · $denseRank · $documentNumber · $shift', '$lookup let + pipeline · $unionWith · $replaceRoot', '$merge (incremental) · $out (replace) · 100 MB per stage'],
  next: 'Module 09 is about data modeling: embedding versus referencing, one-to-one, one-to-many and many-to-many relationships, and proven schema patterns such as subset, computed, bucket, extended reference, polymorphic, schema versioning and archiving.'
};
