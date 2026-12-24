// Checks the PostgreSQL course content:
//  - every code example marked runnable ("Try it") runs on the Practice Lab sample database (sql.js)
//    and returns exactly the rows shown in its stated output (psql-style table);
//  - every SQL practice exercise solution returns the expected rows.
//   node scripts/verify-postgres.mjs   → prints a report, exit code 1 on any problem
import { createRequire } from 'node:module';
import { POSTGRES_MODULES, POSTGRES_ENRICHMENT } from '../server/data/courses/postgresql/build.js';
import { SAMPLE_SCHEMA } from '../shared/sampleSchema.js';

const require = createRequire(import.meta.url);
const num = (v) => (v !== '' && v !== null && !isNaN(Number(v)) ? String(Math.round(Number(v) * 100) / 100) : String(v ?? ''));

/** Rows of a psql-style table: the lines between the ---+--- separator and "(n rows)". */
export function parsePsql(out) {
  const lines = String(out || '').split('\n');
  const sep = lines.findIndex((l) => /^-+(\+-+)*$/.test(l.trim()));
  if (sep < 0) return null;
  const rows = [];
  for (const l of lines.slice(sep + 1)) {
    if (/^\(\d+ rows?\)$/.test(l.trim()) || l.trim() === '') break;
    rows.push(l.split('|').map((c) => c.trim()));
  }
  return rows;
}

export async function verifyPostgres() {
  const SQL = await require('sql.js')();
  const run = (code) => {
    const db = new SQL.Database();
    db.exec(SAMPLE_SCHEMA);
    try {
      const res = db.exec(code);
      const last = res[res.length - 1];
      return { rows: last ? last.values : [] };
    } catch (e) { return { error: e.message }; } finally { db.close(); }
  };
  const problems = [];
  let checked = 0;
  for (const m of POSTGRES_MODULES) {
    for (const e of m.readingMaterial.codeExamples || []) {
      if (e.run === false) continue;
      checked++;
      const r = run(e.code);
      if (r.error) { problems.push(`${m.id} example "${e.title}": ${r.error}`); continue; }
      const want = parsePsql(e.output);
      if (!want) continue; // no table shown: running without error is enough
      const got = r.rows.map((row) => row.map((v) => (v === null ? '' : num(v))));
      const w = want.map((row) => row.map(num));
      if (JSON.stringify(got) !== JSON.stringify(w)) problems.push(`${m.id} example "${e.title}":\n   expected ${JSON.stringify(w)}\n   got      ${JSON.stringify(got)}`);
    }
  }
  for (const [mid, en] of Object.entries(POSTGRES_ENRICHMENT)) {
    for (const ex of en.exercises) {
      if (ex.check?.type !== 'rows') continue;
      checked++;
      const r = run(ex.solutionCode);
      if (r.error) { problems.push(`${mid} ${ex.id}: ${r.error}`); continue; }
      const got = JSON.stringify(r.rows.map((row) => row.map(num)));
      const want = JSON.stringify(ex.check.rows.map((row) => row.map(num)));
      if (got !== want) problems.push(`${mid} ${ex.id} "${ex.title}": expected ${want} got ${got}`);
      if (!/\S/.test(ex.starterCode || '')) problems.push(`${mid} ${ex.id}: empty starter code`);
    }
  }
  return { checked, problems };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('verify-postgres.mjs')) {
  const { checked, problems } = await verifyPostgres();
  console.log(`Checked ${checked} runnable examples and exercises.`);
  for (const p of problems) console.log(' ✗ ' + p);
  console.log(problems.length ? `${problems.length} problem(s)` : 'All good.');
  process.exit(problems.length ? 1 : 0);
}
