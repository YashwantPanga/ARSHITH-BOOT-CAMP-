// Adds the Meta Ads course to the database at startup, and refreshes its content when the course
// files change (META_ADS_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildMetaAdsCourse, META_ADS_COURSE_ID, META_ADS_CONTENT_VERSION } from '../data/courses/meta-ads/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureMetaAdsCourse(db) {
  return ensureBuiltCourse(db, { id: META_ADS_COURSE_ID, version: META_ADS_CONTENT_VERSION, build: buildMetaAdsCourse });
}
