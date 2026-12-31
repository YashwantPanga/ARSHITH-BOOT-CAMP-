// Interview Prep: the problem sets, shared by the site and the server (which records solved items).
import { SQL_50 } from './sql50.js';
import { DSA_PART1 } from './dsa75.part1.js';
import { DSA_PART2 } from './dsa75.part2.js';
import { QUESTIONS_60 } from './questions60.js';
import { JS_30 } from './js30.js';
import { ESSENTIALS_50 } from './essentials50.js';
import { QUESTIONS_PART2 } from './questions150.part2.js';
import { QUESTIONS_PART3 } from './questions150.part3.js';
import { QUESTIONS_PART4 } from './questions.part4.js';
import { QUESTIONS_PART5 } from './questions.part5.js';
import { TIPS, EXTRA_CODE } from './questions150.extras.js';

// Questions 61-150 get their closing tip and worked example from questions150.extras.js.
const withExtras = (item) => {
  const tip = TIPS[item.n];
  const extra = EXTRA_CODE[item.n];
  if (!tip && !extra) return item;
  return {
    ...item,
    ...(tip && !item.answer.includes('Interview tip:') ? { answer: `${item.answer}\n\nInterview tip: ${tip}` } : {}),
    ...(extra && !item.code ? { code: extra.code.replace(/^\n/, ''), ...(extra.lang ? { lang: extra.lang } : {}) } : {})
  };
};

export const INTERVIEW_SETS = [
  {
    id: 'sql-50', kind: 'sql', title: 'SQL Interview 50', tagline: 'Crack SQL rounds in 50 questions',
    description: 'Fifty hands-on SQL problems on a realistic company database: filtering, joins, grouping, subqueries, window functions and dates. Write your query, run it, and check it against the expected result.',
    icon: 'database', theme: 'forest', items: SQL_50,
    summary: ['Designed for students preparing for SQL and data rounds', 'Covers joins, grouping, subqueries and window functions', 'Instant check against the expected result table']
  },
  {
    id: 'dsa-75', kind: 'python', title: 'DSA Top 75', tagline: 'Must-do coding problems in Python',
    description: 'The 75 data-structure and algorithm patterns that come up again and again in coding interviews. Solve each in Python, test with the examples, then submit against hidden tests.',
    icon: 'target', theme: 'teal', items: [...DSA_PART1, ...DSA_PART2],
    summary: ['Made for coding rounds at product and service companies', 'Covers the 12 patterns behind most DSA questions', 'Hidden tests, worked solutions and complexity for each']
  },
  {
    id: 'programming-essentials', kind: 'python', title: 'Programming Essentials', tagline: 'Master core implementation skills in 50 problems',
    description: 'Fifty hand-picked problems that turn knowing Python into writing it fluently: strings, built-in functions, simulations, matrices, maths, linked lists, trees, small system designs and tricky edge cases. Every section is open. Set a daily goal and keep your streak alive.',
    icon: 'code', theme: 'jade', items: ESSENTIALS_50,
    summary: ['Builds coding fluency for your first technical rounds', 'Nine sections from basics to design, all unlocked', 'Set a daily plan and track it on your own calendar']
  },
  {
    id: 'js-30', kind: 'javascript', title: 'JavaScript 30-Day Sprint', tagline: 'Master modern JS, one problem a day',
    description: 'Thirty days, thirty JavaScript problems that build on each other: closures, array methods, function tricks, promises and timers, objects and classes. Solve one a day in the browser and finish with real interview-ready JavaScript.',
    icon: 'js', theme: 'ember', challenge: true, items: JS_30,
    summary: ['Built for JavaScript beginners and front-end interviews', 'Covers closures, promises, async/await and classes', 'Every problem has tests and a worked solution']
  },
  {
    id: 'interview-questions', kind: 'concept', title: 'Interview Questions 200+', tagline: 'The topics interviewers ask most, with clear answers',
    description: 'More than two hundred frequently asked questions, at least twenty in every area, covering everything a technical interview can touch: SQL and databases, Python, OOP, data structures, operating systems, networks, web and React, data science, system design and the HR round. Think of your answer, then compare it with a detailed model answer, worked code examples and an interview tip.',
    icon: 'chat', theme: 'gold', items: [...QUESTIONS_60, ...QUESTIONS_PART2, ...QUESTIONS_PART3].map(withExtras).concat(QUESTIONS_PART4, QUESTIONS_PART5),
    summary: ['Complete revision before placement and job interviews', '10 areas, 20+ questions each: SQL, Python, web, data science, OOP, DSA, OS, networks, system design, HR', 'Detailed model answers with examples and code']
  }
];

// The list page shows the questions grouped by topic, so each set is kept in that order and numbered
// 1, 2, 3 ... in it (`no`). `n` stays the question's own id number (used for its extras above).
for (const s of INTERVIEW_SETS) {
  const topics = [...new Set(s.items.map(i => i.topic))];
  s.items = topics.flatMap(t => s.items.filter(i => i.topic === t)).map((i, k) => ({ ...i, no: k + 1 }));
}

export const findInterviewSet = (id) => INTERVIEW_SETS.find(s => s.id === id) || null;
export const findInterviewItem = (setId, itemId) => findInterviewSet(setId)?.items.find(i => i.id === itemId) || null;
