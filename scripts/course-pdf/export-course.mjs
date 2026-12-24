// Exports a code-built course (as served, with text polish) to JSON for the PDF builder.
// Usage: node scripts/course-pdf/export-course.mjs <cyber|java|postgres|mongodb> <out.json>
import fs from 'node:fs';
import { buildCyberCourse, CYBER_ENRICHMENT } from '../../server/data/courses/cyber-security/build.js';
import { buildJavaCourse, JAVA_ENRICHMENT } from '../../server/data/courses/java/build.js';
import { buildPostgresCourse, POSTGRES_ENRICHMENT } from '../../server/data/courses/postgresql/build.js';
import { buildMongodbCourse, MONGODB_ENRICHMENT } from '../../server/data/courses/mongodb/build.js';
import { withLessons } from '../../server/data/lessons/index.js';

const COURSES = { cyber: [buildCyberCourse, CYBER_ENRICHMENT], java: [buildJavaCourse, JAVA_ENRICHMENT], postgres: [buildPostgresCourse, POSTGRES_ENRICHMENT], mongodb: [buildMongodbCourse, MONGODB_ENRICHMENT] };
const [key = 'cyber', out = 'course.json'] = process.argv.slice(2);
if (!COURSES[key]) throw new Error(`Unknown course "${key}" (use ${Object.keys(COURSES).join(' or ')})`);
const [build, enrichment] = COURSES[key];
const course = withLessons(build());
fs.writeFileSync(out, JSON.stringify({ course, enrichment }, null, 1));
console.log(`exported ${course.modules.length} modules of ${course.title}`);
