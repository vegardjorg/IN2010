/* Hele eksamenssett. Gjenbruker oppgaver, tegnede figurer, fullpoengssvar og
   sensorveiledning fra kortbanken. Svarlagring/retting følger IN2120-mønsteret.
   Historiske sett og egne prøveoppgaver har separate nøkler. */
(function () {
  "use strict";
  var IN = window.IN, el = IN.el, sets = IN.EXAM_SETS || {};
  var requested = document.body.dataset.examYear || new URLSearchParams(location.search).get("aar");
  var latest = Object.keys(sets).filter(function (y) { return /^H\d{4}$/.test(y); }).sort().reverse()[0];
  var year = sets[requested] ? requested : latest || Object.keys(sets)[0];
  var ex = sets[year], host = IN.qs("#exam-set"), cards = [], items = [], scores = {};
  var summary = IN.qs("#exam-summary"), jumps = IN.qs("#exam-jumps"), choices = {};
  if (!ex) { host.textContent = "Ingen eksamenssett er lastet."; return; }
  function text(s) { var d = el("div", { html: s || "" }); return d.textContent; }
  function fmt(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function shallow(o) { var n = {}; Object.keys(o || {}).forEach(function (k) { n[k] = o[k]; }); return n; }
  function pfPart(pf, del) {
    var p = IN.pfUtsnitt ? IN.pfUtsnitt(pf, del ? [del] : null) : pf;
    p = shallow(p);
    if (del) {
      p.svar = (p.svar || []).filter(function (s) { return !s.del || s.del === del; });
      if (p.sensor) { p.sensor = shallow(p.sensor); p.sensor.deler = (p.sensor.deler || []).filter(function (s) { return !s.del || s.del === del; }); }
    }
    return p;
  }
  function prefixIds(node, prefix) {
    var ids = {};
    IN.qsa("[id]", node).forEach(function (n) { ids[n.id] = prefix + "-" + n.id; n.id = ids[n.id]; });
    IN.qsa("*", node).forEach(function (n) { Array.prototype.slice.call(n.attributes).forEach(function (a) {
      var v = a.value;
      Object.keys(ids).forEach(function (id) { v = v.split("url(#" + id + ")").join("url(#" + ids[id] + ")"); if (v === "#" + id) v = "#" + ids[id]; });
      if (/^(for|aria-labelledby|aria-controls|aria-describedby)$/.test(a.name)) v = v.split(/\s+/).map(function (id) { return ids[id] || id; }).join(" ");
      if (v !== a.value) n.setAttribute(a.name, v);
    }); });
  }
  function source(key) {
    var entries = IN.KORT_DATA[key] || [];
    var all = entries.map(function (e) { return { d: e.fn(), side: e.side }; });
    all.sort(function (a, b) { return (b.d.points || 0) - (a.d.points || 0); });
    if (!all.length) throw new Error("Mangler originaloppgave " + key);
    return all;
  }
  var STOP = /^(og|eller|at|er|en|et|den|det|de|som|med|for|til|fra|har|kan|skal|hvis|ikke|alle|hver|bare|dette|denne|der|ved|etter|før|over|under|hvor|hva|hvordan|hvorfor|oppgaven|svaret|riktig|god|godt|tydelig|forklaring|beskrivelse|begrunnelse|korrekt|løsning|algoritme|algoritmen|poeng|inntil|opptil|ellers|mangler|uten|antall|begge|sin|sitt|the|and|that|with)$/;
  function keywords(punkt) {
    var words = IN.textRubric.normal(text(punkt).replace(/\([^)]*(?:p|poeng)[^)]*\)/g, " ")).split(" ")
      .filter(function (w) { return w.length > 3 && !STOP.test(w); });
    var unique = words.filter(function (w, i) { return words.indexOf(w) === i; });
    return unique.length ? [unique.slice(0, 7)] : [];
  }
  function manual(o, del, fieldDeler) {
    var q = o.inspera = { type: "E", regel: { maks: o.points }, deler: fieldDeler || [{ del: del || "", poeng: o.points,
      ramme: "Fremgangsmåte / konklusjon:\n\nPseudokode (når oppgaven ber om det):\n\nBegrunnelse og kjøretid:\n" }] };
    if (fieldDeler) {
      var criteria = [];
      (o.perfekt.svar || []).forEach(function (s) { (s.poeng || ["Dekker svaret hovedpoengene i løsningen?"]).forEach(function (p) { criteria.push({ del: s.del || "", punkt: p }); }); });
      if (criteria.length) {
        var used = 0;
        criteria.forEach(function (c, i) { c.poeng = i === criteria.length - 1 ? Math.round((o.points - used) * 100) / 100 : Math.round(o.points / criteria.length * 100) / 100; used += c.poeng; });
        q.sjekkliste = criteria;
        o.oppgave.appendChild(el("p", { class: "exam-frame-note", text: "Sensor oppgir bare samlet poengsum. Vektene i egenvurderingens sjekkliste er guidens øvingsanslag, ikke en offisiell fordeling mellom deloppgavene." }));
      }
    }
    var sj = IN.inspera.sjekkliste(o);
    q.stikkord = sj.punkter.map(function (p) { return keywords(p.punkt); });
    var overrides = ex.keywords && ex.keywords[o.key];
    if (overrides) q.stikkord = overrides;
  }
  function splitSource(group) {
    if (group.custom) return typeof group.custom === "function" ? group.custom() : group.custom;
    var variants = source(group.key);
    if (group.side) variants = variants.filter(function (v) { return v.side === group.side; });
    var d = variants[0].d, pf = d.perfekt || IN.PERFEKT[group.key];
    if (!pf || !pf.sensor) throw new Error("Mangler svar/sensorveiledning " + group.key);
    var original = d.oppgave;
    if (!original.nodeType) original = el("div", { html: original });
    var parts = IN.qsa(".et-parts > li:not(.et-note)", original);
    var numbered = parts.filter(function (n) { return !!n.querySelector(".et-p"); });
    // Uten en publisert fordeling beholdes totalpoengene på foreldrekortet.
    // Deloppgavene får fortsatt hvert sitt svarfelt, uten oppdiktede sensorpoeng.
    var sum = numbered.reduce(function (n, li) { var m = /([\d.,]+)\s*p/.exec(li.querySelector(".et-p").textContent); return n + (m ? +m[1].replace(",", ".") : 0); }, 0);
    var canSplit = parts.length > 1 && numbered.length === parts.length && Math.abs(sum - d.points) < .01 && !d.tf && !group.keep;
    var result = [];
    (canSplit ? parts : [null]).forEach(function (part, index) {
      var letter = String.fromCharCode(97 + index), del = canSplit ? (d.deler && d.deler[index] || "(" + letter + ")") : d.deler && d.deler.length === 1 ? d.deler[0] : null;
      if (del) letter = del.replace(/[()]/g, "");
      var p = shallow(d); p.key = "SET-" + year + "-" + group.key.replace(/^H\d{4}-/, "") + (del ? "-" + letter : "");
      p.year = year; p.oppgave_nr = "Oppgave " + group.key.split("-")[1] + (del ? " " + del : "");
      p.id = "o-" + p.key; p.demo = null; p.tf = null; p.quiz = null; p._mount = null;
      p.losning = null; p.kjerne = null; p.tips = null;
      p.perfekt = pfPart(pf, del); p.deler = del ? [del] : null;
      p.points = canSplit ? +/([\d.,]+)\s*p/.exec(part.querySelector(".et-p").textContent)[1].replace(",", ".") : d.points;
      if (canSplit) {
        var shortTitle = ex.subtitles && ex.subtitles[group.key] && ex.subtitles[group.key][index];
        var questionText = text(part.innerHTML.replace(/<span class="et-p">[\s\S]*?<\/span>/g, "")).replace(/\s+/g, " ").trim();
        p.title = shortTitle || (questionText.length > 105 ? questionText.slice(0, 102).replace(/\s+\S*$/, "") + "…" : questionText);
      }
      var node = original.cloneNode(true);
      if (canSplit) {
        var list = IN.qsa(".et-parts > li:not(.et-note)", node);
        list.forEach(function (li, i) { if (i !== index) li.remove(); });
        IN.qsa("ol.et-parts", node).forEach(function (ol) { ol.style.counterReset = "etp " + index; });
      } else if (del && parts.length === 1) {
        IN.qsa("ol.et-parts", node).forEach(function (ol) { ol.style.counterReset = "etp " + (letter.charCodeAt(0) - 97); });
      }
      prefixIds(node, p.key); p.oppgave = node;
      p.theme = variants[0].side; p.parent = group.key;
      if (d.tf) {
        p.inspera = { type: "M", kolonner: ["Sant", "Usant"], rader: d.tf.map(function (r) { return { s: r.s, svar: r.answer ? 0 : 1, explain: r.explain }; }),
          regel: { riktig: 1, feil: -1, blankt: -1, min: 0, maks: p.points }, regelTekst: "2 · max(antall riktige − antall påstander/2, 0). Ubesvart teller som feil." };
      } else {
        var fields = !canSplit && parts.length > 1 ? parts.map(function (li, i) { return { del: "(" + String.fromCharCode(97 + i) + ")" }; }) : null;
        if (!canSplit && !fields && (p.perfekt.svar || []).length > 1) fields = p.perfekt.svar.map(function (s, i) { return { del: s.del || "Moment " + (i + 1) }; });
        manual(p, del, fields);
      }
      if (ex.types && ex.types[group.key]) {
        ex.types[group.key](p, index);
        if (["K", "E"].indexOf(p.inspera.type) < 0) IN.qsa(".exam-frame-note", p.oppgave).forEach(function (n) { n.remove(); });
      }
      result.push(p);
    });
    return result;
  }
  function active(o) { return !o.selection || choices[o.selection.slot].value === o.selection.id; }
  IN.EXAM_SESSION = { splitSource: splitSource, source: source, items: items, cards: cards, ex: ex,
    activeItems: function () { return items.filter(active); } };
  IN.qs("#exam-title").textContent = ex.title || "Eksamen " + year;
  document.title = (ex.title || year) + " – IN2010";
  IN.qs("#exam-meta").textContent = [ex.date, "Øvingsklokke: " + (ex.minutes || 240) + " minutter", (ex.total || 100) + " poeng", ex.aids || "Ingen hjelpemidler"].join(" · ");
  var years = IN.qs("#exam-years");
  Object.keys(sets).sort(function (a,b) { return /^H/.test(a) !== /^H/.test(b) ? /^H/.test(a) ? -1 : 1 : b.localeCompare(a); }).forEach(function (y) { years.appendChild(el("a", { class: "btn sm" + (y === year ? " primary" : ""), href: sets[y].href, "aria-current": y === year ? "page" : null, text: y === "MOCK2026" ? "Prøveeksamen 2026" : y })); });
  years.appendChild(el("a", { class: "btn sm", href: "eksamensanalyse.html", text: "Analyse av oppgavene" }));
  if (ex.missing) host.appendChild(el("aside", { class: "callout exam-missing", html: "<b>Originalmaterialet er ufullstendig</b><p>" + ex.missing + "</p><p>Manglende oppgaver er ikke erstattet av konstruerte originaloppgaver, og gir ingen øvingspoeng her.</p>" }));
  if (ex.note) host.appendChild(el("aside", { class: "callout", html: "<b>Om dette settet</b><p>" + ex.note + "</p>" }));
  host.appendChild(el("p", { class: "small muted", text: (ex.mock ? "Egenlaget øvingssett. Ingen offisiell eksamen eller sensorveiledning for 2026. Sensorfanene viser relevante kriterier fra tidligere eksamener, ikke en offisiell vurdering av disse oppgavene. " : "Oppgavetekst og sensorveiledning: UiO, IN2010, " + year + ". Figurer er tegnet på nytt i guiden. ") + "Automatiske stikkordforslag er øvingshjelp; de avgjør ikke om en algoritme er korrekt. Egenvurderte poeng er ditt anslag." }));
  function update() {
    var auto = 0, manualScore = 0, answered = 0, reviewed = 0, max = 0, count = 0;
    items.forEach(function (o, i) {
      if (!active(o)) return;
      count++;
      max += o.points;
      var api = cards[i]._inspApi, status = api.status();
      var vals = api.answers();
      var has = vals.some(function (v) { return v != null && v !== "" && (!Array.isArray(v) || v.length); });
      if (has) answered++;
      if (status && status.score != null) { reviewed++; if (status.manual) manualScore += status.score; else auto += status.score; }
      var link = IN.qs('[data-jump="' + o.key + '"]', jumps);
      if (link) { link.classList.toggle("is-started", has); link.classList.toggle("is-reviewed", !!(status && status.score != null)); }
    });
    summary.textContent = answered + "/" + count + " besvart · " + reviewed + " vurdert · Auto " + fmt(auto) + " p · Egenvurdert " + fmt(manualScore) + " p · Tilgjengelig " + fmt(max) + "/" + (ex.total || 100) + " p";
  }
  function renderGroup(group, sec, selection) {
    var groupItems = splitSource(group);
    groupItems.forEach(function (o) {
      if (selection) o.selection = selection;
      items.push(o);
      var node = el("div"), api;
      node.appendChild(o.oppgave); var input = el("div"); node.appendChild(input); o.oppgave = node;
      var card = IN.examTask(sec, o, { side: "eksamen", progressKey: "sett:" + year + ":" + o.key });
      cards.push(card);
      api = IN.inspera(input, o, { iKort: true, straks: false, utenOpphav: true }); card._inspApi = api;
      if (ex.mock) IN.qsa('.et-fane.t-sensor .et-fane-l', card).forEach(function(n){n.textContent="Sensor / vurdering";});
      var b = el("a", { class: "btn sm exam-jump", href: "#" + card.id, "data-jump": o.key, text: o.oppgave_nr.replace("Oppgave ", "") + (selection ? " · alt. " + selection.number : "") });
      b.addEventListener("click", function () { card.open = true; card._show("oppgave", false); }); jumps.appendChild(b);
    });
  }
  function selectVariant(state, id, focus) {
    state.value = id;
    state.views.forEach(function (view) {
      var selected = view.id === id;
      view.panel.hidden = !selected;
      view.button.setAttribute("aria-selected", String(selected));
      view.button.tabIndex = selected ? 0 : -1;
      if (focus && selected) view.button.focus();
    });
    items.forEach(function (o) {
      if (!o.selection || o.selection.slot !== state.slot) return;
      var link = IN.qs('[data-jump="' + o.key + '"]', jumps);
      if (link) link.hidden = !active(o);
    });
    IN.store.set(state.key, id);
    update();
  }
  ex.groups.forEach(function (group) {
    var sec = el("section", { class: "exam-group" });
    sec.appendChild(el("h2", { text: group.title })); host.appendChild(sec);
    if (!group.alternatives) { renderGroup(group, sec); return; }
    var state = { slot: group.slot, key: "in2010:sett:" + year + ":valg:" + group.slot, views: [] };
    state.value = IN.store.get(state.key, group.alternatives[0].variantId);
    if (!group.alternatives.some(function (v) { return v.variantId === state.value; })) state.value = group.alternatives[0].variantId;
    choices[group.slot] = state;
    sec.classList.add("exam-choice");
    sec.appendChild(el("p", { class: "small", text: "Velg ett alternativ til simuleringen. Alle alternativene på denne plassen gir samme makspoeng. Svar lagres separat og beholdes når du bytter." }));
    var tabs = el("div", { class: "exam-alt-tabs", role: "tablist", "aria-label": group.title + ": alternativer" }); sec.appendChild(tabs);
    group.alternatives.forEach(function (variant, i) {
      var prefix = "exam-alt-" + group.slot + "-" + variant.variantId;
      var button = el("button", { type: "button", class: "exam-alt-tab exam-alt-color-" + i, id: prefix + "-tab", role: "tab", "aria-controls": prefix,
        "aria-selected": "false", tabindex: "-1" }, [el("strong", { text: "Alternativ " + (i + 1) + (i === 0 ? " · grunnsett" : "") }), el("span", { text: variant.variantTitle })]);
      tabs.appendChild(button);
      var panel = el("div", { class: "exam-alt-panel exam-alt-color-" + i, id: prefix, role: "tabpanel", "aria-labelledby": button.id, tabindex: "0" }); sec.appendChild(panel);
      panel.appendChild(el("h3", { text: variant.variantTitle }));
      var why = el("details", { class: "exam-alt-reason" }, [el("summary", { text: "Hvorfor er dette en kandidat? Vis mønster og begrunnelse" }), el("p", { text: variant.rationale })]); panel.appendChild(why);
      renderGroup(variant, panel, { slot: group.slot, id: variant.variantId, number: i + 1, title: variant.variantTitle });
      state.views.push({ id: variant.variantId, button: button, panel: panel });
      button.addEventListener("click", function () { selectVariant(state, variant.variantId, false); });
      button.addEventListener("keydown", function (e) {
        var j;
        if (e.key === "ArrowRight") j = (i + 1) % state.views.length;
        else if (e.key === "ArrowLeft") j = (i + state.views.length - 1) % state.views.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = state.views.length - 1;
        else return;
        e.preventDefault(); selectVariant(state, state.views[j].id, true);
      });
    });
    selectVariant(state, state.value, false);
  });
  document.addEventListener("in:insp", update); host.addEventListener("input", update); host.addEventListener("change", update);
  update();
  // Pause/fortsett er varig lagret og uavhengig av andre eksamensår.
  var timerKey = "in2010:sett:" + year + ":timer", timer = { elapsed: 0, started: 0 };
  try { var saved = JSON.parse(IN.store.get(timerKey, "null")); if (saved && Number.isFinite(saved.elapsed) && saved.elapsed >= 0 && Number.isFinite(saved.started) && saved.started >= 0) timer = saved; } catch (e) {}
  var timerBtn = IN.qs("#exam-timer-toggle"), timerOut = IN.qs("#exam-timer");
  function elapsed() { return timer.elapsed + (timer.started ? Math.max(0, Date.now() - timer.started) : 0); }
  function tick() {
    var remaining = Math.max(0, Math.ceil(((ex.minutes || 240) * 60000 - elapsed()) / 1000));
    var h = Math.floor(remaining / 3600), m = Math.floor(remaining % 3600 / 60), s = remaining % 60;
    timerOut.textContent = h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    timerBtn.textContent = timer.started ? "Pause tidtaker" : "Start / fortsett tidtaker";
    if (!remaining && timer.started) { timer.elapsed = (ex.minutes || 240) * 60000; timer.started = 0; IN.store.set(timerKey, JSON.stringify(timer)); }
    timerBtn.disabled = !remaining;
  }
  timerBtn.addEventListener("click", function () { timer = { elapsed: elapsed(), started: timer.started ? 0 : Date.now() }; IN.store.set(timerKey, JSON.stringify(timer)); tick(); });
  setInterval(tick, 1000); tick();
  IN.qs("#exam-auto").addEventListener("click", function () { cards.forEach(function (c, i) { if (active(items[i]) && !c._inspApi.manual) c._inspApi.check(true); }); update(); });
  IN.qs("#exam-export").addEventListener("click", function () {
    var lines = ["IN2010 " + year + " - egne svar", new Date().toLocaleString("nb-NO"), "Fritekstpoeng er egenvurdert. Bare valgte alternativer teller i settets poengsum. Eksporten inkluderer også svar fra ekstraøving.", ""];
    items.forEach(function (o, i) { var api = cards[i]._inspApi, status = api.status(); lines.push(o.oppgave_nr + ": " + o.title + " (" + o.points + " p)" + (o.selection ? " — Alternativ " + o.selection.number + ": " + o.selection.title + (active(o) ? " [VALGT]" : " [EKSTRAØVING]") : "")); api.answers().forEach(function (a, j) {
      if (o.inspera.type === "M") lines.push(text(o.inspera.rader[j].s) + ": " + (a == null ? "[ubesvart]" : o.inspera.kolonner[a]));
      else if (o.inspera.type === "F1") lines.push(a == null ? "[ubesvart]" : text(o.inspera.alternativer[a]));
      else lines.push(a == null || a === "" ? "[ubesvart]" : String(a));
    }); lines.push(status && status.score != null ? "Poeng: " + status.score + (status.manual ? " (egenvurdert)" : " (auto)") : "Ikke vurdert", ""); });
    var url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" }));
    var a = el("a", { href: url, download: "IN2010-" + year + "-mine-svar.txt" }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
  IN.qs("#exam-reset").addEventListener("click", function () { if (!window.confirm("Slette alle svar, vurderinger og tidtakeren bare for " + year + "? Last ned svarene først hvis du vil beholde dem.")) return; cards.forEach(function (c) { c._inspApi.reset(); }); timer = { elapsed: 0, started: 0 }; IN.store.set(timerKey, JSON.stringify(timer)); tick(); update(); });
  var target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) items.forEach(function (o, i) { if (cards[i] === target && o.selection) selectVariant(choices[o.selection.slot], o.selection.id, false); });
  if (target && target.matches("details.examtask")) { target.open = true; setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 0); }
})();
