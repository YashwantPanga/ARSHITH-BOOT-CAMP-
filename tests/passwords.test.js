import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { hashPassword, verifyPassword, isLegacyHash } from '../server/lib/passwords.js';

// Passwords are hashed off the main thread (scrypt); older bcrypt hashes keep working and are upgraded.
const tmp = path.join(os.tmpdir(), `arb-passwords-${process.pid}-${Date.now()}.json`);
let app; let db$;

beforeAll(async () => {
  fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
  Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test' });
  app = (await import('../server/app.js')).default;
  db$ = await import('../server/db.js');
});
afterAll(() => { try { fs.unlinkSync(tmp); } catch { /* ignore */ } });

describe('password hashing', () => {
  it('hashes with a fresh salt and verifies', async () => {
    const a = await hashPassword('Pw#12345');
    const b = await hashPassword('Pw#12345');
    expect(a).toMatch(/^scrypt\$/);
    expect(a).not.toBe(b);
    expect(await verifyPassword('Pw#12345', a)).toBe(true);
    expect(await verifyPassword('wrong', a)).toBe(false);
    expect(await verifyPassword('x', '')).toBe(false);
    expect(await verifyPassword('x', 'scrypt$broken')).toBe(false);
  });

  it('still accepts older bcrypt hashes', async () => {
    const old = bcrypt.hashSync('Pw#12345', 4);
    expect(isLegacyHash(old)).toBe(true);
    expect(await verifyPassword('Pw#12345', old)).toBe(true);
    expect(await verifyPassword('nope', old)).toBe(false);
  });

  it('an old account signs in and its hash is upgraded', async () => {
    const db = db$.getDb();
    db.learners['oldhash@pw.test'] = { learnerId: 'LOLD1', email: 'oldhash@pw.test', name: 'Old Hash', regNo: 'OLD001', phone: '9000000000', passwordHash: bcrypt.hashSync('Pw#12345', 4), createdAt: new Date().toISOString() };
    db$.saveDb(db);
    const bad = await request(app).post('/api/learners/login').send({ email: 'oldhash@pw.test', regNo: 'OLD001', password: 'wrong1' });
    expect(bad.status).toBe(401);
    const ok = await request(app).post('/api/learners/login').send({ email: 'oldhash@pw.test', regNo: 'OLD001', password: 'Pw#12345' });
    expect(ok.status).toBe(200);
    expect(db$.getDb().learners['oldhash@pw.test'].passwordHash).toMatch(/^scrypt\$/);
    const again = await request(app).post('/api/learners/login').send({ email: 'oldhash@pw.test', regNo: 'OLD001', password: 'Pw#12345' });
    expect(again.status).toBe(200);
  });

  it('a new account can change its password and sign in with the new one', async () => {
    const r = await request(app).post('/api/learners/register').send({ email: 'newpw@pw.test', regNo: 'NEW001', name: 'New Pw', phone: '9000000000', password: 'Pw#12345' });
    expect(r.status).toBe(201);
    const c = await request(app).post('/api/learners/change-password').set('X-Learner-Token', r.body.token).send({ currentPassword: 'Pw#12345', newPassword: 'Next#678' });
    expect(c.status).toBe(200);
    expect((await request(app).post('/api/learners/login').send({ email: 'newpw@pw.test', regNo: 'NEW001', password: 'Next#678' })).status).toBe(200);
    expect((await request(app).post('/api/learners/login').send({ email: 'newpw@pw.test', regNo: 'NEW001', password: 'Pw#12345' })).status).toBe(401);
  });
});
