// Checks the MongoDB course against the Practice Lab's MongoDB shell (shared/miniMongo.js):
//  - every runnable lesson example, lab step, practice exercise and project starter still prints exactly
//    the output stored in outputs.js (so what a lesson shows is what the Practice Lab prints);
//  - examples that are meant to show an error do, and nothing else does;
//  - no exercise's starter code already produces the expected output.
//
//   node scripts/verify-mongodb.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectRunnable, runMongoText } from './gen-mongodb-outputs.mjs';
import { OUTPUTS } from '../server/data/courses/mongodb/outputs.js';

export async function verifyMongodb() {
  const items = await collectRunnable();
  const problems = [];
  for (const it of items) {
    const { text, errors } = runMongoText(it.code);
    if (OUTPUTS[it.key] === undefined) problems.push(`${it.label}: no stored output (run node scripts/gen-mongodb-outputs.mjs)`);
    else if (text !== OUTPUTS[it.key]) problems.push(`${it.label}: output changed\n--- stored\n${OUTPUTS[it.key]}\n--- now\n${text}`);
    if (errors.length && !it.expectError) problems.push(`${it.label}: unexpected error ${errors[0]}`);
    if (!errors.length && it.expectError) problems.push(`${it.label}: expected an error`);
    if (it.starter !== undefined && runMongoText(it.starter).text === text) problems.push(`${it.label}: the starter code already prints the expected output`);
  }
  const stale = Object.keys(OUTPUTS).filter((k) => !items.some((it) => it.key === k));
  for (const k of stale) problems.push(`outputs.js has a stale entry ${k}`);
  return { checked: items.length, problems };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { checked, problems } = await verifyMongodb();
  console.log(`Checked ${checked} runnable MongoDB items.`);
  if (problems.length) { console.log(problems.join('\n\n')); process.exitCode = 1; } else console.log('All good.');
}
