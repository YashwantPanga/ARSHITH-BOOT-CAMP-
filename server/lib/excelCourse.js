// Adds the Microsoft Excel course to the database at startup, and refreshes its content when the course
// files change (EXCEL_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildExcelCourse, EXCEL_COURSE_ID, EXCEL_CONTENT_VERSION } from '../data/courses/microsoft-excel/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureExcelCourse(db) {
  return ensureBuiltCourse(db, { id: EXCEL_COURSE_ID, version: EXCEL_CONTENT_VERSION, build: buildExcelCourse });
}
