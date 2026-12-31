// Builds the Mastering AI Resume course (15 modules) from notes.js, which holds the text of the CodeLekho study
// notes PDF. Every module's 5 questions are its quiz; the three exam papers share out all 75 questions.
import { NOTES } from './notes.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';

export const RESUME_COURSE_ID = 'ai-resume';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const RESUME_CONTENT_VERSION = '2026-12-31.1';

const REFS = [{ title: 'Applying to Google: focus on your resume (Google Careers)', url: 'https://careers.google.com/stories/applying-to-google' }];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `cv-mod-${n}`;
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

const isExercise = (x) => x.t.startsWith('Practical Exercise');
const stepList = (x) => x.b.filter((b) => b[0] === 'steps').flatMap((b) => b[1]);
const short = (t) => (t.length > 60 ? `${t.slice(0, 57).replace(/\s+\S*$/, '')}…` : t);

function buildModule(s) {
  const n = s.n;
  const exercise = s.sections.find(isExercise);
  return {
    id: modId(n),
    title: `Module ${pad(n)} – ${s.title}`,
    description: s.description,
    order: n,
    completed: false,
    published: true,
    readingMaterial: {
      introduction: s.overview,
      objectives: s.objectives,
      terminology: s.terms.map(([term, definition, matters]) => ({ term, definition: matters ? `${definition} Why it matters: ${matters}` : definition })),
      diagram: { title: 'Topics in this module', ascii: boxes(s.topics), explanation: '' },
      sections: s.sections.filter((x) => !isExercise(x)).map((x, i) => ({ heading: `${i + 1}. ${x.t}`, text: '', blocks: x.b })),
      tutorials: [{ title: exercise.t, steps: stepList(exercise).map(([lead, text], i) => ({ step: i + 1, instruction: `${lead} ${text}`.trim() })) }],
      keyTakeaways: s.summary,
      summary: { takeaways: s.summary, quickReference: [] },
      references: REFS
    },
    quiz: {
      id: `quiz-cv-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.quiz.map((q, i) => question(q, `cv${n}-q${i + 1}`, i + 1, `Module ${pad(n)} Concept Check`, (i * 3 + n) % 4))
    }
  };
}

const TERMS = NOTES.flatMap((s) => s.terms);
/** Two or three "which term is this?" questions from the module's key terms; wrong options are other key terms. */
function termExercises(s) {
  return s.terms.slice(0, 3).map(([term, definition, matters], i) => {
    const others = [...s.terms, ...TERMS.slice(TERMS.indexOf(s.terms[0]) + s.terms.length), ...TERMS].map(([t]) => t).filter((t, k, all) => t !== term && all.indexOf(t) === k).slice(0, 3);
    const [options, answer] = placeAnswer([term, ...others], 0, (i * 3 + n4(s)) % 4);
    return { id: `cv${s.n}-e${i + 1}`, difficulty: 'Beginner', title: `Key term ${i + 1}`, objective: 'Recognise the key terms of this module.', problem: `Which key term does this describe? "${definition}"`, hints: ['Look back at the key terms of this module.'], solution: [term], explanation: matters || definition, mistakes: [], type: 'Multiple choice', options, check: { type: 'mcq', answer } };
  });
}
const n4 = (s) => s.n + 2;

function buildEnrichment(s) {
  const flow = s.sections.find((x) => stepList(x).length >= 3);
  const nodes = stepList(flow).map(([lead, text], i) => ({ id: `c${i + 1}`, label: short((lead || text).replace(/[:.]$/, '')), detail: text || lead }));
  return {
    skills: s.topics,
    workflow: { title: flow.t, nodes, edges: nodes.slice(1).map((x, i) => ({ from: nodes[i].id, to: x.id })), explanation: s.description },
    exercises: termExercises(s),
    cheatSheet: s.summary,
    references: REFS.map((r) => ({ ...r, publisher: 'Google' }))
  };
}

export const RESUME_MODULES = NOTES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const RESUME_ENRICHMENT = Object.fromEntries(NOTES.map((s) => [modId(s.n), buildEnrichment(s)]));

// Final exam: 3 papers of 25. Every paper has 1 or 2 questions from each module; no question is in two papers.
const POOL = NOTES.flatMap((s) => s.quiz.map((q) => ({ q, n: s.n, title: s.title })));
const papers = [0, 1, 2].map((p) => {
  const letter = 'abc'[p];
  const picked = POOL.filter((_, i) => i % 3 === p);
  return {
    id: `qp-cv-set-${letter}`,
    paperCode: `CL-CV-QP0${p + 1}`,
    title: `Paper ${p + 1}: All modules`,
    subtitle: 'Questions from all 15 modules',
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: picked.map((x, i) => question(x.q, `cv-set-${letter}-${i + 1}`, i + 1, `Module ${pad(x.n)}: ${x.title}`, (i * 3 + p * 2 + 1) % 4))
  };
});

/** The full course record as stored in the database. */
export function buildResumeCourse() {
  return {
    id: RESUME_COURSE_ID,
    title: 'Mastering AI Resume',
    slug: RESUME_COURSE_ID,
    category: 'AI & Data Science',
    level: 'Beginner to Advanced',
    duration: '20 hours',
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
    iconType: 'brain',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/ai-resume/CodeLekho-Mastering-AI-Resume-Course.pdf',
    thumbnail: '/course-cards/ai-resume.webp',
    shortDescription: 'Write an honest, ATS-ready resume with AI: keywords, metric-driven bullets, tailoring prompts, portfolio, LinkedIn and a 30-day job search plan.',
    description: 'A 15-module course on modern resumes: how hiring and ATS parsers work, layout, headline and summary, job description keywords, XYZ bullet points, grounded AI prompts, resumes for AI, software, business, fresher and senior roles, portfolio proof, resume testing, LinkedIn and outreach, ending with a 100-point capstone scorecard.',
    instructor: { name: 'CodeLekho Mentors', role: 'Educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['ATS-ready formatting', 'Headline & summary', 'JD keyword strategy', 'XYZ, CAR & STAR bullets', 'Resume prompts', 'Honest tailoring', 'Portfolio & GitHub proof', 'Resume auditing', 'LinkedIn & cold outreach', 'Job search tracking'],
    whatYouWillLearn: NOTES.map((s) => s.title),
    modules: RESUME_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'cv-final-test',
      title: 'Mastering AI Resume Certification Exam (3 Paper Sets)',
      description: 'A proctored exam covering all 15 modules, from ATS parsing and formatting to bullet points, AI prompts, portfolio, LinkedIn and job search.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: RESUME_CONTENT_VERSION
  };
}
