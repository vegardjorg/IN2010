/* ============================================================
   IN2010 guide · stepplayer.js
   Generisk steg-spiller: Forrige / Spill / Neste / Nullstill,
   piltaster, autospill, presets + eget array, steg-teller,
   nivåstyrt forklaringsboks, synkronisert pseudokode. Klassisk script.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var el = IN.el, clear = IN.clear;

  /* opts:
     { generate(input)->steps, presets:{navn:input}, render(step,ctx),
       pseudo: handle, legend:[{cls,label}], speed, parseInput, inputLabel,
       gjett: false (slår av «Gjett neste steg» for denne spilleren),
       fullskjerm: false (skjuler knappen «⛶ Fullskjerm»; standard er at den vises) }
     render får ctx = { stage, level, index, total, maaler (true mens høyden måles), fullskjerm }.
     Fullskjerm (fra IN2090, 08.12.2026): spilleren dekker hele vinduet som et fast lag (.sp-fs), og nettleserens
       fullskjerm prøves i tillegg. Mangler API-et (iOS) eller nekter nettleseren, står laget alene. Esc og knappen
       avslutter. Scenen får høyden som er igjen, og hovedfiguren (største svg med viewBox) tilpasses plassen:
       skalert mellom FIT_MIN og FIT_MAX; under FIT_MIN ruller scenen i stedet.
     «Gjett neste steg» (fra IN2090/IN2120, 09.12.2026): et steg kan ha
       spor: { sporsmal (html | {eli5,normal,teknisk}), valg: [html], fasit: indeks, forklaring? }
     Står studenten på steget FØR et steg med spor, vises spørsmålet under forklaringen. I IN2010 er gjett valgfritt:
     «Neste», piltastene og autospill virker som før, og spørsmålet skjules mens autospill går. Svar huskes til ny
     input / Nullstill. Avkrysningen «Gjett neste steg» vises bare når minst ett steg har spor, lagres i in2010:gjett
     og er av til studenten slår den på. Spor legges på automatisk for Dijkstra, Prim, Kruskal og heap (se utledSpor
     nederst), med fasit hentet fra stegene generatoren faktisk lagde. */
  IN.stepPlayer = function (host, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    var speed = opts.speed || 900;
    var parseInput = opts.parseInput || function (s) {
      return s.split(",").map(function (x) { return parseInt(x.trim(), 10); })
              .filter(function (x) { return !isNaN(x); }).slice(0, 10);
    };

    var wrap = el("div", { class: "stepplayer" });

    // Presets + eget array
    var presetRow = null;
    if (opts.presets) {
      presetRow = el("div", { class: "sp-presets" });
      // Kompakt: «Eks.» + eksempelknapper, og eget array (lite felt + Bruk) på samme linje.
      presetRow.appendChild(el("span", { class: "lbl", text: "Eks.", title: "Eksempler" }));
      Object.keys(opts.presets).forEach(function (navn) {
        presetRow.appendChild(el("button", {
          class: "btn sm", type: "button", text: navn,
          onclick: function () { setInput(opts.presets[navn]); }
        }));
      });
      if (opts.customInput !== false) {
        var fld = el("input", { type: "text", placeholder: "Egne: " + String(opts.inputLabel || "5,1,4,2,8").replace(/^f\.eks\.\s*/, ""),
          "aria-label": "Egne tall, skilt med komma" });
        var go = el("button", { class: "btn sm", type: "button", text: "Bruk",
          onclick: function () { var v = parseInput(fld.value); if (v.length) setInput(v); } });
        fld.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go.click(); } });
        presetRow.appendChild(el("span", { class: "sp-custom" }, [fld, go]));
      }
      wrap.appendChild(presetRow);
      // Flere / færre tall (med fornuftige grenser): liten bryter øverst til høyre inne i demoboksen
      if (opts.countControl) {
        var cmin = opts.countControl.min || 3, cmax = opts.countControl.max || 9;
        var cval = el("span", { class: "cval", "aria-live": "polite" });
        var bMinus = el("button", { class: "sp-cbtn", type: "button", title: "Færre tall", "aria-label": "Færre tall", text: "−",
          onclick: function () { if (input && input.length > cmin) { input = input.slice(0, -1); regen(); countUpdate(); } } });
        var bPlus = el("button", { class: "sp-cbtn", type: "button", title: "Flere tall", "aria-label": "Flere tall", text: "+",
          onclick: function () { if (input && input.length < cmax) { input = input.concat([1 + Math.floor(Math.random() * 9)]); regen(); countUpdate(); } } });
        countUpdate = function () {
          var n = input ? input.length : 0;
          cval.textContent = n + " tall";
          bMinus.disabled = n <= cmin; bPlus.disabled = n >= cmax;
        };
        var countEl = el("span", { class: "sp-count", role: "group", "aria-label": "Antall tall" }, [bMinus, cval, bPlus]);
      }
    }

    var stage = el("div", { class: "sp-stage", tabindex: "0", role: "group", "aria-label": "Visualisering" });
    stage.__spHoyde = true;   // spilleren holder høyden på scenen (IN.vlReserve i viz-tree.js / data-heap.js står over)
    // Rammen rundt scenen har en diskret bunnlinje: hurtigtaster til venstre, «Steg x av y» til høyre.
    var counter = el("span", { class: "sp-counter", "aria-live": "polite" });
    var hint = el("span", { class: "sp-hint",
      html: (window.matchMedia && matchMedia("(hover: none)").matches)
        ? "Trykk «Neste» og «Forrige» for å gå steg for steg."
        : "Hold musa over demoen: <span class=\"kbd\">←</span> <span class=\"kbd\">→</span> for steg · <span class=\"kbd\">mellomrom</span> spill/pause" });
    var frame = el("div", { class: "sp-frame" + (countEl ? " has-count" : "") }, [stage, el("div", { class: "sp-foot" }, [hint, counter])]);
    if (countEl) frame.appendChild(countEl);
    wrap.appendChild(frame);
    // Mobil: aktiv kodelinje rett under scenen (vises bare under 620 px, se styles.css)
    var pcLine = el("div", { class: "sp-pcline", hidden: "", "aria-hidden": "true" });
    wrap.appendChild(pcLine);

    // Kontroller
    var bPrev = el("button", { class: "btn sm", type: "button", html: "← Forrige", onclick: function () { step(-1); } });
    // «Neste →» er hovedknappen. «▶ Spill av» er sekundær, og bare ikon på smal skjerm.
    var bNext = el("button", { class: "btn primary sm sp-next", type: "button", html: "Neste →", onclick: function () { step(1); } });
    var playIc = el("span", { class: "sp-play-ic", "aria-hidden": "true", text: "▶" });
    var playTx = el("span", { class: "sp-play-tx", text: " Spill av" });
    var bPlay = el("button", { class: "btn sm sp-play", type: "button", title: "Spill av", "aria-label": "Spill av", onclick: togglePlay }, [playIc, playTx]);
    function playLabel(on) {
      playIc.textContent = on ? "❚❚" : "▶";
      playTx.textContent = on ? " Pause" : " Spill av";
      bPlay.title = on ? "Pause" : "Spill av";
      bPlay.setAttribute("aria-label", on ? "Pause" : "Spill av");
    }
    var bReset = el("button", { class: "btn sm", type: "button", text: "↺ Nullstill", onclick: function () { svar = {}; goto(0); } });
    var scope = IN.levelScope({ initial: opts.initial_level || null });
    // «Gjett neste steg» (vises bare når minst ett steg har spor)
    var GKEY = "in2010:gjett";
    var gjettOn = IN.store ? IN.store.get(GKEY, "0") === "1" : false;
    var gTog = el("input", { type: "checkbox" });
    gTog.checked = gjettOn;
    var gRow = el("label", { class: "sp-gjett-tog small", hidden: "", title: "Still et spørsmål om hva som skjer i neste steg. Valgfritt: «Neste» virker som før." },
      [gTog, el("span", { text: " Gjett neste steg" })]);
    gTog.addEventListener("change", function () {
      gjettOn = gTog.checked; if (IN.store) IN.store.set(GKEY, gjettOn ? "1" : "0");
      if (steps.length) { gjettHoyde(); renderStep(); }
    });
    var bFs = opts.fullskjerm === false ? null
      : el("button", { class: "btn sm sp-fs-knapp", type: "button", onclick: function () { if (fsOn) fsExit(); else fsEnter(); } });
    // Vis/skjul pseudokoden i fullskjerm (vises bare i fullskjerm og bare når demoen har kode, se kodeKilder)
    var bKode = (bFs && opts.pseudo)
      ? el("button", { class: "btn sm sp-kode-knapp", type: "button", hidden: "", onclick: function () { kodeVeksle(); } })
      : null;
    var controlsRow = el("div", { class: "sp-controls" }, [bPrev, bNext, bPlay, bReset, scope.el, gRow, bKode, bFs]);
    wrap.appendChild(controlsRow);

    /* Mobil: når demoen er i bildet, men knappene er rullet ut (f.eks. mens man leser pseudokoden under),
       vises en fast rad nederst med aktiv kodelinje og Forrige · Steg x av y · Neste – innen rekkevidde for tommelen. */
    var dock = null, dockLine = null, dockCount = null, dPrev = null, dNext = null;
    var MOB = window.matchMedia ? window.matchMedia("(max-width: 619.98px)") : null;
    // Settes opp etter at siden har lagt spilleren og pseudokoden inn i dokumentet
    if (MOB && "IntersectionObserver" in window) setTimeout(setupDock, 0);
    function setupDock() {
      if (!opts.pseudo || !document.body.contains(wrap)) return;
      var area = wrap;
      while (area.parentElement && area.parentElement !== document.body && !area.querySelector(".pseudo")) area = area.parentElement;
      if (!area.querySelector(".pseudo")) return;
      dPrev = el("button", { class: "btn sm", type: "button", text: "← Forrige", onclick: function () { step(-1); } });
      dNext = el("button", { class: "btn sm", type: "button", text: "Neste →", onclick: function () { step(1); } });
      dockCount = el("span", { class: "sp-dock-n", "aria-live": "polite" });
      dockLine = el("div", { class: "sp-dock-line", "aria-hidden": "true" });
      dock = el("div", { class: "sp-dock", hidden: "", role: "group", "aria-label": "Steg for steg" },
        [dockLine, el("div", { class: "sp-dock-row" }, [dPrev, dockCount, dNext])]);
      document.body.appendChild(dock);
      var ctrlIn = true, areaIn = false;
      var syncDock = function () {
        var show = MOB.matches && areaIn && !ctrlIn && wrap.offsetParent !== null;
        if (show) { if (IN._spDock && IN._spDock !== dock) IN._spDock.hidden = true; IN._spDock = dock; }
        dock.hidden = !show;
        document.body.classList.toggle("has-sp-dock", !!(IN._spDock && !IN._spDock.hidden));
      };
      new IntersectionObserver(function (es) { ctrlIn = es[es.length - 1].isIntersecting; syncDock(); }).observe(controlsRow);
      new IntersectionObserver(function (es) { areaIn = es[es.length - 1].isIntersecting; syncDock(); }).observe(area);
      if (MOB.addEventListener) MOB.addEventListener("change", syncDock);
      paintDock();
    }
    function paintDock() {
      if (!dock) return;
      dockCount.textContent = counter.textContent;
      dockLine.innerHTML = (pcLine.hidden || pcLine.style.visibility === "hidden") ? "&nbsp;" : pcLine.innerHTML;
      dPrev.disabled = bPrev.disabled;
      dNext.disabled = bNext.disabled;
    }

    var explain = el("div", { class: "sp-explain" });
    wrap.appendChild(explain);

    var gBox = el("div", { class: "sp-gjett", role: "group", "aria-label": "Gjett neste steg", hidden: "" });
    wrap.appendChild(gBox);

    if (opts.legend) {
      var lg = el("div", { class: "legend" });
      opts.legend.forEach(function (it) {
        var word = legendWord(it), lab = String(it.label || "");
        var txt = el("span");
        var vm = word && /^([^\s:]{1,6}): (.+)$/.exec(lab);   // «k: minste så langt» → «Kandidat (k): minste så langt»
        if (vm) {
          txt.appendChild(el("span", { class: "lw", text: word + " (" + vm[1] + "): " }));
          txt.appendChild(document.createTextNode(vm[2]));
        } else if (word) {
          txt.appendChild(el("span", { class: "lw", text: word + ": " }));
          txt.appendChild(document.createTextNode(lowerFirst(dropWord(lab, word))));
        } else txt.textContent = fixedFirst(it, lab);
        lg.appendChild(el("span", { class: "item" }, [
          it.cls === "tried" ? el("span", { class: "sw sw-tried" })
                             : el("span", { class: "sw", style: "background:" + (it.color || cssVar(it.cls)) }),
          txt
        ]));
      });
      wrap.appendChild(lg);
    }

    clear(host); host.appendChild(wrap);

    /* Faste ord i fargeforklaringen (samme ord for samme farge, se ordboken i ui-revisjon-farger.md 3.2):
       Nå (compare) · Ferdig (sorted) · Funnet (target, bare når det er et funn) · Ny (min) · Bytt / Feil (swap).
       Ordet settes bare der det stemmer; ellers står forklaringen som før. it.word overstyrer (false = ingen). */
    function legendWord(it) {
      if (it.word === false) return null;
      if (typeof it.word === "string") return it.word;
      var l = String(it.label || ""), w = null;
      if (it.color) return null;
      if (it.cls === "compare") w = "Nå";
      else if (it.cls === "sorted") w = /i bruk|kanten finnes|kan nås/i.test(l) ? null : "Ferdig";
      else if (it.cls === "target") w = /svar/i.test(l) ? null : /funnet|duplikat|etterfølger/i.test(l) ? "Funnet" : null;
      else if (it.cls === "min") w = /^(ny|satt inn|skrevet|legges inn)/i.test(l) ? "Ny" : /så langt/i.test(l) ? "Kandidat" : null;
      else if (it.cls === "swap") w = /bytt/i.test(l) ? "Bytt" : /frigjort|fjern|roter|merke|tømt/i.test(l) ? null : "Feil";
      if (!w) return null;
      // Står ordet allerede først, trengs det ikke to ganger.
      if (l.toLowerCase().indexOf(w.toLowerCase()) === 0) return null;
      return w;
    }
    // Begynner forklaringen allerede med det faste ordet («byttet», «ferdig på plass»), får den stor forbokstav.
    function fixedFirst(it, lab) {
      var w = { compare: "nå", sorted: "ferdig", target: "funnet", min: "ny", swap: "bytt" }[it.cls];
      return w && !it.color && lab.toLowerCase().indexOf(w) === 0 ? lab.charAt(0).toUpperCase() + lab.slice(1) : lab;
    }
    // Ordet står nå først, så det tas bort lenger ut: «Besøkt / ferdig» → «besøkt», «sammenlignes nå» → «sammenlignes».
    function dropWord(lab, w) {
      var out = lab.replace(new RegExp("\\s*/\\s*" + w + "(?![a-zæøå])", "i"), "")
                   .replace(new RegExp("\\s+" + w + "(?![a-zæøå])(?=\\s*(\\(|$))", "i"), "");
      return out || lab;
    }
    function lowerFirst(s) {
      // «Gjeldende node» → «gjeldende node», men ikke «LCA», «A1[i]» eller «Free(D)».
      return /^[A-ZÆØÅ]([a-zæøå]|\s[a-zæøå])/.test(s) && !/^[A-ZÆØÅ][a-zæøå]*\(/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
    }

    /* Hendelsen i steget (F4): s.kind, ellers utledet fra søylemerkene eller stikkordet.
       Gir en prikk foran stikkordet og en strek på aktiv kodelinje i samme farge. Uten treff: ingen. */
    var KIND_RX = [
      ["swap", /^(bytt(et)?( array)?$|bytte trengs|pivot plassert|høyrerotasjon|venstrerotasjon|ubalanse|ikke funnet|diamant|sykel!|feil\b|for skjev)/i],
      ["target", /^(funnet|treff|par!|lca =|fant s)/i],
      ["min", /^(ny node|satt inn|ny minste|nytt minste|mindre funnet|antatt minste|minste = |bedre vei)/i],
      ["sorted", /^(ferdig|på plass|allerede på plass|står riktig|i orden|løkka ferdig|runde ferdig|rehash ferdig|sortert|delsortert)/i],
      ["compare", /^(sammenlign|sjekk\b|midten)/i]
    ];
    function kindOf(s) {
      if (s.kind) return s.kind;
      var m = s.marks;
      if (m && m.swap != null && !(Array.isArray(m.swap) && !m.swap.length)) return "swap";
      var t = String(s.tag || "");
      for (var i = 0; i < KIND_RX.length; i++) if (KIND_RX[i][1].test(t)) return KIND_RX[i][0];
      return null;
    }
    var evRows = [];
    function markRows(kind) {
      evRows.forEach(function (r) { r.className = r.className.replace(/\s?ev-[a-z]+/g, ""); });
      evRows = (IN.pseudo && IN.pseudo._hl) ? IN.pseudo._hl.slice() : [];
      if (kind) evRows.forEach(function (r) { r.classList.add("ev-" + kind); });
      // Mobil (F11): aktiv kodelinje som én linje under scenen
      var r = evRows[0];
      if (r) {
        var ln = r.querySelector(".ln"), code = r.querySelector(".pc-txt") || r.querySelector(".code");
        pcLine.innerHTML = "";
        pcLine.appendChild(el("span", { class: "ln", text: "Linje " + (ln ? ln.textContent : "") + " ·" }));
        pcLine.appendChild(el("span", { class: "code", html: code ? code.innerHTML : "" }));
        pcLine.className = "sp-pcline" + (kind ? " ev-" + kind : "");
        pcLine.hidden = false;
        pcLine.style.visibility = "";
      } else if (pcKeep && measuring !== true) {
        // Ingen aktiv linje i dette steget: hold plassen (usynlig), se stabilize()
        pcLine.innerHTML = "";
        pcLine.appendChild(el("span", { class: "ln", text: " " }));
        pcLine.className = "sp-pcline";
        pcLine.hidden = false;
        pcLine.style.visibility = "hidden";
      } else { pcLine.hidden = true; pcLine.style.visibility = ""; }
    }

    function cssVar(cls) {
      var map = { compare: "--c-compare", min: "--c-min", swap: "--c-swap", sorted: "--c-sorted", target: "--c-target", "default": "--c-default" };
      return "var(" + (map[cls] || "--c-default") + ")";
    }

    var steps = [], idx = 0, timer = null, input = null;
    var svar = {};   // steg-indeks med spor -> { ok, v }
    // (countUpdate er satt over når countControl finnes – ikke overskriv den)
    var countUpdate = countUpdate || function () {};

    function setInput(inp) { input = inp.slice(); regen(); countUpdate(); }
    function regen() {
      steps = opts.generate(input) || [];
      if (opts.gjett !== false) IN.stepPlayer.utledSpor(steps);
      svar = {};
      gRow.hidden = !gjettAktiv(true);
      goto(0);
      stabilize();
    }

    /* ---------- Gjett neste steg (valgfritt, blokkerer ikke) ---------- */
    function harSpor() { return steps.some(function (s) { return s && s.spor; }); }
    function gjettAktiv(ignorerBryter) {
      if (opts.gjett === false || !harSpor()) return false;
      return ignorerBryter ? true : gjettOn;
    }
    function fasitTekst(sp) { return (sp.valg || [])[+sp.fasit]; }
    function svarPaa(v) {
      var sp = gjettAktiv() && steps[idx + 1] && steps[idx + 1].spor;
      if (!sp || svar[idx + 1]) return;
      svar[idx + 1] = { ok: v === +sp.fasit, v: v };
      gKey = null;
      paintGjett(true);
      if (!bNext.disabled) bNext.focus({ preventScroll: true });
    }
    var gKey = null;
    function paintGjett(annonser) {
      var sp = gjettAktiv() && steps[idx + 1] && steps[idx + 1].spor;
      var a = svar[idx + 1];
      // Står samme spørsmål allerede, tegnes det ikke på nytt (fokus og svar beholdes)
      var key = (gjettAktiv() ? "p" : "a") + (sp ? idx + "|" + (a ? a.v : "-") + "|" + scope.get() + "|" + (timer ? 1 : 0) : "");
      if (key === gKey && !annonser) return;
      gKey = key;
      clear(gBox);
      gBox.classList.remove("is-right", "is-wrong", "is-tom");
      gBox.hidden = !gjettAktiv();
      if (!sp || timer) {
        // Ingen spørsmål nå: hold plassen (usynlig), så kontrollene og forklaringen ikke flytter seg
        gBox.classList.add("is-tom");
        return;
      }
      gBox.appendChild(el("span", { class: "tagline", text: "Gjett neste steg" }));
      gBox.appendChild(el("div", { class: "sp-gjett-q", html: IN.level.pick(sp.sporsmal, scope.get()) || "" }));
      var ctl = el("div", { class: "sp-gjett-valg" });
      (sp.valg || []).forEach(function (t, i) {
        var cls = "btn sm sp-gjett-btn";
        if (a) cls += i === +sp.fasit ? " is-right" : i === a.v ? " is-wrong" : "";
        ctl.appendChild(el("button", { class: cls, type: "button", html: t, disabled: !!a,
          "aria-pressed": a && a.v === i ? "true" : "false", onclick: function () { svarPaa(i); } }));
      });
      gBox.appendChild(ctl);
      var fb = el("div", { class: "sp-gjett-fb", "aria-live": "polite" });
      if (!a) {
        fb.appendChild(el("span", { class: "small muted", text: "Valgfritt: du kan også bare trykke «Neste»." }));
      } else {
        gBox.classList.add(a.ok ? "is-right" : "is-wrong");
        var msg = a.ok ? "<b>Riktig!</b>" : "<b>Ikke helt.</b> Svaret er <b>" + fasitTekst(sp) + "</b>.";
        var fx = sp.forklaring ? " " + IN.level.pick(sp.forklaring, scope.get()) : "";
        fb.innerHTML = msg + fx + (annonser ? " Trykk «Neste» for å se steget." : "");
      }
      gBox.appendChild(fb);
      if (IN.symbolTips) IN.symbolTips(gBox);
    }
    // Plassen til spørsmålet: høyeste ubesvarte spørsmål (få steg, så alle måles med en gang)
    function gjettHoyde() {
      gBox.style.minHeight = "";
      gKey = null;
      if (!gjettAktiv() || fsOn || wrap.offsetParent === null) return;
      var keep = idx, mx = 0, keepSvar = svar;
      svar = {};
      try {
        for (var k = 1; k < steps.length; k++) {
          if (!steps[k] || !steps[k].spor) continue;
          idx = k - 1; gKey = null; paintGjett(false);
          mx = Math.max(mx, hOf(gBox));
        }
      } finally { idx = keep; svar = keepSvar; gKey = null; }
      if (mx) gBox.style.minHeight = Math.ceil(mx) + "px";
    }

    /* Fast høyde mens man stepper: scenen, forklaringen og kodelinja varierer fra steg til steg, og da
       hopper siden (særlig på mobil). Høyeste steg gir min-height på scenen og forklaringen (og på
       .et-demo-left rundt spilleren i eksamenskort, der «✓ Samme sluttilstand» kommer til slutt).
       Billig måling (09.12.2026): å tegne alle stegene på en gang tok 0,3–0,5 s for Heapsort (111 steg), så fanen
       hang. Nå måles et utvalg med en gang (steget som vises, første, siste, jevnt fordelte steg og de med mest
       innhold), deretter flere så lenge det har tatt under ca. 50 ms (små demoer blir ferdige her), og resten i små porsjoner når nettleseren er ledig (requestIdleCallback). Høydene vokser bare,
       aldri ned, og et steg som vises før det er målt, løfter høyden selv. I praksis er alt målt lenge før
       studenten rekker å trykke seg fram til et høyere steg.
       Måles på nytt ved ny input, nivåbytte og når bredden endres. Usynlig spiller (skjult fane) måles når den vises. */
    var measuring = false, measuredW = 0, measuredVW = 0, pcKeep = false, MAX_MEASURE = 400, SYNC_N = 8;
    var outer = host.parentNode && host.parentNode.classList && host.parentNode.classList.contains("et-demo-left") ? host.parentNode : null;
    var meas = null, idleH = 0, measGen = 0;
    function hOf(x) { return x.getBoundingClientRect().height; }
    function cancelIdle() {
      if (!idleH) return;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleH); else clearTimeout(idleH);
      idleH = 0;
    }
    // Grovt mål på hvor mye et steg inneholder (tekst, lister, tabeller): de tyngste måles først
    function vekt(v, d) {
      if (v == null) return 0;
      if (typeof v === "string") return v.length;
      if (typeof v === "number" || typeof v === "boolean") return 1;
      if (d > 3 || typeof v !== "object") return 0;
      var sum = 0;
      if (Array.isArray(v)) { for (var i = 0; i < v.length && i < 200; i++) sum += 1 + vekt(v[i], d + 1); return sum; }
      for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k) && k !== "g" && k !== "__all" && k !== "varsPrev" && k !== "spor" && k !== "text") sum += vekt(v[k], d + 1);
      return sum;
    }
    function maaleRekkefolge() {
      var n = steps.length, first = [], seen = {}, i, lv = scope.get();
      function add(k) { if (k >= 0 && k < n && !seen[k]) { seen[k] = 1; first.push(k); } }
      add(idx); add(0); add(n - 1);
      var txt = [], tung = [];
      for (i = 0; i < n; i++) {
        var s = steps[i] || {};
        txt.push([String(IN.level.pick(s.text, lv) || "").length + String(s.tag || "").length, i]);
        tung.push([vekt(s, 0), i]);
      }
      var desc = function (a, b) { return b[0] - a[0] || a[1] - b[1]; };
      txt.sort(desc); tung.sort(desc);
      for (i = 0; i < 4 && i < n; i++) { add(txt[i][1]); add(tung[i][1]); }
      var stride = Math.max(1, Math.ceil(n / 6));
      for (i = stride; i < n && first.length < SYNC_N; i += stride) add(i);
      var rest = [];
      if (n <= MAX_MEASURE) {
        // Resten i rekkefølge etter innhold, tyngste først
        tung.forEach(function (t) { if (!seen[t[1]]) rest.push(t[1]); });
      }
      return { first: first, rest: rest };
    }
    function settMin(x, v) { x.style.minHeight = v ? Math.ceil(v) + "px" : ""; }
    // Tegn stegene i list (eller til tid() sier stopp), mål og løft min-height. Returnerer antall målt.
    function maalSteg(list, tid) {
      var keep = idx, parts = [stage, explain], n = 0, m = meas, i, k;
      var mx = [0, 0], pcMx = 0, pcAny = false, done = [];
      measuring = true;
      try {
        while (list.length && (n < 2 || !tid || tid())) {
          k = list.shift(); n++;
          idx = k; renderStep();
          parts.forEach(function (x, j) { mx[j] = Math.max(mx[j], hOf(x)); });
          if (!pcLine.hidden && pcLine.offsetHeight) { pcAny = true; pcMx = Math.max(pcMx, hOf(pcLine)); }
          done.push(k);
        }
        var d = 0;
        parts.forEach(function (x, j) { if (mx[j] > m.mx[j] + 0.5) { d += mx[j] - m.mx[j]; m.mx[j] = mx[j]; settMin(x, mx[j]); } });
        if (pcMx > m.pc + 0.5) { m.pc = pcMx; settMin(pcLine, pcMx); }
        // Kodelinja på mobil: står den i ett steg, står den (tom) i alle, så kontrollene ikke flytter seg
        if (pcAny) pcKeep = true;
        // Hele demoen i kortet (med «✓ Samme sluttilstand …» i siste steg), nå med fast scene og forklaring
        if (outer) {
          if (d && m.mo) { m.mo += d; settMin(outer, m.mo); }
          measuring = "outer";
          var mo = 0;
          for (i = 0; i < done.length; i++) { idx = done[i]; renderStep(); mo = Math.max(mo, hOf(outer)); }
          if (mo > m.mo + 0.5) { m.mo = mo; settMin(outer, mo); }
        }
      } finally {
        idx = keep; measuring = false;
      }
      return n;
    }
    // Et steg som vises før det er målt, løfter høyden selv (bare mens målingen ikke er ferdig)
    function loftVedVisning() {
      if (!meas || meas.ferdig || fsOn || measuring) return;
      var parts = [stage, explain];
      parts.forEach(function (x, j) { var h = hOf(x); if (h > meas.mx[j] + 0.5) { meas.mx[j] = h; settMin(x, h); } });
    }
    function idleKjor(deadline) {
      idleH = 0;
      var m = meas;
      if (!m || m.gen !== measGen || m.ferdig) return;
      if (fsOn || !wrap.offsetWidth || wrap.offsetParent === null) { measuredW = 0; return; }   // skjult: mål på nytt når den vises
      var t0 = performance.now();
      maalSteg(m.rest, function () {
        // Korte porsjoner (ca. 12 ms), så et klikk eller tastetrykk aldri venter merkbart
        return performance.now() - t0 < 12 && (!deadline || !deadline.timeRemaining || deadline.timeRemaining() > 4);
      });
      renderStep();
      if (m.rest.length) planlegg(); else m.ferdig = true;
    }
    function planlegg() {
      if (idleH) return;
      idleH = window.requestIdleCallback ? window.requestIdleCallback(idleKjor, { timeout: 250 })
                                         : setTimeout(function () { idleKjor(null); }, 30);
    }
    function stabilize() {
      if (measuring || !steps.length) return;
      cancelIdle(); measGen++; meas = null;
      if (fsOn) {
        // Fullskjerm: scenen får høyden som er igjen (CSS), så ingen målt minstehøyde
        [stage, explain, pcLine, gBox].concat(outer ? [outer] : []).forEach(function (x) { x.style.minHeight = ""; });
        measuredW = wrap.offsetWidth; measuredVW = window.innerWidth;
        renderStep();
        return;
      }
      var w = wrap.offsetWidth;
      if (!w || wrap.offsetParent === null) { measuredW = 0; return; }   // ikke synlig ennå
      measuredW = w; measuredVW = window.innerWidth;
      [stage, explain, pcLine].concat(outer ? [outer] : []).forEach(function (x) { x.style.minHeight = ""; });
      pcKeep = false;
      var ord = maaleRekkefolge();
      meas = { gen: measGen, mx: [0, 0], pc: 0, mo: 0, rest: ord.rest, ferdig: !ord.rest.length };
      var t0 = performance.now();
      maalSteg(ord.first, null);
      // Små demoer (få eller billige steg) blir ferdig målt med en gang: ca. 50 ms i alt
      if (meas.rest.length) maalSteg(meas.rest, function () { return performance.now() - t0 < 50; });
      if (!meas.rest.length) meas.ferdig = true;
      gjettHoyde();
      renderStep();
      if (!meas.ferdig) planlegg();
    }
    // Mål på nytt når spillerens bredde eller vindusbredden er endret (mediespørringer endrer oppsettet
    // også når spilleren selv får samme bredde), og når en skjult spiller blir synlig.
    function stale() {
      var w = wrap.offsetWidth;
      return w > 0 && (Math.abs(w - measuredW) > 1 || window.innerWidth !== measuredVW);
    }
    wrap._stabilize = function () { stabilize(); };
    if (window.ResizeObserver) new ResizeObserver(function () { if (stale()) stabilize(); }).observe(wrap);
    var rzT = 0;
    window.addEventListener("resize", function () {
      clearTimeout(rzT);
      rzT = setTimeout(function () { if (stale()) stabilize(); }, 150);
    });
    // Reserve når ResizeObserver ikke har meldt fra (f.eks. bakgrunnsfane): sjekk før hvert steg
    function freshen() { if (!measuring && steps.length && stale()) stabilize(); }
    function goto(i) {
      stopPlay();
      freshen();
      idx = Math.max(0, Math.min(steps.length - 1, i));
      renderStep();
    }
    function step(d) { stopPlay(); freshen(); if (idx + d >= 0 && idx + d < steps.length) { idx += d; renderStep(); } }

    function renderStep() {
      var s = steps[idx] || {};
      opts.render(s, { stage: stage, level: scope.get(), index: idx, total: steps.length, maaler: !!measuring, fullskjerm: fsOn });
      if (fsOn && !measuring) tilpassFigur();
      if (IN.pseudo) IN.pseudo._hl = [];
      if (opts.pseudo && s.line != null) opts.pseudo.highlight(s.line);
      else if (opts.pseudo) opts.pseudo.clear();
      var kind = kindOf(s);
      markRows(kind);
      if (fsOn && kodeVis && kodePar.length) kodeSync();
      paintExplain(s, kind);
      counter.textContent = "Steg " + (idx + 1) + " av " + steps.length;
      // Flytt fokus før knappen blir deaktivert, så tastaturbrukere ikke havner øverst på siden
      var atStart = idx === 0, atEnd = idx >= steps.length - 1;
      if (!measuring && atEnd && document.activeElement === bNext) bPrev.focus();
      if (!measuring && atStart && document.activeElement === bPrev && !atEnd) bNext.focus();
      bPrev.disabled = atStart;
      bNext.disabled = atEnd;
      if (measuring) return;
      paintGjett(false);
      loftVedVisning();
      paintDock();
    }
    function paintExplain(s, kind) {
      clear(explain);
      var txt = IN.level.pick(s.text, scope.get());
      if (kind === undefined) kind = kindOf(s);
      if (s.tag) {
        var tl = el("span", { class: "tagline" });
        if (kind) tl.appendChild(el("span", { class: "vl-dot is-" + kind, "aria-hidden": "true" }));
        tl.appendChild(document.createTextNode(s.tag));
        explain.appendChild(tl);
      }
      explain.appendChild(el("span", { html: txt || "" }));
      if (IN.symbolTips) IN.symbolTips(explain);
    }

    /* Hovedfiguren i fullskjerm: den største svg-en med viewBox skaleres så den fyller plassen som er igjen i scenen
       (bredde og høyde), men aldri under FIT_MIN (da ruller scenen) eller over FIT_MAX (for store noder og tekst). */
    var FIT_MIN = 0.6, FIT_MAX = 2.4;
    function tilpassFigur() {
      var best = null, bestA = 0;
      Array.prototype.forEach.call(stage.querySelectorAll("svg[viewBox]"), function (sv) {
        if (sv.closest(".sp-nofit")) return;
        var vb = sv.viewBox && sv.viewBox.baseVal;
        if (!vb || !vb.width || !vb.height) return;
        if (vb.width * vb.height > bestA) { bestA = vb.width * vb.height; best = sv; }
      });
      if (!best) return;
      var vb = best.viewBox.baseVal;
      best.style.maxWidth = "none"; best.style.height = "auto";
      var cs = getComputedStyle(stage);
      var padW = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), padH = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      var availW = stage.clientWidth - padW, availH = stage.clientHeight - padH;
      if (!(availW > 0) || !(availH > 0)) return;
      // Høyden på alt innholdet i scenen (figuren kan stå over, under eller ved siden av paneler og arrayer)
      // (summen av barna, ikke spennet: marginer med auto skyver ellers innholdet fra hverandre)
      function innhold() {
        var sum = 0;
        Array.prototype.forEach.call(stage.children, function (c) {
          var r = c.getBoundingClientRect();
          if (r.height && getComputedStyle(c).position !== "absolute") sum += r.height + 6;
        });
        return sum;
      }
      function prov(sk) { best.style.width = Math.round(vb.width * sk) + "px"; }
      // Figurens egen plass (boksen den står i, f.eks. .gv-fig ved siden av et panel eller en rutenettcelle)
      // bestemmer bredden: med width 100 % fyller figuren nettopp den plassen
      best.style.width = "100%";
      var parW = Math.min(availW, best.getBoundingClientRect().width || availW);
      function forStor() { return innhold() > availH + 1 || best.getBoundingClientRect().width > parW + 1; }
      // Start med full bredde, og krymp mot plassen i høyden (innholdet antas å vokse omtrent med figuren)
      var sk = Math.max(FIT_MIN, Math.min(FIT_MAX, parW / vb.width));
      prov(sk);
      for (var it = 0; it < 4 && forStor() && sk > FIT_MIN; it++) {
        var h = innhold(), f = h > availH ? availH / h : 0.95;
        sk = Math.max(FIT_MIN, sk * Math.min(0.98, f));
        prov(sk);
      }
      while (forStor() && sk > FIT_MIN) { sk = Math.max(FIT_MIN, sk * 0.9); prov(sk); }
    }

    function togglePlay() {
      if (timer) stopPlay();
      else {
        if (idx >= steps.length - 1) goto(0); else freshen();
        timer = setInterval(function () {
          if (idx >= steps.length - 1) { stopPlay(); return; }
          idx++; renderStep();
        }, speed);
        playLabel(true);
        paintGjett(false);   // spørsmålet skjules mens autospill går
      }
    }
    function stopPlay() {
      var spilte = !!timer;
      if (timer) { clearInterval(timer); timer = null; }
      playLabel(false);
      if (spilte && steps.length && !measuring) paintGjett(false);
    }

    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === " ") { e.preventDefault(); togglePlay(); }
    });

    // Snarveier (piltaster / mellomrom): virker når pekeren er over demoen,
    // slik at vi ikke stjeler sidens egen scrolling når demoen bare ligger synlig lenger nede.
    // (Tastaturbrukere: fokusér scenen – egen handler over gjelder da.)
    var hovering = false;
    wrap.addEventListener("mouseenter", function () { hovering = true; });
    wrap.addEventListener("mouseleave", function () { hovering = false; });
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented) return;
      if (!hovering && !fsOn) return;                   // bare når musa er over demoen (eller i fullskjerm)
      if (!fsOn && wrap.offsetParent === null) return;  // demoen ligger i en skjult fane (fast lag har ingen offsetParent)
      if (!steps.length) return;
      var ae = document.activeElement, tag = ae && ae.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ae && ae.isContentEditable)) return;
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === " " && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); togglePlay(); }
    });

    // Nivåbytte (lokalt eller fra toppen): tegn forklaring + visualisering på nytt
    scope.onChange(function () { if (steps.length) { renderStep(); stabilize(); } });

    // Når fanen vises første gang (fra core.js tabs-event): sørg for layout
    var shown = false;
    // Hendelsen sendes på fane-panelet (som ligger utenfor host), så vi lytter der.
    var panelEl = (host.closest && host.closest("[data-panel]")) || host;
    panelEl.addEventListener("in:shown", function () { if (!shown && steps.length) { shown = true; renderStep(); stabilize(); } });

    /* ---------- Fullskjerm (fra IN2090) ---------- */
    var fsOn = false, fsNative = false, fsFokusFoer = null, fsX = 0, fsY = 0;
    function fsPaint() {
      if (!bFs) return;
      // Smal skjerm: bare ikonet vises (.sp-fs-tx skjules), navnet står i aria-label
      bFs.innerHTML = fsOn ? "<span aria-hidden=\"true\">✕</span><span class=\"sp-fs-tx\"> Avslutt fullskjerm</span>"
                           : "<span aria-hidden=\"true\">⛶</span><span class=\"sp-fs-tx\"> Fullskjerm</span>";
      bFs.setAttribute("aria-label", fsOn ? "Avslutt fullskjerm" : "Fullskjerm");
      bFs.title = fsOn ? "Avslutt fullskjerm (Esc)" : "Vis demoen i fullskjerm";
    }
    function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }

    /* Pseudokoden i fullskjerm (T9, 09.12.2026). Koden står utenfor spilleren på siden, så laget får en kopi
       (.sp-fs-kode) som følger aktiv linje: radenes klasser speiles fra originalen i hvert steg. Originalen blir
       stående, så siden under ikke endrer høyde. Scenen og kodepanelet står i .sp-fs-midt: ved siden av hverandre
       i landskap, kode under på smal eller stående skjerm (styles.css). Valget huskes i in2010:fs-kode
       (standard: vist). Knappen og hurtigtasten K finnes bare når demoen har kode. */
    var KKEY = "in2010:fs-kode";
    var kodeVis = IN.store ? IN.store.get(KKEY, "1") !== "0" : true;
    var kodePar = [], kodePanel = null, kodeMidt = null, kodeGruppe = null, kodeForrige = [], kodeVent = null;
    /* Pensumkall (T11): er demoens kode samme løsning som en blokk med bryteren «Uten/Med pensumalgoritme» under
       «Løsning», viser panelet bryteren, variantene og infoboksen (IN.pensumKall.fullskjerm i pensum-kall.js) i stedet
       for en kopi. Bryterne på siden og i panelet følger hverandre. Aktiv linje følger varianten som har demoens
       linjer; den andre varianten får en merknad. Filene lastes ved behov, og panelet bygges da på nytt. */
    var PK_FILER = ["assets/js/pensum-kall-data.js", "assets/js/pensum-kall.js"];
    function kodePk(src) {
      if (!src.closest("details.examtask")) return null;
      if (!IN.pensumKall) {
        if (IN.loadScripts && !kodeVent) kodeVent = IN.loadScripts(PK_FILER);
        return null;
      }
      var x = IN.pensumKall.fullskjerm ? IN.pensumKall.fullskjerm(src) : null;
      if (x && x.laster) { if (!kodeVent) kodeVent = x.laster; return null; }
      return x;
    }
    function kodeOmbygg() {
      if (!fsOn) return;
      kodeDemonter(true);
      kodeMonter();
      if (steps.length) renderStep();
    }
    function kodeKilder() {
      if (!opts.pseudo) return [];
      if (opts.pseudo.el && document.body.contains(opts.pseudo.el)) return [opts.pseudo.el];
      // Flere pseudokoder (eksamensdemo med kall-linjer): nærmeste område rundt spilleren som har kode
      var area = wrap.parentElement;
      while (area && area !== document.body && !area.querySelector(".pseudo:not(.interactive)")) area = area.parentElement;
      if (!area || area === document.body) return [];
      return Array.prototype.filter.call(area.querySelectorAll(".pseudo:not(.interactive)"), function (p) { return !wrap.contains(p); });
    }
    function kodeBygg() {
      kodePar = [];
      kodePanel = el("div", { class: "sp-fs-kode", role: "region", "aria-label": "Pseudokode" });
      var kilder = kodeKilder();
      kodeGruppe = kilder.length > 1 && kilder[0].closest(".hs-pcs");
      if (kodeGruppe) kodePanel.classList.add("hs-pcs");
      kilder.forEach(function (src) {
        var hs = src.closest(".hs-pc"), blokk = el("div", { class: "sp-fs-kode-blokk" + (kilder.length > 1 && hs ? " hs-pc" : "") });
        // Navnet på prosedyren når det er flere: .hs-pc-title, ellers overskriften rett foran kodens vert (h4/h5)
        var forran = src.parentElement && src.parentElement.previousElementSibling;
        var tittel = kilder.length > 1 && ((hs && hs.querySelector(".hs-pc-title")) || (forran && /^H[45]$/.test(forran.tagName) && forran));
        if (tittel) blokk.appendChild(el("h5", { class: "hs-pc-title", text: tittel.textContent }));
        var pk = kodePk(src);
        if (pk) {
          blokk.appendChild(pk.el);
          kodePanel.appendChild(blokk);
          var par = { src: src, hs: hs, blokk: blokk, fra: src.querySelectorAll(".pc-line"), til: pk.rader() || [], pk: pk };
          kodePar.push(par);
          // Byttet variant (her eller på siden): ny rad-liste, og steget tegnes på nytt (aktiv linje, rulling, figur)
          pk.vedBytte(function () { par.til = pk.rader() || []; kodeForrige = []; if (fsOn && steps.length) renderStep(); });
          return;
        }
        var kopi = src.cloneNode(true);
        // Kopien er bare til å lese: ingen klikkbare rader i fokusrekkefølgen
        kopi.classList.remove("pc-clickable", "har-linjetips");
        Array.prototype.forEach.call(kopi.querySelectorAll("[tabindex],[role],[id]"), function (n) {
          n.removeAttribute("tabindex"); n.removeAttribute("role"); n.removeAttribute("id");
          if (n.classList.contains("pc-line")) n.removeAttribute("aria-label");
        });
        blokk.appendChild(kopi);
        kodePanel.appendChild(blokk);
        kodePar.push({ src: src, hs: hs, blokk: blokk, fra: src.querySelectorAll(".pc-line"), til: kopi.querySelectorAll(".pc-line") });
      });
      return kodePar.length > 0;
    }
    function kodeSync() {
      var aktive = [];
      kodePar.forEach(function (p) {
        for (var i = 0; i < p.til.length && i < p.fra.length; i++) {
          // Kall-linja og hjelpeprosedyrene i en pensumvariant beholder sin grønne markering
          var pkKl = p.pk ? (p.til[i].classList.contains("pk-kall") ? " pk-kall" : "") + (p.til[i].classList.contains("pk-hjelper") ? " pk-hjelper" : "") : "";
          p.til[i].className = p.fra[i].className.replace(/\s?\bsel\b/g, "") + pkKl;
          if (p.til[i].classList.contains("is-active")) aktive.push(p.til[i]);
        }
        if (p.hs) p.blokk.classList.toggle("on", p.hs.classList.contains("on"));
      });
      if (kodeGruppe) kodePanel.classList.toggle("has-on", kodeGruppe.classList.contains("has-on"));
      // Rull panelet (ikke siden) så aktiv linje står synlig, med litt luft over og under. Med flere aktive linjer
      // (kall-linja og linja i delprosedyren) følger vi den som er ny i dette steget.
      var nye = aktive.filter(function (r) { return kodeForrige.indexOf(r) < 0; });
      kodeForrige = aktive;
      if (nye.length) aktive = nye;
      if (!aktive.length || !kodePanel.clientHeight) return;
      var pr = kodePanel.getBoundingClientRect(), luft = 24;
      var topp = aktive[0].getBoundingClientRect().top, bunn = aktive[aktive.length - 1].getBoundingClientRect().bottom;
      if (bunn - topp > pr.height - 2 * luft) bunn = aktive[0].getBoundingClientRect().bottom;
      if (topp < pr.top + luft) kodePanel.scrollTop += topp - pr.top - luft;
      else if (bunn > pr.bottom - luft) kodePanel.scrollTop += bunn - pr.bottom + luft;
    }
    function kodePaint() {
      if (!bKode) return;
      bKode.hidden = !(fsOn && kodePar.length);
      bKode.setAttribute("aria-pressed", kodeVis ? "true" : "false");
      bKode.innerHTML = "<span aria-hidden=\"true\">{ }</span> " + (kodeVis ? "Skjul kode" : "Vis kode");
      bKode.title = (kodeVis ? "Skjul pseudokoden" : "Vis pseudokoden") + " (K)";
    }
    // Inn i fullskjerm: scenen (rammen) flyttes inn i .sp-fs-midt sammen med kodepanelet; ut igjen ved Esc
    function kodeMonter() {
      if (IN.store) kodeVis = IN.store.get(KKEY, "1") !== "0";   // valget kan være endret i en annen demo
      var ventFoer = kodeVent;
      var bygd = !!bKode && kodeBygg();
      // Pensumkall-filene ble etterspurt nå: bygg panelet på nytt når de er lastet (én gang per fullskjerm)
      if (kodeVent && kodeVent !== ventFoer) kodeVent.then(function () { kodeOmbygg(); }, function () {});
      if (!bygd) { kodePaint(); return; }
      kodeMidt = el("div", { class: "sp-fs-midt" });
      wrap.insertBefore(kodeMidt, frame);
      kodeMidt.appendChild(frame);
      kodeMidt.appendChild(kodePanel);
      kodeVisning();
    }
    function kodeDemonter(ombygg) {
      kodePar.forEach(function (p) { if (p.pk) p.pk.av(); });
      if (!ombygg) kodeVent = null;
      if (kodeMidt) { wrap.insertBefore(frame, kodeMidt); wrap.removeChild(kodeMidt); }
      kodeMidt = null; kodePanel = null; kodePar = []; kodeGruppe = null; kodeForrige = [];
      wrap.classList.remove("sp-fs-kode-paa");
      kodePaint();
    }
    function kodeVisning() {
      var paa = kodeVis && !!kodePanel;
      if (kodePanel) kodePanel.hidden = !paa;
      wrap.classList.toggle("sp-fs-kode-paa", paa);
      kodePaint();
    }
    function kodeVeksle() {
      if (!fsOn || !kodePar.length) return;
      kodeVis = !kodeVis;
      if (IN.store) IN.store.set(KKEY, kodeVis ? "1" : "0");
      kodeVisning();
      // Figuren skaleres på nytt til plassen som nå er igjen (og panelet ruller til aktiv linje)
      if (steps.length) renderStep();
    }
    function fsRelayout() {
      measuredW = 0;
      stabilize();
      // Én gang til når nettleserens fullskjerm har fått sin endelige størrelse
      setTimeout(function () { if (stale()) stabilize(); else if (fsOn) renderStep(); }, 250);
    }
    function fsEnter() {
      if (fsOn) return;
      if (IN._spFs && IN._spFs !== fsExit) IN._spFs();
      fsOn = true; IN._spFs = fsExit;
      fsFokusFoer = document.activeElement;
      fsX = window.scrollX; fsY = window.scrollY;   // samme rulleposisjon tilbake etter Esc
      wrap.classList.add("sp-fs");
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-label", "Demo i fullskjerm");
      document.documentElement.classList.add("sp-fs-aapen");
      if (dock) dock.hidden = true;
      kodeMonter();
      var de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen;
      fsNative = false;
      if (rq && !fsElement()) {
        try {
          var pr = rq.call(de);
          fsNative = true;
          if (pr && pr.then) pr.then(null, function () { fsNative = false; });
        } catch (e) { fsNative = false; }
      }
      fsPaint();
      fsRelayout();
      if (bFs) bFs.focus({ preventScroll: true });
    }
    function fsExit(fraHendelse) {
      if (!fsOn) return;
      fsOn = false; if (IN._spFs === fsExit) IN._spFs = null;
      wrap.classList.remove("sp-fs");
      wrap.removeAttribute("role"); wrap.removeAttribute("aria-modal"); wrap.removeAttribute("aria-label");
      document.documentElement.classList.remove("sp-fs-aapen");
      if (fsNative && fraHendelse !== true && fsElement()) {
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        try { var pr = ex && ex.call(document); if (pr && pr.then) pr.then(null, function () {}); } catch (e) { /* ingen fullskjerm */ }
      }
      fsNative = false;
      kodeDemonter();
      fsPaint();
      fsRelayout();
      var tilbake = bFs || fsFokusFoer;
      if (tilbake && tilbake.focus) tilbake.focus({ preventScroll: true });
      // Tilbake til nøyaktig samme sted på siden (ikke scrollIntoView, som flyttet siden). Nettleserens fullskjerm
      // kan avslutte litt etter, så posisjonen settes på nytt i neste bilde og etter omtegningen i fsRelayout.
      var x = fsX, y = fsY, tilbakeTil = function () { if (!fsOn) window.scrollTo({ left: x, top: y, behavior: "instant" }); };
      tilbakeTil();
      if (window.requestAnimationFrame) requestAnimationFrame(tilbakeTil);
      setTimeout(tilbakeTil, 300);
    }
    if (bFs) {
      fsPaint();
      var fsEndret = function () { if (fsOn && fsNative && !fsElement()) fsExit(true); };
      document.addEventListener("fullscreenchange", fsEndret);
      document.addEventListener("webkitfullscreenchange", fsEndret);
      document.addEventListener("keydown", function (e) {
        if (fsOn && e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); fsExit(); return; }
        // K: vis/skjul pseudokoden (ikke mens man skriver i et felt, og ikke med Ctrl/Alt/Cmd)
        if (fsOn && (e.key === "k" || e.key === "K") && !e.defaultPrevented && !e.ctrlKey && !e.altKey && !e.metaKey && kodePar.length) {
          var ae = document.activeElement, tg = ae && ae.tagName;
          if (tg === "INPUT" || tg === "TEXTAREA" || tg === "SELECT" || (ae && ae.isContentEditable)) return;
          e.preventDefault(); kodeVeksle();
        }
      });
      // Tab blir i laget: fokus som havner utenfor (bak laget) sendes tilbake til knappen
      document.addEventListener("focusin", function (e) {
        if (!fsOn || wrap.contains(e.target)) return;
        if (e.target && e.target.closest && e.target.closest(".sym-tip, .bt-tip, [role=tooltip]")) return;
        bFs.focus({ preventScroll: true });
      });
    }

    // Init
    if (opts.initial) setInput(opts.initial);
    else if (opts.presets) setInput(opts.presets[Object.keys(opts.presets)[0]]);

    return {
      goto: goto, next: function () { step(1); }, prev: function () { step(-1); },
      setInput: setInput, stabilize: stabilize, get steps() { return steps; }, get index() { return idx; },
      get fullskjerm() { return fsOn; }, fullskjermPaa: function () { fsEnter(); }, fullskjermAv: function () { fsExit(); },
      answer: function (v) { svarPaa(v); }
    };
  };
  /* ============================================================
     Gjett-spørsmål avledet fra stegdataene (09.12.2026)
     Fasiten er alltid det generatoren faktisk gjorde i neste steg, så den følger de samme reglene som demoen
     forklarer (også likhetsbruddene): Dijkstra og Prim tar ut eldste oppføring ved lik prioritet, Kruskal tar
     kanter med lik vekt i alfabetisk rekkefølge, og heapene bytter bare ved streng ulikhet.
       Dijkstra (frame "Dijkstra", linje 7 «Ta ut u»): hvilken node tas ut av køen nå?
       Prim (frame "Prim", linje 6 «Ta ut»): hvilken kant tas ut av køen og legges i treet nå?
       Kruskal (frame "Kruskal"): hvilken kant blir den neste som tas med i T?
       Heap (HeapInsert linje 4, RemoveMin linje 9, BubbleDown(Min) linje x09): bytte eller stopp?
     Steg som alt har spor, røres ikke. Spørsmål med bare ett mulig svar lages ikke.
     ============================================================ */
  function stripTags(s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, ""); }
  function struck(s) { return /^\s*<s>/.test(String(s)); }
  function alfa(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function varOf(s, name) {
    var vs = (s && s.vars) || [];
    for (var i = 0; i < vs.length; i++) if (vs[i] && vs[i].name === name) return vs[i].value;
    return undefined;
  }
  function koPanel(s) {
    var p = (s && s.panel) || [];
    for (var i = 0; i < p.length; i++) if (p[i] && /^Prioritetskø/.test(p[i].label || "")) return p[i].items || [];
    return null;
  }
  function lagSpor(sporsmal, valg, svar, forklaring) {
    var f = valg.indexOf(svar);
    if (f < 0 || valg.length < 2) return null;
    return { sporsmal: sporsmal, valg: valg, fasit: f, forklaring: forklaring, auto: true };
  }

  function sporDijkstra(prev, s) {
    var m = s.frame === "Dijkstra" && s.line === 7 && /^Ta ut (.+)$/.exec(String(s.tag || ""));
    if (!m) return null;
    var u = m[1], items = koPanel(prev);
    if (!items) return null;
    var live = [];
    items.forEach(function (it) {
      if (struck(it)) return;
      var q = /^(.+):([^:]+)$/.exec(stripTags(it));
      if (q) live.push({ v: q[1], p: q[2] });
    });
    // Køpanelet er sortert slik demoen tar ut (prioritet, så eldste først): første levende oppføring skal være u
    if (!live.length || live[0].v !== u) return null;
    var p = live[0].p, like = live.filter(function (x) { return x.p === p && x.v !== u; }).map(function (x) { return x.v; });
    var valg = live.map(function (x) { return x.v; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(alfa);
    var fk = u + " har lavest prioritet (" + p + ") av nodene i køen som ikke er ferdige. Overstrekte oppføringer er gamle og teller ikke." +
      (like.length ? " " + like.join(" og ") + " har også " + p + ", men ved lik prioritet tas den eldste oppføringen ut først." : "");
    return lagSpor({
      eli5: "Hvilken node tar Dijkstra ut av køen nå? Se etter den med kortest avstand.",
      normal: "Hvilken node gir RemoveMin(queue) nå?",
      teknisk: "Hvilken node u gir RemoveMin(queue) nå (dist[u] blir endelig)?"
    }, valg, u, fk);
  }

  function sporPrim(prev, s) {
    if (s.frame !== "Prim" || s.line !== 6 || !/^Ta ut/.test(String(s.tag || ""))) return null;
    var p = varOf(s, "p"), u = varOf(s, "u");
    if (p == null || p === "null" || u == null) return null;
    var items = koPanel(prev);
    if (!items) return null;
    var live = [];
    items.forEach(function (it) {
      if (struck(it)) return;
      var q = /^\(([^,]+),([^)]+)\):(.+)$/.exec(stripTags(it));
      if (q && q[1] !== "null") live.push({ a: q[1], v: q[2], w: q[3] });
    });
    if (!live.length || live[0].a !== p || live[0].v !== u) return null;
    var w = live[0].w, navn = function (x) { return x.a + "–" + x.v; };
    var like = live.slice(1).filter(function (x) { return x.w === w; }).map(navn);
    var valg = live.slice(0, 6).map(navn).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(alfa);
    var fk = p + "–" + u + " er den letteste kanten (" + w + ") fra treet til en node utenfor. Overstrekte kanter går til noder som alt er i treet." +
      (like.length ? " " + like.join(" og ") + " veier også " + w + ", men ved lik vekt tas den eldste oppføringen i køen ut først." : "");
    return lagSpor({
      eli5: "Hvilken kabel tar Prim nå? Den billigste som går fra treet til en ny node.",
      normal: "Hvilken kant (p, u) tar Prim ut av køen og legger i treet nå?",
      teknisk: "Hvilken kant (p, u) gir RemoveMin(queue) nå, med u ∉ parents?"
    }, valg, p + "–" + u, fk);
  }

  function kruskalKant(s) {
    var u = varOf(s, "u"), v = varOf(s, "v");
    return u != null && v != null ? { u: u, v: v } : null;
  }
  function kruskalVekt(s, e) {
    var p = (s.panel && s.panel[0] && s.panel[0].items) || [];
    for (var i = 0; i < p.length; i++) {
      var q = /^(\S+)–(\S+) (\S+)/.exec(stripTags(p[i]));
      if (q && ((q[1] === e.u && q[2] === e.v) || (q[1] === e.v && q[2] === e.u))) return q[3];
    }
    return null;
  }
  function sporKruskal(steps, k) {
    var s = steps[k], prev = steps[k - 1];
    var beslutning = function (x) { return x && x.frame === "Kruskal" && (x.line === 5 || x.line === 6); };
    if (!beslutning(s)) return null;
    if (beslutning(prev) && prev.line === 5) return null;   // spørsmålet står før første kant etter forrige «Ta med»
    var j = k, forkast = [];
    while (j < steps.length && beslutning(steps[j]) && steps[j].line === 5) { forkast.push(kruskalKant(steps[j])); j++; }
    if (j >= steps.length || !beslutning(steps[j]) || steps[j].line !== 6) return null;
    var tatt = kruskalKant(steps[j]);
    if (!tatt || forkast.some(function (e) { return !e; })) return null;
    var kand = forkast.concat([tatt]);
    // To kanter til fra resten av den sorterte lista, så svaret ikke alltid er den siste
    for (var z = j + 1; z < steps.length && kand.length < forkast.length + 3 && beslutning(steps[z]); z++) kand.push(kruskalKant(steps[z]));
    var navn = function (e) { return e.u + "–" + e.v; };
    var valg = kand.filter(Boolean).map(navn).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 6).sort(alfa);
    var w = kruskalVekt(steps[j], tatt);
    var fk = (forkast.length ? forkast.map(navn).join(" og ") + (forkast.length > 1 ? " ville laget sykler" : " ville laget en sykel") + " (endene ligger alt i samme tre), så " + (forkast.length > 1 ? "de" : "den") + " hoppes over. " : "") +
      navn(tatt) + (w ? " (" + w + ")" : "") + " er den letteste kanten som er igjen mellom to ulike trær. Kanter med lik vekt tas i alfabetisk rekkefølge.";
    return lagSpor({
      eli5: "Hvilken kabel blir den neste Kruskal tar med?",
      normal: "Hvilken kant blir den neste som legges til i T?",
      teknisk: "Hvilken kant {u, v} blir den neste som legges til i T?"
    }, valg, navn(tatt), fk);
  }

  var BYTT = "Bytt", STOPP = "Stopp";
  function sporHeap(prev, s) {
    var A = s.array || [], e, x, y, bytt, fk, q;
    if (s.frame === "HeapInsert" && s.line === 4 && (s.tag === "Sammenlign" || s.tag === "Stopp") && s.edge) {
      var par = s.edge[0], i = s.edge[1];
      x = A[i]; y = A[par]; bytt = s.tag === "Sammenlign";
      fk = bytt ? "Forelderen " + y + " er større enn " + x + ", så de bytter (boble opp)."
                : "Forelderen " + y + " er ikke større enn " + x + ", så " + x + " står riktig." + (x === y ? " Like verdier gir ikke bytte: vilkåret er A[forelder] > A[i]." : "");
      q = { eli5: "Må " + x + " bytte plass med tallet over seg, eller står det riktig?",
            normal: "Bytter " + x + " plass med forelderen, eller stopper boble opp?",
            teknisk: "Holder A[⌊(i − 1)/2⌋] > A[i] for i = " + i + ", så vi bytter, eller stopper løkka?" };
      return lagSpor(q, [BYTT, STOPP], bytt ? BYTT : STOPP, fk);
    }
    if (s.frame === "RemoveMin" && s.line === 9 && (s.tag === "Sammenlign" || s.tag === "Står riktig") && s.edge) {
      e = s.edge; x = A[e[0]]; y = A[e[1]]; bytt = s.tag === "Sammenlign";
      fk = bytt ? x + " er større enn det minste barnet, " + y + ", så de bytter (boble ned)."
                : x + " er ikke større enn det minste barnet, " + y + ", så heap-egenskapen holder." + (x === y ? " Like verdier gir ikke bytte: vilkåret for å stoppe er A[i] ≤ A[j]." : "");
      q = { eli5: "Må " + x + " bytte plass med det minste barnet, eller står det riktig?",
            normal: "Bytter " + x + " plass med det minste barnet, eller stopper vi?",
            teknisk: "Er A[i] ≤ A[j] (stopp), eller bytter vi A[i] og A[j]?" };
      return lagSpor(q, [BYTT, STOPP], bytt ? BYTT : STOPP, fk);
    }
    if ((s.frame === "BubbleDown" || s.frame === "BubbleDownMin") && s.line != null && s.line % 100 === 9) {
      var isMax = s.frame === "BubbleDown", key = isMax ? "largest" : "smallest";
      var ii = varOf(s, "i"), ss = varOf(s, key), left = varOf(s, "left"), n = varOf(s, "n");
      if (typeof ii !== "number" || typeof ss !== "number" || typeof left !== "number" || typeof n !== "number") return null;
      if (left >= n) return null;   // løvnode: ingenting å gjette
      bytt = ss !== ii;
      // Verdiene før et eventuelt bytte står i dette steget (byttet kommer i neste)
      x = A[ii];
      var barn = [left, left + 1].filter(function (c) { return c < n; }).map(function (c) { return A[c]; });
      var ord = isMax ? "største" : "minste", mer = isMax ? "større" : "mindre";
      fk = bytt ? "Barnet " + A[ss] + " er " + mer + " enn " + x + ", så de bytter, og " + x + " synker ett nivå."
                : "Ingen av barna (" + barn.join(" og ") + ") er " + mer + " enn " + x + ", så " + x + " står riktig." +
                  (barn.indexOf(x) >= 0 ? " Et barn med lik verdi gir ikke bytte." : "");
      q = { eli5: "Må " + x + " bytte plass med det " + ord + " barnet, eller står det riktig?",
            normal: "Bytter " + x + " plass med det " + ord + " barnet, eller står det riktig?",
            teknisk: "Blir " + key + " ≠ i (bytt og kall rekursivt), eller er " + key + " = i (stopp)?" };
      return lagSpor(q, [BYTT, STOPP], bytt ? BYTT : STOPP, fk);
    }
    return null;
  }

  IN.stepPlayer.utledSpor = function (steps) {
    if (!steps || steps.length < 2) return steps;
    for (var k = 1; k < steps.length; k++) {
      var s = steps[k], prev = steps[k - 1];
      if (!s || !prev || s.spor) continue;
      var sp = null;
      try { sp = sporDijkstra(prev, s) || sporPrim(prev, s) || sporKruskal(steps, k) || sporHeap(prev, s); }
      catch (e) { sp = null; }
      if (sp) s.spor = sp;
    }
    return steps;
  };
})();
