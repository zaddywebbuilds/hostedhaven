// Guards the Hospitable sync against the failure that actually bit us.
//
// The previous token expired on 2026-12-29 and nothing said so. The site kept
// serving the snapshot taken on 2026-10-09, so Megan edited listings for nearly
// three months while the website quietly showed October's copy. A sync that can
// stop without anyone noticing is worse than no sync, because it looks fine.
//
// So this runs after the sync and exits non-zero while there is still time to
// act. A failed scheduled workflow emails the repo owner, which is the loud
// signal that was missing.
//
//   node scripts/check-hospitable-token.mjs [--warn-days 21]

const token = process.env.HOSPITABLE_API_KEY;
if (!token) {
  console.error('HOSPITABLE_API_KEY is not set.');
  process.exit(1);
}

const argv = process.argv.slice(2);
const warnDays = Number(argv[argv.indexOf('--warn-days') + 1]) || 21;

function claims(jwt) {
  const part = jwt.split('.')[1];
  if (!part) return null;
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  try {
    return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
  } catch {
    return null;
  }
}

const c = claims(token);
if (!c || typeof c.exp !== 'number') {
  // Not a JWT we can read. Not fatal: the sync itself already proved the token
  // works, so say so and move on rather than blocking on an unknown format.
  console.log('Token is not a readable JWT, so its expiry cannot be checked.');
  process.exit(0);
}

const expires = new Date(c.exp * 1000);
const daysLeft = Math.floor((expires - Date.now()) / 86_400_000);
const scopes = Array.isArray(c.scopes) ? c.scopes : [];

console.log(`Token expires ${expires.toISOString().slice(0, 16).replace('T', ' ')} UTC (${daysLeft} days away).`);

// The sync only reads. A write-scoped key sitting in CI could alter the live
// listings if it ever leaked, so flag it rather than quietly accepting it.
if (scopes.some((s) => String(s).includes('write'))) {
  console.log(`::warning::This token carries write scope (${scopes.join(', ')}). The sync only needs read. Consider replacing it with a read-only token.`);
}

if (daysLeft <= 0) {
  console.log(`::error::The Hospitable token has expired. The site will keep serving the last snapshot until it is replaced.`);
  process.exit(1);
}

if (daysLeft <= warnDays) {
  console.log(`::error::The Hospitable token expires in ${daysLeft} days. Replace it before then, or the site silently goes stale again.`);
  process.exit(1);
}

console.log('Token healthy.');
