/* ============================================================
   IN2010 guide · tekst-til-svar.js
   «Fra oppgavetekst til svar»: en steg-for-steg-demo for designoppgaver
   («lag en struktur som …»). Oppgaveteksten står til venstre (eller øverst
   på mobil), svaret vokser til høyre (eller under):
     1. Les:      nøkkelord i teksten markeres (krav til kjøretid, operasjoner,
                  forutsetninger/begrensninger og hint), nummerert.
     2. Velg:     valg av datastruktur med begrunnelse, punkt for punkt.
     3. Plan:     skjelettet av svaret (prosedyrehodene står, resten er blekt).
     4. Skriv:    pseudokoden vokser linje for linje. Hver linje viser hvilke
                  merker i teksten den oppfyller, og merkene lyser opp.
     5. Kjøretid: begrunnelsen, med kodelinjene den bygger på markert.
     6. Ferdig:   hele svaret, og merkene svaret dekker er haket av (ikke de som er merket alternativ).
   Stegene spilles med IN.stepPlayer (bare offentlig API).

   Bruk:  IN.tekstTilSvar(host, oppgaver, { start? }) → { player, velg(i) }
     oppgaver: liste med data (se IN.UKJENT.DESIGN i data-ukjent.js):
     { id, label, tittel, poeng?, kilde, tekst (html, ordrett),
       merker: [{ id, ref (eksakt delstreng av én tekstnode i teksten), nr? (forekomst, 0 = første),
                  type: "krav" | "op" | "grense" | "hint", kort (kort navn på merket),
                  alternativ? (true: bare nevnt, ikke implementert, så det hakes ikke av i siste steg) }],
       les:   [{ tag, tekst, merk: [id] }],
       struktur: html (valget i én setning),
       valg:  [{ tag, tekst, punkt (html i valgboksen), merk: [id] }],
       plan?: tekst for plansteget,
       kode:  [{ code, indent, oppfyller: [id], tekst, tag?, grense? ({ q, a }) }],
       kjoretid: [{ tag, tekst, punkt, linjer: [indeks i kode], merk: [id] }],
       ferdig: tekst for siste steg }
     tekst kan være en streng eller { eli5?, normal?, teknisk? } (IN.level).
   Klassisk script. Lastes etter core.js og stepplayer.js. CSS: assets/css/tekst-til-svar.css.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  var el = IN.el, clear = IN.clear;

  var TYPER = {
    krav:   { navn: "Krav til kjøretid" },
    op:     { navn: "Operasjon" },
    grense: { navn: "Forutsetning eller begrensning" },
    hint:   { navn: "Hint i teksten" }
  };
  var FASE = { les: "Les", velg: "Velg", plan: "Plan", kode: "Skriv", tid: "Kjøretid", ferdig: "Ferdig" };

  /* Stegene for én oppgave. Hvert steg vet bare hva det tilfører; tilstanden bygges i render. */
  function lagSteg(o) {
    var s = [];
    (o.les || []).forEach(function (x, i) {
      s.push({ fase: "les", i: i, tag: x.tag, text: x.tekst, aktiv: x.merk || [] });
    });
    (o.valg || []).forEach(function (x, i) {
      s.push({ fase: "velg", i: i, tag: x.tag, text: x.tekst, aktiv: x.merk || [] });
    });
    s.push({ fase: "plan", tag: "Planlegg svaret", aktiv: [],
      text: o.plan || "Før du skriver kode: sett opp ett prosedyrehode per operasjon i teksten. Resten av svaret står blekt til du fyller det inn." });
    (o.kode || []).forEach(function (x, i) {
      s.push({ fase: "kode", i: i, tag: x.tag || ("Linje " + (i + 1)), text: x.tekst, aktiv: x.oppfyller || [] });
    });
    (o.kjoretid || []).forEach(function (x, i) {
      s.push({ fase: "tid", i: i, tag: x.tag, text: x.tekst, aktiv: x.merk || [], linjer: x.linjer || [] });
    });
    s.push({ fase: "ferdig", tag: "Ferdig svar", aktiv: [], text: o.ferdig || "Hele svaret står samlet." });
    return s;
  }

  /* Hva som er synlig etter steg idx */
  function tilstand(o, steg, idx) {
    var st = { innf: {}, oppfylt: {}, valg: 0, plan: false, kode: 0, tid: 0, aktivLinje: -1, tidLinjer: [], ferdig: false };
    for (var i = 0; i <= idx; i++) {
      var s = steg[i];
      if (s.fase === "les") s.aktiv.forEach(function (id) { st.innf[id] = true; });
      else if (s.fase === "velg") st.valg = s.i + 1;
      else if (s.fase === "plan") st.plan = true;
      else if (s.fase === "kode") {
        st.kode = s.i + 1;
        s.aktiv.forEach(function (id) { st.oppfylt[id] = true; });
      } else if (s.fase === "tid") st.tid = s.i + 1;
      else if (s.fase === "ferdig") st.ferdig = true;
      // Et merke som nevnes senere, er i hvert fall innført da
      s.aktiv.forEach(function (id) { st.innf[id] = true; });
    }
    var cur = steg[idx] || {};
    if (cur.fase === "kode") st.aktivLinje = cur.i;
    if (cur.fase === "tid") st.tidLinjer = cur.linjer || [];
    st.aktiv = {};
    (cur.aktiv || []).forEach(function (id) { st.aktiv[id] = true; });
    st.fase = cur.fase;
    return st;
  }

  function merkeIndex(o) {
    var m = {};
    (o.merker || []).forEach(function (x, i) { m[x.id] = { nr: i + 1, data: x }; });
    return m;
  }

  /* Legg merkene inn i oppgaveteksten. Hver ref må ligge i én tekstnode. */
  function merkTekst(root, o, st, mi) {
    (o.merker || []).forEach(function (m) {
      var hit = finn(root, m.ref, m.nr || 0);
      if (!hit) return;
      var node = hit.node, start = hit.at;
      var etter = node.splitText(start);
      etter.splitText(m.ref.length);
      var on = !!st.innf[m.id];
      var cls = "tts-m k-" + m.type + (on ? " is-on" : "") + (st.aktiv[m.id] ? " is-hit" : "") +
                ((st.oppfylt[m.id] || (st.ferdig && !m.alternativ)) && on ? " is-done" : "");
      var mk = el("mark", { class: cls, "data-m": m.id });
      if (on) mk.appendChild(el("sup", { class: "tts-n", "aria-hidden": "true", text: String(mi[m.id].nr) }));
      mk.appendChild(document.createTextNode(m.ref));
      if (on) mk.setAttribute("title", mi[m.id].nr + ": " + TYPER[m.type].navn + " (" + m.kort + ")");
      etter.parentNode.replaceChild(mk, etter);
    });
  }
  function finn(root, ref, nr) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, seen = 0;
    while ((n = w.nextNode())) {
      if (n.parentNode && n.parentNode.closest && n.parentNode.closest("mark")) continue;
      var from = 0, at;
      while ((at = n.data.indexOf(ref, from)) >= 0) {
        if (seen === nr) return { node: n, at: at };
        seen++; from = at + ref.length;
      }
    }
    return null;
  }

  function chip(id, mi) {
    var m = mi[id];
    if (!m) return null;
    return el("span", { class: "tts-chip k-" + m.data.type, title: TYPER[m.data.type].navn },
      [el("b", { text: String(m.nr) }), " " + m.data.kort]);
  }

  function render(o, steg, mi, s, ctx) {
    var idx = ctx.index, st = tilstand(o, steg, idx), lvl = ctx.level;
    var stage = ctx.stage;
    clear(stage);
    var scene = el("div", { class: "tts-scene fase-" + st.fase });

    /* Venstre: oppgavearket */
    var ark = el("div", { class: "tts-ark" });
    ark.appendChild(el("div", { class: "tts-ark-hode" }, [
      el("span", { class: "tts-ark-tittel", text: o.tittel }),
      o.poeng ? el("span", { class: "tag", text: o.poeng }) : null
    ]));
    var body = el("div", { class: "tts-ark-tekst", html: o.tekst });
    merkTekst(body, o, st, mi);
    ark.appendChild(body);
    if (o.kilde) ark.appendChild(el("p", { class: "tts-kilde", html: o.kilde }));
    scene.appendChild(ark);

    /* Høyre: svaret som vokser */
    var svar = el("div", { class: "tts-svar" });
    var faser = el("ol", { class: "tts-faser", "aria-label": "Fase" });
    ["les", "velg", "plan", "kode", "tid", "ferdig"].forEach(function (f) {
      faser.appendChild(el("li", { class: f === st.fase ? "is-cur" : "", text: FASE[f] }));
    });
    svar.appendChild(faser);

    if (st.valg) {
      var vb = el("div", { class: "tts-boks tts-valg" + (st.fase === "velg" ? " is-cur" : "") });
      vb.appendChild(el("h5", { text: "Datastruktur" }));
      vb.appendChild(el("p", { class: "tts-struktur", html: o.struktur }));
      var ul = el("ul");
      for (var v = 0; v < st.valg; v++) {
        var vp = o.valg[v];
        var li = el("li", { class: st.fase === "velg" && v === st.valg - 1 ? "is-new" : "", html: IN.level.pick(vp.punkt, lvl) });
        ul.appendChild(li);
      }
      vb.appendChild(ul);
      svar.appendChild(vb);
    } else {
      svar.appendChild(el("div", { class: "tts-boks tts-tom", text: "Svaret starter her. Først leser vi teksten og markerer det som styrer svaret." }));
    }

    if (st.plan) {
      var kb = el("div", { class: "tts-boks tts-kodeboks" + (st.fase === "plan" || st.fase === "kode" ? " is-cur" : "") });
      kb.appendChild(el("h5", { text: "Pseudokode" }));
      var ol = el("ol", { class: "tts-kode" });
      (o.kode || []).forEach(function (k, i) {
        var vist = i < st.kode || st.ferdig;
        var hode = !k.indent;
        var cls = "tts-l" + (vist ? "" : hode ? " is-plan" : " is-ghost") +
                  (i === st.aktivLinje ? " is-cur" : "") +
                  (st.tidLinjer.indexOf(i) >= 0 ? " is-tid" : "");
        var li = el("li", { class: cls, style: "--ind:" + (k.indent || 0) });
        li.appendChild(el("span", { class: "tts-ln", "aria-hidden": "true", text: String(i + 1) }));
        if (vist || hode) li.appendChild(el("code", { class: "tts-c", text: k.code }));
        else li.appendChild(el("span", { class: "tts-gh", "aria-label": "ikke skrevet ennå" }));
        if (vist && (k.oppfyller || []).length) {
          var ch = el("span", { class: "tts-chips" });
          k.oppfyller.forEach(function (id) { var c = chip(id, mi); if (c) ch.appendChild(c); });
          li.appendChild(ch);
        }
        ol.appendChild(li);
      });
      kb.appendChild(ol);
      var akt = st.aktivLinje >= 0 ? o.kode[st.aktivLinje] : null;
      // Smal skjerm: arket står langt over koden, så merkene linja oppfyller siteres her (skjult på bred skjerm)
      var sit = akt ? (akt.oppfyller || []) : [];
      if (sit.length) {
        var sd = el("div", { class: "tts-sitat" }, [el("span", { class: "tts-sitat-lbl", text: "Fra teksten:" })]);
        sit.forEach(function (id) {
          var m = mi[id]; if (!m) return;
          sd.appendChild(el("mark", { class: "tts-m is-on is-hit k-" + m.data.type }, [
            el("sup", { class: "tts-n", "aria-hidden": "true", text: String(m.nr) }), m.data.ref]));
        });
        kb.appendChild(sd);
      }
      if (akt && akt.grense) {
        kb.appendChild(el("div", { class: "tts-grense" }, [
          el("b", { text: akt.grense.q }), " ", el("span", { html: IN.level.pick(akt.grense.a, lvl) })
        ]));
      }
      svar.appendChild(kb);
    }

    if (st.tid) {
      var tb = el("div", { class: "tts-boks tts-tid" + (st.fase === "tid" ? " is-cur" : "") });
      tb.appendChild(el("h5", { text: "Kjøretid" }));
      var tul = el("ul");
      for (var j = 0; j < st.tid; j++) {
        tul.appendChild(el("li", { class: st.fase === "tid" && j === st.tid - 1 ? "is-new" : "", html: IN.level.pick(o.kjoretid[j].punkt, lvl) }));
      }
      tb.appendChild(tul);
      svar.appendChild(tb);
    }
    scene.appendChild(svar);
    stage.appendChild(scene);
    if (IN.symbolTips) IN.symbolTips(scene);
  }

  /* Sjekk dataene én gang: refs som ikke finnes, og id-er som ikke er definert */
  function sjekk(o) {
    var tmp = el("div", { html: o.tekst }), mi = merkeIndex(o), feil = [];
    (o.merker || []).forEach(function (m) {
      if (!TYPER[m.type]) feil.push("ukjent type " + m.type);
      if (!finn(tmp, m.ref, m.nr || 0)) feil.push("finner ikke «" + m.ref + "»");
    });
    function ids(list, felt) {
      (list || []).forEach(function (x) { (x[felt] || []).forEach(function (id) { if (!mi[id]) feil.push("ukjent merke " + id); }); });
    }
    ids(o.les, "merk"); ids(o.valg, "merk"); ids(o.kode, "oppfyller"); ids(o.kjoretid, "merk");
    if (feil.length && window.console) console.warn("tekstTilSvar(" + o.id + "): " + feil.join("; "));
  }

  IN.tekstTilSvar = function (host, oppgaver, opts) {
    if (typeof host === "string") host = IN.qs(host);
    if (!host || !oppgaver || !oppgaver.length) return null;
    opts = opts || {};
    oppgaver.forEach(sjekk);
    clear(host);
    host.classList.add("tts");

    var cur = Math.max(0, Math.min(oppgaver.length - 1, opts.start || 0));
    var cache = {};
    function data(i) {
      if (!cache[i]) { var o = oppgaver[i]; cache[i] = { o: o, steg: lagSteg(o), mi: merkeIndex(o) }; }
      return cache[i];
    }

    var btnRow = el("div", { class: "st-switch tts-velg", role: "group", "aria-label": "Velg designoppgave" });
    var btns = oppgaver.map(function (o, i) {
      return el("button", { class: "btn sm", type: "button", text: o.label, "aria-pressed": i === cur ? "true" : "false",
        onclick: function () { velg(i); } });
    });
    btns.forEach(function (b) { btnRow.appendChild(b); });
    host.appendChild(btnRow);
    var playerHost = el("div", { class: "tts-player" });
    host.appendChild(playerHost);

    var legend = Object.keys(TYPER).map(function (k) {
      return { color: "var(--tts-" + k + ")", label: TYPER[k].navn, word: false };
    });
    var player = IN.stepPlayer(playerHost, {
      initial: [cur],
      speed: opts.speed || 4200,
      legend: legend,
      generate: function (inp) { return data(inp[0]).steg; },
      render: function (s, ctx) { var d = data(cur); render(d.o, d.steg, d.mi, s, ctx); }
    });

    function velg(i) {
      if (i === cur) return;
      cur = i;
      btns.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      player.setInput([i]);
    }
    return { player: player, velg: velg, get index() { return cur; } };
  };
})();
