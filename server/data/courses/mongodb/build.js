// Builds the MongoDB course (15 modules) from the compact module files m01.js … m15.js into the same
// shape as the other courses: module reading material + quiz, the lesson enrichment (concept workflow,
// exercises, knowledge checks) and the course record with projects and final exam.
// All lesson text is written by CodeLekho for this course.
//
// Code marked `run: true` runs in the Practice Lab's MongoDB shell (shared/miniMongo.js). Its output is
// not typed by hand: scripts/gen-mongodb-outputs.mjs runs every such example and stores the exact output
// in outputs.js, and scripts/verify-mongodb.mjs checks that the two still agree.
import m01 from './m01.js';
import m02 from './m02.js';
import m03 from './m03.js';
import m04 from './m04.js';
import m05 from './m05.js';
import m06 from './m06.js';
import m07 from './m07.js';
import m08 from './m08.js';
import m09 from './m09.js';
import m10 from './m10.js';
import m11 from './m11.js';
import m12 from './m12.js';
import m13 from './m13.js';
import m14 from './m14.js';
import m15 from './m15.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';
import { PAPERS } from './final-test.js';
import { CODING } from './coding.js';
import { OUTPUTS } from './outputs.js';

export const MONGODB_COURSE_ID = 'mongodb';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const MONGODB_CONTENT_VERSION = '2026-12-24.1';

const SOURCES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `mdb-mod-${n}`;

/** Moves the correct option to `target`, keeping the other options in their order. */
function placeAnswer(options, correct, target) {
  const right = options[correct];
  const rest = options.filter((_, i) => i !== correct);
  rest.splice(target, 0, right);
  return [rest, target];
}

const table = (t) => (t ? { headers: t[0], rows: t.slice(1) } : undefined);
/** Only code marked `run: true` gets a "Try it" button; everything else is for reading or your own server. */
const runnable = (x) => x.run === true && (x.lang || 'mongodb') === 'mongodb';
const out = (key, x) => (runnable(x) ? OUTPUTS[key] : x.out);
const stepLang = (code) => {
  if (/^\s*(\$ |#|sudo |mongod |mongosh |mongodump |mongorestore |mongoexport |docker |brew |pip |python |npm |mkdir |curl |export |source )/m.test(code)) return 'bash';
  if (/^\s*(import \w|from \w+ import|def |print\()/m.test(code) && !/\bdb\.\w+\.\w+\(/.test(code)) return 'python';
  if (/\bawait\b|^\s*app\.|require\(/m.test(code)) return 'javascript';
  return 'mongodb';
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

function quizQuestion(q, i, n, prefix = `mdb${n}-q`) {
  const [questionText, rawOptions, rawCorrect, explanation] = q;
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + n) % 4);
  return { id: `${prefix}${i + 1}`, questionNumber: i + 1, topic: `Module ${pad(n)} Concept Check`, questionText, codeSnippet: null, options, correctAnswer, explanation };
}

function buildModule(s) {
  const n = s.n;
  const readingMaterial = clean({
    introduction: s.intro,
    objectives: s.objectives,
    terminology: (s.terms || []).map(([term, definition]) => ({ term, definition })),
    diagram: s.ascii ? { title: s.diagramTitle || `${s.title}: the big picture`, ascii: s.ascii, explanation: s.diagramExplain || '' } : undefined,
    sections: (s.sections || []).map((x, i) => clean({
      heading: x.h, text: x.t, bulletPoints: x.b, table: table(x.table), note: x.note,
      code: x.code, language: x.code ? (x.lang || 'mongodb') : undefined, run: x.code && !runnable(x) ? false : undefined, output: x.code ? out(`${n}:s${i}`, x) : undefined
    })),
    tutorials: s.lab ? [{
      title: s.lab.title,
      steps: s.lab.steps.map(([instruction, code, explanation, canRun], i) => {
        const language = code ? stepLang(code) : undefined;
        return clean({ step: i + 1, instruction, code: code || undefined, explanation, language, run: code && !(canRun === true && language === 'mongodb') ? false : undefined });
      })
    }] : undefined,
    codeExamples: (s.examples || []).map((e, i) => clean({ title: e.title, language: e.lang || 'mongodb', code: e.code, output: out(`${n}:x${i}`, e), explanation: e.explanation, run: runnable(e) ? undefined : false })),
    bestPractices: s.best,
    commonMistakes: s.mistakes,
    practiceExercise: s.exercise ? { title: 'Design and practice exercise', problem: s.exercise, starterCode: `use m${pad(n)}\n// Try your design here: insert a few sample documents, then query them.\n` } : undefined,
    miniTask: s.mini ? { title: 'Try it in the Practice Lab', objective: s.mini } : undefined,
    keyTakeaways: s.takeaways,
    summary: { takeaways: s.takeaways, quickReference: s.quickRef || [] },
    references: (s.refs || []).map(([title, url]) => ({ title, url }))
  });
  return {
    id: modId(n),
    title: `Module ${pad(n)} – ${s.title}`,
    description: s.description,
    order: n,
    completed: false,
    published: true,
    readingMaterial,
    quiz: {
      id: `quiz-mdb-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.quiz.map((q, i) => quizQuestion(q, i, n))
    }
  };
}

function buildEnrichment(s) {
  const n = s.n;
  const wf = s.workflow;
  const nodes = wf.nodes.map(([id, label, detail, input, output, explain]) => clean({ id, label, detail, input, output, explain }));
  const theory = s.exercises || [];
  return clean({
    skills: s.skills,
    prerequisites: s.prereq,
    intuition: { analogy: s.analogy, whyItMatters: s.why },
    workflow: {
      title: wf.title,
      nodes,
      edges: wf.edges || nodes.slice(1).map((x, i) => ({ from: nodes[i].id, to: x.id })),
      explanation: wf.explanation
    },
    caseStudy: s.caseStudy,
    // MongoDB coding exercises (CODING) come after the theory ones, so existing exercise ids never change
    exercises: [...theory, ...(CODING[n] || []).map((e, k) => ({ ...e, codingIndex: k }))].map((e, i) => {
      const base = { id: `mdb${n}-e${i + 1}`, difficulty: e.difficulty || 'Beginner', title: e.title, objective: e.objective, problem: e.problem, hints: e.hints || [], solution: Array.isArray(e.solution) ? e.solution : [], explanation: e.explanation, mistakes: e.mistakes || [], challenge: e.challenge };
      if (e.starter !== undefined) {
        const expectedOutput = OUTPUTS[`${n}:c${e.codingIndex}`];
        return clean({ ...base, difficulty: e.difficulty || (e.codingIndex === 0 ? 'Beginner' : 'Intermediate'), type: 'MongoDB query writing', language: 'mongodb', starterCode: e.starter, solutionCode: e.solution, solution: [], expectedOutput, check: { type: 'output', expectedOutput } });
      }
      if (e.options) {
        const [options, answer] = placeAnswer(e.options, e.answer, (i * 3 + n + 2) % 4);
        return clean({ ...base, type: e.type || 'Multiple choice', options, check: { type: 'mcq', answer } });
      }
      if (typeof e.answer === 'number') return clean({ ...base, type: e.type || 'Numerical calculation', check: { type: 'numeric', answer: e.answer, tolerance: e.tolerance || 0 } });
      return clean({ ...base, type: e.type || 'Short answer', check: { type: 'text', accept: e.accept, keywords: e.keywords } });
    }),
    knowledgeCheck: (s.checks || []).map(([question, rawOptions, rawAnswer, explanation], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawAnswer, (i * 3 + n + 1) % 4);
      return { id: `mdb${n}-k${i + 1}`, question, options, answer, explanation };
    }),
    cheatSheet: s.cheat,
    references: (s.refs || []).map(([title, url]) => ({ title, url, publisher: new URL(url).hostname.replace(/^www\./, '') })),
    next: s.next
  });
}

export const MONGODB_MODULES = SOURCES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const MONGODB_ENRICHMENT = Object.fromEntries(SOURCES.map((s) => [modId(s.n), buildEnrichment(s)]));

const paperQuestions = (paper, letter, p) => paper.questions.map((q, i) => {
  const [questionText, rawOptions, rawCorrect, explanation, mod] = q;
  // spread the correct answers evenly over A–D (each block of 4 questions uses every position once)
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + p * 2 + 1) % 4);
  return { id: `mdb-set-${letter}-${i + 1}`, questionNumber: i + 1, topic: `Module ${pad(mod)}: ${SOURCES[mod - 1].title}`, questionText, codeSnippet: null, options, correctAnswer, explanation };
});

const papers = PAPERS.map((p, i) => {
  const letter = 'abcd'[i];
  return {
    id: `qp-mdb-set-${letter}`,
    paperCode: `CL-MDB-QP0${i + 1}`,
    title: `Paper ${i + 1}: ${p.title}`,
    subtitle: p.subtitle,
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: paperQuestions(p, letter, i)
  };
});

const projects = PROJECTS.map((pr) => ({ ...pr, expectedOutput: OUTPUTS[`p:${pr.projectNumber}`] }));

/** The full course record as stored in the database. */
export function buildMongodbCourse() {
  return {
    id: MONGODB_COURSE_ID,
    title: 'MongoDB',
    slug: MONGODB_COURSE_ID,
    category: 'MongoDB',
    level: 'Beginner to Job Ready',
    duration: '60 hours',
    rating: 4.8,
    studentsCount: '5.8k',
    studentsNumeric: 5800,
    price: 0,
    isFree: false,
    bestseller: false,
    progress: 0,
    status: 'published',
    featured: true,
    certificateAvailable: true,
    sequentialLearning: true,
    iconBg: 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800',
    iconType: 'mongodb',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/mongodb/CodeLekho-MongoDB-Course.pdf',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=90',
    shortDescription: 'Learn MongoDB 8.0 from your first document to indexes, aggregation, data modeling, transactions, drivers, APIs and security, with a runnable MongoDB shell in every lesson.',
    description: 'A 15-module, job-focused MongoDB program that starts from zero: the document model and BSON, creating and querying data, query operators, updates and bulk writes, indexes and explain plans, aggregation pipelines and window functions, data modeling patterns, schema validation, transactions, replication and sharding, Python, Node.js and Java drivers, REST APIs, security, backups and Atlas Search, ending with a learning platform capstone and interview preparation. Every runnable example works in the in-browser MongoDB shell on a sample bookstore database.',
    instructor: { name: 'CodeLekho Database Mentors', role: 'Database engineers and educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['MongoDB & mongosh', 'Document modeling', 'BSON data types', 'CRUD & query operators', 'Indexes & explain plans', 'Aggregation pipelines', 'Window functions & reporting', 'Schema validation', 'Transactions & replica sets', 'Sharding', 'Python, Node.js & Java drivers', 'Security & Atlas'],
    whatYouWillLearn: [
      'Explain the document model and decide when MongoDB is the right database',
      'Choose correct BSON types for text, numbers, money, dates and ids',
      'Create, read, update and delete data with filters, projections and pagination',
      'Write precise queries with comparison, logical and array operators',
      'Make queries fast with compound indexes, the ESR rule and explain()',
      'Build reports with aggregation pipelines, $lookup and window functions',
      'Design schemas with embedding, references and proven patterns',
      'Protect data with schema validation, unique indexes and idempotent writes',
      'Use transactions, replica sets, write concerns and sharding correctly',
      'Connect from Python, Node.js and Java and build a REST API on MongoDB',
      'Secure, back up and monitor MongoDB, and use Atlas Search and Vector Search',
      'Build a complete learning platform data layer and prepare for interviews'
    ],
    modules: MONGODB_MODULES,
    projects,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'mdb-final-test',
      title: 'MongoDB Certification Exam (4 Paper Sets)',
      description: 'A proctored exam covering all 15 modules: the document model and BSON, CRUD and query operators, updates, indexes, aggregation and reporting, data modeling, validation, transactions, replication and sharding, drivers, APIs, security, operations and real-world design.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: MONGODB_CONTENT_VERSION
  };
}
