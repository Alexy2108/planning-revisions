// Widget « motivation » pour l'écran d'accueil (et l'écran verrouillé), avec l'app Scriptable.
// Il prend les mêmes citations que l'app, dans quotes.json sur GitHub Pages, et en change à chaque rafraîchissement.
// Paramètre du widget (facultatif) : noir, blanc, papier ou mix (un style différent à chaque fois). Par défaut : mix.
// Installation : voir le README, partie « Widget motivation ».

const URL_QUOTES = 'https://alexy2108.github.io/planning-revisions/quotes.json';
const URL_APP = 'https://alexy2108.github.io/planning-revisions/';
const REFRESH_MIN = 30;

const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), 'planning-motivation');
if (!fm.fileExists(dir)) fm.createDirectory(dir);
const cacheFile = fm.joinPath(dir, 'quotes.json'), stateFile = fm.joinPath(dir, 'state.json');

function readJSON(f) {   // null si le fichier n'existe pas encore (premier lancement) ou est illisible
  if (!fm.fileExists(f)) return null;
  try { const d = JSON.parse(fm.readString(f)); return d && typeof d === 'object' ? d : null; } catch (e) { return null; }
}
async function loadQuotes() {
  try {
    const req = new Request(URL_QUOTES); req.timeoutInterval = 8;
    const d = await req.loadJSON();
    if (d && Array.isArray(d.quotes) && d.quotes.length) { fm.writeString(cacheFile, JSON.stringify(d)); return d.quotes; }
  } catch (e) {}
  const c = readJSON(cacheFile);   // hors ligne : la dernière liste reçue
  if (c && Array.isArray(c.quotes) && c.quotes.length) return c.quotes;
  return [{ t: "You weren't born to be average." }];
}
function pick(n) {   // jamais deux fois la même avant d'avoir tout vu
  let st = readJSON(stateFile) || {};
  if (!Array.isArray(st.o) || st.o.length !== n || !(st.i < n)) {
    const o = [...Array(n).keys()];
    for (let k = n - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [o[k], o[r]] = [o[r], o[k]]; }
    st = { o, i: 0 };
  }
  const k = st.o[st.i++]; fm.writeString(stateFile, JSON.stringify(st)); return k;
}

const THEMES = {
  noir:   { bg: ['#262626', '#000000'], ink: '#FFFFFF', sub: '#FF453A', font: s => Font.heavySystemFont(s) },
  blanc:  { bg: ['#FFFFFF', '#E6E6E6'], ink: '#000000', sub: '#555555', font: s => Font.heavySystemFont(s) },
  papier: { bg: ['#ECE9E2', '#D9D5CC'], ink: '#111111', sub: '#5A5A2A', font: s => new Font('Georgia-Bold', s) },
  or:     { bg: ['#2B2A26', '#0D0D0C'], ink: '#FFD60A', sub: '#BBBBBB', font: s => Font.heavySystemFont(s) },
};

const quotes = await loadQuotes();
const idx = pick(quotes.length), q = quotes[idx];
const param = ((args.widgetParameter || '') + '').trim().toLowerCase();
const names = Object.keys(THEMES);
const th = THEMES[param] || THEMES[names[idx % names.length]];
const family = config.widgetFamily || 'medium';

const w = new ListWidget();
w.url = URL_APP;
w.refreshAfterDate = new Date(Date.now() + REFRESH_MIN * 60e3);

if (family.startsWith('accessory')) {   // écran verrouillé : texte seul, iOS choisit les couleurs
  const t = w.addText(q.t);
  t.font = Font.heavySystemFont(family === 'accessoryInline' ? 12 : 14);
  t.minimumScaleFactor = 0.5;
  t.lineLimit = family === 'accessoryRectangular' ? 3 : 1;
} else {
  const g = new LinearGradient(); g.colors = th.bg.map(c => new Color(c)); g.locations = [0, 1];
  w.backgroundGradient = g;
  const pad = family === 'small' ? 12 : 16; w.setPadding(pad, pad, pad, pad);
  const len = q.t.length, base = { small: 22, medium: 28, large: 40, extraLarge: 44 }[family] || 28;
  const size = Math.round(base * (len < 25 ? 1.15 : len < 50 ? 1 : len < 80 ? 0.8 : 0.66));
  w.addSpacer();
  const t = w.addText(param === 'papier' || th === THEMES.papier ? q.t : q.t.toUpperCase());
  t.font = th.font(size); t.textColor = new Color(th.ink); t.centerAlignText(); t.minimumScaleFactor = 0.4;
  if (q.s) {
    w.addSpacer(6);
    const s = w.addText(q.s); s.font = Font.boldSystemFont(Math.max(11, Math.round(size * 0.5)));
    s.textColor = new Color(th.sub); s.centerAlignText(); s.minimumScaleFactor = 0.5;
  }
  w.addSpacer();
}

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();   // aperçu quand on lance le script dans Scriptable
Script.complete();
