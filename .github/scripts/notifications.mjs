// Envoie les rappels arrivés à échéance aux appareils abonnés.
// Lit le Gist de synchro (fichiers écrits par l'app), garde son propre état dans un fichier séparé.
import webpush from 'web-push';

const TOKEN = process.env.GIST_TOKEN;
const SYNC = 'planning-revisions-sync.json', PUSH = 'planning-revisions-push.json', STATE = 'planning-revisions-push-state.json';
const EARLY = 4 * 60e3, LATE = 20 * 60e3;   // on envoie jusqu'à 4 min en avance (le cron passe toutes les ~5 min), et pas un rappel vieux de plus de 20 min

if (!TOKEN) { console.log('Secret GIST_TOKEN absent : rien à faire.'); process.exit(0); }

async function gh(path, opt = {}) {
  const r = await fetch('https://api.github.com' + path, {
    method: opt.method || 'GET', body: opt.body,
    headers: { Authorization: 'Bearer ' + TOKEN, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error(`GitHub ${r.status} sur ${path}`);
  return r.json();
}
async function file(f) {
  if (!f) return null;
  const txt = f.truncated ? await (await fetch(f.raw_url)).text() : f.content;
  try { return JSON.parse(txt); } catch { return null; }
}

let id = null;
for (let p = 1; p <= 5 && !id; p++) {
  const l = await gh(`/gists?per_page=100&page=${p}`);
  const g = l.find(g => g.files && g.files[SYNC]); if (g) id = g.id;
  if (l.length < 100) break;
}
if (!id) { console.log('Pas de Gist de synchro : active la synchro dans l’app.'); process.exit(0); }

const g = await gh('/gists/' + id);
const push = await file(g.files[PUSH]), state = (await file(g.files[STATE])) || {};
if (!push || !push.vapid || !(push.subs || []).length) { console.log('Aucun appareil abonné.'); process.exit(0); }

const now = Date.now(), last = state.last || now - 60e3, upto = now + EARLY;
const due = (push.plan || []).filter(([t]) => t > last && t <= upto && t > now - LATE);
const dead = new Set(state.dead || []);
webpush.setVapidDetails('https://alexy2108.github.io/planning-revisions/', push.vapid.pub, push.vapid.priv);

let sent = 0;
for (const [t, title, body, tag] of due) {
  for (const sub of push.subs) {
    if (dead.has(sub.endpoint)) continue;
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, JSON.stringify({ title, body, tag }), { TTL: 1800, urgency: 'high' });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) dead.add(sub.endpoint);   // appareil désabonné
      else console.log('Envoi raté', e.statusCode, e.body || e.message);
    }
  }
}
console.log(`${due.length} rappel(s) à échéance, ${sent} envoi(s).`);

if (!due.length && dead.size === (state.dead || []).length) process.exit(0);   // rien envoyé : pas besoin de réécrire l'état
const next = { last: Math.max(last, upto), dead: [...dead].slice(-50) };
await gh('/gists/' + id, { method: 'PATCH', body: JSON.stringify({ files: { [STATE]: { content: JSON.stringify(next) } } }) });
