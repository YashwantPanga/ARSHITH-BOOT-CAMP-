import { describe, it, expect } from 'vitest';
import { buildResumeCourse, RESUME_ENRICHMENT, RESUME_CONTENT_VERSION } from '../server/data/courses/ai-resume/build.js';
import { ensureResumeCourse } from '../server/lib/resumeCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise } from '../server/lib/practice.js';
import { RESUME_DIAGRAMS } from '../src/data/resumeDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';

const course = buildResumeCourse();

describe('Mastering AI Resume course', () => {
  it('has 15 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(15);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`cv-mod-${i + 1}`);
      expect(m.readingMaterial.sections.length).toBeGreaterThanOrEqual(3);
      expect(m.readingMaterial.objectives.length).toBeGreaterThanOrEqual(3);
      expect(m.quiz.questions).toHaveLength(5);
      for (const q of m.quiz.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });
  });

  it('uses only known block types and full table rows', () => {
    for (const m of course.modules) for (const s of m.readingMaterial.sections) for (const b of s.blocks) {
      expect(['p', 'h', 'steps', 'table', 'ul', 'facts', 'note']).toContain(b[0]);
      if (b[0] === 'table') for (const row of b[2]) expect(row.length).toBe(b[1].length);
    }
  });

  it('has a final exam of 3 papers x 25 questions with answers spread over A-D', () => {
    const papers = course.finalTest.questionPapers;
    expect(papers).toHaveLength(3);
    const positions = [0, 0, 0, 0];
    const ids = new Set();
    for (const p of papers) {
      expect(p.questions).toHaveLength(25);
      for (const q of p.questions) {
        expect(new Set(q.options).size).toBe(4);
        positions[q.correctAnswer]++;
        ids.add(q.id);
      }
    }
    expect(ids.size).toBe(75);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(15);
  });

  it('has four projects and enrichment for every module', () => {
    expect(course.projects.map(p => p.id)).toEqual(['cv-proj-1', 'cv-proj-2', 'cv-proj-3', 'cv-proj-4']);
    expect(ENRICHMENT['ai-resume']).toBe(RESUME_ENRICHMENT);
    for (const m of course.modules) {
      const e = RESUME_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(3);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('grades its exercises with the stored answers', () => {
    for (const e of Object.values(RESUME_ENRICHMENT)) for (const x of e.exercises) {
      expect(new Set(x.options).size, x.problem).toBe(4);
      expect(gradeExercise(x, { answer: x.check.answer }).correct).toBe(true);
    }
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = RESUME_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensureResumeCourse(db)).toBe('added');
    expect(ensureResumeCourse(db)).toBe(null);
    const stored = db.courses.find(c => c.id === 'ai-resume');
    stored.status = 'draft';            // an admin edit
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensureResumeCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(15);
    expect(stored.status).toBe('draft'); // admin settings are kept
    expect(stored.contentVersion).toBe(RESUME_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/ai-resume/CodeLekho-Mastering-AI-Resume-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });
});
