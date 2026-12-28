import express from 'express';
import { getDb, saveDb, readDb } from '../db.js';
import { priceFor, enrolmentState } from '../lib/enrollment.js';
import * as Plan from '../lib/collegePlan.js';
import { interviewPrice } from '../lib/interviewAccess.js';
import * as C from '../lib/campus.js';

// Campus Rewards API. /api/admin/* is behind adminGate, so only a signed-in admin reaches the admin
// routes. Learners only ever type a college voucher code at checkout (see paymentRoutes.js).
const router = express.Router();
const adminName = (req) => req.admin?.email || req.admin?.adminId || 'admin';
const fail = (res, r) => res.status(r.status || 400).json({ success: false, message: r.message || Object.values(r.errors || {})[0] || 'Please check the details.', errors: r.errors, code: r.code });

/* ------------------------------------------------------------------ learner: check a code */

router.post('/campus/vouchers/validate', (req, res) => {
  if (!req.learnerEmail) return res.status(401).json({ success: false, code: 'LEARNER_AUTH_REQUIRED', message: 'Please sign in.' });
  const db = getDb();
  const body = req.body || {};
  let item;
  if (body.product === 'interview') item = { kind: 'interview', courseId: 'interview-prep', pricePaise: interviewPrice() * 100, title: 'Interview Prep' };
  else {
    const course = (db.courses || []).find(c => c.id === body.courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    item = { kind: 'course', courseId: course.id, pricePaise: priceFor(course.id) * 100, title: course.title };
  }
  const r = C.validate(db, req.learnerEmail, body.code, item, item.pricePaise);
  saveDb(db);
  if (!r.ok) return fail(res, r);
  res.json({ success: true, title: item.title, ...r.quote });
});

/* ------------------------------------------------------------------ admin */

router.get('/admin/campus/overview', (req, res) => {
  res.json({ success: true, analytics: C.analytics(readDb()) });
});

router.get('/admin/campus/colleges', (req, res) => {
  const db = readDb();
  const stats = C.analytics(db).byCollege;
  res.json({ success: true, colleges: (db.colleges || []).map(c => ({ ...c, stats: stats.find(s => s.id === c.id), planStudents: Plan.collegeStudents(db, c.id).length, joinState: Plan.joinState(db, c) })) });
});

router.post('/admin/campus/colleges', (req, res) => {
  const db = getDb();
  const r = C.addCollege(db, req.body || {}, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.status(201).json({ success: true, college: r.college });
});

router.put('/admin/campus/colleges/:id', (req, res) => {
  const db = getDb();
  const r = C.updateCollege(db, req.params.id, req.body || {}, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true, college: { ...r.college, joinState: Plan.joinState(db, r.college) } });
});

/* ---- College Plan: free access for a college's students (rules in lib/collegePlan.js) ---- */

router.put('/admin/campus/colleges/:id/plan', (req, res) => {
  const db = getDb();
  const r = Plan.updatePlan(db, req.params.id, req.body || {}, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true, activated: !!r.activated, college: { ...r.college, joinState: Plan.joinState(db, r.college) } });
});

router.post('/admin/campus/colleges/:id/plan/new-code', (req, res) => {
  const db = getDb();
  const r = Plan.regenerateJoinCode(db, req.params.id, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true, college: r.college });
});

router.get('/admin/campus/colleges/:id/students', (req, res) => {
  const db = readDb();
  const college = (db.colleges || []).find(c => c.id === req.params.id);
  if (!college) return res.status(404).json({ success: false, message: 'College not found.' });
  const title = (id) => (db.courses || []).find(c => c.id === id)?.title || id;
  const students = Plan.collegeStudents(db, college.id).map(l => {
    const st = enrolmentState(db, l.email);
    return {
      email: l.email, name: l.name, regNo: l.regNo, phone: l.phone, learnerId: l.learnerId, joinedAt: l.collegeJoinedAt || null,
      currentCourse: st.college?.activeCourseId ? title(st.college.activeCourseId) : null,
      passed: st.passedCourseIds.map(title),
      failed: Object.entries(st.courses).filter(([, v]) => v === 'failed').map(([k]) => title(k)),
      mustPay: !!st.college?.mustPay
    };
  }).sort((a, b) => String(b.joinedAt).localeCompare(String(a.joinedAt)));
  res.json({ success: true, students });
});

router.delete('/admin/campus/colleges/:id/students/:email', (req, res) => {
  const db = getDb();
  const learner = db.learners?.[String(req.params.email || '').toLowerCase()];
  if (!learner || learner.collegeId !== req.params.id) return res.status(404).json({ success: false, message: 'This student is not in this college.' });
  const r = Plan.removeFromCollege(db, learner.email, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true });
});

router.get('/admin/campus/campaigns', (req, res) => {
  const db = readDb();
  const list = (db.campusCampaigns || []).filter(c => !req.query.collegeId || c.collegeId === req.query.collegeId).map(c => C.campaignView(db, c)).reverse();
  res.json({ success: true, campaigns: list });
});

router.post('/admin/campus/campaigns', (req, res) => {
  const db = getDb();
  const r = C.addCampaign(db, req.body || {}, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.status(201).json({ success: true, campaign: C.campaignView(db, r.campaign) });
});

router.put('/admin/campus/campaigns/:id', (req, res) => {
  const db = getDb();
  const r = C.updateCampaign(db, req.params.id, req.body || {}, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true, campaign: C.campaignView(db, r.campaign) });
});

router.post('/admin/campus/campaigns/:id/new-code', (req, res) => {
  const db = getDb();
  const r = C.regenerateCode(db, req.params.id, adminName(req));
  if (!r.ok) return fail(res, r);
  saveDb(db);
  res.json({ success: true, campaign: C.campaignView(db, r.campaign) });
});

router.get('/admin/campus/redemptions', (req, res) => {
  const db = readDb();
  const list = (db.voucherRedemptions || []).filter(r => !req.query.collegeId || r.collegeId === req.query.collegeId)
    .map(r => ({ ...r, college: (db.colleges || []).find(c => c.id === r.collegeId)?.name || '', learner: db.learners?.[r.email]?.name || '' })).reverse();
  res.json({ success: true, redemptions: list });
});

router.get('/admin/campus/analytics', (req, res) => {
  res.json({ success: true, analytics: C.analytics(readDb()) });
});

router.get('/admin/campus/audit', (req, res) => {
  res.json({ success: true, audit: (readDb().campusAudit || []).slice(-500).reverse() });
});

export default router;
