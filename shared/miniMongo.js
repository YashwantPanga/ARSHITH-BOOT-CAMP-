// A small MongoDB shell (mongosh-style) that runs entirely in JavaScript, for the Practice Lab and the
// MongoDB course. It keeps an in-memory "bookstore" database, understands the common query, update,
// index and aggregation operators, and prints results the way mongosh does.
//
// IMPORTANT: createMongoShell must stay fully self-contained (no imports, no references to anything
// outside the function). The browser runner turns it into source text with Function.prototype.toString
// and runs it inside a sandboxed iframe, and scripts/verify-mongodb.mjs runs it directly in Node.

export function createMongoShell(io) {
  const OUT = (s) => { io.out(String(s)); };
  const ERR = (s) => { io.err(String(s)); };

  /* ---------------------------------------------------------------- */
  /* BSON-like value types                                             */
  /* ---------------------------------------------------------------- */
  let oidCounter = 0;
  class ObjectIdT {
    constructor(hex) {
      if (hex === undefined) {
        oidCounter += 1;
        hex = '665f1c2e' + '00000000' + oidCounter.toString(16).padStart(8, '0');
      }
      hex = String(hex);
      if (!/^[0-9a-fA-F]{24}$/.test(hex)) throw shellError('BSONError', 'ObjectId must be a 24 character hex string');
      this.hex = hex.toLowerCase();
    }
    toString() { return this.hex; }
    toHexString() { return this.hex; }
    equals(o) { return o instanceof ObjectIdT && o.hex === this.hex; }
    getTimestamp() { return new Date(parseInt(this.hex.slice(0, 8), 16) * 1000); }
  }
  class Decimal128T {
    constructor(v) { this.v = String(v); if (Number.isNaN(Number(this.v))) throw shellError('BSONError', `${v} is not a valid Decimal128 string`); }
    toString() { return this.v; }
    valueOf() { return Number(this.v); }
  }
  class LongT {
    constructor(v) { this.v = Math.trunc(Number(v)); }
    toString() { return String(this.v); }
    valueOf() { return this.v; }
    toNumber() { return this.v; }
  }
  const isNum = (v) => typeof v === 'number' || v instanceof Decimal128T || v instanceof LongT;
  const num = (v) => (typeof v === 'number' ? v : Number(v.valueOf()));
  const isDate = (v) => v instanceof Date;
  const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date) && !(v instanceof ObjectIdT) && !(v instanceof Decimal128T) && !(v instanceof LongT) && !(v instanceof RegExp);

  function shellError(name, message, extra) {
    const e = new Error(message);
    e.name = name;
    if (extra) Object.assign(e, extra);
    return e;
  }
  const serverError = (msg, extra) => shellError('MongoServerError', msg, extra);

  function decScale(s) { const m = String(s).split('.'); return m[1] ? m[1].replace(/e.*$/i, '').length : 0; }
  // Arithmetic that keeps Decimal128 / Long results when an operand has that type.
  function arith(a, b, op) {
    const x = num(a); const y = num(b);
    let r;
    if (op === '+') r = x + y; else if (op === '-') r = x - y; else if (op === '*') r = x * y; else r = x / y;
    if (a instanceof Decimal128T || b instanceof Decimal128T) {
      const scale = op === '*' ? decScale(a) + decScale(b) : Math.max(decScale(a), decScale(b));
      return new Decimal128T(op === '/' ? String(r) : String(Number(r.toFixed(Math.min(scale, 20)))));
    }
    if ((a instanceof LongT || b instanceof LongT) && Number.isInteger(r) && op !== '/') return new LongT(r);
    if (op !== '/' && Number.isInteger(x) && Number.isInteger(y)) return r;
    return r;
  }

  function bsonType(v) {
    if (v === undefined) return 'missing';
    if (v === null) return 'null';
    if (typeof v === 'number') return Number.isInteger(v) && v >= -2147483648 && v <= 2147483647 && !Object.is(v, -0) ? 'int' : 'double';
    if (v instanceof LongT) return 'long';
    if (v instanceof Decimal128T) return 'decimal';
    if (typeof v === 'string') return 'string';
    if (typeof v === 'boolean') return 'bool';
    if (v instanceof Date) return 'date';
    if (v instanceof ObjectIdT) return 'objectId';
    if (v instanceof RegExp) return 'regex';
    if (Array.isArray(v)) return 'array';
    return 'object';
  }
  const TYPE_NUMBERS = { 1: 'double', 2: 'string', 3: 'object', 4: 'array', 7: 'objectId', 8: 'bool', 9: 'date', 10: 'null', 11: 'regex', 16: 'int', 18: 'long', 19: 'decimal' };

  // BSON comparison order: null/missing < numbers < strings < objects < arrays < ObjectId < bool < date < regex
  function typeRank(v) {
    if (v === undefined || v === null) return 1;
    if (isNum(v)) return 2;
    if (typeof v === 'string') return 3;
    if (Array.isArray(v)) return 5;
    if (v instanceof ObjectIdT) return 7;
    if (typeof v === 'boolean') return 8;
    if (v instanceof Date) return 9;
    if (v instanceof RegExp) return 11;
    return 4;
  }
  let collator = null;
  function compare(a, b) {
    const ra = typeRank(a); const rb = typeRank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    switch (ra) {
      case 1: return 0;
      case 2: { const x = num(a); const y = num(b); return x < y ? -1 : x > y ? 1 : 0; }
      case 3: {
        if (collator) { const c = collator(a, b); return c < 0 ? -1 : c > 0 ? 1 : 0; }
        return a < b ? -1 : a > b ? 1 : 0;
      }
      case 5: {
        for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = compare(a[i], b[i]); if (c) return c; }
        return a.length - b.length < 0 ? -1 : a.length > b.length ? 1 : 0;
      }
      case 7: return a.hex < b.hex ? -1 : a.hex > b.hex ? 1 : 0;
      case 8: return a === b ? 0 : a ? 1 : -1;
      case 9: return a.getTime() - b.getTime() < 0 ? -1 : a.getTime() > b.getTime() ? 1 : 0;
      case 11: return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
      default: {
        const ka = Object.keys(a); const kb = Object.keys(b);
        for (let i = 0; i < Math.min(ka.length, kb.length); i++) {
          const c = compare(a[ka[i]], b[kb[i]]) || (ka[i] < kb[i] ? -1 : ka[i] > kb[i] ? 1 : 0);
          if (c) return c;
        }
        return ka.length - kb.length < 0 ? -1 : ka.length > kb.length ? 1 : 0;
      }
    }
  }
  function eq(a, b) {
    if (a === undefined) a = null;
    if (b === undefined) b = null;
    if (typeRank(a) !== typeRank(b)) return false;
    if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => eq(x, b[i]));
    if (isPlain(a)) {
      const ka = Object.keys(a); const kb = Object.keys(b);
      return ka.length === kb.length && ka.every((k, i) => k === kb[i] && eq(a[k], b[k]));
    }
    return compare(a, b) === 0;
  }

  function clone(v) {
    if (Array.isArray(v)) return v.map(clone);
    if (v instanceof Date) return new Date(v.getTime());
    if (isPlain(v)) { const o = {}; for (const k of Object.keys(v)) o[k] = clone(v[k]); return o; }
    return v;
  }

  /* ---------------------------------------------------------------- */
  /* Printing (mongosh / util.inspect style)                           */
  /* ---------------------------------------------------------------- */
  const IDENT = /^[A-Za-z_$][\w$]*$/;
  function quote(s) {
    if (s.includes("'") && !s.includes('"')) return `"${s}"`;
    return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  }
  function inspect(v, lvl = 0, seen = []) {
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (typeof v === 'string') return quote(v);
    if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (typeof v === 'boolean') return String(v);
    if (typeof v === 'function') return `[Function: ${v.name || 'anonymous'}]`;
    if (v instanceof ObjectIdT) return `ObjectId('${v.hex}')`;
    if (v instanceof Decimal128T) return `Decimal128('${v.v}')`;
    if (v instanceof LongT) return `Long('${v.v}')`;
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? 'Invalid Date' : `ISODate('${v.toISOString()}')`;
    if (v instanceof RegExp) return String(v);
    if (v instanceof Cursor) return inspect(v.toArray(), lvl, seen);
    if (v instanceof Collection) return v.fullName;
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (seen.includes(v)) return '[Circular]';
    const isArr = Array.isArray(v);
    const keys = isArr ? null : Object.keys(v);
    if (isArr && !v.length) return '[]';
    if (!isArr && !keys.length) return '{}';
    const next = [...seen, v];
    const parts = isArr
      ? v.map((x) => inspect(x, lvl + 1, next))
      : keys.map((k) => `${IDENT.test(k) ? k : quote(k)}: ${inspect(v[k], lvl + 1, next)}`);
    const total = parts.reduce((s, p) => s + p.length, 0) + parts.length * 2 + lvl * 2 + 11;
    const fits = !parts.some((p) => p.includes('\n')) && total <= 80 && (isArr || parts.length <= 6);
    const [open, close] = isArr ? ['[', ']'] : ['{', '}'];
    if (fits) return `${open} ${parts.join(', ')} ${close}`;
    const pad = '  '.repeat(lvl + 1);
    return `${open}\n${parts.map((p) => pad + p.replace(/\n/g, '\n')).join(',\n')}\n${'  '.repeat(lvl)}${close}`;
  }
  // mongosh prints a top-level string without quotes
  const show = (v) => (typeof v === 'string' ? v : inspect(v));
  // nested lines produced by inspect at a deeper level already carry their own indentation
  const fmtArgs = (args) => args.map(show).join(' ');

  /* ---------------------------------------------------------------- */
  /* Paths                                                             */
  /* ---------------------------------------------------------------- */
  // All values reachable at a dotted path, walking through arrays the way MongoDB queries do.
  function valuesAt(doc, path) {
    const parts = path.split('.');
    let cur = [doc];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const nxt = [];
      for (const c of cur) {
        if (Array.isArray(c)) {
          if (/^\d+$/.test(p) && c[Number(p)] !== undefined) nxt.push(c[Number(p)]);
          for (const el of c) if (isPlain(el) && el[p] !== undefined) nxt.push(el[p]);
        } else if (isPlain(c) && c[p] !== undefined) nxt.push(c[p]);
      }
      cur = nxt;
      if (!cur.length) return [];
    }
    return cur;
  }
  // A single value at a dotted path (aggregation semantics: arrays of documents map to arrays of values).
  function getPath(doc, path) {
    const parts = path.split('.');
    let cur = doc;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (cur === undefined || cur === null) return undefined;
      if (Array.isArray(cur)) {
        const rest = parts.slice(i).join('.');
        const vals = [];
        for (const el of cur) {
          if (isPlain(el) || Array.isArray(el)) { const r = getPath(el, rest); if (r !== undefined) vals.push(r); }
        }
        return vals;
      }
      if (!isPlain(cur)) return undefined;
      cur = cur[p];
    }
    return cur;
  }
  function setPath(doc, path, value) {
    const parts = path.split('.');
    let cur = doc;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (Array.isArray(cur)) {
        const idx = Number(p);
        if (cur[idx] === undefined || cur[idx] === null) cur[idx] = {};
        cur = cur[idx];
      } else {
        if (cur[p] === undefined || cur[p] === null) cur[p] = {};
        else if (!isPlain(cur[p]) && !Array.isArray(cur[p])) throw serverError(`Cannot create field '${parts[i + 1]}' in element {${p}: ${inspect(cur[p])}}`);
        cur = cur[p];
      }
    }
    const last = parts[parts.length - 1];
    if (Array.isArray(cur)) { const idx = Number(last); while (cur.length < idx) cur.push(null); cur[idx] = value; } else cur[last] = value;
  }
  function unsetPath(doc, path) {
    const parts = path.split('.');
    let cur = doc;
    for (let i = 0; i < parts.length - 1; i++) { cur = cur?.[Array.isArray(cur) ? Number(parts[i]) : parts[i]]; if (cur === undefined || cur === null) return; }
    const last = parts[parts.length - 1];
    if (Array.isArray(cur)) { if (cur[Number(last)] !== undefined) cur[Number(last)] = null; } else if (isPlain(cur)) delete cur[last];
  }
  function rawGet(doc, path) {
    let cur = doc;
    for (const p of path.split('.')) { if (cur === undefined || cur === null) return undefined; cur = Array.isArray(cur) ? cur[Number(p)] : isPlain(cur) ? cur[p] : undefined; }
    return cur;
  }

  /* ---------------------------------------------------------------- */
  /* Query matching                                                    */
  /* ---------------------------------------------------------------- */
  const isOpObj = (v) => isPlain(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => k[0] === '$');
  function regexTest(re, v) { return typeof v === 'string' && new RegExp(re.source, re.flags.replace('g', '')).test(v); }
  // candidates: values found at the path, plus array elements (MongoDB matches either)
  function expand(vals) { const out = []; for (const v of vals) { out.push(v); if (Array.isArray(v)) out.push(...v); } return out; }
  function eqMatch(vals, x) {
    if (x instanceof RegExp) return expand(vals).some((v) => regexTest(x, v) || (v instanceof RegExp && String(v) === String(x)));
    if (x === null) return !vals.length || expand(vals).some((v) => v === null);
    return expand(vals).some((v) => eq(v, x));
  }
  function cmpMatch(vals, x, test) {
    return expand(vals).some((v) => typeRank(v) === typeRank(x) && v !== undefined && test(compare(v, x)));
  }
  function matchField(doc, path, cond) {
    const vals = valuesAt(doc, path);
    if (!isOpObj(cond)) return eqMatch(vals, cond);
    return Object.keys(cond).every((op) => matchOp(doc, path, vals, op, cond[op], cond));
  }
  function matchOp(doc, path, vals, op, x, cond) {
    switch (op) {
      case '$eq': return eqMatch(vals, x);
      case '$ne': return !eqMatch(vals, x);
      case '$gt': return x === null ? false : cmpMatch(vals, x, (c) => c > 0);
      case '$gte': return x === null ? eqMatch(vals, null) : cmpMatch(vals, x, (c) => c >= 0);
      case '$lt': return x === null ? false : cmpMatch(vals, x, (c) => c < 0);
      case '$lte': return x === null ? eqMatch(vals, null) : cmpMatch(vals, x, (c) => c <= 0);
      case '$in': if (!Array.isArray(x)) throw serverError('$in needs an array'); return x.some((y) => eqMatch(vals, y));
      case '$nin': if (!Array.isArray(x)) throw serverError('$nin needs an array'); return !x.some((y) => eqMatch(vals, y));
      case '$exists': return x ? vals.length > 0 : vals.length === 0;
      case '$type': {
        const want = (Array.isArray(x) ? x : [x]).map((t) => (typeof t === 'number' ? TYPE_NUMBERS[t] : t));
        return expand(vals).some((v) => want.includes(bsonType(v)) || (want.includes('number') && isNum(v)));
      }
      case '$regex': {
        const re = x instanceof RegExp ? new RegExp(x.source, cond.$options || x.flags) : new RegExp(x, cond.$options || '');
        return expand(vals).some((v) => regexTest(re, v));
      }
      case '$options': return true;
      case '$size': return vals.some((v) => Array.isArray(v) && v.length === x);
      case '$all': return vals.some((v) => Array.isArray(v) && x.every((y) => (isPlain(y) && y.$elemMatch ? matchOp(doc, path, [v], '$elemMatch', y.$elemMatch, y) : v.some((e) => eq(e, y)))));
      case '$elemMatch': return vals.some((v) => Array.isArray(v) && v.some((el) => (isOpObj(x) && !Object.keys(x).some((k) => ['$and', '$or', '$nor'].includes(k)) ? matchField({ v: el }, 'v', x) : isPlain(el) && matches(el, x))));
      case '$not': return x instanceof RegExp ? !eqMatch(vals, x) : !matchField(doc, path, x);
      case '$mod': return expand(vals).some((v) => isNum(v) && Math.trunc(num(v)) % x[0] === x[1]);
      default: throw serverError(`unknown operator: ${op}`);
    }
  }
  function matches(doc, filter) {
    if (!filter) return true;
    if (!isPlain(filter)) throw shellError('MongoInvalidArgumentError', 'Query filter must be a plain object');
    return Object.keys(filter).every((k) => {
      const v = filter[k];
      if (k === '$and') return v.every((f) => matches(doc, f));
      if (k === '$or') return v.some((f) => matches(doc, f));
      if (k === '$nor') return !v.some((f) => matches(doc, f));
      if (k === '$expr') return truthy(evalExpr(v, doc, { ROOT: doc, CURRENT: doc }));
      if (k === '$text') return textMatch(doc, v);
      if (k === '$jsonSchema') return schemaOk(doc, v);
      if (k === '$comment') return true;
      if (k[0] === '$') throw serverError(`unknown top level operator: ${k}`);
      return matchField(doc, k, v);
    });
  }
  let textFieldsFor = null;
  function textMatch(doc, spec) {
    const fields = textFieldsFor ? textFieldsFor() : null;
    if (!fields) throw serverError('text index required for $text query');
    const text = fields.map((f) => valuesAt(doc, f).flat().filter((x) => typeof x === 'string').join(' ')).join(' ').toLowerCase();
    const words = text.split(/[^a-z0-9]+/).filter(Boolean);
    const stem = (w) => w.replace(/(ing|es|s)$/, '');
    const terms = String(spec.$search).toLowerCase().split(/\s+/).filter(Boolean);
    return terms.some((t) => words.some((w) => w === t || stem(w) === stem(t)));
  }

  /* ---------------------------------------------------------------- */
  /* Aggregation expressions                                           */
  /* ---------------------------------------------------------------- */
  const truthy = (v) => !(v === false || v === null || v === undefined || v === 0 || (isNum(v) && num(v) === 0));
  function roundHalfEven(x, places) {
    const f = 10 ** places;
    const n = x * f;
    const r = Math.round(n);
    const isHalf = Math.abs(n % 1) === 0.5;
    const res = isHalf ? (r % 2 === 0 ? r : r - 1) : r;
    return Number((res / f).toFixed(Math.max(0, places)));
  }
  function evalExpr(e, doc, vars) {
    if (typeof e === 'string') {
      if (e.startsWith('$$')) {
        const [name, ...rest] = e.slice(2).split('.');
        let base;
        if (name === 'ROOT') base = vars.ROOT;
        else if (name === 'CURRENT') base = vars.CURRENT ?? doc;
        else if (name === 'NOW') base = vars.NOW || (vars.NOW = new Date());
        else if (name === 'REMOVE') return undefined;
        else if (Object.prototype.hasOwnProperty.call(vars, name)) base = vars[name];
        else throw serverError(`Use of undefined variable: ${name}`);
        return rest.length ? getPath(base, rest.join('.')) : base;
      }
      if (e.startsWith('$')) return getPath(doc, e.slice(1));
      return e;
    }
    if (Array.isArray(e)) return e.map((x) => evalExpr(x, doc, vars));
    if (!isPlain(e)) return e;
    const keys = Object.keys(e);
    if (keys.length === 1 && keys[0][0] === '$') return evalOp(keys[0], e[keys[0]], doc, vars);
    const o = {};
    for (const k of keys) { const v = evalExpr(e[k], doc, vars); if (v !== undefined) o[k] = v; }
    return o;
  }
  const args = (a, doc, vars) => (Array.isArray(a) ? a.map((x) => evalExpr(x, doc, vars)) : [evalExpr(a, doc, vars)]);
  const nullish = (v) => v === null || v === undefined;
  function dateParts(d) { return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), H: d.getUTCHours(), M: d.getUTCMinutes(), S: d.getUTCSeconds(), L: d.getUTCMilliseconds(), w: d.getUTCDay() + 1 }; }
  const two = (n) => String(n).padStart(2, '0');
  function accumulate(op, values) {
    const nums = values.filter((v) => isNum(v));
    switch (op) {
      case '$sum': return nums.reduce((s, v) => arith(s, v, '+'), 0);
      case '$avg': return nums.length ? nums.reduce((s, v) => s + num(v), 0) / nums.length : null;
      case '$min': { const vs = values.filter((v) => !nullish(v)); return vs.length ? vs.reduce((a, b) => (compare(b, a) < 0 ? b : a)) : null; }
      case '$max': { const vs = values.filter((v) => !nullish(v)); return vs.length ? vs.reduce((a, b) => (compare(b, a) > 0 ? b : a)) : null; }
      default: return null;
    }
  }
  function evalOp(op, a, doc, vars) {
    const A = () => args(a, doc, vars);
    switch (op) {
      case '$literal': return a;
      case '$add': {
        const xs = A();
        if (xs.some(nullish)) return null;
        const date = xs.find(isDate);
        if (date) return new Date(xs.reduce((s, v) => s + (isDate(v) ? v.getTime() : num(v)), 0));
        return xs.reduce((s, v) => arith(s, v, '+'), 0);
      }
      case '$subtract': {
        const [x, y] = A();
        if (nullish(x) || nullish(y)) return null;
        if (isDate(x) && isDate(y)) return x.getTime() - y.getTime();
        if (isDate(x)) return new Date(x.getTime() - num(y));
        return arith(x, y, '-');
      }
      case '$multiply': { const xs = A(); if (xs.some(nullish)) return null; return xs.reduce((s, v) => arith(s, v, '*'), 1); }
      case '$divide': { const [x, y] = A(); if (nullish(x) || nullish(y)) return null; if (num(y) === 0) throw serverError("can't $divide by zero"); return arith(x, y, '/'); }
      case '$mod': { const [x, y] = A(); if (nullish(x) || nullish(y)) return null; return num(x) % num(y); }
      case '$abs': { const [x] = A(); return nullish(x) ? null : Math.abs(num(x)); }
      case '$ceil': { const [x] = A(); return nullish(x) ? null : Math.ceil(num(x)); }
      case '$floor': { const [x] = A(); return nullish(x) ? null : Math.floor(num(x)); }
      case '$sqrt': { const [x] = A(); return nullish(x) ? null : Math.sqrt(num(x)); }
      case '$pow': { const [x, y] = A(); return nullish(x) || nullish(y) ? null : num(x) ** num(y); }
      case '$round': case '$trunc': {
        const [x, p = 0] = A();
        if (nullish(x)) return null;
        if (op === '$trunc') { const f = 10 ** p; return Math.trunc(num(x) * f) / f; }
        const r = roundHalfEven(num(x), p);
        return x instanceof Decimal128T ? new Decimal128T(r.toFixed(Math.max(0, p))) : r;
      }
      case '$concat': { const xs = A(); if (xs.some(nullish)) return null; if (xs.some((x) => typeof x !== 'string')) throw serverError('$concat only supports strings'); return xs.join(''); }
      case '$toUpper': { const [x] = A(); return nullish(x) ? '' : String(x).toUpperCase(); }
      case '$toLower': { const [x] = A(); return nullish(x) ? '' : String(x).toLowerCase(); }
      case '$trim': { const o = a; const s = evalExpr(o.input, doc, vars); return nullish(s) ? null : String(s).trim(); }
      case '$strLenCP': { const [x] = A(); return [...String(x)].length; }
      case '$substrCP': case '$substr': { const [s, i, n] = A(); return [...String(s ?? '')].slice(i, i + n).join(''); }
      case '$split': { const [s, d] = A(); return nullish(s) ? null : String(s).split(d); }
      case '$indexOfCP': { const [s, t] = A(); return nullish(s) ? null : String(s).indexOf(t); }
      case '$regexMatch': { const input = evalExpr(a.input, doc, vars); const re = a.regex instanceof RegExp ? a.regex : new RegExp(a.regex, a.options || ''); return typeof input === 'string' && re.test(input); }
      case '$eq': { const [x, y] = A(); return eq(x, y); }
      case '$ne': { const [x, y] = A(); return !eq(x, y); }
      case '$gt': { const [x, y] = A(); return compare(x, y) > 0; }
      case '$gte': { const [x, y] = A(); return compare(x, y) >= 0; }
      case '$lt': { const [x, y] = A(); return compare(x, y) < 0; }
      case '$lte': { const [x, y] = A(); return compare(x, y) <= 0; }
      case '$cmp': { const [x, y] = A(); return compare(x, y); }
      case '$and': return A().every(truthy);
      case '$or': return A().some(truthy);
      case '$not': return !truthy(A()[0]);
      case '$cond': {
        const [c, t, f] = Array.isArray(a) ? a : [a.if, a.then, a.else];
        return truthy(evalExpr(c, doc, vars)) ? evalExpr(t, doc, vars) : evalExpr(f, doc, vars);
      }
      case '$ifNull': { const xs = Array.isArray(a) ? a : [a]; for (let i = 0; i < xs.length - 1; i++) { const v = evalExpr(xs[i], doc, vars); if (!nullish(v)) return v; } return evalExpr(xs[xs.length - 1], doc, vars); }
      case '$switch': {
        for (const br of a.branches) if (truthy(evalExpr(br.case, doc, vars))) return evalExpr(br.then, doc, vars);
        if ('default' in a) return evalExpr(a.default, doc, vars);
        throw serverError('$switch could not find a matching branch for an input, and no default was specified.');
      }
      case '$in': { const [x, arr] = A(); if (!Array.isArray(arr)) throw serverError('$in requires an array as a second argument'); return arr.some((y) => eq(x, y)); }
      case '$size': { const [x] = A(); if (!Array.isArray(x)) throw serverError(`The argument to $size must be an array. Type of argument: ${bsonType(x)}`); return x.length; }
      case '$isArray': { const [x] = A(); return Array.isArray(x); }
      case '$arrayElemAt': { const [arr, i] = A(); if (nullish(arr)) return null; const idx = i < 0 ? arr.length + i : i; return arr[idx]; }
      case '$first': case '$last': {
        const [arr] = A();
        if (nullish(arr)) return null;
        if (!Array.isArray(arr)) throw serverError(`${op}'s argument must be an array`);
        return op === '$first' ? arr[0] : arr[arr.length - 1];
      }
      case '$slice': { const [arr, x, y] = A(); if (nullish(arr)) return null; return y === undefined ? (x >= 0 ? arr.slice(0, x) : arr.slice(x)) : arr.slice(x, x + y); }
      case '$concatArrays': { const xs = A(); if (xs.some(nullish)) return null; return [].concat(...xs); }
      case '$reverseArray': { const [x] = A(); return nullish(x) ? null : [...x].reverse(); }
      case '$setUnion': case '$setIntersection': case '$setDifference': {
        const xs = A();
        const uniq = (arr) => arr.filter((v, i) => arr.findIndex((w) => eq(v, w)) === i);
        if (op === '$setUnion') return uniq([].concat(...xs));
        if (op === '$setDifference') return uniq(xs[0].filter((v) => !xs[1].some((w) => eq(v, w))));
        return uniq(xs[0].filter((v) => xs.every((arr) => arr.some((w) => eq(v, w)))));
      }
      case '$setIsSubset': { const [x, y] = A(); return x.every((v) => y.some((w) => eq(v, w))); }
      case '$setEquals': { const xs = A(); return xs.every((arr) => arr.every((v) => xs[0].some((w) => eq(v, w))) && xs[0].every((v) => arr.some((w) => eq(v, w)))); }
      case '$anyElementTrue': { const [arr] = A(); return arr.some(truthy); }
      case '$allElementsTrue': { const [arr] = A(); return arr.every(truthy); }
      case '$filter': {
        const input = evalExpr(a.input, doc, vars);
        if (nullish(input)) return null;
        const as = a.as || 'this';
        const out = input.filter((el) => truthy(evalExpr(a.cond, doc, { ...vars, [as]: el })));
        return a.limit ? out.slice(0, evalExpr(a.limit, doc, vars)) : out;
      }
      case '$map': {
        const input = evalExpr(a.input, doc, vars);
        if (nullish(input)) return null;
        const as = a.as || 'this';
        return input.map((el) => evalExpr(a.in, doc, { ...vars, [as]: el }));
      }
      case '$reduce': {
        const input = evalExpr(a.input, doc, vars);
        if (nullish(input)) return null;
        let value = evalExpr(a.initialValue, doc, vars);
        for (const el of input) value = evalExpr(a.in, doc, { ...vars, this: el, value });
        return value;
      }
      case '$let': {
        const nv = { ...vars };
        for (const k of Object.keys(a.vars)) nv[k] = evalExpr(a.vars[k], doc, vars);
        return evalExpr(a.in, doc, nv);
      }
      case '$sum': case '$avg': case '$min': case '$max': {
        const xs = A();
        const flat = xs.length === 1 && Array.isArray(xs[0]) ? xs[0] : xs;
        return accumulate(op, flat);
      }
      case '$year': case '$month': case '$dayOfMonth': case '$hour': case '$minute': case '$second': case '$dayOfWeek': {
        const d = evalExpr(isPlain(a) && a.date !== undefined ? a.date : a, doc, vars);
        if (nullish(d)) return null;
        if (!isDate(d)) throw serverError(`can't convert from BSON type ${bsonType(d)} to Date`);
        const p = dateParts(d);
        return { $year: p.y, $month: p.m, $dayOfMonth: p.d, $hour: p.H, $minute: p.M, $second: p.S, $dayOfWeek: p.w }[op];
      }
      case '$dateToString': {
        const d = evalExpr(a.date, doc, vars);
        if (nullish(d)) return a.onNull !== undefined ? evalExpr(a.onNull, doc, vars) : null;
        const p = dateParts(d);
        const f = a.format || '%Y-%m-%dT%H:%M:%S.%LZ';
        return f.replace(/%Y/g, p.y).replace(/%m/g, two(p.m)).replace(/%d/g, two(p.d)).replace(/%H/g, two(p.H)).replace(/%M/g, two(p.M)).replace(/%S/g, two(p.S)).replace(/%L/g, String(p.L).padStart(3, '0'));
      }
      case '$dateFromString': { const s = evalExpr(a.dateString, doc, vars); const d = new Date(s); if (Number.isNaN(d.getTime())) { if ('onError' in a) return evalExpr(a.onError, doc, vars); throw serverError(`Error parsing date string '${s}'`); } return d; }
      case '$dateTrunc': {
        const d = evalExpr(a.date, doc, vars);
        if (nullish(d)) return null;
        const unit = a.unit;
        const x = new Date(d.getTime());
        if (unit === 'year') return new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
        if (unit === 'month') return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1));
        if (unit === 'day') return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()));
        if (unit === 'hour') return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), x.getUTCHours()));
        throw serverError(`$dateTrunc unit '${unit}' is not supported in the Practice Lab`);
      }
      case '$dateDiff': {
        const s = evalExpr(a.startDate, doc, vars); const e = evalExpr(a.endDate, doc, vars);
        if (nullish(s) || nullish(e)) return null;
        const ms = { day: 86400000, hour: 3600000, minute: 60000, second: 1000, week: 604800000 }[a.unit];
        if (!ms) throw serverError(`$dateDiff unit '${a.unit}' is not supported in the Practice Lab`);
        return Math.floor(e.getTime() / ms) - Math.floor(s.getTime() / ms);
      }
      case '$type': { const [x] = A(); return bsonType(x); }
      case '$toString': { const [x] = A(); if (nullish(x)) return null; if (isDate(x)) return x.toISOString(); return String(x); }
      case '$toInt': case '$toLong': case '$toDouble': case '$toDecimal': return convert(A()[0], { $toInt: 'int', $toLong: 'long', $toDouble: 'double', $toDecimal: 'decimal' }[op]);
      case '$toDate': return convert(A()[0], 'date');
      case '$toBool': return convert(A()[0], 'bool');
      case '$convert': {
        const input = evalExpr(a.input, doc, vars);
        if (nullish(input)) return 'onNull' in a ? evalExpr(a.onNull, doc, vars) : null;
        try { return convert(input, evalExpr(a.to, doc, vars)); } catch (err) { if ('onError' in a) return evalExpr(a.onError, doc, vars); throw err; }
      }
      case '$mergeObjects': { const xs = A(); const flat = xs.length === 1 && Array.isArray(xs[0]) ? xs[0] : xs; return Object.assign({}, ...flat.filter((x) => isPlain(x))); }
      case '$objectToArray': { const [o] = A(); return Object.keys(o).map((k) => ({ k, v: o[k] })); }
      case '$arrayToObject': { const [arr] = A(); const o = {}; for (const p of arr) { if (Array.isArray(p)) o[p[0]] = p[1]; else o[p.k] = p.v; } return o; }
      case '$getField': { const f = typeof a === 'string' ? a : a.field; const input = typeof a === 'string' ? doc : evalExpr(a.input ?? '$$CURRENT', doc, vars); return input?.[f]; }
      case '$rand': return Math.random();
      default: throw serverError(`Unrecognized expression '${op}'`);
    }
  }
  function convert(x, to) {
    const bad = () => serverError(`Failed to parse number '${x}' in $convert with no onError value`);
    switch (to) {
      case 'int': case 'long': case 'double': case 'decimal': {
        let n;
        if (isNum(x)) n = num(x);
        else if (typeof x === 'boolean') n = x ? 1 : 0;
        else if (isDate(x)) n = x.getTime();
        else if (typeof x === 'string' && x.trim() !== '' && !Number.isNaN(Number(x))) n = Number(x);
        else throw bad();
        if (to === 'int') { if (typeof x === 'string' && !/^[-+]?\d+$/.test(x.trim())) throw bad(); return Math.trunc(n); }
        if (to === 'long') return new LongT(n);
        if (to === 'decimal') return new Decimal128T(typeof x === 'string' ? x.trim() : String(n));
        return n;
      }
      case 'string': return isDate(x) ? x.toISOString() : String(x);
      case 'bool': return truthy(x);
      case 'date': { const d = isNum(x) ? new Date(num(x)) : new Date(x); if (Number.isNaN(d.getTime())) throw serverError(`Error parsing date string '${x}'`); return d; }
      case 'objectId': return new ObjectIdT(x);
      default: throw serverError(`Unknown type name: ${to}`);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Projection and sorting                                            */
  /* ---------------------------------------------------------------- */
  function project(doc, proj) {
    if (!proj || !Object.keys(proj).length) return doc;
    const keys = Object.keys(proj);
    const isInclude = (v) => v === 1 || v === true || (isNum(v) && num(v) !== 0);
    const isExclude = (v) => v === 0 || v === false;
    const computed = keys.filter((k) => !isInclude(proj[k]) && !isExclude(proj[k]) && !(isPlain(proj[k]) && (proj[k].$slice !== undefined || proj[k].$elemMatch)));
    const inclusion = keys.some((k) => k !== '_id' && (isInclude(proj[k]) || computed.includes(k) || (isPlain(proj[k]) && proj[k].$elemMatch))) || (keys.length === 1 && keys[0] === '_id' && isInclude(proj._id));
    const badExclude = keys.find((k) => k !== '_id' && isExclude(proj[k]));
    if (inclusion && badExclude) throw serverError(`Cannot do exclusion on field ${badExclude} in inclusion projection`);
    let out;
    if (inclusion) {
      out = {};
      if (!isExclude(proj._id) && doc._id !== undefined && !computed.includes('_id')) out._id = doc._id;
      const inc = keys.filter((k) => isInclude(proj[k]) && k !== '_id');
      const pick = (src, paths) => {
        const res = {};
        for (const k of Object.keys(src)) {
          const direct = paths.includes(k);
          const nested = paths.filter((p) => p.startsWith(k + '.')).map((p) => p.slice(k.length + 1));
          if (direct) res[k] = src[k];
          else if (nested.length) {
            const v = src[k];
            if (Array.isArray(v)) res[k] = v.filter((el) => isPlain(el)).map((el) => pick(el, nested));
            else if (isPlain(v)) res[k] = pick(v, nested);
          }
        }
        return res;
      };
      Object.assign(out, pick(doc, inc));
      for (const k of keys) {
        if (isPlain(proj[k]) && proj[k].$elemMatch) {
          const arr = doc[k];
          const hit = Array.isArray(arr) ? arr.find((el) => matchField({ v: el }, 'v', { $elemMatch: proj[k].$elemMatch }) || (isPlain(el) && matches(el, proj[k].$elemMatch))) : undefined;
          if (hit !== undefined) out[k] = [hit];
        }
      }
      for (const k of computed) { const v = evalExpr(proj[k], doc, { ROOT: doc, CURRENT: doc }); if (v !== undefined) setPath(out, k, v); }
    } else {
      out = clone(doc);
      for (const k of keys) if (isExclude(proj[k])) unsetPath(out, k);
    }
    for (const k of keys) {
      if (isPlain(proj[k]) && proj[k].$slice !== undefined) {
        const arr = rawGet(doc, k);
        if (Array.isArray(arr)) {
          const s = proj[k].$slice;
          setPath(out, k, Array.isArray(s) ? arr.slice(s[0] < 0 ? arr.length + s[0] : s[0], (s[0] < 0 ? arr.length + s[0] : s[0]) + s[1]) : s >= 0 ? arr.slice(0, s) : arr.slice(s));
        }
      }
    }
    return out;
  }
  function sortKey(doc, path, dir) {
    const v = getPath(doc, path);
    if (Array.isArray(v)) {
      if (!v.length) return undefined;
      return v.reduce((a, b) => (dir > 0 ? (compare(b, a) < 0 ? b : a) : (compare(b, a) > 0 ? b : a)));
    }
    return v;
  }
  function sortDocs(docs, spec) {
    const keys = Object.keys(spec);
    return docs
      .map((d, i) => ({ d, i }))
      .sort((x, y) => {
        for (const k of keys) {
          const dir = spec[k] === -1 || spec[k] === '-1' || spec[k] === 'desc' ? -1 : 1;
          if (isPlain(spec[k]) && spec[k].$meta) continue;
          const c = compare(sortKey(x.d, k, dir), sortKey(y.d, k, dir));
          if (c) return c * dir;
        }
        return x.i - y.i;
      })
      .map((x) => x.d);
  }

  /* ---------------------------------------------------------------- */
  /* Updates                                                           */
  /* ---------------------------------------------------------------- */
  function firstMatchIndex(doc, filter, prefix) {
    const arr = rawGet(doc, prefix);
    if (!Array.isArray(arr)) return -1;
    const conds = Object.keys(filter || {}).filter((k) => k === prefix || k.startsWith(prefix + '.'));
    if (!conds.length) return -1;
    for (let i = 0; i < arr.length; i++) {
      const probe = clone(doc);
      setPath(probe, prefix, [arr[i]]);
      if (conds.every((k) => matchField(probe, k, filter[k]))) return i;
    }
    return -1;
  }
  // Expands positional paths ($, $[], $[name]) into concrete paths for one document.
  function expandPaths(doc, path, ctx) {
    if (!path.includes('$')) return [path];
    const parts = path.split('.');
    const idx = parts.findIndex((p) => p === '$' || p.startsWith('$['));
    const prefix = parts.slice(0, idx).join('.');
    const rest = parts.slice(idx + 1).join('.');
    const arr = rawGet(doc, prefix);
    const tok = parts[idx];
    const join = (i) => [prefix, String(i), rest].filter(Boolean).join('.');
    if (tok === '$') {
      const i = firstMatchIndex(doc, ctx.filter, prefix);
      if (i < 0) throw serverError('The positional operator did not find the match needed from the query.');
      return expandPaths(doc, join(i), ctx);
    }
    if (!Array.isArray(arr)) return [];
    if (tok === '$[]') return arr.flatMap((_, i) => expandPaths(doc, join(i), ctx));
    const name = tok.slice(2, -1);
    const filt = (ctx.arrayFilters || []).find((f) => Object.keys(f).some((k) => k === name || k.startsWith(name + '.')));
    if (!filt) throw serverError(`No array filter found for identifier '${name}' in path '${path}'`);
    return arr.flatMap((el, i) => (matches({ [name]: el }, filt) ? expandPaths(doc, join(i), ctx) : []));
  }
  function applyUpdate(doc, update, ctx) {
    if (Array.isArray(update)) {
      let d = doc;
      for (const st of update) d = runPipeline([d], [st], ctx.db)[0];
      return d;
    }
    const out = clone(doc);
    for (const op of Object.keys(update)) {
      const spec = update[op];
      if (op[0] !== '$') throw shellError('MongoInvalidArgumentError', 'Update document requires atomic operators');
      for (const rawPath of Object.keys(spec)) {
        const val = spec[rawPath];
        if (rawPath === '_id' && op !== '$setOnInsert' && !(op === '$set' && eq(out._id, val))) throw serverError("Performing an update on the path '_id' would modify the immutable field '_id'");
        const paths = expandPaths(out, rawPath, ctx);
        for (const path of paths) {
          const cur = rawGet(out, path);
          switch (op) {
            case '$set': setPath(out, path, clone(val)); break;
            case '$setOnInsert': if (ctx.inserting) setPath(out, path, clone(val)); break;
            case '$unset': unsetPath(out, path); break;
            case '$inc': case '$mul': {
              if (!isNum(val)) throw serverError(`Cannot ${op === '$inc' ? 'increment' : 'multiply'} with non-numeric argument: {${path}: ${inspect(val)}}`);
              if (cur !== undefined && !isNum(cur)) throw serverError(`Cannot apply ${op} to a value of non-numeric type. {_id: ${inspect(out._id)}} has the field '${path}' of non-numeric type ${bsonType(cur)}`);
              setPath(out, path, cur === undefined ? (op === '$inc' ? val : 0) : arith(cur, val, op === '$inc' ? '+' : '*'));
              break;
            }
            case '$min': if (cur === undefined || compare(val, cur) < 0) setPath(out, path, clone(val)); break;
            case '$max': if (cur === undefined || compare(val, cur) > 0) setPath(out, path, clone(val)); break;
            case '$rename': if (cur !== undefined) { unsetPath(out, path); setPath(out, val, cur); } break;
            case '$currentDate': setPath(out, path, new Date()); break;
            case '$push': case '$addToSet': {
              if (cur !== undefined && !Array.isArray(cur)) throw serverError(`The field '${path}' must be an array but is of type ${bsonType(cur)} in document {_id: ${inspect(out._id)}}`);
              const arr = cur ? [...cur] : [];
              const each = isPlain(val) && val.$each !== undefined ? val.$each : [val];
              if (op === '$addToSet') { for (const v of each) if (!arr.some((x) => eq(x, v))) arr.push(clone(v)); } else {
                const pos = isPlain(val) && val.$position !== undefined ? val.$position : arr.length;
                arr.splice(pos, 0, ...each.map(clone));
                let res = arr;
                if (isPlain(val) && val.$sort !== undefined) res = isPlain(val.$sort) ? sortDocs(res, val.$sort) : [...res].sort((x, y) => compare(x, y) * val.$sort);
                if (isPlain(val) && val.$slice !== undefined) res = val.$slice >= 0 ? res.slice(0, val.$slice) : res.slice(val.$slice);
                setPath(out, path, res);
                break;
              }
              setPath(out, path, arr);
              break;
            }
            case '$pull': case '$pullAll': {
              if (!Array.isArray(cur)) break;
              const rm = (x) => (op === '$pullAll' ? val.some((v) => eq(v, x)) : isOpObj(val) ? matchField({ v: x }, 'v', val) : isPlain(val) && isPlain(x) ? matches(x, val) : eq(x, val));
              setPath(out, path, cur.filter((x) => !rm(x)));
              break;
            }
            case '$pop': if (Array.isArray(cur)) setPath(out, path, val === -1 ? cur.slice(1) : cur.slice(0, -1)); break;
            default: throw serverError(`Unknown modifier: ${op}. Expected a valid update modifier or pipeline-style update specified as an array`);
          }
        }
      }
    }
    return out;
  }
  function upsertSeed(filter) {
    const d = {};
    for (const k of Object.keys(filter || {})) {
      const v = filter[k];
      if (k === '$and') { for (const f of v) Object.assign(d, upsertSeed(f)); continue; }
      if (k[0] === '$') continue;
      if (isOpObj(v)) { if ('$eq' in v) setPath(d, k, clone(v.$eq)); continue; }
      if (!(v instanceof RegExp)) setPath(d, k, clone(v));
    }
    return d;
  }

  /* ---------------------------------------------------------------- */
  /* Aggregation pipeline                                              */
  /* ---------------------------------------------------------------- */
  function groupDocs(docs, spec) {
    const groups = new Map();
    const order = [];
    for (const d of docs) {
      const id = evalExpr(spec._id, d, { ROOT: d, CURRENT: d });
      const key = inspect(id === undefined ? null : id);
      if (!groups.has(key)) { groups.set(key, { id: id === undefined ? null : id, docs: [] }); order.push(key); }
      groups.get(key).docs.push(d);
    }
    return order.map((key) => {
      const g = groups.get(key);
      const out = { _id: g.id };
      for (const f of Object.keys(spec)) {
        if (f === '_id') continue;
        const accSpec = spec[f];
        const op = Object.keys(accSpec)[0];
        const ex = accSpec[op];
        const vals = g.docs.map((d) => evalExpr(ex, d, { ROOT: d, CURRENT: d }));
        switch (op) {
          case '$sum': out[f] = vals.reduce((s, v) => (isNum(v) ? arith(s, v, '+') : s), 0); break;
          case '$avg': case '$min': case '$max': out[f] = accumulate(op, vals); break;
          case '$count': out[f] = g.docs.length; break;
          case '$first': out[f] = vals[0] === undefined ? null : vals[0]; break;
          case '$last': out[f] = vals[vals.length - 1] === undefined ? null : vals[vals.length - 1]; break;
          case '$push': out[f] = vals.filter((v) => v !== undefined); break;
          case '$addToSet': out[f] = vals.filter((v, i) => v !== undefined && vals.findIndex((w) => eq(v, w)) === i); break;
          case '$mergeObjects': out[f] = Object.assign({}, ...vals.filter(isPlain)); break;
          default: throw serverError(`unknown group operator '${op}'`);
        }
      }
      return out;
    });
  }
  function windowOutputs(docs, spec) {
    const parts = new Map();
    const order = [];
    for (const d of docs) {
      const pv = spec.partitionBy === undefined ? null : (evalExpr(spec.partitionBy, d, { ROOT: d, CURRENT: d }) ?? null);
      const key = inspect(pv);
      if (!parts.has(key)) { parts.set(key, []); order.push({ key, pv }); }
      parts.get(key).push(d);
    }
    const result = [];
    // MongoDB sorts by the partition first, then by sortBy inside each partition
    order.sort((x, y) => compare(x.pv, y.pv));
    for (const { key } of order) {
      let rows = parts.get(key);
      if (spec.sortBy) rows = sortDocs(rows, spec.sortBy);
      const sortField = spec.sortBy ? Object.keys(spec.sortBy)[0] : null;
      rows.forEach((d, i) => {
        const o = clone(d);
        for (const f of Object.keys(spec.output)) {
          const w = spec.output[f];
          const op = Object.keys(w).find((k) => k[0] === '$');
          if (op === '$rank' || op === '$denseRank') {
            const val = sortKey(d, sortField, 1);
            let rank = 1; let dense = 1;
            for (let j = 1; j <= i; j++) {
              if (compare(sortKey(rows[j], sortField, 1), sortKey(rows[j - 1], sortField, 1)) !== 0) { rank = j + 1; dense += 1; }
            }
            o[f] = op === '$rank' ? rank : dense;
            void val;
          } else if (op === '$documentNumber') o[f] = i + 1;
          else if (op === '$shift') { const t = rows[i + w.$shift.by]; o[f] = t ? evalExpr(w.$shift.output, t, { ROOT: t, CURRENT: t }) : (w.$shift.default ?? null); } else {
            const win = w.window?.documents || ['unbounded', 'unbounded'];
            const lo = win[0] === 'unbounded' ? 0 : win[0] === 'current' ? i : i + win[0];
            const hi = win[1] === 'unbounded' ? rows.length - 1 : win[1] === 'current' ? i : i + win[1];
            const frame = rows.slice(Math.max(0, lo), Math.min(rows.length - 1, hi) + 1);
            const vals = frame.map((r) => evalExpr(w[op], r, { ROOT: r, CURRENT: r }));
            if (op === '$count') o[f] = frame.length;
            else if (op === '$push') o[f] = vals;
            else if (op === '$first') o[f] = vals[0];
            else if (op === '$last') o[f] = vals[vals.length - 1];
            else if (op === '$sum') o[f] = vals.reduce((s, v) => (isNum(v) ? arith(s, v, '+') : s), 0);
            else o[f] = accumulate(op, vals);
          }
        }
        result.push(o);
      });
    }
    return result;
  }
  function runPipeline(input, pipeline, database) {
    if (!Array.isArray(pipeline)) throw shellError('MongoInvalidArgumentError', 'The pipeline must be an array of stages');
    let docs = input;
    for (const stage of pipeline) {
      const keys = Object.keys(stage || {});
      if (keys.length !== 1) throw serverError('A pipeline stage specification object must contain exactly one field.');
      const name = keys[0];
      const s = stage[name];
      switch (name) {
        case '$match': docs = docs.filter((d) => matches(d, s)); break;
        case '$project': docs = docs.map((d) => project(d, s)); break;
        case '$addFields': case '$set': docs = docs.map((d) => { const o = clone(d); for (const k of Object.keys(s)) { const v = evalExpr(s[k], d, { ROOT: d, CURRENT: d }); if (v === undefined) unsetPath(o, k); else setPath(o, k, v); } return o; }); break;
        case '$unset': docs = docs.map((d) => { const o = clone(d); for (const k of Array.isArray(s) ? s : [s]) unsetPath(o, k); return o; }); break;
        case '$group': docs = groupDocs(docs, s); break;
        case '$sort': docs = sortDocs(docs, s); break;
        case '$limit': docs = docs.slice(0, s); break;
        case '$skip': docs = docs.slice(s); break;
        case '$count': docs = docs.length ? [{ [s]: docs.length }] : []; break;
        case '$sortByCount': docs = sortDocs(groupDocs(docs, { _id: s, count: { $sum: 1 } }), { count: -1 }); break;
        case '$replaceRoot': case '$replaceWith': {
          const ex = name === '$replaceRoot' ? s.newRoot : s;
          docs = docs.map((d) => { const r = evalExpr(ex, d, { ROOT: d, CURRENT: d }); if (!isPlain(r)) throw serverError(`'newRoot' expression must evaluate to an object, but resulting value was: ${inspect(r)}`); return r; });
          break;
        }
        case '$unwind': {
          const spec = typeof s === 'string' ? { path: s } : s;
          const field = spec.path.slice(1);
          const out = [];
          for (const d of docs) {
            const v = rawGet(d, field);
            if (Array.isArray(v) && v.length) v.forEach((el, i) => { const o = clone(d); setPath(o, field, clone(el)); if (spec.includeArrayIndex) o[spec.includeArrayIndex] = i; out.push(o); });
            else if (v !== undefined && v !== null && !Array.isArray(v)) { const o = clone(d); if (spec.includeArrayIndex) o[spec.includeArrayIndex] = null; out.push(o); } else if (spec.preserveNullAndEmptyArrays) { const o = clone(d); if (Array.isArray(v)) unsetPath(o, field); if (spec.includeArrayIndex) o[spec.includeArrayIndex] = null; out.push(o); }
          }
          docs = out;
          break;
        }
        case '$lookup': {
          const foreign = database.getCollection(s.from)._docs();
          docs = docs.map((d) => {
            let joined;
            if (s.localField !== undefined) {
              const local = getPath(d, s.localField);
              const locals = Array.isArray(local) ? local : [local === undefined ? null : local];
              joined = foreign.filter((f) => locals.some((lv) => eqMatch(valuesAt(f, s.foreignField), lv)));
            } else joined = foreign;
            if (s.pipeline) {
              const vars = {};
              for (const k of Object.keys(s.let || {})) vars[k] = evalExpr(s.let[k], d, { ROOT: d, CURRENT: d });
              joined = runPipelineVars(joined.map(clone), s.pipeline, database, vars);
            }
            const o = clone(d);
            setPath(o, s.as, joined.map(clone));
            return o;
          });
          break;
        }
        case '$unionWith': {
          const spec = typeof s === 'string' ? { coll: s } : s;
          const other = database.getCollection(spec.coll)._docs().map(clone);
          docs = docs.concat(spec.pipeline ? runPipeline(other, spec.pipeline, database) : other);
          break;
        }
        case '$facet': {
          const o = {};
          for (const k of Object.keys(s)) o[k] = runPipeline(docs.map(clone), s[k], database);
          docs = [o];
          break;
        }
        case '$bucket': {
          const bounds = s.boundaries;
          const outSpec = s.output || { count: { $sum: 1 } };
          const tagged = [];
          for (const d of docs) {
            const v = evalExpr(s.groupBy, d, { ROOT: d, CURRENT: d });
            let id;
            for (let i = 0; i < bounds.length - 1; i++) if (compare(v, bounds[i]) >= 0 && compare(v, bounds[i + 1]) < 0) { id = bounds[i]; break; }
            if (id === undefined) { if (s.default === undefined) throw serverError('$switch could not find a matching branch for an input, and no default was specified.'); id = s.default; }
            tagged.push({ ...d, __bucket: id });
          }
          const grouped = groupDocs(tagged, { _id: '$__bucket', ...outSpec });
          docs = [...bounds.slice(0, -1), s.default].filter((b) => b !== undefined).map((b) => grouped.find((g) => eq(g._id, b))).filter(Boolean);
          break;
        }
        case '$setWindowFields': docs = windowOutputs(docs, s); break;
        case '$out': {
          const target = database.getCollection(typeof s === 'string' ? s : s.coll);
          target._replaceAll(docs.map(clone));
          docs = [];
          break;
        }
        case '$merge': {
          const spec = typeof s === 'string' ? { into: s } : s;
          const target = database.getCollection(typeof spec.into === 'string' ? spec.into : spec.into.coll);
          for (const d of docs) target._mergeOne(d, spec);
          docs = [];
          break;
        }
        default: throw serverError(`Unrecognized pipeline stage name: '${name}'`);
      }
    }
    return docs;
  }
  // $lookup sub-pipelines can read the outer document's fields through $$variables
  function runPipelineVars(input, pipeline, database, vars) {
    const withVars = (st) => {
      const name = Object.keys(st)[0];
      if (name === '$match' && st.$match.$expr) {
        return { $match: { ...st.$match, $expr: substitute(st.$match.$expr, vars) } };
      }
      if (['$project', '$addFields', '$set', '$group'].includes(name)) return { [name]: substitute(st[name], vars) };
      return st;
    };
    return runPipeline(input, pipeline.map(withVars), database);
  }
  function substitute(e, vars) {
    if (typeof e === 'string' && e.startsWith('$$')) {
      const [name, ...rest] = e.slice(2).split('.');
      if (Object.prototype.hasOwnProperty.call(vars, name)) { const v = rest.length ? getPath(vars[name], rest.join('.')) : vars[name]; return { $literal: v }; }
      return e;
    }
    if (Array.isArray(e)) return e.map((x) => substitute(x, vars));
    if (isPlain(e)) { const o = {}; for (const k of Object.keys(e)) o[k] = substitute(e[k], vars); return o; }
    return e;
  }

  /* ---------------------------------------------------------------- */
  /* JSON Schema validation                                            */
  /* ---------------------------------------------------------------- */
  function schemaOk(v, sc) {
    if (!sc) return true;
    if (sc.bsonType) {
      const types = Array.isArray(sc.bsonType) ? sc.bsonType : [sc.bsonType];
      const t = bsonType(v);
      if (!types.some((x) => x === t || (x === 'number' && isNum(v)) || (x === 'long' && t === 'int'))) return false;
    }
    if (sc.type) { const types = Array.isArray(sc.type) ? sc.type : [sc.type]; const map = { string: 'string', object: 'object', array: 'array', boolean: 'bool', null: 'null' }; if (!types.some((x) => (x === 'number' ? isNum(v) : map[x] === bsonType(v)))) return false; }
    if (sc.enum && !sc.enum.some((x) => eq(x, v))) return false;
    if (isNum(v)) {
      if (sc.minimum !== undefined && num(v) < sc.minimum) return false;
      if (sc.maximum !== undefined && num(v) > sc.maximum) return false;
      if (sc.exclusiveMinimum === true && num(v) <= sc.minimum) return false;
      if (sc.exclusiveMaximum === true && num(v) >= sc.maximum) return false;
    }
    if (typeof v === 'string') {
      if (sc.minLength !== undefined && [...v].length < sc.minLength) return false;
      if (sc.maxLength !== undefined && [...v].length > sc.maxLength) return false;
      if (sc.pattern && !new RegExp(sc.pattern).test(v)) return false;
    }
    if (Array.isArray(v)) {
      if (sc.minItems !== undefined && v.length < sc.minItems) return false;
      if (sc.maxItems !== undefined && v.length > sc.maxItems) return false;
      if (sc.uniqueItems && v.some((x, i) => v.findIndex((y) => eq(x, y)) !== i)) return false;
      if (sc.items && !v.every((x) => schemaOk(x, sc.items))) return false;
    }
    if (isPlain(v)) {
      if (sc.required && !sc.required.every((k) => v[k] !== undefined)) return false;
      const props = sc.properties || {};
      for (const k of Object.keys(props)) if (v[k] !== undefined && !schemaOk(v[k], props[k])) return false;
      if (sc.additionalProperties === false && Object.keys(v).some((k) => !(k in props))) return false;
    }
    return true;
  }
  function validates(doc, validator) {
    if (!validator) return true;
    const { $jsonSchema, ...rest } = validator;
    if ($jsonSchema && !schemaOk(doc, $jsonSchema)) return false;
    return Object.keys(rest).length ? matches(doc, rest) : true;
  }

  /* ---------------------------------------------------------------- */
  /* BSON size                                                         */
  /* ---------------------------------------------------------------- */
  const utf8 = (s) => { let n = 0; for (const ch of String(s)) { const c = ch.codePointAt(0); n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; } return n; };
  function bsonValueSize(v) {
    const t = bsonType(v);
    switch (t) {
      case 'double': case 'long': case 'date': return 8;
      case 'int': return 4;
      case 'decimal': return 16;
      case 'string': return 4 + utf8(v) + 1;
      case 'bool': return 1;
      case 'null': case 'missing': return 0;
      case 'objectId': return 12;
      case 'regex': return utf8(v.source) + 1 + utf8(v.flags) + 1;
      case 'array': return bsonDocSize(Object.fromEntries(v.map((x, i) => [String(i), x])));
      default: return bsonDocSize(v);
    }
  }
  function bsonDocSize(doc) {
    let n = 5;
    for (const k of Object.keys(doc)) { if (doc[k] === undefined) continue; n += 1 + utf8(k) + 1 + bsonValueSize(doc[k]); }
    return n;
  }

  /* ---------------------------------------------------------------- */
  /* Collections, cursors and databases                                */
  /* ---------------------------------------------------------------- */
  const indexName = (keys) => Object.keys(keys).map((k) => `${k}_${keys[k]}`).join('_');
  class Cursor {
    constructor(producer, meta = {}) { this.producer = producer; this.opts = { sort: null, skip: 0, limit: 0, proj: meta.proj || null, map: null, collation: null }; this.meta = meta; this.buf = null; this.pos = 0; }
    sort(s) { this.opts.sort = s; return this; }
    skip(n) { this.opts.skip = n; return this; }
    limit(n) { this.opts.limit = Math.abs(n); return this; }
    project(p) { this.opts.proj = p; return this; }
    projection(p) { return this.project(p); }
    batchSize() { return this; }
    pretty() { return this; }
    hint(h) { this.meta.hint = h; return this; }
    comment() { return this; }
    maxTimeMS() { return this; }
    allowDiskUse() { return this; }
    collation(c) { this.opts.collation = c; return this; }
    map(fn) { const prev = this.opts.map; this.opts.map = prev ? (d) => fn(prev(d)) : fn; return this; }
    _all() {
      let docs;
      const col = this.opts.collation;
      if (col && col.strength && col.strength <= 2) {
        const loc = col.locale || 'en';
        collator = (a, b) => a.localeCompare(b, loc, { sensitivity: col.strength === 1 ? 'base' : 'accent' });
      } else if (col) collator = (a, b) => a.localeCompare(b, col.locale || 'en', { sensitivity: 'variant', caseFirst: col.caseFirst || 'lower' });
      if (this.opts.proj) project({}, this.opts.proj); // invalid projections fail even when nothing matches
      try {
        docs = this.producer();
        if (this.opts.sort) docs = sortDocs(docs, this.opts.sort);
      } finally { collator = null; }
      if (this.opts.skip) docs = docs.slice(this.opts.skip);
      if (this.opts.limit) docs = docs.slice(0, this.opts.limit);
      docs = docs.map((d) => project(clone(d), this.opts.proj));
      if (this.opts.map) docs = docs.map(this.opts.map);
      return docs;
    }
    toArray() { if (this.buf) { const rest = this.buf.slice(this.pos); this.pos = this.buf.length; return rest; } this.buf = this._all(); this.pos = this.buf.length; return this.buf; }
    forEach(fn) { this.toArray().forEach((d) => fn(d)); }
    hasNext() { if (!this.buf) { this.buf = this._all(); this.pos = 0; } return this.pos < this.buf.length; }
    next() { if (!this.hasNext()) return null; return this.buf[this.pos++]; }
    tryNext() { return this.next(); }
    itcount() { return this.toArray().length; }
    count() { return this.producer().length; }
    size() { return this._all().length; }
    isExhausted() { return !!this.buf && this.pos >= this.buf.length; }
    explain(verbosity) { return this.meta.explain ? this.meta.explain(this, verbosity) : { ok: 1 }; }
    [Symbol.iterator]() { return this.toArray()[Symbol.iterator](); }
  }

  class Collection {
    constructor(database, name) {
      this.db = database; this.name = name; this.fullName = `${database.name}.${name}`;
      this.docs = []; this.indexes = [{ v: 2, key: { _id: 1 }, name: '_id_' }]; this.options = {};
    }
    _docs() { return this.db.txDocs ? this.db.txDocs(this) : this.docs; }
    _textFields() { const ix = this.indexes.find((i) => Object.values(i.key).includes('text')); return ix ? Object.keys(ix.key).filter((k) => ix.key[k] === 'text') : null; }
    _withText(fn) { const prev = textFieldsFor; textFieldsFor = () => this._textFields(); try { return fn(); } finally { textFieldsFor = prev; } }
    _filter(filter) { return this._withText(() => this.docs.filter((d) => matches(d, filter || {}))); }
    _checkUnique(doc, ignore) {
      for (const ix of this.indexes) {
        if (!ix.unique && ix.name !== '_id_') continue;
        if (ix.partialFilterExpression && !matches(doc, ix.partialFilterExpression)) continue;
        const keys = Object.keys(ix.key);
        if (ix.sparse && keys.every((k) => rawGet(doc, k) === undefined)) continue;
        const val = (d) => keys.map((k) => (rawGet(d, k) === undefined ? null : rawGet(d, k)));
        const mine = val(doc);
        const clash = this.docs.find((d) => d !== ignore && (!ix.partialFilterExpression || matches(d, ix.partialFilterExpression)) && !(ix.sparse && keys.every((k) => rawGet(d, k) === undefined)) && val(d).every((x, i) => eq(x, mine[i])));
        if (clash) {
          const dup = keys.map((k, i) => `${k}: ${inspect(mine[i]).replace(/^'(.*)'$/, '"$1"')}`).join(', ');
          throw serverError(`E11000 duplicate key error collection: ${this.fullName} index: ${ix.name} dup key: { ${dup} }`, { code: 11000 });
        }
      }
    }
    _validate(doc, before) {
      const o = this.options;
      if (!o.validator || o.validationAction === 'warn') return;
      if (o.validationLevel === 'moderate' && before && !validates(before, o.validator)) return;
      if (!validates(doc, o.validator)) throw serverError('Document failed validation', { code: 121 });
    }
    _insert(doc) {
      if (!isPlain(doc)) throw shellError('MongoInvalidArgumentError', 'Document must be a plain object');
      const d = clone(doc);
      if (d._id === undefined) { const withId = { _id: new ObjectIdT() }; Object.assign(withId, d); Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, withId); }
      if (Array.isArray(d._id)) throw serverError('The _id value cannot be of type array');
      this._validate(d);
      this._checkUnique(d);
      this.db._ensure(this);
      this.docs.push(d);
      return d._id;
    }
    insertOne(doc) { const id = this._insert(doc); return { acknowledged: true, insertedId: id }; }
    insertMany(docs, opts = {}) {
      if (!Array.isArray(docs)) throw shellError('MongoInvalidArgumentError', 'Argument "docs" must be an array of documents');
      const ids = {};
      const errors = [];
      docs.forEach((d, i) => {
        if (errors.length && opts.ordered !== false) return;
        try { ids[String(i)] = this._insert(d); } catch (e) { errors.push(e); }
      });
      if (errors.length) throw shellError('MongoBulkWriteError', errors[0].message, { insertedIds: ids });
      return { acknowledged: true, insertedIds: ids };
    }
    insert(doc) { return Array.isArray(doc) ? this.insertMany(doc) : this.insertOne(doc); }
    find(filter = {}, proj = null) {
      const c = new Cursor(() => this._filter(filter), { proj, explain: (cur, verb) => this._explain(filter, cur, verb) });
      return c;
    }
    findOne(filter = {}, proj = null) { const d = this._filter(filter)[0]; return d ? project(clone(d), proj) : null; }
    countDocuments(filter = {}, opts = {}) { let n = this._filter(filter).length - (opts.skip || 0); if (opts.limit) n = Math.min(n, opts.limit); return Math.max(0, n); }
    estimatedDocumentCount() { return this.docs.length; }
    count(filter = {}) { return this.countDocuments(filter); }
    distinct(field, filter = {}) {
      const vals = [];
      for (const d of this._filter(filter)) for (const v of expand(valuesAt(d, field)).filter((x) => !Array.isArray(x))) if (!vals.some((w) => eq(v, w))) vals.push(v);
      return vals.sort(compare);
    }
    _update(filter, update, opts, multi, replace) {
      if (replace && isPlain(update) && Object.keys(update).some((k) => k[0] === '$')) throw shellError('MongoInvalidArgumentError', 'Replacement document must not contain atomic operators');
      if (!replace && isPlain(update) && Object.keys(update).length && Object.keys(update).every((k) => k[0] !== '$')) throw shellError('MongoInvalidArgumentError', 'Update document requires atomic operators');
      let targets = this._filter(filter);
      if (opts.sort) targets = sortDocs(targets, opts.sort);
      if (!multi) targets = targets.slice(0, 1);
      const ctx = { filter, arrayFilters: opts.arrayFilters, db: this.db };
      let modified = 0;
      for (const d of targets) {
        let next = replace ? { _id: d._id, ...clone(update) } : applyUpdate(d, update, ctx);
        if (replace && update._id !== undefined && !eq(update._id, d._id)) throw serverError("After applying the update, the (immutable) field '_id' was found to have been altered");
        if (!eq(next._id, d._id)) throw serverError("Performing an update on the path '_id' would modify the immutable field '_id'");
        if (!eq(next, d)) {
          this._validate(next, d);
          this._checkUnique(next, d);
          const i = this.docs.indexOf(d);
          this.db._ensure(this);
          this.docs[i] = next;
          modified += 1;
        }
      }
      if (!targets.length && opts.upsert) {
        let seed = replace ? clone(update) : upsertSeed(filter);
        if (!replace) seed = applyUpdate(seed, update, { ...ctx, inserting: true });
        else { const f = upsertSeed(filter); if (f._id !== undefined && seed._id === undefined) seed = { _id: f._id, ...seed }; }
        const id = this._insert(seed);
        return { acknowledged: true, insertedId: id, matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: id };
      }
      return { acknowledged: true, insertedId: null, matchedCount: targets.length, modifiedCount: modified, upsertedCount: 0 };
    }
    updateOne(f, u, o = {}) { return this._update(f, u, o, false, false); }
    updateMany(f, u, o = {}) { return this._update(f, u, o, true, false); }
    replaceOne(f, r, o = {}) { return this._update(f, r, o, false, true); }
    update(f, u, o = {}) { return this._update(f, u, o, !!o.multi, false); }
    deleteOne(f = {}) { const d = this._filter(f)[0]; if (d) { this.db._ensure(this); this.docs.splice(this.docs.indexOf(d), 1); } return { acknowledged: true, deletedCount: d ? 1 : 0 }; }
    deleteMany(f) {
      if (f === undefined) throw shellError('MongoInvalidArgumentError', 'deleteMany requires a filter. Use deleteMany({}) to delete every document.');
      const ds = this._filter(f); this.db._ensure(this); this.docs = this.docs.filter((d) => !ds.includes(d)); return { acknowledged: true, deletedCount: ds.length };
    }
    remove(f = {}) { const r = this.deleteMany(f); return { acknowledged: true, deletedCount: r.deletedCount }; }
    _findAndModify(filter, opts, fn) {
      let ds = this._filter(filter);
      if (opts.sort) ds = sortDocs(ds, opts.sort);
      const before = ds[0] ? clone(ds[0]) : null;
      const res = fn(before);
      if (!before && !res) return null;
      const after = res?.after ?? null;
      const pick = opts.returnDocument === 'after' || opts.returnNewDocument || opts.new ? after : before;
      return pick ? project(clone(pick), opts.projection || null) : null;
    }
    findOneAndUpdate(filter, update, opts = {}) {
      return this._findAndModify(filter, opts, (before) => {
        if (!before && !opts.upsert) return null;
        const r = this._update(before ? { _id: before._id } : filter, update, { upsert: opts.upsert, arrayFilters: opts.arrayFilters }, false, false);
        const id = before ? before._id : r.upsertedId;
        return { after: this.docs.find((d) => eq(d._id, id)) };
      });
    }
    findOneAndReplace(filter, rep, opts = {}) {
      return this._findAndModify(filter, opts, (before) => {
        if (!before && !opts.upsert) return null;
        const r = this._update(before ? { _id: before._id } : filter, rep, { upsert: opts.upsert }, false, true);
        const id = before ? before._id : r.upsertedId;
        return { after: this.docs.find((d) => eq(d._id, id)) };
      });
    }
    findOneAndDelete(filter, opts = {}) {
      let ds = this._filter(filter);
      if (opts.sort) ds = sortDocs(ds, opts.sort);
      const d = ds[0];
      if (!d) return null;
      this.db._ensure(this);
      this.docs.splice(this.docs.indexOf(d), 1);
      return project(clone(d), opts.projection || null);
    }
    bulkWrite(ops, opts = {}) {
      const r = { acknowledged: true, insertedCount: 0, insertedIds: {}, matchedCount: 0, modifiedCount: 0, deletedCount: 0, upsertedCount: 0, upsertedIds: {} };
      const errors = [];
      ops.forEach((op, i) => {
        if (errors.length && opts.ordered !== false) return;
        try {
          const [kind] = Object.keys(op);
          const a = op[kind];
          if (kind === 'insertOne') { r.insertedIds[String(i)] = this._insert(a.document); r.insertedCount += 1; return; }
          if (kind === 'deleteOne' || kind === 'deleteMany') { r.deletedCount += (kind === 'deleteOne' ? this.deleteOne(a.filter) : this.deleteMany(a.filter)).deletedCount; return; }
          const res = kind === 'replaceOne' ? this.replaceOne(a.filter, a.replacement, a) : kind === 'updateMany' ? this.updateMany(a.filter, a.update, a) : this.updateOne(a.filter, a.update, a);
          r.matchedCount += res.matchedCount; r.modifiedCount += res.modifiedCount;
          if (res.upsertedCount) { r.upsertedCount += 1; r.upsertedIds[String(i)] = res.upsertedId; }
        } catch (e) { errors.push({ i, e }); }
      });
      if (errors.length) throw shellError('MongoBulkWriteError', errors[0].e.message, { result: r, writeErrors: errors.map((x) => ({ index: x.i, errmsg: x.e.message })) });
      return r;
    }
    aggregate(pipeline = [], opts = {}) {
      void opts;
      return new Cursor(() => this._withText(() => runPipeline(this.docs.map(clone), pipeline, this.db)));
    }
    createIndex(keys, opts = {}) {
      const name = opts.name || indexName(keys);
      const existing = this.indexes.find((i) => i.name === name);
      if (existing) {
        if (!eq(existing.key, keys)) throw serverError(`An existing index has the same name as the requested index. Requested index: { v: 2, key: ${inspect(keys)}, name: "${name}" }`);
        return name;
      }
      const ix = { v: 2, key: clone(keys), name };
      for (const k of ['unique', 'sparse', 'expireAfterSeconds', 'partialFilterExpression', 'hidden', 'collation']) if (opts[k] !== undefined) ix[k] = clone(opts[k]);
      if (ix.unique) {
        const ks = Object.keys(keys);
        const seen = [];
        for (const d of this.docs) {
          if (ix.partialFilterExpression && !matches(d, ix.partialFilterExpression)) continue;
          if (ix.sparse && ks.every((k) => rawGet(d, k) === undefined)) continue;
          const v = ks.map((k) => rawGet(d, k) ?? null);
          if (seen.some((s) => s.every((x, i) => eq(x, v[i])))) throw serverError(`Index build failed: E11000 duplicate key error collection: ${this.fullName} index: ${name} dup key: { ${ks.map((k, i) => `${k}: ${inspect(v[i]).replace(/^'(.*)'$/, '"$1"')}`).join(', ')} }`, { code: 11000 });
          seen.push(v);
        }
      }
      this.db._ensure(this);
      this.indexes.push(ix);
      return name;
    }
    createIndexes(list) { return list.map((k) => this.createIndex(k)); }
    getIndexes() { return clone(this.indexes); }
    dropIndex(ref) {
      const name = typeof ref === 'string' ? ref : indexName(ref);
      if (name === '_id_') throw serverError('cannot drop _id index');
      const i = this.indexes.findIndex((x) => x.name === name);
      if (i < 0) throw serverError(`index not found with name [${name}]`);
      const was = this.indexes.length;
      this.indexes.splice(i, 1);
      return { nIndexesWas: was, ok: 1 };
    }
    dropIndexes() { const was = this.indexes.length; this.indexes = this.indexes.slice(0, 1); return { nIndexesWas: was, msg: 'non-_id indexes dropped for collection', ok: 1 }; }
    hideIndex(name) { const ix = this.indexes.find((x) => x.name === name); if (!ix) throw serverError(`index not found with name [${name}]`); const old = !!ix.hidden; ix.hidden = true; return { hidden_old: old, hidden_new: true, ok: 1 }; }
    unhideIndex(name) { const ix = this.indexes.find((x) => x.name === name); if (!ix) throw serverError(`index not found with name [${name}]`); const old = !!ix.hidden; delete ix.hidden; return { hidden_old: old, hidden_new: false, ok: 1 }; }
    drop() { this.db.colls.delete(this.name); return true; }
    renameCollection(to) { this.db.colls.delete(this.name); this.name = to; this.fullName = `${this.db.name}.${to}`; this.db.colls.set(to, this); return { ok: 1 }; }
    stats() { return { ns: this.fullName, count: this.docs.length, size: this.docs.reduce((s, d) => s + bsonDocSize(d), 0), nindexes: this.indexes.length, ok: 1 }; }
    getName() { return this.name; }
    getFullName() { return this.fullName; }
    _replaceAll(docs) { this.db._ensure(this); this.docs = []; for (const d of docs) this._insert(d); }
    _mergeOne(d, spec) {
      const on = spec.on ? (Array.isArray(spec.on) ? spec.on : [spec.on]) : ['_id'];
      const f = {}; for (const k of on) f[k] = rawGet(d, k);
      const hit = this._filter(f)[0];
      if (hit) {
        const wm = spec.whenMatched || 'merge';
        if (wm === 'keepExisting') return;
        if (wm === 'fail') throw serverError('$merge failed: a matching document already exists');
        const next = wm === 'replace' ? clone(d) : { ...clone(hit), ...clone(d) };
        this.db._ensure(this);
        this.docs[this.docs.indexOf(hit)] = next;
      } else {
        const wn = spec.whenNotMatched || 'insert';
        if (wn === 'discard') return;
        if (wn === 'fail') throw serverError('$merge failed: no matching document');
        this._insert(d);
      }
    }
    _explain(filter, cursor, verbosity) {
      // A simplified query planner: it picks the index that bounds the scan best, then counts the
      // index keys and documents a real IXSCAN / FETCH would examine. Plans are teaching models.
      const f = filter || {};
      const isEq = (v) => !isOpObj(v) || Object.keys(v).every((k) => k === '$eq' || k === '$in');
      const isRange = (v) => isOpObj(v) && Object.keys(v).some((k) => ['$gt', '$gte', '$lt', '$lte'].includes(k));
      const sortKeys = cursor.opts.sort ? Object.keys(cursor.opts.sort) : [];
      const hintName = cursor.meta.hint ? (typeof cursor.meta.hint === 'string' ? cursor.meta.hint : indexName(cursor.meta.hint)) : null;
      const candidates = [];
      for (const ix of this.indexes) {
        if (ix.hidden || !Object.values(ix.key).every((v) => v === 1 || v === -1)) continue;
        if (ix.partialFilterExpression && !Object.keys(ix.partialFilterExpression).every((k) => k in f)) continue;
        const ks = Object.keys(ix.key);
        const bounds = {};
        let eqPrefix = 0;
        for (const k of ks) {
          if (!(k in f)) break;
          if (isEq(f[k])) { bounds[k] = f[k]; eqPrefix += 1; continue; }
          if (isRange(f[k])) bounds[k] = f[k];
          break;
        }
        let sortOk = false;
        if (sortKeys.length) {
          for (let pos = 0; pos <= eqPrefix && !sortOk; pos++) {
            const same = sortKeys.every((k, i) => ks[pos + i] === k && cursor.opts.sort[k] === ix.key[k]);
            const rev = sortKeys.every((k, i) => ks[pos + i] === k && cursor.opts.sort[k] === -ix.key[k]);
            sortOk = same || rev;
          }
        }
        const used = Object.keys(bounds).length;
        if (!used && !sortOk && hintName !== ix.name) continue;
        const keyConds = {};
        for (const k of ks) if (k in f) keyConds[k] = f[k];
        const inIndex = this.docs.filter((d) => (!ix.partialFilterExpression || matches(d, ix.partialFilterExpression)) && (!ix.sparse || ks.some((k) => rawGet(d, k) !== undefined)));
        const keysExamined = used ? inIndex.filter((d) => matches(d, bounds)).length : inIndex.length;
        const passKeys = inIndex.filter((d) => matches(d, keyConds)).length;
        candidates.push({ ix, ks, used, sortOk, keysExamined, passKeys, inIndex, hinted: hintName === ix.name });
      }
      candidates.sort((a, b) => (b.hinted - a.hinted) || (a.keysExamined - b.keysExamined) || (b.used - a.used) || (b.sortOk - a.sortOk));
      const best = candidates[0] || null;
      const returned = cursor._all().length;
      let stage; let keysExamined = 0; let docsExamined;
      if (best) {
        const proj = cursor.opts.proj;
        const covered = !!proj && Object.keys(f).every((k) => best.ks.includes(k)) && Object.keys(proj).every((k) => (k === '_id' ? (proj[k] === 0 || proj[k] === false || best.ks.includes('_id')) : best.ks.includes(k) && !!proj[k]))
          && !best.ks.some((k) => this.docs.some((d) => Array.isArray(rawGet(d, k))));
        keysExamined = best.keysExamined;
        docsExamined = covered ? 0 : best.passKeys;
        if (best.sortOk && cursor.opts.limit) {
          // the index already returns documents in sort order, so the scan stops once the limit is met
          const bounds = {};
          for (const k of best.ks) { if (!(k in f)) break; bounds[k] = f[k]; if (!isEq(f[k])) break; }
          const keyConds = {};
          for (const k of best.ks) if (k in f) keyConds[k] = f[k];
          const ordered = sortDocs(best.inIndex.filter((d) => matches(d, bounds)), cursor.opts.sort);
          let k = 0; let dx = 0; let found = 0;
          for (const d of ordered) {
            k += 1;
            if (matches(d, keyConds)) { dx += 1; if (matches(d, f)) found += 1; }
            if (found >= cursor.opts.limit + (cursor.opts.skip || 0)) break;
          }
          keysExamined = k;
          docsExamined = covered ? 0 : dx;
        }
        const multi = best.ks.some((k) => this.docs.some((d) => Array.isArray(rawGet(d, k))));
        const ixscan = { stage: 'IXSCAN', keyPattern: clone(best.ix.key), indexName: best.ix.name, isMultiKey: multi, direction: 'forward' };
        stage = covered ? { stage: 'PROJECTION_COVERED', inputStage: ixscan } : { stage: 'FETCH', inputStage: ixscan };
        if (sortKeys.length && !best.sortOk) stage = { stage: 'SORT', sortPattern: clone(cursor.opts.sort), inputStage: stage };
      } else {
        docsExamined = this.docs.length;
        stage = { stage: 'COLLSCAN', direction: 'forward' };
        if (sortKeys.length) stage = { stage: 'SORT', sortPattern: clone(cursor.opts.sort), inputStage: stage };
      }
      if (cursor.opts.limit) stage = { stage: 'LIMIT', limitAmount: cursor.opts.limit, inputStage: stage };
      const out = { explainVersion: '1', queryPlanner: { namespace: this.fullName, parsedQuery: clone(f), winningPlan: stage, rejectedPlans: [] } };
      if (verbosity === 'executionStats' || verbosity === 'allPlansExecution') {
        out.executionStats = { executionSuccess: true, nReturned: returned, executionTimeMillis: 0, totalKeysExamined: keysExamined, totalDocsExamined: docsExamined };
      }
      out.ok = 1;
      return out;
    }
  }

  const DB_METHODS = new Set(['createUser', 'getUsers', 'getUser', 'dropUser', 'createRole', 'getRoles', 'grantRolesToUser', 'revokeRolesFromUser', '_users', '_roles', 'getCollection', 'getCollectionNames', 'getCollectionInfos', 'createCollection', 'dropDatabase', 'getName', 'getSiblingDB', 'runCommand', 'adminCommand', 'version', 'stats', 'getMongo', 'listCollections', 'createView', 'toString', 'name', 'colls', 'txDocs', '_ensure', 'inspect']);
  const dbs = new Map();
  let session = null;
  function makeDb(name) {
    if (dbs.has(name)) return dbs.get(name).proxy;
    const raw = {
      name,
      colls: new Map(),
      _users: new Map(),
      _roles: new Map(),
      getCollection(n) {
        if (!raw.colls.has(n)) raw.colls.set(n, new Collection(proxy, n));
        return raw.colls.get(n);
      },
      createView(viewName, source, pipeline = []) {
        if (raw.colls.has(viewName) && (raw.colls.get(viewName).exists || raw.colls.get(viewName).created)) throw serverError(`Collection ${name}.${viewName} already exists.`, { code: 48 });
        const v = new Collection(proxy, viewName);
        v.created = true;
        v.view = { viewOn: source, pipeline: clone(pipeline) };
        Object.defineProperty(v, 'docs', { get: () => runPipeline(raw.getCollection(source).docs.map(clone), v.view.pipeline, proxy), set: () => {} });
        for (const m of ['insertOne', 'insertMany', 'updateOne', 'updateMany', 'replaceOne', 'deleteOne', 'deleteMany', 'createIndex', 'bulkWrite', 'findOneAndUpdate', 'findOneAndDelete']) {
          v[m] = () => { throw serverError(`Namespace ${name}.${viewName} is a view, not a collection`, { code: 166 }); };
        }
        raw.colls.set(viewName, v);
        return { ok: 1 };
      },
      createUser(u) {
        if (!u || !u.user) throw serverError('createUser requires a user name');
        if (raw._users.has(u.user)) throw serverError(`User "${u.user}@${name}" already exists`, { code: 51003 });
        const roles = (u.roles || []).map((r) => (typeof r === 'string' ? { role: r, db: name } : clone(r)));
        raw._users.set(u.user, { _id: `${name}.${u.user}`, user: u.user, db: name, roles, mechanisms: ['SCRAM-SHA-256'] });
        return { ok: 1 };
      },
      getUsers() { return { users: [...raw._users.values()].map(clone), ok: 1 }; },
      getUser(n) { return raw._users.has(n) ? clone(raw._users.get(n)) : null; },
      dropUser(n) { if (!raw._users.has(n)) throw serverError(`User "${n}@${name}" not found`, { code: 11 }); raw._users.delete(n); return { ok: 1 }; },
      grantRolesToUser(n, roles) {
        const u = raw._users.get(n);
        if (!u) throw serverError(`Could not find user "${n}" for db "${name}"`, { code: 11 });
        for (const r of roles) { const role = typeof r === 'string' ? { role: r, db: name } : clone(r); if (!u.roles.some((x) => x.role === role.role && x.db === role.db)) u.roles.push(role); }
        return { ok: 1 };
      },
      revokeRolesFromUser(n, roles) {
        const u = raw._users.get(n);
        if (!u) throw serverError(`Could not find user "${n}" for db "${name}"`, { code: 11 });
        const names = roles.map((r) => (typeof r === 'string' ? r : r.role));
        u.roles = u.roles.filter((x) => !names.includes(x.role));
        return { ok: 1 };
      },
      createRole(r) {
        if (raw._roles.has(r.role)) throw serverError(`Role "${r.role}@${name}" already exists`, { code: 51002 });
        raw._roles.set(r.role, { role: r.role, db: name, privileges: clone(r.privileges || []), roles: clone(r.roles || []) });
        return { ok: 1 };
      },
      getRoles() { return [...raw._roles.values()].map(clone); },
      _ensure(c) { c.exists = true; /* a collection is created by its first write */ },
      getCollectionNames() { return [...raw.colls.keys()].filter((n) => raw.colls.get(n).exists || raw.colls.get(n).created).sort(); },
      getCollectionInfos(f = {}) { return raw.getCollectionNames().filter((n) => !f.name || f.name === n).map((n) => { const c = raw.colls.get(n); return c.view ? { name: n, type: 'view', options: clone(c.view) } : { name: n, type: 'collection', options: clone(c.options) }; }); },
      createCollection(n, opts = {}) {
        if (raw.colls.has(n) && raw.colls.get(n).created) throw serverError(`Collection ${name}.${n} already exists.`, { code: 48 });
        const c = raw.getCollection(n);
        c.created = true;
        for (const k of ['validator', 'validationLevel', 'validationAction', 'capped', 'size', 'max', 'timeseries', 'expireAfterSeconds']) if (opts[k] !== undefined) c.options[k] = clone(opts[k]);
        return { ok: 1 };
      },
      dropDatabase() { raw.colls.clear(); return { ok: 1, dropped: name }; },
      getName() { return name; },
      getSiblingDB(n) { return makeDb(n); },
      runCommand(cmd) {
        const k = Object.keys(cmd)[0];
        if (k === 'ping') return { ok: 1 };
        if (k === 'collMod') {
          const c = raw.getCollection(cmd.collMod);
          for (const o of ['validator', 'validationLevel', 'validationAction']) if (cmd[o] !== undefined) c.options[o] = clone(cmd[o]);
          return { ok: 1 };
        }
        if (k === 'buildInfo') return { version: '8.0.0', ok: 1 };
        if (k === 'hello' || k === 'isMaster') return { isWritablePrimary: true, maxBsonObjectSize: 16777216, ok: 1 };
        if (k === 'count') return { n: raw.getCollection(cmd.count).countDocuments(cmd.query || {}), ok: 1 };
        throw serverError(`The Practice Lab does not support the '${k}' command. Run it on your own MongoDB server.`);
      },
      adminCommand(cmd) { return raw.runCommand(cmd); },
      version() { return '8.0.0'; },
      stats() { return { db: name, collections: raw.getCollectionNames().length, objects: [...raw.colls.values()].reduce((s, c) => s + c.docs.length, 0), ok: 1 }; },
      getMongo() { return mongo; },
      toString() { return name; },
      inspect() { return name; }
    };
    const proxy = new Proxy(raw, {
      get(t, p) {
        if (typeof p === 'symbol') return t[p];
        if (DB_METHODS.has(p)) return t[p];
        if (p === 'then' || p === 'toJSON' || p === 'constructor') return undefined;
        return t.getCollection(p);
      }
    });
    dbs.set(name, { raw, proxy });
    return proxy;
  }
  const mongo = {
    startSession() {
      return {
        inTx: false,
        snap: null,
        startTransaction() {
          if (this.inTx) throw serverError('Transaction already in progress on this session.');
          this.inTx = true;
          this.snap = new Map([...dbs.entries()].map(([n, d]) => [n, new Map([...d.raw.colls.entries()].map(([cn, c]) => [cn, { docs: clone(c.docs), indexes: clone(c.indexes) }]))]));
          session = this;
        },
        commitTransaction() { if (!this.inTx) throw serverError('No transaction started'); this.inTx = false; this.snap = null; session = null; return { ok: 1 }; },
        abortTransaction() {
          if (!this.inTx) throw serverError('No transaction started');
          for (const [n, colls] of this.snap) {
            const d = dbs.get(n).raw;
            for (const cn of [...d.colls.keys()]) if (!colls.has(cn)) d.colls.delete(cn);
            for (const [cn, st] of colls) { const c = d.getCollection(cn); c.docs = st.docs; c.indexes = st.indexes; }
          }
          this.inTx = false; this.snap = null; session = null;
          return { ok: 1 };
        },
        withTransaction(fn) {
          this.startTransaction();
          try { fn(this); this.commitTransaction(); return { ok: 1 }; } catch (e) { if (this.inTx) this.abortTransaction(); throw e; }
        },
        getDatabase(n) { return makeDb(n); },
        endSession() { if (this.inTx) this.abortTransaction(); },
        hasEnded: false
      };
    },
    getDB(n) { return makeDb(n); }
  };

  /* ---------------------------------------------------------------- */
  /* Sample data: the bookstore database used throughout the course    */
  /* ---------------------------------------------------------------- */
  function seed() {
    const d = makeDb('bookstore');
    const D = (s) => new Date(s);
    d.books.insertMany([
      { _id: 1, title: 'River Maps', category: 'Travel', price: 25, stock: 8, tags: ['maps', 'outdoors'], rating: 4.5, authorId: 1 },
      { _id: 2, title: 'City Walks', category: 'Travel', price: 15, stock: 0, tags: ['city'], rating: 4, authorId: 1 },
      { _id: 3, title: 'Python Basics', category: 'Tech', price: 40, stock: 12, tags: ['code'], rating: 4.8, authorId: 2 },
      { _id: 4, title: 'Data Patterns', category: 'Tech', price: 35, stock: 5, tags: ['code', 'data'], rating: 4.2, authorId: 3 },
      { _id: 5, title: 'Garden Notes', category: 'Home', price: 20, stock: 3, tags: ['plants'], rating: 3.9, authorId: 4 },
      { _id: 6, title: 'SQL Made Simple', category: 'Tech', price: 30, stock: 7, tags: ['code', 'data'], rating: 4.6, authorId: 2 },
      { _id: 7, title: 'Kitchen Basics', category: 'Home', price: 18, stock: 10, tags: [], authorId: 4 }
    ]);
    d.authors.insertMany([
      { _id: 1, name: 'Meera Rao', country: 'India' },
      { _id: 2, name: 'Arjun Mehta', country: 'India' },
      { _id: 3, name: 'Lena Fischer', country: 'Germany' },
      { _id: 4, name: 'Kavya Nair', country: 'India' }
    ]);
    d.customers.insertMany([
      { _id: 'c1', name: 'Asha', city: 'Hyderabad', email: 'asha@example.com', joined: D('2025-11-04T00:00:00Z') },
      { _id: 'c2', name: 'Dev', city: 'Bengaluru', email: 'dev@example.com', joined: D('2026-01-15T00:00:00Z') },
      { _id: 'c3', name: 'Priya', city: 'Chennai', email: 'priya@example.com', joined: D('2026-02-20T00:00:00Z') },
      { _id: 'c4', name: 'Ravi', city: 'Hyderabad', email: 'ravi@example.com', joined: D('2026-03-01T00:00:00Z') }
    ]);
    d.orders.insertMany([
      { _id: 101, customerId: 'c1', customer: 'Asha', items: [{ bookId: 1, qty: 2, price: 25 }], total: 50, status: 'paid', orderDate: D('2026-03-02T10:15:00Z') },
      { _id: 102, customerId: 'c2', customer: 'Dev', items: [{ bookId: 3, qty: 1, price: 40 }], total: 40, status: 'paid', orderDate: D('2026-03-02T16:40:00Z') },
      { _id: 103, customerId: 'c1', customer: 'Asha', items: [{ bookId: 4, qty: 3, price: 35 }], total: 105, status: 'pending', orderDate: D('2026-03-05T09:05:00Z') },
      { _id: 104, customerId: 'c3', customer: 'Priya', items: [{ bookId: 3, qty: 1, price: 40 }, { bookId: 6, qty: 2, price: 30 }], total: 100, status: 'paid', orderDate: D('2026-03-09T13:30:00Z') },
      { _id: 105, customerId: 'c4', customer: 'Ravi', items: [{ bookId: 5, qty: 1, price: 20 }], total: 20, status: 'cancelled', orderDate: D('2026-03-12T11:00:00Z') },
      { _id: 106, customerId: 'c2', customer: 'Dev', items: [{ bookId: 2, qty: 2, price: 15 }, { bookId: 7, qty: 1, price: 18 }], total: 48, status: 'paid', orderDate: D('2026-04-01T18:20:00Z') }
    ]);
    oidCounter = 0;
    return d;
  }

  /* ---------------------------------------------------------------- */
  /* Script runner: mongosh-style statement printing                   */
  /* ---------------------------------------------------------------- */
  // Splits a script into top-level statements (comments removed), the way a REPL reads them.
  function splitStatements(src) {
    const stmts = [];
    let cur = '';
    let depth = 0;
    let i = 0;
    let lastSig = '';
    const n = src.length;
    const regexAllowed = () => !lastSig || /[(,=:[!&|?{};+\-*%<>~^]$/.test(lastSig) || /\b(return|typeof|case|in|of)$/.test(cur.trimEnd());
    while (i < n) {
      const ch = src[i];
      const two2 = src.slice(i, i + 2);
      if (two2 === '//') { while (i < n && src[i] !== '\n') i++; continue; }
      if (two2 === '/*') { const end = src.indexOf('*/', i + 2); i = end < 0 ? n : end + 2; cur += ' '; continue; }
      if (ch === '"' || ch === "'" || ch === '`') {
        let j = i + 1;
        while (j < n && src[j] !== ch) { if (src[j] === '\\') j++; j++; }
        cur += src.slice(i, j + 1); lastSig = ch; i = j + 1; continue;
      }
      if (ch === '/' && regexAllowed()) {
        let j = i + 1; let inClass = false;
        while (j < n && src[j] !== '\n') {
          if (src[j] === '\\') { j += 2; continue; }
          if (src[j] === '[') inClass = true; else if (src[j] === ']') inClass = false; else if (src[j] === '/' && !inClass) break;
          j++;
        }
        if (src[j] === '/') { j++; while (j < n && /[a-z]/i.test(src[j])) j++; cur += src.slice(i, j); lastSig = '/'; i = j; continue; }
      }
      if ('([{'.includes(ch)) depth++;
      if (')]}'.includes(ch)) depth--;
      if (depth === 0 && ch === ';') { stmts.push(cur); cur = ''; lastSig = ''; i++; continue; }
      if (depth === 0 && ch === '\n') {
        // continue the statement when the next line carries on the expression
        let j = i + 1;
        let nextLine = '';
        while (j < n) {
          const lineEnd = src.indexOf('\n', j);
          const line = src.slice(j, lineEnd < 0 ? n : lineEnd).trim();
          if (line && !line.startsWith('//')) { nextLine = line; break; }
          if (lineEnd < 0) break;
          j = lineEnd + 1;
        }
        const trimmed = cur.trimEnd();
        const cont = /^(\.|\)|\]|\}|\?|:|\+|-|\*|\/(?![/*])|&&|\|\||,|else\b|catch\b|finally\b|while\b(?=.*\)\s*;?\s*$))/.test(nextLine) || /([,(\[{=+\-*/&|?:.!<>]|=>)$/.test(trimmed);
        if (!cont && trimmed) { stmts.push(cur); cur = ''; lastSig = ''; i++; continue; }
      }
      cur += ch;
      if (!/\s/.test(ch)) lastSig = ch;
      i++;
    }
    if (cur.trim()) stmts.push(cur);
    return stmts.map((s) => s.trim()).filter(Boolean);
  }
  function translate(src) {
    const lines = String(src).replace(/\r\n/g, '\n').split('\n').map((l) => {
      const m = l.match(/^(\s*)use\s+([A-Za-z_][\w-]*)\s*;?\s*$/);
      if (m) return `${m[1]}db = __use(${JSON.stringify(m[2])});`;
      const s = l.match(/^(\s*)show\s+(dbs|databases|collections|tables)\s*;?\s*$/);
      if (s) return `${s[1]}__showCmd(${JSON.stringify(s[2])});`;
      return l;
    });
    // every loop body calls __g(), which stops code that runs for more than 3 seconds (a loop that never ends)
    const guard = (st) => st.replace(/\b(for|while)\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*\{/g, (m) => `${m} __g();`).replace(/\bdo\s*\{/g, (m) => `${m} __g();`);
    const stmts = splitStatements(lines.join('\n')).map(guard);
    return stmts.map((st) => {
      if (/^(function|class|async\s+function)\b/.test(st)) return st;
      const decl = st.match(/^(const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([\s\S]+)$/);
      if (decl) return `var ${decl[2]}; try { ${decl[2]} = (${decl[3]}); } catch (__e) { __err(__e); }`;
      if (/^(const|let|var)\b/.test(st)) return `${st.replace(/^(const|let)\b/, 'var')};`;
      if (/^(if|for|while|do|switch|try|throw|return|\{)\b/.test(st) || st.startsWith('{')) return `try { ${st} } catch (__e) { __err(__e); }`;
      if (/^[A-Za-z_$][\w$.[\]'"]*\s*(=|\+=|-=|\*=|\/=)(?!=)/.test(st)) return `try { ${st}; } catch (__e) { __err(__e); }`;
      return `try { __p((${st})); } catch (__e) { __err(__e); }`;
    }).join('\n');
  }

  let current = seed();
  const api = {
    print: (...a) => OUT(fmtArgs(a)),
    printjson: (v) => OUT(inspect(v)),
    ObjectId: (h) => new ObjectIdT(h),
    ISODate: (s) => { const d = s === undefined ? new Date() : new Date(s); if (Number.isNaN(d.getTime())) throw shellError('Error', `invalid ISO date: ${s}`); return d; },
    NumberDecimal: (v) => new Decimal128T(v),
    Decimal128: (v) => new Decimal128T(v),
    NumberLong: (v) => new LongT(v),
    Long: (v) => new LongT(v),
    NumberInt: (v) => Math.trunc(Number(v)),
    Int32: (v) => Math.trunc(Number(v)),
    Double: (v) => Number(v),
    sleep: () => undefined,
    // real mongosh asks for the password without echoing it; the lab has no keyboard prompt
    passwordPrompt: () => 'entered-at-the-prompt',
    __use: (n) => { current = makeDb(n); OUT(`switched to db ${n}`); return current; },
    __showCmd: (what) => {
      if (what === 'collections' || what === 'tables') current.getCollectionNames().forEach((c) => OUT(c));
      else [...dbs.keys()].sort().forEach((n) => OUT(n));
    },
    // like mongosh, an empty cursor prints nothing (toArray() on it prints [])
    __g: (() => { let n = 0; let t0 = 0; return () => { if (!t0) t0 = Date.now(); n += 1; if (n % 1000 === 0 && Date.now() - t0 > 3000) throw shellError('Error', 'Stopped: the code ran for more than 3 seconds. Check for a loop that never ends.'); }; })(),
    __p: (v) => { if (v === undefined) return; if (v instanceof Cursor) { const docs = v.toArray(); if (docs.length) OUT(inspect(docs)); else if (io.empty) io.empty(); return; } OUT(show(v)); },
    __err: (e) => ERR(e && e.name ? `${e.name}: ${e.message}` : String(e))
  };
  api.Object = Object;
  const jsObject = Object;
  const ObjectWithSize = new Proxy(jsObject, { get(t, p) { if (p === 'bsonsize') return (d) => bsonDocSize(d); return t[p]; } });

  return {
    run(code) {
      const body = translate(code);
      const names = ['db', 'print', 'printjson', 'ObjectId', 'ISODate', 'NumberDecimal', 'Decimal128', 'NumberLong', 'Long', 'NumberInt', 'Int32', 'Double', 'sleep', 'passwordPrompt', '__use', '__showCmd', '__p', '__err', '__g', 'Object', 'console'];
      const consoleObj = { log: api.print, info: api.print, warn: api.print, error: (...a) => ERR(fmtArgs(a)) };
      const values = [current, api.print, api.printjson, api.ObjectId, api.ISODate, api.NumberDecimal, api.Decimal128, api.NumberLong, api.Long, api.NumberInt, api.Int32, api.Double, api.sleep, api.passwordPrompt, api.__use, api.__showCmd, api.__p, api.__err, api.__g, ObjectWithSize, consoleObj];
      let fn;
      try { fn = new Function(...names, body); } catch (e) { ERR(`SyntaxError: ${e.message}`); return; }
      fn(...values);
    },
    translate,
    reset() { dbs.clear(); current = seed(); },
    inspect
  };
}
