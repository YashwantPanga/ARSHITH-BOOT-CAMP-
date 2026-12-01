// Compiles and runs every Java example of the Java course that states its output, and every practice
// exercise that has a `verify` program, and checks the printed output matches what the lesson says.
// Needs a JDK (17+) on PATH.  Usage: node scripts/verify-java.mjs [moduleNumber ...]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const dir = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'server', 'data', 'courses', 'java');
const only = process.argv.slice(2).map(Number);
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'jv-verify-'));
const norm = (s) => String(s).replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();

function run(code, stdin = '') {
  const name = (code.match(/public\s+(?:final\s+)?class\s+(\w+)/) || [])[1] || 'Main';
  const d = fs.mkdtempSync(path.join(tmpRoot, 'p-'));
  const file = path.join(d, `${name}.java`);
  fs.writeFileSync(file, code);
  const r = spawnSync('java', ['-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8', `${name}.java`], { cwd: d, input: stdin, encoding: 'utf8', timeout: 30000 });
  return { out: norm((r.stdout || '') + (r.stderr || '')), status: r.status };
}

/** Compiles a full program that is shown without its output (for example one that reads the keyboard). */
function compiles(code) {
  const name = (code.match(/public\s+(?:final\s+)?class\s+(\w+)/) || [])[1] || 'Main';
  const d = fs.mkdtempSync(path.join(tmpRoot, 'c-'));
  fs.writeFileSync(path.join(d, `${name}.java`), code);
  const r = spawnSync('javac', ['-encoding', 'UTF-8', '-d', d, `${name}.java`], { cwd: d, encoding: 'utf8', timeout: 60000 });
  return { ok: r.status === 0, out: norm((r.stdout || '') + (r.stderr || '')) };
}

let checked = 0;
const failures = [];
for (let n = 1; n <= 15; n++) {
  if (only.length && !only.includes(n)) continue;
  const f = path.join(dir, `m${String(n).padStart(2, '0')}.js`);
  if (!fs.existsSync(f)) continue;
  const m = (await import(pathToFileURL(f).href)).default;
  const items = [
    ...(m.sections || []).filter(s => s.code && s.out !== undefined).map(s => ({ where: s.h, code: s.code, out: s.out, stdin: s.stdin })),
    ...(m.examples || []).filter(e => e.out !== undefined).map(e => ({ where: e.title, code: e.code, out: e.out, stdin: e.stdin })),
    ...(m.exercises || []).filter(e => e.verify).map(e => ({ where: `exercise: ${e.title}`, code: e.verify, out: e.accept ? e.accept[0] : (e.options ? e.options[e.answer] : String(e.answer)), stdin: e.stdin }))
  ];
  const fullPrograms = [...(m.sections || []), ...(m.examples || [])].filter(x => x.code && x.out === undefined && x.compile !== false &&/\bclass\s+\w+/.test(x.code) && (x.lang || 'java') === 'java');
  for (const x of fullPrograms) {
    const c = compiles(x.code);
    checked++;
    if (!c.ok) failures.push({ module: n, where: `compile: ${x.h || x.title}`, expected: 'compiles', got: c.out });
  }
  for (const it of items) {
    const r = run(it.code, it.stdin);
    checked++;
    if (r.out !== norm(it.out)) failures.push({ module: n, where: it.where, expected: norm(it.out), got: r.out });
  }
  console.log(`module ${n}: ${items.length} programs run, ${fullPrograms.length} compiled`);
}
{
  // coding exercises: every solution prints the expected output and every starter compiles
  const { CODING } = await import(pathToFileURL(path.join(dir, 'coding.js')).href);
  let n = 0;
  for (const [mod, list] of Object.entries(CODING)) {
    if (only.length && !only.includes(Number(mod))) continue;
    for (const c of list) {
      const r = run(c.solutionCode, c.stdin || '');
      checked++; n++;
      if (r.out !== norm(c.expected)) failures.push({ module: mod, where: `coding solution: ${c.title}`, expected: norm(c.expected), got: r.out });
      const s = compiles(c.code);
      checked++;
      if (!s.ok) failures.push({ module: mod, where: `coding starter: ${c.title}`, expected: 'compiles', got: s.out });
    }
  }
  console.log(`coding exercises: ${n} solutions run, ${n} starters compiled`);
}
if (!only.length) {
  const { PROJECTS } = await import(pathToFileURL(path.join(dir, 'projects.js')).href);
  for (const p of PROJECTS) {
    const r = run(p.starterCode);
    checked++;
    if (r.out !== norm(p.expectedOutput)) failures.push({ module: 'project', where: p.title, expected: norm(p.expectedOutput), got: r.out });
  }
  console.log(`projects: ${PROJECTS.length} starter programs run`);
}
fs.rmSync(tmpRoot, { recursive: true, force: true });
for (const f of failures) console.log(`\nFAIL module ${f.module} · ${f.where}\n--- expected\n${f.expected}\n--- got\n${f.got}`);
console.log(`\n${checked} programs, ${failures.length} failures`);
process.exit(failures.length ? 1 : 0);
