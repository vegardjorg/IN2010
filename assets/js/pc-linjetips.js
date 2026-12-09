/* ============================================================
   IN2010 guide · pc-linjetips.js
   Linjetips på pseudokoden i eksamensløsningene (fanen «Løsning»): hold over, fokuser (Tab)
   eller trykk på en linje. Tipset står i den felles boksen #pc-tip (IN.tips i core.js), så det
   virker likt i lyst og mørkt tema og på mobil (trykk viser, nytt trykk, trykk utenfor eller
   Escape lukker). Klikk viser i tillegg hele linjeforklaringen under koden, som før.

   Lastes ved behov av pseudocode.js (sammen med pc-linjetips-data.js) første gang en løsning
   med pseudokode tegnes. Ingen kostnad på sider uten slike løsninger.

   Tipsteksten for en linje (ren tekst, hver del på egen linje):
     1. hva linja gjør i akkurat denne oppgaven: OPPG i datafila, ellers algoritmens egen
        linjeforklaring (nivået øverst på siden), ellers ingenting
     2. «Definisjon: …» og «Eksempel: …» fra den felles ordboka (DEF/REGLER), høyst to definisjoner
     3. «Hvorfor …?» når linja har en grenseforklaring, ellers en felles forklaring på 0 to X − 1

   IN.pcLinjeTips.start(root)  tipser alle løsningsblokker under root og følger med på nye
   IN.pcLinjeTips.blokk(box)   én blokk (pseudocode.js sender nye blokker hit)
   IN.pcLinjeTips.dekning()    { blokker, linjer, medTips } for testing
   Av: render-flagget linjetips: false (klassen pc-ingen-linjetips) eller data-bt-off rundt blokka.
   Klassisk script. Lastes etter core.js (IN.tips) og pc-linjetips-data.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var D = IN.PC_LINJETIPS || { DEF: {}, REGLER: [], OPPG: {} };

  var OMRADE = ".et-pf-ours";                 // fanen «Løsning» i eksamenskortene
  var IKKE = ".pc-ingen-linjetips, .interactive";
  var LOKKE = { forTo: 1, forDownTo: 1, forIn: 1, forV: 1, naboer: 1, alleKanter: 1, repeat: 1, whileTom: 1, whileL: 1 };
  var UTELUKKER = { liste: ["bøtte"], retur: ["basis", "jaNei"], nullSjekk: ["basis"] };
  var MAKS_EKS = 560;                          // eksempelet droppes når tipset ellers blir for langt

  function norm(s) { return String(s || "").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }
  var ENT = { amp: "&", lt: "<", gt: ">", quot: "\"", nbsp: " ", "#39": "'" };
  function ren(html) {
    return norm(String(html || "").replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|nbsp|#39);/g, function (m, k) { return ENT[k]; }));
  }
  function nivaa() { return IN.level && IN.level.get ? IN.level.get() : "normal"; }
  function pick(v) { return IN.level && IN.level.pick ? IN.level.pick(v, nivaa()) : (v && (v.normal || v.eli5 || v.teknisk)) || ""; }
  function forste(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  /* «Den gir tilbake: …» uten dobbelt verb, og uten å gjøre A om til a */
  function utTekst(o) {
    o = o.replace(/^returner(er)? /i, "");
    var m = /^ingenting\s*[–—:,-]\s*/i.exec(o);
    if (m) return punktum("Den gir ingenting tilbake, men " + forste(o.slice(m[0].length)));
    if (/^(skriver|frigjør)\b/i.test(o)) return punktum("Den " + forste(o));
    if (/^[A-ZÆØÅ](?![a-zæøå])/.test(o)) return "Den gir tilbake: " + punktum(o);
    return "Den gir tilbake: " + punktum(forste(o));
  }
  function punktum(s) { return /[.!?:]$/.test(s) ? s : s + "."; }

  /* ---------- Blokka som helhet ---------- */
  function procNavn(kode) { var m = /^Procedure\s+([A-Za-z]\w*)/.exec(kode); return m ? m[1] : null; }
  function kontekstFor(algo, lines) {
    var tekst = lines.map(function (l) { return l.code; }).join("\n");
    var procs = {};
    lines.forEach(function (l) { var p = procNavn(l.code); if (p) procs[p] = 1; });
    var params = (algo && algo.params) || "";
    return {
      tekst: tekst, procs: procs,
      pk: /priority queue|PriorityQueue|RemoveMin|removeMin|RemoveMax|Q\.small|Heap\(/.test(tekst),
      uBundet: /\bu\b/.test(params) || /(^|\n)u ← |for u ∈ |\(p, u\) ← /.test(tekst) || /Procedure \w+\([^)]*\bu\b/.test(tekst)
    };
  }

  /* Kaller linja prosedyren den står i (rekursjon), eller en annen prosedyre i samme blokk? */
  function kall(kode, proc, procs) {
    var ut = { selv: false, annen: null };
    Object.keys(procs).forEach(function (p) {
      if (new RegExp("\\b" + p + "\\(").test(kode)) { if (p === proc) ut.selv = true; else ut.annen = p; }
    });
    return ut;
  }

  function definisjoner(kode, ctx, ekstra) {
    var valgt = [];
    function har(k) { return valgt.indexOf(k) >= 0; }
    function legg(k) {
      if (!k || har(k) || !D.DEF[k] || valgt.length >= 2) return;
      if (LOKKE[k] && valgt.some(function (x) { return LOKKE[x]; })) return;
      if ((UTELUKKER[k] || []).some(har)) return;
      valgt.push(k);
    }
    (ekstra || []).forEach(legg);
    for (var i = 0; i < D.REGLER.length && valgt.length < 2; i++) {
      var r = D.REGLER[i];
      if (r[0].test(kode) && (!r[2] || r[2](ctx, kode))) legg(r[1]);
    }
    return valgt;
  }

  /* Felles grenseforklaring for «0 to X − 1» når linja ikke har en egen. */
  function grenseGenerell(kode) {
    var m = /\b0 to (.+?) − 1 do$/.exec(kode);
    if (!m) return "";
    var x = m[1];
    return "Hvorfor " + x + " − 1? Vi teller fra 0, så " + x + " runder slutter på " + x + " − 1. «to» tar med sluttverdien, så «to " + x + "» ville gitt én runde for mye.";
  }
  function grenseTekst(g) {
    if (!g) return "";
    var a = typeof g.a === "string" ? g.a : pick(g.a);
    return a ? ren(g.q) + " " + ren(a) : "";
  }

  function procTekst(algo, l, navn) {
    if (navn && algo && navn !== algo.name) return "Her starter hjelpeprosedyren " + navn + ". Linjene under hører til den.";
    var s = "Signaturen: prosedyren " + (algo.name || "") + " og det den tar inn" + (algo.params ? " (" + algo.params + ")" : "") + ".";
    if (algo.output) s += " " + utTekst(ren(algo.output));
    return s;
  }

  /* Tipset for én linje. → { tekst, kilde } | null */
  function lagTips(algo, l, forst, ctx, proc) {
    var kode = norm(l.code);
    if (!kode) return null;
    var oppg = (D.OPPG[proc] && D.OPPG[proc][kode]) || (algo && D.OPPG[algo.name] && D.OPPG[algo.name][kode]) || null;
    if (typeof oppg === "string") oppg = { tekst: oppg };
    var navn = procNavn(kode);
    var kontekst = "", kilde = [];
    if (oppg && oppg.tekst) { kontekst = oppg.tekst; kilde.push("oppg"); }
    else if (navn) { kontekst = procTekst(algo, l, navn); kilde.push("proc"); }
    else {
      var e = pick({ eli5: l.eli5, normal: l.normal, teknisk: l.teknisk });
      if (e) { kontekst = ren(e); kilde.push("algo"); }
    }
    var defs = [];
    if (!navn && !(oppg && oppg.def === false)) {
      var ekstra = [];
      if (oppg && oppg.def) ekstra.push(oppg.def);
      var k = kall(kode, proc, ctx.procs);
      if (k.selv) ekstra.push(/\.(left|right|parent)\b/.test(kode) || !/\bE\b|visited/.test(ctx.tekst) ? "rekursjon" : "rekursjonGraf");
      else if (k.annen) ekstra.push("hjelper");
      // Basistilfellet: første linje i en rekursiv prosedyre, eller en null-sjekk som returnerer
      else if (ctx.rekursive[proc] && /^if .* then return\b/.test(kode) && (forst || /= null then return\b/.test(kode))) ekstra.push("basis");
      defs = definisjoner(kode, ctx, ekstra);
    }
    var grense = grenseTekst(l.grense) || grenseGenerell(kode);
    if (!kontekst && !defs.length && !grense) return null;
    var deler = [];
    if (kontekst) deler.push(punktum(kontekst));
    var eks = (oppg && oppg.eks) || null;
    defs.forEach(function (d) {
      deler.push("Definisjon: " + D.DEF[d].def);
      var dd = D.DEF[d];
      if (!eks && dd.eks && (!dd.eksHvis || dd.eksHvis.test(kode))) eks = dd.eks;
    });
    if (defs.length) kilde.push("def");
    if (grense) { deler.push(grense); kilde.push("grense"); }
    // Tankestrek som skilletegn i eldre forklaringstekster blir kolon i tipset
    var tekst = deler.join("\n").replace(/ [–—] /g, ": ");
    if (eks && tekst.length + eks.length < MAKS_EKS) tekst += "\nEksempel: " + eks;
    return { tekst: tekst, kilde: kilde.join(" ") };
  }

  /* ---------- Én blokk ---------- */
  function radTekst(row) { var t = row.querySelector(".pc-txt"); return norm(t ? t.textContent : ""); }
  var behandlet = [];

  function blokk(box) {
    if (!box || !box.classList || !box.classList.contains("pseudo")) return;
    if (!box.closest(OMRADE) || box.matches(IKKE) || box.closest("[data-bt-off]")) return;
    var rows = box.querySelectorAll(".pc-line");
    var sig = nivaa() + "|" + Array.prototype.map.call(rows, radTekst).join("\n");
    if (box._pcltSig === sig) return;
    box._pcltSig = sig;
    var algo = box._pcAlgo || null;
    var lines = box._pcLines || Array.prototype.map.call(rows, function (r) { return { code: radTekst(r) }; });
    if (lines.length !== rows.length) lines = Array.prototype.map.call(rows, function (r) { return { code: radTekst(r) }; });
    var ctx = kontekstFor(algo, lines);
    // Hvilke prosedyrer kaller seg selv? (basistilfellet kjennes på at det står før første rekursive kall)
    ctx.rekursive = {};
    var proc = algo ? algo.name : null;
    lines.forEach(function (l) {
      var p = procNavn(l.code); if (p) { proc = p; return; }
      if (proc && kall(norm(l.code), proc, ctx.procs).selv) ctx.rekursive[proc] = 1;
    });
    if (algo && algo.name) ctx.procs[algo.name] = 1;
    proc = algo ? algo.name : null;
    var n = 0, forst = false;
    Array.prototype.forEach.call(rows, function (row, i) {
      var l = lines[i], kode = norm(l.code), p = procNavn(kode);
      if (p) { proc = p; forst = true; }
      var t = null;
      try { t = lagTips(algo, l, !p && forst, ctx, proc); } catch (e) { if (window.console) console.error("[pc-linjetips]", e); }
      if (!p && kode) forst = false;
      if (t) {
        row.setAttribute("data-tip", t.tekst);
        row.setAttribute("data-tip-linjer", "");
        row.setAttribute("data-pclt", t.kilde);
        n++;
      } else {
        row.removeAttribute("data-tip"); row.removeAttribute("data-pclt");
      }
    });
    if (!n) return;
    box.classList.add("har-linjetips");
    hint(box);
    if (IN.tips) IN.tips(box);
    if (behandlet.indexOf(box) < 0) behandlet.push(box);
  }

  // Hintet under koden (fra linjeforklaringen i pseudocode.js) sier nå at linjene har tips.
  function hint(box) {
    var h = box.nextElementSibling;
    if (h && h.classList.contains("pc-lt-hint")) return;
    var txt = "Hold over, fokuser eller trykk på en kodelinje for et kort tips.";
    if (h && h.classList.contains("pc-notes-hint")) { h.textContent = txt + " Klikk for hele forklaringen under koden."; return; }
    if (box.parentNode) {
      var p = document.createElement("p");
      p.className = "pc-notes-hint pc-lt-hint";
      p.textContent = txt;
      box.parentNode.insertBefore(p, box.nextSibling);
    }
  }

  function bruk(root) {
    root = root || document;
    var boxes = root.nodeType === 1 && root.classList.contains("pseudo") ? [root] : root.querySelectorAll(OMRADE + " .pseudo");
    Array.prototype.forEach.call(boxes, function (b) {
      try { blokk(b); } catch (e) { if (window.console) console.error("[pc-linjetips]", e); }
    });
  }

  /* Vakta ser bare på det som er nytt eller endret: blokker i lagt-til-noder og blokka en endring skjer inni.
     Hele siden skannes ikke på nytt (stegspillerne tegner om ved hvert steg). Blokker med uendret tekst
     hoppes over (_pcltSig), og egne endringer kastes med takeRecords. */
  function start(root) {
    root = root || document.body;
    bruk(root);
    if (!window.MutationObserver || root._pcltObs) return;
    var obs = new MutationObserver(function (recs) {
      var blokker = [];
      function legg(b) { if (b && blokker.indexOf(b) < 0) blokker.push(b); }
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i], t = r.target && r.target.nodeType === 1 ? r.target : null;
        if (t && t.closest) legg(t.closest(".pseudo"));
        for (var j = 0; j < r.addedNodes.length; j++) {
          var nd = r.addedNodes[j];
          if (nd.nodeType !== 1) continue;
          if (nd.classList.contains("pseudo")) legg(nd);
          else if (nd.getElementsByClassName("pseudo").length) Array.prototype.forEach.call(nd.getElementsByClassName("pseudo"), legg);
        }
      }
      blokker.forEach(function (b) {
        if (!b.isConnected) return;
        try { blokk(b); } catch (e) { if (window.console) console.error("[pc-linjetips]", e); }
      });
      obs.takeRecords();
    });
    obs.observe(root, { childList: true, subtree: true });
    root._pcltObs = obs;
  }

  // Nytt nivå øverst på siden: algoritmens linjeforklaring finnes på tre nivåer, så tipsene lages på nytt.
  if (IN.level && IN.level.onChange) IN.level.onChange(function () {
    behandlet = behandlet.filter(function (b) { return b.isConnected; });
    behandlet.forEach(function (b) { try { blokk(b); } catch (e) {} });
  });
  // Escape lukker linjetipset (IN.tips lukker ellers på blur, klikk utenfor og scroll).
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var tip = document.getElementById("pc-tip"), st = IN.tips && IN.tips._st;
    if (tip && !tip.hidden && st && st.current && st.current.hasAttribute("data-pclt")) { tip.hidden = true; st.current = null; }
  });

  function dekning(root) {
    var boxes = (root || document).querySelectorAll(OMRADE + " .pseudo:not(.interactive)"), linjer = 0, med = 0, b = 0;
    Array.prototype.forEach.call(boxes, function (box) {
      b++;
      Array.prototype.forEach.call(box.querySelectorAll(".pc-line"), function (r) { if (radTekst(r)) { linjer++; if (r.hasAttribute("data-pclt")) med++; } });
    });
    return { blokker: b, linjer: linjer, medTips: med };
  }

  IN.pcLinjeTips = { blokk: blokk, bruk: bruk, start: start, dekning: dekning, lagTips: lagTips };
})();
