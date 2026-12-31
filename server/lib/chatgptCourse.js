// Adds the ChatGPT & AI Tools course to the database at startup, and refreshes its content when the course
// files change (CHATGPT_CONTENT_VERSION). Admin settings on the course record are kept.
import { buildChatgptCourse, CHATGPT_COURSE_ID, CHATGPT_CONTENT_VERSION } from '../data/courses/chatgpt-ai-tools/build.js';
import { ensureBuiltCourse } from './builtCourse.js';

/** Returns 'added', 'updated' or null (nothing to do). The caller saves the database. */
export function ensureChatgptCourse(db) {
  return ensureBuiltCourse(db, { id: CHATGPT_COURSE_ID, version: CHATGPT_CONTENT_VERSION, build: buildChatgptCourse });
}
