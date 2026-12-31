// Interview Prep access: free for learners who hold certificates for any 3 different courses (see
// interviewRoutes.js); anyone else can unlock it for interviewPrice() (₹599) through Cashfree.
import { hasLifetime } from './lifetimeAccess.js';

const norm = (v) => String(v || '').trim().toLowerCase();

export const INTERVIEW_PRICE = 599;
/** Rupees to unlock Interview Prep. INTERVIEW_PRICE in .env overrides it (e.g. 1 to try a real payment). */
export function interviewPrice() {
  const v = Number(process.env.INTERVIEW_PRICE);
  return Number.isInteger(v) && v >= 1 ? v : INTERVIEW_PRICE;
}

/** Paid for Interview Prep itself, or holds Lifetime Access (which includes it). */
export const interviewPaid = (db, email) => Boolean(db.interviewAccess?.[norm(email)]?.paidAt) || hasLifetime(db, email);

export function grantInterview(db, email, { orderId = null, by = 'cashfree' } = {}) {
  if (!db.interviewAccess) db.interviewAccess = {};
  db.interviewAccess[norm(email)] = { paidAt: new Date().toISOString(), orderId, by };
}
