// In-browser code runners for the practice playground.
//  - Python: Pyodide (CPython compiled to WebAssembly) inside a Web Worker, so an infinite loop can be stopped.
//  - SQL: sql.js (SQLite compiled to WebAssembly) with a small sample database.
//  - HTML / CSS / JavaScript: rendered in a sandboxed iframe (see CodePlayground).
//  - MongoDB: a small mongosh-style shell (shared/miniMongo.js) run in a sandboxed iframe on sample data.

import { SAMPLE_SCHEMA } from '../../shared/sampleSchema.js';
import { createMongoShell } from '../../shared/miniMongo.js';

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const SQLJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';

/* ------------------------------------------------------------------ */
/* Python                                                              */
/* ------------------------------------------------------------------ */
const WORKER_SRC = `
importScripts('${PYODIDE_URL}pyodide.js');
let py = null;
async function boot() {
  if (!py) {
    py = await loadPyodide({ indexURL: '${PYODIDE_URL}' });
    await py.runPythonAsync("import os\\nos.environ['MPLBACKEND']='AGG'");
  }
  return py;
}
self.onmessage = async (e) => {
  const { code, stdin } = e.data;
  try {
    self.postMessage({ type: 'status', text: 'Loading Python runtime…' });
    const p = await boot();
    const lines = String(stdin || '').split('\\n');
    let li = 0;
    p.setStdin({ stdin: () => (li < lines.length ? lines[li++] : null) });
    p.setStdout({ batched: (s) => self.postMessage({ type: 'out', text: s }) });
    p.setStderr({ batched: (s) => self.postMessage({ type: 'err', text: s }) });
    self.postMessage({ type: 'status', text: 'Installing imports…' });
    await p.loadPackagesFromImports(code, { messageCallback: () => {}, errorCallback: () => {} });
    self.postMessage({ type: 'status', text: 'Running…' });
    const ns = p.globals.get('dict')();
    const t0 = performance.now();
    await p.runPythonAsync(code, { globals: ns });
    // Export any open matplotlib figures as PNG images.
    const figs = await p.runPythonAsync(\`
import sys
_imgs = []
if 'matplotlib.pyplot' in sys.modules:
    import io, base64
    import matplotlib.pyplot as _plt
    for _n in _plt.get_fignums():
        _b = io.BytesIO(); _plt.figure(_n).savefig(_b, format='png', dpi=110, bbox_inches='tight')
        _imgs.append(base64.b64encode(_b.getvalue()).decode())
    _plt.close('all')
_imgs\`, { globals: ns });
    const images = figs ? figs.toJs() : [];
    ns.destroy();
    self.postMessage({ type: 'done', ms: Math.round(performance.now() - t0), images });
  } catch (err) {
    self.postMessage({ type: 'err', text: String(err && err.message || err) });
    self.postMessage({ type: 'done', error: true });
  }
};`;

let pyWorker = null;
const newWorker = () => new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));

/** Runs Python; `on(event)` receives {type:'status'|'out'|'err'|'done'}. Returns a stop() function. */
export function runPython(code, stdin, on) {
  if (!pyWorker) pyWorker = newWorker();
  const w = pyWorker;
  w.onmessage = (e) => on(e.data);
  w.onerror = (e) => { on({ type: 'err', text: e.message || 'Python worker failed to start (are you offline?)' }); on({ type: 'done', error: true }); };
  w.postMessage({ code, stdin });
  return () => {
    w.terminate();
    if (pyWorker === w) pyWorker = null;
    on({ type: 'err', text: 'Execution stopped.' });
    on({ type: 'done', error: true });
  };
}

/* ------------------------------------------------------------------ */
/* Java (compiled and run on the CodeLekho server in a sandbox)        */
/* ------------------------------------------------------------------ */
/**
 * Runs a Java program on the server. Resolves with
 * { stdout, stderr, exitCode, timedOut, truncated, compileError, ms } or { error, status }.
 */
export async function runJavaCode(code, stdin = '') {
  const { request } = await import('../services/api');
  try {
    return await request('/run/java', { method: 'POST', body: JSON.stringify({ code, stdin }) });
  } catch (e) {
    const offline = !e.status;
    return { error: offline ? 'Could not reach the server. Check your internet connection and try again.' : e.message, status: e.status || 0 };
  }
}

/** One short line describing how a Java run ended. */
export function javaRunSummary(r) {
  if (r.compileError) return 'Compilation failed: fix the line shown above, then run again.';
  if (r.timedOut) return 'Stopped: the program ran longer than the time limit. Look for an infinite loop, or add input in the Input box if it uses Scanner.';
  if (r.truncated) return 'Output was cut off because it was very long.';
  if (r.exitCode === 0) return `Finished in ${r.ms} ms`;
  return `Program ended with an error (exit code ${r.exitCode}).`;
}

/* ------------------------------------------------------------------ */
/* SQL                                                                 */
/* ------------------------------------------------------------------ */
let sqlPromise = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
}
function loadSqlJs() {
  if (!sqlPromise) {
    sqlPromise = loadScript(`${SQLJS_URL}sql-wasm.js`)
      .then(() => window.initSqlJs({ locateFile: (f) => `${SQLJS_URL}${f}` }))
      .catch((e) => { sqlPromise = null; throw e; });
  }
  return sqlPromise;
}

export { SAMPLE_SCHEMA };

let sqlDb = null;
export async function resetSqlDb() {
  const SQL = await loadSqlJs();
  if (sqlDb) sqlDb.close();
  sqlDb = new SQL.Database();
  sqlDb.exec(SAMPLE_SCHEMA);
  return sqlDb;
}

/** Runs SQL against the sample database. Returns { results:[{columns, values}], ms, changes }. */
export async function runSql(code) {
  if (!sqlDb) await resetSqlDb();
  const t0 = performance.now();
  const results = sqlDb.exec(code);
  return { results, ms: Math.round(performance.now() - t0), changes: sqlDb.getRowsModified() };
}

/** Runs SQL on a brand-new database built from `schema`, so nothing carries over between runs. */
export async function runSqlFresh(schema, code) {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  try {
    db.exec(schema);
    const t0 = performance.now();
    const results = db.exec(code);
    return { results, ms: Math.round(performance.now() - t0) };
  } finally {
    db.close();
  }
}

/* ------------------------------------------------------------------ */
/* Web                                                                 */
/* ------------------------------------------------------------------ */
const CONSOLE_SHIM = `<script>(function(){var send=function(k,a){try{parent.postMessage({__arb:1,kind:k,text:Array.prototype.map.call(a,function(x){if(typeof x==='object'){try{return JSON.stringify(x,null,2)}catch(e){return String(x)}}return String(x)}).join(' ')},'*')}catch(e){}};['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){send(k,arguments);o&&o.apply(console,arguments)}});window.onerror=function(m,s,l){send('error',[m+(l?' (line '+l+')':'')])};})();<\/script>`;

const CSS_DEMO = `<div class="card"><h2 class="card-title">Styled card</h2><p>Your CSS is applied to this sample markup.</p><a class="btn-primary" href="#">Primary button</a></div>
<header class="site-header"><nav><a href="#">Home</a> <a href="#">Courses</a></nav></header>
<main class="container"><section class="grid"><div class="item">1</div><div class="item">2</div><div class="item">3</div></section>
<button class="btn">Button</button><p class="text">Paragraph text</p><ul class="list"><li>One</li><li>Two</li></ul></main>`;

/** Builds the iframe document for an HTML, CSS or JavaScript snippet. */
export function buildWebDoc(code, lang) {
  const base = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:"DM Sans",system-ui,sans-serif;padding:16px;color:#302B25}</style>';
  if (lang === 'css') return `<!doctype html><html><head>${base}${CONSOLE_SHIM}<style>${code}</style></head><body>${CSS_DEMO}</body></html>`;
  if (lang === 'javascript') return `<!doctype html><html><head>${base}${CONSOLE_SHIM}</head><body><div id="app"></div><script>${code.replace(/<\/script>/gi, '<\\/script>')}<\/script></body></html>`;
  const hasHead = /<head[^>]*>/i.test(code);
  return hasHead ? code.replace(/<head([^>]*)>/i, `<head$1>${CONSOLE_SHIM}`) : `<!doctype html><html><head>${base}${CONSOLE_SHIM}</head><body>${code}</body></html>`;
}

/* ------------------------------------------------------------------ */
/* JavaScript (console output, for exercises)                         */
/* ------------------------------------------------------------------ */
/**
 * Runs JavaScript in a hidden sandboxed iframe (no access to this page, cookies or storage) and
 * resolves with the console output once the code has been quiet for a moment (so timers/promises
 * can finish). Capped at `maxMs`. With `doneMark`, it finishes as soon as a line containing it is logged.
 */
export function runJavaScript(code, { quietMs = 400, maxMs = 4000, doneMark = null } = {}) {
  return new Promise((resolve) => {
    const runId = Math.random().toString(36).slice(2);
    const lines = [];
    const errors = [];
    let quietTimer;
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.display = 'none';
    const finish = () => {
      clearTimeout(quietTimer);
      clearTimeout(hardTimer);
      window.removeEventListener('message', onMsg);
      frame.remove();
      resolve({ output: lines.join('\n'), errors });
    };
    const bump = () => { clearTimeout(quietTimer); quietTimer = setTimeout(finish, quietMs); };
    const onMsg = (e) => {
      if (e.source !== frame.contentWindow || !e.data || e.data.runId !== runId) return;
      if (e.data.kind === 'error') errors.push(e.data.text);
      else if (e.data.kind !== 'ready') lines.push(e.data.text);
      if (doneMark && String(e.data.text).includes(doneMark)) { finish(); return; }
      bump();
    };
    const hardTimer = setTimeout(finish, maxMs);
    window.addEventListener('message', onMsg);
    const shim = `<script>(function(){var id=${JSON.stringify(runId)};var fmt=function(x){if(typeof x==='string')return x;try{return JSON.stringify(x)}catch(e){return String(x)}};var send=function(k,a){parent.postMessage({runId:id,kind:k,text:Array.prototype.map.call(a,fmt).join(' ')},'*')};['log','info','warn'].forEach(function(k){console[k]=function(){send('log',arguments)}});console.error=function(){send('error',arguments)};window.onerror=function(m,s,l){send('error',[m+(l?' (line '+l+')':'')])};window.addEventListener('unhandledrejection',function(e){send('error',['Unhandled rejection: '+(e.reason&&e.reason.message||e.reason)])});send('ready',[])})();<\/script>`;
    frame.srcdoc = `<!doctype html><html><head>${shim}</head><body><script>${String(code).replace(/<\/script>/gi, '<\\/script>')}<\/script></body></html>`;
    document.body.appendChild(frame);
  });
}

/* ------------------------------------------------------------------ */
/* MongoDB (mongosh-style shell on a sample bookstore database)        */
/* ------------------------------------------------------------------ */
const MONGO_ERR = '\u0002';
const MONGO_DONE = '\u0003mongo-run-finished';

/** What the sample database holds, shown under the Practice Lab output. */
export const MONGO_SAMPLE = [
  'Database: bookstore (fresh on every run)',
  'books      { _id, title, category, price, stock, tags[], rating, authorId }  7 documents',
  'authors    { _id, name, country }  4 documents',
  'customers  { _id, name, city, email, joined }  4 documents',
  'orders     { _id, customerId, customer, items[{ bookId, qty, price }], total, status, orderDate }  6 documents'
].join('\n');

/**
 * Runs mongosh-style code on a fresh copy of the sample bookstore database inside a sandboxed iframe.
 * Resolves with { lines: [{ k: 'out' | 'err', text }], output, errors, ms }. `output` is everything the
 * shell printed (error lines included, as mongosh shows them); `errors` are JavaScript failures.
 */
export async function runMongo(code) {
  const t0 = performance.now();
  const io = `{out:function(s){console.log(s)},err:function(s){console.log(${JSON.stringify(MONGO_ERR)}+s)}}`;
  const src = `(${createMongoShell.toString()})(${io}).run(${JSON.stringify(String(code))});console.log(${JSON.stringify(MONGO_DONE)});`;
  const { output, errors } = await runJavaScript(src, { quietMs: 1500, maxMs: 6000, doneMark: MONGO_DONE });
  const lines = [];
  for (const line of String(output).split('\n')) {
    if (line === MONGO_DONE) continue;
    if (line.startsWith(MONGO_ERR)) lines.push({ k: 'err', text: line.slice(1) });
    else if (lines.length && lines[lines.length - 1].k === 'out') lines[lines.length - 1].text += '\n' + line;
    else lines.push({ k: 'out', text: line });
  }
  const finished = String(output).includes(MONGO_DONE);
  const errs = finished ? errors : [...errors, 'The code did not finish within 6 seconds. Check for a loop that never ends.'];
  return { lines, output: lines.map((l) => l.text).join('\n').trim(), errors: errs, ms: Math.round(performance.now() - t0) };
}
