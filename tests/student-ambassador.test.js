import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { parseLocation, paths } from '../src/router.js';
const parsePath = (p) => parseLocation({ pathname: p, search: '' });

// Student Ambassador applications: one uploaded photo as JPG/PNG or PDF (PDF up to 1 MB).
const tmp = path.join(os.tmpdir(), `arb-amb-db-${process.pid}-${Date.now()}.json`);
let app;
const base = (email) => ({ name: 'Asha Rao', email, phone: '9876543210', college: 'JNTU Hyderabad', city: 'Hyderabad', why: 'I want to help my classmates learn to code.', doneBefore: 'no' });
const jpg = 'data:image/jpeg;base64,' + Buffer.from('fake-jpeg-bytes').toString('base64');
const pdf = (bytes) => 'data:application/pdf;base64,' + Buffer.alloc(bytes, 7).toString('base64');

beforeAll(async () => {
  fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
  Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test', ARB_OUTBOX_DIR: path.join(os.tmpdir(), `arb-amb-outbox-${process.pid}`) });
  app = (await import('../server/app.js')).default;
});
afterAll(() => { try { fs.unlinkSync(tmp); } catch { /* ignore */ } });

describe('Student Ambassador applications', () => {
  it('lives at /student-ambassador, and old /google-ambassador links still open it', () => {
    expect(paths.studentAmbassador()).toBe('/student-ambassador');
    expect(parsePath('/student-ambassador').name).toBe('student-ambassador');
    expect(parsePath('/google-ambassador').name).toBe('student-ambassador');
  });

  it('accepts a JPG photo', async () => {
    const res = await request(app).post('/api/ambassadors/apply').send({ ...base(`a${Date.now()}@example.test`), photo: jpg, photoName: 'me.jpg' });
    expect(res.status).toBe(201);
  });

  it('accepts a PDF up to 1 MB and keeps its file name', async () => {
    const email = `p${Date.now()}@example.test`;
    const res = await request(app).post('/api/ambassadors/apply').send({ ...base(email), photo: pdf(900 * 1024), photoName: 'photo.pdf' });
    expect(res.status).toBe(201);
    const { getDb } = await import('../server/db.js');
    const saved = getDb().ambassadorApplications.find(a => a.email === email);
    expect(saved.photo.startsWith('data:application/pdf')).toBe(true);
    expect(saved.photoName).toBe('photo.pdf');
  });

  it('rejects a missing upload, other file types and PDFs over 1 MB', async () => {
    for (const photo of ['', 'data:application/zip;base64,AAAA', pdf(1100 * 1024)]) {
      const res = await request(app).post('/api/ambassadors/apply').send({ ...base(`r${Date.now()}${photo.length}@example.test`), photo });
      expect(res.status).toBe(400);
      expect(res.body.errors.photo).toMatch(/JPG, PNG or PDF/);
    }
  });
});
