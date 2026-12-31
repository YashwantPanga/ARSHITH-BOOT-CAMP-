// Builds the Meta Ads course (15 modules) from notes.js, which holds the text of the 15 CodeLekho Meta Ads
// module PDFs. Each PDF has 8 practice questions: the first 5 are the graded module quiz and the other 3 the
// self-check. The exercises ask about the PDF glossary, and the final exam papers share out the 120 questions.
import { NOTES } from './notes.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';

export const META_ADS_COURSE_ID = 'meta-ads';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const META_ADS_CONTENT_VERSION = '2026-12-29.1';

const QUIZ_SIZE = 5;
const REFS = [{ title: 'Meta Business Help Center', url: 'https://www.facebook.com/business/help' }];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `ma-mod-${n}`;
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
      introduction: s.intro,
      objectives: s.objectives,
      terminology: s.terms.map(([term, definition]) => ({ term, definition })),
      diagram: { title: 'Chapters in this module', ascii: boxes(s.chapters.map(([t]) => t)), explanation: '' },
      sections: s.sections.map((x, i) => clean({
        heading: `${i + 1}. ${x.h}`,
        text: x.t,
        bulletPoints: x.b,
        table: x.table && { headers: x.table[0], rows: x.table.slice(1) },
        figures: x.figures?.map(([id, caption]) => ({ src: `/course-figures/meta-ads/${id}.webp`, caption })),
        note: x.note
      })),
      tutorials: [{ title: `${s.lab.title}: ${s.lab.goal}`, steps: s.lab.steps.map(([instruction, detail, answer], i) => clean({ step: i + 1, instruction, explanation: [detail, answer].filter(Boolean).join('. ') })) }],
      keyTakeaways: s.takeaways,
      summary: { takeaways: s.takeaways, quickReference: [] },
      references: REFS
    },
    quiz: {
      id: `quiz-ma-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.quiz.slice(0, QUIZ_SIZE).map((q, i) => question(q, `ma${n}-q${i + 1}`, i + 1, `Module ${pad(n)} Concept Check`, (i * 3 + n) % 4))
    }
  };
}

function buildEnrichment(s) {
  const n = s.n;
  const nodes = s.chapters.map(([label, detail], i) => ({ id: `c${i + 1}`, label, detail }));
  return {
    skills: s.chapters.map(([t]) => t),
    workflow: { title: 'Module learning journey', nodes, edges: nodes.slice(1).map((x, i) => ({ from: nodes[i].id, to: x.id })), explanation: s.description },
    // "Which term is this?" from the module's own glossary
    exercises: [0, 3, 6, 9].map((k, i) => {
      const [term, definition] = s.terms[k];
      const [options, answer] = placeAnswer([term, ...[1, 2, 4].map((d) => s.terms[(k + d) % s.terms.length][0])], 0, (i * 3 + n + 2) % 4);
      return { id: `ma${n}-e${i + 1}`, difficulty: 'Beginner', title: `Name the term ${i + 1}`, objective: 'Recognize the key terms of this module.', problem: `Which key term from this module is described here?\n\n“${definition}”`, hints: ['Look back at the Key terminology section.'], solution: [term], explanation: `${term}: ${definition}`, mistakes: [], type: 'Multiple choice', options, check: { type: 'mcq', answer } };
    }),
    knowledgeCheck: s.quiz.slice(QUIZ_SIZE).map(([q, rawOptions, rawCorrect, note], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + n + 1) % 4);
      return { id: `ma${n}-k${i + 1}`, question: q, options, answer, explanation: why(rawOptions, rawCorrect, note) };
    }),
    cheatSheet: s.takeaways,
    references: REFS.map((r) => ({ ...r, publisher: 'Meta' }))
  };
}

export const META_ADS_MODULES = NOTES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const META_ADS_ENRICHMENT = Object.fromEntries(NOTES.map((s) => [modId(s.n), buildEnrichment(s)]));

// Final exam: 4 papers of 25. Every paper has 1 or 2 questions from each module and no question is in two papers.
const POOL = NOTES.flatMap((s) => s.quiz.map((q, i) => ({ q, n: s.n, i, title: s.title })));
const papers = [0, 1, 2, 3].map((p) => {
  const letter = 'abcd'[p];
  const picked = POOL.filter((x) => (x.n + x.i) % 4 === p && !(x.i >= 4 && x.n % 3 === p % 3));
  return {
    id: `qp-ma-set-${letter}`,
    paperCode: `CL-MA-QP0${p + 1}`,
    title: `Paper ${p + 1}: All modules`,
    subtitle: 'Questions from all 15 modules',
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: picked.map((x, i) => question(x.q, `ma-set-${letter}-${i + 1}`, i + 1, `Module ${pad(x.n)}: ${x.title}`, (i * 3 + p * 2 + 1) % 4))
  };
});

/** The full course record as stored in the database. */
export function buildMetaAdsCourse() {
  return {
    id: META_ADS_COURSE_ID,
    title: 'Meta Ads',
    slug: META_ADS_COURSE_ID,
    category: 'Digital Marketing',
    level: 'Beginner to Advanced',
    duration: '27 hours',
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
    iconType: 'marketing',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/meta-ads/CodeLekho-Meta-Ads-Course.pdf',
    thumbnail: '/course-cards/meta-ads.webp',
    shortDescription: 'Facebook, Instagram and WhatsApp ads: Business Suite, Ads Manager, targeting, budgets, creatives, lead generation, Pixel and reporting.',
    description: 'A 15-module digital marketing and Meta Ads track: digital marketing foundations, Meta Business Suite, Facebook Page and Instagram setup, Ads Manager, campaign objectives, audience targeting, budget and bidding, ad formats, copywriting and creative design, lead generation, Meta Pixel and conversion tracking, optimization, analytics, policies and account security, ending with a real-time project and case studies.',
    instructor: { name: 'CodeLekho Mentors', role: 'Educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['Digital marketing', 'Meta Business Suite', 'Facebook & Instagram setup', 'Ads Manager', 'Campaign objectives', 'Audience targeting', 'Budget & bidding', 'Ad formats', 'Copywriting & Canva', 'Lead generation & WhatsApp ads', 'Pixel & Conversions API', 'Optimization', 'Analytics & ROAS', 'Policies & security'],
    whatYouWillLearn: NOTES.map((s) => s.objectives[0].replace(/[.!]$/, '')),
    modules: META_ADS_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'ma-final-test',
      title: 'Meta Ads Certification Exam (4 Paper Sets)',
      description: 'A proctored exam covering all 15 modules, from digital marketing foundations and Business Suite to targeting, budgets, creatives, tracking, optimization, reporting and policies.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: META_ADS_CONTENT_VERSION
  };
}
