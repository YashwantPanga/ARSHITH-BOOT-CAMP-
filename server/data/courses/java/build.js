// Builds the Java Programming course (15 modules) from the compact module files m01.js … m15.js into
// the same shape as the other courses: module reading material + quiz, the lesson enrichment
// (concept workflow, exercises, knowledge checks) and the course record with projects and final exam.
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

export const JAVA_COURSE_ID = 'java-programming';
/** Bump when the course content changes, so existing databases get the new content on deploy. */
export const JAVA_CONTENT_VERSION = '2026-11-30.1';

const SOURCES = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15];
const pad = (n) => String(n).padStart(2, '0');
const modId = (n) => `jv-mod-${n}`;

/** Moves the correct option to `target`, keeping the other options in their order. */
function placeAnswer(options, correct, target) {
  const right = options[correct];
  const rest = options.filter((_, i) => i !== correct);
  rest.splice(target, 0, right);
  return [rest, target];
}


const table = (t) => (t ? { headers: t[0], rows: t.slice(1) } : undefined);
/** A complete Java program (it has a main method) gets a "Try it" button; fragments and non-Java code do not. */
const runnable = (x) => (x.lang || 'java') === 'java' && x.compile !== false && /\bstatic\s+void\s+main\s*\(/.test(x.code || '');
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && !v.length)));

function quizQuestion(q, i, n, prefix = `jv${n}-q`) {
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
      code: x.code, language: x.code ? (x.lang || 'java') : undefined, run: x.code && !runnable(x) ? false : undefined, output: x.out
    })),
    tutorials: s.lab ? [{
      title: s.lab.title,
      // Java runs on the learner's own JDK, so lab code is shown without a Try-it button
      steps: s.lab.steps.map(([instruction, code, explanation], i) => clean({ step: i + 1, instruction, code, explanation, language: code ? (/^\s*(\$ |javac |java |mvn |cd |mkdir )/m.test(code) ? 'bash' : 'java') : undefined, run: code ? false : undefined }))
    }] : undefined,
    codeExamples: (s.examples || []).map((e) => clean({ title: e.title, language: e.lang || 'java', code: e.code, output: e.out, explanation: e.explanation, run: runnable(e) ? undefined : false })),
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
      id: `quiz-jv-mod-${n}`,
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
    // coding exercises (s.coding) come after the others, so existing exercise ids never change
    exercises: [...(s.exercises || []), ...(s.coding || CODING[n] || [])].map((e, i) => {
      const base = { id: `jv${n}-e${i + 1}`, difficulty: e.difficulty || 'Beginner', title: e.title, objective: e.objective, problem: e.problem, hints: e.hints || [], solution: e.solution || [], explanation: e.explanation, mistakes: e.mistakes || [], challenge: e.challenge };
      if (e.code) return clean({ ...base, type: e.type || 'Java coding', language: 'java', starterCode: e.code, solutionCode: e.solutionCode, stdin: e.stdin, check: { type: 'output', expectedOutput: e.expected } });
      if (e.options) {
        const [options, answer] = placeAnswer(e.options, e.answer, (i * 3 + n + 2) % 4);
        return clean({ ...base, type: e.type || 'Multiple choice', options, check: { type: 'mcq', answer } });
      }
      if (typeof e.answer === 'number') return clean({ ...base, type: e.type || 'Numerical calculation', check: { type: 'numeric', answer: e.answer, tolerance: e.tolerance || 0 } });
      return clean({ ...base, type: e.type || 'Short answer', check: { type: 'text', accept: e.accept } });
    }),
    knowledgeCheck: (s.checks || []).map(([question, rawOptions, rawAnswer, explanation], i) => {
      const [options, answer] = placeAnswer(rawOptions, rawAnswer, (i * 3 + n + 1) % 4);
      return { id: `jv${n}-k${i + 1}`, question, options, answer, explanation };
    }),
    cheatSheet: s.cheat,
    references: (s.refs || []).map(([title, url]) => ({ title, url, publisher: s.refPublishers?.[url] || new URL(url).hostname.replace(/^www\./, '') })),
    next: s.next
  });
}

export const JAVA_MODULES = SOURCES.map(buildModule);

/** { [moduleId]: enrichment } for the lesson page. */
export const JAVA_ENRICHMENT = Object.fromEntries(SOURCES.map((s) => [modId(s.n), buildEnrichment(s)]));

const paperQuestions = (paper, letter, p) => paper.questions.map((q, i) => {
  const [questionText, rawOptions, rawCorrect, explanation, mod] = q;
  // spread the correct answers evenly over A–D (each block of 4 questions uses every position once)
  const [options, correctAnswer] = placeAnswer(rawOptions, rawCorrect, (i * 3 + p * 2 + 1) % 4);
  return { id: `jv-set-${letter}-${i + 1}`, questionNumber: i + 1, topic: `Module ${pad(mod)}: ${SOURCES[mod - 1].title}`, questionText, codeSnippet: null, options, correctAnswer, explanation };
});

const papers = PAPERS.map((p, i) => {
  const letter = 'abcd'[i];
  return {
    id: `qp-jv-set-${letter}`,
    paperCode: `CL-JV-QP0${i + 1}`,
    title: `Paper ${i + 1}: ${p.title}`,
    subtitle: p.subtitle,
    timeLimitMinutes: 45,
    passingScore: 70,
    totalMarks: 100,
    questions: paperQuestions(p, letter, i)
  };
});

/** The full course record as stored in the database. */
export function buildJavaCourse() {
  return {
    id: JAVA_COURSE_ID,
    title: 'Java Programming',
    slug: JAVA_COURSE_ID,
    category: 'Java',
    level: 'Beginner to Job Ready',
    duration: '60 hours',
    rating: 4.8,
    studentsCount: '11.2k',
    studentsNumeric: 11200,
    price: 0,
    isFree: false,
    bestseller: false,
    progress: 0,
    status: 'published',
    featured: true,
    certificateAvailable: true,
    sequentialLearning: true,
    iconBg: 'bg-orange-50 border-2 border-orange-200 text-orange-700',
    iconType: 'java',
    introVideoUrl: '',
    pdfUrl: '/course-pdfs/java-programming/CodeLekho-Java-Programming-Course.pdf',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=90',
    shortDescription: 'Learn Java from your first program to objects, collections, streams, files and threads, with clear diagrams and practice in every module.',
    description: 'A 15-module, job-focused Java program that starts from zero: how the JVM runs your code, variables and operators, strings and input, decisions and loops, methods, arrays, classes and objects, inheritance and interfaces, exceptions, collections and generics, lambdas and streams, recursion and data structures, files, and threads, ending with a real project and interview preparation.',
    instructor: { name: 'CodeLekho Java Mentors', role: 'Software engineers and educators @ CodeLekho', avatar: '/codelekho-app-icon.svg' },
    prerequisites: null,
    skills: ['Core Java', 'JDK & JVM', 'Object-oriented programming', 'Inheritance & interfaces', 'Exception handling', 'Collections & generics', 'Lambdas & Streams', 'Recursion', 'Data structures', 'File I/O', 'Multithreading', 'Debugging & testing'],
    whatYouWillLearn: [
      'Explain how Java source becomes bytecode and runs on the JVM, and set up the JDK and an IDE',
      'Write programs with variables, types, operators, strings and keyboard input',
      'Control program flow with if, switch, while, do-while and for loops',
      'Break problems into methods with parameters and return values',
      'Store and process data with arrays and two-dimensional arrays',
      'Design classes and objects with constructors, encapsulation and static members',
      'Reuse code with inheritance, polymorphism, abstract classes and interfaces',
      'Write robust programs with exceptions, try-with-resources and assertions',
      'Use ArrayList, HashMap, HashSet and generics like a professional',
      'Process data with lambdas, method references and the Streams API',
      'Solve problems with recursion, linked lists, stacks, queues and binary trees',
      'Read and write files and run tasks in parallel with threads and executors'
    ],
    modules: JAVA_MODULES,
    projects: PROJECTS,
    finalProject: FINAL_PROJECT,
    finalTest: {
      id: 'jv-final-test',
      title: 'Java Programming Certification Exam (4 Paper Sets)',
      description: 'A proctored exam covering all 15 modules: the JVM, types and operators, strings, control flow, loops, methods, arrays, classes, inheritance and interfaces, exceptions, collections, streams, recursion and data structures, files and threads.',
      passingScore: 70,
      timeLimitMinutes: 45,
      totalMarks: 100,
      published: true,
      questionPapers: papers,
      questions: papers[0].questions
    },
    contentVersion: JAVA_CONTENT_VERSION
  };
}
