// Presentation-style diagrams for the 15 MongoDB modules, drawn by
// components/diagrams/SlideDiagram.jsx (chevrons, steps, pyramid, cycle, triad, hub, columns, stack, table).

export const MONGODB_DIAGRAMS = {
  /* ------------------------------------------------------------------ 01 */
  'mdb-mod-1': {
    title: 'How MongoDB Organizes Data',
    subtitle: 'Server, databases, collections and documents, and how design starts.',
    slides: [
      {
        type: 'stack', title: 'From server to document', text: 'Each level contains the next one.',
        layers: [
          { title: 'Server (mongod)', text: 'Runs on port 27017 by default' },
          { title: 'Database', text: 'A group of collections, such as bookstore' },
          { title: 'Collection', text: 'A group of documents, such as books' },
          { title: 'Document', text: 'Field and value pairs, with arrays and nested objects' }
        ]
      },
      {
        type: 'table', title: 'SQL words and MongoDB words',
        head: ['Relational', 'MongoDB'],
        rows: [
          ['Table', 'Collection'],
          ['Row', 'Document'],
          ['Column', 'Field'],
          ['Primary key', '_id'],
          ['JOIN', 'Embedding or $lookup']
        ]
      },
      {
        type: 'chevrons', title: 'Design starts with the workload',
        steps: [
          { title: 'List screens', text: 'Every page and API call' },
          { title: 'Questions', text: 'What each one reads or writes' },
          { title: 'Frequency', text: 'How often, and does it grow?' },
          { title: 'Group', text: 'Embed what is read together' },
          { title: 'Separate', text: 'Reference what grows or is shared' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 02 */
  'mdb-mod-2': {
    title: 'BSON and Data Types',
    subtitle: 'The type you choose decides how values compare, sort and add up.',
    slides: [
      {
        type: 'table', title: 'Picking the right type',
        head: ['Data', 'BSON type', 'Example'],
        rows: [
          ['Whole number', 'int / long', '25, NumberLong("9000000000")'],
          ['Measurement', 'double', '4.5'],
          ['Money', 'Decimal128 or int paise', 'NumberDecimal("1499.50"), 149950'],
          ['Point in time', 'date', 'ISODate("2026-03-02T10:15:00Z")'],
          ['Unique id', 'objectId', 'ObjectId("665f...")'],
          ['List / sub-record', 'array / object', '["code"], { city: "Pune" }']
        ]
      },
      {
        type: 'columns', title: 'Missing is not null',
        columns: [
          { title: '{ rating: null }', subtitle: 'Matches both', items: ['Field present with null', 'Field missing entirely', 'Often surprises beginners'] },
          { title: '{ rating: { $exists: false } }', subtitle: 'Missing only', items: ['Field not in the document', 'Ignores explicit nulls', 'Use $type: "null" for nulls only'] }
        ]
      },
      {
        type: 'steps', title: 'Sort order across types', text: 'When types are mixed, MongoDB sorts by type first.',
        steps: [
          { title: 'null and missing', text: 'Come first' },
          { title: 'Numbers', text: 'int, long, double and Decimal128 compare by value' },
          { title: 'Strings', text: 'Binary order unless a collation is set' },
          { title: 'Objects and arrays', text: 'Compared field by field or element by element' },
          { title: 'ObjectId, boolean, date', text: 'Later in the order' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 03 */
  'mdb-mod-3': {
    title: 'Creating and Reading Data',
    subtitle: 'Insert, find, shape and page through results correctly.',
    slides: [
      {
        type: 'chevrons', title: 'How the server answers find()',
        steps: [
          { title: 'Filter', text: 'Keep matching documents' },
          { title: 'Sort', text: 'Order them, with a tie-breaker' },
          { title: 'Skip', text: 'Jump over earlier pages' },
          { title: 'Limit', text: 'Keep one page' },
          { title: 'Project', text: 'Return only needed fields' }
        ]
      },
      {
        type: 'columns', title: 'Two ways to paginate',
        columns: [
          { title: 'skip and limit', subtitle: 'Simple', items: ['Page numbers are easy', 'Deep pages get slower', 'New data can shift pages'] },
          { title: 'Range pagination', subtitle: 'Fast and stable', items: ['Start after the last item seen', 'Every page costs the same', 'Next and Previous only'] }
        ]
      },
      {
        type: 'table', title: 'Counting and listing',
        head: ['Method', 'Returns'],
        rows: [
          ['countDocuments(filter)', 'Exact count of matches'],
          ['estimatedDocumentCount()', 'Fast total from metadata'],
          ['distinct("field")', 'Each value once, arrays opened'],
          ['findOne(filter)', 'One document or null']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 04 */
  'mdb-mod-4': {
    title: 'Query Operators',
    subtitle: 'Precise filters, and the traps around arrays and missing fields.',
    slides: [
      {
        type: 'table', title: 'Operators at a glance',
        head: ['Need', 'Operator', 'Example'],
        rows: [
          ['Compare', '$gt $gte $lt $lte $ne', '{ price: { $gte: 20, $lt: 35 } }'],
          ['List', '$in $nin', '{ status: { $in: ["paid", "pending"] } }'],
          ['Logic', '$or $nor $not', '{ $or: [ {...}, {...} ] }'],
          ['Arrays', '$all $size $elemMatch', '{ tags: { $all: ["code", "data"] } }'],
          ['Text pattern', '$regex', '{ title: /^Py/ }'],
          ['Two fields', '$expr', '{ $expr: { $lt: ["$stock", "$reorderLevel"] } }']
        ]
      },
      {
        type: 'columns', title: 'Dot notation or $elemMatch?',
        columns: [
          { title: '"items.bookId" + "items.qty"', subtitle: 'Any elements', items: ['Each condition checked alone', 'Different items can satisfy each', 'Order 104 matches by mistake'] },
          { title: 'items: { $elemMatch }', subtitle: 'One element', items: ['All conditions on the same item', 'Correct for line items and attempts', 'Order 104 does not match'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 05 */
  'mdb-mod-5': {
    title: 'Updating Data Safely',
    subtitle: 'Atomic operators, conditions in the filter and safe retries.',
    slides: [
      {
        type: 'chevrons', title: 'How an update is applied',
        steps: [
          { title: 'Match', text: 'Filter, including safety conditions' },
          { title: 'Apply', text: '$set, $inc, $push run together' },
          { title: 'Validate', text: 'Schema rules and unique indexes' },
          { title: 'Write', text: 'Document and indexes updated' },
          { title: 'Report', text: 'matchedCount and modifiedCount' }
        ]
      },
      {
        type: 'table', title: 'Update operators',
        head: ['Operator', 'Does', 'Safe to repeat?'],
        rows: [
          ['$set', 'Sets a value', 'Yes'],
          ['$inc', 'Adds a number', 'No'],
          ['$push', 'Appends to an array', 'No'],
          ['$addToSet', 'Adds if missing', 'Yes'],
          ['$pull', 'Removes matching elements', 'Yes'],
          ['$unset', 'Removes a field', 'Yes']
        ]
      },
      {
        type: 'columns', title: 'Selling the last copies',
        columns: [
          { title: 'Read, check, write', subtitle: 'Race condition', items: ['Two requests read stock 2', 'Both decide to sell', 'Stock goes negative'] },
          { title: 'Condition in the filter', subtitle: 'Atomic', items: ['{ _id, stock: { $gte: 2 } }', 'Second request matches nothing', 'modifiedCount 0 means sold out'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 06 */
  'mdb-mod-6': {
    title: 'Indexes and Query Plans',
    subtitle: 'Read less data: the right index, in the right field order.',
    slides: [
      {
        type: 'steps', title: 'The ESR rule for compound indexes',
        steps: [
          { title: 'Equality first', text: 'Fields compared with an exact value, such as category' },
          { title: 'Sort next', text: 'Fields in the sort, such as orderDate: -1' },
          { title: 'Range last', text: 'Fields with $gt, $lt and similar, such as price' }
        ]
      },
      {
        type: 'table', title: 'Reading explain() stages',
        head: ['Stage', 'Meaning'],
        rows: [
          ['COLLSCAN', 'Every document read'],
          ['IXSCAN', 'A range of index keys read'],
          ['FETCH', 'Documents loaded for the keys'],
          ['SORT', 'Sorted in memory'],
          ['PROJECTION_COVERED', 'Answered from the index alone']
        ]
      },
      {
        type: 'table', title: 'Special indexes',
        head: ['Index', 'Use it for'],
        rows: [
          ['unique', 'No duplicate values, such as email'],
          ['partial', 'Only documents matching a filter'],
          ['TTL', 'Automatic expiry of sessions and tokens'],
          ['multikey', 'Arrays, one key per element'],
          ['text / 2dsphere', 'Keyword search / maps']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 07 */
  'mdb-mod-7': {
    title: 'The Aggregation Pipeline',
    subtitle: 'Documents flow through stages, each doing one job.',
    slides: [
      {
        type: 'chevrons', title: 'Best sellers in five stages',
        steps: [
          { title: '$match', text: 'Paid orders only' },
          { title: '$unwind', text: 'One document per item' },
          { title: '$group', text: 'Sum copies per book' },
          { title: '$sort + $limit', text: 'Top three' },
          { title: '$lookup', text: 'Add the titles' }
        ]
      },
      {
        type: 'table', title: 'Accumulators in $group',
        head: ['Accumulator', 'Result'],
        rows: [
          ['$sum: 1', 'Number of documents'],
          ['$sum: "$total"', 'Total of a field'],
          ['$avg / $min / $max', 'Average, smallest, largest'],
          ['$push / $addToSet', 'All values / distinct values'],
          ['$first / $last', 'First or last in current order']
        ]
      },
      {
        type: 'columns', title: 'Writing efficient pipelines',
        columns: [
          { title: 'Do', subtitle: 'Fast', items: ['$match first', '$lookup after $limit', '$project at the end'] },
          { title: 'Avoid', subtitle: 'Slow or wrong', items: ['$match after $group when not needed', 'Unwinding empty arrays by accident', 'Summing numbers stored as text'] }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 08 */
  'mdb-mod-8': {
    title: 'Advanced Reporting',
    subtitle: 'Facets, buckets, window functions and stored summaries.',
    slides: [
      {
        type: 'table', title: 'Which stage for which report?',
        head: ['Report', 'Stage'],
        rows: [
          ['Several summaries at once', '$facet'],
          ['Price or score ranges', '$bucket'],
          ['Running totals and moving averages', '$setWindowFields'],
          ['Rank within each group', '$setWindowFields + partitionBy'],
          ['Combine two collections', '$unionWith'],
          ['Save results for dashboards', '$merge / $out']
        ]
      },
      {
        type: 'columns', title: 'Ranking ties: 90, 90, 85',
        columns: [
          { title: '$rank', subtitle: 'Gaps after ties', items: ['1, 1, 3', 'Sports tables'] },
          { title: '$denseRank', subtitle: 'No gaps', items: ['1, 1, 2', 'Top distinct scores'] },
          { title: '$documentNumber', subtitle: 'Row numbers', items: ['1, 2, 3', 'Top 1 per group'] }
        ]
      },
      {
        type: 'chevrons', title: 'Slow report to fast dashboard',
        steps: [
          { title: 'Recent data', text: 'Only the last few days' },
          { title: 'Aggregate', text: 'Group by day' },
          { title: '$merge', text: 'Upsert into a summary' },
          { title: 'Read', text: 'Dashboard queries the summary' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 09 */
  'mdb-mod-9': {
    title: 'Data Modeling',
    subtitle: 'Store together what is read together, adjusted for growth and change.',
    slides: [
      {
        type: 'columns', title: 'Embed or reference?',
        columns: [
          { title: 'Embed', subtitle: 'Inside the parent', items: ['Read with the parent', 'Bounded in size', 'Changes with the parent', 'Example: order items'] },
          { title: 'Reference', subtitle: 'Separate collection', items: ['Read on its own', 'Grows without limit', 'Shared by many parents', 'Example: reviews of a book'] }
        ]
      },
      {
        type: 'table', title: 'Schema design patterns',
        head: ['Pattern', 'Solves'],
        rows: [
          ['Extended reference', 'Avoid joins for displayed fields'],
          ['Snapshot', 'Keep the price actually paid'],
          ['Subset', 'Show the latest few of a long list'],
          ['Computed', 'Store counts and totals on write'],
          ['Bucket / time series', 'Many small readings over time'],
          ['Polymorphic', 'Different item types in one collection']
        ]
      },
      {
        type: 'chevrons', title: 'A safe schema migration',
        steps: [
          { title: 'Version', text: 'Add schemaVersion' },
          { title: 'Read both', text: 'Deploy code for old and new shapes' },
          { title: 'Migrate', text: 'Convert in batches' },
          { title: 'Verify', text: 'No old versions left' },
          { title: 'Clean up', text: 'Remove old-shape support' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 10 */
  'mdb-mod-10': {
    title: 'Schema Validation',
    subtitle: 'Let the database reject bad data from every client.',
    slides: [
      {
        type: 'stack', title: 'Checks on every write',
        layers: [
          { title: 'Application', text: 'Friendly messages and type conversion' },
          { title: '$jsonSchema validator', text: 'Required fields, types, ranges, enums, patterns' },
          { title: 'Query rules and $expr', text: 'Cross-field rules such as end after start' },
          { title: 'Unique indexes', text: 'No duplicates across documents' }
        ]
      },
      {
        type: 'chevrons', title: 'Adding rules to a live collection',
        steps: [
          { title: 'Measure', text: '$nor + $jsonSchema' },
          { title: 'Warn', text: 'validationAction: warn' },
          { title: 'Fix', text: 'Apps and old data' },
          { title: 'Moderate', text: 'Protect valid documents' },
          { title: 'Strict', text: 'Check every write' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 11 */
  'mdb-mod-11': {
    title: 'Consistency and Scale',
    subtitle: 'Transactions, replica sets and sharding.',
    slides: [
      {
        type: 'chevrons', title: 'A safe money transfer',
        steps: [
          { title: 'Session', text: 'startSession()' },
          { title: 'Begin', text: 'startTransaction()' },
          { title: 'Debit', text: 'Only if balance is enough' },
          { title: 'Credit', text: 'The other account' },
          { title: 'Commit', text: 'Or abort on any failure' }
        ]
      },
      {
        type: 'hub', title: 'A three-member replica set', center: 'Primary: accepts all writes',
        items: [
          { title: 'Secondary 1', text: 'Copies the oplog' },
          { title: 'Secondary 2', text: 'Copies the oplog' },
          { title: 'Election', text: 'New primary on failure' },
          { title: 'Drivers', text: 'Find the primary automatically' }
        ]
      },
      {
        type: 'table', title: 'Choosing a shard key',
        head: ['Shard key', 'Verdict'],
        rows: [
          ['{ orderDate: 1 }', 'Poor: all inserts hit one shard'],
          ['{ _id: "hashed" }', 'Even writes, but queries scatter'],
          ['{ customerId: 1, orderDate: 1 }', 'Good: spread and targeted'],
          ['{ country: 1 }', 'Poor: too few values']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 12 */
  'mdb-mod-12': {
    title: 'Drivers in Your Language',
    subtitle: 'The same documents, wrapped in Python, Node.js and Java.',
    slides: [
      {
        type: 'table', title: 'One query, three languages',
        head: ['Language', 'Call'],
        rows: [
          ['mongosh', 'db.books.find({ category: "Tech" }, { title: 1 })'],
          ['Python', 'books.find({"category": "Tech"}, {"title": 1})'],
          ['Node.js', 'books.find({ category: "Tech" }, { projection: { title: 1 } })'],
          ['Java', 'books.find(eq("category", "Tech")).projection(include("title"))']
        ]
      },
      {
        type: 'chevrons', title: 'What the driver does',
        steps: [
          { title: 'Build', text: 'Your call becomes BSON' },
          { title: 'Select', text: 'Pick a suitable server' },
          { title: 'Borrow', text: 'Use a pooled connection' },
          { title: 'Convert', text: 'BSON to native objects' },
          { title: 'Return', text: 'Connection back to the pool' }
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 13 */
  'mdb-mod-13': {
    title: 'REST APIs on MongoDB',
    subtitle: 'Validate, execute, map errors and stay safe under retries.',
    slides: [
      {
        type: 'chevrons', title: 'Handling one request',
        steps: [
          { title: 'Receive', text: 'Untrusted JSON' },
          { title: 'Validate', text: 'Types, ranges, allowed fields' },
          { title: 'Build', text: 'Filter, update or pipeline' },
          { title: 'Execute', text: 'Shared client' },
          { title: 'Map', text: 'Status code and JSON' }
        ]
      },
      {
        type: 'table', title: 'Database signal to HTTP status',
        head: ['Signal', 'Status'],
        rows: [
          ['Invalid input', '400 Bad Request'],
          ['findOne returned null', '404 Not Found'],
          ['Duplicate key 11000', '409 Conflict'],
          ['Version mismatch', '409 Conflict'],
          ['Database unreachable', '503 Service Unavailable']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 14 */
  'mdb-mod-14': {
    title: 'Security and Operations',
    subtitle: 'Layers of defense, recoverable data and early warnings.',
    slides: [
      {
        type: 'stack', title: 'Defense in depth',
        layers: [
          { title: 'Network', text: 'No public 27017; IP access list or private endpoint' },
          { title: 'TLS', text: 'Encrypted connections' },
          { title: 'Authentication', text: 'Every client proves who it is' },
          { title: 'Authorization', text: 'Least-privilege roles and views' },
          { title: 'Backups', text: 'Tested restores against RPO and RTO' }
        ]
      },
      {
        type: 'table', title: 'Built-in roles',
        head: ['Role', 'Typical user'],
        rows: [
          ['read', 'Reporting tools'],
          ['readWrite', 'Application backends'],
          ['clusterMonitor', 'Monitoring agents'],
          ['userAdmin', 'Security administrators'],
          ['root', 'Emergencies only']
        ]
      }
    ]
  },

  /* ------------------------------------------------------------------ 15 */
  'mdb-mod-15': {
    title: 'Learning Platform Capstone',
    subtitle: 'From access patterns to a defended design.',
    slides: [
      {
        type: 'triad', title: 'Three collections',
        items: [
          { title: 'courses', text: 'Small, versioned outlines read constantly' },
          { title: 'enrollments', text: 'One per learner and course, bounded progress' },
          { title: 'attempts', text: 'One per quiz submission, unbounded' }
        ]
      },
      {
        type: 'steps', title: 'Answering interview questions',
        steps: [
          { title: 'Clarify', text: 'Ask about data size, reads and writes' },
          { title: 'Design', text: 'Collections from access patterns' },
          { title: 'Justify', text: 'Embed or reference, and why' },
          { title: 'Index', text: 'One index per frequent query, ESR order' },
          { title: 'Trade-offs', text: 'What changes at ten times the traffic' }
        ]
      }
    ]
  }
};
