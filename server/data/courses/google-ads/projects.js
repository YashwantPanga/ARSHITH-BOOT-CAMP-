// The three projects and the capstone of the Google Ads course: the six sections of the capstone brief in
// Module 15 of the course notes, split into three parts, and the full brief with its scorecard as the capstone.
import { NOTES } from './notes.js';

const m15 = NOTES[14];
const brief = m15.concepts[1].table.slice(1).map(([k, v]) => [k.replace(/^\d+\.\s*/, ''), v]);
const score = m15.concepts[2].table.slice(1);
const intro = m15.concepts[1].t[0].replace(/ and put together a launch-ready plan.*$/, '.');

const project = (num, title, mods, difficulty, estimatedTime, parts, ready) => ({
  id: `ga-proj-${num}`,
  projectNumber: num,
  title: `Project ${num}: ${title}`,
  subtitle: mods,
  difficulty,
  estimatedTime,
  pageLength: '1 – 2 Pages',
  description: `${intro} In this project you prepare these parts of its launch-ready plan: ${parts.map((i) => brief[i][0].toLowerCase()).join('; ')}.`,
  objectives: parts.map((i) => `Prepare the section “${brief[i][0]}”`),
  requirements: [...parts.map((i) => `${brief[i][0]}: ${brief[i][1]}`), 'Put the plan in the README of a public GitHub repository'],
  starterCode: [`# Google Ads plan: <business name>`, '', ...parts.flatMap((i) => [`## ${brief[i][0]}`, `<!-- ${brief[i][1]} -->`, ''])].join('\n'),
  expectedOutput: ready.map((i) => `${score[i][0]}: ${score[i][2]}`).join('\n')
});

export const PROJECTS = [
  project(1, 'Account Structure and Keyword Plan', 'Modules 01 to 05', 'Beginner', '3 – 4 Hours', [0, 1, 2], [0, 1]),
  project(2, 'Ad Creative Pack', 'Modules 06 to 11', 'Intermediate', '3 – 4 Hours', [3], [2]),
  project(3, 'Measurement Plan and 90-Day Roadmap', 'Modules 10 to 15', 'Advanced', '3 – 4 Hours', [4, 5], [3, 4])
];

export const FINAL_PROJECT = {
  id: 'ga-final-capstone',
  title: 'Google Ads Capstone: Launch-Ready Campaign Plan',
  description: `${m15.concepts[1].t[0]} ${brief.map(([k]) => k).join('; ')}.`,
  rubric: score.map(([area, weight, ready]) => `${area} (${weight}): ${ready}`),
  instructions: 'Submit your GitHub repository URL with the complete plan.',
  allowedFileTypes: ['.zip', '.pdf', '.md', '.csv', '.xlsx'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
