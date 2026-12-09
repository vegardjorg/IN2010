/* ============================================================
   IN2010 guide · tools/sjekk-figtips.js
   Sjekker oppgavetipsene («Fra oppgaven») på løsningsfigurene i assets/js/perfekt/*.js
   (IN.figTipsSpes, vist av assets/js/figtips.js):
     1) hver figur med tips har tipsFra = en oppgavenøkkel som har en oppgavetekst
        (eksamenskortene i assets/js/kort/*.js, mockoppgavene i assets/js/data-mock.js),
     2) hvert sitat (feltet fra, og «…» inni grunn) er en eksakt delstreng av oppgaveteksten
        (HTML fjernet, mellomrom slått sammen),
     3) ingen tankestrek som skilletegn, og ingen Θ/Ω, i tipsene og i de generelle tekstene i figtips.js.
   At hver nøkkel treffer et element i figuren, sjekkes i nettleseren (IN.figTips.ubrukte()).
   Uavhengig av plan/: leser bare filene i repoet. Ingen avhengigheter utover Node.
   Kjør: node tools/sjekk-figtips.js        (exit 1 ved feil)
   ============================================================ */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const JS = path.join(ROOT, "assets", "js");

/* Et «sort hull»: alt som ikke er definert, blir en funksjon som returnerer seg selv. Da kan kortfilene
   kjøre uten DOM og uten resten av siden, og vi fanger bare tekstene. */
const BH = new Proxy(function () {}, {
  get(t, k) {
    if (k === Symbol.toPrimitive) return () => "";
    if (k === Symbol.iterator) return function* () {};
    if (k === "then") return undefined;
    if (k === "length") return 0;
    return BH;
  },
  apply() { return BH; },
  construct() { return BH; }
});
function nyIN() {
  const real = {};
  return new Proxy(real, {
    get(t, k) { return k in t ? t[k] : (typeof k === "symbol" ? undefined : BH); },
    set(t, k, v) { t[k] = v; return true; }
  });
}
const stille = { log() {}, warn() {}, error() {}, info() {} };
const ctx = { console: stille, setTimeout: () => 0, clearTimeout() {}, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Promise };
ctx.window = ctx; ctx.document = BH; ctx.navigator = BH; ctx.localStorage = BH; ctx.location = BH;
ctx.matchMedia = BH; ctx.requestAnimationFrame = () => 0; ctx.getComputedStyle = BH;
vm.createContext(ctx);
const IN = ctx.IN = nyIN();
IN.PERFEKT = {};
IN.KORT_DATA = {};
IN.figTipsSpes = undefined; IN.traer = undefined;   // perfekt-filene definerer hjelperen selv («IN.figTipsSpes || function …»)
const DEFS = [];
const FELLES = {};
let gjeldende = null;   // nøkkelen til kortet som bygges nå
const TEKST = {};       // oppgavenøkkel → liste med tekstbiter
function legg(key, h) { if (key && typeof h === "string" && h) (TEKST[key] = TEKST[key] || []).push(h); }
IN.kortData = {
  def(key, meta, fn) { DEFS.push({ key, fn }); return {}; },
  felles(side, obj) { const f = FELLES[side] = FELLES[side] || {}; if (obj) Object.assign(f, obj); return f; }
};
IN.partsHTML = function (parts) {
  return '<ol class="et-parts">' + parts.map(function (x) {
    if (x && x.note != null) return "<li>" + x.note + "</li>";
    const o = typeof x === "string" ? { t: x } : x;
    return "<li>" + o.t + "</li>";
  }).join("") + "</ol>";
};
IN.oppg = function (d) {
  const deler = [d.intro, d.parts && d.parts.length ? IN.partsHTML(d.parts) : "", d.outro];
  // Figurtekstene hører til oppgaven bare når kallet har tekst (sol() i kortene bruker IN.oppg for løsningsfigurer)
  if (d.intro || (d.parts && d.parts.length)) (d.figs || []).concat(d.figsAfter || []).forEach(f => { if (f && typeof f.cap === "string") deler.push(f.cap); });
  deler.forEach(h => legg(gjeldende, h));
  return BH;
};

function last(fil) {
  try { vm.runInContext(fs.readFileSync(fil, "utf8"), ctx, { filename: path.relative(ROOT, fil) }); return null; }
  catch (e) { return path.relative(ROOT, fil) + ": " + (e && e.message) + (process.env.FT_DEBUG ? "\n" + e.stack : ""); }
}
const lastefeil = [];
function lastAlle(dir) {
  fs.readdirSync(dir).filter(f => f.endsWith(".js")).sort().forEach(f => { const e = last(path.join(dir, f)); if (e) lastefeil.push(e); });
}

// Trehjelperne (IN.traer) trengs for å bygge kortene om trær; data-mock.js har mockoppgavene
["data-traer.js", "data-mock.js"].forEach(f => { const e = last(path.join(JS, f)); if (e) lastefeil.push(e); });
lastAlle(path.join(JS, "perfekt"));
lastAlle(path.join(JS, "kort"));

// Bygg kortene (bare for å fange oppgaveteksten)
for (const d of DEFS) {
  gjeldende = d.key;
  try {
    const spec = d.fn();
    if (spec && typeof spec === "object" && spec !== BH) {
      if (typeof spec.oppgave === "string") legg(d.key, spec.oppgave);
    }
  } catch (e) { /* kort som trenger mer av siden: teksten som alt er fanget, gjelder */ }
  gjeldende = null;
}
(Array.isArray(IN.MOCK) ? IN.MOCK : []).forEach(m => { if (m && m.id) legg("MOCK-" + String(m.id).replace(/^mock-/, ""), m.oppgave); });

function ren(h) {
  return String(h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, "&")
    .replace(/ /g, " ").replace(/\s+/g, " ").trim();
}
const tekst = {};
for (const k in TEKST) tekst[k] = TEKST[k].map(ren).join(" \u0000 ");   // ingen sitat kan gå over to biter

/* Alle figurer med oppgavetips i IN.PERFEKT */
const figurer = [];
const sett = new Set();
function samle(o, hvor, dybde) {
  if (!o || typeof o !== "object" || dybde > 6 || sett.has(o)) return;
  sett.add(o);
  if (o.tips && typeof o.draw === "function") figurer.push({ fig: o, hvor });
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (v && typeof v === "object") samle(v, hvor + "." + k, dybde + 1);
  }
}
for (const k of Object.keys(IN.PERFEKT)) samle(IN.PERFEKT[k], k, 0);

let feil = 0, sitater = 0;
function F(m) { console.log("FEIL " + m); feil++; }
lastefeil.forEach(e => F("kunne ikke laste " + e));
const STREK = /\s[–—-]\s/, GRESK = /[ΘΩ]|\\Theta|\\Omega/;
for (const { fig, hvor } of figurer) {
  const t = tekst[fig.tipsFra];
  if (!fig.tipsFra || t == null) { F(hvor + ": tipsFra mangler eller har ingen oppgavetekst (" + fig.tipsFra + ")"); continue; }
  for (const k of Object.keys(fig.tips)) {
    const v = fig.tips[k], sted = hvor + " [" + k + "]";
    const fra = typeof v === "string" ? [] : [].concat(v.fra || []);
    const grunn = typeof v === "string" ? v : (v.grunn || "");
    const inni = (grunn.match(/«([^»]+)»/g) || []).map(q => q.slice(1, -1));
    if (!fra.length && !inni.length) F(sted + ": oppgavetipset har ikke noe sitat fra oppgaveteksten");
    for (const q of fra.concat(inni)) {
      sitater++;
      if (t.indexOf(ren(q)) < 0) F(sted + ": sitatet finnes ikke ordrett i oppgaveteksten til " + fig.tipsFra + ": «" + q + "»");
    }
    if (STREK.test(grunn)) F(sted + ": tankestrek som skilletegn i «" + grunn + "»");
    if (GRESK.test(grunn)) F(sted + ": Θ/Ω i «" + grunn + "» (kurset bruker bare O)");
  }
}

/* De generelle tekstene i figtips.js: alle strenglitteraler */
const kilde = fs.readFileSync(path.join(JS, "figtips.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const strenger = kilde.match(/"(?:[^"\\\n]|\\.)*"/g) || [];
strenger.forEach(s => {
  if (STREK.test(s)) F("figtips.js: tankestrek som skilletegn i " + s);
  if (GRESK.test(s)) F("figtips.js: Θ/Ω i " + s);
});

console.log("Figurer med oppgavetips: " + figurer.length + ", sitater sjekket: " + sitater +
  ", oppgavetekster funnet: " + Object.keys(tekst).length + ", feil: " + feil);
process.exit(feil ? 1 : 0);
