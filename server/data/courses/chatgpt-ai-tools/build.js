// Builds the ChatGPT & AI Tools course (8 modules) from notes.js, which holds the text of the CodeLekho
// handbook PDF. Each module has 8 questions: the first 5 are the graded module quiz and the other 3 the
// self-check. The exercises ask about the module glossary; the two exam papers use 50 of the 64 questions.
import { NOTES } from './notes.js';
import { PROJECTS, FINAL_PROJECT } from './projects.js';

export const CHATGPT_COURSE_ID = 'chatgpt-ai-tools';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const CHATGPT_CONTENT_VERSION = '2026-12-29.1';

const QUIZ_SIZE = 5;
const REFS = [{ title: 'OpenAI Help Center', url: 'https://help.openai.com' }];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `gpt-mod-${n}`;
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
      introduction: s.description,
      objectives: s.objectives,
      terminology: s.terms.map(([term, definition]) => ({ term, definition })),
      diagram: { title: 'Lessons in this module', ascii: boxes(s.chapters.map(([t]) => t)), explanation: '' },
      sections: s.sections.map((x, i) => clean({
        heading: `${i + 1}. ${x.h}`,
        text: x.t,
        bulletPoints: x.b,
        code: x.code, language: x.lang, run: x.code ? false : undefined, output: x.output,
        table: x.table && { headers: x.table[0], rows: x.table.slice(1) },
        figures: x.figures?.map(([id, caption]) => ({ src: `/course-figures/chatgpt-ai-tools/${id}.webp`, caption })),
        note: x.note
      })),
      tutorials: [{ title: `${s.lab.title}: ${s.lab.goal}`, steps: s.lab.steps.map(([instruction, prompt], i) => clean({ step: i + 1, instruction: i === 0 && s.lab.intro && instruction !== s.lab.intro ? `${s.lab.intro} ${instruction}` : instruction, code: prompt, language: prompt && 'text', run: prompt ? false : undefined })) }],
      keyTakeaways: s.takeaways,
      summary: { takeaways: s.takeaways, quickReference: [] },
      references: REFS
    },
    quiz: {
      id: `quiz-gpt-mod-${n}`,
      title: `Module ${pad(n)} Quiz`,
      passingScore: 70,
      questions: s.quiz.slice(0, QUIZ_SIZE).map((q, i) => question(q, `gpt${n}-q${i + 1}`, i + 1, `Module ${pad(n)} Concept Check`, (i * 3 + n) % 4))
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
      return { id: `gpt${n}-e${i + 1}`, difficulty: 'Beginner', title: `Name the term ${i + 1}`, objective: 'Recognize the key terms of this module.', problem: `Which key term from this module is described here?\n\n“${definition}”`, hints: ['Look back at the Key terminology section.'], solution: [term], explanation: `${term}: ${definition}`, mistakes: [], type: 'Multiple choice', options, check: { type: 'mcq', answer } };
    }),
    knowledgeCheck: s.quiz.slice(QUIZ_SIZE).map(([q, rawOptions, rawCorrect, note], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + n + 1) % 4);
      return { id: `gpt${n}-k${i + 1}`, question: q, options, answer, explanation: why(rawOptions, rawCorrect, note) };
    }),
    cheatSheet: s.takeaways,
    references: REFS.map((r) => ({ ...r, publisher: 'OpenAI' }))
  };
}

export const CHATGPT_MODULES = NOTES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const CHATGPT_ENRICHMENT = Object.fromEntries(NOTES.map((s) => [modId(s.n), buildEnrichment(s)]));

// Final exam: 2 papers of 25, with at least 3 questions from every module and no question in both papers.
const POOL = NOTES.flatMap((s) => s.quiz.map((q, i) => ({ q, n: s.n, i, title: s.title })));
const papers = [0, 1].map((p) => {
  const letter = 'ab'[p];
  const picked = POOL.filter((x) => (x.i + x.n) % 2 === p && !(x.i >= 6 && x.n !== 8 - p));
  return {
    id: `qp-gpt-set-${letter}`,
    paperCode: `CL-GPT-QP0${p + 1}`,
    title: `Paper ${p + 1}: All modules`,
    subtitle: 'Questions from all 8 modules',
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: picked.map((x, i) => question(x.q, `gpt-set-${letter}-${i + 1}`, i + 1, `Module ${pad(x.n)}: ${x.title}`, (i * 3 + p * 2 + 1) % 4))
  };
});

/** The full course record as stored in the database. */
export function buildChatgptCourse() {
  return {
    id: CHATGPT_COURSE_ID,
    title: 'ChatGPT & AI Tools',
    slug: CHATGPT_COURSE_ID,
    category: 'AI & Data Science',
    level: 'Beginner to Advanced',
    duration: '38 hours',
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
    pdfUrl: '/course-pdfs/chatgpt-ai-tools/CodeLekho-ChatGPT-AI-Tools-Course.pdf',
    thumbnail: '/course-cards/chatgpt-ai-tools.webp',
    shortDescription: 'ChatGPT, prompt engineering and everyday AI tools for writing, images, slides, coding, research and automation, with a portfolio project.',
    description: 'The beginner-to-capstone course in 8 modules: AI foundations and ChatGPT, prompt engineering, content and productivity, images, slides and video, AI for coding, research and data analysis, no-code automation, APIs and AI agents, and responsible AI with a final portfolio project.',
    instructor: { name: 'CodeLekho Mentors', role: 'Educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['AI foundations', 'Prompt engineering', 'AI writing', 'Resume & email writing', 'AI images & design', 'AI presentations', 'AI for coding', 'Cited research', 'Data analysis', 'Workflow automation', 'AI APIs & agents', 'Fact-checking', 'AI ethics & privacy'],
    whatYouWillLearn: NOTES.flatMap((s) => s.objectives.slice(0, 2)).map((o) => o.replace(/[.!]$/, '')),
    modules: CHATGPT_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'gpt-final-test',
      title: 'ChatGPT & AI Tools Certification Exam (2 Paper Sets)',
      description: 'A proctored exam covering all 8 modules, from AI foundations and prompting to content, images, coding, research, automation and responsible AI.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: CHATGPT_CONTENT_VERSION
  };
}
