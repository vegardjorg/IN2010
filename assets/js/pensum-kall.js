/* ============================================================
   IN2010 guide · pensum-kall.js
   «Uten pensumalgoritme / Med pensumalgoritme» på løsninger som kan bruke en pensumalgoritme,
   og den grønne boksen med regelen på algoritmesidene.

   IN.pensumKall.blokk(box)   en pseudokodeblokk i fanen «Løsning» (.et-pf-ours). pseudocode.js sender
                              blokkene hit (og laster denne fila ved behov). Blokker som står i
                              IN.PENSUM_KALL.BLOKKER, får bryter og infoboks; resten røres ikke.
   IN.pensumKall.regel(host)  den grønne boksen. Fylles automatisk i alle [data-pensum-regel]
                              (verdien er gruppa som vises først: grafer, sortering, sok, heap, traer).
   IN.pensumKall.dekning()    { blokker, medBryter } for testing
   Begge variantene tegnes med IN.pseudo.render, så linjetipsene (pc-linjetips.js) virker i begge.
   Klassisk script. Data: pensum-kall-data.js. CSS: assets/css/pensum-kall.css (lastes her om den mangler).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  if (IN.pensumKall) return;
  var el = IN.el;

  function data() { return IN.PENSUM_KALL || { BLOKKER: [], LISTE: [] }; }
  function norm(s) { return String(s || "").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var KOMMENTAR = /\s*\/\/ input:.*$/;

  /* CSS-en lastes én gang, med samme versjon som skriptene. */
  function css() {
    if (document.querySelector('link[href*="pensum-kall.css"]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "assets/css/pensum-kall.css" + (IN.VERSION ? "?v=" + IN.VERSION : "");
    document.head.appendChild(l);
  }

  /* ---------- Finn blokka ---------- */
  function kodeTekst(algo) { return (algo.lines || []).map(function (l) { return l.code; }).join("\n"); }
  function finn(algo, box) {
    if (!algo || !algo.name) return null;
    var kort = box.closest("details.examtask[data-key]"), key = kort ? kort.getAttribute("data-key").replace(/^SET-/, "") : "";
    var tekst = kodeTekst(algo);
    var B = data().BLOKKER;
    for (var i = 0; i < B.length; i++) {
      var b = B[i];
      if (b.navn !== algo.name) continue;
      if (b.har && tekst.indexOf(b.har) < 0) continue;
      if (b.kort && key.indexOf(b.kort) !== 0) continue;
      return b;
    }
    return null;
  }

  /* ---------- Bygg variantene ---------- */
  function linje(code, indent, tips, kilde) {
    var o = { code: code, indent: indent };
    if (tips) { o.eli5 = tips; o.normal = tips; o.teknisk = tips; }
    else if (kilde) { o.eli5 = kilde.eli5; o.normal = kilde.normal != null ? kilde.normal : kilde.what; o.teknisk = kilde.teknisk != null ? kilde.teknisk : kilde.why; if (kilde.grense) o.grense = kilde.grense; if (kilde.vardoc) o.vardoc = kilde.vardoc; }
    return o;
  }
  function fraRader(rader) { return rader.map(function (r) { return linje(r[1], r[0], r[2]); }); }
  function erstatt(lines, map) {
    if (!map) return lines;
    var ut = [];
    lines.forEach(function (l) {
      var ny = map[norm(l.code)];
      if (!ny) { ut.push(l); return; }
      ny.forEach(function (n, i) { ut.push(linje(n[0], l.indent || 0, n[1], i === 0 && !n[1] ? l : null)); });
    });
    return ut;
  }
  function prosedyre(name, params, lines, kilde) {
    var ut = [{ code: "", indent: 0 }, linje("Procedure " + name + "(" + (params || "") + ")", 0)];
    lines.forEach(function (l) { ut.push(kilde ? linje(l.code, l.indent || 0, null, l) : l); });
    ut.forEach(function (l) { l.pkHjelper = true; });
    return ut;
  }
  /* → algoritmeobjekt, eller null når en hjelpeprosedyre mangler på siden */
  function variant(orig, spec, medAlgo) {
    if (!spec) return null;
    var base = spec.fraMed ? medAlgo : orig, lines;
    if (spec.linjer) lines = fraRader(spec.linjer);
    else if (spec.fraMed) lines = medAlgo.lines.map(function (l) { var k = linje(l.code.replace(KOMMENTAR, ""), l.indent, null, l); return k; });
    else lines = orig.lines.map(function (l) { return linje(l.code, l.indent || 0, null, l); });
    lines = erstatt(lines, spec.erstatt);
    var mangler = false;
    (spec.tillegg || []).forEach(function (k) {
      var a = IN.algos && IN.algos[k];
      if (!a || !a.lines) { mangler = true; return; }
      lines = lines.concat(prosedyre(a.name, a.params, a.lines, true));
    });
    if (mangler) return null;
    (spec.egne || []).forEach(function (p) { lines = lines.concat(prosedyre(p.name, p.params, fraRader(p.lines))); });
    return {
      name: spec.navn || base.name, params: spec.params != null ? spec.params : base.params,
      input: spec.input || base.input, output: spec.output || base.output, vardoc: base.vardoc, lines: lines
    };
  }

  /* ---------- Infoboksen under koden ---------- */
  function infoboks(b) {
    var D = data(), F = D.FORSIDE || {};
    var box = el("div", { class: "pk-info", role: "note" });
    box.appendChild(el("p", { class: "pk-info-lbl", text: "Pensumalgoritme: " + b.algos.join(" og ") }));
    if (b.hva) box.appendChild(el("p", { html: b.hva }));
    box.appendChild(el("p", { html: "<b>Det er lov.</b> Eksamensforsiden sier: «" + esc(F.sitat || "") + "» <span class=\"pk-kilde\">(" + esc(F.kilde || "") + ")</span>" }));
    box.appendChild(el("p", { html: "<b>Skriv input og output som kommentar</b> på kall-linja, slik den grønne linja i «Med pensumalgoritme» viser. Da ser sensor hva du kaller, og hva kallet gir deg." }));
    if (b.kjoretid) box.appendChild(el("p", { html: "<b>Kjøretid:</b> " + b.kjoretid }));
    if (b.merk) box.appendChild(el("p", { class: "pk-merk", html: b.merk }));
    if (b.utenGrunn) box.appendChild(el("p", { class: "pk-merk", html: b.utenGrunn }));
    if (b.side) box.appendChild(el("p", { class: "pk-lenke" }, [el("a", { href: b.side + "#pensum-regel", text: "Hele regelen og listen over pensumalgoritmer" })]));
    if (IN.symbolTips) IN.symbolTips(box);
    return box;
  }

  /* Kall-linjene (med kommentar) og hjelpeprosedyrene får egne klasser, så de syns i koden. */
  function merk(handle, algo) {
    // handle.lines har signaturlinja først, så algo.lines[i] er rad i + 2.
    algo.lines.forEach(function (l, i) {
      var row = handle.rowByNo(i + 2);
      if (!row) return;
      if (/\/\/ input:/.test(l.code)) row.classList.add("pk-kall");
      if (l.pkHjelper && l.code) row.classList.add("pk-hjelper");
    });
  }

  var antall = { blokker: 0, medBryter: 0 }, uid = 0;
  /* Pensumalgoritmer som «uten»-varianten skriver ut, men som siden ikke har lastet (f.eks. heapen på 02-sok). */
  var FIL = { buildMinHeap: "data-heap.js", bubbleDownMin: "data-heap.js", removeMin: "data-heap.js",
    mergeSort: "data-algos.js", merge: "data-algos.js", binarySearch: "data-algos.js" };
  function mangler(b) {
    var filer = [];
    ((b.uten && b.uten.tillegg) || []).forEach(function (k) {
      if (IN.algos && IN.algos[k]) return;
      var f = "assets/js/" + (FIL[k] || "data-grafer.js");
      if (filer.indexOf(f) < 0) filer.push(f);
    });
    return filer;
  }
  function blokk(box) {
    if (!box || box._pk || !box.parentNode) return;
    box._pk = true;
    if (box.closest(".pk")) return;
    var b = finn(box._pcAlgo, box);
    if (!b) return;
    css();
    var filer = mangler(b);
    if (filer.length && IN.loadScripts) {
      var ferdig = function () { bygg(box, b); };
      (b._last || (b._last = IN.loadScripts(filer))).then(ferdig, ferdig);
      return;
    }
    bygg(box, b);
  }
  function bygg(box, b) {
    if (!box.parentNode) return;
    var orig = box._pcAlgo;
    var med = variant(orig, b.med), uten = b.uten ? (b.uten.orig ? orig : variant(orig, b.uten, med)) : null;
    if (!med) return;
    var host = box.parentNode;
    var wrap = el("div", { class: "pk" });
    host.insertBefore(wrap, box);
    // Den opprinnelige blokka (og hintet under den) erstattes av variantene.
    var n = box.nextElementSibling;
    while (n && n.classList && (n.classList.contains("pc-notes-hint") || n.classList.contains("pc-notes"))) { var nx = n.nextElementSibling; n.remove(); n = nx; }
    box.remove();

    var id = "pk" + (++uid), start = uten && b.start === "uten" ? "uten" : "med";
    var vars = {};
    function lagVariant(navn, algo) {
      var v = el("div", { class: "pk-var pk-var-" + navn, id: id + "-" + navn, "data-variant": navn });
      var h = el("div");
      v.appendChild(h);
      wrap.appendChild(v);
      var handle = IN.pseudo.render(h, algo, { tooltips: false, pk: true });
      merk(handle, algo);
      vars[navn] = v;
    }
    if (uten) {
      var bar = el("div", { class: "pk-bar", role: "group", "aria-label": "Vis løsningen uten eller med pensumalgoritme" });
      var knapper = {};
      ["uten", "med"].forEach(function (navn) {
        knapper[navn] = el("button", { type: "button", class: "pk-btn", "data-v": navn, "aria-controls": id + "-" + navn,
          text: navn === "uten" ? "Uten pensumalgoritme" : "Med pensumalgoritme",
          onclick: function () { vis(navn); } });
        bar.appendChild(knapper[navn]);
      });
      wrap.appendChild(bar);
      lagVariant("uten", uten);
      lagVariant("med", med);
      var vis = function (navn) {
        ["uten", "med"].forEach(function (k) {
          vars[k].hidden = k !== navn;
          knapper[k].setAttribute("aria-pressed", k === navn ? "true" : "false");
        });
        wrap.setAttribute("data-vis", navn);
      };
      vis(start);
      antall.medBryter++;
    } else {
      lagVariant("med", med);
      wrap.setAttribute("data-vis", "med");
    }
    wrap.appendChild(infoboks(b));
    antall.blokker++;
  }

  /* ---------- Den grønne boksen ---------- */
  function liste(gr) {
    return el("div", { class: "pk-gruppe" }, [
      el("p", { class: "pk-gruppe-t" }, [el("a", { href: gr.side, text: gr.tittel })]),
      el("ul", { class: "pk-liste" }, gr.algos.map(function (a) {
        return el("li", { html: esc(a[0]) + ' <span class="pk-o">' + esc(a[1]) + "</span>" });
      }))
    ]);
  }
  function regel(host, fokus) {
    if (!host || host._pkRegel) return;
    host._pkRegel = true;
    css();
    var D = data(), F = D.FORSIDE || {}, E = D.EKSEMPEL || {};
    fokus = fokus || host.getAttribute("data-pensum-regel") || "";
    var tok = IN.pseudo && IN.pseudo.tokenize ? IN.pseudo.tokenize : esc;
    var box = el("section", { class: "pk-regel", id: "pensum-regel", "aria-labelledby": "pensum-regel-h" });
    box.appendChild(el("h2", { class: "pk-regel-h", id: "pensum-regel-h", text: "Du kan kalle pensumalgoritmer på eksamen" }));
    box.appendChild(el("p", { text: "Du trenger ikke skrive Dijkstra, et dybde-først søk eller Merge sort fra bunnen av hver gang. Fra H2023 står dette på forsiden av eksamenssettet:" }));
    box.appendChild(el("blockquote", { class: "pk-sitat" }, [
      el("p", { text: "«" + F.sitat + "»" }),
      el("p", { class: "pk-kilde", text: F.kilde })
    ]));
    box.appendChild(el("p", { html: "<b>Slik skriver du kallet:</b> gi resultatet et navn, og skriv input og output som en kommentar på samme linje. Ta med kostnaden i kjøretiden." }));
    box.appendChild(el("pre", { class: "pk-eks", html: tok(E.linje || "") }));
    if (E.kjoretid) box.appendChild(el("p", { text: E.kjoretid }));
    box.appendChild(el("p", { class: "pk-merk", text: "Ingen hjelpemidler er tillatt på eksamen, så navnet, hva algoritmen tar inn og gir tilbake, og kjøretiden må du kunne selv." }));

    var grupper = (D.LISTE || []).slice();
    var forst = grupper.filter(function (g) { return g.id === fokus; })[0];
    if (forst) box.appendChild(liste(forst));

    var mer = el("details", { class: "pk-mer" });
    mer.appendChild(el("summary", { text: forst ? "Hva sensor ser etter, unntakene og alle pensumalgoritmene" : "Hva sensor ser etter, unntakene og pensumalgoritmene" }));
    mer.appendChild(el("h3", { text: "Hva sensor ser etter" }));
    (D.SENSOR || []).forEach(function (s) {
      mer.appendChild(el("blockquote", { class: "pk-sitat" }, [el("p", { text: "«" + s.sitat + "»" }), el("p", { class: "pk-kilde", text: s.kilde })]));
    });
    mer.appendChild(el("p", { text: "Kommentaren med input og output er guidens anbefalte måte å vise dette på. Ingen kilde krever akkurat den formen. Det kildene krever, er at det kommer fram hva du kaller, hvorfor, og hva kallet gir deg." }));
    mer.appendChild(el("h3", { text: "«Med mindre noe annet er spesifisert»" }));
    var ul = el("ul", { class: "pk-unntak" });
    (D.UNNTAK || []).forEach(function (u) {
      ul.appendChild(el("li", { html: (u.sitat ? "«" + esc(u.sitat) + "» <span class=\"pk-kilde\">(" + esc(u.kilde) + ")</span> " : "") + esc(u.tekst || "") }));
    });
    mer.appendChild(ul);
    mer.appendChild(el("p", { text: "Forsidene i H2021 og H2022 hadde ikke setningen om pensumalgoritmer, men sensor godtok likevel kall på DFSVisit i H2022 (sitatet over)." }));
    mer.appendChild(el("h3", { text: forst ? "Alle pensumalgoritmene" : "Pensumalgoritmene" }));
    mer.appendChild(el("p", { class: "pk-merk", text: "Guidens oversikt over algoritmene kurset gjennomgår, med kjøretid i verste tilfelle der ikke annet står. Den er ikke en offisiell liste fra emnet." }));
    var rutenett = el("div", { class: "pk-grupper" });
    grupper.forEach(function (g) { if (g !== forst) rutenett.appendChild(liste(g)); });
    mer.appendChild(rutenett);
    if (D.IKKE_PENSUM) mer.appendChild(el("p", { class: "pk-merk", text: D.IKKE_PENSUM }));
    mer.appendChild(el("p", { text: "I løsningene på eksamensoppgavene har kodeblokkene som kan bruke en pensumalgoritme, en bryter: «Uten pensumalgoritme» og «Med pensumalgoritme»." }));
    box.appendChild(mer);
    host.appendChild(box);
    if (IN.symbolTips) IN.symbolTips(box);
  }

  function regelAlle() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-pensum-regel]"), function (h) {
      try { regel(h); } catch (e) { if (window.console) console.error("[pensum-kall]", e); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", regelAlle);
  else regelAlle();

  IN.pensumKall = { blokk: blokk, regel: regel, finn: finn, dekning: function () { return { blokker: antall.blokker, medBryter: antall.medBryter }; } };
})();
