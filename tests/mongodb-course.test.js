import { describe, it, expect } from 'vitest';
import { buildMongodbCourse, MONGODB_ENRICHMENT, MONGODB_CONTENT_VERSION } from '../server/data/courses/mongodb/build.js';
import { ensureMongodbCourse } from '../server/lib/mongodbCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise, toPublicEnrichment } from '../server/lib/practice.js';
import { MONGODB_DIAGRAMS } from '../src/data/mongodbDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';
import { detectLanguage, isRunnable } from '../src/utils/highlight.js';
import { verifyMongodb } from '../scripts/verify-mongodb.mjs';
import { createMongoShell } from '../shared/miniMongo.js';

const course = buildMongodbCourse();
const run = (code) => {
  const lines = [];
  createMongoShell({ out: (s) => lines.push(s), err: (s) => lines.push('ERR ' + s) }).run(code);
  return lines.join('\n');
};

describe('MongoDB course', () => {
  it('has 15 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(15);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`mdb-mod-${i + 1}`);
      expect(m.readingMaterial.sections.length).toBeGreaterThanOrEqual(10);
      expect(m.readingMaterial.objectives.length).toBeGreaterThanOrEqual(6);
      expect(m.readingMaterial.terminology.length).toBeGreaterThanOrEqual(10);
      expect(m.readingMaterial.tutorials[0].steps.length).toBeGreaterThanOrEqual(4);
      expect(m.readingMaterial.codeExamples.length).toBeGreaterThanOrEqual(4);
      expect(m.quiz.questions).toHaveLength(5);
      for (const q of m.quiz.questions) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });
  });

  it('shows the exact Practice Lab output for every runnable example', async () => {
    let runnable = 0;
    for (const m of course.modules) {
      const rm = m.readingMaterial;
      for (const s of rm.sections.filter((x) => x.code && x.run !== false)) { expect(s.language).toBe('mongodb'); expect(s.output, s.heading).toBeTruthy(); runnable++; }
      for (const e of rm.codeExamples) {
        if (e.run !== false) { expect(e.language).toBe('mongodb'); expect(e.output, e.title).toBeTruthy(); runnable++; }
        else if (['python', 'javascript', 'java'].includes(e.language)) expect(e.output, `${m.id} ${e.title}`).toBeTruthy();
      }
      for (const t of rm.tutorials || []) for (const st of t.steps) if (st.code && st.run !== false) expect(st.language).toBe('mongodb');
    }
    expect(runnable).toBeGreaterThanOrEqual(150);
    const { checked, problems } = await verifyMongodb();
    expect(problems).toEqual([]);
    expect(checked).toBeGreaterThanOrEqual(250);
    expect(detectLanguage('x', '', 'mongodb')).toBe('mongodb');
    expect(detectLanguage('db.books.find({})', '', '')).toBe('mongodb');
    expect(isRunnable('mongodb')).toBe(true);
  });

  it('runs mongosh-style code in the Practice Lab shell like mongosh does', () => {
    expect(run('use bookstore\ndb.books.countDocuments({ stock: { $gt: 0 } })')).toBe('switched to db bookstore\n6');
    expect(run('db.books.find({ category: "Tech" }, { _id: 0, title: 1 }).sort({ title: 1 }).toArray().map((b) => b.title)'))
      .toBe("[ 'Data Patterns', 'Python Basics', 'SQL Made Simple' ]");
    expect(run('db.orders.countDocuments({ items: { $elemMatch: { bookId: 3, qty: 2 } } })')).toBe('0');
    expect(run('db.books.insertOne({ _id: 1 })')).toMatch(/^ERR MongoServerError: E11000 duplicate key error/);
    // every run starts from fresh sample data
    expect(run('db.books.deleteMany({})\ndb.books.countDocuments()')).toBe('{ acknowledged: true, deletedCount: 7 }\n0');
    expect(run('db.books.countDocuments()')).toBe('7');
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
      const paperModules = new Set();
      for (const q of p.questions) {
        expect(new Set(q.options).size).toBe(4);
        positions[q.correctAnswer]++;
        ids.add(q.id);
        modulesCovered.add(q.topic.slice(0, 9));
        paperModules.add(q.topic.slice(0, 9));
      }
      expect(paperModules.size).toBe(15);
    }
    expect(ids.size).toBe(100);
    expect(modulesCovered.size).toBe(15);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(20);
  });

  it('has three projects and full enrichment for every module, with MongoDB practice', () => {
    expect(course.projects.map((p) => p.id)).toEqual(['mdb-proj-1', 'mdb-proj-2', 'mdb-proj-3']);
    for (const p of course.projects) {
      expect(p.starterCode).toMatch(/^use \w+/);
      expect(p.expectedOutput).toMatch(/^switched to db /);
    }
    expect(ENRICHMENT.mongodb).toBe(MONGODB_ENRICHMENT);
    for (const m of course.modules) {
      const e = MONGODB_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(5);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBe(6);
      const coding = e.exercises.filter((x) => x.check.type === 'output');
      expect(coding).toHaveLength(2);
      for (const c of coding) {
        expect(c.language).toBe('mongodb');
        expect(c.expectedOutput).toBe(c.check.expectedOutput);
      }
      expect(e.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
      expect(e.caseStudy.steps.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('grades its exercises and keeps answers out of the public lesson data', () => {
    const ex = MONGODB_ENRICHMENT['mdb-mod-1'].exercises;
    expect(gradeExercise(ex[1], { answer: '27017' }).correct).toBe(true);
    expect(gradeExercise(ex[1], { answer: '5432' }).correct).toBe(false);
    expect(gradeExercise(ex[3], { answer: '_id' }).correct).toBe(true);
    expect(gradeExercise(ex[0], { answer: ex[0].check.answer }).correct).toBe(true);
    const coding = ex.find((x) => x.check.type === 'output');
    expect(gradeExercise(coding, { output: coding.check.expectedOutput }).correct).toBe(true);
    expect(gradeExercise(coding, { output: run(coding.starterCode) }).correct).toBe(false);
    expect(gradeExercise(coding, { output: run(coding.solutionCode) }).correct).toBe(true);
    const pub = toPublicEnrichment(MONGODB_ENRICHMENT['mdb-mod-1']);
    const pubCoding = pub.exercises.find((x) => x.checkType === 'output');
    expect(pubCoding.checkLanguage).toBe('mongodb');
    expect(pubCoding.solutionCode).toBeUndefined();
    expect(pubCoding.check).toBeUndefined();
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = MONGODB_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensureMongodbCourse(db)).toBe('added');
    expect(ensureMongodbCourse(db)).toBe(null);
    const stored = db.courses.find((c) => c.id === 'mongodb');
    stored.status = 'draft';
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensureMongodbCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(15);
    expect(stored.status).toBe('draft');
    expect(stored.contentVersion).toBe(MONGODB_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/mongodb/CodeLekho-MongoDB-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });

  it('is written in its own words, with no copied book headers or em dashes in the lessons', () => {
    const all = JSON.stringify(course) + JSON.stringify(MONGODB_ENRICHMENT);
    expect(all).not.toMatch(/Publication Prep|LEARNING COURSE|Embedded font notice/i);
    const lessons = JSON.stringify(course.modules.map((m) => m.readingMaterial));
    expect(lessons).not.toMatch(/—/);
  });
});
