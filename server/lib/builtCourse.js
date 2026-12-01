// Adds a course that is built from code (Cyber Security, Java) to the database at startup, and
// refreshes its content when its content version changes. Settings the admin may change on the course
// record (published status, featured, price, ratings and counts) are kept when content is refreshed.

const CONTENT_FIELDS = ['modules', 'projects', 'finalProject', 'finalTest', 'whatYouWillLearn', 'skills', 'pdfUrl', 'contentVersion'];

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureBuiltCourse(db, { id, version, build }) {
  if (!db) return null;
  if (!Array.isArray(db.courses)) db.courses = [];
  const existing = db.courses.find(c => c.id === id);
  if (!existing) {
    db.courses.push({ ...build(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    return 'added';
  }
  if (existing.contentVersion === version) return null;
  const fresh = build();
  for (const k of CONTENT_FIELDS) existing[k] = fresh[k];
  existing.updatedAt = new Date().toISOString();
  return 'updated';
}
