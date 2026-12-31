import { describe, it, expect } from 'vitest';
import { buildChatgptCourse, CHATGPT_ENRICHMENT, CHATGPT_CONTENT_VERSION } from '../server/data/courses/chatgpt-ai-tools/build.js';
import { ensureChatgptCourse } from '../server/lib/chatgptCourse.js';
import { withLessons } from '../server/data/lessons/index.js';
import ENRICHMENT from '../server/data/enrichment/index.js';
import { gradeExercise } from '../server/lib/practice.js';
import { CHATGPT_DIAGRAMS } from '../src/data/chatgptDiagrams.js';
import { validateSlideDiagram } from '../src/components/diagrams/SlideDiagram.jsx';

const course = buildChatgptCourse();

describe('ChatGPT & AI Tools course', () => {
  it('has 8 published modules with reading material and a 5-question quiz', () => {
    expect(course.modules).toHaveLength(8);
    course.modules.forEach((m, i) => {
      expect(m.id).toBe(`gpt-mod-${i + 1}`);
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

  it('has a final exam of 2 papers x 25 questions with answers spread over A-D', () => {
    const papers = course.finalTest.questionPapers;
    expect(papers).toHaveLength(2);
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
    expect(ids.size).toBe(50);
    for (const n of positions) expect(n).toBeGreaterThanOrEqual(8);
  });

  it('has four projects and enrichment for every module', () => {
    expect(course.projects.map(p => p.id)).toEqual(['gpt-proj-1', 'gpt-proj-2', 'gpt-proj-3', 'gpt-proj-4']);
    expect(ENRICHMENT['chatgpt-ai-tools']).toBe(CHATGPT_ENRICHMENT);
    for (const m of course.modules) {
      const e = CHATGPT_ENRICHMENT[m.id];
      expect(e.workflow.nodes.length).toBeGreaterThanOrEqual(4);
      expect(e.workflow.edges.length).toBe(e.workflow.nodes.length - 1);
      expect(e.exercises.length).toBeGreaterThanOrEqual(4);
      expect(e.knowledgeCheck.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('grades its exercises with the stored answers', () => {
    for (const e of Object.values(CHATGPT_ENRICHMENT)) for (const x of e.exercises) {
      expect(new Set(x.options).size, x.problem).toBe(4);
      expect(gradeExercise(x, { answer: x.check.answer }).correct).toBe(true);
    }
    for (const e of Object.values(CHATGPT_ENRICHMENT)) for (const q of e.knowledgeCheck) expect(new Set(q.options).size, q.question).toBe(4);
  });

  it('has a valid designed diagram for every module', () => {
    for (const m of course.modules) {
      const def = CHATGPT_DIAGRAMS[m.id];
      expect(def, m.id).toBeTruthy();
      expect(validateSlideDiagram(def), m.id).toEqual([]);
    }
  });

  it('is added to a database once and refreshed when the content version changes', () => {
    const db = { courses: [{ id: 'python-programming' }] };
    expect(ensureChatgptCourse(db)).toBe('added');
    expect(ensureChatgptCourse(db)).toBe(null);
    const stored = db.courses.find(c => c.id === 'chatgpt-ai-tools');
    stored.status = 'draft';            // an admin edit
    stored.contentVersion = 'old';
    stored.modules = [];
    expect(ensureChatgptCourse(db)).toBe('updated');
    expect(stored.modules).toHaveLength(8);
    expect(stored.status).toBe('draft'); // admin settings are kept
    expect(stored.contentVersion).toBe(CHATGPT_CONTENT_VERSION);
  });

  it('keeps the course PDF link and quiz options unchanged when served', () => {
    const served = withLessons(course);
    expect(served.pdfUrl).toBe('/course-pdfs/chatgpt-ai-tools/CodeLekho-ChatGPT-AI-Tools-Course.pdf');
    expect(served.modules[1].quiz.questions[0].options).toEqual(course.modules[1].quiz.questions[0].options);
  });
});
