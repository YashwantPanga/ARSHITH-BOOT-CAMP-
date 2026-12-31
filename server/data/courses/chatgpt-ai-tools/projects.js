// The projects of the ChatGPT & AI Tools course: the four capstone tracks (A to D) of Module 8, and the
// capstone with the 100-point rubric of the handbook.
import { NOTES } from './notes.js';

const m8 = NOTES[7];
const section = (start) => m8.sections.find((s) => s.h.startsWith(start));
const rubric = m8.rubric.slice(1);
const tracks = section('Final Practical Project').b;
const audit = section('Printable Responsible AI Audit').table.slice(1);
const brief = section('Final Capstone Starter').code;
const LEVELS = ['Intermediate', 'Intermediate', 'Intermediate', 'Advanced'];

const requirements = [
  ...audit.map(([, area, pass]) => `${area}: ${pass}`),
  'Add a short AI Transparency Note that names the AI tools you used and how you checked the work',
  'Put the project in a public GitHub repository with a README'
];

export const PROJECTS = tracks.map((line, i) => {
  const [, name, track, text] = line.match(/^(.*?) \((TRACK [A-D]) · .*?\): (.*)$/);
  return {
    id: `gpt-proj-${i + 1}`,
    projectNumber: i + 1,
    title: `Project ${i + 1}: ${name}`,
    subtitle: `Module 8 capstone – Track ${track.slice(-1)}`,
    difficulty: LEVELS[i],
    estimatedTime: '3 – 4 Hours',
    pageLength: 'GitHub repository',
    description: text,
    objectives: rubric.map(([area, , full]) => `${area}: ${full}`),
    requirements,
    starterCode: brief.replace('[Name]', name).replace('[A / B / C / D]', track.slice(-1)),
    expectedOutput: rubric.map(([area, points]) => `${area} – ${points}`).join('\n')
  };
});

export const FINAL_PROJECT = {
  id: 'gpt-final-capstone',
  title: 'ChatGPT & AI Tools Capstone Project',
  description: m8.description,
  rubric: rubric.map(([area, points, full]) => `${area} (${points}): ${full}`),
  instructions: 'Choose one capstone track and submit your GitHub repository or portfolio URL.',
  allowedFileTypes: ['.zip', '.pdf', '.pptx', '.md'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
