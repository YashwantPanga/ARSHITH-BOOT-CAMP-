// Builds the Microsoft Excel course (15 modules) from notes.js, which holds the text of the 15 Excel Master
// Course PDFs. Each module has 10 questions: 1-5 are the graded quiz, 6-8 the self-check and 9-10 the
// practice exercises. The six exam papers share out the 150 questions.
import { NOTES } from './notes.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';

export const EXCEL_COURSE_ID = 'microsoft-excel';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const EXCEL_CONTENT_VERSION = '2026-12-31.1';

const QUIZ_SIZE = 5;
const REFS = [{ title: 'Excel help & learning', url: 'https://support.microsoft.com/excel' }];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `xl-mod-${n}`;
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)));

/** Moves the correct option to `target`, keeping the other options in their order. */
function placeAnswer(options, correct, target) {
  const right = options[correct];
  const rest = options.filter((_, i) => i !== correct);
  rest.splice(target, 0, right);
  return [rest, target];
}
const why = (options, correct, note) => note || `Correct answer: ${options[correct]}`;

function question([questionText, rawOptions, rawCorrect, note], id, questionNumber, topic, target) {
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, target);
  return { id, questionNumber, topic, questionText, codeSnippet: null, options, correctAnswer, explanation: why(rawOptions, rawCorrect, note) };
}

/** Text version of the chapter list: one box per chapter, joined by arrows. */
function boxes(titles) {
  const w = Math.max(...titles.map((t) => t.length)) + 4;
  const line = `+${'-'.repeat(w)}+`;
  const gap = ' '.repeat(Math.floor(w / 2) + 1);
  return titles.map((t) => `${line}\n|  ${t.padEnd(w - 2)}|\n${line}`).join(`\n${gap}|\n${gap}v\n`);
}

const intro = (l) => l.b.find((b) => b[0] === 'p')?.[1] || l.t;
const firstSentence = (t) => t.split(/(?<=[.!?])\s/)[0];
/** Evenly spread choice of at most `max` items, first and last included. */
const spread = (list, max) => (list.length <= max ? list : Array.from({ length: max }, (_, i) => list[Math.round((i * (list.length - 1)) / (max - 1))]));
/** The things to remember: the warnings of the module, filled up with what its lessons say first. */
function takeaways(s) {
  const notes = s.lessons.flatMap((l) => l.b.filter((b) => b[0] === 'note' && /mistake|habit|important|remember|caution|difference|limits/i.test(b[1])).map((b) => b[2]));
  return [...spread(notes, 6), ...spread(s.lessons, 6).map((l) => firstSentence(intro(l)))].slice(0, 6);
}
/** The module's mini project (its last lesson with steps) as the hands-on part of the page. */
function miniProject(s) {
  const l = [...s.lessons].reverse().find((x) => x.b.some((b) => b[0] === 'steps'));
  return [{ title: l.t, steps: l.b.filter((b) => b[0] === 'steps').flatMap((b) => b[1]).map(([lead, text], i) => ({ step: i + 1, instruction: `${lead} ${text}`.trim() })) }];
}
const chapters = (s) => spread(s.lessons, 8);

function buildModule(s) {
  const n = s.n;
  return {
    id: modId(n),
    title: `Module ${pad(n)} – ${s.title}`,
    description: s.description,
    order: n,
    completed: false,
    published: true,
    readingMaterial: {
      introduction: `${s.description}\n\nBefore you begin: ${s.before}`,
      objectives: chapters(s).map((l) => l.t),
      terminology: spread(s.lessons, 12).map((l) => ({ term: l.t, definition: firstSentence(intro(l)) })),
      diagram: { title: 'Lessons in this module', ascii: boxes(chapters(s).map((l) => l.t)), explanation: '' },
      sections: [
        ...s.lessons.map((l, i) => {
          const first = l.b.findIndex((b) => b[0] === 'p');
          return { heading: `${i + 1}. ${l.t}`, text: first === 0 ? l.b[0][1] : '', blocks: first === 0 ? l.b.slice(1) : l.b, strip: { src: `/course-figures/microsoft-excel/m${pad(n)}.webp`, height: s.stripHeight } };
        }),
        { heading: `${s.lessons.length + 1}. Interview questions with model answers`, text: 'Practise these answers in your own words.', blocks: s.interview.map(([q, a]) => ['qa', q, a]) }
      ],
      tutorials: miniProject(s),
      keyTakeaways: takeaways(s),
      summary: { takeaways: takeaways(s), quickReference: [] },
      references: REFS
    },
    quiz: {
      id: `quiz-xl-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.mcq.slice(0, QUIZ_SIZE).map((q, i) => question(q, `xl${n}-q${i + 1}`, i + 1, `Module ${pad(n)} Concept Check`, (i * 3 + n) % 4))
    }
  };
}

function buildEnrichment(s) {
  const n = s.n;
  const nodes = chapters(s).map((l, i) => ({ id: `c${i + 1}`, label: l.t, detail: firstSentence(intro(l)) }));
  return {
    skills: chapters(s).map((l) => l.t),
    workflow: { title: 'Module learning journey', nodes, edges: nodes.slice(1).map((x, i) => ({ from: nodes[i].id, to: x.id })), explanation: s.description },
    exercises: s.mcq.slice(8).map(([q, rawOptions, rawCorrect], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + n + 2) % 4);
      return { id: `xl${n}-e${i + 1}`, difficulty: 'Beginner', title: `Practice question ${i + 1}`, objective: 'Check that you can apply this module.', problem: q, hints: ['Look back at the lesson on this topic.'], solution: [rawOptions[rawCorrect]], explanation: why(rawOptions, rawCorrect), mistakes: [], type: 'Multiple choice', options, check: { type: 'mcq', answer } };
    }),
    knowledgeCheck: s.mcq.slice(QUIZ_SIZE, 8).map(([q, rawOptions, rawCorrect], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + n + 1) % 4);
      return { id: `xl${n}-k${i + 1}`, question: q, options, answer, explanation: why(rawOptions, rawCorrect) };
    }),
    cheatSheet: takeaways(s),
    references: REFS.map((r) => ({ ...r, publisher: 'Microsoft' }))
  };
}

export const EXCEL_MODULES = NOTES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const EXCEL_ENRICHMENT = Object.fromEntries(NOTES.map((s) => [modId(s.n), buildEnrichment(s)]));

// Final exam: 6 papers of 25. Every paper has 1 or 2 questions from each module; no question is in two papers.
const POOL = NOTES.flatMap((s) => s.mcq.map((q) => ({ q, n: s.n, title: s.title })));
const papers = [0, 1, 2, 3, 4, 5].map((p) => {
  const letter = 'abcdef'[p];
  const picked = POOL.filter((_, i) => i % 6 === p);
  return {
    id: `qp-xl-set-${letter}`,
    paperCode: `CL-XL-QP0${p + 1}`,
    title: `Paper ${p + 1}: All modules`,
    subtitle: 'Questions from all 15 modules',
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: picked.map((x, i) => question(x.q, `xl-set-${letter}-${i + 1}`, i + 1, `Module ${pad(x.n)}: ${x.title}`, (i * 3 + p * 2 + 1) % 4))
  };
});

/** The full course record as stored in the database. */
export function buildExcelCourse() {
  return {
    id: EXCEL_COURSE_ID,
    title: 'Microsoft Excel',
    slug: EXCEL_COURSE_ID,
    category: 'Microsoft Excel',
    level: 'Beginner to Advanced',
    duration: '45 hours',
    rating: 0,
    studentsCount: '0',
    studentsNumeric: 0,
    price: 0,
    isFree: false,
    bestseller: false,
    progress: 0,
    status: 'published',
    featured: true,
    certificateAvailable: true,
    sequentialLearning: true,
    iconBg: 'bg-emerald-50 border-2 border-emerald-200 text-emerald-700',
    iconType: 'excel',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/microsoft-excel/CodeLekho-Microsoft-Excel-Course.pdf',
    thumbnail: '/course-cards/microsoft-excel.webp',
    shortDescription: 'Excel from the first workbook to formulas, lookups, PivotTables, Power Query, Power Pivot, dashboards and VBA, with five industry projects.',
    description: 'A 15-module Microsoft Excel course: data entry and formatting, formulas and functions, lookups and dynamic arrays, tables, conditional formatting and validation, charts, PivotTables, What-If analysis, Power Query, Power Pivot and DAX, dashboards, macros and VBA, ending with five complete projects in sales, HR and payroll, inventory, finance and business intelligence.',
    instructor: { name: 'CodeLekho Mentors', role: 'Educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['Data entry & formatting', 'Formulas & functions', 'XLOOKUP & INDEX MATCH', 'Dynamic arrays', 'Tables & data validation', 'Conditional formatting', 'Charts', 'PivotTables', 'What-If analysis', 'Power Query', 'Power Pivot & DAX', 'Dashboards', 'Macros & VBA'],
    whatYouWillLearn: NOTES.map((s) => s.title),
    modules: EXCEL_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'xl-final-test',
      title: 'Microsoft Excel Certification Exam (6 Paper Sets)',
      description: 'A proctored exam covering all 15 modules, from Excel basics and formulas to PivotTables, Power Query, DAX, dashboards and VBA.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: EXCEL_CONTENT_VERSION
  };
}
