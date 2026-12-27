// Asks Google Fonts for every voice. A dealt face that 404s would silently fall back to Arial.
import { VOICES, fontUrl } from '../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
const bad = (await Promise.all(VOICES.map(async (v) => { const r = await fetch(fontUrl(v), { signal: AbortSignal.timeout(20000) }).catch((e) => ({ status: e.message })); return r.status === 200 ? null : `${v.id}: ${r.status}`; }))).filter(Boolean);
console.log(bad.length ? bad.join('\n') : `${VOICES.length} of ${VOICES.length} font addresses answer`); process.exitCode = bad.length ? 1 : 0;
