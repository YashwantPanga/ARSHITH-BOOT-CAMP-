export default {
  n: 10,
  title: 'Schema Validation and Data Integrity',
  description: 'Protecting data quality on the server: $jsonSchema validators with required fields, BSON types, ranges, enums, string patterns, nested documents and arrays, additionalProperties, cross-field rules with $expr, validation levels (strict, moderate) and actions (error, warn), adding rules to existing collections with collMod, finding invalid documents, combining validation with unique indexes and rolling out rules safely.',
  intro: "MongoDB's flexible documents make it easy to start and easy to change. The same flexibility lets bad data in: a missing email, a score of 150, a status spelled \"Paid\" in one document and \"paid\" in another, a price saved as text. Each bad document is small, but together they break reports, crash code that expects a field and confuse users.\n\nSchema validation lets the database itself enforce rules. You attach a validator to a collection, usually written in JSON Schema with the $jsonSchema operator, and the server checks every insert and update against it. A write that breaks a rule is rejected with \"Document failed validation\", no matter which application, script or developer sent it. Your application should still validate input, but the database is the last line of defense.\n\nIn this module you will write validators for types, required fields, ranges, allowed values, patterns, nested objects and arrays, and rules that compare two fields. You will also learn how to add rules to a collection that already contains imperfect data, without breaking production. Try every rule in the Practice Lab by inserting both good and bad documents.",
  objectives: [
    'Create a collection with a $jsonSchema validator.',
    'Enforce required fields, BSON types, ranges, enums and string patterns.',
    'Validate nested documents and arrays, and control extra fields.',
    'Write cross-field rules with query operators and $expr.',
    'Choose validation levels and actions, and add rules to existing collections with collMod.',
    'Find invalid documents and roll out validation safely alongside unique indexes.'
  ],
  terms: [
    ['Schema validation', 'Server-side rules that every insert and update must pass.'],
    ['Validator', 'The rule set attached to a collection, such as { $jsonSchema: {...} }.'],
    ['$jsonSchema', 'An operator that checks documents against a JSON Schema definition.'],
    ['bsonType', 'The JSON Schema keyword for the required BSON type of a value.'],
    ['required', 'The list of fields that must be present.'],
    ['enum', 'The list of allowed values for a field.'],
    ['pattern', 'A regular expression a string must match.'],
    ['additionalProperties', 'Whether fields not listed in properties are allowed.'],
    ['validationLevel', 'strict (check all writes) or moderate (skip updates to documents that are already invalid).'],
    ['validationAction', 'error (reject the write) or warn (allow it but log a warning).'],
    ['collMod', 'The command that changes collection options, including the validator.'],
    ['Data integrity', 'Data being complete, correct and consistent over time.']
  ],
  diagramTitle: 'Where validation happens',
  ascii: '  App / script / admin tool\n        │  insert or update\n        ▼\n  ┌───────────────────── MongoDB server ─────────────────────┐\n  │ 1. apply the update operators → new version of document  │\n  │ 2. check the validator ($jsonSchema, query rules)         │\n  │      fails? → "Document failed validation" (error)        │\n  │             or log a warning and continue (warn)          │\n  │ 3. check unique indexes                                    │\n  │      duplicate? → E11000 duplicate key error               │\n  │ 4. write the document                                      │\n  └────────────────────────────────────────────────────────────┘',
  diagramExplain: 'Validation runs on the server for every client, after the update is applied and before the document is stored. It checks one document at a time; rules across documents, such as uniqueness, need indexes.',
  sections: [
    {
      h: '1. Your first validator',
      t: "Create the collection with a validator option. The $jsonSchema below says: a student must be an object with a name and a score; the name must be a string and the score an int. A valid insert succeeds as usual. An insert without a score, or with the score as text, is rejected.\n\nA real mongosh session also prints \"Additional information\" under the error, listing which rule failed. The Practice Lab prints the first line only.",
      code: 'use m10\ndb.createCollection("students", { validator: { $jsonSchema: {\n  bsonType: "object",\n  required: ["name", "score"],\n  properties: {\n    name: { bsonType: "string" },\n    score: { bsonType: "int" }\n  }\n} } })\ndb.students.insertOne({ name: "Asha", score: 85 })\ndb.students.insertOne({ name: "Dev" })\ndb.students.insertOne({ name: "Ravi", score: "90" })\ndb.students.countDocuments()',
      run: true,
      expectError: true
    },
    {
      h: '2. Types, ranges, allowed values and patterns',
      t: "Most rules are one keyword each. minimum and maximum bound numbers. enum lists allowed values, which ends the \"Paid\" versus \"paid\" problem. pattern applies a regular expression to strings, such as a simple email check, and minLength and maxLength bound text length. bsonType can also take an array to allow several types, for example [\"int\", \"long\"].\n\nThe example accepts one good document and rejects three bad ones, each for a different reason.",
      code: 'use m10\ndb.createCollection("accounts", { validator: { $jsonSchema: {\n  bsonType: "object",\n  required: ["email", "age", "plan"],\n  properties: {\n    email: { bsonType: "string", pattern: "^[^@\\\\s]+@[^@\\\\s]+\\\\.[a-z]{2,}$" },\n    age: { bsonType: "int", minimum: 13, maximum: 120 },\n    plan: { enum: ["free", "pro", "team"] },\n    name: { bsonType: "string", minLength: 2, maxLength: 60 }\n  }\n} } })\ndb.accounts.insertOne({ email: "asha@example.com", age: 21, plan: "pro", name: "Asha" })\ndb.accounts.insertOne({ email: "not-an-email", age: 21, plan: "pro" })\ndb.accounts.insertOne({ email: "dev@example.com", age: 9, plan: "free" })\ndb.accounts.insertOne({ email: "ravi@example.com", age: 30, plan: "gold" })',
      run: true,
      expectError: true
    },
    {
      h: '3. Nested documents and arrays',
      t: "A property can have its own bsonType, required list and properties, so rules reach into embedded documents. For arrays, items describes every element, and minItems and maxItems bound the length. This lets you require that every order has at least one item and that every item has a positive quantity.\n\nThe second insert fails because one item has qty 0.",
      code: 'use m10\ndb.createCollection("orders", { validator: { $jsonSchema: {\n  bsonType: "object",\n  required: ["customerId", "items"],\n  properties: {\n    shipTo: { bsonType: "object", required: ["city", "pin"], properties: { pin: { bsonType: "string", pattern: "^[0-9]{6}$" } } },\n    items: {\n      bsonType: "array", minItems: 1,\n      items: { bsonType: "object", required: ["sku", "qty"], properties: { qty: { bsonType: "int", minimum: 1 } } }\n    }\n  }\n} } })\ndb.orders.insertOne({ customerId: "c1", shipTo: { city: "Pune", pin: "411001" }, items: [ { sku: "PEN", qty: 2 } ] })\ndb.orders.insertOne({ customerId: "c2", items: [ { sku: "PEN", qty: 1 }, { sku: "PAD", qty: 0 } ] })\ndb.orders.insertOne({ customerId: "c3", items: [] })',
      run: true,
      expectError: true
    },
    {
      h: '4. Controlling extra fields',
      t: "By default, fields that are not listed in properties are allowed. additionalProperties: false forbids them, which catches typos such as emial instead of email. There is a trap: _id is a field too. If you forbid extra fields and do not list _id in properties, every insert fails, because MongoDB adds _id to every document.\n\nUse additionalProperties: false for small, stable structures (an address, a settings object) rather than for whole documents that evolve often.",
      code: 'use m10\ndb.createCollection("settings", { validator: { $jsonSchema: {\n  bsonType: "object",\n  additionalProperties: false,\n  properties: { theme: { enum: ["light", "dark"] }, fontSize: { bsonType: "int" } }\n} } })\ndb.settings.insertOne({ theme: "dark", fontSize: 14 })\ndb.runCommand({ collMod: "settings", validator: { $jsonSchema: {\n  bsonType: "object",\n  additionalProperties: false,\n  properties: { _id: {}, theme: { enum: ["light", "dark"] }, fontSize: { bsonType: "int" } }\n} } })\ndb.settings.insertOne({ theme: "dark", fontSize: 14 })\ndb.settings.insertOne({ theme: "dark", fontsize: 14 })',
      run: true,
      expectError: true
    },
    {
      h: '5. Cross-field rules with $expr',
      t: "JSON Schema checks each field on its own. Some rules compare fields: a discount must not exceed the price, an end date must be after the start date. A validator can also contain ordinary query operators, including $expr, next to $jsonSchema. All parts must pass.\n\nThe example requires endDate to be later than startDate.",
      code: 'use m10\ndb.createCollection("batches", { validator: {\n  $jsonSchema: { bsonType: "object", required: ["startDate", "endDate"], properties: { startDate: { bsonType: "date" }, endDate: { bsonType: "date" } } },\n  $expr: { $gt: ["$endDate", "$startDate"] }\n} })\ndb.batches.insertOne({ name: "May batch", startDate: ISODate("2026-05-01T00:00:00Z"), endDate: ISODate("2026-07-31T00:00:00Z") })\ndb.batches.insertOne({ name: "Wrong batch", startDate: ISODate("2026-08-01T00:00:00Z"), endDate: ISODate("2026-07-01T00:00:00Z") })',
      run: true,
      expectError: true
    },
    {
      h: '6. Validation applies to updates too',
      t: "The server checks the document as it will look after the update. An update that would set a score to 150 or remove a required field is rejected, and the stored document stays unchanged. This is what makes validation reliable: no code path can save an invalid document, including bulk updates and admin scripts.",
      code: 'use m10\ndb.createCollection("results", { validator: { $jsonSchema: { bsonType: "object", required: ["score"], properties: { score: { bsonType: "int", minimum: 0, maximum: 100 } } } } })\ndb.results.insertOne({ _id: 1, score: 70 })\ndb.results.updateOne({ _id: 1 }, { $inc: { score: 50 } })\ndb.results.updateOne({ _id: 1 }, { $unset: { score: "" } })\ndb.results.updateOne({ _id: 1 }, { $inc: { score: 20 } })\ndb.results.findOne({ _id: 1 })',
      run: true,
      expectError: true
    },
    {
      h: '7. Validation levels and actions',
      t: "validationLevel decides which writes are checked. strict (the default) checks every insert and update. moderate checks inserts and updates to documents that are already valid, but lets you keep updating documents that were invalid before the rule existed. That allows old data to be fixed gradually.\n\nvalidationAction decides what happens on failure. error (the default) rejects the write. warn accepts it and writes a warning to the server log, which lets you measure how much bad data your applications still produce before you switch to error.",
      code: 'use m10\ndb.people.insertMany([ { _id: 1, name: "Asha", age: 20 }, { _id: 2, name: "Old record" } ])\ndb.runCommand({ collMod: "people", validator: { $jsonSchema: { required: ["name", "age"] } }, validationLevel: "moderate" })\ndb.people.updateOne({ _id: 2 }, { $set: { note: "imported" } })\ndb.people.updateOne({ _id: 1 }, { $unset: { age: "" } })',
      run: true,
      expectError: true
    },
    {
      h: '8. Finding documents that break the rules',
      t: "Before you switch a rule to strict, find out how much existing data breaks it. $jsonSchema also works as a query operator, so { $nor: [ { $jsonSchema: schema } ] } finds every document that does not match. Fix those documents, then tighten the validator.\n\nKeep the schema in a variable so the query and the validator are guaranteed to use exactly the same rules.",
      code: 'use m10\ndb.members.insertMany([\n  { _id: 1, name: "Asha", email: "asha@example.com" },\n  { _id: 2, name: "Dev" },\n  { _id: 3, name: 42, email: "x@example.com" }\n])\nconst schema = { bsonType: "object", required: ["name", "email"], properties: { name: { bsonType: "string" } } }\ndb.members.find({ $nor: [ { $jsonSchema: schema } ] })\ndb.members.countDocuments({ $jsonSchema: schema })',
      run: true
    },
    {
      h: '9. Validation and unique indexes work together',
      t: "A validator looks at one document at a time. It can require an email, but it cannot know whether another document already uses the same email. Uniqueness across documents is enforced by a unique index (Module 06). Real collections usually need both: the validator for shape and values, the index for uniqueness.\n\nIn the example the validator accepts the second user (the document itself is fine), but the unique index rejects the duplicate email.",
      code: 'use m10\ndb.createCollection("users", { validator: { $jsonSchema: { required: ["email"], properties: { email: { bsonType: "string" } } } } })\ndb.users.createIndex({ email: 1 }, { unique: true })\ndb.users.insertOne({ email: "asha@example.com" })\ndb.users.insertOne({ email: "asha@example.com" })',
      run: true,
      expectError: true
    },
    {
      h: '10. Reading the current validator',
      t: "db.getCollectionInfos({ name: \"...\" }) returns the collection's options, including the validator, level and action. Check it before changing rules, and store validators in your project's source code (for example in a migration script) so every environment gets the same rules.",
      code: 'use m10\ndb.createCollection("tags", { validator: { $jsonSchema: { required: ["label"] } }, validationAction: "warn" })\ndb.getCollectionInfos({ name: "tags" })[0].options',
      run: true
    },
    {
      h: '11. Rolling out validation safely',
      t: "Adding strict validation to a busy collection in one step can break production: an old app version or a forgotten script starts failing. Roll it out in stages, and keep the validator under version control like the rest of your code.\n\nAdministrators can bypass validation for special maintenance with bypassDocumentValidation, which requires a specific privilege. Treat it as an emergency tool, never as part of normal application code.",
      b: [
        '1. Write the schema and count invalid documents with $nor + $jsonSchema.',
        '2. Add the validator with validationAction: "warn" and watch the server log.',
        '3. Fix the applications that produce warnings, and clean the old data.',
        '4. Switch to validationLevel: "moderate" with action "error".',
        '5. When no invalid documents remain, switch to "strict".',
        '6. Keep every change to the validator in a reviewed migration script.'
      ]
    },
    {
      h: '12. Validation in the application too',
      t: "Server-side validation protects the data; application-side validation helps the user. Your API should check input and return friendly messages (\"Age must be at least 13\") before the write reaches the database, and convert values to the right types (a form sends \"21\" as text). The database validator then catches anything the application missed.\n\nIn Node.js projects, libraries such as Zod or Joi validate request bodies, and Mongoose schemas add application-level rules. In Python, Pydantic plays the same role. Module 13 builds this into a REST API.",
      b: [
        'Application: friendly messages, type conversion, business rules that need other data.',
        'Database validator: last line of defense for every client, script and tool.',
        'Unique index: uniqueness across documents.',
        'Transactions (Module 11): consistency across several documents.'
      ]
    }
  ],
  lab: {
    title: 'Lab: Protect a quiz attempts collection',
    steps: [
      ['Create the attempts collection with rules for learner, course, score and status.', 'use m10\ndb.createCollection("attempts", { validator: { $jsonSchema: {\n  bsonType: "object",\n  required: ["learnerId", "courseId", "score", "status"],\n  properties: {\n    learnerId: { bsonType: "string" },\n    courseId: { bsonType: "string" },\n    score: { bsonType: "int", minimum: 0, maximum: 100 },\n    status: { enum: ["started", "submitted", "graded"] }\n  }\n} } })\ndb.attempts.insertOne({ learnerId: "s1", courseId: "mdb", score: 80, status: "graded" })', 'The valid attempt is accepted.', true],
      ['Try a score above 100 and an unknown status.', 'use m10\ndb.createCollection("attempts", { validator: { $jsonSchema: { required: ["score", "status"], properties: { score: { bsonType: "int", minimum: 0, maximum: 100 } , status: { enum: ["started", "submitted", "graded"] } } } } })\ndb.attempts.insertOne({ learnerId: "s1", courseId: "mdb", score: 120, status: "graded" })', 'The write is rejected; nothing is stored.', false],
      ['Add a rule to an existing collection that already contains bad data, without breaking old documents.', 'use m10\ndb.legacy.insertMany([ { _id: 1, score: 50 }, { _id: 2, score: "high" } ])\ndb.runCommand({ collMod: "legacy", validator: { $jsonSchema: { properties: { score: { bsonType: "int" } } } }, validationLevel: "moderate" })\ndb.legacy.find({ $nor: [ { $jsonSchema: { properties: { score: { bsonType: "int" } } } } ] })', 'moderate keeps the old document editable while you fix it; the query lists what needs fixing.', true],
      ['Fix the bad document so it passes the rule.', 'use m10\ndb.legacy.insertOne({ _id: 2, score: "high" })\ndb.runCommand({ collMod: "legacy", validator: { $jsonSchema: { properties: { score: { bsonType: "int" } } } }, validationLevel: "moderate" })\ndb.legacy.updateOne({ _id: 2 }, { $set: { score: 90 } })\ndb.legacy.findOne({ _id: 2 })', 'After the fix the document is valid, and from now on the rule protects it.', true]
    ]
  },
  examples: [
    {
      title: 'Allow either an int or a long',
      code: 'use m10\ndb.createCollection("counters", { validator: { $jsonSchema: { properties: { value: { bsonType: ["int", "long"] } } } } })\ndb.counters.insertOne({ value: 10 })\ndb.counters.insertOne({ value: NumberLong("9000000000") })\ndb.counters.insertOne({ value: 1.5 })',
      run: true,
      expectError: true,
      explanation: 'An array of types allows any of them. 1.5 is a double, so it is rejected.'
    },
    {
      title: 'Require a non-empty array of unique tags',
      code: 'use m10\ndb.createCollection("posts", { validator: { $jsonSchema: { required: ["tags"], properties: { tags: { bsonType: "array", minItems: 1, uniqueItems: true, items: { bsonType: "string" } } } } } })\ndb.posts.insertOne({ tags: ["mongodb", "nosql"] })\ndb.posts.insertOne({ tags: ["mongodb", "mongodb"] })',
      run: true,
      expectError: true,
      explanation: 'uniqueItems rejects arrays that contain the same value twice.'
    },
    {
      title: 'A warn-only validator accepts bad documents',
      code: 'use m10\ndb.createCollection("logs", { validator: { $jsonSchema: { required: ["level"] } }, validationAction: "warn" })\ndb.logs.insertOne({ message: "no level here" })\ndb.logs.countDocuments()',
      run: true,
      explanation: 'With action warn the write succeeds; on a real server a warning is written to the log so you can find the client that sent it.'
    },
    {
      title: 'Discount must not exceed price',
      code: 'use m10\ndb.createCollection("offers", { validator: { $expr: { $lte: ["$discount", "$price"] } } })\ndb.offers.insertOne({ item: "Course", price: 399, discount: 100 })\ndb.offers.insertOne({ item: "Course", price: 299, discount: 300 })',
      run: true,
      expectError: true,
      explanation: 'A validator can be just a query expression, without $jsonSchema.'
    }
  ],
  best: [
    'Validate on the server for every collection that matters.',
    'Use enum for status-like fields so spelling stays consistent.',
    'Keep the schema in source control and apply changes through migration scripts.',
    'Roll out new rules with warn, then moderate, then strict.',
    'Use a unique index for uniqueness; validators only see one document.',
    'Also validate in the application for friendly error messages.'
  ],
  mistakes: [
    'Using additionalProperties: false without listing _id, so every insert fails.',
    'Switching an old, messy collection straight to strict validation in production.',
    'Expecting a validator to prevent duplicate emails.',
    'Requiring bsonType "int" while some clients send doubles such as 85.0.',
    'Leaving validators only in someone\'s shell history instead of in code.'
  ],
  exercise: 'Write a $jsonSchema validator for a products collection: name (string, 2 to 100 characters), price (int or long, at least 0, in paise), category (one of five values you choose), tags (array of up to 10 unique strings) and dimensions (object with width and height as numbers). Add a cross-field rule that salePrice, if present, is lower than price.',
  mini: 'In the Practice Lab, create a collection whose documents must have a mobile number of exactly 10 digits, then insert one valid and one invalid document.',
  takeaways: [
    'Validators run on the server for every insert and update from every client.',
    '$jsonSchema enforces required fields, types, ranges, enums, patterns, nested objects and arrays.',
    'Query operators and $expr add cross-field rules.',
    'Levels (strict, moderate) and actions (error, warn) allow gradual rollout.',
    'collMod changes validators; $nor + $jsonSchema finds invalid documents.',
    'Validation checks shape; unique indexes check uniqueness.'
  ],
  quickRef: [
    'createCollection("c", { validator: { $jsonSchema: { bsonType: "object", required: [...], properties: {...} } } })',
    'bsonType · minimum · maximum · enum · pattern · minLength · items · minItems · uniqueItems',
    'additionalProperties: false (list _id!) · validator: { $expr: { $gt: ["$end", "$start"] } }',
    'db.runCommand({ collMod: "c", validator, validationLevel: "moderate", validationAction: "warn" })',
    'db.c.find({ $nor: [ { $jsonSchema: schema } ] }) · db.getCollectionInfos({ name: "c" })'
  ],
  refs: [
    ['Schema validation', 'https://www.mongodb.com/docs/manual/core/schema-validation/'],
    ['Specify JSON Schema validation', 'https://www.mongodb.com/docs/manual/core/schema-validation/specify-json-schema/'],
    ['$jsonSchema', 'https://www.mongodb.com/docs/manual/reference/operator/query/jsonSchema/'],
    ['Specify validation level for existing documents', 'https://www.mongodb.com/docs/manual/core/schema-validation/specify-validation-level/'],
    ['collMod', 'https://www.mongodb.com/docs/manual/reference/command/collMod/']
  ],
  quiz: [
    ['Which keyword lists the fields a document must contain?', ['properties', 'required', 'enum', 'bsonType'], 1, 'required is an array of field names that must be present.'],
    ['What does validationAction: "warn" do with an invalid write?', ['Rejects it', 'Accepts it and logs a warning', 'Deletes the document', 'Stops the server'], 1, 'warn is useful for measuring bad writes before enforcing.'],
    ['Why can additionalProperties: false make every insert fail?', ['It disables indexes', '_id is an extra field unless it is listed in properties', 'It requires transactions', 'It only works with arrays'], 1, 'MongoDB adds _id to every document.'],
    ['Can a validator stop two users from having the same email?', ['Yes, with required', 'No, that needs a unique index', 'Yes, with enum', 'Yes, with pattern'], 1, 'Validators see one document; uniqueness is across documents.'],
    ['What does validationLevel: "moderate" allow?', ['Invalid inserts', 'Updates to documents that were already invalid before the rule', 'Skipping all updates', 'Deleting validators'], 1, 'Old invalid documents can still be updated while you fix them.']
  ],

  skills: ['Write $jsonSchema validators', 'Enforce types, ranges and enums', 'Add cross-field rules', 'Roll out validation safely'],
  prereq: ['Module 02: BSON types', 'Module 06: unique indexes'],
  analogy: 'A validator is like the security check at an airport. It does not matter which airline (application) you fly with; every passenger (document) passes the same check. Some rules are about you alone (your ticket, your bag size), like a validator. Making sure no two people have the same seat is a different system, like a unique index.',
  why: 'Bad data is expensive: broken reports, failed payments and support tickets. Companies expect developers to protect data at the database level, and interviewers ask how you would keep a flexible schema consistent.',
  workflow: {
    title: 'Introducing validation to a live collection',
    nodes: [
      ['define', 'Define', 'Write the schema from real requirements', 'required, types, enums', 'Schema', 'Start from what the application truly needs.'],
      ['measure', 'Measure', 'Count documents that break it', '$nor + $jsonSchema', 'Bad-data report', 'Know the size of the problem first.'],
      ['warn', 'Warn', 'Add the validator in warn mode', 'validationAction: "warn"', 'Log of bad writes', 'Find the clients that still send bad data.'],
      ['fix', 'Fix', 'Fix applications and old data', 'pipeline updates', 'Clean writes', 'Stop new bad data and repair the old.'],
      ['moderate', 'Moderate', 'Reject bad writes to valid documents', 'level moderate, action error', 'Protected data', 'New and valid data is now protected.'],
      ['strict', 'Strict', 'Enforce on everything', 'level strict', 'Fully validated', 'Once old data is clean, every write is checked.']
    ],
    explanation: 'Validation is introduced gradually: measure, warn, fix, then enforce. This protects data without breaking applications that are still sending imperfect writes.'
  },
  caseStudy: {
    title: 'Enforcing score boundaries in an exam system',
    problem: 'Students saw scores of 105 percent and -5 percent on their results page after a grading script bug.',
    data: 'attempts: { learnerId, courseId, score, status }. Scores were written by three services: the web app, a mobile app and a regrading script.',
    steps: ['The team counted invalid attempts with { $nor: [ { $jsonSchema: { properties: { score: { minimum: 0, maximum: 100 } } } } ] } and found 212.', 'They added the validator with validationAction "warn" for a week and traced warnings to the regrading script.', 'They fixed the script, corrected the 212 attempts from the source answers, and switched to strict with action error.', 'They added a test that tries to save a score of 101 and expects "Document failed validation".'],
    result: 'No invalid score has been stored since, and the next buggy script failed loudly in testing instead of reaching students.',
    limitations: 'Validation cannot tell whether a valid score is the correct score; the grading logic still needs its own tests.'
  },
  exercises: [
    { title: 'Pick the keyword', objective: 'Choose a validation keyword.', problem: 'Status must be exactly one of "pending", "paid" or "cancelled". Which keyword enforces this?', options: ['pattern', 'enum', 'required', 'minLength'], answer: 1, hints: ['A list of allowed values.'], solution: ['status: { enum: ["pending", "paid", "cancelled"] }'], explanation: 'enum rejects any value not in the list, including different capitalization.' },
    { title: 'Count the failures', objective: 'Predict validation results.', problem: 'In section 2, four account inserts are attempted. How many are rejected?', answer: 3, hints: ['One is valid.'], solution: ['Bad email, age 9 and plan "gold" are rejected: 3.'], explanation: 'Each bad insert breaks a different rule.' },
    { title: 'Score after updates', objective: 'Trace updates under validation.', problem: 'A result has score 70 and the rule allows 0 to 100. The updates $inc 50 (rejected) and then $inc 20 run. What is the final score?', answer: 90, hints: ['A rejected update changes nothing.'], solution: ['70 + 20 = 90'], explanation: 'The rejected update leaves the document unchanged.' },
    { title: 'Change the rules', type: 'Short answer', objective: 'Recall the command.', problem: 'Which command adds or changes the validator of an existing collection?', accept: ['collMod', 'collmod', 'db.runCommand({ collMod })', 'runCommand collMod'], keywords: ['collmod'], hints: ['It modifies a collection.'], solution: ['collMod, run with db.runCommand({ collMod: "name", validator: {...} })'], explanation: 'collMod can also change validationLevel and validationAction.' }
  ],
  checks: [
    ['When is a validator checked?', ['Only on insert', 'On inserts and updates', 'Only when you call validate()', 'Only on find'], 1, 'Updates are validated against the resulting document.'],
    ['How do you find existing documents that break a schema?', ['db.c.validate()', 'db.c.find({ $nor: [ { $jsonSchema: schema } ] })', 'db.c.find({ invalid: true })', 'It is not possible'], 1, '$jsonSchema works as a query operator too.'],
    ['Which layer should give users friendly error messages?', ['The database validator', 'The application', 'The index', 'The driver only'], 1, 'The database protects data; the application explains problems to users.']
  ],
  cheat: ['validator: { $jsonSchema: { bsonType, required, properties } }', 'minimum · maximum · enum · pattern · minLength · items · minItems · uniqueItems', 'additionalProperties: false → list _id', 'levels: strict / moderate · actions: error / warn', 'collMod · $nor + $jsonSchema · unique index for uniqueness'],
  next: 'Module 11 covers consistency and scale: multi-document transactions, replica sets and elections, read and write concerns, read preferences, optimistic concurrency, change streams, and sharding with good shard keys.'
};
