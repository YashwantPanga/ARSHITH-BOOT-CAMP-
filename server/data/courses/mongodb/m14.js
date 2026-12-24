export default {
  n: 14,
  title: 'Security, Operations, Search and Atlas',
  description: 'Running MongoDB safely in production: enabling authentication, users and built-in roles, least privilege with custom roles and views, network exposure and IP access lists, TLS, encryption at rest and client-side field level encryption, auditing and secrets, backups and tested restores, monitoring, the profiler and slow queries, Atlas Search, Atlas Vector Search, and an operations checklist.',
  intro: "A database that works on your laptop is only half the job. In production it must keep strangers out, give each application and person only the access they need, survive mistakes and hardware failures with backups you have actually tested, and tell you when something is going wrong before users notice. Many real data breaches did not involve clever hacking at all: they were MongoDB servers left open to the internet without a password.\n\nThis module covers that operational side. You will enable access control, create users with built-in and custom roles, hide sensitive fields with views, encrypt connections, plan backups and restores, monitor the right metrics and find slow queries. You will also meet MongoDB Atlas features that companies use daily: Atlas Search for real search boxes and Vector Search for AI features such as semantic search and retrieval-augmented generation.\n\nThe user, role and view commands run in the Practice Lab, so you can practice the syntax safely. Server configuration, backup tools and Atlas features need a real deployment; they are shown with clear steps for your own server or a free Atlas cluster.",
  objectives: [
    'Enable access control and create administrative and application users.',
    'Apply least privilege with built-in roles, custom roles and read-only views.',
    'Protect network access and encrypt data in transit and at rest.',
    'Plan backups, run restores and define recovery objectives.',
    'Monitor key metrics, use the profiler and find slow queries.',
    'Explain what Atlas Search and Atlas Vector Search are used for.'
  ],
  terms: [
    ['Authentication', 'Proving who you are, for example with a user name and password (SCRAM).'],
    ['Authorization', 'Deciding what an authenticated user may do, through roles.'],
    ['RBAC', 'Role-based access control: permissions are grouped into roles assigned to users.'],
    ['Built-in role', 'A predefined role such as read, readWrite, dbAdmin or clusterMonitor.'],
    ['Least privilege', 'Giving every user and application only the permissions it needs.'],
    ['TLS', 'Transport Layer Security: encryption of data traveling over the network.'],
    ['Encryption at rest', 'Encrypting data files on disk.'],
    ['CSFLE / Queryable Encryption', 'Encrypting chosen fields in the application so the server never sees them in plain text.'],
    ['RPO / RTO', 'Recovery point objective (how much data you may lose) / recovery time objective (how long recovery may take).'],
    ['Profiler', 'A feature that records slow operations in the system.profile collection.'],
    ['Atlas Search', 'Full-text search built into Atlas, based on Apache Lucene, used through the $search stage.'],
    ['Vector Search', 'Similarity search over embeddings, used through $vectorSearch for semantic search and AI.']
  ],
  diagramTitle: 'Layers of defense',
  ascii: '  Internet\n     │   1. NETWORK     firewall / IP access list / private endpoint (no public 27017)\n     ▼\n  TLS connection     2. ENCRYPTION IN TRANSIT\n     │\n  ┌──────────── MongoDB ─────────────┐\n  │ 3. AUTHENTICATION  who are you?  │   SCRAM-SHA-256, x.509, OIDC\n  │ 4. AUTHORIZATION   what may you  │   roles: readWrite on bookstore\n  │                    do?           │\n  │ 5. AUDITING        what did you  │   audit log\n  │                    do?           │\n  │ 6. ENCRYPTION AT REST  data files│\n  └──────────────────────────────────┘\n  7. BACKUPS: tested restores, off-site copies',
  diagramExplain: 'Security is layered: if one layer fails, the next still protects the data. A database should never be reachable from the whole internet, every connection should be encrypted and authenticated, and every user should have only the roles it needs.',
  sections: [
    {
      h: '1. Turn on access control first',
      t: "A self-managed mongod started without configuration does not require a password. That is convenient on a laptop and dangerous anywhere else. Production servers must run with access control enabled, so every client must authenticate and can only do what its roles allow. Atlas enables this for you.\n\nThe usual sequence on a new server: start it, connect from the same machine, create the first administrator, then enable authorization in the configuration file and restart. From then on every connection needs credentials.",
      code: '# /etc/mongod.conf\nnet:\n  port: 27017\n  bindIp: 127.0.0.1,10.0.1.15     # listen only on localhost and the private network\nsecurity:\n  authorization: enabled          # require authentication and enforce roles\n\n# restart, then connect as the administrator\nmongosh "mongodb://10.0.1.15:27017" --username siteAdmin --authenticationDatabase admin',
      lang: 'yaml'
    },
    {
      h: '2. Creating users',
      t: "db.createUser creates a user in the current database (the authentication database) with a list of roles. In real mongosh, use passwordPrompt() instead of typing the password into the command, so it never lands in your shell history or a screen recording. Create the first administrator in the admin database with userAdminAnyDatabase, and do daily work with less powerful users.\n\nIn the Practice Lab, passwordPrompt() returns a placeholder, and the commands only record users so you can practice the syntax.",
      code: 'use admin\ndb.createUser({ user: "siteAdmin", pwd: passwordPrompt(), roles: [ { role: "userAdminAnyDatabase", db: "admin" } ] })\nuse bookstore\ndb.createUser({ user: "shopApp", pwd: passwordPrompt(), roles: [ { role: "readWrite", db: "bookstore" } ] })\ndb.createUser({ user: "shopApp", pwd: passwordPrompt(), roles: [] })\ndb.getUsers().users.map((u) => ({ user: u.user, roles: u.roles }))',
      run: true,
      expectError: true
    },
    {
      h: '3. Built-in roles and least privilege',
      t: "MongoDB ships with roles for common jobs. An application usually needs readWrite on its own database and nothing else. A reporting tool needs read. An operations engineer who watches metrics needs clusterMonitor, not root. root can do everything and should be reserved for emergencies.\n\nUse a separate user for each application and environment (shop-api-prod, shop-api-staging, reports-prod). If one credential leaks, you revoke only that user, and the audit log shows exactly which application did what.",
      table: [
        ['Role', 'Allows', 'Typical user'],
        ['read', 'Read all collections in a database', 'Reporting tools'],
        ['readWrite', 'Read and write data in a database', 'Application backends'],
        ['dbAdmin', 'Indexes, statistics, validation (not data access control)', 'Database developers'],
        ['userAdmin', 'Create and manage users and roles in a database', 'Security administrators'],
        ['clusterMonitor', 'Read monitoring information', 'Monitoring agents, on-call engineers'],
        ['backup / restore', 'Run backup and restore tools', 'Backup jobs'],
        ['root', 'Everything', 'Emergencies only']
      ]
    },
    {
      h: '4. Custom roles for precise permissions',
      t: "When built-in roles are too broad, create a custom role listing exact privileges: a resource (database and collection) and the actions allowed on it, such as find, insert or update. Then grant that role to users. For example, a support tool may read orders and update only their status field through an application, but never delete anything.\n\nRoles can also inherit other roles, so you can build a small hierarchy that matches your teams.",
      code: 'use bookstore\ndb.createRole({\n  role: "orderSupport",\n  privileges: [\n    { resource: { db: "bookstore", collection: "orders" }, actions: ["find", "update"] },\n    { resource: { db: "bookstore", collection: "customers" }, actions: ["find"] }\n  ],\n  roles: []\n})\ndb.createUser({ user: "supportDesk", pwd: passwordPrompt(), roles: ["orderSupport"] })\ndb.getRoles().map((r) => r.role)\ndb.getUser("supportDesk").roles',
      run: true
    },
    {
      h: '5. Views that hide sensitive fields',
      t: "A view is a read-only, virtual collection defined by an aggregation pipeline on another collection. It stores no data; each query runs the pipeline. Views are an excellent security tool: create a view that leaves out emails and phone numbers, grant an analyst a role that can only find on the view, and they can count customers per city without ever seeing personal data.\n\nWrites to a view fail, because there is nothing to write to.",
      code: 'use bookstore\ndb.createView("customer_cities", "customers", [ { $project: { _id: 0, name: 1, city: 1 } } ])\ndb.customer_cities.find()\ndb.customer_cities.aggregate([ { $group: { _id: "$city", customers: { $sum: 1 } } }, { $sort: { customers: -1, _id: 1 } } ])\ndb.customer_cities.insertOne({ name: "Test" })',
      run: true,
      expectError: true
    },
    {
      h: '6. Network exposure',
      t: "Never expose port 27017 to the whole internet. Bind mongod only to the interfaces it needs (bindIp), allow traffic only from your application servers with a firewall or security group, and prefer private networking between the application and the database. In Atlas, every cluster has an IP access list: add only your servers' addresses, never 0.0.0.0/0 for production, and use private endpoints or VPC peering for production workloads.\n\nScanning tools constantly search the internet for open databases. An open MongoDB without authentication is usually found and wiped or held for ransom within hours.",
      b: [
        'bindIp: listen on localhost and private addresses only.',
        'Firewall or security group: allow 27017 only from application servers.',
        'Atlas IP access list: specific addresses only; avoid 0.0.0.0/0.',
        'Use private endpoints or VPC peering for production in the cloud.',
        'Connect administrators through a VPN or bastion host, not directly.'
      ]
    },
    {
      h: '7. Encryption in transit and at rest',
      t: "TLS encrypts the connection between the driver and the server, so passwords and data cannot be read on the network. Atlas requires TLS; on your own servers configure net.tls with a certificate and connect with tls=true. Encryption at rest protects data files and backups if a disk is stolen; Atlas encrypts storage by default, and MongoDB Enterprise offers an encrypted storage engine.\n\nFor the most sensitive fields (national id numbers, medical data), Client-Side Field Level Encryption and Queryable Encryption encrypt values inside the application before they are sent. The server stores only ciphertext, so even a database administrator cannot read them, and Queryable Encryption still lets you run equality and range queries on them.",
      code: '# server: /etc/mongod.conf\nnet:\n  tls:\n    mode: requireTLS\n    certificateKeyFile: /etc/ssl/mongodb.pem\n\n# client connection string\nmongodb://shopApp@db1.internal:27017/bookstore?tls=true&authSource=bookstore',
      lang: 'yaml'
    },
    {
      h: '8. Secrets, auditing and patching',
      t: "Credentials belong in a secret manager (AWS Secrets Manager, HashiCorp Vault, Azure Key Vault) or at least in environment variables injected at deploy time, never in Git. Rotate passwords on a schedule and immediately when someone leaves the team. Auditing (Atlas and Enterprise) records authentication attempts, user changes and, if configured, data access, so you can investigate incidents.\n\nKeep MongoDB, drivers and the operating system patched. Atlas applies patches for you; on your own servers, follow the security advisories and upgrade minor versions regularly.",
      b: [
        'Store secrets in a secret manager; inject them at runtime.',
        'One user per application and environment; rotate passwords regularly.',
        'Enable auditing for authentication and user management events.',
        'Patch MongoDB, drivers and the OS on a schedule.',
        'Review users and roles every quarter and remove what is unused.'
      ]
    },
    {
      h: '9. Backups and tested restores',
      t: "A backup you have never restored is only a hope. Decide two numbers with the business: RPO, how much data you can afford to lose (for example 5 minutes), and RTO, how long the service may be down while you restore (for example 1 hour). They decide the method.\n\nmongodump and mongorestore export and import logical BSON copies; they suit small databases and moving data between environments. For large production databases use filesystem snapshots or Atlas Cloud Backup, which takes snapshots and supports continuous, point-in-time restore. Whatever you use, restore into a separate environment regularly, check the data, and time how long it takes.",
      code: '# logical backup of one database (compressed archive)\nmongodump --uri "$MONGODB_URI" --db bookstore --gzip --archive=bookstore-2026-03-10.gz\n\n# restore into a staging cluster, renaming the database\nmongorestore --uri "$STAGING_URI" --gzip --archive=bookstore-2026-03-10.gz \\\n  --nsFrom "bookstore.*" --nsTo "bookstore_restore.*"\n\n# export one collection as Extended JSON\nmongoexport --uri "$MONGODB_URI" --collection orders --out orders.json',
      lang: 'bash'
    },
    {
      h: '10. Monitoring and slow queries',
      t: "Watch a few key signals: operation counts and latency, number of connections, replication lag on secondaries, WiredTiger cache usage (the working set should fit in memory), disk space and slow queries. Atlas shows these in its metrics pages and alerts on them; self-managed deployments use mongostat, mongotop and tools such as Prometheus exporters.\n\nThe profiler records operations slower than a threshold in the system.profile collection. Find the slowest query shapes, run explain on them (Module 06) and fix them with indexes or better queries. Atlas Performance Advisor suggests indexes automatically from slow query logs.",
      code: '// log operations slower than 100 ms (level 1); level 0 turns profiling off\ndb.setProfilingLevel(1, { slowms: 100 })\n\n// the five slowest recent operations\ndb.system.profile.find({}, { op: 1, ns: 1, millis: 1, planSummary: 1 }).sort({ millis: -1 }).limit(5)\n\n// live view of current operations running longer than 5 seconds\ndb.currentOp({ secs_running: { $gt: 5 } })',
      lang: 'mongodb'
    },
    {
      h: '11. Atlas Search',
      t: "A real search box needs relevance ranking, typo tolerance, autocomplete, synonyms and highlighting. Regular expressions and basic text indexes cannot do this well. Atlas Search builds a Lucene index next to your collection and keeps it in sync automatically. You query it with the $search stage at the start of an aggregation pipeline.\n\nCreate a search index in the Atlas UI or with createSearchIndex, then search. The example finds books matching \"pyton basics\" even with the typo, ranked by relevance.",
      code: 'db.books.createSearchIndex("default", { mappings: { dynamic: true } })\n\ndb.books.aggregate([\n  { $search: { index: "default", text: { query: "pyton basics", path: ["title", "tags"], fuzzy: { maxEdits: 1 } } } },\n  { $limit: 5 },\n  { $project: { _id: 0, title: 1, score: { $meta: "searchScore" } } }\n])',
      lang: 'mongodb'
    },
    {
      h: '12. Atlas Vector Search for AI features',
      t: "Embedding models turn text, images or audio into vectors: lists of numbers where similar meanings are close together. Atlas Vector Search stores those vectors in your documents and finds the nearest ones with the $vectorSearch stage. This powers semantic search (\"books about traveling by train\" finds relevant books without those exact words), recommendations and retrieval-augmented generation (RAG), where a chatbot answers from your own documents.\n\nBecause the vectors live next to the regular data, you can filter by category or price in the same query and keep everything in one database.",
      code: '// each book stores an embedding created by an embedding model\n// { title: "River Maps", plot_embedding: [0.012, -0.044, ...] }\n\ndb.books.aggregate([\n  { $vectorSearch: {\n    index: "book_vectors",\n    path: "plot_embedding",\n    queryVector: embed("books about walking in nature"),\n    numCandidates: 100,\n    limit: 3,\n    filter: { category: "Travel" }\n  } },\n  { $project: { _id: 0, title: 1, score: { $meta: "vectorSearchScore" } } }\n])',
      lang: 'mongodb'
    },
    {
      h: '13. Production operations checklist',
      t: "Before a MongoDB deployment serves real users, walk through this list. Most production incidents trace back to one of these items being skipped.",
      b: [
        'Replica set with at least three members (Module 11); w: "majority" for important writes.',
        'Access control on, one least-privilege user per application, TLS everywhere.',
        'No public 27017; IP access list or private networking only.',
        'Indexes for every frequent query, checked with explain; no unused indexes.',
        'Schema validation on important collections (Module 10).',
        'Automated backups with regular, timed test restores; documented RPO and RTO.',
        'Alerts for replication lag, disk space, connections, slow queries and cache pressure.',
        'Upgrade plan for MongoDB and driver versions.'
      ]
    }
  ],
  lab: {
    title: 'Lab: Lock down the bookstore',
    steps: [
      ['Create an application user that can only read and write the bookstore database.', 'use bookstore\ndb.createUser({ user: "shopApi", pwd: passwordPrompt(), roles: [ { role: "readWrite", db: "bookstore" } ] })\ndb.getUser("shopApi").roles', 'This is the only user the backend needs. It cannot manage users or touch other databases.', true],
      ['Create a privacy-safe view and an analyst role that can only read it.', 'use bookstore\ndb.createView("order_stats", "orders", [ { $project: { _id: 0, status: 1, total: 1, orderDate: 1 } } ])\ndb.createRole({ role: "statsReader", privileges: [ { resource: { db: "bookstore", collection: "order_stats" }, actions: ["find"] } ], roles: [] })\ndb.createUser({ user: "analyst", pwd: passwordPrompt(), roles: ["statsReader"] })\ndb.order_stats.aggregate([ { $group: { _id: "$status", revenue: { $sum: "$total" } } }, { $sort: { revenue: -1 } } ])', 'The analyst can report revenue per status but never sees customer names or ids.', true],
      ['On your own server, enable authorization and restart.', 'sudo nano /etc/mongod.conf     # add: security:\\n  authorization: enabled\nsudo systemctl restart mongod\nmongosh --username shopApi --authenticationDatabase bookstore', 'After the restart, connections without credentials can no longer read data.'],
      ['Take a backup and restore it into a separate database to prove it works.', 'mongodump --db bookstore --gzip --archive=bk.gz\nmongorestore --gzip --archive=bk.gz --nsFrom "bookstore.*" --nsTo "bookstore_check.*"\nmongosh --quiet --eval \'db.getSiblingDB("bookstore_check").books.countDocuments()\'', 'Compare the count with the original. A restore you have tested is a real backup.']
    ]
  },
  examples: [
    {
      title: 'Grant an extra role later',
      code: 'use bookstore\ndb.createUser({ user: "reports", pwd: passwordPrompt(), roles: ["read"] })\ndb.grantRolesToUser("reports", [ { role: "readWrite", db: "reporting" } ])\ndb.getUser("reports").roles',
      run: true,
      explanation: 'Roles can be granted and revoked without recreating the user. Here the reports user can now write summaries into the reporting database.'
    },
    {
      title: 'A view of low-stock books for the warehouse team',
      code: 'use bookstore\ndb.createView("low_stock", "books", [ { $match: { stock: { $lt: 5 } } }, { $project: { _id: 0, title: 1, stock: 1 } } ])\ndb.low_stock.find()\ndb.getCollectionInfos({ name: "low_stock" })[0].type',
      run: true,
      explanation: 'The view always reflects the current data because the pipeline runs on every query.'
    },
    {
      title: 'Remove a user who left the team',
      code: 'use bookstore\ndb.createUser({ user: "intern2025", pwd: passwordPrompt(), roles: ["read"] })\ndb.dropUser("intern2025")\ndb.getUsers().users.length',
      run: true,
      explanation: 'Remove access as soon as someone no longer needs it; review the user list regularly.'
    },
    {
      title: 'Connection string for a least-privilege app user on Atlas',
      lang: 'bash',
      code: '# stored in a secret manager, injected as an environment variable\nMONGODB_URI="mongodb+srv://shopApi:<password>@cluster0.abcde.mongodb.net/bookstore?retryWrites=true&w=majority&appName=shop-api"',
      explanation: 'The user has readWrite on bookstore only; appName labels the connections in Atlas monitoring so you can tell applications apart.'
    }
  ],
  best: [
    'Enable access control on every non-local deployment.',
    'Give each application and person its own user with the fewest roles needed.',
    'Use views and custom roles to keep personal data away from people who do not need it.',
    'Keep the database off the public internet and require TLS.',
    'Automate backups and test restores on a schedule, timing them against your RTO.',
    'Monitor replication lag, connections, cache usage, disk and slow queries with alerts.'
  ],
  mistakes: [
    'Running mongod without authorization on a server with a public IP address.',
    'Using one root user for applications, scripts and people.',
    'Adding 0.0.0.0/0 to an Atlas IP access list "temporarily" and forgetting it.',
    'Never testing restores until the day they are needed.',
    'Typing passwords directly into commands, scripts and shell history.'
  ],
  exercise: 'Write a security plan for a course platform with a public API, an admin panel, a nightly reporting job and a data analyst: list the users, their roles (built-in or custom), any views you would create, network rules, how secrets are stored, and the backup method with an RPO and RTO you can justify.',
  mini: 'In the Practice Lab, create a view of the orders collection that shows only status and total, then create a custom role that can only find on that view and a user with that role. Print the user\'s roles.',
  takeaways: [
    'Access control, least-privilege roles and per-application users are the foundation.',
    'Custom roles and views limit exactly what each user can see and do.',
    'Keep databases off the public internet and encrypt connections with TLS.',
    'Backups count only when restores are tested against agreed RPO and RTO.',
    'Monitor key metrics and use the profiler and explain to fix slow queries.',
    'Atlas Search and Vector Search add real search and AI features next to your data.'
  ],
  quickRef: [
    'security.authorization: enabled · net.bindIp · net.tls.mode: requireTLS',
    'db.createUser({ user, pwd: passwordPrompt(), roles: [{ role: "readWrite", db }] })',
    'db.createRole({ role, privileges: [{ resource: { db, collection }, actions }], roles: [] })',
    'db.createView(name, source, pipeline) · grantRolesToUser · dropUser',
    'mongodump / mongorestore · db.setProfilingLevel(1, { slowms: 100 }) · $search · $vectorSearch'
  ],
  refs: [
    ['Security checklist', 'https://www.mongodb.com/docs/manual/administration/security-checklist/'],
    ['Built-in roles', 'https://www.mongodb.com/docs/manual/reference/built-in-roles/'],
    ['Backup methods', 'https://www.mongodb.com/docs/manual/core/backups/'],
    ['Database profiler', 'https://www.mongodb.com/docs/manual/tutorial/manage-the-database-profiler/'],
    ['Atlas Vector Search overview', 'https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-overview/']
  ],
  quiz: [
    ['What does security.authorization: enabled do?', ['Encrypts the disk', 'Requires authentication and enforces roles', 'Opens port 27017', 'Creates backups'], 1, 'Without it, any client that can connect can read and write.'],
    ['Which role fits a typical application backend?', ['root', 'readWrite on its own database', 'userAdminAnyDatabase', 'clusterAdmin'], 1, 'Least privilege: data access on its own database only.'],
    ['What is a view in MongoDB?', ['A copy of a collection on disk', 'A read-only virtual collection defined by an aggregation pipeline', 'An index type', 'A backup'], 1, 'It stores no data; each query runs the pipeline.'],
    ['What does RPO describe?', ['How long recovery may take', 'How much data you can afford to lose', 'How many replicas you have', 'Query speed'], 1, 'RTO is the time; RPO is the data loss window.'],
    ['Which stage runs a semantic similarity search over embeddings in Atlas?', ['$search', '$vectorSearch', '$lookup', '$text'], 1, '$vectorSearch finds the nearest vectors.']
  ],

  skills: ['Secure a MongoDB deployment', 'Design least-privilege roles and views', 'Plan and test backups', 'Monitor, profile and use Atlas Search'],
  prereq: ['Module 11: replica sets', 'Module 13: building APIs'],
  analogy: 'Securing MongoDB is like securing an office building. The compound wall and gate are the network rules, the ID card check at the door is authentication, the access card that opens only certain floors is authorization, CCTV is auditing, and the fireproof safe with copies of every document kept in another city is your backup.',
  why: 'Security and operations mistakes cause the most expensive incidents: data leaks, ransom attacks and lost data. Employers value developers who configure users, roles, networks and backups correctly, and DevOps and backend interviews regularly include these topics.',
  workflow: {
    title: 'Hardening a new deployment',
    nodes: [
      ['network', 'Network', 'Restrict who can connect', 'bindIp, firewall, IP access list', 'Private database', 'Only application servers can reach port 27017.'],
      ['tls', 'Encrypt', 'Require TLS', 'net.tls.mode: requireTLS', 'Encrypted traffic', 'Credentials and data are protected on the wire.'],
      ['auth', 'Authenticate', 'Enable access control, create the admin', 'authorization: enabled', 'Known users only', 'Every connection must prove its identity.'],
      ['roles', 'Authorize', 'Least-privilege users, roles and views', 'readWrite on bookstore', 'Limited access', 'Each user can do only its job.'],
      ['backup', 'Back up', 'Automated backups and test restores', 'snapshots, point in time', 'Recoverable data', 'RPO and RTO are met and proven.'],
      ['monitor', 'Monitor', 'Metrics, alerts, profiler, audit', 'replication lag, slow queries', 'Early warnings', 'Problems are seen before users report them.']
    ],
    explanation: 'Work from the outside in: close the network, encrypt connections, require authentication, limit permissions, then make sure you can recover and that you will notice problems.'
  },
  caseStudy: {
    title: 'The test database that was wiped overnight',
    problem: 'A startup found its staging database empty one morning, with a single document demanding payment.',
    data: 'The staging server ran mongod with bindIp 0.0.0.0, no authorization and a public IP, "just for a quick demo" months earlier. It contained a copy of production customer data.',
    steps: ['The team restored staging from the last snapshot and rotated every credential that had been stored in it.', 'They moved all databases into private subnets and allowed 27017 only from application security groups.', 'They enabled authorization with one least-privilege user per application, and TLS everywhere.', 'They stopped copying real customer data to staging and used anonymized data instead, and added a weekly automated check for open ports.'],
    result: 'No further incidents; the weekly scan has caught two misconfigured test servers before they were exposed.',
    limitations: 'Because real customer data had been exposed, the company had to notify affected users, which cost far more than the fixes.'
  },
  exercises: [
    { title: 'Pick the role', objective: 'Apply least privilege.', problem: 'A monitoring agent needs to read server metrics but must not read customer data. Which built-in role fits?', options: ['root', 'clusterMonitor', 'readWrite', 'dbOwner'], answer: 1, hints: ['It monitors the cluster.'], solution: ['clusterMonitor'], explanation: 'It grants read access to monitoring information only.' },
    { title: 'Profiler threshold', objective: 'Read profiler settings.', problem: 'db.setProfilingLevel(1, { slowms: 250 }) records operations slower than how many milliseconds?', answer: 250, hints: ['Look at slowms.'], solution: ['250'], explanation: 'Level 1 records only operations slower than slowms.' },
    { title: 'Restore time', objective: 'Reason about RTO.', problem: 'A test restore takes 90 minutes. The agreed RTO is 60 minutes. Is the RTO met?', options: ['Yes', 'No, the restore must become faster or the RTO must change', 'RTO does not matter', 'Only on weekends'], answer: 1, hints: ['Compare the two numbers.'], solution: ['No.'], explanation: 'This is exactly why restores must be timed: use snapshots or faster methods, or agree a realistic RTO.' },
    { title: 'Name the command', type: 'Short answer', objective: 'Recall the backup tool.', problem: 'Which command-line tool creates a logical BSON backup of a database?', accept: ['mongodump', 'mongodump tool'], keywords: ['mongodump'], hints: ['Its partner is mongorestore.'], solution: ['mongodump'], explanation: 'mongorestore loads the archive back.' }
  ],
  checks: [
    ['Why use passwordPrompt() in createUser?', ['It makes the password stronger', 'The password is not stored in the command, shell history or recordings', 'It is required by MongoDB', 'It disables TLS'], 1, 'mongosh asks for the password without echoing it.'],
    ['What happens when you insert into a view?', ['The source collection is updated', 'The write fails because a view stores no data', 'A new collection is created', 'The view is dropped'], 1, 'Views are read-only.'],
    ['Which setting should a production Atlas IP access list avoid?', ['Your app server\'s IP', '0.0.0.0/0', 'A private endpoint', 'A VPN address'], 1, '0.0.0.0/0 allows connections from anywhere.']
  ],
  cheat: ['authorization: enabled · bindIp · TLS · IP access list', 'createUser + passwordPrompt() · built-in roles · createRole', 'createView to hide fields · grant find on the view only', 'RPO / RTO · mongodump / mongorestore · snapshots · test restores', 'Profiler slowms · explain · Atlas Search $search · $vectorSearch'],
  next: 'Module 15 brings everything together in a learning platform capstone: designing the collections, enrollments and progress, quiz attempts, reports, indexes, validation and security, followed by interview preparation and a final review.'
};
