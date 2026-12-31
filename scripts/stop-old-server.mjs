// Runs before the server starts (npm run app). If a CodeLekho server from an earlier start is still
// using the port, it is stopped so the new version can take over. Any other program is left alone.
import { execSync } from 'node:child_process';

const port = Number(process.env.PORT) || 5000;

async function isCodeLekho() {
  try {
    const r = await fetch(`http://localhost:${port}/api/health`, { signal: AbortSignal.timeout(3000) });
    return /codelekho|arshith/i.test(await r.text());
  } catch { return false; }
}

function listenerPids() {
  try {
    if (process.platform === 'win32') {
      const rows = execSync('netstat -ano -p TCP', { encoding: 'utf8' }) + execSync('netstat -ano -p TCPv6', { encoding: 'utf8' });
      // columns: proto, local address, remote address, state, pid; a listener has remote port 0
      return [...new Set(rows.split(/\r?\n/).map((l) => l.trim().split(/\s+/)).filter((c) => c[1]?.endsWith(`:${port}`) && c[2]?.endsWith(':0')).map((c) => Number(c[4])))];
    }
    return execSync(`lsof -ti tcp:${port} -sTCP:LISTEN`, { encoding: 'utf8' }).split(/\s+/).filter(Boolean).map(Number);
  } catch { return []; }
}

if (await isCodeLekho()) {
  for (const pid of listenerPids()) {
    if (pid > 4 && pid !== process.pid) {
      try { process.kill(pid); console.log(`Stopped the CodeLekho server that was already running (process ${pid}).`); } catch (err) { console.log(`Could not stop process ${pid}: ${err.message}`); }
    }
  }
  await new Promise((r) => setTimeout(r, 1000));
}
