/* ============================================================
   IN2010 guide · exam-forstaa.js
   «Hva oppgaven tester» øverst i fanen «Løsning» på eksamenssidene
   (eksamen-2020.html … eksamen-2025.html og eksamen.html).

   Dataene ligger i hvert eksamenssett (assets/js/exam-sets/h20xx.js):
     IN.EXAM_SETS.H2023.forstaa = {
       "H2023-4": [ "punkt som gjelder hele oppgaven",
                    { del: "(b)", t: "punkt som bare gjelder deloppgave (b)" } ]
     };
   Nøkkelen er originaloppgaven (kortets `parent`). Oppvarmingen H2025-1 går igjen i
   flere sett, så vi slår opp i settet kortet hører til først og deretter i de andre.

   Kortene bygges av IN.examTask (core.js). Vi pakker inn funksjonen i stedet for å
   endre den: når kortet er laget, legger vi boksen først i Løsning-panelet. Panelet
   fylles først når fanen åpnes, og da legges innholdet etter boksen.
   ============================================================ */
(function () {
  "use strict";
  var IN = window.IN;
  if (!IN || typeof IN.examTask !== "function") return;
  var el = IN.el;

  function punkter(d) {
    var sets = IN.EXAM_SETS || {}, liste = null;
    var egen = sets[d.year] && sets[d.year].forstaa;
    if (egen && egen[d.parent]) liste = egen[d.parent];
    else Object.keys(sets).some(function (y) {
      var f = sets[y].forstaa;
      if (f && f[d.parent]) { liste = f[d.parent]; return true; }
      return false;
    });
    if (!liste || !liste.length) return [];
    var del = d.deler && d.deler.length === 1 ? d.deler[0] : null;
    var ut = [];
    liste.forEach(function (p) {
      if (typeof p === "string") { ut.push(p); return; }
      if (!p || !p.t) return;
      if (del) { if (p.del === del) ut.push(p.t); }
      // Kort med hele oppgaven samlet: vis alle punktene, merket med deloppgaven
      else ut.push((p.del ? "<b>" + p.del + "</b> " : "") + p.t);
    });
    return ut;
  }

  function boks(liste) {
    var b = el("aside", { class: "et-forstaa", "aria-label": "Hva oppgaven tester" });
    b.appendChild(el("h4", { class: "et-h et-forstaa-h", text: "Hva oppgaven tester" }));
    b.appendChild(el("ul", { class: "et-forstaa-liste" }, liste.map(function (t) { return el("li", { html: t }); })));
    return b;
  }

  var original = IN.examTask;
  IN.examTask = function (host, data, opts) {
    var card = original.apply(this, arguments);
    try {
      var d = data || {};
      if (!card || !d.parent || !/^SET-H\d{4}-/.test(String(d.key || ""))) return card;
      var liste = punkter(d);
      if (!liste.length) return card;
      var pane = card.querySelector(".et-pane.t-losning");
      if (pane) pane.insertBefore(boks(liste), pane.firstChild);
    } catch (e) { if (window.console) console.error(e); }
    return card;
  };
  IN.examForstaa = { punkter: punkter };
})();
