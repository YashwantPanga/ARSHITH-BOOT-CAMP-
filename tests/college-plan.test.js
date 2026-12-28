import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { formatToRegex, rollMatches, normJoinCode } from '../server/lib/collegePlan.js';

// College Plan (paid mode): a college's students join with its code, study one course at a time free,
// pay after failing a course, and get free access back after passing one.
const tmp = path.join(os.tmpdir(), `arb-college-plan-${process.pid}-${Date.now()}.json`);
let app; let db$; let admin;
let vjit; let mlrit;

const register = (body) => request(app).post('/api/learners/register').send({ name: 'College Student', phone: '9000000000', password: 'Pw#12345', ...body });
const tokens = {};
const enrol = (email, courseId) => request(app).post('/api/enrollment').set('X-Learner-Token', tokens[email]).send({ userId: email, courseId });
const state = async (email) => (await request(app).get(`/api/enrollment?userId=${encodeURIComponent(email)}`).set('X-Learner-Token', tokens[email])).body;

/** Records a final exam result directly (the full proctored flow is tested elsewhere). */
function finalResult(email, courseId, passed, minutesAgo = 0) {
  const db = db$.getDb();
  if (!db.finalTestAttempts) db.finalTestAttempts = [];
  db.finalTestAttempts.push({ id: `t-${Math.random()}`, userId: email, courseId, passed, percentage: passed ? 90 : 40, submittedAt: new Date(Date.now() - minutesAgo * 60000).toISOString() });
  db$.saveDb(db);
}

beforeAll(async () => {
  fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
  Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test', PAID_COURSES: 'on' });
  app = (await import('../server/app.js')).default;
  db$ = await import('../server/db.js');
  const { JWT_SECRET } = await import('../server/middleware/auth.js');
  admin = { Authorization: `Bearer ${jwt.sign({ role: 'admin', adminId: db$.getDb().admin.adminId }, JWT_SECRET)}` };
  const mk = async (body) => (await request(app).post('/api/admin/campus/colleges').set(admin).send(body)).body.college;
  vjit = await mk({ name: 'Vidya Jyothi Institute', code: 'VJIT', city: 'Hyderabad', state: 'Telangana', domains: 'vjit.ac.in' });
  mlrit = await mk({ name: 'MLR Institute', code: 'MLRIT', city: 'Hyderabad', state: 'Telangana' });
});
afterAll(() => { delete process.env.PAID_COURSES; try { fs.unlinkSync(tmp); } catch { /* ignore */ } });

describe('roll number formats and codes', () => {
  it('reads formats written like roll numbers', () => {
    expect(formatToRegex('21CS###').test('21CS045')).toBe(true);
    expect(formatToRegex('21CS###').test('21EC045')).toBe(false);
    expect(rollMatches('22R21A0501', ['##R21A####'])).toBe(true);
    expect(rollMatches('ANY1', [])).toBe(true);
    expect(normJoinCode(' vjit – 7k2p9xqm ')).toBe('VJIT-7K2P9XQM');
  });
});

describe('admin sets up the college plan', () => {
  it('turns the plan on and gets an unguessable join code', async () => {
    const r = await request(app).put(`/api/admin/campus/colleges/${vjit.id}/plan`).set(admin).send({ freeAccess: true, rollFormats: '21CS###, 22CS###', seatLimit: 3 });
    expect(r.status).toBe(200);
    vjit = r.body.college;
    expect(vjit.plan.joinCode).toMatch(/^VJIT-[A-Z2-9]{8}$/);
    const m = await request(app).put(`/api/admin/campus/colleges/${mlrit.id}/plan`).set(admin).send({ freeAccess: true });
    mlrit = m.body.college;
    expect(mlrit.plan.joinCode).not.toBe(vjit.plan.joinCode);
  });

  it('rejects bad settings', async () => {
    const r = await request(app).put(`/api/admin/campus/colleges/${mlrit.id}/plan`).set(admin).send({ rollFormats: 'bad format!' });
    expect(r.status).toBe(400);
    const e = await request(app).put(`/api/admin/campus/colleges/${mlrit.id}/plan`).set(admin).send({ requireCollegeEmail: true });
    expect(e.status).toBe(400); // MLRIT has no email domain
  });

  it('is admin only', async () => {
    expect([401, 404]).toContain((await request(app).put(`/api/admin/campus/colleges/${vjit.id}/plan`).send({ freeAccess: false })).status);
  });
});

describe('students join with the college code', () => {
  it('signs up a student with the code and roll number', async () => {
    const r = await register({ email: 'asha@cp.test', regNo: '21CS045', collegeCode: vjit.plan.joinCode.toLowerCase() });
    expect(r.status).toBe(201);
    expect(r.body.learner.college.name).toBe('Vidya Jyothi Institute');
    tokens['asha@cp.test'] = r.body.token;
  });

  it('refuses a roll number that is already registered at the college', async () => {
    const r = await register({ email: 'copy@cp.test', regNo: '21cs045', collegeCode: vjit.plan.joinCode });
    expect(r.status).toBe(409);
    expect(r.body.field).toBe('regNo');
  });

  it('refuses a roll number in the wrong format', async () => {
    const r = await register({ email: 'wrong@cp.test', regNo: '21EC111', collegeCode: vjit.plan.joinCode });
    expect(r.status).toBe(400);
    expect(r.body.field).toBe('regNo');
  });

  it('allows the same roll number at a different college', async () => {
    const r = await register({ email: 'mlr@cp.test', regNo: '21CS045', collegeCode: mlrit.plan.joinCode });
    expect(r.status).toBe(201);
    expect(r.body.learner.college.name).toBe('MLR Institute');
    tokens['mlr@cp.test'] = r.body.token;
  });

  it('refuses a duplicate email', async () => {
    expect((await register({ email: 'asha@cp.test', regNo: '21CS046', collegeCode: vjit.plan.joinCode })).status).toBe(409);
  });

  it('keeps a student in one college for good', async () => {
    const r = await request(app).post('/api/learners/me/college').set('X-Learner-Token', tokens['mlr@cp.test']).send({ collegeCode: vjit.plan.joinCode, regNo: '21CS099' });
    expect(r.status).toBe(409);
    expect(r.body.message).toMatch(/only one college/);
  });

  it('lets an existing account join later, and locks the roll number', async () => {
    const r = await register({ email: 'dev@cp.test', regNo: 'DEV1234' });
    tokens['dev@cp.test'] = r.body.token;
    const j = await request(app).post('/api/learners/me/college').set('X-Learner-Token', tokens['dev@cp.test']).send({ collegeCode: vjit.plan.joinCode, regNo: '22CS010' });
    expect(j.status).toBe(200);
    expect(j.body.learner.regNo).toBe('22CS010');
    const edit = await request(app).put('/api/learners/me').set('X-Learner-Token', tokens['dev@cp.test']).send({ regNo: '22CS011' });
    expect(edit.status).toBe(409);
  });

  it('stops joining when all seats are taken', async () => {
    const ok = await register({ email: 'third@cp.test', regNo: '21CS003', collegeCode: vjit.plan.joinCode });
    expect(ok.status).toBe(201); // seat 3 of 3
    const full = await register({ email: 'fourth@cp.test', regNo: '21CS004', collegeCode: vjit.plan.joinCode });
    expect(full.status).toBe(403);
    expect(full.body.message).toMatch(/seats/);
  });

  it('retires the old code when a new one is made', async () => {
    const old = vjit.plan.joinCode;
    const r = await request(app).post(`/api/admin/campus/colleges/${vjit.id}/plan/new-code`).set(admin);
    vjit = r.body.college;
    await request(app).put(`/api/admin/campus/colleges/${vjit.id}/plan`).set(admin).send({ seatLimit: 0 });
    const res = await register({ email: 'late@cp.test', regNo: '21CS005', collegeCode: old });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/replaced/);
  });

  it('blocks guessing after too many wrong codes', async () => {
    let last;
    for (let i = 0; i < 11; i++) last = await register({ email: `guess${i}@cp.test`, regNo: `21CS2${String(i).padStart(2, '0')}`, collegeCode: `VJIT-AAAAAAA${'BCDEFGHJKLM'[i]}` });
    expect(last.status).toBe(429);
  });
});

describe('free courses, one at a time, pay after a fail', () => {
  const A = 'asha@cp.test';
  it('does not let a course be paid for while the free slot is open', async () => {
    const q = await request(app).get('/api/payments/quote?courseId=python-programming').set('X-Learner-Token', tokens[A]);
    expect(q.status).toBe(409);
    expect(q.body.code).toBe('COLLEGE_FREE');
  });

  it('starts the first course free', async () => {
    const r = await enrol(A, 'python-programming');
    expect(r.status).toBe(200);
    expect(r.body.courses['python-programming']).toBe('active');
    expect(r.body.college.activeCourseId).toBe('python-programming');
  });

  it('while the free course is unfinished, another course is not free but can be bought', async () => {
    const r = await enrol(A, 'sql-mastery');
    expect(r.status).toBe(402);
    expect(r.body.code).toBe('PAYMENT_REQUIRED');
    expect(r.body.message).toMatch(/not finished yet/);
    const q = await request(app).get('/api/payments/quote?courseId=sql-mastery').set('X-Learner-Token', tokens[A]);
    expect(q.status).toBe(200);
    expect(q.body.originalPaise).toBe(29900);
  });

  it('after a pass, the next course is free', async () => {
    finalResult(A, 'python-programming', true, 30);
    const r = await enrol(A, 'sql-mastery');
    expect(r.status).toBe(200);
    expect((await state(A)).passedCourseIds).toContain('python-programming');
  });

  it('after failing twice, free access pauses and payment is needed', async () => {
    finalResult(A, 'sql-mastery', false, 20);
    finalResult(A, 'sql-mastery', false, 10);
    const st = await state(A);
    expect(st.courses['sql-mastery']).toBe('failed');
    expect(st.college.mustPay).toBe(true);
    const r = await enrol(A, 'web-development');
    expect(r.status).toBe(402);
    expect(r.body.message).toMatch(/free access is paused/);
    const reopen = await enrol(A, 'sql-mastery');
    expect(reopen.status).toBe(402);
    expect(reopen.body.price).toBe(299);
  });

  it('after paying and passing, the next course is free again', async () => {
    const { enrol: enrolLib } = await import('../server/lib/enrollment.js');
    const db = db$.getDb();
    enrolLib(db, A, 'sql-mastery', { paid: true, by: 'cashfree' }); // what a Cashfree payment does
    db$.saveDb(db);
    finalResult(A, 'sql-mastery', true, 0);
    const st = await state(A);
    expect(st.college.mustPay).toBe(false);
    const r = await enrol(A, 'web-development');
    expect(r.status).toBe(200);
  });

  it('a bought course runs alongside the free one; passing the free one opens the next free course', async () => {
    const D = 'dev@cp.test';
    expect((await enrol(D, 'python-programming')).status).toBe(200); // free
    const { enrol: enrolLib } = await import('../server/lib/enrollment.js');
    const db = db$.getDb();
    enrolLib(db, D, 'sql-mastery', { paid: true, by: 'cashfree' }); // bought while Python is running
    db$.saveDb(db);
    let st = await state(D);
    expect(st.courses['python-programming']).toBe('active');
    expect(st.courses['sql-mastery']).toBe('active');
    expect(st.college.activeCourseId).toBe('python-programming');
    finalResult(D, 'python-programming', true, 0);
    const next = await enrol(D, 'web-development');
    expect(next.status).toBe(200); // free, although the bought SQL course is still running
    st = await state(D);
    expect(st.college.activeCourseId).toBe('web-development');
  });

  it('does not apply to learners outside a college', async () => {
    const out = await register({ email: 'outside@cp.test', regNo: 'OUT1234' });
    tokens['outside@cp.test'] = out.body.token;
    const r = await enrol('outside@cp.test', 'python-programming');
    expect(r.status).toBe(402);
    expect(r.body.college).toBeUndefined();
  });
});

describe('admin sees and manages a college\'s students', () => {
  it('lists only that college\'s students with their progress', async () => {
    const r = await request(app).get(`/api/admin/campus/colleges/${vjit.id}/students`).set(admin);
    expect(r.status).toBe(200);
    const emails = r.body.students.map(s => s.email);
    expect(emails).toContain('asha@cp.test');
    expect(emails).not.toContain('mlr@cp.test');
    const asha = r.body.students.find(s => s.email === 'asha@cp.test');
    expect(asha.passed.length).toBe(2);
    expect(asha.currentCourse).toBeTruthy();
  });

  it('removes a student from the college', async () => {
    const r = await request(app).delete(`/api/admin/campus/colleges/${vjit.id}/students/third@cp.test`).set(admin);
    expect(r.status).toBe(200);
    const list = await request(app).get(`/api/admin/campus/colleges/${vjit.id}/students`).set(admin);
    expect(list.body.students.map(s => s.email)).not.toContain('third@cp.test');
  });

  it('deactivating the college returns students to normal prices', async () => {
    await request(app).put(`/api/admin/campus/colleges/${mlrit.id}`).set(admin).send({ status: 'inactive' });
    const r = await enrol('mlr@cp.test', 'python-programming');
    expect(r.status).toBe(402);
  });
});

describe('activate and deactivate take effect at once', () => {
  const join = (email, roll) => register({ email, regNo: roll, collegeCode: mlrit.plan.joinCode });
  const list = async () => (await request(app).get('/api/admin/campus/colleges').set(admin)).body.colleges.find(c => c.id === mlrit.id);

  it('an inactive college refuses its code, and the admin list says why', async () => {
    const db = db$.getDb(); delete db.collegeJoinFails; db$.saveDb(db); // the guessing test above blocked this address
    const r = await join('off1@cp.test', 'MLR001');
    expect(r.status).toBe(403);
    expect(r.body.message).toMatch(/not active/);
    const c = await list();
    expect(c.joinState.join).toBe(false);
    expect(c.joinState.fix).toBe('activate');
  });

  it('pressing Activate lets the same student sign up straight away', async () => {
    const a = await request(app).put(`/api/admin/campus/colleges/${mlrit.id}`).set(admin).send({ status: 'active' });
    expect(a.body.college.joinState.join).toBe(true);
    const r = await join('off1@cp.test', 'MLR001');
    expect(r.status).toBe(201);
  });

  it('an old record with free access unticked still works when the college is Active', async () => {
    const db = db$.getDb(); db.colleges.find(c => c.id === mlrit.id).plan.freeAccess = false; db$.saveDb(db);
    expect((await list()).joinState.join).toBe(true);
    expect((await join('off2@cp.test', 'MLR002')).status).toBe(201);
  });

  it('making the free plan for an inactive college turns it on', async () => {
    const c = (await request(app).post('/api/admin/campus/colleges').set(admin).send({ name: 'New Inactive College', code: 'NIC', city: 'Vizag', state: 'Andhra Pradesh', status: 'inactive' })).body.college;
    expect(c.status).toBe('inactive');
    const s = await request(app).put(`/api/admin/campus/colleges/${c.id}/plan`).set(admin).send({ seatLimit: 1000 });
    expect(s.body.activated).toBe(true);
    expect(s.body.college.joinState.join).toBe(true);
    expect((await register({ email: 'nic1@cp.test', regNo: '22A51A4243', collegeCode: s.body.college.plan.joinCode })).status).toBe(201);
  });

  it('Deactivate blocks new sign-ups at once', async () => {
    const d = await request(app).put(`/api/admin/campus/colleges/${mlrit.id}`).set(admin).send({ status: 'inactive' });
    expect(d.body.college.joinState.join).toBe(false);
    expect((await join('off3@cp.test', 'MLR003')).status).toBe(403);
  });
});
