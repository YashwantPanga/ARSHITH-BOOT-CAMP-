// Renders a course's slide diagrams to SVG files for the course PDF.
// Usage: npx vite-node scripts/course-pdf/render-diagrams.jsx <cyber|java|postgres|mongodb> <out-dir>
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { SLIDE_SHAPES } from '../../src/components/diagrams/SlideDiagram.jsx';
import { CYBER_DIAGRAMS } from '../../src/data/cyberDiagrams.js';
import { JAVA_DIAGRAMS } from '../../src/data/javaDiagrams.js';
import { POSTGRES_DIAGRAMS } from '../../src/data/postgresDiagrams.js';
import { MONGODB_DIAGRAMS } from '../../src/data/mongodbDiagrams.js';

const SETS = { cyber: CYBER_DIAGRAMS, java: JAVA_DIAGRAMS, postgres: POSTGRES_DIAGRAMS, mongodb: MONGODB_DIAGRAMS };
const [key = 'cyber', out = 'diagrams'] = process.argv.slice(2);
if (!SETS[key]) throw new Error(`Unknown course "${key}"`);
fs.mkdirSync(out, { recursive: true });
const index = {};
for (const [id, def] of Object.entries(SETS[key])) {
  index[id] = { title: def.title, subtitle: def.subtitle, note: def.note, slides: [] };
  def.slides.forEach((s, i) => {
    if (s.type === 'table') { index[id].slides.push({ type: 'table', title: s.title, text: s.text, head: s.head, rows: s.rows }); return; }
    const Shape = SLIDE_SHAPES[s.type];
    let svg = renderToStaticMarkup(<Shape s={s} uid={`${id}-${i}`} />);
    svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ class="[^"]*"/, '');
    const file = `${id}-${i}.svg`;
    fs.writeFileSync(path.join(out, file), svg);
    index[id].slides.push({ type: s.type, title: s.title, text: s.text, file });
  });
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2));
console.log(`rendered ${Object.keys(index).length} diagrams to ${out}`);
