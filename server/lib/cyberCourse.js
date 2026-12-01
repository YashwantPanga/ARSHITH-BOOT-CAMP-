// Adds the Cyber Security course to the database at startup, and refreshes its content when the
// course files change (CYBER_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildCyberCourse, CYBER_COURSE_ID, CYBER_CONTENT_VERSION } from '../data/courses/cyber-security/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureCyberCourse(db) {
  return ensureBuiltCourse(db, { id: CYBER_COURSE_ID, version: CYBER_CONTENT_VERSION, build: buildCyberCourse });
}
