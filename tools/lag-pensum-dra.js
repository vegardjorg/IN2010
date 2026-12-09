/* ============================================================
   IN2010 guide · tools/lag-pensum-dra.js
   Lager assets/js/data-pensum-dra-kode.js: «Med pensumalgoritme»-varianten av hver løsningsblokk i
   assets/js/pensum-kall-data.js (IN.PENSUM_KALL.BLOKKER), bygd på samme måte som pensum-kall.js gjør det
   (linjer, eller erstatt på løsningens egne linjer). Løsningene leses fra IN.algos (data-*.js),
   IN.PERFEKT (perfekt/*.js) og prøveeksamen (exam-sets/mock2026.js). Ingen kode skrives for hånd.
   Sjekker også assets/js/data-pensum-dra.js:
     1) hver oppgave peker på en blokk som finnes, og hvert felt på et kall som står i koden,
     2) oppgaveteksten er ordrett: hver bit mellom «…» er en delstreng av oppgaveteksten i kort/*.js
        (eller i prøveeksamen), med HTML fjernet og mellomrom slått sammen,
     3) hvert felt har nøyaktig ett riktig valg og to andre, og hvert valg har en forklaring,
     4) ingen tankestrek som skilletegn og ingen Θ/Ω i tekstene.
   Kjør: node tools/lag-pensum-dra.js            (skriver fila og sjekker, exit 1 ved feil)
         node tools/lag-pensum-dra.js --sjekk    (skriver ikke; feiler hvis fila er utdatert)
   ============================================================ */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const JS = path.join(ROOT, "assets", "js");
const UT = path.join(JS, "data-pensum-dra-kode.js");
const SJEKK = process.argv.includes("--sjekk");
const DUMP = process.argv.includes("--dump");

/* «Sort hull» som i sjekk-figtips.js: alt som ikke finnes, blir en funksjon som returnerer seg selv. */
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
const ctx = { console: stille, setTimeout: () => 0, clearTimeout() {}, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Promise, Map, Set };
ctx.window = ctx; ctx.document = BH; ctx.navigator = BH; ctx.localStorage = BH; ctx.location = BH;
ctx.matchMedia = BH; ctx.requestAnimationFrame = () => 0; ctx.getComputedStyle = BH;
vm.createContext(ctx);
const IN = ctx.IN = nyIN();
IN.algos = {}; IN.gen = {}; IN.PERFEKT = {}; IN.KORT_DATA = {}; IN.EXAM_SETS = {};
IN.figTipsSpes = undefined; IN.traer = undefined; IN.PENSUM_KALL = undefined; IN.PENSUM_DRA = undefined; IN.dragTask = undefined;
// mock2026.js henter sensorteksten til sant/usant fra H2025-settet; det trengs ikke her.
IN.EXAM_SETS.H2025 = { groups: [null, { custom: function () { return [{ perfekt: { sensor: {} } }]; } }] };
IN.el = function (tag, attrs) { return { __html: attrs && attrs.html != null ? String(attrs.html) : "" }; };
const DEFS = [];
let gjeldende = null;
const TEKST = {};
function legg(key, h) { if (key && typeof h === "string" && h) (TEKST[key] = TEKST[key] || []).push(h); }
IN.kortData = {
  def(key, meta, fn) { DEFS.push({ key, fn }); return {}; },
  felles(side, obj) { return obj || {}; }
};
IN.partsHTML = function (parts) {
  return '<ol class="et-parts">' + parts.map(function (x) {
    if (x && x.note != null) return "<li>" + x.note + "</li>";
    const o = typeof x === "string" ? { t: x } : x;
    return "<li>" + o.t + "</li>";
  }).join("") + "</ol>";
};
IN.oppg = function (d) {
  [d.intro, d.parts && d.parts.length ? IN.partsHTML(d.parts) : "", d.outro].forEach(h => legg(gjeldende, h));
  return BH;
};

const lastefeil = [];
function last(fil) {
  try { vm.runInContext(fs.readFileSync(fil, "utf8"), ctx, { filename: path.relative(ROOT, fil) }); }
  catch (e) { lastefeil.push(path.relative(ROOT, fil) + ": " + (e && e.message)); }
}
["data-algos.js", "data-heap.js", "data-grafer.js", "data-sok.js", "data-traer.js", "data-mock.js"].forEach(f => last(path.join(JS, f)));
fs.readdirSync(path.join(JS, "perfekt")).filter(f => f.endsWith(".js")).sort().forEach(f => last(path.join(JS, "perfekt", f)));
fs.readdirSync(path.join(JS, "kort")).filter(f => f.endsWith(".js")).sort().forEach(f => last(path.join(JS, "kort", f)));
last(path.join(JS, "exam-sets", "mock2026.js"));
last(path.join(JS, "pensum-kall-data.js"));
last(path.join(JS, "data-pensum-dra.js"));

for (const d of DEFS) {
  gjeldende = d.key;
  try { const s = d.fn(); if (s && typeof s === "object" && s !== BH && typeof s.oppgave === "string") legg(d.key, s.oppgave); } catch (e) { /* teksten som alt er fanget, gjelder */ }
  gjeldende = null;
}

/* Prøveeksamen: oppgavene bygges av custom(); løsningen står i perfekt.svar[0].kode = [algoritme, tekst]. */
const MOCK = {};   // nøkkel → { tekst, koder: [algo] }
const MS = IN.EXAM_SETS.MOCK2026;
const mgrupper = [];
if (MS && MS.groups) MS.groups.forEach(g => { if (g && g.alternatives) g.alternatives.forEach(a => mgrupper.push(a)); else if (g) mgrupper.push(g); });
mgrupper.forEach(g => {
  let deler = [];
  try { deler = g.custom ? g.custom() : []; } catch (e) { lastefeil.push("mock2026 " + g.title + ": " + e.message); }
  deler.forEach(o => {
    if (!o || !o.key) return;
    const koder = [];
    ((o.perfekt && o.perfekt.svar) || []).forEach(s => { if (Array.isArray(s.kode)) koder.push(s.kode[0]); else if (s.kode) koder.push(s.kode); });
    MOCK[o.key] = { tekst: o.oppgave && o.oppgave.__html || "", koder: koder, kilde: o.kilde };
    legg(o.key, MOCK[o.key].tekst);
  });
});

function ren(h) {
  return String(h).replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, "&")
    .replace(/ /g, " ").replace(/\s+/g, " ").trim();
}
function norm(s) { return String(s || "").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }

/* ---------- Finn løsningen (det fanen «Løsning» viser) ---------- */
function algoAv(k) { return typeof k === "string" ? IN.algos[k] : k; }
function kandidater(kort) {
  const ut = [];
  Object.keys(IN.PERFEKT).forEach(key => {
    if (key.indexOf(kort) !== 0) return;
    ((IN.PERFEKT[key] && IN.PERFEKT[key].svar) || []).forEach(s => { const a = algoAv(s.kode); if (a && a.lines) ut.push({ key, algo: a }); });
  });
  Object.keys(MOCK).forEach(key => { if (key.indexOf(kort) === 0) MOCK[key].koder.forEach(a => { if (a && a.lines) ut.push({ key, algo: a }); }); });
  return ut;
}
function kodeTekst(a) { return (a.lines || []).map(l => l.code).join("\n"); }
function finnOrig(b) {
  return kandidater(b.kort).filter(c => c.algo.name === b.navn && (!b.har || kodeTekst(c.algo).indexOf(b.har) >= 0))[0] || null;
}

/* ---------- Bygg «med»-varianten slik pensum-kall.js gjør ---------- */
function med(b, orig) {
  const s = b.med;
  let lines;
  if (s.linjer) lines = s.linjer.map(r => [r[0], r[1]]);
  else lines = orig.algo.lines.map(l => [l.indent || 0, l.code]);
  if (s.erstatt) {
    const ut = [];
    lines.forEach(l => {
      const ny = s.erstatt[norm(l[1])];
      if (!ny) { ut.push(l); return; }
      ny.forEach(n => ut.push([l[0], n[0]]));
    });
    lines = ut;
  }
  const base = orig ? orig.algo : {};
  const o = { name: s.navn || base.name || b.navn, params: s.params != null ? s.params : base.params };
  const inp = s.input || base.input, outp = s.output || base.output;
  if (inp) o.input = inp;
  if (outp) o.output = outp;
  o.lines = lines;
  return o;
}

let feil = 0;
function F(m) { console.log("FEIL " + m); feil++; }
lastefeil.forEach(e => F("kunne ikke laste " + e));
const PK = IN.PENSUM_KALL;
if (!PK || !PK.BLOKKER) { F("fant ikke IN.PENSUM_KALL"); process.exit(1); }

const KODE = [];
PK.BLOKKER.forEach((b, i) => {
  const orig = finnOrig(b);
  if (!orig && !b.med.linjer) { F("blokk " + i + " (" + b.kort + " " + b.navn + "): fant ikke løsningen"); KODE.push(null); return; }
  if (!orig && b.med.linjer) {
    // linjer erstatter hele koden; navn og parametre må da komme fra løsningen. Uten den: bruk blokka.
    F("blokk " + i + " (" + b.kort + " " + b.navn + "): fant ikke løsningen (trengs for navn og parametre)");
    KODE.push(null); return;
  }
  const m = med(b, orig);
  if (b.med.erstatt) Object.keys(b.med.erstatt).forEach(k => {
    if (!orig.algo.lines.some(l => norm(l.code) === k)) F("blokk " + i + ": erstatt-linja «" + k + "» finnes ikke i løsningen");
  });
  KODE.push({ kort: b.kort, navn: b.navn, har: b.har || "", kilde: orig.key, algo: m });
});

if (DUMP) {
  PK.BLOKKER.forEach((b, i) => {
    console.log("\n=== " + i + " " + b.kort + " " + b.navn + " (" + (KODE[i] && KODE[i].kilde) + ")");
    if (KODE[i]) KODE[i].algo.lines.forEach(l => console.log("  ".repeat(l[0]) + l[1]));
    const tk = KODE[i] ? KODE[i].kilde : b.kort;
    const t = TEKST[tk] || TEKST[b.kort];
    console.log("--- tekst: " + (t ? ren(t.join(" ")) : "(ingen)"));
  });
}

/* ---------- Sjekk drilldataene ---------- */
const STREK = /\s[–—]\s|\s-\s/, GRESK = /[ΘΩ]|\\Theta|\\Omega/;
function tekstSjekk(s, hvor) {
  if (typeof s !== "string") return;
  const t = ren(s);
  if (STREK.test(t)) F(hvor + ": tankestrek som skilletegn i «" + t.slice(0, 80) + "…»");
  if (GRESK.test(t)) F(hvor + ": Θ/Ω (kurset bruker bare O)");
}
const D = IN.PENSUM_DRA;
let antall = 0;
if (!D || !Array.isArray(D.OPPGAVER)) F("fant ikke IN.PENSUM_DRA.OPPGAVER i data-pensum-dra.js");
else D.OPPGAVER.forEach((o, i) => {
  const hvor = "oppgave " + (o.id || i);
  antall++;
  const bi = PK.BLOKKER.findIndex(b => b.kort === o.kort && b.navn === o.navn && (!o.har || b.har === o.har));
  if (bi < 0) { F(hvor + ": ingen blokk med kort " + o.kort + " og navn " + o.navn); return; }
  if (o.blokk !== bi) F(hvor + ": blokk skal være " + bi + " (er " + o.blokk + ")");
  const k = KODE[bi];
  if (!k) return;
  // Ordrett oppgavetekst
  const kildeKey = o.tekstFra || k.kilde;
  const full = (TEKST[kildeKey] || []).map(ren).join(" \u0000 ");
  if (!full) F(hvor + ": ingen oppgavetekst for " + kildeKey);
  (o.tekst || []).forEach(avsnitt => {
    ren(avsnitt).split("…").map(s => s.trim()).filter(Boolean).forEach(bit => {
      if (full.indexOf(bit) < 0) F(hvor + ": ikke ordrett i " + kildeKey + ": «" + bit + "»");
    });
  });
  // Feltene
  (o.felt || []).forEach((f, j) => {
    const sted = hvor + " felt " + j;
    const treff = k.algo.lines.filter(l => l[1].indexOf("// input:") >= 0 && l[1].replace(/\s*\/\/ input:.*$/, "").indexOf(f.kall) >= 0);
    if (!treff.length) F(sted + ": fant ingen kall-linje med «" + f.kall + "»");
    const valg = f.valg || o.valg;
    if (!valg) { F(sted + ": mangler valg"); return; }
    const riktige = valg.filter(v => v.id === f.riktig);
    if (riktige.length !== 1) F(sted + ": riktig valg " + f.riktig + " finnes ikke blant valgene");
    if (riktige.length && riktige[0].kode !== f.kall) F(sted + ": riktig valg har kode «" + riktige[0].kode + "», kallet er «" + f.kall + "»");
  });
  const valg = o.valg || [];
  if (valg.length < 3) F(hvor + ": færre enn tre valg");
  valg.forEach(v => {
    // Et valg trenger en forklaring for hvert felt der det er galt (string = samme i alle felt).
    (o.felt || []).forEach((f, j) => {
      if (f.riktig === v.id) return;
      const h = typeof v.hvorfor === "string" ? v.hvorfor : (v.hvorfor && v.hvorfor[j]);
      if (!h) F(hvor + ": valget " + v.id + " mangler forklaring for felt " + j);
    });
    if (typeof v.hvorfor === "string") tekstSjekk(v.hvorfor, hvor + " valg " + v.id);
    else if (v.hvorfor) Object.keys(v.hvorfor).forEach(k => tekstSjekk(v.hvorfor[k], hvor + " valg " + v.id));
    if (!v.tid) F(hvor + ": valget " + v.id + " mangler kjøretid");
  });
  const riktigeIder = (o.felt || []).map(f => f.riktig);
  const andre = valg.filter(v => riktigeIder.indexOf(v.id) < 0);
  if (andre.length !== 2) F(hvor + ": skal ha nøyaktig to gale valg, har " + andre.length);
  ["riktig", "bruk", "lov", "sum"].forEach(k => { if (!o[k]) F(hvor + ": mangler " + k); tekstSjekk(o[k], hvor + " " + k); });
  (o.steg || []).forEach(s => s.forEach(x => tekstSjekk(x, hvor + " steg")));
  if (!o.steg || !o.steg.length) F(hvor + ": mangler steg");
});

/* ---------- Skriv fila ---------- */
const hode = "/* ============================================================\n" +
  "   IN2010 guide · data-pensum-dra-kode.js  (GENERERT, ikke rediger for hånd)\n" +
  "   Lages av: node tools/lag-pensum-dra.js\n" +
  "   «Med pensumalgoritme»-varianten av hver blokk i pensum-kall-data.js, i samme rekkefølge.\n" +
  "   lines: [[innrykk, kode], …]. Kall-linjene har kommentaren «// input: …; output: …».\n" +
  "   ============================================================ */\n";
const innhold = hode + "(function () {\n  \"use strict\";\n  var IN = (window.IN = window.IN || {});\n  IN.PENSUM_DRA_KODE = " +
  JSON.stringify(KODE, null, 1).replace(/\n\s*(\d+),\n\s*/g, "\n$1, ").replace(/\[\n\s*(\d+), /g, "[$1, ").replace(/"\n\s*\]/g, "\"]") + ";\n})();\n";
if (SJEKK) {
  const gammel = fs.existsSync(UT) ? fs.readFileSync(UT, "utf8") : "";
  if (gammel.split("\r\n").join("\n") !== innhold) F("data-pensum-dra-kode.js er utdatert. Kjør node tools/lag-pensum-dra.js");
} else if (!DUMP) {
  fs.writeFileSync(UT, innhold);
}
console.log((feil ? "FEIL: " + feil : "OK") + " · " + KODE.filter(Boolean).length + " av " + PK.BLOKKER.length + " blokker · " + antall + " oppgaver i drillen");
process.exit(feil ? 1 : 0);
