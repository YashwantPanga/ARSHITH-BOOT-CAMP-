// Adds the Google Ads course to the database at startup, and refreshes its content when the course
// files change (GOOGLE_ADS_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildGoogleAdsCourse, GOOGLE_ADS_COURSE_ID, GOOGLE_ADS_CONTENT_VERSION } from '../data/courses/google-ads/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureGoogleAdsCourse(db) {
  return ensureBuiltCourse(db, { id: GOOGLE_ADS_COURSE_ID, version: GOOGLE_ADS_CONTENT_VERSION, build: buildGoogleAdsCourse });
}
