export default {
  n: 11,
  title: 'Transactions, Replication and Sharding',
  description: 'Keeping data correct and available at scale: single-document atomicity, multi-document ACID transactions with sessions, commit, abort and withTransaction, transaction limits and retries, replica sets with primaries, secondaries, the oplog and elections, write concern, read concern and read preference, optimistic concurrency, change streams, idempotent requests, and sharding with well-chosen shard keys.',
  intro: "So far every write changed one document, and MongoDB guarantees that a single-document write is atomic. Good modeling (Module 09) means most business operations really are one document: an order with its items, a user with their settings. Some operations, however, must change several documents together. Moving money from account A to account B must debit A and credit B, and it must never happen that only one of them succeeds.\n\nFor these cases MongoDB offers multi-document ACID transactions: either every change commits, or none does. This module shows how to use them correctly and when you do not need them.\n\nIt then looks at running MongoDB in production. A replica set keeps several copies of your data on different servers, so the database survives a server failure. Write concern, read concern and read preference let you choose between speed and safety for each operation. Sharding splits a huge collection across many servers. You will run the transaction examples in the Practice Lab; replica sets and sharding need several servers, so those commands are shown for your own lab environment.",
  objectives: [
    'Decide when a multi-document transaction is needed and when one document is enough.',
    'Run transactions with sessions, commit, abort and withTransaction.',
    'Explain replica sets: primary, secondaries, the oplog and elections.',
    'Choose write concern, read concern and read preference for an operation.',
    'Prevent lost updates with optimistic concurrency and make requests idempotent.',
    'Explain sharding and evaluate a shard key.'
  ],
  terms: [
    ['ACID', 'Atomicity, Consistency, Isolation, Durability: the guarantees of a transaction.'],
    ['Session', 'A client context that groups operations, required for transactions.'],
    ['Transaction', 'A group of reads and writes that commit together or not at all.'],
    ['Replica set', 'A group of mongod servers that hold copies of the same data.'],
    ['Primary / secondary', 'The member that accepts writes / members that copy its changes.'],
    ['Oplog', 'The operations log the secondaries read to copy changes from the primary.'],
    ['Election', 'The vote that picks a new primary when the current one is unavailable.'],
    ['Write concern', 'How many members must confirm a write before it is reported as successful.'],
    ['Read concern', 'Which version of the data a read may see, such as majority-committed data.'],
    ['Read preference', 'Which members a read may be sent to: primary, secondary, nearest...'],
    ['Change stream', 'A real-time feed of changes to a collection, database or deployment.'],
    ['Shard key', 'The field or fields used to split a sharded collection across shards.']
  ],
  diagramTitle: 'A three-member replica set',
  ascii: '         application (driver knows all members)\n              │ writes            │ reads (read preference)\n              ▼                   ▼\n        ┌───────────┐      replication      ┌─────────────┐\n        │  PRIMARY  │ ───── oplog ────────▶ │ SECONDARY 1 │\n        │  mongod   │ ───── oplog ──┐       └─────────────┘\n        └───────────┘               │       ┌─────────────┐\n              ▲                     └─────▶ │ SECONDARY 2 │\n              │  heartbeats every 2 seconds └─────────────┘\n   if the primary stops answering, the secondaries hold an election\n   and one of them becomes the new primary (usually within seconds)',
  diagramExplain: 'All writes go to the primary, which records them in its oplog. Secondaries copy the oplog and apply the same changes. If the primary fails, the remaining members elect a new primary and drivers reconnect to it automatically.',
  sections: [
    {
      h: '1. One document is already atomic',
      t: "Every write to a single document is atomic, even if it changes many fields and arrays. Reserving stock with a condition (Module 05) or adding an item to an order and updating its total in the same update needs no transaction. That is why careful modeling is the first tool for correctness: if data that must change together lives in one document, you get atomicity for free and the best performance.\n\nUse a multi-document transaction when the change genuinely spans documents or collections: a transfer between two accounts, creating an order and reducing stock in another collection, or moving a document from one collection to another.",
      code: 'use bookstore\n// one atomic update: add an item and keep the total in step, no transaction needed\ndb.orders.updateOne(\n  { _id: 103, status: "pending" },\n  { $push: { items: { bookId: 5, qty: 1, price: 20 } }, $inc: { total: 20 } }\n)\ndb.orders.findOne({ _id: 103 }, { _id: 0, items: 1, total: 1 })',
      run: true
    },
    {
      h: '2. Running a transaction',
      t: "A transaction runs inside a session. Start a session, get the collections through session.getDatabase(), call startTransaction(), perform the writes and call commitTransaction(). Until the commit, other clients do not see the changes; after it, they see all of them at once.\n\nThe transfer below debits A only if the balance is sufficient and credits B. On a real server, transactions require a replica set or sharded cluster (a single-member replica set is enough for development). The Practice Lab simulates transactions on its single in-memory database.",
      code: 'use bank\ndb.accounts.insertMany([ { _id: "A", balance: 100 }, { _id: "B", balance: 50 } ])\nconst session = db.getMongo().startSession()\nconst accounts = session.getDatabase("bank").accounts\nsession.startTransaction()\naccounts.updateOne({ _id: "A", balance: { $gte: 30 } }, { $inc: { balance: -30 } })\naccounts.updateOne({ _id: "B" }, { $inc: { balance: 30 } })\nsession.commitTransaction()\nsession.endSession()\ndb.accounts.find()',
      run: true
    },
    {
      h: '3. Aborting, and withTransaction',
      t: "abortTransaction() throws away every change made in the transaction. In application code, check each write: if the debit did not match (insufficient funds), abort instead of crediting the other account.\n\nwithTransaction(fn) wraps the pattern for you: it starts the transaction, runs your function, commits, and aborts if the function throws. Drivers also retry the whole function on transient errors. In the example the transfer of 500 fails the balance check, the function throws, and both balances stay unchanged.",
      code: 'use bank\ndb.accounts.insertMany([ { _id: "A", balance: 70 }, { _id: "B", balance: 80 } ])\nconst s = db.getMongo().startSession()\ns.withTransaction(() => {\n  const acc = s.getDatabase("bank").accounts\n  const debit = acc.updateOne({ _id: "A", balance: { $gte: 500 } }, { $inc: { balance: -500 } })\n  if (debit.modifiedCount !== 1) throw new Error("Insufficient funds")\n  acc.updateOne({ _id: "B" }, { $inc: { balance: 500 } })\n})\ndb.accounts.find()',
      run: true,
      expectError: true
    },
    {
      h: '4. Transaction rules and limits',
      t: "Transactions are powerful but they hold resources until they finish, so keep them short. By default a transaction is aborted if it runs longer than 60 seconds. Changing very many documents in one transaction (more than about 1,000 is a common guideline) makes it slow and increases conflicts; process large batches in chunks instead.\n\nTwo transactions that modify the same document conflict, and one of them fails with a write conflict, labeled TransientTransactionError. The correct response is to retry the whole transaction. Commits can fail with UnknownTransactionCommitResult when the network drops; retry the commit. withTransaction in the drivers handles both retries for you.",
      b: [
        'Keep transactions short: do slow work (API calls, heavy computation) before starting them.',
        'Default time limit: 60 seconds (transactionLifetimeLimitSeconds).',
        'Prefer fewer than about 1,000 modified documents per transaction.',
        'Retry the whole transaction on TransientTransactionError.',
        'Retry the commit on UnknownTransactionCommitResult.',
        'Use withTransaction in drivers; it implements both retries.'
      ]
    },
    {
      h: '5. Replica sets: copies that survive failures',
      t: "A replica set is a group of mongod processes, normally three, on different machines. One is the primary and receives all writes; the others are secondaries that continuously copy the primary's oplog. If the primary crashes or becomes unreachable, the members hold an election and promote a secondary, usually within about 10 to 12 seconds with default settings. Drivers discover the new primary automatically; retryable writes make most failovers invisible to users.\n\nAn odd number of voting members avoids ties. Atlas clusters are replica sets by default. For local practice you can start three mongod processes and initiate the set.",
      code: '# three members on one machine (practice only)\nmongod --replSet rs0 --port 27017 --dbpath ./rs0-1 --bind_ip localhost\nmongod --replSet rs0 --port 27018 --dbpath ./rs0-2 --bind_ip localhost\nmongod --replSet rs0 --port 27019 --dbpath ./rs0-3 --bind_ip localhost\n\n# then, in mongosh connected to port 27017\nrs.initiate({ _id: "rs0", members: [\n  { _id: 0, host: "localhost:27017" },\n  { _id: 1, host: "localhost:27018" },\n  { _id: 2, host: "localhost:27019" }\n] })\nrs.status()',
      lang: 'bash'
    },
    {
      h: '6. Write concern: how safe is "saved"?',
      t: "Write concern says how many members must acknowledge a write before the driver reports success. w: 1 waits for the primary only: fast, but if the primary fails before a secondary copies the write, that write can be rolled back. w: \"majority\" waits until a majority of voting members have it, so it survives the loss of the primary. Since MongoDB 5.0 the default is majority.\n\nj: true additionally waits until the write is in the on-disk journal. wtimeout limits how long to wait. Choose majority for money, orders and anything users must not lose; w: 1 may be acceptable for high-volume, low-value data such as analytics events.",
      code: 'use bookstore\ndb.orders.insertOne(\n  { _id: 200, customerId: "c3", items: [ { bookId: 6, qty: 1, price: 30 } ], total: 30, status: "paid" },\n  { writeConcern: { w: "majority", j: true, wtimeout: 5000 } }\n)',
      run: true
    },
    {
      h: '7. Read concern: which data may a read see?',
      t: "Read concern controls the consistency of what you read. local (the default for most reads) returns the latest data on the member, which might later be rolled back after a failover. majority returns only data acknowledged by a majority, so it will never be rolled back. snapshot gives a transaction a consistent view as of one point in time. linearizable guarantees you see every write acknowledged before the read started, at a higher cost, for single-document reads on the primary.\n\nCombine majority writes with majority reads when correctness matters more than the last few milliseconds of freshness.",
      table: [
        ['Read concern', 'You see', 'Typical use'],
        ['local', 'Latest data on that member', 'Most everyday reads'],
        ['majority', 'Data that cannot be rolled back', 'Balances, order status'],
        ['snapshot', 'One consistent point in time', 'Reads inside transactions'],
        ['linearizable', 'All writes acknowledged before the read', 'Rare, strict single-document reads']
      ]
    },
    {
      h: '8. Read preference: where reads go',
      t: "By default all reads go to the primary, which always has the latest data. Read preference can send reads elsewhere: secondaryPreferred for reports that may be slightly behind, nearest for the lowest network latency in globally distributed clusters. Reads from secondaries may be stale, because replication takes time; never read your own just-written data from a secondary and expect to see it unless you use causal consistency.\n\nSet it in the connection string or per operation. Do not use secondaries simply to \"scale reads\" without accepting stale data; adding indexes or sharding are often better answers.",
      code: '# connection string options\nmongodb+srv://cluster0.example.mongodb.net/bookstore?readPreference=secondaryPreferred&w=majority\n\n# per query in mongosh\ndb.orders.find({ status: "paid" }).readPref("secondaryPreferred")',
      lang: 'bash',
      table: [
        ['Read preference', 'Reads from', 'Fresh?'],
        ['primary (default)', 'Primary only', 'Always latest'],
        ['primaryPreferred', 'Primary, or a secondary if no primary', 'Usually latest'],
        ['secondary', 'Secondaries only', 'May be stale'],
        ['secondaryPreferred', 'Secondaries, or the primary if none', 'May be stale'],
        ['nearest', 'Lowest-latency member', 'May be stale']
      ]
    },
    {
      h: '9. Optimistic concurrency with a version field',
      t: "Two admins open the same product form, both change it and both press Save. Without protection, the second save silently overwrites the first (a lost update). Optimistic concurrency fixes this without locks: every document has a version number, every update includes the version it read in the filter and increments it. If someone else saved first, the version no longer matches, matchedCount is 0, and the application tells the user to reload.\n\nThis pattern is cheap and suits edit forms, where conflicts are rare but must never be silent.",
      code: 'use m11\ndb.products.insertOne({ _id: 1, name: "Pen", price: 20, version: 1 })\n// admin 1 and admin 2 both read version 1\ndb.products.updateOne({ _id: 1, version: 1 }, { $set: { price: 22 }, $inc: { version: 1 } })\ndb.products.updateOne({ _id: 1, version: 1 }, { $set: { price: 25 }, $inc: { version: 1 } })\ndb.products.findOne({ _id: 1 })',
      run: true
    },
    {
      h: '10. Change streams: react to changes in real time',
      t: "A change stream delivers inserts, updates, deletes and other changes as they happen, in order. Applications use it to update caches, send notifications, sync data to a search engine or trigger workflows. Each event has a resume token; store the last one you processed, and after a restart resume from it without missing events (as long as the oplog still contains them).\n\nChange streams need a replica set or sharded cluster, so run this example on your own replica set or Atlas cluster. You can filter events with an aggregation pipeline.",
      code: '// Node.js: notify when an order becomes paid\nconst stream = db.collection("orders").watch(\n  [ { $match: { operationType: "update", "updateDescription.updatedFields.status": "paid" } } ],\n  { fullDocument: "updateLookup" }\n);\nfor await (const change of stream) {\n  await sendReceipt(change.fullDocument);\n  await saveResumeToken(change._id); // resume from here after a restart\n}',
      lang: 'javascript'
    },
    {
      h: '11. Sharding: splitting data across servers',
      t: "When one replica set can no longer hold the data or handle the write load, sharding spreads a collection across several replica sets called shards. Applications connect to mongos routers, which send each query to the right shards using the shard key and the cluster metadata kept on config servers.\n\nThe shard key is the most important decision. A good key has high cardinality (many distinct values), spreads writes evenly, and appears in most queries so they go to one shard instead of all of them. A monotonically increasing key such as a timestamp or ObjectId sends every new insert to the same shard; a hashed key spreads them. Compound keys such as { customerId: 1, orderDate: 1 } often give the best of both. Since 5.0 you can change a shard key online with reshardCollection, and MongoDB 8.0 adds commands to move or unshard individual collections.",
      code: '// on a sharded cluster, connected through mongos\nsh.enableSharding("bookstore")\ndb.orders.createIndex({ customerId: 1, orderDate: 1 })\nsh.shardCollection("bookstore.orders", { customerId: 1, orderDate: 1 })\n\n// or spread inserts evenly with a hashed key\nsh.shardCollection("bookstore.events", { deviceId: "hashed" })\nsh.status()',
      lang: 'javascript',
      table: [
        ['Shard key', 'Writes', 'Queries by customer', 'Verdict'],
        ['{ orderDate: 1 }', 'All new orders hit one shard', 'Scatter to all shards', 'Poor'],
        ['{ _id: "hashed" }', 'Evenly spread', 'Scatter to all shards', 'OK for writes only'],
        ['{ customerId: 1, orderDate: 1 }', 'Spread across customers', 'One shard', 'Good'],
        ['{ country: 1 }', 'Few values, hot shards', 'One shard', 'Poor (low cardinality)']
      ]
    },
    {
      h: '12. Idempotent requests',
      t: "Networks fail in the middle of requests. A mobile app sends \"place order\", the connection drops, and the app retries. Without care, the customer is charged twice. Make such requests idempotent: the client sends a unique requestId, and the server stores it with a unique index. A retry with the same id fails with a duplicate key error, which the server treats as \"already done\" and returns the original result.\n\nThis works together with retryable writes (which cover a single write retried by the driver) and transactions (which group several writes).",
      code: 'use m11\ndb.payments.createIndex({ requestId: 1 }, { unique: true })\ndb.payments.insertOne({ requestId: "req-7f3a", orderId: 104, amount: 100 })\n// the app retries the same request after a timeout\ndb.payments.insertOne({ requestId: "req-7f3a", orderId: 104, amount: 100 })\ndb.payments.countDocuments({ orderId: 104 })',
      run: true,
      expectError: true
    }
  ],
  lab: {
    title: 'Lab: Place an order atomically',
    steps: [
      ['Inside one transaction, reserve stock for two books and insert the order. If any book lacks stock, abort.', 'use bookstore\nconst session = db.getMongo().startSession()\nconst sdb = session.getDatabase("bookstore")\nconst items = [ { bookId: 4, qty: 2, price: 35 }, { bookId: 6, qty: 1, price: 30 } ]\nsession.startTransaction()\nlet ok = true\nfor (const it of items) {\n  const r = sdb.books.updateOne({ _id: it.bookId, stock: { $gte: it.qty } }, { $inc: { stock: -it.qty } })\n  if (r.modifiedCount !== 1) ok = false\n}\nif (ok) {\n  sdb.orders.insertOne({ _id: 300, customerId: "c1", items, total: 100, status: "paid" })\n  session.commitTransaction()\n} else {\n  session.abortTransaction()\n}\nprint("committed:", ok)\ndb.books.find({ _id: { $in: [4, 6] } }, { _id: 0, title: 1, stock: 1 })', 'Both books had enough stock, so the stock changes and the order commit together.', true],
      ['Now ask for more copies than exist and confirm that nothing changes.', 'use bookstore\nconst session = db.getMongo().startSession()\nconst sdb = session.getDatabase("bookstore")\nconst items = [ { bookId: 4, qty: 2, price: 35 }, { bookId: 5, qty: 10, price: 20 } ]\nsession.startTransaction()\nlet ok = true\nfor (const it of items) {\n  const r = sdb.books.updateOne({ _id: it.bookId, stock: { $gte: it.qty } }, { $inc: { stock: -it.qty } })\n  if (r.modifiedCount !== 1) ok = false\n}\nif (ok) session.commitTransaction()\nelse session.abortTransaction()\nprint("committed:", ok)\ndb.books.find({ _id: { $in: [4, 5] } }, { _id: 0, title: 1, stock: 1 })', 'The first book was reserved inside the transaction, but the abort undid it: Data Patterns still has 5.', true],
      ['Protect the edit form with a version field.', 'use m11\ndb.profiles.insertOne({ _id: "u1", bio: "Hello", version: 3 })\ndb.profiles.updateOne({ _id: "u1", version: 3 }, { $set: { bio: "Learning MongoDB" }, $inc: { version: 1 } })\ndb.profiles.updateOne({ _id: "u1", version: 3 }, { $set: { bio: "Stale edit" }, $inc: { version: 1 } })', 'The second update matches nothing because it carries an old version.', true],
      ['On your own replica set, check its status and which member is primary.', 'rs.status().members.map((m) => ({ name: m.name, state: m.stateStr }))\ndb.hello().primary', 'Run this on a real replica set. Try stopping the primary and watch a secondary take over.', false]
    ]
  },
  examples: [
    {
      title: 'Move a document between collections atomically',
      code: 'use bookstore\nconst s = db.getMongo().startSession()\nconst sdb = s.getDatabase("bookstore")\ns.startTransaction()\nconst doc = sdb.orders.findOne({ _id: 105 })\nsdb.orders_archive.insertOne(doc)\nsdb.orders.deleteOne({ _id: 105 })\ns.commitTransaction()\nprint(db.orders.countDocuments({ _id: 105 }), db.orders_archive.countDocuments({ _id: 105 }))',
      run: true,
      explanation: 'Without a transaction, a crash between the insert and the delete could leave the order in both collections or in neither.'
    },
    {
      title: 'Abort undoes every write in the transaction',
      code: 'use m11\ndb.t.insertOne({ _id: 1, v: 1 })\nconst s = db.getMongo().startSession()\ns.startTransaction()\ns.getDatabase("m11").t.updateOne({ _id: 1 }, { $set: { v: 99 } })\ns.getDatabase("m11").t.insertOne({ _id: 2, v: 2 })\ns.abortTransaction()\ndb.t.find()',
      run: true,
      explanation: 'Both the update and the insert disappear after abortTransaction().'
    },
    {
      title: 'A write with an explicit write concern',
      code: 'use m11\ndb.events.insertOne({ type: "page_view", page: "/home" }, { writeConcern: { w: 1 } })',
      run: true,
      explanation: 'For low-value, high-volume events, w: 1 trades a little durability for speed. Use the majority default for important data.'
    },
    {
      title: 'Detect a lost-update conflict in code',
      code: 'use m11\ndb.docs.insertOne({ _id: "d1", text: "v1", version: 1 })\nfunction save(id, text, readVersion) {\n  const r = db.docs.updateOne({ _id: id, version: readVersion }, { $set: { text }, $inc: { version: 1 } })\n  return r.matchedCount === 1 ? "saved" : "conflict: reload and try again"\n}\nprint(save("d1", "edit by Asha", 1))\nprint(save("d1", "edit by Dev", 1))',
      run: true,
      explanation: 'The second save carries an outdated version, so it is reported as a conflict instead of silently overwriting Asha\'s edit.'
    }
  ],
  best: [
    'Model data so most operations touch one document; use transactions for the rest.',
    'Keep transactions short and retry them on transient errors (withTransaction does this).',
    'Use w: "majority" for important writes and majority reads when rollbacks are unacceptable.',
    'Read from secondaries only when slightly stale data is acceptable.',
    'Use a version field to prevent lost updates in edit forms.',
    'Choose shard keys with high cardinality that appear in most queries.'
  ],
  mistakes: [
    'Wrapping every write in a transaction "to be safe" and paying for it in performance.',
    'Calling external services inside an open transaction.',
    'Reading just-written data from a secondary and assuming it is there.',
    'Sharding on a timestamp or ObjectId and sending every insert to one shard.',
    'Retrying payment requests without an idempotency key.'
  ],
  exercise: 'Design the "enroll in a paid course" operation for a learning platform: it must record the payment, create the enrollment and increase the course\'s enrolledCount. Decide which steps need a transaction, add an idempotency key, choose a write concern, and write the mongosh code using withTransaction.',
  mini: 'In the Practice Lab, create two wallets, transfer 40 from one to the other inside a transaction, then try to transfer more than the balance and show that both wallets keep their values.',
  takeaways: [
    'Single-document writes are atomic; good modeling avoids most transactions.',
    'Transactions group writes across documents: commit all or abort all.',
    'Replica sets keep copies of data and elect a new primary on failure.',
    'Write concern, read concern and read preference trade speed for safety per operation.',
    'Version fields and idempotency keys protect against lost and duplicate updates.',
    'Sharding scales out; the shard key decides how well it works.'
  ],
  quickRef: [
    'const s = db.getMongo().startSession(); s.startTransaction(); ... s.commitTransaction()',
    's.abortTransaction() · s.withTransaction(() => { ... })',
    '{ writeConcern: { w: "majority", j: true } } · readConcern: "majority"',
    'readPreference=primary | secondaryPreferred | nearest',
    'sh.shardCollection("db.coll", { customerId: 1, orderDate: 1 }) · rs.status()'
  ],
  refs: [
    ['Transactions', 'https://www.mongodb.com/docs/manual/core/transactions/'],
    ['Replication', 'https://www.mongodb.com/docs/manual/replication/'],
    ['Write concern', 'https://www.mongodb.com/docs/manual/reference/write-concern/'],
    ['Read preference', 'https://www.mongodb.com/docs/manual/core/read-preference/'],
    ['Choose a shard key', 'https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/']
  ],
  quiz: [
    ['Which operation needs a multi-document transaction?', ['Pushing an item into an order and updating its total', 'Debiting one account document and crediting another', 'Incrementing a counter', 'Inserting one user'], 1, 'Two separate documents must change together.'],
    ['What happens to the writes in a transaction after abortTransaction()?', ['They are kept', 'They are all discarded', 'Only the first is kept', 'They move to the oplog'], 1, 'Abort undoes every change in the transaction.'],
    ['What does w: "majority" guarantee?', ['The write is on every member', 'A majority of voting members acknowledged it, so it survives a primary failure', 'The write is faster', 'The write is encrypted'], 1, 'Majority-acknowledged writes are not rolled back after a failover.'],
    ['Why can reads from a secondary be stale?', ['Secondaries store less data', 'Replication from the primary takes time', 'Secondaries are read-only copies from yesterday', 'They use a different schema'], 1, 'There is always some replication lag.'],
    ['Why is a timestamp a poor shard key on its own?', ['It cannot be indexed', 'Every new insert goes to the same shard', 'It has too few values', 'It is not allowed'], 1, 'Monotonically increasing keys create a hot shard.']
  ],

  skills: ['Use multi-document transactions', 'Explain replica sets and failover', 'Choose concerns and read preferences', 'Evaluate shard keys'],
  prereq: ['Module 05: atomic updates', 'Module 09: data modeling'],
  analogy: 'A transaction is like a bank transfer slip that the cashier processes completely or tears up: money never leaves one account without arriving in the other. A replica set is like keeping certified copies of important papers in three different offices. If one office floods, another takes over, and nothing is lost.',
  why: 'Production systems must stay correct and available. Interviews for backend roles regularly ask when you need a transaction in MongoDB, what write concern majority means, how failover works and how you would pick a shard key.',
  workflow: {
    title: 'Life of a transaction',
    nodes: [
      ['session', 'Start session', 'Create a client session', 'startSession()', 'Session', 'Transactions always run inside a session.'],
      ['begin', 'Begin', 'Start the transaction', 'startTransaction()', 'Snapshot view', 'Reads see one consistent point in time.'],
      ['work', 'Do the writes', 'Debit, credit, insert...', 'updateOne × 2', 'Pending changes', 'Changes are invisible to others until commit.'],
      ['check', 'Check results', 'Did every write succeed as expected?', 'modifiedCount === 1', 'Decision', 'Abort if any business rule fails.'],
      ['commit', 'Commit or abort', 'Make all changes visible, or none', 'commitTransaction()', 'Durable result', 'With w: majority the commit survives failover.'],
      ['retry', 'Retry on transient errors', 'Repeat the whole transaction', 'TransientTransactionError', 'Eventually consistent outcome', 'withTransaction retries automatically.']
    ],
    explanation: 'A transaction groups writes so they become visible together. Check each step, abort on any failure, commit otherwise, and retry the whole transaction when the server reports a transient error.'
  },
  caseStudy: {
    title: 'Transfers that occasionally lost money',
    problem: 'A wallet app found that a few transfers per day debited the sender without crediting the receiver.',
    data: 'The code ran two separate updateOne calls. When the API server restarted between them during a deploy, the second update never ran.',
    steps: ['The team wrapped both updates in withTransaction with write concern majority.', 'They added the balance check to the debit filter and aborted when modifiedCount was 0.', 'They added a transferId with a unique index so client retries could not run a transfer twice.', 'They wrote a reconciliation aggregation comparing debits and credits per day to detect any future mismatch.'],
    result: 'Partial transfers stopped completely, and the daily reconciliation has reported zero differences since.',
    limitations: 'Transfer latency rose by a few milliseconds because of majority writes, which the team accepted for correctness.'
  },
  exercises: [
    { title: 'Transaction or not?', objective: 'Decide when a transaction is needed.', problem: 'An update adds a line item to an order document and increases the order total in the same updateOne. Is a multi-document transaction needed?', options: ['Yes, always', 'No, a single-document update is already atomic', 'Only on Atlas', 'Only with sharding'], answer: 1, hints: ['How many documents change?'], solution: ['No.'], explanation: 'One document, one atomic update.' },
    { title: 'Balances after abort', objective: 'Trace an aborted transfer.', problem: 'A has 70 and B has 80. A transfer of 500 fails the balance check and the transaction aborts. What is A\'s balance afterwards?', answer: 70, hints: ['Abort undoes everything.'], solution: ['70'], explanation: 'Nothing changes when a transaction aborts.' },
    { title: 'Voting members', objective: 'Recall replica set sizing.', problem: 'How many members does a typical production replica set have?', answer: 3, hints: ['An odd number, the smallest that tolerates one failure.'], solution: ['3'], explanation: 'Three voting members keep a majority when one fails.' },
    { title: 'Name the default', type: 'Short answer', objective: 'Recall the default write concern.', problem: 'Since MongoDB 5.0, what is the default write concern for most deployments?', accept: ['majority', 'w: majority', 'w:"majority"', 'w: "majority"'], keywords: ['majority'], hints: ['More than half of the voting members.'], solution: ['w: "majority"'], explanation: 'Majority-acknowledged writes survive a primary failure.' }
  ],
  checks: [
    ['What do secondaries read to copy changes?', ['The journal of their own disk', 'The primary\'s oplog', 'The config servers', 'The application logs'], 1, 'The oplog records every write on the primary.'],
    ['Which read preference may return stale data?', ['primary', 'secondaryPreferred', 'linearizable', 'majority'], 1, 'Any read from a secondary can lag behind the primary.'],
    ['How does a version field prevent lost updates?', ['It locks the document', 'Updates include the version they read in the filter, so stale updates match nothing', 'It deletes old versions', 'It forces transactions'], 1, 'A mismatch means someone else saved first.']
  ],
  cheat: ['1 document = atomic · many documents = transaction', 'startSession · startTransaction · commit / abort · withTransaction', 'Replica set: primary + secondaries + oplog + elections', 'w: majority · readConcern majority · readPreference', 'version field · requestId unique · shard key: cardinality + spread + in queries'],
  next: 'Module 12 connects MongoDB to real applications: the official drivers for Python (PyMongo), Node.js and Java, connection lifecycle and pooling, CRUD from code, typed filters, error handling and BSON conversion.'
};
