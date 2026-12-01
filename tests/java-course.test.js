import { describe, it, expect } from 'vitest';
import { buildJavaCourse, JAVA_ENRICHMENT, JAVA_CONTENT_VERSION } from '../server/data/courses/java/build.js';
import { ensureJavaCourse } from '../server/lib/javaCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise } from '../server/lib/practice.js';
import { JAVA_DIAGRAMS } from '../src/data/javaDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';
import { detectLanguage } from '../src/utils/highlight.js';

const course = buildJavaCourse();

describe('Java Programming course', () => {
  it('has 15 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(15);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`jv-mod-${i + 1}`);
      expect(m.readingMaterial.sections.length).toBeGreaterThanOrEqual(8);
      expect(m.readingMaterial.objectives.length).toBeGreaterThanOrEqual(6);
      expect(m.quiz.questions).toHaveLength(5);
      for (const q of m.quiz.questions) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });
  });

  it('gives complete Java programs a Try-it button and labels them as Java', () => {
    let runnable = 0;
    for (const m of course.modules) {
      for (const s of m.readingMaterial.sections.filter(x => x.code)) {
        const full = s.language === 'java' && /static\s+void\s+main/.test(s.code) && !/org\.junit/.test(s.code);
        expect(s.run, s.heading).toBe(full ? undefined : false);
        if (full) runnable++;
      }
      for (const e of m.readingMaterial.codeExamples) {
        expect(e.run).toBeUndefined();
        expect(e.language).toBe('java');
        runnable++;
      }
      for (const t of m.readingMaterial.tutorials || []) for (const st of t.steps) if (st.code) expect(st.run).toBe(false);
    }
    expect(runnable).toBeGreaterThan(130);
    expect(detectLanguage('x', 'java')).toBe('java');
    expect(detectLanguage('public class A { }')).toBe('java');
    expect(detectLanguage('const x = 1', 'javascript')).toBe('javascript');
  });

  it('has a final exam of 4 papers x 25 questions with answers spread over A-D', () => {
    const papers = course.finalTest.questionPapers;
    expect(papers).toHaveLength(4);
    const positions = [0, 0, 0, 0];
    const ids = new Set();
    const modulesCovered = new Set();
    for (const p of papers) {
      expect(p.questions).toHaveLength(25);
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

  it('has three projects with runnable starters and enrichment for every module', () => {
    expect(course.projects.map(p => p.id)).toEqual(['jv-proj-1', 'jv-proj-2', 'jv-proj-3']);
    for (const p of course.projects) {
      expect(p.starterCode).toMatch(/public static void main/);
      expect(p.expectedOutput.length).toBeGreaterThan(10);
    }
    expect(ENRICHMENT['java-programming']).toBe(JAVA_ENRICHMENT);
    for (const m of course.modules) {
      const e = JAVA_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(5);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBeGreaterThanOrEqual(4);
      expect(e.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('grades its exercises with the stored answers', () => {
    const numeric = JAVA_ENRICHMENT['jv-mod-2'].exercises[0];
    expect(gradeExercise(numeric, { answer: '7' }).correct).toBe(true);
    expect(gradeExercise(numeric, { answer: '7.25' }).correct).toBe(false);
    const text = JAVA_ENRICHMENT['jv-mod-1'].exercises[0];
    expect(gradeExercise(text, { answer: 'MarksCalculator.java' }).correct).toBe(true);
    const mcq = JAVA_ENRICHMENT['jv-mod-1'].exercises[1];
    expect(gradeExercise(mcq, { answer: mcq.check.answer }).correct).toBe(true);
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = JAVA_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensureJavaCourse(db)).toBe('added');
    expect(ensureJavaCourse(db)).toBe(null);
    const stored = db.courses.find(c => c.id === 'java-programming');
    stored.status = 'draft';
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensureJavaCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(15);
    expect(stored.status).toBe('draft');
    expect(stored.contentVersion).toBe(JAVA_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/java-programming/CodeLekho-Java-Programming-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });

  it('contains no author credits or text from outside sources', () => {
    const all = JSON.stringify(course) + JSON.stringify(JAVA_ENRICHMENT);
    expect(all).not.toMatch(/David\s+(J\.\s+)?Eck|Hobart|javanotes/i);
  });
});
