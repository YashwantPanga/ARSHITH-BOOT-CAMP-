// CodeLekho College Plan: free course access for the students of partner colleges.
//
// The admin turns on the plan for a college (Admin → Campus). The college gets a secret join code,
// e.g. VJIT-7K2P9XQM, which it shares with its own students only. A student signs up (or joins later
// from their profile) with that code and their college roll number. From then on:
//   - They study one FREE course at a time. Passing its final gives the certificate, free.
//   - After a pass they may start their next course, again free.
//   - While a free course is unfinished they may still BUY other courses (normal price) and study them
//     at the same time; only the free slot waits for the free course to be passed.
//   - If they fail a course (both final attempts used), the free access pauses: reopening that course,
//     or starting another one, costs the normal course price. When they pass a course again, their
//     next course is free again.
//   - A student belongs to one college for good. Roll numbers are unique inside a college, emails are
//     unique everywhere, and codes are checked on the server with limits against guessing and sharing.
//
// Stored on each college (db.colleges[]): plan = { freeAccess, joinCode, oldJoinCodes[], joinOpen,
// seatLimit, rollFormats[], requireCollegeEmail, joinUntil, updatedAt }.
// Stored on each learner (db.learners[email]): collegeId, collegeJoinedAt.
import crypto from 'crypto';
import { enrolledCourseIds, enrolmentRecord } from './enrolledCourses.js';
import { audit } from './campus.js';

const norm = (v) => String(v || '').trim().toLowerCase();
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I, so codes are easy to read out
export const JOIN_CODE_RE = /^[A-Z0-9]{2,6}-[A-Z0-9]{8}$/;
export const JOIN_FAILS_PER_HOUR = 10;
export const MAX_ROLL_FORMATS = 10;

/** Join codes are compared in one form: upper case, spaces removed, any dash style accepted. */
export const normJoinCode = (c) => String(c || '').trim().toUpperCase().replace(/\s+/g, '').replace(/[‐-―_]/g, '-');

/** A new unpredictable join code for a college, e.g. VJIT-7K2P9XQM (about 10^12 possibilities). */
export function newJoinCode(db, college) {
  const prefix = (String(college.code || '').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || 'CL').padEnd(2, 'X');
  const used = new Set((db.colleges || []).flatMap(c => [c.plan?.joinCode, ...(c.plan?.oldJoinCodes || [])]).filter(Boolean));
  for (;;) {
    let body = '';
    for (let i = 0; i < 8; i++) body += ALPHABET[crypto.randomInt(ALPHABET.length)];
    const code = `${prefix}-${body}`;
    if (!used.has(code)) return code;
  }
}

/* ---------------------------------------------------------------- roll number formats */
// A format is written like the roll numbers themselves: # is any digit, @ is any letter, * is any letter
// or digit, and every other character must match exactly. "21CS###" accepts 21CS001 to 21CS999.
// Several formats can be given; a roll number must match at least one.
export function formatToRegex(f) {
  const body = [...String(f)].map(ch => (ch === '#' ? '[0-9]' : ch === '@' ? '[A-Z]' : ch === '*' ? '[A-Z0-9]' : ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('');
  return new RegExp(`^${body}$`);
}
const ROLL_FORMAT_RE = /^[A-Z0-9#@*-]{3,24}$/;
export function rollMatches(roll, formats = []) {
  return !formats.length || formats.some(f => formatToRegex(f).test(roll));
}

/** Validates plan settings from the admin. Returns { ok, plan } or { ok: false, errors }. */
export function cleanPlan(input = {}, existing = {}) {
  const errors = {};
  const pick = (k, d) => (input[k] === undefined ? (existing[k] ?? d) : input[k]);
  const freeAccess = !!pick('freeAccess', false);
  const joinOpen = !!pick('joinOpen', true);
  const requireCollegeEmail = !!pick('requireCollegeEmail', false);
  const seatLimit = Number(pick('seatLimit', 0)) || 0;
  if (!Number.isInteger(seatLimit) || seatLimit < 0 || seatLimit > 100000) errors.seatLimit = 'Seats must be a whole number from 0 (no limit) to 100000.';
  const rawFormats = pick('rollFormats', []);
  const rollFormats = [...new Set((Array.isArray(rawFormats) ? rawFormats : String(rawFormats).split(/[\s,]+/)).map(f => String(f).trim().toUpperCase()).filter(Boolean))];
  if (rollFormats.length > MAX_ROLL_FORMATS) errors.rollFormats = `Use at most ${MAX_ROLL_FORMATS} roll number formats.`;
  if (rollFormats.some(f => !ROLL_FORMAT_RE.test(f))) errors.rollFormats = 'Write formats like 21CS### (# = digit, @ = letter, * = letter or digit), 3 to 24 characters each.';
  let joinUntil = pick('joinUntil', null) || null;
  if (joinUntil) {
    const d = new Date(joinUntil);
    if (Number.isNaN(d.getTime())) errors.joinUntil = 'Enter a valid last date for joining.';
    else joinUntil = d.toISOString();
  }
  const plan = { freeAccess, joinOpen, requireCollegeEmail, seatLimit, rollFormats, joinUntil };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, plan };
}

/** Turns the plan on/off or changes its settings. A join code is created the first time. */
export function updatePlan(db, collegeId, input, actor, now = Date.now()) {
  const college = (db.colleges || []).find(c => c.id === collegeId);
  if (!college) return { ok: false, status: 404, errors: { _: 'College not found.' } };
  const r = cleanPlan(input, college.plan || {});
  if (!r.ok) return r;
  if (r.plan.requireCollegeEmail && !(college.domains || []).length) return { ok: false, errors: { requireCollegeEmail: 'Add the college email domain (for example abc.edu.in) to the college first.' } };
  const before = college.plan?.freeAccess;
  college.plan = { ...(college.plan || {}), ...r.plan, joinCode: college.plan?.joinCode || newJoinCode(db, college), oldJoinCodes: college.plan?.oldJoinCodes || [], updatedAt: new Date(now).toISOString() };
  // ticking Free access and saving means "let the students in": an inactive college is turned on too
  const activated = college.plan.freeAccess && college.status !== 'active';
  if (activated) { college.status = 'active'; college.updatedAt = new Date(now).toISOString(); }
  audit(db, actor, 'college.plan', collegeId, before !== college.plan.freeAccess ? `free access ${college.plan.freeAccess ? 'on' : 'off'}` : 'plan settings updated', now);
  if (activated) audit(db, actor, 'college.update', collegeId, 'status inactive -> active (free plan saved)', now);
  return { ok: true, college, activated };
}

/** Replaces the join code (for example after it leaked). Students who already joined are not affected. */
export function regenerateJoinCode(db, collegeId, actor, now = Date.now()) {
  const college = (db.colleges || []).find(c => c.id === collegeId);
  if (!college?.plan?.joinCode) return { ok: false, status: 404, errors: { _: 'Turn on the college plan first.' } };
  const old = college.plan.joinCode;
  college.plan.oldJoinCodes = [...(college.plan.oldJoinCodes || []), old].slice(-20);
  college.plan.joinCode = newJoinCode(db, college);
  college.plan.updatedAt = new Date(now).toISOString();
  audit(db, actor, 'college.join-code', collegeId, `${old} replaced`, now);
  return { ok: true, college };
}

export const collegeStudents = (db, collegeId) => Object.values(db.learners || {}).filter(l => l.collegeId === collegeId);

/**
 * Can new students join with this college's code right now, and are courses free? Uses the same
 * rules as checkJoin and collegeAccess, so the admin panel shows exactly what students will get.
 * Returns { join: bool, free: bool, fix: 'activate' | 'plan' | null, message }.
 */
export function joinState(db, college, now = Date.now()) {
  const p = college?.plan || {};
  const off = (message, fix, free = false) => ({ join: false, free, fix, message });
  if (!p.joinCode) return off('Free plan is not set up. Open Free plan, tick Free access and save.', 'plan');
  if (college.status !== 'active') return off('College is inactive, so students cannot join and courses are not free. Press Activate.', 'activate');
  if (!p.freeAccess) return off('Free access is off. Open Free plan, tick Free access and save.', 'plan');
  if (!p.joinOpen) return off('Joining is closed. Students who joined still study free.', 'plan', true);
  if (p.joinUntil && now > new Date(p.joinUntil).getTime()) return off('The last date to join has passed. Students who joined still study free.', 'plan', true);
  if (p.seatLimit && collegeStudents(db, college.id).length >= p.seatLimit) return off('All seats are taken. Students who joined still study free.', 'plan', true);
  return { join: true, free: true, fix: null, message: 'Students can join now with the code.' };
}

/* ---------------------------------------------------------------- joining */

/** Guessing protection: true when this key (IP or email) had too many wrong codes in the last hour. */
function tooManyFails(db, key, now) {
  const list = (db.collegeJoinFails?.[key] || []).filter(t => now - t < 3600 * 1000);
  return list.length >= JOIN_FAILS_PER_HOUR;
}
function noteFail(db, keys, now) {
  if (!db.collegeJoinFails) db.collegeJoinFails = {};
  // forget entries older than an hour, so this list never grows without limit
  for (const [k, list] of Object.entries(db.collegeJoinFails)) if (!list.some(t => now - t < 3600 * 1000)) delete db.collegeJoinFails[k];
  for (const k of keys.filter(Boolean)) db.collegeJoinFails[k] = [...(db.collegeJoinFails[k] || []).filter(t => now - t < 3600 * 1000), now].slice(-50);
}

/**
 * Checks whether this person may join a college with this code and roll number. Does not change the
 * learner; call joinCollege to do that. Returns { ok, college } or { ok: false, status, field, message }.
 * `email` is the account email, `roll` the normalized roll number, `ip` the request address.
 */
export function checkJoin(db, { code, email, roll, ip = '', currentEmail = null }, now = Date.now()) {
  const keys = [ip && `ip:${ip}`, email && `email:${norm(email)}`];
  if (keys.some(k => k && tooManyFails(db, k, now))) return { ok: false, status: 429, field: 'collegeCode', message: 'Too many wrong college codes. Please wait an hour, or ask your college for the correct code.' };
  const c = normJoinCode(code);
  const wrong = (message) => { noteFail(db, keys, now); return { ok: false, status: 400, field: 'collegeCode', message }; };
  if (!JOIN_CODE_RE.test(c)) return wrong('This college code is not valid. Check it with your college (it looks like ABC-7K2P9XQM).');
  const college = (db.colleges || []).find(x => x.plan?.joinCode === c);
  if (!college) {
    const retired = (db.colleges || []).some(x => (x.plan?.oldJoinCodes || []).includes(c));
    return wrong(retired ? 'This college code has been replaced. Ask your college for the new code.' : 'This college code is not valid. Check it with your college.');
  }
  const plan = college.plan;
  if (college.status !== 'active' || !plan.freeAccess) return { ok: false, status: 403, field: 'collegeCode', message: 'Your college\'s CodeLekho plan is not active right now. Please contact your college.' };
  if (!plan.joinOpen) return { ok: false, status: 403, field: 'collegeCode', message: 'Joining is closed for your college right now. Please contact your college.' };
  if (plan.joinUntil && now > new Date(plan.joinUntil).getTime()) return { ok: false, status: 403, field: 'collegeCode', message: 'The last date to join with this college code has passed. Please contact your college.' };

  const me = currentEmail ? db.learners?.[norm(currentEmail)] : null;
  if (me?.collegeId) {
    const mine = (db.colleges || []).find(x => x.id === me.collegeId);
    return { ok: false, status: 409, field: 'collegeCode', message: me.collegeId === college.id ? 'You have already joined this college.' : `Your account already belongs to ${mine?.name || 'another college'}. A student can join only one college.` };
  }
  if (plan.seatLimit && collegeStudents(db, college.id).length >= plan.seatLimit) return { ok: false, status: 403, field: 'collegeCode', message: 'All seats for your college are taken. Please contact your college.' };
  if (plan.requireCollegeEmail) {
    const domain = norm(email).split('@')[1] || '';
    if (!(college.domains || []).some(d => domain === d || domain.endsWith(`.${d}`))) {
      return { ok: false, status: 400, field: 'email', message: `Use your college email address (ending in @${college.domains[0]}) to join ${college.name}.` };
    }
  }
  if (!roll) return { ok: false, status: 400, field: 'regNo', message: 'Enter your college roll number.' };
  if (!rollMatches(roll, plan.rollFormats)) {
    return { ok: false, status: 400, field: 'regNo', message: `This roll number does not match ${college.name}'s format (${plan.rollFormats.join(' or ')}, where # is a digit). Check it and try again.` };
  }
  if (collegeStudents(db, college.id).some(l => l.regNo === roll && l.email !== norm(currentEmail || ''))) {
    return { ok: false, status: 409, field: 'regNo', message: 'This roll number is already registered at your college. If it is yours, please contact us.' };
  }
  return { ok: true, college };
}

/** Links the learner to the college (after checkJoin passed). */
export function joinCollege(db, email, college, roll, now = Date.now()) {
  const learner = db.learners?.[norm(email)];
  if (!learner) return;
  learner.collegeId = college.id;
  learner.regNo = roll;
  learner.collegeJoinedAt = new Date(now).toISOString();
  const student = (db.students || []).find(s => norm(s.email) === norm(email));
  if (student) Object.assign(student, { regNo: roll, collegeId: college.id, college: college.name });
  audit(db, learner.email, 'college.join', college.id, `${learner.name} (${roll})`, now);
}

/** Admin: removes a student from their college (the account and its courses stay). */
export function removeFromCollege(db, email, actor, now = Date.now()) {
  const learner = db.learners?.[norm(email)];
  if (!learner?.collegeId) return { ok: false, status: 404, errors: { _: 'This student is not in a college.' } };
  const id = learner.collegeId;
  delete learner.collegeId;
  delete learner.collegeJoinedAt;
  const student = (db.students || []).find(s => norm(s.email) === norm(email));
  if (student) { delete student.collegeId; delete student.college; }
  audit(db, actor, 'college.remove-student', id, learner.email, now);
  return { ok: true };
}

/* ---------------------------------------------------------------- access rules */

/** 'active' | 'passed' | 'failed' for one enrolled course, with the time it ended. */
function courseOutcomes(db, email, courseStatus) {
  const attempts = (db.finalTestAttempts || []).filter(a => a.userId === email);
  return enrolledCourseIds(db, email).map(id => {
    const status = courseStatus(db, email, id);
    const mine = attempts.filter(a => a.courseId === id);
    const passedAt = mine.filter(a => a.passed).map(a => a.submittedAt || a.completedAt || '').sort()[0] || null;
    const lastAt = mine.map(a => a.submittedAt || a.completedAt || '').sort().pop() || enrolmentRecord(db, email, id)?.enrolledAt || '';
    return { id, status, passedAt, endedAt: status === 'failed' ? lastAt : passedAt, free: enrolmentRecord(db, email, id)?.by === 'college' };
  });
}

/**
 * The college plan state of a learner, or null when the plan does not apply (not a college student,
 * the college or its plan is switched off, or every course is free anyway).
 * { college, activeCourseId, mustPay, failedCourseId }
 */
export function collegeAccess(db, email, { courseStatus, paid = true } = {}) {
  if (!paid) return null;
  const learner = db.learners?.[norm(email)];
  if (!learner?.collegeId) return null;
  const college = (db.colleges || []).find(c => c.id === learner.collegeId);
  if (!college || college.status !== 'active' || !college.plan?.freeAccess) return null;
  const outcomes = courseOutcomes(db, norm(email), courseStatus);
  // the free slot: an unfinished course the learner got free through the college plan
  const active = outcomes.find(o => o.status === 'active' && o.free);
  const lastPass = outcomes.map(o => o.passedAt).filter(Boolean).sort().pop() || '';
  // free access pauses after a failed course, until the learner passes a course after that failure
  const failed = outcomes.filter(o => o.status === 'failed' && String(o.endedAt) > lastPass).sort((a, b) => String(b.endedAt).localeCompare(String(a.endedAt)))[0];
  return { college: { id: college.id, name: college.name }, activeCourseId: active?.id || null, mustPay: !!failed, failedCourseId: failed?.id || null };
}

/** Message shown when a college student tries to start a second course before finishing the first. */
export const finishFirstMessage = (title, price) => `Your free course${title ? ` ${title}` : ''} is not finished yet. Pass it to get your next course free, or buy this course now for ₹${price} and study both.`;
export const mustPayMessage = (failedTitle, price) => `You did not pass ${failedTitle || 'your last course'}, so your college's free access is paused. Pay ₹${price} to reopen it or to start another course. Pass it, and your next course is free again.`;
