// Adds the Java Programming course to the database at startup, and refreshes its content when the
// course files change (JAVA_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildJavaCourse, JAVA_COURSE_ID, JAVA_CONTENT_VERSION } from '../data/courses/java/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureJavaCourse(db) {
  return ensureBuiltCourse(db, { id: JAVA_COURSE_ID, version: JAVA_CONTENT_VERSION, build: buildJavaCourse });
}
