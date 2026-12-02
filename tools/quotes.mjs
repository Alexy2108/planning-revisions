// Regénère quotes.json (lu par le widget Scriptable) à partir de la liste QUOTES de index.html.
// Usage : node tools/quotes.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/\/\* QUOTES:start \*\/\s*const QUOTES = (\[[\s\S]*?\]);\s*\/\* QUOTES:end \*\//);
if (!m) throw new Error('Liste QUOTES introuvable dans index.html');
const quotes = JSON.parse(m[1]).map(q => { const [t, s] = q.split('|'); return s ? { t, s } : { t }; });
writeFileSync(new URL('../quotes.json', import.meta.url), JSON.stringify({ v: 1, quotes }, null, 1) + '\n');
console.log(`quotes.json : ${quotes.length} citations`);
