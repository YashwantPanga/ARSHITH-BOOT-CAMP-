import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import initSqlJs from 'sql.js';
import { INTERVIEW_SETS, findInterviewSet } from '../shared/interview/index.js';
import { INTERVIEW_SQL_SCHEMA } from '../shared/interview/sqlSchema.js';
import { buildPythonCheck, parsePythonCheck, pyRepr } from '../shared/interview/pyHarness.js';
import { approachesFor } from '../shared/interview/approaches/index.js';
import { codeLang, LANG_LABEL } from '../shared/interview/codeLang.js';

// Interview Prep content and progress. Python answers are checked against real Python by
// `npm run verify:interview`; here we check the content shape, the SQL answers and the API.
describe('interview content', () => {
  it('gives every Interview Questions topic at least 20 clean, complete answers', () => {
    const set = findInterviewSet('interview-questions');
    const byTopic = {};
    for (const it of set.items) byTopic[it.topic] = (byTopic[it.topic] || 0) + 1;
    for (const [topic, count] of Object.entries(byTopic)) expect(count, topic).toBeGreaterThanOrEqual(20);
    // Markdown the answer renderer understands: `code`, **bold**, "- " bullets, "1. " steps.
    const known = /(`[^`]+`)|(\*\*[^*]+\*\*)/g;
    const deco = /[☀-➿⭐★☆]|[\u{1F300}-\u{1FAFF}]/u;
    for (const it of set.items) {
      expect(it.answer.length, it.id).toBeGreaterThan(400);
      expect(it.answer, it.id).toContain('Interview tip:');
      const left = it.answer.replace(known, '');
      expect(left, `${it.id} has a stray * or backtick`).not.toMatch(/[*`]/);
      expect(left, `${it.id} has a $ (rendered as maths)`).not.toMatch(/\$/);
      expect(it.answer, `${it.id} has a heading or emoji`).not.toMatch(/^#+ /m);
      expect(deco.test(it.answer + it.title), `${it.id} has a decorative symbol`).toBe(false);
      expect(it.answer, `${it.id} wraps code in bold (shows literal backticks)`).not.toMatch(/\*\*`[^`]+`\*\*/);
      expect(it.answer, `${it.id} has chatbot filler`).not.toMatch(/\b(certainly|great question|let's dive|delve|in conclusion|as an ai)\b|—/i);
      if (it.code) expect(LANG_LABEL[codeLang(it)], `${it.id} code language`).toBeTruthy();
    }
    // The other sets' statements, explanations and approach ideas: no stray markdown or emoji either.
    const strip = (t) => String(t || '').replace(known, '');
    for (const s of INTERVIEW_SETS.filter(x => x.kind !== 'concept')) {
      for (const it of s.items) {
        for (const f of ['prompt', 'explanation']) expect(strip(it[f]), `${it.id}.${f}`).not.toMatch(/[*`]|^#+ /m);
        for (const a of approachesFor(it)?.list || []) expect(strip(a.idea), `${it.id} approach "${a.title}"`).not.toMatch(/[*`]/);
      }
    }
    const codes = set.items.filter(i => i.code).map(i => i.code.trim());
    expect(new Set(codes).size, 'every code example is unique').toBe(codes.length);
  });

  it('compiles every JSX example in Interview Questions', async () => {
    const { transform } = await import('esbuild');
    for (const it of findInterviewSet('interview-questions').items.filter(i => codeLang(i) === 'jsx')) {
      await expect(transform(it.code, { loader: 'jsx' }), it.id).resolves.toBeTruthy();
    }
  });
  it('has every set with unique ids and complete items', () => {
    expect(INTERVIEW_SETS.map(s => [s.id, s.items.length])).toEqual([['sql-50', 50], ['dsa-75', 75], ['programming-essentials', 50], ['js-30', 30], ['interview-questions', 214]]);
    const ids = INTERVIEW_SETS.flatMap(s => s.items.map(i => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of INTERVIEW_SETS) {
      for (const it of s.items) {
        expect(it.title && it.difficulty && it.topic, it.id).toBeTruthy();
        expect(['Easy', 'Medium', 'Hard']).toContain(it.difficulty);
        if (s.kind === 'sql') expect(it.prompt && it.solution && it.explanation, it.id).toBeTruthy();
        if (s.kind === 'python') {
          expect(it.fn && it.params && it.solution && it.tests.length >= 3, it.id).toBeTruthy();
          expect(it.solution, it.id).toContain(`def ${it.fn}(`);
        }
        if (s.kind === 'concept') expect(it.answer.length, it.id).toBeGreaterThan(80);
        if (s.kind === 'javascript') {
          expect(it.tests.length >= 3 && it.tests.every(t => t.code.includes('return')), it.id).toBeTruthy();
          expect(it.solution, it.id).toContain(it.cls ? `class ${it.fn} ` : `function ${it.fn}(`);
        }
      }
    }
  });

  it('every coding problem has several approaches with one recommended', () => {
    for (const set of INTERVIEW_SETS.filter(s => s.kind !== 'concept')) {
      for (const item of set.items) {
        const { list, pick } = approachesFor(item);
        expect(list.length, item.id).toBeGreaterThanOrEqual(2);
        expect(list.filter(a => a.recommended), item.id).toHaveLength(1);
        expect(pick, item.id).toBeTruthy();
        for (const a of list) expect(a.title && a.idea && a.code, `${item.id} ${a.title}`).toBeTruthy();
      }
    }
  });

  it('every SQL answer runs on a fresh practice database and returns rows', async () => {
    const SQL = await initSqlJs();
    for (const p of findInterviewSet('sql-50').items) {
      const db = new SQL.Database();
      db.exec(INTERVIEW_SQL_SCHEMA);
      const res = db.exec(p.solution);
      expect(res.at(-1)?.values.length, p.id).toBeGreaterThan(0);
      db.close();
    }
  });

  it('builds a Python check program and reads its result line', () => {
    const p = findInterviewSet('dsa-75').items[0];
    const src = buildPythonCheck(p, p.solution, 2);
    expect(src).toContain('def pair_sum(nums, target):');
    expect(src).toContain('_arb_run("pair_sum"');
    expect(parsePythonCheck('hello\n__ARB_RESULT__{"results":[{"ok":true,"got":1}]}\n')).toEqual({ printed: 'hello', result: { results: [{ ok: true, got: 1 }] } });
    expect(pyRepr([true, null, 'a', [1]])).toBe('[True, None, "a", [1]]');
  });
});

const tmp = path.join(os.tmpdir(), `arb-interview-db-${process.pid}-${Date.now()}.json`);
const E = 'prep@example.test';
let app; let tok;

describe('interview progress API', () => {
  beforeAll(async () => {
    fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
    Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test' });
    app = (await import('../server/app.js')).default;
    const db$ = await import('../server/db.js');
    const db = db$.getDb();
    db.learners[E] = { name: 'Prep Learner', email: E, regNo: 'PREP01', phone: '9999999999', learnerId: 'ARB-STU-PREP01', passwordHash: bcrypt.hashSync('Pw#12345', 10), emailVerified: true };
    db$.saveDb(db);
    tok = (await request(app).post('/api/learners/login').send({ email: E, password: 'Pw#12345', regNo: 'PREP01' })).body.token;
  });
  afterAll(() => { try { fs.unlinkSync(tmp); } catch { /* ignore */ } });

  it('needs a signed-in learner', async () => {
    expect((await request(app).get('/api/interview/progress')).status).toBe(401);
  });

  const COURSES = ['python-programming', 'sql-mastery', 'web-development', 'data-science-ai'];
  /** Gives the learner one certificate per entry: [courseId, status]. */
  const setCertificates = async (list) => {
    const db$ = await import('../server/db.js');
    const db = db$.getDb();
    db.certificates = (db.certificates || []).filter(c => c.userId !== E);
    list.forEach(([courseId, status], i) => db.certificates.push({ certificateId: `ARB-T-2026-PREP000${i}`, userId: E, courseId, status }));
    db$.saveDb(db);
  };
  const allFour = () => setCertificates(COURSES.map(c => [c, 'active']));

  it('stays locked until the learner holds any 3 active certificates for different courses', async () => {
    const progress = () => request(app).get('/api/interview/progress').set('X-Learner-Token', tok);
    const mark = () => request(app).post('/api/interview/solved').set('X-Learner-Token', tok).send({ setId: 'sql-50', itemId: 'sql-01' });
    const plan = () => request(app).post('/api/interview/plan').set('X-Learner-Token', tok).send({ setId: 'sql-50', perDay: 2, days: [1] });

    await setCertificates([]);
    let p = (await progress()).body;
    expect(p.unlocked).toBe(false);
    expect(p.certificates).toEqual({ earned: 0, required: 3 });
    expect((await mark()).body.code).toBe('INTERVIEW_LOCKED');
    expect((await plan()).status).toBe(403);

    await setCertificates(COURSES.slice(0, 2).map(c => [c, 'active']));
    p = (await progress()).body;
    expect(p.unlocked).toBe(false);
    expect(p.certificates.earned).toBe(2);
    expect((await mark()).status).toBe(403);

    await setCertificates(COURSES.slice(0, 3).map((c, i) => [c, i === 2 ? 'revoked' : 'active']));
    expect((await progress()).body.unlocked).toBe(false);

    await setCertificates(COURSES.map(() => ['python-programming', 'active'])); // 4 copies of one course
    expect((await progress()).body.certificates.earned).toBe(1);

    await setCertificates(COURSES.slice(1).map(c => [c, 'active'])); // any 3 courses
    p = (await progress()).body;
    expect(p.unlocked).toBe(true);
    expect(p.certificates.earned).toBe(3);
  });

  it('is always open to an admin, even alongside a locked learner session', async () => {
    await setCertificates([]);
    const jwt = (await import('jsonwebtoken')).default;
    const { JWT_SECRET } = await import('../server/middleware/auth.js');
    const { getDb } = await import('../server/db.js');
    const admin = `Bearer ${jwt.sign({ role: 'admin', adminId: getDb().admin.adminId }, JWT_SECRET)}`;
    const p = (await request(app).get('/api/interview/progress').set('X-Learner-Token', tok).set('Authorization', admin)).body;
    expect(p.unlocked).toBe(true);
    expect((await request(app).post('/api/interview/solved').set('X-Learner-Token', tok).set('Authorization', admin).send({ setId: 'sql-50', itemId: 'sql-01' })).status).toBe(200);
    // a forged admin token does not open it
    const fake = `Bearer ${jwt.sign({ role: 'admin', adminId: getDb().admin.adminId }, 'wrong-secret')}`;
    expect((await request(app).get('/api/interview/progress').set('X-Learner-Token', tok).set('Authorization', fake)).body.unlocked).toBe(false);
  });

  it('opens for everyone signed in when INTERVIEW_LOCK=off', async () => {
    await setCertificates([]);
    process.env.INTERVIEW_LOCK = 'off';
    try {
      expect((await request(app).get('/api/interview/progress').set('X-Learner-Token', tok)).body.unlocked).toBe(true);
      expect((await request(app).post('/api/interview/solved').set('X-Learner-Token', tok).send({ setId: 'sql-50', itemId: 'sql-01' })).status).toBe(200);
    } finally {
      delete process.env.INTERVIEW_LOCK;
    }
    expect((await request(app).get('/api/interview/progress').set('X-Learner-Token', tok)).body.unlocked).toBe(false);
  });

  it('records, lists and clears solved items', async () => {
    await allFour();
    const mark = (body) => request(app).post('/api/interview/solved').set('X-Learner-Token', tok).send(body);
    expect((await mark({ setId: 'sql-50', itemId: 'sql-01' })).status).toBe(200);
    expect((await mark({ setId: 'dsa-75', itemId: 'dsa-10' })).status).toBe(200);
    expect((await mark({ setId: 'dsa-75', itemId: 'nope' })).status).toBe(404);
    const p = (await request(app).get('/api/interview/progress').set('X-Learner-Token', tok)).body.progress;
    expect(Object.keys(p['sql-50'])).toEqual(['sql-01']);
    expect(Object.keys(p['dsa-75'])).toEqual(['dsa-10']);
    const plan = (body) => request(app).post('/api/interview/plan').set('X-Learner-Token', tok).send(body);
    expect((await plan({ setId: 'programming-essentials', perDay: 0, days: [1] })).status).toBe(400);
    expect((await plan({ setId: 'programming-essentials', perDay: 2, days: [] })).status).toBe(400);
    const saved = await plan({ setId: 'programming-essentials', perDay: 2, days: [5, 1, 1, 9] });
    expect(saved.body.plans['programming-essentials']).toMatchObject({ perDay: 2, days: [1, 5] });
    expect((await request(app).get('/api/interview/progress').set('X-Learner-Token', tok)).body.plans['programming-essentials'].perDay).toBe(2);
    expect((await plan({ setId: 'programming-essentials', clear: true })).body.plans).toEqual({});
    const cleared = (await mark({ setId: 'sql-50', itemId: 'sql-01', solved: false })).body.progress;
    expect(cleared['sql-50']).toEqual({});
  });
});
