/* ============================================================
   IN2010 guide · pensum-dra.js
   Drillen «Pensumalgoritmer: hvor kalles de?» (fanen på pugg.html).
   Hver oppgave: oppgaveteksten (ordrett, med kilde), foreslått løsning i pseudokode der kallet på
   pensumalgoritmen er et tomt felt, og tre valg (ett riktig). Flere kall gir flere felt.
   Studenten drar et valg ned i feltet (mus og touch med Pointer Events), eller trykker på valget og så
   på feltet (også med tastatur: Tab til valget, Enter/Mellomrom, Tab til feltet, Enter; Esc angrer).
   Riktig: hvorfor, «Dette må med» og «Kjøretid steg for steg». Galt: hvorfor akkurat det valget ikke passer.

   IN.pensumDra(host)  bygger drillen i host.
   Data: IN.PENSUM_DRA (data-pensum-dra.js), IN.PENSUM_DRA_KODE (data-pensum-dra-kode.js, generert av
   tools/lag-pensum-dra.js fra pensum-kall-data.js og løsningene), IN.PENSUM_KALL (regelen).
   Koden tegnes med IN.pseudo.render. Fremdrift: localStorage in2010:pensumdra:v1 og IN.progress («dra»).
   Klassisk script. CSS: assets/css/pensum-dra.css.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  if (IN.pensumDra) return;
  var el = IN.el;
  var KEY = "in2010:pensumdra:v1";
  var KOMMENTAR = /\s*\/\/ input:.*$/;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function last() { try { var o = JSON.parse(IN.store.get(KEY, "{}")); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function lagre(o) { IN.store.set(KEY, JSON.stringify(o)); }
  function stokk(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* «// input: X; output: Y» → { input, output } */
  function io(code) {
    var m = String(code).match(/\/\/ input:\s*(.*?);\s*output:\s*(.*)$/);
    return m ? { input: m[1], output: m[2] } : { input: "", output: "" };
  }
  function hvorforFor(valg, j) { return typeof valg.hvorfor === "string" ? valg.hvorfor : (valg.hvorfor && valg.hvorfor[j]) || ""; }

  IN.pensumDra = function (host) {
    if (!host || host._pd) return;
    host._pd = true;
    var D = IN.PENSUM_DRA, K = IN.PENSUM_DRA_KODE, PK = IN.PENSUM_KALL || {};
    if (!D || !K || !IN.pseudo) { host.appendChild(el("p", { text: "Drillen kunne ikke lastes." })); return; }
    var OPP = D.OPPGAVER.filter(function (o) { return K[o.blokk] && K[o.blokk].algo; });
    var N = OPP.length;
    var state = last();
    var idx = Math.min(Math.max(0, +(state._i || 0)), N - 1);

    /* ---------- Ramme: intro, regel, fremdrift ---------- */
    var root = el("div", { class: "pd" });
    root.appendChild(el("div", { class: "pd-intro" }, [
      el("p", { html: "Her er eksamensoppgaver der løsningen kan <b>kalle en pensumalgoritme</b>. Kallet i den foreslåtte løsningen er borte. Dra riktig algoritme ned i det tomme feltet i koden, eller trykk på et valg og så på feltet." }),
      el("p", { class: "pd-liten", text: "På eksamen har du ingen notater. Dette er øving: navnet, hva algoritmen tar inn og gir tilbake, og kjøretiden må du kunne selv." })
    ]));
    root.appendChild(regelBoks());

    var topp = el("div", { class: "pd-topp" });
    var status = el("p", { class: "pd-status", "aria-live": "polite" });
    var velger = el("select", { class: "pd-velg", "aria-label": "Velg oppgave" });
    topp.appendChild(status);
    topp.appendChild(velger);
    root.appendChild(topp);
    var bar = el("div", { class: "pd-bar", "aria-hidden": "true" }, [el("span")]);
    root.appendChild(bar);

    var kort = el("div", { class: "pd-kort" });
    root.appendChild(kort);

    var nav = el("div", { class: "pd-nav" });
    var bForr = el("button", { type: "button", class: "btn", text: "‹ Forrige", onclick: function () { gaa(idx - 1); } });
    var bNeste = el("button", { type: "button", class: "btn", text: "Neste ›", onclick: function () { gaa(idx + 1); } });
    var bNull = el("button", { type: "button", class: "btn pd-null", text: "↺ Nullstill alle", onclick: function () {
      if (!window.confirm || window.confirm("Nullstille fremdriften i alle oppgavene?")) { state = {}; lagre(state); rapporter(); gaa(0); }
    } });
    nav.appendChild(bForr); nav.appendChild(bNeste); nav.appendChild(bNull);
    root.appendChild(nav);
    host.appendChild(root);

    velger.addEventListener("change", function () { gaa(+velger.value); });

    function antallLost() { return OPP.filter(function (o) { return state[o.id] && state[o.id].ok; }).length; }
    function oppdaterTopp() {
      var n = antallLost();
      status.innerHTML = "<b>" + n + "</b> av " + N + " oppgaver riktig";
      bar.firstChild.style.width = (N ? Math.round(100 * n / N) : 0) + "%";
      velger.innerHTML = "";
      OPP.forEach(function (o, i) {
        var s = state[o.id];
        velger.appendChild(el("option", { value: String(i), text: (s && s.ok ? "✓ " : "") + (i + 1) + ". " + o.tittel + " (" + kortKilde(o) + ")" }));
      });
      velger.value = String(idx);
      bForr.disabled = idx <= 0;
      bNeste.disabled = idx >= N - 1;
    }
    function rapporter() {
      if (IN.progress && IN.progress.solved) IN.progress.solved("dra", "pensum-kall", antallLost(), N);
    }
    function gaa(i) {
      idx = Math.min(Math.max(0, i), N - 1);
      state._i = idx; lagre(state);
      tegn();
    }

    /* ---------- Én oppgave ---------- */
    var valgt = null;          // valget som er plukket opp (tastatur/trykk)
    var felter = [];           // [{ knapp, speil: [], f, j, linje }]
    var cur = null;            // { o, kode, losning: [valg-id per felt] }
    var live, svarBoks, valgRad;

    function tegn() {
      oppdaterTopp();
      valgt = null; felter = [];
      kort.innerHTML = "";
      var o = OPP[idx], kode = K[o.blokk].algo;
      var lagret = (state[o.id] && state[o.id].felt) || [];
      cur = { o: o, kode: kode, plassert: o.felt.map(function (f, j) { return lagret[j] === f.riktig ? f.riktig : null; }) };

      kort.appendChild(el("h3", { class: "pd-tittel", text: (idx + 1) + ". " + o.tittel }));
      var q = el("blockquote", { class: "pd-oppg" });
      o.tekst.forEach(function (h) { q.appendChild(el("div", { html: h })); });
      q.appendChild(el("p", { class: "pd-kilde", text: /^Egenlaget/.test(o.kilde) ? o.kilde : "Oppgavetekst: " + o.kilde + " (ordrett, «…» er utelatt tekst)" }));
      kort.appendChild(q);

      kort.appendChild(el("p", { class: "pd-lbl", text: "Foreslått løsning" }));
      var kodeHost = el("div", { class: "pd-kode" });
      kort.appendChild(kodeHost);
      tegnKode(kodeHost);

      kort.appendChild(el("p", { class: "pd-lbl", id: "pd-valg-lbl", text: o.felt.length > 1 ? "Valg (dra til feltene, et valg kan brukes flere ganger)" : "Valg (dra til feltet)" }));
      valgRad = el("div", { class: "pd-valg", role: "group", "aria-labelledby": "pd-valg-lbl" });
      stokk(o.valg).forEach(function (v) { valgRad.appendChild(lagBrikke(v)); });
      kort.appendChild(valgRad);
      kort.appendChild(el("p", { class: "pd-hjelp", text: "Tastatur: Tab til et valg og trykk Enter, Tab videre til feltet i koden og trykk Enter. Esc angrer." }));

      live = el("div", { class: "pd-live", "aria-live": "polite", role: "status" });
      kort.appendChild(live);
      svarBoks = el("div", { class: "pd-svar" });
      kort.appendChild(svarBoks);
      oppdaterFelt();
      if (ferdig()) visRiktig(false);
      if (IN.symbolTips) IN.symbolTips(kort);
    }

    function tegnKode(kodeHost) {
      var o = cur.o, kode = cur.kode;
      // Finn kall-linja for hvert felt (i rekkefølge), og bytt navnet ut med en plassholder.
      var linjer = kode.lines.map(function (l) { return { indent: l[0], code: l[1] }; });
      var brukt = {};
      var kallLinje = o.felt.map(function (f) {
        for (var i = 0; i < linjer.length; i++) {
          if (brukt[i] || linjer[i].code.indexOf("// input:") < 0) continue;
          var uten = linjer[i].code.replace(KOMMENTAR, "");
          if (uten.indexOf(f.kall + "(") >= 0) { brukt[i] = true; return i; }
        }
        return -1;
      });
      var kommentarer = {};
      linjer.forEach(function (l, i) {
        var j = kallLinje.indexOf(i);
        if (j >= 0) {
          kommentarer[i] = l.code.match(KOMMENTAR)[0];
          l.code = l.code.replace(KOMMENTAR, "").replace(o.felt[j].kall + "(", "⟦" + j + "⟧(");
        } else {
          // Navnet står også andre steder (f.eks. «if TopSort gave the error …»): speil feltet der.
          o.felt.forEach(function (f, fj) {
            var re = new RegExp("\\b" + f.kall + "\\b", "g");
            if (o.felt.slice(0, fj).some(function (g) { return g.kall === f.kall; })) return;
            l.code = l.code.replace(re, "⟦=" + fj + "⟧");
          });
        }
      });
      var algo = { name: kode.name, params: kode.params, input: kode.input, output: kode.output, lines: linjer };
      var handle = IN.pseudo.render(kodeHost, algo, { tooltips: false, pk: true, linjetips: false });
      // Bytt plassholderne ut med felt.
      var txt = kodeHost.querySelectorAll(".pc-txt");
      Array.prototype.forEach.call(txt, function (t) { erstattPlass(t); });
      felter.forEach(function (fe) {
        var row = handle.rowByNo(fe.linje + 2);
        if (row) { row.classList.add("pd-kall-rad"); fe.rad = row; fe.kommentar = kommentarer[fe.linje]; }
      });
      function erstattPlass(node) {
        var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), tn, liste = [];
        while ((tn = walker.nextNode())) liste.push(tn);
        liste.forEach(function (t) {
          var m;
          while ((m = /⟦(=?)(\d+)⟧/.exec(t.nodeValue))) {
            var etter = t.splitText(m.index);
            t = etter.splitText(m[0].length);
            var j = +m[2], ny;
            if (m[1]) {
              ny = el("span", { class: "pd-speil", "data-felt": String(j), "aria-label": "samme algoritme som felt " + (j + 1) });
              (felter[j] = felter[j] || { speil: [] }).speil.push(ny);
            } else {
              ny = lagFelt(j, kallLinje[j]);
            }
            etter.parentNode.replaceChild(ny, etter);
          }
        });
      }
    }

    function lagFelt(j, linje) {
      var fe = felter[j] = felter[j] || { speil: [] };
      fe.j = j; fe.f = cur.o.felt[j]; fe.linje = linje;
      var b = el("button", { type: "button", class: "pd-felt", "data-felt": String(j) });
      b.addEventListener("click", function () { slippPaa(j); });
      b.addEventListener("keydown", function (e) { if (e.key === "Escape") { slipp(); e.preventDefault(); } });
      fe.knapp = b;
      return b;
    }

    function feltNavn(j) { return cur.o.felt.length > 1 ? "felt " + (j + 1) : "feltet"; }
    function oppdaterFelt() {
      felter.forEach(function (fe, j) {
        if (!fe.knapp) return;
        var id = cur.plassert[j], v = id && finnValg(id), ok = id && id === fe.f.riktig;
        var feil = id && !ok;
        fe.knapp.textContent = v ? v.kode : (cur.o.felt.length > 1 ? "  " + (j + 1) + "  " : "      ");
        fe.knapp.className = "pd-felt" + (ok ? " is-ok" : feil ? " is-feil" : " is-tom") + (valgt && !ok ? " kan-slippe" : "");
        fe.knapp.setAttribute("aria-label", "Tomt " + feltNavn(j) + " i koden: hvilken pensumalgoritme kalles her?" +
          (v ? (ok ? " Riktig: " + v.kode + "." : " Nå: " + v.kode + ", som er feil.") : "") + (valgt && !ok ? " Trykk Enter for å legge " + valgt.kode + " her." : ""));
        if (ok) fe.knapp.setAttribute("aria-disabled", "true"); else fe.knapp.removeAttribute("aria-disabled");
        fe.speil.forEach(function (s) { s.textContent = ok ? v.kode : "…"; s.classList.toggle("is-ok", !!ok); });
        if (fe.rad) {
          var c = fe.rad.querySelector(".pd-cmt");
          if (ok && !c && fe.kommentar) {
            fe.rad.querySelector(".pc-txt").appendChild(el("span", { class: "pd-cmt", html: IN.pseudo.tokenize(fe.kommentar) }));
          }
        }
      });
      Array.prototype.forEach.call(valgRad ? valgRad.children : [], function (b) {
        b.setAttribute("aria-pressed", valgt && b._v === valgt ? "true" : "false");
      });
    }
    function finnValg(id) { return cur.o.valg.filter(function (v) { return v.id === id; })[0]; }
    function ferdig() { return cur.o.felt.every(function (f, j) { return cur.plassert[j] === f.riktig; }); }

    /* ---------- Brikkene: trykk, tastatur og dra ---------- */
    function lagBrikke(v) {
      var b = el("button", { type: "button", class: "pd-brikke", "aria-pressed": "false" }, [
        el("span", { class: "pd-b-kode", text: v.kode }),
        el("span", { class: "pd-b-hel", text: v.hel })
      ]);
      b._v = v;
      var dra = null, nettopp = false;
      b.addEventListener("click", function () {
        if (nettopp) { nettopp = false; return; }
        if (valgt === v) { slipp(); return; }
        valgt = v;
        si("Valgt " + v.kode + ". Gå til " + (cur.o.felt.length > 1 ? "et felt" : "feltet") + " i koden og trykk Enter, eller trykk på feltet.");
        oppdaterFelt();
      });
      b.addEventListener("keydown", function (e) { if (e.key === "Escape" && valgt) { slipp(); e.preventDefault(); } });
      b.addEventListener("pointerdown", function (e) {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dra = { x: e.clientX, y: e.clientY, id: e.pointerId, i: false, spokelse: null };
        try { b.setPointerCapture(e.pointerId); } catch (x) {}
      });
      b.addEventListener("pointermove", function (e) {
        if (!dra || e.pointerId !== dra.id) return;
        if (!dra.i) {
          if (Math.abs(e.clientX - dra.x) + Math.abs(e.clientY - dra.y) < 6) return;
          dra.i = true;
          valgt = v; oppdaterFelt();
          var r = b.getBoundingClientRect();
          dra.dx = dra.x - r.left; dra.dy = dra.y - r.top;
          dra.spokelse = b.cloneNode(true);
          dra.spokelse.className = "pd-brikke pd-spokelse";
          dra.spokelse.setAttribute("aria-hidden", "true");
          dra.spokelse.style.width = r.width + "px";
          document.body.appendChild(dra.spokelse);
          b.classList.add("is-dras");
        }
        e.preventDefault();
        dra.spokelse.style.left = (e.clientX - dra.dx) + "px";
        dra.spokelse.style.top = (e.clientY - dra.dy) + "px";
        var mal = feltVed(e.clientX, e.clientY);
        felter.forEach(function (fe) { if (fe.knapp) fe.knapp.classList.toggle("is-over", fe.knapp === mal); });
      });
      function slutt(e, avbryt) {
        if (!dra || e.pointerId !== dra.id) return;
        var var_i = dra.i;
        if (dra.spokelse && dra.spokelse.parentNode) dra.spokelse.parentNode.removeChild(dra.spokelse);
        b.classList.remove("is-dras");
        felter.forEach(function (fe) { if (fe.knapp) fe.knapp.classList.remove("is-over"); });
        dra = null;
        if (!var_i) return;
        nettopp = true; setTimeout(function () { nettopp = false; }, 0);
        var mal = avbryt ? null : feltVed(e.clientX, e.clientY);
        if (mal) slippPaa(+mal.getAttribute("data-felt"), v);
        else { valgt = null; oppdaterFelt(); }
      }
      b.addEventListener("pointerup", function (e) { slutt(e, false); });
      b.addEventListener("pointercancel", function (e) { slutt(e, true); });
      return b;
    }
    function feltVed(x, y) {
      var t = document.elementFromPoint(x, y);
      var f = t && t.closest ? t.closest(".pd-felt") : null;
      return f && kort.contains(f) ? f : null;
    }
    function slipp() { if (!valgt) return; valgt = null; si("Angret."); oppdaterFelt(); }
    function si(t) { if (live) { live.textContent = ""; live.textContent = t; } }

    function slippPaa(j, v) {
      v = v || valgt;
      var fe = felter[j];
      if (!fe) return;
      if (cur.plassert[j] === fe.f.riktig) { si("Feltet er alt riktig."); return; }
      if (!v) { si("Velg først en algoritme under koden, og trykk så på feltet."); return; }
      valgt = null;
      cur.plassert[j] = v.id;
      var ok = v.id === fe.f.riktig;
      var s = state[cur.o.id] = state[cur.o.id] || {};
      s.felt = cur.plassert.slice();
      if (!ok) s.feil = (s.feil || 0) + 1;
      oppdaterFelt();
      if (ok) {
        if (ferdig()) {
          var forst = !s.ok;
          s.ok = true; lagre(state); oppdaterTopp(); rapporter();
          visRiktig(forst);
          si("Riktig: " + v.kode + ". " + (forst ? "Oppgaven er løst. " : "") + antallLost() + " av " + N + " riktig.");
        } else {
          lagre(state);
          visDel(j, v);
          si("Riktig i " + feltNavn(j) + ": " + v.kode + ". Fyll ut de andre feltene.");
        }
      } else {
        lagre(state);
        visFeil(j, v);
        si("Ikke riktig: " + v.kode + " passer ikke i " + feltNavn(j) + ". Se forklaringen under, og prøv et annet valg.");
      }
      if (fe.knapp) fe.knapp.focus();
    }

    /* ---------- Tilbakemelding ---------- */
    function visFeil(j, v) {
      svarBoks.innerHTML = "";
      var box = el("div", { class: "pd-fb pd-fb-feil" });
      box.appendChild(el("p", { class: "pd-fb-h", html: "✗ Ikke <code>" + esc(v.kode) + "</code> her" + (cur.o.felt.length > 1 ? " (felt " + (j + 1) + ")" : "") }));
      box.appendChild(el("p", { html: hvorforFor(v, j) }));
      box.appendChild(el("p", { class: "pd-liten", html: "Kjøretiden til <code>" + esc(v.kode) + "</code>: <span class=\"pd-o\">" + esc(v.tid) + "</span>." }));
      box.appendChild(el("p", { class: "pd-liten", text: "Prøv et annet valg." }));
      svarBoks.appendChild(box);
      if (IN.symbolTips) IN.symbolTips(box);
    }
    function visDel(j, v) {
      svarBoks.innerHTML = "";
      svarBoks.appendChild(el("div", { class: "pd-fb pd-fb-ok" }, [
        el("p", { class: "pd-fb-h", html: "✓ Riktig i felt " + (j + 1) + ": <code>" + esc(v.kode) + "</code>" }),
        el("p", { text: "Fyll ut de andre feltene, så kommer hele forklaringen." })
      ]));
    }
    function visRiktig(animer) {
      svarBoks.innerHTML = "";
      var o = cur.o;
      var box = el("div", { class: "pd-fb pd-fb-ok" + (animer ? " pd-ny" : "") });
      var navn = o.felt.map(function (f) { return f.kall; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
      box.appendChild(el("p", { class: "pd-fb-h", html: "✓ Riktig: " + navn.map(function (n) { return "<code>" + esc(n) + "</code>"; }).join(" og ") }));
      box.appendChild(el("p", { html: o.riktig }));
      box.appendChild(el("p", { class: "pd-liten", text: "Den grå kommentaren som nå står på kall-linja, er slik du kan skrive kallet på eksamen." }));
      svarBoks.appendChild(box);
      svarBoks.appendChild(sjekkliste(o));
      svarBoks.appendChild(kjoretid(o));
      var bunn = el("div", { class: "pd-svar-nav" });
      bunn.appendChild(el("button", { type: "button", class: "btn", text: "↺ Prøv oppgaven igjen", onclick: function () {
        var s = state[o.id] || {}; s.felt = []; state[o.id] = s; lagre(state); tegn();
      } }));
      if (idx < N - 1) bunn.appendChild(el("button", { type: "button", class: "btn pd-neste", text: "Neste oppgave ›", onclick: function () { gaa(idx + 1); } }));
      svarBoks.appendChild(bunn);
      if (IN.symbolTips) IN.symbolTips(svarBoks);
    }

    function sjekkliste(o) {
      var sec = el("section", { class: "pd-boks pd-maa", "aria-label": "Dette må med" });
      sec.appendChild(el("h4", { text: "Dette må med når du kaller en pensumalgoritme" }));
      var ul = el("ul", { class: "pd-sjekk" });
      var sett = {};
      felter.forEach(function (fe) {
        if (!fe.kommentar) return;
        var v = finnValg(fe.f.riktig), d = io(fe.kommentar), nokkel = fe.kommentar;
        if (sett[nokkel]) return;
        sett[nokkel] = true;
        var forKall = felter.length > 1 ? " (" + esc(fe.rad ? fe.rad.querySelector(".pc-txt").textContent.replace(/\s*\/\/.*$/, "").trim() : v.kode) + ")" : "";
        ul.appendChild(el("li", { html: "<b>Hvilken algoritme</b>" + forKall + ": <code>" + esc(v.kode) + "</code>, " + esc(v.hel.charAt(0).toLowerCase() + v.hel.slice(1)) + "." }));
        ul.appendChild(el("li", { html: "<b>Input</b>: " + esc(d.input) + "." }));
        var sm = d.input.match(/startnode (\S+)/);
        if (sm) ul.appendChild(el("li", { html: "<b>Startnode</b>: " + esc(sm[1].replace(/[,;]$/, "")) + ". Si alltid hvor søket starter. Sensor i H2025: «Trekk 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra.»" }));
        ul.appendChild(el("li", { html: "<b>Resultat</b>: " + esc(d.output) + "." }));
        ul.appendChild(el("li", { html: "<b>Kallets kjøretid</b>: <span class=\"pd-o\">" + esc(v.tid) + "</span>. Den skal med i kjøretiden for hele løsningen." }));
      });
      ul.appendChild(el("li", { html: "<b>Hva resultatet brukes til</b>: " + o.bruk }));
      ul.appendChild(el("li", { html: "<b>Lov å kalle her?</b> " + o.lov }));
      sec.appendChild(ul);
      return sec;
    }

    function kjoretid(o) {
      var sec = el("section", { class: "pd-boks pd-tid", "aria-label": "Kjøretid steg for steg" });
      sec.appendChild(el("h4", { text: "Kjøretid steg for steg" }));
      var ol = el("ol", { class: "pd-steg" });
      o.steg.forEach(function (s) {
        ol.appendChild(el("li", { html: "<span class=\"pd-steg-hva\">" + esc(s[0]) + "</span> <span class=\"pd-o\">" + esc(s[1]) + "</span>" + (s[2] ? "<span class=\"pd-steg-hvorfor\">" + esc(s[2]) + "</span>" : "") }));
      });
      sec.appendChild(ol);
      sec.appendChild(el("p", { class: "pd-sum", html: "<b>Til sammen:</b> " + o.sum }));
      return sec;
    }

    function kortKilde(o) {
      if (/^Egenlaget/.test(o.kilde)) return "prøveeksamen " + (o.kilde.match(/oppgave [^,.]+/) || [""])[0];
      return o.kilde.replace("Eksamen IN2010 ", "");
    }

    /* ---------- Regelen kort, med lenke til den grønne boksen ---------- */
    function regelBoks() {
      var F = PK.FORSIDE || {};
      var d = el("details", { class: "pd-regel" });
      d.appendChild(el("summary", { html: "<b>Regelen:</b> kall er lov med mindre oppgaven sier noe annet" }));
      var ul = el("ul");
      if (F.sitat) ul.appendChild(el("li", { html: "«" + esc(F.sitat) + "» <span class=\"pd-kilde\">(" + esc(F.kilde || "") + ")</span>" }));
      ul.appendChild(el("li", { html: "<b>Skriv hva input og resultat er</b>, gjerne som en kommentar på kall-linja: <code>// input: …; output: …</code>" }));
      ul.appendChild(el("li", { html: "<b>Oppgi startnoden</b> når algoritmen starter i en node." }));
      ul.appendChild(el("li", { html: "<b>Ta med kallets kjøretid</b> når du regner ut kjøretiden for hele løsningen." }));
      ul.appendChild(el("li", { html: "Unntak: står det at du ikke kan kalle (for eksempel «Prosedyren skal ikke inneholde kall på sorteringsalgoritmer.», H2024 oppgave 3 (a)), må du skrive algoritmen selv." }));
      d.appendChild(ul);
      d.appendChild(el("p", { class: "pd-lenke" }, [el("a", { href: "06-grafer.html#pensum-regel", text: "Hele regelen, sensorsitatene og listen over pensumalgoritmer" })]));
      return d;
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && valgt && root.offsetParent) slipp();
    });
    tegn();
  };

  function start() {
    var h = document.getElementById("pensum-dra");
    if (h) { try { IN.pensumDra(h); } catch (e) { if (window.console) console.error("[pensum-dra]", e); } }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
