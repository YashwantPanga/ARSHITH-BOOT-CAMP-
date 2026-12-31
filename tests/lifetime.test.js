import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import request from 'supertest';
import bcrypt from 'bcryptjs';

// Lifetime Access: one payment opens every course and Interview Prep. Cashfree's API is mocked: an order stays
// ACTIVE until the test marks it paid; webhooks are signed exactly as Cashfree signs them.
const tmp = path.join(os.tmpdir(), `arb-life-db-${process.pid}-${Date.now()}.json`);
const A = 'payer@example.test';
const B = 'other@example.test';
const C = 'prep-buyer@example.test';
const SECRET = 'cf_test_secret_123';
let app; let db$; const tok = {};
const realFetch = global.fetch;
const paid = new Set();
const created = {};

const as = (email) => ({ 'X-Learner-Token': tok[email] });
const order = (email, courseId) => request(app).post('/api/payments/order').set(as(email)).send({ courseId });
const prepOrder = (email) => request(app).post('/api/payments/order').set(as(email)).send({ product: 'interview' });
const verify = (email, orderId) => request(app).post('/api/payments/verify').set(as(email)).send({ orderId });
const state = async (email) => (await request(app).get('/api/enrollment').set(as(email))).body;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeAll(async () => {
  fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
  Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test', PAID_COURSES: 'on', CASHFREE_APP_ID: 'cf_app_test', CASHFREE_SECRET_KEY: SECRET, CASHFREE_ENV: 'sandbox' });
  global.fetch = vi.fn(async (url, opts = {}) => {
    const u = String(url);
    if (!u.startsWith('https://sandbox.cashfree.com/pg/')) return realFetch(url, opts);
    if (opts.headers?.['x-client-secret'] !== SECRET) return json({ message: 'authentication failed' }, 401);
    if (u.endsWith('/pg/orders') && opts.method === 'POST') {
      const body = JSON.parse(opts.body);
      created[body.order_id] = body;
      return json({ order_id: body.order_id, order_amount: body.order_amount, payment_session_id: `session_${body.order_id}`, order_status: 'ACTIVE' });
    }
    const m = u.match(/\/pg\/orders\/([^/]+)(\/payments)?$/);
    if (m && m[2]) return json(paid.has(m[1]) ? [{ cf_payment_id: 5551, payment_status: 'SUCCESS' }] : []);
    if (m) return json({ order_id: m[1], order_status: paid.has(m[1]) ? 'PAID' : 'ACTIVE' });
    return json({ message: 'not found' }, 404);
  });
  app = (await import('../server/app.js')).default;
  db$ = await import('../server/db.js');
  const db = db$.getDb();
  for (const [email, id] of [[A, 'ARB-STU-PAY001'], [B, 'ARB-STU-OTH001'], [C, 'ARB-STU-PRP001']]) {
    db.learners[email] = { name: 'Learner ' + id, email, regNo: id.slice(-6), phone: '9876543210', learnerId: id, passwordHash: bcrypt.hashSync('Pw#12345', 10), emailVerified: true };
    db.students = [{ id, name: 'Learner ' + id, email, status: 'active' }, ...(db.students || [])];
  }
  db$.saveDb(db);
  for (const [email, reg] of [[A, 'PAY001'], [B, 'OTH001'], [C, 'PRP001']]) tok[email] = (await request(app).post('/api/learners/login').send({ email, password: 'Pw#12345', regNo: reg })).body.token;
});
afterAll(() => {
  global.fetch = realFetch;
  for (const k of ['PAID_COURSES', 'CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY', 'CASHFREE_ENV', 'COURSE_PRICE', 'INTERVIEW_PRICE']) delete process.env[k];
  try { fs.unlinkSync(tmp); } catch { /* ignore */ }
});

const lifeOrder = (email, extra = {}) => request(app).post('/api/payments/order').set(as(email)).send({ product: 'lifetime', ...extra });
const enrolIn = (email, courseId) => request(app).post('/api/enrollment').set(as(email)).send({ courseId });

describe('Lifetime Access', () => {
  it('costs ₹5,000 and opens nothing until the payment is confirmed', async () => {
    const r = await lifeOrder(A);
    expect(r.body).toMatchObject({ amount: 5000, kind: 'lifetime', title: 'Lifetime Access' });
    expect(created[r.body.orderId].order_amount).toBe(5000);
    expect((await verify(A, r.body.orderId)).status).toBe(409);
    expect(await state(A)).toMatchObject({ lifetime: false });
    expect((await enrolIn(A, 'python-programming')).status).toBe(402);
  });

  it('opens every course and Interview Prep once paid', async () => {
    const { orderId } = (await lifeOrder(A)).body;
    paid.add(orderId);
    expect((await verify(A, orderId)).body).toMatchObject({ success: true, kind: 'lifetime', lifetime: true, interviewUnlocked: true });
    for (const c of db$.getDb().courses) expect((await enrolIn(A, c.id)).status, c.id).toBe(200);
    expect((await request(app).get('/api/interview/progress').set(as(A))).body.unlocked).toBe(true);
    expect((await lifeOrder(A)).status).toBe(409);
  });

  it('opens a course that is added later', async () => {
    const db = db$.getDb();
    db.courses.push({ ...db.courses[0], id: 'brand-new-course', slug: 'brand-new-course', title: 'Brand New Course' });
    db$.saveDb(db);
    expect((await order(A, 'brand-new-course')).status).toBe(409); // nothing to pay
    expect((await enrolIn(A, 'brand-new-course')).status).toBe(200);
  });

  it('is only for the learner who paid', async () => {
    expect((await enrolIn(B, 'python-programming')).status).toBe(402);
    expect((await request(app).get('/api/interview/progress').set(as(B))).body.unlocked).toBe(false);
  });

  it('is granted by the Cashfree webhook when the browser never comes back', async () => {
    const { orderId } = (await lifeOrder(C)).body;
    const body = JSON.stringify({ type: 'PAYMENT_SUCCESS_WEBHOOK', data: { order: { order_id: orderId, order_amount: 5000 }, payment: { payment_status: 'SUCCESS', cf_payment_id: 77 } } });
    const ts = String(Date.now());
    const sig = crypto.createHmac('sha256', SECRET).update(ts + body).digest('base64');
    await request(app).post('/api/payments/webhook').set({ 'Content-Type': 'application/json', 'x-webhook-timestamp': ts, 'x-webhook-signature': sig }).send(body);
    expect(await state(C)).toMatchObject({ lifetime: true });
  });
});
