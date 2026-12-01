// Runs learners' Java programs on the server for the Practice Lab ("Try it") and Java practice exercises.
//
// Safety: the code is untrusted, so on Linux every run happens inside a bubblewrap sandbox with no
// network, its own process tree, a throw-away /tmp, read-only system folders and NOTHING from the website
// folder (no .env, no data). When systemd is available the run also gets a cgroup with memory and process
// limits. Every run has a wall-clock timeout, a memory cap and an output cap, and only a few runs happen at
// once. If the sandbox is missing on Linux, the runner switches itself off instead of running unsafely.
// On Windows/macOS developer machines (never production) it runs the JDK directly.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MAX_CODE = 20_000;            // characters
const MAX_STDIN = 10_000;
const MAX_OUTPUT = 64 * 1024;       // bytes of stdout + stderr kept
const TIMEOUT_MS = Number(process.env.JAVA_RUN_TIMEOUT_MS) || 12_000;
const MAX_PARALLEL = Number(process.env.JAVA_RUN_PARALLEL) || 2;
const MAX_WAITING = 12;
const JVM_FLAGS = ['-Xmx192m', '-Xss2m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', '-XX:MaxMetaspaceSize=160m',
  '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8'];
const SANDBOX_FLAGS = ['-Djava.io.tmpdir=/tmp', '-Duser.home=/tmp'];

const has = (cmd) => spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' }).status === 0;
const realJava = () => {
  if (process.env.JAVA_BIN) return process.env.JAVA_BIN;
  if (process.platform === 'win32') return 'java';
  const w = spawnSync('which', ['java'], { encoding: 'utf8' }).stdout.trim();
  try { return w ? fs.realpathSync(w) : 'java'; } catch { return w || 'java'; }
};

let state = null; // { available, mode, reason, version, java }

function detect() {
  const java = realJava();
  const v = spawnSync(java, ['-version'], { encoding: 'utf8' });
  if (v.error || v.status !== 0) return { available: false, reason: 'Java (JDK 17+) is not installed on the server', java };
  const version = ((v.stderr || v.stdout).match(/version "([^"]+)"/) || [])[1] || 'unknown';
  if (Number(version.split('.')[0]) < 17) return { available: false, reason: `Java ${version} is too old (need 17+)`, java, version };
  const insecureOk = process.env.JAVA_RUNNER_SANDBOX === 'off';
  if (process.platform === 'linux') {
    if (has('bwrap')) return { available: true, mode: 'sandbox', java, version, cgroup: has('systemd-run') && fs.existsSync('/run/systemd/system') };
    if (insecureOk) return { available: true, mode: 'direct', java, version };
    return { available: false, reason: 'the bubblewrap sandbox (apt install bubblewrap) is not installed', java, version };
  }
  if (process.env.NODE_ENV === 'production' && !insecureOk) return { available: false, reason: 'running Java without a sandbox is only allowed on developer machines', java, version };
  return { available: true, mode: 'direct', java, version };
}

/** The command that runs `Main.java` inside `dir`. */
function command(st, dir, file) {
  if (st.mode !== 'sandbox') return { cmd: st.java, args: [...JVM_FLAGS, file], cwd: dir };
  const javaArgs = [...JVM_FLAGS, ...SANDBOX_FLAGS, file];
  const javaHome = path.dirname(path.dirname(st.java));
  const ro = ['/usr', '/lib', '/lib64', '/lib32', '/bin', '/sbin', '/etc/alternatives', '/etc/localtime', '/etc/ld.so.cache', '/etc/ssl', '/etc/ca-certificates'];
  try { for (const n of fs.readdirSync('/etc')) if (n.startsWith('java')) ro.push(`/etc/${n}`); } catch { /* ignore */ }
  if (!javaHome.startsWith('/usr/')) ro.push(javaHome);
  const bwrap = ['bwrap', '--unshare-all', '--die-with-parent', '--new-session', '--cap-drop', 'ALL',
    ...ro.flatMap(p => ['--ro-bind-try', p, p]),
    '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp', '--bind', dir, '/work', '--chdir', '/work',
    '--clearenv', '--setenv', 'PATH', '/usr/bin:/bin', '--setenv', 'HOME', '/tmp', '--setenv', 'LANG', 'C.UTF-8',
    '--', st.java, ...javaArgs];
  const limited = st.cgroup
    ? ['systemd-run', '--scope', '--quiet', '--collect', '-p', 'TasksMax=96', '-p', 'MemoryMax=420M', '-p', 'CPUQuota=100%', '--', ...bwrap]
    : bwrap;
  return { cmd: limited[0], args: limited.slice(1), cwd: dir };
}

/** Picks a file name that matches the public class (so compiler messages show the learner's name). */
export function mainFileName(code) {
  const pub = String(code).match(/public\s+(?:final\s+|abstract\s+)*(?:class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/);
  if (pub) return `${pub[1]}.java`;
  const any = String(code).match(/\bclass\s+([A-Za-z_$][\w$]*)/);
  return `${any ? any[1] : 'Main'}.java`;
}

/** Makes compiler and JVM messages short and friendly (hides temp folders and launcher noise). */
export function tidyErrors(text) {
  return String(text || '')
    .replace(/^error: compilation failed\s*$/m, '')
    .replace(/^(Picked up (JAVA_TOOL_OPTIONS|_JAVA_OPTIONS).*|WARNING: java\.io\.tmpdir.*)$/gm, '')
    .replace(/^\s*at (java\.base|jdk\.internal|jdk\.compiler)\/.*$/gm, '')
    .replace(/^\s*at java\.base\/.*$/gm, '')
    .replace(/[^\s]*[\\/](work|jv-run-[\w]+)[\\/]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// developer machines: the JDK runs with the server's environment minus anything secret or JVM-altering
const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(PATH|PATHEXT|SYSTEMROOT|SYSTEMDRIVE|WINDIR|TEMP|TMP|HOME|USERPROFILE|LANG|JAVA_HOME|COMSPEC)$/i.test(k)));

let running = 0;
const queue = [];
const acquire = () => new Promise((resolve, reject) => {
  if (running < MAX_PARALLEL) { running++; resolve(); return; }
  if (queue.length >= MAX_WAITING) { reject(Object.assign(new Error('The Java runner is busy. Please try again in a few seconds.'), { status: 429 })); return; }
  queue.push(resolve);
});
const release = () => { const next = queue.shift(); if (next) next(); else running--; };

function execute(st, code, stdin) {
  return new Promise((resolve) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jv-run-'));
    const file = mainFileName(code);
    fs.writeFileSync(path.join(dir, file), code, 'utf8');
    if (process.platform !== 'win32') { try { fs.chmodSync(dir, 0o755); } catch { /* ignore */ } }
    const { cmd, args, cwd } = command(st, dir, file);
    const t0 = Date.now();
    let out = Buffer.alloc(0), err = Buffer.alloc(0), truncated = false, timedOut = false, done = false;
    const child = spawn(cmd, args, { cwd, detached: process.platform !== 'win32', windowsHide: true, env: st.mode === 'sandbox' ? { PATH: process.env.PATH } : cleanEnv() });
    const kill = () => {
      try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']); else process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone */ } }
    };
    const keep = (buf, chunk) => {
      if (out.length + err.length >= MAX_OUTPUT) { truncated = true; kill(); return buf; }
      return Buffer.concat([buf, chunk.subarray(0, MAX_OUTPUT - out.length - err.length)]);
    };
    child.stdout.on('data', (c) => { out = keep(out, c); });
    child.stderr.on('data', (c) => { err = keep(err, c); });
    const timer = setTimeout(() => { timedOut = true; kill(); }, TIMEOUT_MS);
    const finish = (exitCode) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
      const stderr = tidyErrors(err.toString('utf8').replace(/\r\n/g, '\n'));
      resolve({
        stdout: out.toString('utf8').replace(/\r\n/g, '\n'),
        stderr,
        exitCode,
        timedOut,
        truncated,
        compileError: /error:/.test(stderr) && /\.java:\d+:/.test(stderr) && !out.length,
        ms: Date.now() - t0
      });
    };
    child.on('error', (e) => { err = Buffer.from(String(e.message)); finish(-1); });
    child.on('close', (c) => finish(c));
    child.stdin.on('error', () => {});
    child.stdin.end(String(stdin || ''));
  });
}

/** Status of the runner; runs a self-test once. */
export async function javaRunnerStatus({ refresh = false } = {}) {
  if (state && !refresh) return state;
  const st = detect();
  if (st.available) {
    const r = await execute(st, 'public class Hello { public static void main(String[] a) { System.out.println("ok " + (2 + 3)); } }', '');
    if (r.stdout.trim() !== 'ok 5') {
      st.available = false;
      st.reason = `self-test failed: ${(r.stderr || r.stdout || `exit ${r.exitCode}`).slice(0, 300)}`;
    }
  }
  state = st;
  return state;
}

/** Runs one Java program. Returns { stdout, stderr, exitCode, timedOut, truncated, compileError, ms }. */
export async function runJava(code, stdin = '') {
  const src = String(code || '');
  if (!src.trim()) throw Object.assign(new Error('Write some Java code first.'), { status: 400 });
  if (src.length > MAX_CODE) throw Object.assign(new Error(`Your program is too long (limit ${MAX_CODE.toLocaleString()} characters).`), { status: 400 });
  if (String(stdin || '').length > MAX_STDIN) throw Object.assign(new Error('The program input is too long.'), { status: 400 });
  if (!/\bstatic\s+void\s+main\s*\(/.test(src) && !/\bvoid\s+main\s*\(\s*\)/.test(src)) {
    throw Object.assign(new Error('Your program needs a main method: public static void main(String[] args) { ... }'), { status: 400 });
  }
  const st = await javaRunnerStatus();
  if (!st.available) throw Object.assign(new Error(`Java practice is not available right now (${st.reason}).`), { status: 503 });
  await acquire();
  try {
    return await execute(st, src, stdin);
  } finally {
    release();
  }
}

export const JAVA_LIMITS = { MAX_CODE, MAX_STDIN, MAX_OUTPUT, TIMEOUT_MS };
