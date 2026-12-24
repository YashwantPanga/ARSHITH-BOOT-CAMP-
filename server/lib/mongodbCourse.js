// Adds the MongoDB course to the database at startup, and refreshes its content when the course
// files change (MONGODB_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildMongodbCourse, MONGODB_COURSE_ID, MONGODB_CONTENT_VERSION } from '../data/courses/mongodb/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureMongodbCourse(db) {
  return ensureBuiltCourse(db, { id: MONGODB_COURSE_ID, version: MONGODB_CONTENT_VERSION, build: buildMongodbCourse });
}
