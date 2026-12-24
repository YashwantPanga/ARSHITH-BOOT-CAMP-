import { describe, it, expect } from 'vitest';
import { buildPostgresCourse, POSTGRES_ENRICHMENT, POSTGRES_CONTENT_VERSION } from '../server/data/courses/postgresql/build.js';
import { ensurePostgresCourse } from '../server/lib/postgresCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise } from '../server/lib/practice.js';
import { POSTGRES_DIAGRAMS } from '../src/data/postgresDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';
import { detectLanguage } from '../src/utils/highlight.js';
import { verifyPostgres } from '../scripts/verify-postgres.mjs';

const course = buildPostgresCourse();

describe('PostgreSQL course', () => {
  it('has 15 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(15);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`pg-mod-${i + 1}`);
      expect(m.readingMaterial.sections.length).toBeGreaterThanOrEqual(8);
      expect(m.readingMaterial.objectives.length).toBeGreaterThanOrEqual(6);
      expect(m.readingMaterial.terminology.length).toBeGreaterThanOrEqual(10);
      expect(m.readingMaterial.tutorials[0].steps.length).toBeGreaterThanOrEqual(5);
      expect(m.quiz.questions).toHaveLength(5);
      for (const q of m.quiz.questions) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });
  });

  it('offers Try it only on SQL that runs on the Practice Lab sample database', async () => {
    let runnable = 0;
    for (const m of course.modules) {
      for (const s of m.readingMaterial.sections.filter(x => x.code)) expect(s.run, s.heading).toBe(false);
      for (const e of m.readingMaterial.codeExamples) if (e.run !== false) { expect(e.language).toBe('sql'); runnable++; }
      for (const t of m.readingMaterial.tutorials || []) for (const st of t.steps) if (st.code) expect(st.run).toBe(false);
    }
    expect(runnable).toBeGreaterThanOrEqual(15);
    const { checked, problems } = await verifyPostgres();
    expect(problems).toEqual([]);
    expect(checked).toBeGreaterThanOrEqual(45);
    expect(detectLanguage('x', '', 'postgresql')).toBe('sql');
  });

  it('has a final exam of 4 papers x 25 questions with answers spread over A-D', () => {
    const papers = course.finalTest.questionPapers;
    expect(papers).toHaveLength(4);
    const positions = [0, 0, 0, 0];
    const ids = new Set();
    const modulesCovered = new Set();
    for (const p of papers) {
      expect(p.questions).toHaveLength(25);
      expect(p.timeLimitMinutes).toBe(45);
      for (const q of p.questions) {
        expect(new Set(q.options).size).toBe(4);
        positions[q.correctAnswer]++;
        ids.add(q.id);
        modulesCovered.add(q.topic.slice(0, 9));
      }
    }
    expect(ids.size).toBe(100);
    expect(modulesCovered.size).toBe(15);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(20);
  });

  it('has three projects and full enrichment for every module, with SQL practice', () => {
    expect(course.projects.map(p => p.id)).toEqual(['pg-proj-1', 'pg-proj-2', 'pg-proj-3']);
    for (const p of course.projects) {
      expect(p.starterCode).toMatch(/CREATE TABLE/);
      expect(p.expectedOutput).toMatch(/\(\d+ rows?\)/);
    }
    expect(ENRICHMENT.postgresql).toBe(POSTGRES_ENRICHMENT);
    for (const m of course.modules) {
      const e = POSTGRES_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(5);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBeGreaterThanOrEqual(6);
      expect(e.exercises.filter(x => x.check.type === 'rows')).toHaveLength(2);
      expect(e.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
      expect(e.caseStudy.steps.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('grades its exercises with the stored answers', () => {
    const numeric = POSTGRES_ENRICHMENT['pg-mod-1'].exercises[1];
    expect(gradeExercise(numeric, { answer: '5432' }).correct).toBe(true);
    expect(gradeExercise(numeric, { answer: '3306' }).correct).toBe(false);
    const text = POSTGRES_ENRICHMENT['pg-mod-1'].exercises[3];
    expect(gradeExercise(text, { answer: 'SQL' }).correct).toBe(true);
    const mcq = POSTGRES_ENRICHMENT['pg-mod-1'].exercises[0];
    expect(gradeExercise(mcq, { answer: mcq.check.answer }).correct).toBe(true);
    const rows = POSTGRES_ENRICHMENT['pg-mod-1'].exercises.find(x => x.check.type === 'rows');
    expect(gradeExercise(rows, { rows: rows.check.rows }).correct).toBe(true);
    expect(gradeExercise(rows, { rows: [] }).correct).toBe(false);
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = POSTGRES_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensurePostgresCourse(db)).toBe('added');
    expect(ensurePostgresCourse(db)).toBe(null);
    const stored = db.courses.find(c => c.id === 'postgresql');
    stored.status = 'draft';
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensurePostgresCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(15);
    expect(stored.status).toBe('draft');
    expect(stored.contentVersion).toBe(POSTGRES_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/postgresql/CodeLekho-PostgreSQL-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });

  it('is written in its own words, with no copied book headers or em dashes in the lessons', () => {
    const all = JSON.stringify(course) + JSON.stringify(POSTGRES_ENRICHMENT);
    expect(all).not.toMatch(/POSTGRESQL MASTER COURSE|A complete standalone book/i);
    const lessons = JSON.stringify(course.modules.map(m => m.readingMaterial));
    expect(lessons).not.toMatch(/—/);
  });
});
