import { describe, it, expect } from 'vitest';
import { buildExcelCourse, EXCEL_ENRICHMENT, EXCEL_CONTENT_VERSION } from '../server/data/courses/microsoft-excel/build.js';
import { ensureExcelCourse } from '../server/lib/excelCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise } from '../server/lib/practice.js';
import { EXCEL_DIAGRAMS } from '../src/data/excelDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';

const course = buildExcelCourse();

describe('Microsoft Excel course', () => {
  it('has 15 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(15);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`xl-mod-${i + 1}`);
      expect(m.readingMaterial.sections.length).toBeGreaterThanOrEqual(3);
      expect(m.readingMaterial.objectives.length).toBeGreaterThanOrEqual(5);
      expect(m.quiz.questions).toHaveLength(5);
      for (const q of m.quiz.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });
  });

  it('keeps every picture inside its module strip and every block type known', () => {
    for (const m of course.modules) for (const s of m.readingMaterial.sections) for (const b of s.blocks) {
      expect(['p', 'h', 'steps', 'table', 'fig', 'code', 'formula', 'note', 'ref', 'qa']).toContain(b[0]);
      if (b[0] === 'fig') expect(b[1] + b[2]).toBeLessThanOrEqual(s.strip.height);
      if (b[0] === 'table') for (const row of b[2]) expect(row.length).toBe(b[1].length);
    }
  });

  it('has a final exam of 6 papers x 25 questions with answers spread over A-D', () => {
    const papers = course.finalTest.questionPapers;
    expect(papers).toHaveLength(6);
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
    expect(ids.size).toBe(150);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(30);
  });

  it('has five projects and enrichment for every module', () => {
    expect(course.projects.map(p => p.id)).toEqual(['xl-proj-1', 'xl-proj-2', 'xl-proj-3', 'xl-proj-4', 'xl-proj-5']);
    expect(ENRICHMENT['microsoft-excel']).toBe(EXCEL_ENRICHMENT);
    for (const m of course.modules) {
      const e = EXCEL_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(4);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBe(2);
      expect(e.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('grades its exercises with the stored answers', () => {
    for (const e of Object.values(EXCEL_ENRICHMENT)) for (const x of e.exercises) {
      expect(new Set(x.options).size, x.problem).toBe(4);
      expect(gradeExercise(x, { answer: x.check.answer }).correct).toBe(true);
    }
    for (const e of Object.values(EXCEL_ENRICHMENT)) for (const q of e.knowledgeCheck) expect(new Set(q.options).size, q.question).toBe(4);
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = EXCEL_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensureExcelCourse(db)).toBe('added');
    expect(ensureExcelCourse(db)).toBe(null);
    const stored = db.courses.find(c => c.id === 'microsoft-excel');
    stored.status = 'draft';            // an admin edit
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensureExcelCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(15);
    expect(stored.status).toBe('draft'); // admin settings are kept
    expect(stored.contentVersion).toBe(EXCEL_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/microsoft-excel/CodeLekho-Microsoft-Excel-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });
});
