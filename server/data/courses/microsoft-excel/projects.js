// The projects of the Microsoft Excel course: the five complete projects of Module 15 (lessons 15.2 to 15.17),
// and the capstone with the module's final acceptance checks (lesson 15.19).
import { NOTES } from './notes.js';

const m15 = NOTES[14];
const lesson = (title) => m15.lessons.find((l) => l.t === title);
const acceptance = lesson('Final capstone acceptance and portfolio').b;
const criteria = acceptance.find((b) => b[0] === 'table')[2];
const finalSteps = acceptance.find((b) => b[0] === 'steps')[1].map(([a, b]) => `${a} ${b}`);
const handover = acceptance.filter((b) => b[0] === 'table')[1][2].map(([x]) => x);
const text = (l) => l.b.find((b) => b[0] === 'p')[1];

const project = (num, name, difficulty, titles) => {
  const lessons = titles.map(lesson);
  const [, deliverable, pass, figure] = criteria[num - 1];
  const checks = lessons.flatMap((l) => l.b.filter((b) => b[0] === 'note' && /^Practice/.test(b[1])).map((b) => b[2]));
  return {
    id: `xl-proj-${num}`,
    projectNumber: num,
    title: `Project ${num}: ${name}`,
    subtitle: 'Module 15 industry project',
    difficulty,
    estimatedTime: '3 – 5 Hours',
    pageLength: 'Excel workbook',
    description: `${text(lessons[0])} Follow these lessons of Module 15: ${titles.join('; ')}.`,
    objectives: lessons.map((l) => `${l.t}: ${text(l)}`),
    requirements: [...lessons.flatMap((l) => l.b.filter((b) => b[0] === 'steps').flatMap((b) => b[1].map(([a, t]) => `${a} ${t}`.trim()))), 'Upload the workbook and a one-page note to a public GitHub repository'],
    starterCode: lessons.flatMap((l) => l.b.filter((b) => b[0] === 'code').map((b) => `${l.t}\n${b[1]}`)).join('\n\n'),
    expectedOutput: [`${deliverable}: ${pass}`, `Expected figure: ${figure}`, ...checks].join('\n')
  };
};

export const PROJECTS = [
  project(1, 'Sales Dashboard', 'Beginner', ['Project 1: sales dashboard data', 'Sales analysis and KPI calculation', 'Sales dashboard and test']),
  project(2, 'HR and Payroll', 'Intermediate', ['Project 2: HR and payroll data', 'Payroll calculations', 'HR and payroll report and validation']),
  project(3, 'Inventory Control', 'Intermediate', ['Project 3: inventory setup', 'Inventory calculations and controls', 'Inventory dashboard and exceptions']),
  project(4, 'Financial Planning', 'Advanced', ['Project 4: financial planning assumptions', 'Budget, cash flow and variance', 'Scenario and sensitivity analysis']),
  project(5, 'Enterprise BI Report', 'Advanced', ['Project 5: enterprise BI design', 'Enterprise data preparation', 'Data Model and DAX analytics', 'Enterprise report and delivery'])
];

export const FINAL_PROJECT = {
  id: 'xl-final-capstone',
  title: 'Microsoft Excel Capstone Portfolio',
  description: `${text(lesson('Final capstone acceptance and portfolio'))} ${finalSteps.join(' ')}`,
  rubric: [...criteria.map(([name, item, pass, figure]) => `${name} (${item}): ${pass}. ${figure}`), ...handover],
  instructions: 'Submit your GitHub repository URL with the workbooks, PDF exports and one-page notes.',
  allowedFileTypes: ['.zip', '.pdf', '.xlsx', '.xlsm', '.md'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
