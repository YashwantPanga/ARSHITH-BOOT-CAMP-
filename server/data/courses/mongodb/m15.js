export default {
  n: 15,
  title: 'Learning Platform Capstone and Interview Preparation',
  description: 'A complete capstone that designs and builds the data layer of a learning platform: collections for courses, enrollments and quiz attempts, indexes and validation, idempotent enrollment and progress tracking, versioned course outlines, progress and score reports, per-course leaderboards, learner isolation in the API, a marking guide, and interview preparation with the most common MongoDB questions and live query practice.',
  intro: "This final module brings the whole course together in one realistic project: the database behind a learning platform like the one you are using now. Learners enroll in courses, complete lessons, take quizzes and see their progress; teachers see reports and leaderboards. Every part uses something you have learned: document modeling, indexes, validation, atomic updates, aggregation, window functions, transactions and security.\n\nWork through the capstone in order. First design the collections from the access patterns, then add indexes and validation, then implement each operation and report in mongosh. Each step runs in the Practice Lab, so you can build the whole data layer in your browser. The project section of this course asks you to submit the finished design and queries, and the marking guide below shows exactly how it is assessed.\n\nThe second half prepares you for interviews. You will review the questions interviewers ask most often about MongoDB, with short, accurate answers, and practice writing queries under time pressure, which is how many technical rounds are run.",
  objectives: [
    'Design collections for courses, enrollments and attempts from the platform\'s access patterns.',
    'Add indexes and schema validation that match the workload.',
    'Implement idempotent enrollment and progress tracking with atomic updates.',
    'Build progress, score and leaderboard reports with aggregation.',
    'Keep learners\' data isolated in the API and keep course history meaningful with versions.',
    'Answer common MongoDB interview questions clearly and write queries quickly.'
  ],
  terms: [
    ['Capstone', 'A final project that combines everything learned in the course.'],
    ['Access pattern', 'A specific read or write the application performs, with its frequency.'],
    ['Enrollment', 'The relationship document between one learner and one course, holding progress.'],
    ['Attempt', 'One submission of a quiz, stored as its own document.'],
    ['Course version', 'An immutable snapshot of a course outline so old progress stays meaningful.'],
    ['Idempotent enrollment', 'Enrolling twice has the same effect as enrolling once.'],
    ['Learner isolation', 'Each learner can read and change only their own enrollments and attempts.'],
    ['Leaderboard', 'A ranking of learners, here computed per course with window functions.'],
    ['Pass rate', 'The share of learners whose best score reaches the pass mark.'],
    ['Marking guide', 'The criteria used to assess the capstone submission.'],
    ['STAR method', 'Situation, Task, Action, Result: a way to structure answers about past projects.'],
    ['Trade-off', 'What a design gains and what it gives up; interviewers always ask about it.']
  ],
  diagramTitle: 'Learning platform data model',
  ascii: '  courses                         enrollments                       attempts\n  { _id: "mdb",                   { _id: "s1:mdb",                  { _id, learnerId: "s1",\n    title, version: 2,              learnerId: "s1",                  courseId: "mdb",\n    lessons: [1..15],               courseId: "mdb", version: 2,      quiz: 3, score: 80,\n    passMark: 70 }                  completed: [1, 2, 5],             passed: true,\n         ▲                          completedCount: 3,                submittedAt }\n         │ $lookup by courseId       enrolledAt, lastActivity }        one document per\n         └──────────────────────────────── unique (learnerId, courseId)  submission (unbounded)',
  diagramExplain: 'Courses are small and read constantly. Each enrollment holds one learner\'s bounded progress for one course, so progress updates are single-document and atomic. Attempts grow without limit, so each one is its own document. Reports join them with $lookup and aggregate.',
  sections: [
    {
      h: '1. The capstone brief and access patterns',
      t: "Build the data layer for a learning platform with these features: browse courses, enroll, mark lessons complete, take quizzes (many attempts allowed), see your progress, and, for teachers, see course reports and a leaderboard. Before creating anything, list the access patterns with their frequency. This table drives every later decision.",
      table: [
        ['Access pattern', 'Frequency', 'Design consequence'],
        ['Show a course with its lessons', 'Very high', 'Embed lesson ids in the course'],
        ['Mark a lesson complete', 'Very high', 'One atomic update on the enrollment'],
        ['Show my progress in a course', 'High', 'Enrollment + course, one $lookup'],
        ['Submit a quiz attempt', 'High', 'Insert into attempts (unbounded)'],
        ['My best score per quiz', 'Medium', '$group with $max on attempts, indexed'],
        ['Course report and leaderboard', 'Low, heavy', 'Aggregation, precomputed with $merge']
      ]
    },
    {
      h: '2. Create the collections',
      t: "Courses get readable ids and a version number. The enrollment _id combines learner and course (\"s1:mdb\"), which makes it unique by design and easy to find; we also add a unique index on the two fields for safety. Attempts are separate documents.\n\nRun this fixture first; later sections build on the same data and repeat the parts they need, because every Practice Lab run starts fresh.",
      code: 'use m15\ndb.courses.insertMany([\n  { _id: "mdb", title: "MongoDB", version: 2, lessons: [1, 2, 3, 4, 5], passMark: 70 },\n  { _id: "py", title: "Python", version: 1, lessons: [1, 2, 3], passMark: 60 }\n])\ndb.enrollments.insertMany([\n  { _id: "s1:mdb", learnerId: "s1", courseId: "mdb", version: 2, completed: [1, 2, 3], completedCount: 3 },\n  { _id: "s2:mdb", learnerId: "s2", courseId: "mdb", version: 2, completed: [1], completedCount: 1 },\n  { _id: "s1:py", learnerId: "s1", courseId: "py", version: 1, completed: [1, 2, 3], completedCount: 3 }\n])\ndb.getCollectionNames()',
      run: true
    },
    {
      h: '3. Indexes and validation',
      t: "Indexes follow the access patterns: enrollments are found by learner (my courses) and by course (course reports); attempts are read per learner and course, newest first, and ranked per course by score. A unique index on (learnerId, courseId) blocks duplicate enrollments.\n\nValidation protects the attempts collection: score must be an int from 0 to 100 and passed must be a boolean. Wrong data from a buggy client is rejected at the database.",
      code: 'use m15\ndb.enrollments.createIndex({ learnerId: 1, courseId: 1 }, { unique: true })\ndb.enrollments.createIndex({ courseId: 1, completedCount: -1 })\ndb.createCollection("attempts", { validator: { $jsonSchema: {\n  bsonType: "object",\n  required: ["learnerId", "courseId", "quiz", "score", "passed"],\n  properties: { score: { bsonType: "int", minimum: 0, maximum: 100 }, passed: { bsonType: "bool" } }\n} } })\ndb.attempts.createIndex({ learnerId: 1, courseId: 1, submittedAt: -1 })\ndb.attempts.insertOne({ learnerId: "s1", courseId: "mdb", quiz: 1, score: 140, passed: true })\ndb.attempts.getIndexes().map((i) => i.name)',
      run: true,
      expectError: true
    },
    {
      h: '4. Enroll idempotently',
      t: "Enrolling must be safe to repeat: a double click or a retried request must not create two enrollments or reset progress. An upsert with $setOnInsert does exactly that. The first call inserts the enrollment with empty progress; the second finds it and changes nothing, so the learner keeps their completed lessons.\n\nThe filter uses the composite _id, and $setOnInsert writes the starting values only on insert.",
      code: 'use m15\nfunction enroll(learnerId, courseId, version) {\n  const r = db.enrollments.updateOne(\n    { _id: learnerId + ":" + courseId },\n    { $setOnInsert: { learnerId, courseId, version, completed: [], completedCount: 0, enrolledAt: ISODate("2026-03-10T09:00:00Z") } },\n    { upsert: true }\n  )\n  return r.upsertedCount === 1 ? "enrolled" : "already enrolled"\n}\nprint(enroll("s3", "mdb", 2))\nprint(enroll("s3", "mdb", 2))\ndb.enrollments.findOne({ _id: "s3:mdb" }, { _id: 0, completed: 1, completedCount: 1 })',
      run: true
    },
    {
      h: '5. Record lesson completion atomically',
      t: "Marking a lesson complete is the most frequent write. One update adds the lesson to the set, increments the counter and records the activity, and the condition completed: { $ne: lesson } makes the counter increase exactly once per lesson (Module 13). Validating the lesson id against the course outline happens in the API before the update.",
      code: 'use m15\ndb.enrollments.insertOne({ _id: "s3:mdb", learnerId: "s3", courseId: "mdb", version: 2, completed: [], completedCount: 0 })\nfunction complete(id, lesson) {\n  return db.enrollments.updateOne(\n    { _id: id, completed: { $ne: lesson } },\n    { $addToSet: { completed: lesson }, $inc: { completedCount: 1 }, $set: { lastLesson: lesson } }\n  ).modifiedCount === 1 ? "recorded" : "already completed"\n}\nprint(complete("s3:mdb", 1), complete("s3:mdb", 2), complete("s3:mdb", 2))\ndb.enrollments.findOne({ _id: "s3:mdb" }, { _id: 0, completed: 1, completedCount: 1, lastLesson: 1 })',
      run: true
    },
    {
      h: '6. The progress report',
      t: "The progress page needs, for each of a learner's enrollments, how many current lessons are complete and the total. A $lookup brings in the course, $setIntersection counts only completed lessons that still exist in the current outline (so a retired lesson id does not inflate progress), and the percentage is calculated and rounded.\n\nThe version check keeps reports honest: an enrollment on an older course version is reported against that version (or migrated) rather than silently compared with a different outline.",
      code: 'use m15\ndb.courses.insertMany([\n  { _id: "mdb", title: "MongoDB", version: 2, lessons: [1, 2, 3, 4, 5] },\n  { _id: "py", title: "Python", version: 1, lessons: [1, 2, 3] }\n])\ndb.enrollments.insertMany([\n  { _id: "s1:mdb", learnerId: "s1", courseId: "mdb", version: 2, completed: [1, 2, 3, 9] },\n  { _id: "s1:py", learnerId: "s1", courseId: "py", version: 1, completed: [1, 2, 3] }\n])\ndb.enrollments.aggregate([\n  { $match: { learnerId: "s1" } },\n  { $lookup: { from: "courses", localField: "courseId", foreignField: "_id", as: "course" } },\n  { $unwind: "$course" },\n  { $match: { $expr: { $eq: ["$version", "$course.version"] } } },\n  { $project: {\n    _id: 0, course: "$course.title",\n    done: { $size: { $setIntersection: ["$completed", "$course.lessons"] } },\n    total: { $size: "$course.lessons" }\n  } },\n  { $set: { percent: { $round: [ { $multiply: [ { $divide: ["$done", "$total"] }, 100 ] }, 0 ] } } }\n])',
      run: true
    },
    {
      h: '7. Quiz attempts and best scores',
      t: "Each submission is inserted as a new attempt; nothing is overwritten, so the history is complete. The best score per learner and quiz is a $group with $max. The pass rate of a course compares each learner's best score with the pass mark.\n\nThe index { learnerId: 1, courseId: 1, submittedAt: -1 } serves \"my attempts\"; for course-wide reports on large data, precompute with $merge (Module 08).",
      code: 'use m15\ndb.attempts.insertMany([\n  { learnerId: "s1", courseId: "mdb", quiz: 1, score: 60, passed: false },\n  { learnerId: "s1", courseId: "mdb", quiz: 1, score: 85, passed: true },\n  { learnerId: "s2", courseId: "mdb", quiz: 1, score: 72, passed: true },\n  { learnerId: "s3", courseId: "mdb", quiz: 1, score: 55, passed: false }\n])\ndb.attempts.aggregate([\n  { $match: { courseId: "mdb", quiz: 1 } },\n  { $group: { _id: "$learnerId", best: { $max: "$score" }, attempts: { $sum: 1 } } },\n  { $sort: { best: -1 } }\n])\ndb.attempts.aggregate([\n  { $match: { courseId: "mdb", quiz: 1 } },\n  { $group: { _id: "$learnerId", best: { $max: "$score" } } },\n  { $group: { _id: null, learners: { $sum: 1 }, passed: { $sum: { $cond: [ { $gte: ["$best", 70] }, 1, 0 ] } } } },\n  { $project: { _id: 0, learners: 1, passed: 1, passRate: { $round: [ { $multiply: [ { $divide: ["$passed", "$learners"] }, 100 ] }, 1 ] } } }\n])',
      run: true
    },
    {
      h: '8. A leaderboard per course',
      t: "Teachers want a ranking inside each course. Take each learner's total of best quiz scores, then rank learners within their course with $setWindowFields, partitionBy courseId and $rank. For a busy platform, run this every few minutes and $merge the result into a leaderboard collection that course pages read directly.",
      code: 'use m15\ndb.attempts.insertMany([\n  { learnerId: "s1", courseId: "mdb", quiz: 1, score: 85 }, { learnerId: "s1", courseId: "mdb", quiz: 2, score: 90 },\n  { learnerId: "s2", courseId: "mdb", quiz: 1, score: 72 }, { learnerId: "s2", courseId: "mdb", quiz: 2, score: 95 },\n  { learnerId: "s3", courseId: "py", quiz: 1, score: 66 }\n])\ndb.attempts.aggregate([\n  { $group: { _id: { learner: "$learnerId", course: "$courseId", quiz: "$quiz" }, best: { $max: "$score" } } },\n  { $group: { _id: { learner: "$_id.learner", course: "$_id.course" }, points: { $sum: "$best" } } },\n  { $setWindowFields: { partitionBy: "$_id.course", sortBy: { points: -1 }, output: { rank: { $rank: {} } } } },\n  { $project: { _id: 0, course: "$_id.course", learner: "$_id.learner", points: 1, rank: 1 } }\n])',
      run: true
    },
    {
      h: '9. Learner isolation in the API',
      t: "Every learner may see only their own enrollments and attempts. The API must never take the learner id from the request body or URL for these endpoints; it takes it from the authenticated session, and every query includes it. Then a learner who changes an id in the URL (\"show me attempt 123\") gets a 404 instead of someone else's data. This class of bug, insecure direct object reference, is one of the most common security flaws in real applications.\n\nThe mongosh example shows the difference: the safe query includes learnerId and returns nothing for another learner's attempt.",
      code: 'use m15\ndb.attempts.insertMany([\n  { _id: 101, learnerId: "s1", courseId: "mdb", quiz: 1, score: 85 },\n  { _id: 102, learnerId: "s2", courseId: "mdb", quiz: 1, score: 72 }\n])\nconst session = { learnerId: "s1" }        // from the verified login token\nconst requestedId = 102                    // from the URL, chosen by the user\n// unsafe: trusts the URL alone and leaks another learner\'s score\ndb.attempts.findOne({ _id: requestedId }, { _id: 0, learnerId: 1, score: 1 })\n// safe: the owner check is part of the query\ndb.attempts.findOne({ _id: requestedId, learnerId: session.learnerId })',
      run: true
    },
    {
      h: '10. Versioned course outlines',
      t: "Courses change: lessons are added, removed or reordered. If enrollments only stored lesson ids against a single mutable outline, old progress could suddenly look wrong. Keep each published outline as an immutable version in course_versions, store the version on the enrollment, and decide explicitly how to move learners to a new version (for example, map completed lessons that still exist).\n\nThis is the historical snapshot pattern from Module 09 applied to course content.",
      code: 'use m15\ndb.course_versions.insertMany([\n  { _id: "mdb@1", courseId: "mdb", version: 1, lessons: [1, 2, 3, 4] },\n  { _id: "mdb@2", courseId: "mdb", version: 2, lessons: [1, 2, 3, 5, 6] }\n])\ndb.enrollments.insertOne({ _id: "s9:mdb", learnerId: "s9", courseId: "mdb", version: 1, completed: [1, 2, 4] })\n// migrate the learner to version 2, keeping only lessons that still exist\nconst v2 = db.course_versions.findOne({ _id: "mdb@2" })\ndb.enrollments.updateOne({ _id: "s9:mdb", version: 1 }, [\n  { $set: { version: 2, completed: { $setIntersection: ["$completed", v2.lessons] } } }\n])\ndb.enrollments.findOne({ _id: "s9:mdb" }, { _id: 0, version: 1, completed: 1 })',
      run: true
    },
    {
      h: '11. Capstone marking guide',
      t: "Submit your design document, the mongosh scripts for every step and a short explanation of your trade-offs. The capstone is assessed out of 100 using this guide. A pass needs 70, with no section scored zero.",
      table: [
        ['Area', 'What earns full marks', 'Marks'],
        ['Data model', 'Collections justified by access patterns; bounded embedding; versions handled', '20'],
        ['Indexes', 'Every frequent query indexed (ESR order); explain output provided', '15'],
        ['Integrity', 'Validators on enrollments and attempts; unique enrollment; idempotent writes', '15'],
        ['Operations', 'Enroll, complete, submit attempt: atomic and correct under retries', '15'],
        ['Reports', 'Progress, best scores, pass rate, leaderboard; correct and efficient', '15'],
        ['Security', 'Learner isolation, least-privilege users, no secrets in code', '10'],
        ['Explanation', 'Clear trade-offs and what you would change at 10x scale', '10']
      ]
    },
    {
      h: '12. Interview questions: concepts',
      t: "These are the questions asked most often in MongoDB interviews, with the core of a good answer. Practice saying each answer out loud in two or three sentences, then add an example from this course.",
      table: [
        ['Question', 'Core of a good answer'],
        ['When would you choose MongoDB over a relational database?', 'When related data is read together, shapes vary or evolve, and you need horizontal scale; relational for many independent entities with ad hoc joins and strict cross-table constraints.'],
        ['Embedding or referencing?', 'Embed bounded data read with its parent; reference unbounded, shared or independently accessed data; hybrid patterns such as subset and extended reference in between.'],
        ['What is the ESR rule?', 'Order compound index fields: equality, then sort, then range, so the scan reads one contiguous slice and avoids in-memory sorts.'],
        ['How do you find a slow query\'s cause?', 'Run explain("executionStats"); compare keys and docs examined with nReturned; look for COLLSCAN or SORT; add or reorder an index.'],
        ['Does MongoDB support transactions?', 'Yes, multi-document ACID transactions since 4.0 on replica sets; single-document writes are always atomic, so model to need them rarely.'],
        ['What does w: "majority" mean?', 'A write is acknowledged after a majority of voting members have it, so it survives a primary failover; it is the default since 5.0.'],
        ['What is $elemMatch for?', 'Requiring that one array element satisfies several conditions together, instead of different elements satisfying each condition.'],
        ['How do you choose a shard key?', 'High cardinality, even write distribution, present in most queries; avoid monotonically increasing keys alone; consider compound or hashed keys.']
      ]
    },
    {
      h: '13. Interview practice: write the query',
      t: "Many interviews ask you to write a query live. Read the question, say what the output document should look like, then build the pipeline stage by stage, as you practiced all course. Try each question below in the Practice Lab before reading the solution in the code box.\n\nQuestion 1: the top two customers by paid spending, with their city. Question 2: the number of books per category that are in stock, sorted by count. Question 3: orders that contain more than one line item.",
      code: 'use bookstore\n// 1. top two customers by paid spending, with city\ndb.orders.aggregate([\n  { $match: { status: "paid" } },\n  { $group: { _id: "$customerId", spent: { $sum: "$total" } } },\n  { $sort: { spent: -1 } }, { $limit: 2 },\n  { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "c" } },\n  { $project: { _id: 0, name: { $first: "$c.name" }, city: { $first: "$c.city" }, spent: 1 } }\n])\n// 2. in-stock books per category\ndb.books.aggregate([ { $match: { stock: { $gt: 0 } } }, { $sortByCount: "$category" } ])\n// 3. orders with more than one line item\ndb.orders.find({ "items.1": { $exists: true } }, { _id: 1, customer: 1 })',
      run: true
    }
  ],
  lab: {
    title: 'Lab: Build the capstone end to end',
    steps: [
      ['Create the courses and an enrollment, with the unique index.', 'use m15\ndb.courses.insertOne({ _id: "mdb", title: "MongoDB", version: 2, lessons: [1, 2, 3, 4, 5], passMark: 70 })\ndb.enrollments.createIndex({ learnerId: 1, courseId: 1 }, { unique: true })\ndb.enrollments.insertOne({ _id: "s1:mdb", learnerId: "s1", courseId: "mdb", version: 2, completed: [], completedCount: 0 })\ndb.enrollments.countDocuments()', 'Start from a clean, indexed model.', true],
      ['Complete three lessons, one of them twice, and check the counter.', 'use m15\ndb.enrollments.insertOne({ _id: "s1:mdb", learnerId: "s1", courseId: "mdb", completed: [], completedCount: 0 })\nfor (const l of [1, 2, 2, 4]) {\n  db.enrollments.updateOne({ _id: "s1:mdb", completed: { $ne: l } }, { $addToSet: { completed: l }, $inc: { completedCount: 1 } })\n}\ndb.enrollments.findOne({}, { _id: 0, completed: 1, completedCount: 1 })', 'The repeated lesson 2 is ignored, so completedCount is 3.', true],
      ['Submit attempts and report each learner\'s best score.', 'use m15\ndb.attempts.insertMany([\n  { learnerId: "s1", courseId: "mdb", quiz: 1, score: 64 },\n  { learnerId: "s1", courseId: "mdb", quiz: 1, score: 88 },\n  { learnerId: "s2", courseId: "mdb", quiz: 1, score: 91 }\n])\ndb.attempts.aggregate([ { $group: { _id: "$learnerId", best: { $max: "$score" } } }, { $sort: { _id: 1 } } ])', 'Attempts are never overwritten; the report derives the best score.', true],
      ['Write your design document: collections, indexes, validators, the queries for each access pattern and your trade-offs. Submit it with your scripts in the course project section.', '', 'Use the marking guide in section 11 to check your work before submitting.']
    ]
  },
  examples: [
    {
      title: 'Learners who finished the course',
      code: 'use m15\ndb.courses.insertOne({ _id: "py", lessons: [1, 2, 3] })\ndb.enrollments.insertMany([\n  { learnerId: "s1", courseId: "py", completed: [1, 2, 3] },\n  { learnerId: "s2", courseId: "py", completed: [1, 3] }\n])\ndb.enrollments.aggregate([\n  { $match: { courseId: "py" } },\n  { $lookup: { from: "courses", localField: "courseId", foreignField: "_id", as: "c" } },\n  { $match: { $expr: { $setIsSubset: [ { $first: "$c.lessons" }, "$completed" ] } } },\n  { $project: { _id: 0, learnerId: 1 } }\n])',
      run: true,
      explanation: 'A learner has finished when every lesson of the course is in their completed set, which $setIsSubset checks. Only s1 has completed all three lessons.'
    },
    {
      title: 'Most attempted quiz in a course',
      code: 'use m15\ndb.attempts.insertMany([\n  { courseId: "mdb", quiz: 1 }, { courseId: "mdb", quiz: 1 }, { courseId: "mdb", quiz: 2 },\n  { courseId: "mdb", quiz: 1 }, { courseId: "mdb", quiz: 3 }\n])\ndb.attempts.aggregate([ { $match: { courseId: "mdb" } }, { $sortByCount: "$quiz" }, { $limit: 1 }])',
      run: true,
      explanation: 'A quiz that many learners retake may be too hard or unclear, which is useful feedback for teachers.'
    },
    {
      title: 'Learners inactive for more than a week',
      code: 'use m15\nconst now = ISODate("2026-03-20T00:00:00Z")\ndb.enrollments.insertMany([\n  { learnerId: "s1", courseId: "mdb", lastActivity: ISODate("2026-03-18T10:00:00Z") },\n  { learnerId: "s2", courseId: "mdb", lastActivity: ISODate("2026-03-05T10:00:00Z") }\n])\ndb.enrollments.find({ lastActivity: { $lt: new Date(now.getTime() - 7 * 24 * 3600 * 1000) } }, { _id: 0, learnerId: 1 })',
      run: true,
      explanation: 'A reminder email job can use this query; an index on lastActivity keeps it fast.'
    },
    {
      title: 'Interview favorite: second highest price',
      code: 'use bookstore\ndb.books.aggregate([\n  { $group: { _id: "$price" } },\n  { $sort: { _id: -1 } },\n  { $skip: 1 }, { $limit: 1 },\n  { $project: { _id: 0, secondHighestPrice: "$_id" } }\n])',
      run: true,
      explanation: 'Grouping by price first removes duplicates, so ties at the top price do not hide the real second value.'
    }
  ],
  best: [
    'Write the access patterns before designing any collection.',
    'Keep frequent writes single-document and atomic; use transactions only where needed.',
    'Back every frequent query with an index and prove it with explain.',
    'Validate important collections and make writes idempotent.',
    'Filter every learner-owned query by the authenticated learner id.',
    'In interviews, state the expected output first, then build the query stage by stage.'
  ],
  mistakes: [
    'Embedding every quiz attempt inside the enrollment, creating an unbounded array.',
    'Taking the learner id from the request instead of the authenticated session.',
    'Changing a course outline in place and breaking old progress reports.',
    'Answering interview design questions without mentioning trade-offs.',
    'Writing a long pipeline in one go instead of checking each stage.'
  ],
  exercise: 'Complete the capstone: submit the design document, mongosh scripts for all access patterns (enroll, complete lesson, submit attempt, progress report, best scores, pass rate, leaderboard), the index and validator definitions with explain output for the three most frequent queries, and a one-page note on what you would change at ten times the traffic.',
  mini: 'In the Practice Lab, write one pipeline that returns, for course "mdb", the number of enrolled learners, the average completedCount and the number who completed all five lessons.',
  takeaways: [
    'Real designs start from access patterns and end with verified queries.',
    'Enrollments hold bounded progress; attempts are separate, unbounded documents.',
    'Upserts with $setOnInsert and conditional $addToSet updates make writes idempotent.',
    'Aggregation turns raw data into progress reports, pass rates and leaderboards.',
    'Learner isolation and versioned outlines keep data safe and meaningful.',
    'Interview success comes from clear trade-offs and stage-by-stage query building.'
  ],
  quickRef: [
    'enroll: updateOne({ _id }, { $setOnInsert: {...} }, { upsert: true })',
    'complete: updateOne({ _id, completed: { $ne: l } }, { $addToSet, $inc })',
    'progress: $lookup + $setIntersection + $size',
    'best score: $group { best: { $max: "$score" } } · leaderboard: $setWindowFields + $rank',
    'isolation: always filter by the session learnerId'
  ],
  refs: [
    ['Data modeling examples and patterns', 'https://www.mongodb.com/docs/manual/data-modeling/'],
    ['Aggregation pipeline', 'https://www.mongodb.com/docs/manual/core/aggregation-pipeline/'],
    ['MongoDB University (free courses)', 'https://learn.mongodb.com/'],
    ['MongoDB certification programs', 'https://learn.mongodb.com/pages/certification-program'],
    ['OWASP: Insecure direct object reference prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html']
  ],
  quiz: [
    ['Why are quiz attempts stored as separate documents rather than inside the enrollment?', ['Separate documents are always faster', 'Attempts grow without limit, so embedding would create an unbounded array', 'MongoDB cannot embed arrays', 'For transactions'], 1, 'Unbounded data belongs in its own collection.'],
    ['What makes the enroll operation idempotent?', ['A transaction', 'An upsert with $setOnInsert on a unique key', 'insertOne without an index', 'A view'], 1, 'Repeating it finds the existing enrollment and changes nothing.'],
    ['What does $setIntersection do in the progress report?', ['Sorts lessons', 'Keeps only completed lessons that exist in the current outline', 'Deletes old lessons', 'Counts attempts'], 1, 'Retired lesson ids no longer count towards progress.'],
    ['Where must the learner id for "my attempts" come from?', ['The URL', 'The request body', 'The authenticated session', 'The database default'], 2, 'Trusting client-supplied ids leaks other learners\' data.'],
    ['In an interview, what should you do before writing a pipeline?', ['Write all stages at once', 'State the expected output and build stage by stage', 'Ask for the answer', 'Use find only'], 1, 'Clear thinking out loud is what interviewers look for.']
  ],

  skills: ['Design a complete MongoDB application', 'Implement idempotent, atomic operations', 'Build reports and leaderboards', 'Prepare for MongoDB interviews'],
  prereq: ['Modules 01 to 14'],
  analogy: 'The capstone is like the final project of an architecture course. You have learned bricks (documents), plumbing (indexes), wiring (aggregation) and safety codes (validation and security) separately; now you design and build a complete house that real people could live in, and you defend your choices to the examiner.',
  why: 'A finished, well-explained project is the strongest proof of skill for recruiters, and design trade-off questions are standard in interviews. Completing this capstone gives you a portfolio piece and practice answering exactly those questions.',
  workflow: {
    title: 'Capstone delivery workflow',
    nodes: [
      ['patterns', 'Access patterns', 'List features and query frequency', 'enroll, complete, report', 'Workload table', 'Every later choice traces back to this table.'],
      ['model', 'Model', 'Design collections and documents', 'courses, enrollments, attempts', 'Schema draft', 'Embed bounded data, separate unbounded data.'],
      ['protect', 'Indexes and rules', 'Add indexes, validators, unique keys', 'ESR indexes, $jsonSchema', 'Fast, safe collections', 'Queries are indexed and data is validated.'],
      ['operations', 'Operations', 'Implement writes atomically and idempotently', 'upsert, $addToSet', 'Correct writes', 'Retries and double clicks cannot corrupt data.'],
      ['reports', 'Reports', 'Build aggregations and leaderboards', '$lookup, $group, $rank', 'Insights', 'Teachers and learners get accurate numbers.'],
      ['defend', 'Explain and submit', 'Document trade-offs and scale plans', 'design note + scripts', 'Assessed project', 'The marking guide checks each area.']
    ],
    explanation: 'Move from access patterns to model, then protect the data, implement operations, build reports and finally explain your choices. Each step builds on the previous one, exactly as in a real project.'
  },
  caseStudy: {
    title: 'A learning platform at exam season',
    problem: 'During exam week, quiz submissions on an e-learning platform jumped tenfold and the progress page slowed to several seconds.',
    data: 'Attempts were embedded in each enrollment, so every submission rewrote a growing document, and the progress page recomputed scores from all attempts on every view.',
    steps: ['The team moved attempts into their own collection with an index on { learnerId: 1, courseId: 1, submittedAt: -1 }.', 'They kept bestScore per quiz on the enrollment with $max, updated on each submission (computed pattern).', 'Course leaderboards were precomputed every five minutes with $setWindowFields and $merge.', 'They load-tested 20 times the normal traffic before the next exam season.'],
    result: 'Submissions stayed under 15 milliseconds and the progress page under 50 milliseconds at peak load.',
    limitations: 'Leaderboards can lag by up to five minutes, which the platform displays on the page.'
  },
  exercises: [
    { title: 'Where do attempts go?', objective: 'Apply bounded versus unbounded thinking.', problem: 'A learner may take a quiz any number of times. Where should attempts be stored?', options: ['An array in the enrollment', 'A separate attempts collection', 'Inside the course document', 'In a view'], answer: 1, hints: ['How many attempts can there be?'], solution: ['A separate attempts collection.'], explanation: 'Unbounded data must not grow inside one document.' },
    { title: 'Progress percent', objective: 'Compute the report value.', problem: 'A learner completed lessons [1, 2, 3, 9]; the current outline is [1, 2, 3, 4, 5]. What is the progress percentage?', answer: 60, hints: ['Lesson 9 is not in the outline.'], solution: ['3 of 5 = 60 percent'], explanation: '$setIntersection keeps 1, 2 and 3 only.' },
    { title: 'Pass rate', objective: 'Compute a pass rate.', problem: 'Best scores are 85, 72 and 55 with a pass mark of 70. What is the pass rate in percent, to one decimal place?', answer: 66.7, tolerance: 0.05, hints: ['Two of three learners passed.'], solution: ['2 / 3 × 100 = 66.7'], explanation: 'Group by learner first, then compare each best score with the pass mark.' },
    { title: 'Name the flaw', type: 'Short answer', objective: 'Recall the security bug class.', problem: 'Reading another learner\'s attempt by changing the id in the URL is an example of which vulnerability (four words, or its four-letter short form)?', accept: ['insecure direct object reference', 'idor', 'insecure direct object references'], keywords: ['direct', 'object'], hints: ['Insecure ... object reference.'], solution: ['Insecure direct object reference (IDOR).'], explanation: 'Fix it by including the authenticated owner id in every query.' }
  ],
  checks: [
    ['Why is the enrollment _id built as "learnerId:courseId"?', ['It looks nice', 'It is unique by design and allows direct lookups and upserts', 'MongoDB requires strings', 'It saves an index on _id'], 1, 'A natural composite key makes duplicate enrollments impossible.'],
    ['Which stage ranks learners within each course?', ['$group', '$setWindowFields with partitionBy', '$bucket', '$unwind'], 1, 'partitionBy restarts the rank for every course.'],
    ['What should an interview answer about a design always include?', ['Only the final schema', 'The trade-offs and what you would change at larger scale', 'Code without explanation', 'A list of every operator'], 1, 'Interviewers assess reasoning, not memorization.']
  ],
  cheat: ['Access patterns → model → indexes → rules → operations → reports', 'Enrollment: bounded progress · attempts: separate', 'Idempotent: upsert + $setOnInsert · $addToSet + $ne filter', 'Reports: $lookup · $setIntersection · $max · $rank', 'Isolation: filter by session learnerId · version outlines'],
  next: 'You have finished all 15 modules. Complete the course projects, then take the final exam to earn your CodeLekho MongoDB certificate. Keep practicing in the Practice Lab, and consider the official MongoDB Associate Developer certification as your next step.'
};
