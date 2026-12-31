// Course enrolment rules.
//  - A learner can hold several courses at once.
//  - Courses are paid, except FREE_COURSES: coursePrice(courseId) (₹299; AI & Data Science ₹399), unlocked by a Cashfree payment
//    (routes/paymentRoutes.js) or the admin.
//  - Lifetime Access (lib/lifetimeAccess.js) opens every course, and restarts a failed one, without paying.
//  - PAID_COURSES=off in .env makes every course free.
//  - Failing a course's final twice closes it. Buying it again (or restarting, when courses are free) gives
//    two fresh final attempts (attemptOffset) and restarts its module quizzes (progressFrom).
import { finalAttemptsTotal, MAX_FINAL_ATTEMPTS, getPassedFinalAttempt } from '../routes/quizRoutes.js';
import { enrolmentRecord, enrolledCourseIds } from './enrolledCourses.js';
import { hasLifetime } from './lifetimeAccess.js';
import { cashfreeConfigured } from './cashfree.js';
import { collegeAccess, finishFirstMessage, mustPayMessage } from './collegePlan.js';

export const DEFAULT_COURSE_PRICE = 299;
export const COURSE_PRICES = { 'data-science-ai': 399 };
/** Courses without a price: anyone signed in can enrol, no payment. Put a course id here to make it free. */
export const FREE_COURSES = new Set([]);
/** The course highlighted as the best seller on the site. */
export const BEST_SELLER_COURSE = 'data-science-ai';
/** The newest courses: shown with their own "New" tag. */
export const NEW_COURSES = new Set(['ai-resume', 'microsoft-excel', 'chatgpt-ai-tools', 'meta-ads', 'google-ads', 'mongodb', 'postgresql', 'cyber-security']);
/** Rupees for a course. COURSE_PRICE in .env overrides every price (e.g. COURSE_PRICE=1 to try a real payment). */
export function coursePrice(courseId) {
  if (FREE_COURSES.has(courseId)) return 0;
  const v = Number(process.env.COURSE_PRICE);
  if (Number.isInteger(v) && v >= 1) return v;
  return COURSE_PRICES[courseId] ?? DEFAULT_COURSE_PRICE;
}
/** Courses cost money unless PAID_COURSES=off. */
export function paidCourses() {
  return String(process.env.PAID_COURSES || '').trim().toLowerCase() !== 'off';
}
/** What this course costs right now: its price, or 0 when courses are free. */
export const priceFor = (courseId) => (paidCourses() ? coursePrice(courseId) : 0);
const norm = (v) => String(v || '').trim().toLowerCase();

/** 'active' | 'passed' | 'failed' for one enrolled course. */
export function courseStatus(db, email, courseId) {
  const rec = enrolmentRecord(db, email, courseId);
  if (!rec) return null;
  if (getPassedFinalAttempt(db, norm(email), courseId)) return 'passed';
  const used = Math.max(0, finalAttemptsTotal(db, norm(email), courseId) - (rec.attemptOffset || 0));
  return used >= MAX_FINAL_ATTEMPTS ? 'failed' : 'active';
}

/** Everything the site needs to show what a learner holds and what the next course costs. */
export function enrolmentState(db, email) {
  email = norm(email);
  const ids = enrolledCourseIds(db, email);
  const courses = Object.fromEntries(ids.map(id => [id, courseStatus(db, email, id)]));
  const history = db.learnerEnrollments?.[email]?.history || [];
  return {
    courseId: ids[0] || null,                 // most recent course
    courseIds: ids,
    courses,                                  // { courseId: 'active' | 'passed' | 'failed' }
    status: ids[0] ? courses[ids[0]] : null,
    canEnrollNew: true,
    paymentsEnabled: paidCourses() && cashfreeConfigured(),
    free: !paidCourses(),
    lifetime: hasLifetime(db, email),         // every course is open without paying
    passedCourseIds: ids.filter(id => courses[id] === 'passed'),
    college: collegeState(db, email),
    history: history.map(h => ({ courseId: h.courseId, outcome: h.outcome, enrolledAt: h.enrolledAt, closedAt: h.closedAt, paid: !!h.paid }))
  };
}

/** College plan state for the site (null when the learner is not on an active college plan). */
export function collegeState(db, email) {
  if (hasLifetime(db, email)) return null; // Lifetime Access opens every course, so the college rules do not apply
  return collegeAccess(db, email, { courseStatus, paid: paidCourses() });
}

/**
 * College plan rule for starting (or reopening) a course. Returns null when the plan does not apply,
 * { free: true } when the course starts free, or { status, body } when it may not start this way.
 * `forPayment` is true when the learner is about to pay for it.
 */
export function collegeGate(db, email, courseId, { forPayment = false } = {}) {
  if (FREE_COURSES.has(courseId)) return null; // free for everyone, outside the college plan
  const ca = collegeState(db, email);
  if (!ca) return null;
  const title = (id) => (db.courses || []).find(c => c.id === id)?.title;
  // a free course is still running: another course can be bought (normal price), not taken free
  if (ca.activeCourseId && ca.activeCourseId !== courseId) {
    if (forPayment) return null;
    return { status: 402, body: { success: false, code: 'PAYMENT_REQUIRED', price: priceFor(courseId), college: true, freeCourseId: ca.activeCourseId, message: finishFirstMessage(title(ca.activeCourseId), priceFor(courseId)) } };
  }
  if (!ca.mustPay) {
    return forPayment
      ? { status: 409, body: { success: false, code: 'COLLEGE_FREE', message: `This course is free for you with the ${ca.college.name} plan. Enrol without paying.` } }
      : { free: true };
  }
  if (forPayment) return null; // free access is paused: the normal payment goes ahead
  return { status: 402, body: { success: false, code: 'PAYMENT_REQUIRED', price: priceFor(courseId), college: true, message: mustPayMessage(title(ca.failedCourseId), priceFor(courseId)) } };
}

/** Adds courseId to the learner's courses, or restarts a failed one: fresh final attempts, and its
 *  module quizzes count again only from now (older attempts stay on record for the admin). */
export function enrol(db, email, courseId, { paid = false, by = 'learner' } = {}) {
  email = norm(email);
  if (!db.learnerEnrollments) db.learnerEnrollments = {};
  const prev = db.learnerEnrollments[email];
  const now = new Date().toISOString();
  // move older single-course records into the courses map
  const courses = prev?.courses ? { ...prev.courses } : (prev?.courseId ? { [prev.courseId]: { enrolledAt: prev.enrolledAt, paid: !!prev.paid, by: prev.by || 'learner', attemptOffset: prev.attemptOffset || 0 } } : {});
  const history = [...(prev?.history || [])];
  const before = courses[courseId] ? courseStatus(db, email, courseId) || 'closed' : null;
  if (before) history.push({ courseId, enrolledAt: courses[courseId].enrolledAt, closedAt: now, outcome: before, paid: !!courses[courseId].paid });
  const progressFrom = before === 'failed' ? now : courses[courseId]?.progressFrom;
  courses[courseId] = { enrolledAt: now, paid, by, attemptOffset: finalAttemptsTotal(db, email, courseId), ...(progressFrom ? { progressFrom } : {}) };
  db.learnerEnrollments[email] = { courseId, enrolledAt: now, courses, history };

  // keep the admin's student record in step
  const student = (db.students || []).find(s => norm(s.email) === email);
  if (student) {
    student.enrolledCourses = enrolledCourseIds(db, email);
    if (!student.progressMap) student.progressMap = {};
    if (!student.progressMap[courseId] || before === 'failed') student.progressMap[courseId] = { progress: 0, completedModules: [], quizzesPassed: [], finalTestPassed: false, projectStatus: 'Not Submitted' };
  }
  return db.learnerEnrollments[email];
}
