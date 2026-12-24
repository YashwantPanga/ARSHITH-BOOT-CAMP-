// Builds the PostgreSQL course (15 modules) from the compact module files m01.js … m15.js into the same
// shape as the other courses: module reading material + quiz, the lesson enrichment (concept workflow,
// exercises, knowledge checks) and the course record with projects and final exam.
// All lesson text is written by CodeLekho for this course.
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

export const POSTGRES_COURSE_ID = 'postgresql';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const POSTGRES_CONTENT_VERSION = '2026-12-24.1';

const SOURCES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `pg-mod-${n}`;

/** Moves the correct option to `target`, keeping the other options in their order. */
function placeAnswer(options, correct, target) {
  const right = options[correct];
  const rest = options.filter((_, i) => i !== correct);
  rest.splice(target, 0, right);
  return [rest, target];
}

const table = (t) => (t ? { headers: t[0], rows: t.slice(1) } : undefined);
/**
 * Only code marked `run: true` gets a "Try it" button: it is plain SQL that runs unchanged on the
 * Practice Lab sample database (scripts/verify-postgres.mjs checks every one). Other code is
 * PostgreSQL-specific (or shell, YAML, Python) and is shown for reading and for your own server.
 */
const runnable = (x) => x.run === true && (x.lang || 'sql') === 'sql';
const isShell = (code) => /^\s*(\$ |#|sudo |psql |pg_|createdb |docker |brew |net |pgbackrest |patronictl |vacuumdb |pgbadger |aws |flyway )/m.test(code || '');
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

function quizQuestion(q, i, n, prefix = `pg${n}-q`) {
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
    sections: (s.sections || []).map((x) => clean({
      heading: x.h, text: x.t, bulletPoints: x.b, table: table(x.table), note: x.note,
      code: x.code, language: x.code ? (x.lang || 'sql') : undefined, run: x.code && !runnable(x) ? false : undefined, output: x.out
    })),
    tutorials: s.lab ? [{
      title: s.lab.title,
      steps: s.lab.steps.map(([instruction, code, explanation], i) => clean({ step: i + 1, instruction, code, explanation, language: code ? (isShell(code) ? 'bash' : 'sql') : undefined, run: code ? false : undefined }))
    }] : undefined,
    codeExamples: (s.examples || []).map((e) => clean({ title: e.title, language: e.lang || 'sql', code: e.code, output: e.out, explanation: e.explanation, run: runnable(e) ? undefined : false })),
    bestPractices: s.best,
    commonMistakes: s.mistakes,
    practiceExercise: s.exercise,
    miniTask: s.mini,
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
      id: `quiz-pg-mod-${n}`,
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
    // SQL practice exercises (CODING) come after the others, so existing exercise ids never change
    exercises: [...(s.exercises || []), ...(CODING[n] || [])].map((e, i) => {
      const base = { id: `pg${n}-e${i + 1}`, difficulty: e.difficulty || 'Beginner', title: e.title, objective: e.objective, problem: e.problem, hints: e.hints || [], solution: Array.isArray(e.solution) ? e.solution : [], explanation: e.explanation, mistakes: e.mistakes || [], challenge: e.challenge };
      if (e.starter) return clean({ ...base, type: 'SQL query writing', language: 'sql', starterCode: e.starter, solutionCode: e.solution, check: { type: 'rows', ordered: e.ordered !== false, rows: e.rows } });
      if (e.options) {
        const [options, answer] = placeAnswer(e.options, e.answer, (i * 3 + n + 2) % 4);
        return clean({ ...base, type: e.type || 'Multiple choice', options, check: { type: 'mcq', answer } });
      }
      if (typeof e.answer === 'number') return clean({ ...base, type: e.type || 'Numerical calculation', check: { type: 'numeric', answer: e.answer, tolerance: e.tolerance || 0 } });
      return clean({ ...base, type: e.type || 'Short answer', check: { type: 'text', accept: e.accept } });
    }),
    knowledgeCheck: (s.checks || []).map(([question, rawOptions, rawAnswer, explanation], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawAnswer, (i * 3 + n + 1) % 4);
      return { id: `pg${n}-k${i + 1}`, question, options, answer, explanation };
    }),
    cheatSheet: s.cheat,
    references: (s.refs || []).map(([title, url]) => ({ title, url, publisher: new URL(url).hostname.replace(/^www\./, '') })),
    next: s.next
  });
}

export const POSTGRES_MODULES = SOURCES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const POSTGRES_ENRICHMENT = Object.fromEntries(SOURCES.map((s) => [modId(s.n), buildEnrichment(s)]));

const paperQuestions = (paper, letter, p) => paper.questions.map((q, i) => {
  const [questionText, rawOptions, rawCorrect, explanation, mod] = q;
  // spread the correct answers evenly over A–D (each block of 4 questions uses every position once)
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + p * 2 + 1) % 4);
  return { id: `pg-set-${letter}-${i + 1}`, questionNumber: i + 1, topic: `Module ${pad(mod)}: ${SOURCES[mod - 1].title}`, questionText, codeSnippet: null, options, correctAnswer, explanation };
});

const papers = PAPERS.map((p, i) => {
  const letter = 'abcd'[i];
  return {
    id: `qp-pg-set-${letter}`,
    paperCode: `CL-PG-QP0${i + 1}`,
    title: `Paper ${i + 1}: ${p.title}`,
    subtitle: p.subtitle,
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: paperQuestions(p, letter, i)
  };
});

/** The full course record as stored in the database. */
export function buildPostgresCourse() {
  return {
    id: POSTGRES_COURSE_ID,
    title: 'PostgreSQL',
    slug: POSTGRES_COURSE_ID,
    category: 'PostgreSQL',
    level: 'Beginner to Job Ready',
    duration: '60 hours',
    rating: 4.8,
    studentsCount: '6.4k',
    studentsNumeric: 6400,
    price: 0,
    isFree: false,
    bestseller: false,
    progress: 0,
    status: 'published',
    featured: true,
    certificateAvailable: true,
    sequentialLearning: true,
    iconBg: 'bg-sky-50 border-2 border-sky-200 text-sky-800',
    iconType: 'postgres',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/postgresql/CodeLekho-PostgreSQL-Course.pdf',
    thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1600&q=90',
    shortDescription: 'Learn PostgreSQL from your first query to design, advanced SQL, performance tuning, security, backups and high availability, with practice in every module.',
    description: 'A 15-module, job-focused PostgreSQL program that starts from zero: what databases are, installing PostgreSQL and using psql, data types and keys, database design and normalization, core and advanced SQL (joins, CTEs, window functions, JSONB, full text search), constraints, indexes and query tuning, views and materialized views, functions and triggers, transactions and concurrency, administration, security, backup, replication and high availability, ending with real projects and interview preparation.',
    instructor: { name: 'CodeLekho Database Mentors', role: 'Database engineers and educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['SQL', 'PostgreSQL & psql', 'Database design', 'Normalization', 'Joins, CTEs & window functions', 'JSONB & full text search', 'Constraints & data integrity', 'Indexes & query tuning', 'PL/pgSQL & triggers', 'Transactions & MVCC', 'Security & RLS', 'Backup, replication & HA'],
    whatYouWillLearn: [
      'Explain how PostgreSQL works and set it up with psql, pgAdmin and Docker',
      'Choose the right data types, keys and schemas, and handle NULL correctly',
      'Design normalized databases from real requirements with ER diagrams',
      'Write everyday SQL: filtering, grouping, UPSERT, MERGE, COPY and set operations',
      'Answer hard questions with joins, subqueries, CTEs, recursion and window functions',
      'Protect data quality with constraints, domains and exclusion constraints',
      'Make queries fast with the right indexes and by reading EXPLAIN ANALYZE',
      'Build reporting layers with views, materialized views and CTEs',
      'Write PL/pgSQL functions, procedures and audit triggers',
      'Use transactions, isolation levels and locks safely under concurrency',
      'Administer, monitor and secure PostgreSQL with roles, TLS and row-level security',
      'Back up, restore, replicate and design high availability, then apply it in real projects'
    ],
    modules: POSTGRES_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'pg-final-test',
      title: 'PostgreSQL Certification Exam (4 Paper Sets)',
      description: 'A proctored exam covering all 15 modules: databases and setup, data types and design, core and advanced SQL, constraints, indexes and tuning, views, functions and triggers, transactions and concurrency, administration, security, backup and replication, and real-world practice.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: POSTGRES_CONTENT_VERSION
  };
}
