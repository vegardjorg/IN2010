/* ============================================================
   IN2010 guide · pensum-kall.js
   «Uten pensumalgoritme / Med pensumalgoritme» på løsninger som kan bruke en pensumalgoritme,
   og den grønne boksen med regelen på algoritmesidene.

   IN.pensumKall.blokk(box)   en pseudokodeblokk i fanen «Løsning» (.et-pf-ours). pseudocode.js sender
                              blokkene hit (og laster denne fila ved behov). Blokker som står i
                              IN.PENSUM_KALL.BLOKKER, får bryter og infoboks; resten røres ikke.
   IN.pensumKall.regel(host)  den grønne boksen. Fylles automatisk i alle [data-pensum-regel]
                              (verdien er gruppa som vises først: grafer, sortering, sok, heap, traer).
   IN.pensumKall.fullskjerm(src)  bryter + varianter + infoboks til kodepanelet i stegspillerens fullskjerm
                              (stepplayer.js), når demoens kode er samme løsning som en blokk med bryter. Se under.
   IN.pensumKall.velg(b, navn)   bytt variant; alle bryterne for samme blokk (siden og fullskjerm) følger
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

    var id = "pk" + (++uid), start = uten && (b._vis || b.start) === "uten" ? "uten" : "med";
    wrap._pkB = b;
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
          onclick: function () { velg(b, navn); } });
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
      (b._lyttere || (b._lyttere = [])).push(function (navn) { if (wrap.isConnected) vis(navn); });
      antall.medBryter++;
    } else {
      lagVariant("med", med);
      wrap.setAttribute("data-vis", "med");
    }
    wrap.appendChild(infoboks(b));
    antall.blokker++;
  }

  /* Valgt variant deles av alle bryterne for samme blokk: bryteren under «Løsning» og den i fullskjerm. */
  function velg(b, navn) {
    if (navn !== "uten" && navn !== "med") return;
    b._vis = navn;
    (b._lyttere || []).forEach(function (f) { try { f(navn); } catch (e) { if (window.console) console.error("[pensum-kall]", e); } });
  }

  /* ---------- I stegspillerens fullskjerm ----------
     Demoen i et eksamenskort går ofte gjennom nøyaktig den løsningskoden som har bryteren under «Løsning».
     fullskjerm(src) (src = demoens .pseudo) gir da { el, rader(), av() } eller null:
       el      bryteren, begge variantene og infoboksen, klar til kodepanelet (kopier til å lese, uten fokusrader)
       rader() kodelinjene i synlig variant som følger demoen, eller null når varianten er en annen kode
               (f.eks. «Med pensumalgoritme» som bytter hele løsningen); da står en merknad under bryteren
       av()    slutt å lytte (når fullskjerm lukkes)
     Mangler filer (hjelpeprosedyrer på siden), gis { laster: Promise } i stedet; prøv igjen når den er ferdig. */
  function samme(a, v) {
    // v følger a linje for linje: samme navn og parametre, og a sine linjer står først i v (kommentaren på kall-linja teller ikke)
    if (!a || !v || a.name !== v.name || String(a.params || "") !== String(v.params || "")) return false;
    var al = a.lines || [], vl = v.lines || [];
    if (vl.length < al.length) return false;
    for (var i = 0; i < al.length; i++) {
      if (norm(al[i].code) !== norm(String(vl[i].code).replace(KOMMENTAR, ""))) return false;
      if ((al[i].indent || 0) !== (vl[i].indent || 0)) return false;
    }
    return true;
  }
  function fullskjerm(src) {
    if (!src || !src._pcAlgo || src.closest(".et-pf-ours")) return null;
    var pk = src.closest(".pk"), b = pk ? pk._pkB : (src.closest("details.examtask[data-key]") ? finn(src._pcAlgo, src) : null);
    if (!b) return null;
    var filer = mangler(b);
    if (filer.length) return IN.loadScripts ? { laster: (b._last || (b._last = IN.loadScripts(filer))) } : null;
    var orig = src._pcAlgo;
    var med = variant(orig, b.med), uten = b.uten ? (b.uten.orig ? orig : variant(orig, b.uten, med)) : null;
    if (!med) return null;
    css();
    var navn = { uten: "Uten pensumalgoritme", med: "Med pensumalgoritme" };
    var box = el("div", { class: "pk pk-fs" }), vars = {}, knapper = {}, folger = {};
    var merknad = el("p", { class: "pk-fs-merk", role: "status" });
    function lag(k, algo) {
      var v = el("div", { class: "pk-var pk-var-" + k, "data-variant": k }), h = el("div");
      v.appendChild(h);
      box.appendChild(v);
      var handle = IN.pseudo.render(h, algo, { tooltips: false, pk: true, linjetips: false });
      merk(handle, algo);
      // Bare til å lese: ingen klikkbare rader, ingen forklaringspanel under koden
      Array.prototype.forEach.call(v.querySelectorAll(".pc-notes-hint, .pc-notes"), function (n) { n.remove(); });
      Array.prototype.forEach.call(v.querySelectorAll(".pseudo"), function (p) { p.classList.remove("pc-clickable", "har-linjetips"); });
      Array.prototype.forEach.call(v.querySelectorAll("[tabindex],[role],[id]"), function (n) {
        n.removeAttribute("tabindex"); n.removeAttribute("role"); n.removeAttribute("id");
        if (n.classList.contains("pc-line")) n.removeAttribute("aria-label");
      });
      vars[k] = v;
      folger[k] = samme(orig, algo);
    }
    var vis = function () {};
    if (uten) {
      var bar = el("div", { class: "pk-bar", role: "group", "aria-label": "Vis løsningen uten eller med pensumalgoritme" });
      ["uten", "med"].forEach(function (k) {
        knapper[k] = el("button", { type: "button", class: "pk-btn", "data-v": k, text: navn[k], onclick: function () { velg(b, k); } });
        bar.appendChild(knapper[k]);
      });
      box.appendChild(bar);
      box.appendChild(merknad);
      lag("uten", uten);
      lag("med", med);
    } else lag("med", med);
    if (!folger.med && !(uten && folger.uten)) return null;   // demoen følger ingen av variantene: ikke samme kode
    box.appendChild(infoboks(b));
    var naa = uten && (b._vis || b.start) === "uten" ? "uten" : "med", varsle = null;
    vis = function (k) {
      if (!vars[k]) return;
      naa = k;
      Object.keys(vars).forEach(function (n) {
        vars[n].hidden = n !== k;
        if (knapper[n]) knapper[n].setAttribute("aria-pressed", n === k ? "true" : "false");
      });
      box.setAttribute("data-vis", k);
      var annen = k === "uten" ? "med" : "uten";
      merknad.hidden = folger[k] || !folger[annen];
      merknad.textContent = merknad.hidden ? "" : "Demoen går gjennom koden i «" + navn[annen] + "». Bytt tilbake for å følge stegene i koden.";
    };
    vis(naa);
    var lytter = function (k) { vis(k); if (varsle) varsle(k); };
    (b._lyttere || (b._lyttere = [])).push(lytter);
    return {
      el: box,
      rader: function () { return folger[naa] ? vars[naa].querySelectorAll(".pc-line") : null; },
      vedBytte: function (fn) { varsle = fn; },
      av: function () { var i = (b._lyttere || []).indexOf(lytter); if (i >= 0) b._lyttere.splice(i, 1); }
    };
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
  /* Sidens egne pensumalgoritmer. På smal skjerm (≤ 760 px, pensum-kall.css) ligger listen bak «Vis mer»,
     så den grønne boksen blir kort; på bred skjerm er knappen skjult og listen alltid synlig. */
  function egne(gr) {
    var wrap = el("div", { class: "pk-egne" }), lst = liste(gr), lid = "pk-egne-" + (gr.id || "liste");
    lst.id = lid;
    var knapp = el("button", { type: "button", class: "pk-vis-mer", "aria-expanded": "false", "aria-controls": lid });
    function tegn(apen) {
      wrap.classList.toggle("pk-apen", apen);
      knapp.setAttribute("aria-expanded", apen ? "true" : "false");
      knapp.textContent = apen ? "Vis mindre" : "Vis mer: pensumalgoritmene for " + gr.tittel.toLowerCase();
    }
    knapp.addEventListener("click", function () { tegn(!wrap.classList.contains("pk-apen")); });
    tegn(false);
    wrap.appendChild(knapp);
    wrap.appendChild(lst);
    return wrap;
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
    if (forst) box.appendChild(egne(forst));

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

  IN.pensumKall = { blokk: blokk, regel: regel, finn: finn, fullskjerm: fullskjerm, velg: velg, dekning: function () { return { blokker: antall.blokker, medBryter: antall.medBryter }; } };
})();
