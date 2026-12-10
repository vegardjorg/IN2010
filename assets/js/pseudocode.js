/* ============================================================
   IN2010 guide · pseudocode.js
   Pseudokode i eksamensformat (samme form som lysarkene):
   tokenizer, renderer med linjemarkering, nivåstyrt linjeforklarer,
   Big-O-boks og Parsons-øving ("sorter linjene"). Klassisk script.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var el = IN.el, clear = IN.clear;

  IN.algos = IN.algos || {};

  /* ---------- Tokenizer ---------- */
  var KEYWORDS = {
    Procedure:1, Function:1, "for":1, to:1, down:1, downto:1, "do":1, "while":1, "if":1, then:1,
    "else":1, elseif:1, "return":1, and:1, or:1, not:1, "new":1, swap:1, "true":1, "false":1,
    "null":1, "break":1, "continue":1, append:1, "in":1, is:1, mod:1, repeat:1, until:1,
    each:1, of:1, "then":1, error:1, yield:1
  };
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  /* Gruppe 2 = symboler med innhold (⌊…⌋, ⌈…⌉, |V|, |E|, |A|, w(u, v)) – pakkes i .sym med forklaring
     (ordlista i symboler.js, tipset i core.js). Teksten (textContent) blir nøyaktig den samme som før. */
  var RE = /(\/\/[^\n]*)|(⌊[^⌊⌋\n]{1,60}⌋|⌈[^⌈⌉\n]{1,60}⌉|\|[A-Z]\||\bw\([a-z]\w{0,3}, ?[a-z]\w{0,3}\))|([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9']*|\[[^\]\n]*\])+)|(\d+)|([A-Za-z_][A-Za-z0-9_']*)|(\s+)|([\s\S])/;

  function symOpen(id, arg, cls) {
    return '<span class="' + (cls ? cls + " " : "") + 'sym" data-sym="' + id + '"' + (arg ? ' data-arg="' + arg + '"' : "") + ">";
  }
  // Ren tekst (kommentar, A[...]-token, Input/Output) → escapet HTML med symbolene pakket inn.
  function symPlain(s) {
    var SY = IN.SYMBOLER, hits = SY ? SY.scan(s) : [];
    if (!hits.length) return esc(s);
    var out = "", pos = 0;
    hits.forEach(function (h) {
      out += esc(s.slice(pos, h.i)) + symOpen(h.id, h.arg) + esc(s.substr(h.i, h.n)) + "</span>";
      pos = h.i + h.n;
    });
    return out + esc(s.slice(pos));
  }
  function symGroup(t) {
    var c = t.charAt(0);
    if (c === "⌊" || c === "⌈")
      return symOpen(c === "⌊" ? "floor" : "ceil") + c + tokenize(t.slice(1, -1)) + t.slice(-1) + "</span>";
    if (c === "|") {
      var L = t.charAt(1), id = (L === "V" || L === "E") ? L : "card";
      return symOpen(id, id === "card" ? L : null) + '|<span class="mono">' + L + "</span>|</span>";
    }
    return symOpen("weight") + '<span class="var">w</span>' + tokenize(t.slice(1)) + "</span>";   // w(u, v)
  }

  function tokenize(code) {
    var out = "", m, re = new RegExp(RE.source, "g"), SY = IN.SYMBOLER, ch;   // egen regex: tokenize kalles rekursivt
    var sym = !!SY;
    while ((m = re.exec(code)) !== null) {
      if (m[1] != null)      out += '<span class="cmt">' + (sym ? symPlain(m[1]) : esc(m[1])) + "</span>";
      else if (m[2] != null) out += sym ? symGroup(m[2]) : esc(m[2]);
      else if (m[3] != null) out += '<span class="mono">' + (sym ? symPlain(m[3]) : esc(m[3])) + "</span>";
      else if (m[4] != null) out += esc(m[4]);
      else if (m[5] != null) {
        var w = m[5];
        if (sym && w === "mod") out += symOpen("mod", null, "kw") + "mod</span>";
        else if (KEYWORDS[w]) out += '<span class="kw">' + esc(w) + "</span>";
        else if (/^[A-Z]/.test(w)) out += '<span class="mono">' + esc(w) + "</span>";
        else out += '<span class="var">' + esc(w) + "</span>";
      }
      else if (m[6] != null) out += m[6];
      else if (sym && (ch = SY.CHAR[m[7]])) out += symOpen(ch) + esc(m[7]) + "</span>";
      else                   out += esc(m[7]);
    }
    return out;
  }
  /* Tastatur: første forekomst av hvert symbol i en kodeboks får tabindex (ikke alle – en lang
     pseudokode med ← på hver linje skulle ellers gitt titalls tabulatorstopp). */
  function symFocus(box) {
    var seen = {};
    IN.qsa(".sym", box).forEach(function (s) {
      var k = s.getAttribute("data-sym") + (s.getAttribute("data-arg") || "");
      if (!seen[k]) { seen[k] = 1; s.tabIndex = 0; }
    });
  }
  IN.pseudo = IN.pseudo || {};
  IN.pseudo.tokenize = tokenize;
  IN.pseudo.symPlain = symPlain;

  /* Linjeforklaring: ingen flytende boks over koden. All pseudokode som ikke er
     linjeforklareren selv får «klikk en linje → forklaring under koden» (attachNotes),
     så forklaringen aldri dekker neste linje man vil trykke på. */

  function indentGuides(n) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<span class="indent">│  </span>';
    return s;
  }

  /* Normaliser linjer: Procedure-linja er linje 1, kropp fra 2. */
  function allLines(algo) {
    var head = { code: "Procedure " + algo.name + "(" + (algo.params || "") + ")", indent: 0, proc: true };
    return [head].concat(algo.lines.map(function (l) {
      return {
        code: l.code, indent: l.indent || 0,
        eli5: l.eli5, normal: l.normal != null ? l.normal : l.what,
        teknisk: l.teknisk != null ? l.teknisk : l.why,
        grense: l.grense || null,
        vardoc: l.vardoc || null
      };
    }));
  }

  /* «Hvorfor n − 1 og ikke n?» – valgfritt felt på en linje: { q, a }.
     a er en streng (samme på alle nivåer) eller { eli5, normal, teknisk }.
     Brukes bare der grensen (±1, < vs ≤, start på 0 vs 1) er en naturlig felle. */
  function grenseHTML(g, lvl) {
    if (!g) return "";
    var a = typeof g.a === "string" ? g.a : IN.level.pick(g.a, lvl);
    if (!a) return "";
    return '<div class="pc-grense"><span class="pc-grense-q">' + g.q + "</span> " + a + "</div>";
  }
  IN.pseudo.grenseHTML = grenseHTML;

  /* Variablene i linja (algo.vardoc): { navn: "kort forklaring" | { eli5, normal, teknisk } }.
     Under forklaringen vises variablene som står i den valgte linja, i rekkefølgen de står der.
     Linje 1 (Procedure …) viser parameterne. Et navn treffer bare som helt ord, og ikke etter punktum
     (left i v.left treffer ikke «left»); nøkler med punktum eller klammer («v.left», «A[i]») treffer ordrett.
     Et treff som ligger inni et lengre treff («v» i «v.left»), vises ikke. */
  /* En linje kan ha egen vardoc (når flere prosedyrer er slått sammen i én blokk); ellers algoritmens. */
  function docFor(algo, line) { return (line && line.vardoc) || (algo && algo.vardoc) || null; }
  function varsIn(doc, code) {
    if (!doc || !code) return [];
    /* Alle forekomster per nøkkel; en nøkkel skjules bare når hver forekomst ligger inni en lengre nøkkel (H[A[i]] skjuler ikke en egen i). */
    var spans = [];
    Object.keys(doc).forEach(function (k) {
      var m;
      if (/^[\p{L}_][\p{L}\p{N}_']*$/u.test(k)) {
        var re = new RegExp("(?<![\\p{L}\\p{N}_.'])" + k + "(?![\\p{L}\\p{N}_'])", "gu");
        while ((m = re.exec(code))) spans.push({ k: k, a: m.index, b: m.index + k.length });
      } else {
        var p = code.indexOf(k);
        while (p >= 0) { spans.push({ k: k, a: p, b: p + k.length }); p = code.indexOf(k, p + 1); }
      }
    });
    var hits = [], seen = {};
    spans.sort(function (x, y) { return x.a - y.a; }).forEach(function (h) {
      if (seen[h.k]) return;
      var inne = spans.some(function (o) { return o.k !== h.k && o.a <= h.a && o.b >= h.b && (o.b - o.a) > (h.b - h.a); });
      if (!inne) { seen[h.k] = true; hits.push(h); }
    });
    return hits;
  }
  function varsHTML(algo, code, lvl, line) {
    var doc = docFor(algo, line), hits = varsIn(doc, code);
    if (!hits.length) return "";
    return '<dl class="pc-vars" aria-label="Variablene i linja">' + hits.map(function (h) {
      var d = doc[h.k];
      var txt = typeof d === "string" ? d : IN.level.pick(d, lvl);
      return txt ? "<dt><code>" + esc(h.k) + "</code></dt><dd>" + txt + "</dd>" : "";
    }).join("") + "</dl>";
  }
  IN.pseudo.varsHTML = varsHTML;

  /* ---------- render(host, algo, opts) ---------- */
  IN.pseudo.render = function (host, algo, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    var lines = allLines(algo);
    var box = el("div", { class: "pseudo" + (opts.interactive ? " interactive" : "") });

    if (opts.head !== false) {
      var head = el("div", { class: "pc-head" });
      if (algo.input)  head.appendChild(el("span", { class: "pc-io", html: "<b>Input:</b> " + symPlain(algo.input) }));
      if (algo.output) head.appendChild(el("span", { class: "pc-io", html: "<b>Output:</b> " + symPlain(algo.output) }));
      if (algo.input || algo.output) box.appendChild(head);
    }

    lines.forEach(function (l, i) {
      var lineNo = i + 1;
      var row = el("div", { class: "pc-line", "data-line": lineNo });
      row.appendChild(el("span", { class: "ln", text: String(lineNo) }));
      row.appendChild(el("span", { class: "code", html: '<span class="pc-ind">' + indentGuides(l.indent) + '</span><span class="pc-txt">' + tokenize(l.code) + "</span>" }));
      if (l.grense) {
        row.classList.add("has-grense");
        row.appendChild(el("span", { class: "pc-grense-mark", title: l.grense.q, "aria-hidden": "true", text: "?" }));
      }
      if (opts.interactive) {
        row.tabIndex = 0;
        row.setAttribute("role", "button");
        row.setAttribute("aria-label", "Linje " + lineNo);
      }
      box.appendChild(row);
    });
    symFocus(box);
    clear(host); host.appendChild(box);

    var clickHandlers = [];
    function rowByNo(n) { return box.querySelector('.pc-line[data-line="' + n + '"]'); }
    function fire(n) {
      var data = lines[n - 1];
      clickHandlers.forEach(function (fn) { fn(n, data); });
    }
    if (opts.interactive) {
      IN.qsa(".pc-line", box).forEach(function (row) {
        var n = +row.getAttribute("data-line");
        row.addEventListener("click", function () { fire(n); });
        row.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fire(n); }
        });
      });
    }

    var handleObj = {
      el: box,
      lines: lines,
      highlight: function (n) {
        IN.qsa(".pc-line.is-active", box).forEach(function (r) { r.classList.remove("is-active"); });
        var r = rowByNo(n); if (r) { r.classList.add("is-active"); if (IN.pseudo._hl) IN.pseudo._hl.push(r); }
      },
      select: function (n) {
        IN.qsa(".pc-line.sel", box).forEach(function (r) { r.classList.remove("sel"); });
        var r = rowByNo(n); if (r) { r.classList.add("sel"); }
      },
      clear: function () { IN.qsa(".pc-line.is-active", box).forEach(function (r) { r.classList.remove("is-active"); }); },
      onLineClick: function (fn) { clickHandlers.push(fn); },
      rowByNo: rowByNo
    };
    // Demoens pseudokode huskes, så linjeforklareren kan bruke den i stedet for å vise koden to ganger (F10).
    if (!opts.interactive) REG.push({ algo: algo, box: box, handle: handleObj });
    // Linjeforklaring under koden (av i linjeforklareren, som har eget sidepanel).
    // Kode uten linjeforklaringer (kort, perfekt svar) blir klikkbar når den har variabelforklaringer.
    var harVardoc = algo && (algo.vardoc || (algo.lines || []).some(function (l) { return l.vardoc; }));
    if (!opts.interactive && (opts.tooltips !== false || harVardoc)) attachNotes({ box: box, handle: handleObj }, algo);
    // Linjetips i eksamensløsningene (pc-linjetips.js): motoren trenger algoritmen og linjene med forklaringer.
    if (!opts.interactive && !opts.pk && opts.enkel !== false) enkelBox(host, algo);
    if (!opts.interactive) {
      box._pcAlgo = algo; box._pcLines = lines;
      // Bryteren «Uten/Med pensumalgoritme» (pensum-kall.js) kjøres før linjetipsene, så de havner på variantene.
      if (!opts.pk) pensumKick(box);
      if (opts.linjetips === false) box.classList.add("pc-ingen-linjetips");
      else linjetipsKick(box);
    }
    return handleObj;
  };
  var REG = [];

  /* ---------- «Enkelt forklart» (algo.enkel) ----------
     Nedfellbar boks under koden: hele algoritmen som nummererte, helt enkle setninger,
     så man ser helheten før man leser linje for linje. Ett punkt er en streng (enkel HTML),
     eller { s: "Gjenta for hvert tall:", under: [ … ] } for det som skjer inni en løkke.
     Vises én gang per algoritme per fane, og aldri i eksamensoppgaver og løsninger (der står
     løsningen selv). data-enkel-off på et element slår boksen av for alt inni. */
  var ENKEL_OFF = ".examtask, .et-pf-ours, [data-enkel-off]";
  function enkelItems(list) {
    return "<ol>" + list.map(function (it) {
      if (typeof it === "string") return "<li>" + it + "</li>";
      return "<li>" + it.s + (it.under && it.under.length ? enkelItems(it.under) : "") + "</li>";
    }).join("") + "</ol>";
  }
  function enkelBox(host, algo, opts) {
    opts = opts || {};
    if (!algo || !algo.enkel || !algo.enkel.length || !host || !host.closest) return null;
    // Står boksen der den ikke skal (eksamensoppgave), eller har fanen alt samme algoritme forklart
    // (en demo og en «linje for linje» av samme kode)? Da tas den bort. Eksamenskort bygges ferdig før de
    // settes inn i siden, så sjekken gjentas til boksen står i siden.
    function wrong(det) {
      if (det.closest(ENKEL_OFF)) return true;
      var area = det.closest("[data-sub]") || det.closest("[data-panel]") || det.closest("section, main") || document.body;
      return IN.qsa(".pc-enkel", area).some(function (d) {
        return d !== det && d._algo === algo && !d.closest(ENKEL_OFF) && (d.compareDocumentPosition(det) & 4);   // 4 = d står foran
      });
    }
    function check(det, tries) {
      if (!det.parentNode) return;
      if (!det.isConnected) { if (tries < 40) setTimeout(function () { check(det, tries + 1); }, tries < 5 ? 0 : 250); return; }
      if (wrong(det)) det.parentNode.removeChild(det);
    }
    if (!opts.alltid && host.closest(ENKEL_OFF)) return null;
    var det = el("details", { class: "pc-enkel" });
    if (opts.open) det.open = true;
    det._algo = algo;
    det.appendChild(el("summary", { html: "<b>Enkelt forklart</b> <span class=\"pc-enkel-sub\">hva " +
      esc(algo.name || "algoritmen") + " gjør, steg for steg</span>" }));
    det.appendChild(el("div", { class: "pc-enkel-body", html: enkelItems(algo.enkel) }));
    host.appendChild(det);
    if (!opts.alltid) check(det, 0);
    return det;
  }
  IN.pseudo.enkel = enkelBox;

  /* Linjetipsene lastes først når en løsning med pseudokode faktisk vises (fanen «Løsning», .et-pf-ours).
     Løsningen bygges ferdig før den settes inn i siden, så vi sjekker etter at kallet er ferdig. */
  var LT_FILER = ["assets/js/pc-linjetips-data.js", "assets/js/pc-linjetips.js"], ltVent = [], ltLaster = false;
  function linjetipsKick(box) {
    setTimeout(function () {
      if (!box.closest(".et-pf-ours")) return;
      if (IN.pcLinjeTips) { IN.pcLinjeTips.blokk(box); return; }
      ltVent.push(box);
      if (ltLaster || !IN.loadScripts) return;
      ltLaster = true;
      IN.loadScripts(LT_FILER).then(function () {
        if (!IN.pcLinjeTips) return;
        ltVent.forEach(function (b) { IN.pcLinjeTips.blokk(b); });
        ltVent = [];
        IN.pcLinjeTips.start(document.body);
      }, function (e) { ltLaster = false; if (window.console) console.warn("[pseudocode] linjetips:", e && e.message); });
    }, 0);
  }

  /* Pensumkall: løsninger (.et-pf-ours) som kan bruke en pensumalgoritme, får bryteren «Uten pensumalgoritme /
     Med pensumalgoritme» og en infoboks (pensum-kall.js, data i pensum-kall-data.js). Filene lastes første gang
     en løsning med pseudokode vises, om siden ikke alt har dem. */
  var PK_FILER = ["assets/js/pensum-kall-data.js", "assets/js/pensum-kall.js"], pkVent = [], pkLaster = false;
  function pensumKick(box) {
    setTimeout(function () {
      if (!box.closest(".et-pf-ours")) return;
      if (IN.pensumKall) { try { IN.pensumKall.blokk(box); } catch (e) { if (window.console) console.error("[pseudocode] pensumkall:", e); } return; }
      pkVent.push(box);
      if (pkLaster || !IN.loadScripts) return;
      pkLaster = true;
      IN.loadScripts(PK_FILER).then(function () {
        if (!IN.pensumKall) return;
        pkVent.forEach(function (b) { try { IN.pensumKall.blokk(b); } catch (e) { if (window.console) console.error("[pseudocode] pensumkall:", e); } });
        pkVent = [];
      }, function (e) { pkLaster = false; if (window.console) console.warn("[pseudocode] pensumkall:", e && e.message); });
    }, 0);
  }

  /* Linjeforklaring rett på demoens pseudokode: klikk en linje, forklaringen står under koden.
     Brukes når samme algoritme allerede står i en demo på samme fane. */
  function attachNotes(entry, algo) {
    var box = entry.box, lines = entry.handle.lines;
    if (box._notes) return;
    box._notes = true;
    box.classList.add("pc-clickable");
    var harTekst = lines.some(function (l) { return !l.proc && (l.eli5 || l.normal || l.teknisk); });
    var hint = el("p", { class: "pc-notes-hint", text: harTekst ? "Klikk en kodelinje for forklaring." : "Klikk en kodelinje for å se variablene i den." });
    var panel = el("div", { class: "pc-notes", hidden: "" });
    var after = box.nextSibling;
    box.parentNode.insertBefore(hint, after);
    box.parentNode.insertBefore(panel, after);
    var sel = 0;
    function paint() {
      if (!sel) return;
      var l = lines[sel - 1];
      var e = l.proc ? PROC_TEXT : { eli5: l.eli5, normal: l.normal, teknisk: l.teknisk };
      var txt = IN.level.pick(e);
      clear(panel);
      var head = el("div", { class: "pc-notes-head" }, [
        el("span", { class: "tag", text: "Linje " + sel }),
        el("button", { class: "btn sm ghost pc-notes-x", type: "button", text: "Lukk", "aria-label": "Lukk forklaringen",
          onclick: function () { sel = 0; panel.hidden = true; hint.hidden = false;
            IN.qsa(".pc-line.sel", box).forEach(function (r) { r.classList.remove("sel"); }); } })
      ]);
      panel.appendChild(head);
      var vars = varsHTML(algo, l.code, IN.level.get ? IN.level.get() : undefined, l);
      if (txt || !vars) panel.appendChild(el("p", { html: txt || (harTekst ? "Ingen egen forklaring for denne linja." : "Ingen variabler i denne linja.") }));
      panel.insertAdjacentHTML("beforeend", vars);
      if (l.grense) panel.insertAdjacentHTML("beforeend", grenseHTML(l.grense, IN.level.get ? IN.level.get() : undefined));
      if (IN.symbolTips) IN.symbolTips(panel);
      panel.hidden = false; hint.hidden = true;
      entry.handle.select(sel);
    }
    IN.qsa(".pc-line", box).forEach(function (row) {
      var n = +row.getAttribute("data-line");
      row.classList.remove("has-tip");
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", "Linje " + n + ": vis forklaring");
      row.addEventListener("click", function () { sel = n; paint(); });
      row.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); sel = n; paint(); }
      });
    });
    IN.level.onChange(paint);
  }
  function findDemoBox(host, algo) {
    if (host.closest(".examtask")) return null;
    var panel = host.closest("[data-panel]"), sub = host.closest("[data-sub]");
    if (!panel) return null;
    for (var i = REG.length - 1; i >= 0; i--) {
      var e = REG[i];
      if (e.algo !== algo || !e.box.isConnected) continue;
      if (e.box.closest(".examtask") || e.box.closest(".pc-explainer")) continue;
      if (e.box.closest("[data-panel]") !== panel || e.box.closest("[data-sub]") !== sub) continue;
      return e;
    }
    return null;
  }
  // Skjul overskriften «Koden, linje for linje» / <details> når alle forklarerne under den er flyttet til demoen.
  function hideEmptyWrapper(host) {
    var det = host.closest("details");
    if (det && /linje for linje/i.test((det.querySelector("summary") || {}).textContent || "")) {
      var hosts = IN.qsa("[data-exp-host]", det);
      if (hosts.length && hosts.every(function (h) { return h.hidden; })) det.hidden = true;
      return;
    }
    function part(x) { return x && (x.hasAttribute("data-exp-host") || x.tagName === "H5"); }
    var h = host.previousElementSibling;
    while (part(h)) h = h.previousElementSibling;
    if (!h || h.tagName !== "H4" || !/linje for linje/i.test(h.textContent)) return;
    var all = [], n = h.nextElementSibling;
    while (part(n)) { if (n.hasAttribute("data-exp-host")) all.push(n); n = n.nextElementSibling; }
    if (all.length && all.every(function (x) { return x.hidden; })) h.hidden = true;
  }

  /* ---------- Big-O-boks ---------- */
  IN.pseudo.bigO = function (algo, opts) {
    var b = algo.bigO;
    if (!b) return null;
    if (opts && opts.compact) return bigOCompact(b);
    var box = el("div", { class: "card bigo" });
    box.appendChild(el("h3", { text: "Kjøretid og minne", style: "margin-top:.2rem" }));
    var grid = el("div", { class: "bigo-grid" });
    function cell(lbl, val) {
      if (val == null) return;
      grid.appendChild(el("div", { class: "bigo-cell" }, [
        el("div", { class: "bigo-lbl", text: lbl }),
        el("div", { class: "bigo-val", html: val })
      ]));
    }
    cell("Best", b.best); cell("Snitt", b.avg); cell("Verst", b.worst); cell("Minne", b.space);
    if (IN.oTrappIn) IN.oTrappIn(grid, ".bigo-val");
    box.appendChild(grid);
    if (b.stable != null || b.inplace != null) {
      var flags = el("div", { class: "pills", style: "margin:.5rem 0" });
      if (b.stable != null)  flags.appendChild(el("span", { class: "pill", html: '<span class="k">stabil</span> ' + (b.stable ? "ja" : "nei") }));
      if (b.inplace != null) flags.appendChild(el("span", { class: "pill", html: '<span class="k">in-place</span> ' + (b.inplace ? "ja" : "nei") }));
      box.appendChild(flags);
    }
    if (b.why) {
      var why = el("div", { class: "bigo-why" });
      box.appendChild(why);
      var paint = function () { why.innerHTML = "<b>Hvorfor:</b> " + IN.level.pick(b.why); if (IN.symbolTips) IN.symbolTips(why); };
      paint(); IN.level.onChange(paint);
    }
    return box;
  };

  /* Kompakt variant: ligger rett under pseudokoden, så kjøretiden er synlig mens man øver.
     Én linje (F9): «Kjøretid og minne · Best O(n) · Snitt … · Verst … · Minne … · stabil ja · in-place ja · Hvorfor?».
     O-trappen (F5) står foran rene O-klasser. «Hvorfor?» er en tekstknapp som folder ut begrunnelsen under linja. */
  function bigOCompact(b) {
    var box = el("div", { class: "bigo bigo-compact" });
    var line = el("div", { class: "bigo-line" }, [el("span", { class: "bigo-title", text: "Kjøretid og minne" })]);
    [["Best", b.best], ["Snitt", b.avg], ["Verst", b.worst], ["Minne", b.space]].forEach(function (p) {
      if (p[1] == null) return;
      var v = el("span", { class: "bigo-val", html: p[1] });
      var k = IN.oKlasse ? IN.oKlasse(v.textContent) : 0;
      if (k) v.insertAdjacentHTML("afterbegin", IN.oTrapp(k));
      line.appendChild(el("span", { class: "bigo-item" }, [el("span", { class: "bigo-lbl", text: p[0] }), v]));
    });
    if (b.stable != null)  line.appendChild(el("span", { class: "bigo-item bigo-flag", html: '<span class="bigo-lbl">stabil</span> ' + (b.stable ? "ja" : "nei") }));
    if (b.inplace != null) line.appendChild(el("span", { class: "bigo-item bigo-flag", html: '<span class="bigo-lbl">in-place</span> ' + (b.inplace ? "ja" : "nei") }));
    box.appendChild(line);
    if (b.why) {
      var body = el("div", { class: "bigo-why", hidden: "" });
      var btn = el("button", { class: "bigo-whybtn", type: "button", "aria-expanded": "false", text: "Hvorfor?" });
      btn.addEventListener("click", function () {
        var open = body.hidden; body.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      line.appendChild(btn);
      box.appendChild(body);
      var paint = function () { body.innerHTML = IN.level.pick(b.why); if (IN.symbolTips) IN.symbolTips(body); };
      paint(); IN.level.onChange(paint);
    }
    return box;
  }

  /* ---------- Nivåstyrt linjeforklarer ---------- */
  var PROC_TEXT = {
    eli5: "Dette er starten på oppskriften. Vi gir den et navn og sier hva den trenger å få inn for å virke.",
    normal: "Prosedyrens signatur: navnet og parameterne den tar inn.",
    teknisk: "Prosedyredeklarasjon. Input/Output står over; kjøretiden oppgis i boksen «Kjøretid og minne»."
  };
  IN.pseudo.explainer = function (host, algo, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    host.setAttribute("data-exp-host", "");
    // Står samme algoritme allerede i en demo på fanen? Da forklarer vi linjene der i stedet (F10).
    function tryDedupe() {
      var demo = findDemoBox(host, algo);
      if (!demo) return false;
      attachNotes(demo, algo);
      clear(host); host.hidden = true;
      var t = host.previousElementSibling;   // egen undertittel (flere prosedyrer i samme <details>)
      if (t && t.tagName === "H5") t.hidden = true;
      hideEmptyWrapper(host);
      return true;
    }
    if (opts.dedupe !== false) {
      if (host.isConnected) { if (tryDedupe()) return null; }
      // Bygges forklareren før demoen er satt inn i siden, avgjør vi det når alt er på plass.
      else setTimeout(function () { if (host.isConnected) tryDedupe(); }, 0);
    }
    clear(host);
    var wrap = el("div", { class: "pc-explainer" });
    var left = el("div");
    var right = el("div", { class: "panel" });
    wrap.appendChild(left); wrap.appendChild(right);
    host.appendChild(wrap);

    var handle = IN.pseudo.render(left, algo, { interactive: true, tooltips: false });
    if (opts.enkel !== false) enkelBox(host, algo);
    var head = el("div", { class: "pc-exp-head" });
    var scope = IN.levelScope({ initial: opts.initial || null });
    var body = el("div", { class: "pc-exp-body" });
    right.appendChild(head); right.appendChild(body);

    var sel = opts.start || 1;
    var procText = PROC_TEXT;
    function expl(n) {
      var l = handle.lines[n - 1];
      if (l.proc) return procText;
      return { eli5: l.eli5, normal: l.normal, teknisk: l.teknisk };
    }
    function paint() {
      var lvl = scope.get();
      clear(head);
      head.appendChild(el("span", { class: "tag", text: "Linje " + sel }));
      if (opts.levelSwitch) head.appendChild(scope.el);
      var e = expl(sel);
      var txt = IN.level.pick(e, lvl);
      clear(body);
      if (txt) body.appendChild(el("p", { html: txt }));
      else body.appendChild(el("p", { class: "pc-exp-hint", text: "Klikk en linje for forklaring." }));
      body.insertAdjacentHTML("beforeend", varsHTML(algo, handle.lines[sel - 1].code, lvl, handle.lines[sel - 1]));
      var g = handle.lines[sel - 1].grense;
      if (g) body.insertAdjacentHTML("beforeend", grenseHTML(g, lvl));
      if (IN.symbolTips) IN.symbolTips(body);
      handle.select(sel); handle.highlight(sel);
    }
    handle.onLineClick(function (n) { sel = n; paint(); });
    left.addEventListener("keydown", function (ev) {
      var dir = ev.key === "ArrowDown" ? 1 : ev.key === "ArrowUp" ? -1 : 0;
      if (!dir) return;
      ev.preventDefault();
      sel = Math.max(1, Math.min(handle.lines.length, sel + dir));
      var r = handle.rowByNo(sel); if (r) r.focus();
      paint();
    });
    scope.onChange(paint);
    paint();
    return { paint: paint, handle: handle, scope: scope };
  };

  /* ---------- Parsons ("sorter linjene") ---------- */
  IN.pseudo.parsons = function (host, algo, opts) {
    if (typeof host === "string") host = IN.qs(host);
    opts = opts || {};
    clear(host);
    var body = algo.lines.map(function (l, i) {
      return { code: l.code, indent: l.indent || 0, idx: i };
    });

    // Fasit: original rekkefølge + innrykk. Uavhengige nabolinjer (algo.parsonsSwap: grupper av indekser)
    // og like kodelinjer kan stå i hvilken som helst rekkefølge seg imellom – alle gyldige rekkefølger godtas.
    var groups = algo.parsonsSwap || [];
    function fits(idx, pos) {
      if (idx === pos || body[idx].code === body[pos].code) return true;
      return groups.some(function (g) { return g.indexOf(idx) >= 0 && g.indexOf(pos) >= 0; });
    }
    function solvedNow(st) { return st.every(function (row, pos) { return fits(row.idx, pos); }); }
    // Start: stokket (aldri allerede løst), innrykk nullstilt til 1.
    function shuffled() {
      var arr, tries = 0;
      do {
        arr = body.slice();
        for (var s = arr.length - 1; s > 0; s--) { var j = Math.floor(Math.random() * (s + 1)); var t = arr[s]; arr[s] = arr[j]; arr[j] = t; }
        arr = arr.map(function (o) { return { idx: o.idx, code: o.code, indent: 1 }; });
      } while (arr.length > 1 && solvedNow(arr) && ++tries < 50);
      return arr;
    }
    var state = shuffled();

    var fixed = el("div", { class: "parsons-fixed muted small", html: tokenize("Procedure " + algo.name + "(" + (algo.params || "") + ")") });
    var list = el("div", { class: "parsons" });
    var controls = el("div", { class: "btn-row" }, [
      el("button", { class: "btn primary sm", type: "button", text: "Sjekk", onclick: check }),
      el("button", { class: "btn sm", type: "button", text: "Vis fasit", onclick: solve }),
      el("button", { class: "btn sm", type: "button", text: "Stokk på nytt", onclick: function () { reshuffle(); } })
    ]);
    var status = el("div", { class: "muted small", "aria-live": "polite", style: "margin-top:.3rem" });

    host.appendChild(el("p", { class: "muted small", text: "Dra linjene i riktig rekkefølge. Du kan justere innrykk med ← →, men bare rekkefølgen teller ved sjekk." }));
    host.appendChild(fixed);
    host.appendChild(list);
    host.appendChild(controls);
    host.appendChild(status);

    function draw() {
      clear(list);
      state.forEach(function (row, pos) {
        var line = el("div", { class: "parsons-line", draggable: "true", "data-pos": pos });
        line.appendChild(el("span", { class: "grip", "aria-hidden": "true", text: "☰" }));
        line.appendChild(el("div", { class: "mv" }, [
          el("button", { class: "btn sm", type: "button", title: "Flytt opp", text: "↑", onclick: function () { move(pos, -1); } }),
          el("button", { class: "btn sm", type: "button", title: "Flytt ned", text: "↓", onclick: function () { move(pos, 1); } })
        ]));
        line.appendChild(el("div", { class: "mv" }, [
          el("button", { class: "btn sm", type: "button", title: "Mindre innrykk", text: "←", onclick: function () { indent(pos, -1); } }),
          el("button", { class: "btn sm", type: "button", title: "Mer innrykk", text: "→", onclick: function () { indent(pos, 1); } })
        ]));
        line.appendChild(el("div", { class: "pcode", html: indentGuides(row.indent) + tokenize(row.code) }));
        attachDrag(line, pos);
        list.appendChild(line);
      });
    }
    function move(pos, d) {
      var np = pos + d; if (np < 0 || np >= state.length) return;
      var tmp = state[pos]; state[pos] = state[np]; state[np] = tmp; draw();
    }
    function indent(pos, d) {
      state[pos].indent = Math.max(0, Math.min(8, state[pos].indent + d)); draw();
    }
    var dragFrom = null, dropIndex = null;
    function clearIndicators() {
      IN.qsa(".parsons-line", list).forEach(function (l) { l.classList.remove("drop-above", "drop-below"); });
    }
    function attachDrag(line, pos) {
      line.addEventListener("dragstart", function (e) {
        dragFrom = pos; line.classList.add("dragging");
        if (e.dataTransfer) { e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", String(pos)); } catch (err) {} }
      });
      line.addEventListener("dragend", function () { line.classList.remove("dragging"); clearIndicators(); dragFrom = null; dropIndex = null; });
      line.addEventListener("dragover", function (e) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        var rect = line.getBoundingClientRect();
        var after = e.clientY > rect.top + rect.height / 2;
        clearIndicators();
        line.classList.add(after ? "drop-below" : "drop-above");
        dropIndex = after ? pos + 1 : pos;
      });
      line.addEventListener("drop", function (e) {
        e.preventDefault();
        clearIndicators();
        if (dragFrom == null) return;
        var target = (dropIndex == null) ? pos : dropIndex;
        if (dragFrom < target) target--;           // juster indeks etter at elementet fjernes
        var item = state.splice(dragFrom, 1)[0];
        target = Math.max(0, Math.min(state.length, target));
        state.splice(target, 0, item);
        dragFrom = null; dropIndex = null;
        draw();
      });
    }
    function check() {
      var orderOk = true, indentOff = false;
      IN.qsa(".parsons-line", list).forEach(function (line, pos) {
        var row = state[pos];
        var good = fits(row.idx, pos);         // tilgivende: kun rekkefølgen teller, likeverdige rekkefølger godtas
        line.classList.remove("ok", "bad");
        line.classList.add(good ? "ok" : "bad");
        if (!good) orderOk = false;
        else if (row.indent !== body[row.idx].indent) indentOff = true;
      });
      status.textContent = orderOk
        ? (indentOff
            ? "Riktig rekkefølge! (Innrykket avviker litt fra fasiten, men det teller ikke her.)"
            : "Riktig! Rekkefølgen stemmer.")
        : "Ikke helt – se de røde linjene (rekkefølgen).";
      if (orderOk && IN.progress) IN.progress.solved("parsons", host.id || algo.name, 1, 1);
    }
    function solve() {
      state = body.map(function (o) { return { idx: o.idx, code: o.code, indent: o.indent }; });
      draw();
      IN.qsa(".parsons-line", list).forEach(function (line) { line.classList.add("ok"); });
      status.textContent = "Fasit vist.";
    }
    function reshuffle() {
      state = shuffled();
      status.textContent = ""; draw();
    }
    draw();
  };
})();
