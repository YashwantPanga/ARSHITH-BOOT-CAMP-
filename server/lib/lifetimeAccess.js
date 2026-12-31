// Who holds Lifetime Access: db.lifetimeAccess[email] = { paidAt, orderId, by }. It opens every course and
// Interview Prep. Nothing is stored per course, so courses added later are open to these learners too.
const norm = (v) => String(v || '').trim().toLowerCase();

export const hasLifetime = (db, email) => Boolean(db.lifetimeAccess?.[norm(email)]?.paidAt);

export function grantLifetime(db, email, { orderId = null, by = 'cashfree' } = {}) {
  if (!db.lifetimeAccess) db.lifetimeAccess = {};
  db.lifetimeAccess[norm(email)] = { paidAt: new Date().toISOString(), orderId, by };
}
