// Imported first by index.js: lets password hashing (scrypt) use every CPU core, so a whole class
// signing up at once is not limited to Node's default of 4 background threads.
import os from 'os';

if (!process.env.UV_THREADPOOL_SIZE) {
  const cores = typeof os.availableParallelism === 'function' ? os.availableParallelism() : os.cpus().length;
  process.env.UV_THREADPOOL_SIZE = String(Math.min(16, Math.max(4, cores)));
}
