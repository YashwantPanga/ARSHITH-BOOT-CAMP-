// Adds the Mastering AI Resume course to the database at startup, and refreshes its content when the course
// files change (RESUME_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildResumeCourse, RESUME_COURSE_ID, RESUME_CONTENT_VERSION } from '../data/courses/ai-resume/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureResumeCourse(db) {
  return ensureBuiltCourse(db, { id: RESUME_COURSE_ID, version: RESUME_CONTENT_VERSION, build: buildResumeCourse });
}
