// Adds the PostgreSQL course to the database at startup, and refreshes its content when the course
// files change (POSTGRES_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildPostgresCourse, POSTGRES_COURSE_ID, POSTGRES_CONTENT_VERSION } from '../data/courses/postgresql/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensurePostgresCourse(db) {
  return ensureBuiltCourse(db, { id: POSTGRES_COURSE_ID, version: POSTGRES_CONTENT_VERSION, build: buildPostgresCourse });
}
