import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { mainFileName, tidyErrors, runJava, javaRunnerStatus } from '../server/lib/javaRunner.js';
import { JAVA_ENRICHMENT } from '../server/data/courses/java/build.js';
import { CODING } from '../server/data/courses/java/coding.js';
import { gradeExercise } from '../server/lib/practice.js';

// The Java runner compiles and runs learners' programs on the server. The run tests need a JDK on the
// machine running the tests; they are skipped when Java is not installed.
const status = await javaRunnerStatus();
const withJava = status.available ? it : it.skip;

describe('Java runner helpers', () => {
  it('names the file after the public class', () => {
    expect(mainFileName('public class Bank { }')).toBe('Bank.java');
    expect(mainFileName('import x;\npublic final class Shop {}')).toBe('Shop.java');
    expect(mainFileName('class Helper {} class App {}')).toBe('Helper.java');
    expect(mainFileName('// nothing')).toBe('Main.java');
  });

  it('removes launcher noise from error messages', () => {
    const raw = 'Picked up JAVA_TOOL_OPTIONS: -Xmx1g\n/tmp/jv-run-AbC12/Main.java:3: error: \';\' expected\nerror: compilation failed';
    expect(tidyErrors(raw)).toBe('Main.java:3: error: \';\' expected');
  });
});

describe('running Java code', () => {
  withJava('runs a program with keyboard input', async () => {
    const r = await runJava('import java.util.Scanner;\npublic class Hi { public static void main(String[] a) { Scanner s = new Scanner(System.in); System.out.println("Hi " + s.nextLine() + " " + (s.nextInt() * 2)); } }', 'Asha\n21\n');
    expect(r.stdout.trim()).toBe('Hi Asha 42');
    expect(r.exitCode).toBe(0);
  });

  withJava('reports compile errors with the line number', async () => {
    const r = await runJava('public class Bad {\n  public static void main(String[] a) {\n    int x = 5\n  }\n}');
    expect(r.compileError).toBe(true);
    expect(r.stderr).toMatch(/Bad\.java:3: error: ';' expected/);
  });

  withJava('reports run-time exceptions after the output so far', async () => {
    const r = await runJava('public class Boom { public static void main(String[] a) { System.out.println("before"); int[] z = new int[1]; z[3] = 1; } }');
    expect(r.stdout.trim()).toBe('before');
    expect(r.stderr).toMatch(/ArrayIndexOutOfBoundsException/);
    expect(r.exitCode).not.toBe(0);
  });

  it('refuses programs without a main method or that are too long', async () => {
    await expect(runJava('public class X {}')).rejects.toMatchObject({ status: 400 });
    await expect(runJava('')).rejects.toMatchObject({ status: 400 });
    await expect(runJava(`public class L { public static void main(String[] a) {} } //${'x'.repeat(21000)}`)).rejects.toMatchObject({ status: 400 });
  });

  withJava('grades a Java coding exercise from the real program output', async () => {
    const greet = JAVA_ENRICHMENT['jv-mod-3'].exercises.find(e => e.title === 'Greet from input');
    expect(greet.check.type).toBe('output');
    expect(greet.language).toBe('java');
    const solution = CODING[3].find(c => c.title === 'Greet from input');
    const good = await runJava(solution.solutionCode, greet.stdin);
    expect(gradeExercise(greet, { output: good.stdout }).correct).toBe(true);
    const starter = await runJava(greet.starterCode, greet.stdin);
    expect(gradeExercise(greet, { output: starter.stdout }).correct).toBe(false);
  });
});

describe('POST /api/run/java', () => {
  const tmp = path.join(os.tmpdir(), `arb-run-db-${process.pid}-${Date.now()}.json`);
  let app; let token;
  beforeAll(async () => {
    fs.copyFileSync(path.join(__dirname, '..', 'server', 'data', 'db.json'), tmp);
    Object.assign(process.env, { ARB_DB_FILE: tmp, NODE_ENV: 'test', ARB_OUTBOX_DIR: path.join(os.tmpdir(), `arb-run-outbox-${process.pid}`) });
    app = (await import('../server/app.js')).default;
    const reg = await request(app).post('/api/learners/register').send({ name: 'Java Runner', regNo: 'JVRUN01', phone: '9876500099', email: `runner${Date.now()}@example.test`, password: 'Runner#123' });
    token = reg.body.token;
  });
  afterAll(() => { try { fs.unlinkSync(tmp); } catch { /* ignore */ } });

  it('needs a signed-in learner', async () => {
    const res = await request(app).post('/api/run/java').send({ code: 'public class A { public static void main(String[] a) {} }' });
    expect(res.status).toBe(401);
  });

  it('reports whether the runner is available', async () => {
    const res = await request(app).get('/api/run/java/status');
    expect(res.status).toBe(200);
    expect(typeof res.body.available).toBe('boolean');
  });

  withJava('runs code for a signed-in learner', async () => {
    const res = await request(app).post('/api/run/java').set('X-Learner-Token', token)
      .send({ code: 'public class Main { public static void main(String[] a) { System.out.println(6 * 7); } }' });
    expect(res.status).toBe(200);
    expect(res.body.stdout.trim()).toBe('42');
  });
});
