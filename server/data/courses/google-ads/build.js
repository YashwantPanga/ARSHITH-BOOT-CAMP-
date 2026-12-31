// Builds the Google Ads course (15 modules) from notes.js, which holds the text of the "Google Ads Complete
// Course Notes" PDF. Nothing is added to the lessons: the quizzes are the PDF's own practice questions, the
// exercises and self-checks ask about the PDF's own key terms and step lists, and the final exam papers
// share out the same 75 practice questions.
import { NOTES } from './notes.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';

export const GOOGLE_ADS_COURSE_ID = 'google-ads';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const GOOGLE_ADS_CONTENT_VERSION = '2026-12-29.1';

const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `ga-mod-${n}`;
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)));
const noNumber = (h) => h.replace(/^\d+\.\d+\s+/, '');
const unquote = (s) => s.replace(/\.$/, '');

/** Moves the correct option to `target`, keeping the other options in their order. */
function placeAnswer(options, correct, target) {
  const right = options[correct];
  const rest = options.filter((_, i) => i !== correct);
  rest.splice(target, 0, right);
  return [rest, target];
}

/** Text version of a step list: one box per step, joined by arrows. */
function boxes(titles) {
  const w = Math.max(...titles.map((t) => t.length)) + 4;
  const line = `+${'-'.repeat(w)}+`;
  const arrow = `${' '.repeat(Math.floor(w / 2) + 1)}|\n${' '.repeat(Math.floor(w / 2) + 1)}v`;
  return titles.map((t) => `${line}\n|  ${t.padEnd(w - 2)}|\n${line}`).join(`\n${arrow}\n`);
}

function buildModule(s) {
  const n = s.n;
  const { flow, lab } = s;
  const sections = [
    ...s.concepts.map((c) => clean({
      text: c.t?.join('\n\n'), bulletPoints: c.b,
      table: c.table && { headers: c.table[0], rows: c.table.slice(1) },
      code: c.code, language: c.code && 'text', run: c.code ? false : undefined, note: c.note,
      heading: noNumber(c.h)
    })),
    clean({ heading: flow.h, text: flow.t.join('\n\n'), table: { headers: ['Step', 'What happens'], rows: flow.steps }, note: flow.tip })
  ].map((x, i) => ({ ...x, heading: `${i + 1}. ${x.heading}` }));

  return {
    id: modId(n),
    title: `Module ${pad(n)} – ${s.title}`,
    description: s.description,
    order: n,
    completed: false,
    published: true,
    readingMaterial: clean({
      introduction: s.intro.join('\n\n'),
      objectives: s.objectives,
      terminology: s.terms.map(([term, definition, importance]) => ({ term, definition, importance })),
      diagram: { title: flow.h, ascii: boxes(flow.steps.map(([t]) => t)), explanation: flow.t.join(' ') },
      sections,
      tutorials: [{
        title: `Practical exercise: ${lab.h}`,
        steps: lab.steps.map(([instruction, explanation], i) => clean({
          step: i + 1, instruction, explanation,
          ...(lab.code && i === 1 ? { code: lab.code, language: 'javascript', run: false, explanation: `${explanation} ${lab.note}` } : {})
        }))
      }],
      bestPractices: s.best,
      commonMistakes: s.mistakes,
      keyTakeaways: s.takeaways,
      summary: { takeaways: s.takeaways, quickReference: [] },
      references: s.refs.map(([title, url]) => ({ title, url }))
    }),
    quiz: {
      id: `quiz-ga-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.quiz.map((q, i) => question(q, `ga${n}-q${i + 1}`, i + 1, `Module ${pad(n)} Concept Check`, (i * 3 + n) % 4))
    }
  };
}

function question([questionText, rawOptions, rawCorrect, explanation], id, questionNumber, topic, target) {
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, target);
  return { id, questionNumber, topic, questionText, codeSnippet: null, options, correctAnswer, explanation };
}

/** "Which term is this?" from the module's own glossary. */
function termQuestion(s, k) {
  const others = [1, 2, 3].map((d) => s.terms[(k + d) % s.terms.length][0]);
  const [term, definition, why] = s.terms[k];
  return { q: `Which key term from this module is described here?\n\n“${definition}”`, options: [term, ...others], term, why };
}
/** "What comes next?" from the module's own step list. */
function stepQuestion(s, k) {
  const t = s.flow.steps.map(([x]) => unquote(x));
  const others = t.filter((_, i) => i !== k && i !== k + 1);
  if (others.length < 3) others.push('It is the last step');
  return { q: `In “${s.flow.h}”, which step comes right after “${t[k]}”?`, options: [t[k + 1], ...others.slice(0, 3)], why: s.flow.steps[k + 1][1] };
}

function buildEnrichment(s) {
  const n = s.n;
  const nodes = s.flow.steps.map(([label, detail], i) => ({ id: `s${i + 1}`, label, detail }));
  const step = stepQuestion(s, 0);
  const exercise = (i, title, objective, x, hint, solution, explanation) => {
    const [options, answer] = placeAnswer(x.options, 0, (i * 3 + n + 2) % 4);
    return { id: `ga${n}-e${i + 1}`, difficulty: 'Beginner', title, objective, problem: x.q, hints: [hint], solution: [solution], explanation, mistakes: [], type: 'Multiple choice', options, check: { type: 'mcq', answer } };
  };
  return {
    skills: s.topics,
    workflow: {
      title: s.flow.h,
      nodes,
      edges: nodes.slice(1).map((x, i) => ({ from: nodes[i].id, to: x.id })),
      explanation: s.flow.tip
    },
    caseStudy: {
      title: s.example.title,
      problem: s.example.scenario,
      steps: s.example.rows.map(([k, v]) => `${k.replace(/:$/, '')}: ${v}`),
      result: s.example.result
    },
    exercises: [
      ...[0, 1, 2].map((k) => {
        const x = termQuestion(s, k);
        return exercise(k, `Name the term ${k + 1}`, 'Recognize the key terms of this module.', x, 'Look back at the Key terminology section.', x.term, x.why);
      }),
      exercise(3, 'What comes next?', 'Remember the order of the steps.', step, `Look back at “${s.flow.h}”.`, step.options[0], step.why)
    ],
    knowledgeCheck: [termQuestion(s, 3), termQuestion(s, 4), stepQuestion(s, 2)].map((x, i) => {
      const [options, answer] = placeAnswer(x.options, 0, (i * 3 + n + 1) % 4);
      return { id: `ga${n}-k${i + 1}`, question: x.q, options, answer, explanation: x.why };
    }),
    cheatSheet: s.takeaways,
    references: s.refs.map(([title, url]) => ({ title, url, publisher: new URL(url).hostname }))
  };
}

export const GOOGLE_ADS_MODULES = NOTES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const GOOGLE_ADS_ENRICHMENT = Object.fromEntries(NOTES.map((s) => [modId(s.n), buildEnrichment(s)]));

// Final exam: the PDF has 75 practice questions, shared out as 3 papers of 25 so that every paper covers all modules.
const POOL = NOTES.flatMap((s) => s.quiz.map((q, i) => ({ q, n: s.n, i, title: s.title })));
const papers = [0, 1, 2].map((p) => {
  const letter = 'abc'[p];
  return {
    id: `qp-ga-set-${letter}`,
    paperCode: `CL-GA-QP0${p + 1}`,
    title: `Paper ${p + 1}: All modules`,
    subtitle: 'Questions from all 15 modules',
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: POOL.filter((x) => (x.n + x.i) % 3 === p).map((x, i) => question(x.q, `ga-set-${letter}-${i + 1}`, i + 1, `Module ${pad(x.n)}: ${x.title}`, (i * 3 + p * 2 + 1) % 4))
  };
});

/** The full course record as stored in the database. */
export function buildGoogleAdsCourse() {
  return {
    id: GOOGLE_ADS_COURSE_ID,
    title: 'Google Ads',
    slug: GOOGLE_ADS_COURSE_ID,
    category: 'Digital Marketing',
    level: 'Beginner to Advanced',
    duration: '30 hours',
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
    pdfUrl: '/course-pdfs/google-ads/CodeLekho-Google-Ads-Course.pdf',
    thumbnail: '/course-cards/google-ads.webp',
    shortDescription: 'Account setup, keyword research, Search, Display, YouTube, Shopping and Performance Max campaigns, with tracking and reporting.',
    description: 'A practical, step-by-step course covering account setup, campaign structure, keyword research, Search, Display, YouTube, Shopping, Performance Max, targeting, bidding, landing pages, GTM and GA4 tracking, optimization, reporting, billing, policies, and advanced tools.',
    instructor: { name: 'CodeLekho Mentors', role: 'Educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['Account setup', 'Campaign structure', 'Keyword research', 'Search Ads', 'Display & YouTube Ads', 'Shopping & Performance Max', 'Audience targeting', 'Bidding & Quality Score', 'Ad copy & landing pages', 'GTM & GA4 tracking', 'Optimization & remarketing', 'Reporting & policies'],
    whatYouWillLearn: NOTES.map((s) => s.objectives[s.n === 4 ? 1 : 0]).map(unquote),
    modules: GOOGLE_ADS_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'ga-final-test',
      title: 'Google Ads Certification Exam (3 Paper Sets)',
      description: 'A proctored exam covering all 15 modules, from account setup and keyword research to bidding, tracking, optimization, reporting and policies.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: GOOGLE_ADS_CONTENT_VERSION
  };
}
