import express from 'express';
import { learnerFromRequest } from '../middleware/learnerAuth.js';
import { runJava, javaRunnerStatus } from '../lib/javaRunner.js';

// Practice Lab code runner for languages that cannot run in the browser (Java).
const router = express.Router();

// a signed-in learner may start at most 20 runs a minute
const WINDOW_MS = 60_000, PER_WINDOW = 20;
const recent = new Map();
function allowed(who) {
  const now = Date.now();
  const list = (recent.get(who) || []).filter(t => now - t < WINDOW_MS);
  if (list.length >= PER_WINDOW) { recent.set(who, list); return false; }
  list.push(now);
  recent.set(who, list);
  if (recent.size > 5000) for (const [k, v] of recent) if (!v.some(t => now - t < WINDOW_MS)) recent.delete(k);
  return true;
}

router.get('/run/java/status', async (req, res) => {
  const st = await javaRunnerStatus();
  res.json({ success: true, available: st.available, version: st.version || null, sandboxed: st.mode === 'sandbox', reason: st.available ? null : st.reason });
});

router.post('/run/java', async (req, res) => {
  const who = learnerFromRequest(req);
  if (!who) return res.status(401).json({ success: false, message: 'Please log in to run Java code.' });
  if (!allowed(who)) return res.status(429).json({ success: false, message: 'You are running code very quickly. Please wait a few seconds and try again.' });
  try {
    const result = await runJava(req.body?.code, req.body?.stdin);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.status ? err.message : 'Could not run the program. Please try again.' });
  }
});

export default router;
