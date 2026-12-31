import './threadpool.js'; // must stay the first import
import 'dotenv/config';
import app from './app.js';
import { initDb, flushDb, storageMode } from './db.js';
import { smtpConfigured, warmUpMailer } from './lib/mailer.js';
import { applyAdminSettings } from './lib/adminSetup.js';
import { getDb, saveDb } from './db.js';
import { runJobs } from './lib/referrals.js';
import { sweep as campusSweep } from './lib/campus.js';
import { applyTextFixes } from './lib/textFixes.js';
import { ensureCyberCourse } from './lib/cyberCourse.js';
import { ensureJavaCourse } from './lib/javaCourse.js';
import { ensurePostgresCourse } from './lib/postgresCourse.js';
import { ensureMongodbCourse } from './lib/mongodbCourse.js';
import { ensureGoogleAdsCourse } from './lib/googleAdsCourse.js';
import { ensureMetaAdsCourse } from './lib/metaAdsCourse.js';
import { ensureChatgptCourse } from './lib/chatgptCourse.js';
import { ensureExcelCourse } from './lib/excelCourse.js';
import { ensureResumeCourse } from './lib/resumeCourse.js';
import { javaRunnerStatus } from './lib/javaRunner.js';
import { ping as pingSupabase } from './lib/supabaseStore.js';

const PORT = process.env.PORT || 5000;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Answer straight away; until the database has loaded, API calls get a clear 503 "starting up"
// (see dbReady in app.js) instead of the site being down. If Supabase cannot be reached - a
// network problem or a wrong URL / key - keep retrying instead of crashing and restarting.
async function connectDb() {
  for (let attempt = 1; ; attempt++) {
    try {
      return await initDb();
    } catch (err) {
      const wait = Math.min(60, attempt * 5);
      console.error(`[db] Supabase error (attempt ${attempt}): ${err.message} - retrying in ${wait}s. Check SUPABASE_URL and SUPABASE_SERVICE_KEY in .env (bash scripts/db-status.sh).`);
      await sleep(wait * 1000);
    }
  }
}

app.listen(PORT, async () => {
  const mode = await connectDb();
  for (const change of applyAdminSettings()) console.log(`[admin] ${change}`);
  try { const db = getDb(); if (applyTextFixes(db)) { saveDb(db); console.log('[text] course names and descriptions updated'); } } catch (err) { console.error('[text]', err.message); }
  try { const db = getDb(); const done = ensureCyberCourse(db); if (done) { saveDb(db); console.log(`[courses] Cyber Security course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureJavaCourse(db); if (done) { saveDb(db); console.log(`[courses] Java Programming course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensurePostgresCourse(db); if (done) { saveDb(db); console.log(`[courses] PostgreSQL course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureMongodbCourse(db); if (done) { saveDb(db); console.log(`[courses] MongoDB course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureGoogleAdsCourse(db); if (done) { saveDb(db); console.log(`[courses] Google Ads course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureMetaAdsCourse(db); if (done) { saveDb(db); console.log(`[courses] Meta Ads course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureChatgptCourse(db); if (done) { saveDb(db); console.log(`[courses] ChatGPT & AI Tools course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureExcelCourse(db); if (done) { saveDb(db); console.log(`[courses] Microsoft Excel course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  try { const db = getDb(); const done = ensureResumeCourse(db); if (done) { saveDb(db); console.log(`[courses] Mastering AI Resume course ${done}`); } } catch (err) { console.error('[courses]', err.message); }
  javaRunnerStatus().then(st => console.log(st.available ? `[java] practice runner ready (Java ${st.version}, ${st.mode === 'sandbox' ? 'sandboxed' : 'direct'})` : `[java] practice runner off: ${st.reason}`)).catch(err => console.error('[java]', err.message));
  console.log(`=================================================`);
  console.log(` CodeLekho Secure Backend API Running     `);
  console.log(` Port: http://localhost:${PORT}                   `);
  console.log(` Health: http://localhost:${PORT}/api/health     `);
  console.log(` Database: ${mode === 'supabase' ? 'Supabase' : 'local file (server/data/db.json)'}`);
  console.log(` Email: ${smtpConfigured() ? `SMTP (${process.env.SMTP_USER})` : 'not configured - saved to server/data/outbox'}`);
  console.log(`=================================================`);
  warmUpMailer().then(ok => ok && console.log('[mail] Connected to SMTP server'));
  // Refer & Earn: move commissions past their 7-day hold to the available balance and flag payouts
  // past their deadline. Idempotent, so running it often (or after a restart) is safe.
  const referralJob = () => {
    try {
      const db = getDb();
      const { released, overdue } = runJobs(db);
      // Campus Rewards: give back voucher uses held by payments that never finished
      const campus = campusSweep(db);
      if (released || overdue || campus) { saveDb(db); if (released || overdue) console.log(`[referrals] released ${released}, overdue ${overdue}`); }
    } catch (err) { console.error('[referrals] job failed:', err.message); }
  };
  referralJob();
  setInterval(referralJob, 15 * 60 * 1000).unref();
  // Free Supabase projects pause after 7 days without database requests. This server keeps the data in
  // memory and only writes on changes, so a quiet week used to pause it (and the site then stayed on
  // "starting up"). A small read every 6 hours keeps the project active.
  if (mode === 'supabase') {
    const keepAlive = () => pingSupabase().catch(err => console.error('[db] keep-alive failed:', err.message));
    keepAlive();
    setInterval(keepAlive, 6 * 60 * 60 * 1000).unref();
  }
});

// Make sure the last changes reach Supabase before the process exits.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    if (storageMode() === 'supabase') await flushDb().catch(() => {});
    process.exit(0);
  });
}
