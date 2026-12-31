// The projects of the Mastering AI Resume course: the practical exercises of Modules 1 to 14 in order, and the
// capstone with the 100-point scorecard, launch check and 30-day plan of Module 15.
import { NOTES } from './notes.js';

const mod = (n) => NOTES[n - 1];
const steps = (x) => x.b.filter((b) => b[0] === 'steps').flatMap((b) => b[1]).map(([a, t]) => `${a} ${t}`.trim());
const exercise = (n) => mod(n).sections.find((x) => x.t.startsWith('Practical Exercise'));

const project = (num, name, difficulty, modules, output) => ({
  id: `cv-proj-${num}`,
  projectNumber: num,
  title: `Project ${num}: ${name}`,
  subtitle: `Exercises of Modules ${modules[0]} to ${modules.at(-1)}`,
  difficulty,
  estimatedTime: '2 – 3 Hours',
  pageLength: 'Resume (PDF)',
  description: `Do these practical exercises on your own resume: ${modules.map((n) => exercise(n).t.replace('Practical Exercise: ', '')).join('; ')}.`,
  objectives: modules.map((n) => `${mod(n).title}: ${mod(n).objectives[0]}`),
  requirements: modules.flatMap((n) => steps(exercise(n)).map((t) => `Module ${n}: ${t}`)),
  starterCode: '',
  expectedOutput: [output, ...modules.map((n) => mod(n).summary[0])].join('\n')
});

export const PROJECTS = [
  project(1, 'Clean, ATS-Ready Base Resume', 'Beginner', [1, 2, 3], 'A baseline audit and a clean resume PDF.'),
  project(2, 'Tailored Resume for One Job', 'Intermediate', [4, 5, 6, 7], 'One resume tailored to one real job description.'),
  project(3, 'Role Fit and Proof of Work', 'Intermediate', [8, 9, 10, 11, 12], 'Role-specific bullets and an upgraded project README. Do the modules that match your role.'),
  project(4, 'Audit, LinkedIn and Outreach', 'Advanced', [13, 14], 'A checked resume PDF and an updated LinkedIn profile.')
];

const last = mod(15);
const scorecard = last.sections.find((x) => x.b[0][0] === 'table').b[0][2];
const cadence = last.sections.find((x) => x.t.startsWith('The 30-Day'));
export const FINAL_PROJECT = {
  id: 'cv-final-capstone',
  title: 'Mastering AI Resume Capstone',
  description: `${last.overview} ${steps(exercise(15)).join(' ')}`,
  rubric: scorecard.map(([area, weight, ready]) => `${area} (${weight}): ${ready}`),
  instructions: `Submit your final resume PDF, or a GitHub repository URL that holds it. Remove your phone number and address first if the repository is public. 30-day plan: ${steps(cadence).join(' ')}`,
  allowedFileTypes: ['.zip', '.pdf', '.docx', '.md'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
