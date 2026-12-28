// Password hashing that does not block the server. New hashes use Node's scrypt, which runs on the
// libuv thread pool, so many sign-ups at once (a whole college joining) do not freeze other requests.
// Older bcrypt hashes still verify (bcryptjs's async compare yields between rounds); a learner's
// bcrypt hash is replaced with an scrypt one at their next successful sign-in.
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const N = 16384, R = 8, P = 1, KEYLEN = 32;
const MAXMEM = 64 * 1024 * 1024;

const derive = (password, salt, n = N, r = R, p = P, len = KEYLEN) => new Promise((resolve, reject) => {
  crypto.scrypt(String(password), salt, len, { N: n, r, p, maxmem: MAXMEM }, (err, key) => (err ? reject(err) : resolve(key)));
});

/** Returns a new salted hash: scrypt$N$r$p$salt$key (base64). */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`;
}

export const isLegacyHash = (stored) => typeof stored === 'string' && !stored.startsWith('scrypt$');

/** True when the password matches the stored hash (scrypt or older bcrypt). Never throws. */
export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored) return false;
  try {
    if (stored.startsWith('scrypt$')) {
      const [, n, r, p, salt, key] = stored.split('$');
      const want = Buffer.from(key, 'base64');
      const got = await derive(password, Buffer.from(salt, 'base64'), Number(n), Number(r), Number(p), want.length);
      return got.length === want.length && crypto.timingSafeEqual(got, want);
    }
    return await bcrypt.compare(String(password), stored);
  } catch {
    return false;
  }
}

// Compared against when there is no account, so a missing account costs the same time as a real one.
export const DUMMY_HASH = (() => {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(crypto.randomBytes(16).toString('hex'), salt, KEYLEN, { N, r: R, p: P, maxmem: MAXMEM });
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${key.toString('base64')}`;
})();
