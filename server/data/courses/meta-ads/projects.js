// The three projects and the capstone of the Meta Ads course: the three benchmark business cases of
// Module 15 (its unit economics and media plans), and the Module 15 checklist and 100-point rubric.
import { NOTES } from './notes.js';

const m15 = NOTES[14];
const cases = m15.sections.find((s) => s.table?.[0]?.[0] === 'Brand / Track').table;
const checklist = m15.lab.steps.map(([x]) => x).slice(1, -1);
const rubric = m15.sections.find((s) => s.table?.[0]?.[0] === 'Rubric Category').table.slice(1);

const project = (num, row, difficulty) => {
  const [name, sector, offer, budget, target] = row;
  const brand = name.replace(/^\d+\.\s*/, '');
  return {
    id: `ma-proj-${num}`,
    projectNumber: num,
    title: `Project ${num}: ${brand} Campaign Plan`,
    subtitle: `Module 15 case study – ${sector}`,
    difficulty,
    estimatedTime: '3 – 4 Hours',
    pageLength: '10 Slides',
    description: `Prepare the full Meta Ads capstone plan for ${brand}. Sector and city: ${sector}. Core offer and unit economics: ${offer}. Monthly ad budget: ${budget}. 30-day target KPI: ${target}.`,
    objectives: rubric.map(([area, , ready]) => `${area.replace(/^\d+\.\s*/, '')}: ${ready}`),
    requirements: [...checklist, 'Put the plan in a public GitHub repository, with the deck as a PDF'],
    starterCode: [`# Meta Ads campaign plan: ${brand}`, '', `Sector & city: ${sector}`, `Core offer & unit economics: ${offer}`, `Monthly ad budget: ${budget}`, `30-day target KPI: ${target}`, '', ...checklist.flatMap((c) => [`## ${c}`, ''])].join('\n'),
    expectedOutput: rubric.map(([area, points]) => `${area} – ${points}`).join('\n')
  };
};

export const PROJECTS = [project(1, cases[1], 'Beginner'), project(2, cases[2], 'Intermediate'), project(3, cases[3], 'Advanced')];

export const FINAL_PROJECT = {
  id: 'ma-final-capstone',
  title: 'Meta Ads Capstone: 10-Slide Final Pitch',
  description: m15.intro,
  rubric: rubric.map(([area, points, ready]) => `${area} (${points}): ${ready}`),
  instructions: 'Submit your GitHub repository URL with the 10-slide deck as a PDF.',
  allowedFileTypes: ['.zip', '.pdf', '.pptx', '.md'],
  maxFileSizeMb: 50,
  githubUrlAllowed: true,
  liveProjectUrlAllowed: true,
  passingScore: 80,
  published: true
};
