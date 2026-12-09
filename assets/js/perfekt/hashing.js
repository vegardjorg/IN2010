/* ============================================================
   IN2010 guide · perfekt/hashing.js
   «Perfekt svar» for eksamensoppgavene om hashing (lastes på 05-hashing.html,
   etter data-hashing.js). Format: plan/gjennomgang/wp0-format.md.
   - svar: vårt eget fullpoengssvar på kursnivå.
   - sensor: sensorveiledningen ORDRETT, med kildelinje. Ingen andre ordrette
     kilder (forelesning, ukesoppgaver, lærebok) hører hjemme her.
   - H2020-7 (Subanagram) vises også på 07-strategi.html og 01-sortering.html og står i perfekt/delt.js.
     Figurer tegnes bare når viz-hash.js er lastet (ikke på 07).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.PERFEKT = IN.PERFEKT || {};
  var P = IN.PERFEKT;

  function L(code, indent) { return { code: code, indent: indent }; }
  function tab(vals, label) {
    var th = "", td = "";
    vals.forEach(function (v, i) { th += "<th>" + i + "</th>"; td += "<td>" + v + "</td>"; });
    // Egen scrollboks: et array med 10 plasser er bredere enn kortet på 375 px
    return '<div style="overflow-x:auto;max-width:100%"><table class="et-tab" aria-label="' + (label || "Arrayet etter innsettingene") + '"><tr>' + th + "</tr><tr>" + td + "</tr></table></div>";
  }
  function ins(keys) { return keys.map(function (k) { return { op: "ins", k: k }; }); }
  function insKV(pairs) { return pairs.map(function (p) { return { op: "ins", k: p[0], v: p[1] }; }); }
  function last(gen, input) { var s = IN.gen[gen](input); return s[s.length - 1]; }
  // Figur fra generatorens sluttilstand. Uten viz-hash.js (andre sider) blir figuren tom.
  function hashFig(cap, step) {
    return { cap: cap, draw: function (h) { if (IN.vizHash && IN.gen) IN.vizHash(h, step(), { compact: true }); } };
  }

  /* ---------- H2025 2 · Separate chaining (10 poeng) ---------- */
  // Byggeklosser for forklaringene: hovedidé først, så steg, så feller (felles mønster for H2025-svarene)
  function hoved(t) { return '<div class="callout"><span class="lbl">Hovedidé</span> ' + t + "</div>"; }
  function kt(t) { return '<p class="et-pf-kt"><b>Kjøretid:</b> ' + t + "</p>"; }
  function felle(items) { return '<div class="callout felle"><span class="lbl">Typiske feller</span><ul>' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"; }
  function kv(k, v) { return { k: k, v: v }; }
  // Figur med flere hashtabell-deler (viz-hash.js). Uten viz-hash.js (andre sider) skjules figuren.
  function chainFig(cap, aria, parts) {
    return { cap: cap, draw: function (h) {
      var fig = h.parentNode;
      if (!IN.vizHash) { if (fig) fig.hidden = true; return; }
      h.setAttribute("role", "group"); h.setAttribute("aria-label", aria);
      IN.vizHash(h, { parts: parts }, { compact: true });
    } };
  }
  P["H2025-2"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Siste siffer i nøkkelen velger bøtta. Finnes nøkkelen i bøtta fra før, bytter vi bare verdien.") +
          "<p class=\"mono\">0: (10, g), (20, e)<br>1: (21, a)<br>2: (82, c)<br>3:<br>4: (54, b), (44, f)<br>5:<br>6:<br>7:<br>8:<br>9:</p>" +
          "<p><b>Slik kommer du fram til det</b>, ett par om gangen:</p>" +
          "<div class=\"gr-pf-tab\"><table class=\"et-tab\" aria-label=\"Innsettingene i (a) ett par om gangen\"><tr><th>Par</th><th>h(k, 10)</th><th>Hva skjer</th></tr>" +
          "<tr><td>(21, a)</td><td>1</td><td style=\"text-align:left\">bøtte 1 er tom: ny liste</td></tr>" +
          "<tr><td>(54, b)</td><td>4</td><td style=\"text-align:left\">bøtte 4 er tom: ny liste</td></tr>" +
          "<tr><td>(82, c)</td><td>2</td><td style=\"text-align:left\">bøtte 2 er tom: ny liste</td></tr>" +
          "<tr><td>(10, d)</td><td>0</td><td style=\"text-align:left\">bøtte 0 er tom: ny liste</td></tr>" +
          "<tr><td>(20, e)</td><td>0</td><td style=\"text-align:left\">20 finnes ikke i bøtta: legg bakerst</td></tr>" +
          "<tr><td>(44, f)</td><td>4</td><td style=\"text-align:left\">44 finnes ikke i bøtta: legg bakerst</td></tr>" +
          "<tr><td>(10, g)</td><td>0</td><td style=\"text-align:left\"><b>10 finnes: (10, d) blir til (10, g)</b></td></tr></table></div>" +
          "<p>Den siste innsettingen er hele poenget: (10, g) har en nøkkel som finnes fra før, så den <b>overskriver</b> (10, d) der paret står. Den legges ikke til på nytt.</p>",
        fig: chainFig("Tabellen etter siste innsetting. Det markerte paret er (10, g), som har tatt plassen til (10, d)", "Hashtabellen etter alle innsettingene",
          [{ type: "chain", N: 10, rows: [[kv(10, "g"), kv(20, "e")], [kv(21, "a")], [kv(82, "c")], null, [kv(54, "b"), kv(44, "f")], null, null, null, null, null], marks: { repl: [0, 0] } }]),
        etter: felle([
          "Å legge (10, g) inn som et nytt par. Da står nøkkelen 10 to ganger, og sensor trekker 1,5 poeng.",
          "Å glemme de tomme bøttene. Oppgaven ber om én linje per indeks, så skriv også 3 og 5 til 9, slik sensor gjør."
        ]),
        fasitVerdi: "0: (10, g), (20, e); 1: (21, a); 2: (82, c); 4: (54, b), (44, f)",
        poeng: ["riktig tabell (3p)", "(10, g) overskriver (10, d) (ellers −1,5)"],
        hvorfor: {
          eli5: "<p>Hvert par går i skuffen med samme nummer som siste siffer. Kommer nøkkelen 10 en gang til, bytter du lappen som ligger der, i stedet for å legge inn en lapp til.</p>",
          normal: "<p>Sensor gir 3 poeng for riktig tabell og trekker 1,5 hvis (10, g) ikke overskriver (10, d). Tabellen viser begge deler, og radene over den viser at du har regnet riktig.</p>",
          teknisk: "<p>En hashmap har høyst ett par per nøkkel. Derfor må innsettingen alltid lete gjennom bøtta før den legger noe til. Det er også grunnen til at innsetting koster like mye som et oppslag, se (c).</p>"
        } },
      { del: "(b)",
        tekst: hoved("Hashen av nøkkelen velger bøtta. Inne i bøtta leter vi etter nøkkelen: finnes den, bytter vi verdien. Ellers legger vi paret bakerst.") +
          "<p><b>Steg for steg</b> (samme rekkefølge som koden under):</p><ol>" +
          "<li>Regn ut i = h(k, N). Bøtta er B = A[i].</li>" +
          "<li>Er B null, har ingen nøkkel hashet hit før. Da lager vi en ny liste som bare inneholder (k, v), og legger den på plass i. Dette er initialiseringen sensor vil se.</li>" +
          "<li>Ellers går vi gjennom B. Har et par nøkkelen k, erstatter vi det med (k, v) og er ferdige.</li>" +
          "<li>Fant vi ikke k, legger vi (k, v) bakerst i B.</li></ol>",
        kode: "hsChainInsert",
        fig: chainFig("De tre tilfellene i bøtte 0 fra (a): tom bøtte, ny nøkkel og nøkkel som finnes fra før", "Tre tilstander for bøtte 0",
          [{ type: "chain", label: "Før (10, d): bøtta er null", N: 1, rows: [null] },
           { type: "chain", label: "(10, d): ny liste", N: 1, rows: [[kv(10, "d")]], marks: { fresh: [0, 0] } },
           { type: "chain", label: "(20, e): 20 finnes ikke, legg bakerst", N: 1, rows: [[kv(10, "d"), kv(20, "e")]], marks: { seen: [[0, 0]], fresh: [0, 1] } },
           { type: "chain", label: "(10, g): 10 finnes, bytt verdien", N: 1, rows: [[kv(10, "g"), kv(20, "e")]], marks: { repl: [0, 0] } }]),
        etter: felle([
          "Å legge til uten å lete først. Da kan samme nøkkel stå to ganger, og sensor trekker 1 poeng.",
          "Å ikke si hva som skjer når plassen A[i] er tom. Det må komme klart fram hvordan en bøtte blir laget, ellers trekkes 1 poeng.",
          "Å bare forklare med ord. Uten pseudokode gis høyst 3 poeng, mens selvforklarende pseudokode alene kan gi full uttelling."
        ]),
        poeng: ["god forklaring med pseudokode (5p)", "lik nøkkel overskrives (ellers −1)", "tydelig hvordan bøtta lages første gang (ellers −1)"],
        hvorfor: {
          eli5: "<p>Du forteller hele veien: finn skuffen, lag den hvis den mangler, se etter nøkkelen, bytt ut eller legg bakerst.</p>",
          normal: "<p>Koden har begge tingene sensor trekker for: linja for null-bøtta viser hvordan bøtta lages, og løkka bytter verdien når nøkkelen finnes. Steglista over er forklaringen som hører til.</p>",
          teknisk: "<p>Løkka er et vanlig oppslag i bøtta. Den stopper ved første par med nøkkel k, og siden hver nøkkel bare kan stå én gang, finnes det høyst ett slikt par. Først når hele bøtta er sjekket, vet vi at k er ny.</p>"
        } },
      { del: "(c)",
        tekst: hoved("Innsetting koster like mye som å lete gjennom én bøtte. Hvor lang bøtta er, avhenger av hvor godt nøklene blir spredt.") +
          "<ul><li>Å regne ut h(k, N) og hente bøtta A[i] tar konstant tid.</li>" +
          "<li>Så går vi gjennom bøtta for å se om k finnes fra før. Det tar tid proporsjonalt med lengden på bøtta.</li>" +
          "<li><b>Verste tilfelle O(n):</b> alle n nøklene hasher til samme bøtte. Da er bøtta n lang.</li>" +
          "<li><b>Forventet O(1):</b> med en god hashfunksjon og en tilstrekkelig lav Load factor n/N er lengden på hver bøtte begrenset av en konstant.</li></ul>",
        fig: chainFig("Seks nøkler i N = 3 bøtter med h(k, 3) = k mod 3. Til venstre spres de jevnt, til høyre havner alle i bøtte 0", "Jevn spredning sammenlignet med verste tilfelle",
          [{ type: "chain", label: "Nøklene 0 til 5: korte bøtter", N: 3, rows: [[kv(0, "a"), kv(3, "d")], [kv(1, "b"), kv(4, "e")], [kv(2, "c"), kv(5, "f")]] },
           { type: "chain", label: "Nøklene 0, 3, …, 15: én lang bøtte", N: 3, rows: [[kv(0, "a"), kv(3, "b"), kv(6, "c"), kv(9, "d"), kv(12, "e"), kv(15, "f")], null, null] }]),
        etter: kt("O(n) i verste tilfelle, fordi alle nøklene kan havne i samme bøtte. Forventet O(1) med god hashfunksjon og lav nok Load factor, fordi bøttene da er korte") + felle([
          "Å oppgi bare ett av tilfellene. Det gir 1 av 2 poeng.",
          "Å skrive bare «O(1)». Skriv «forventet O(1)», og si hva det bygger på: en god hashfunksjon og en lav nok Load factor."
        ]),
        poeng: ["verste tilfelle (1p)", "forventet tilfelle (1p)"],
        hvorfor: {
          eli5: "<p>Vanligvis er hver skuff nesten tom, så det går fort. Med skikkelig uflaks havner alt i samme skuff, og da må du lete gjennom alt.</p>",
          normal: "<p>Sensor vil ha både verste og forventet tilfelle. Svaret sier begge, og forklarer hvorfor: det er lengden på bøtta som bestemmer tiden.</p>",
          teknisk: "<p>Innsetting koster O(1 + |B|), der B = A[h(k, N)]. Med god spredning er forventet |B| omtrent n/N, og holdes Load factor under en fast grense, er det en konstant. Uten slike antagelser kan |B| bli n.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2025 2",
      deler: [
        { del: "(a)",
          fasit: "<p>Resultatet av innsettingen ser slik ut:</p><p class=\"mono\">0 : (10, g), (20, e)<br>1 : (21, a)<br>2 : (82, c)<br>3:<br>4 : (54, b), (44, f )<br>5:<br>6:<br>7:<br>8:<br>9:</p>",
          kriterier: ["3 poeng for riktig svar.", "Det trekkes 1.5 poeng for å ikke overskrive en lik nøkkel med ny verdi."] },
        { del: "(b)",
          fasit: "<p>Det viktigste er at studenten formidler en god forståelse av hvordan separate chaining fungerer. Innsetting med separate chaining tar utgangspunkt i å bruke hashen av nøkkelen som indeks, og plassere nøkkel-/verdi-paret i en bøtte (som regel implementert som en lenket liste). Dersom nøkkel-/verdi-paret allerede finnes i listen, skal verdien erstattes.</p><p>I implementasjonen under antar vi lister som er implementert som dynamiske arrayer.</p>",
          kode: { name: "SeparateChainingInsert", params: "A, k, v",
            input: "Et array A av størrelse N , en nøkkel k og verdi v", output: "Et array der (k, v) er satt inn med separate chaining",
            vardoc: {
              A: "hashtabellen: et array av bøtter, med plass 0 til N − 1",
              k: "nøkkelen vi setter inn",
              v: "verdien som hører til nøkkelen k",
              i: "plassen i A som k hasher til",
              h: "hashfunksjonen, gir en plass fra 0 til N − 1",
              N: "størrelsen på arrayet A",
              B: "bøtta på plass i: en liste med par (nøkkel, verdi)",
              j: "indeksen vi står på i bøtta B",
              "B[j]": "paret (nøkkel, verdi) på plass j i bøtta"
            },
            lines: [L("i ← h(k, N )", 1), L("B ← A[i]", 1), L("if B = null then", 1), L("A[i] ← a list containing the element (k, v)", 2), L("return A", 2),
              L("for j ← 0 to |B| − 1 do", 1), L("if key of B[j] is k then", 2), L("B[j] ← (k, v)", 3), L("return A", 3), L("append (k, v) to B", 1), L("return A", 1)] },
          kriterier: ["5 poeng for en god forklaring med pseudokode.", "Det gis full uttelling for selvforklarende eller godt kommentert pseudokode.", "Det gis inntil 3 poeng dersom pseudokoden mangler.",
            "Det trekkes 1 poeng for å ikke overskrive en lik nøkkel med ny verdi.", "Det trekkes 1 poeng dersom det ikke kommer klart frem hvordan bøttene initialiseres."] },
        { del: "(c)",
          fasit: "<p>Kjøretiden til separate chaining er O(n) i verste tilfelle, men under antagelsen av en god hashfunksjon og en tilstrekkelig lav load factor vil lengden på hver liste være begrenset av en konstant, som gir forventet O(1).</p>",
          kriterier: ["2 poeng.", "1 poeng for kun verste tilfelle.", "1 poeng for kun forventet kjøretidskompleksitet."] }
      ]
    }
  };

  /* ---------- H2020 4 · Linear probing (2 poeng) ---------- */
  var H20_4 = [29, "_", "_", 93, 74, 13, 45, "_", 48, 99];
  P["H2020-4"] = {
    type: "eksamen",
    svar: [
      { tekst: tab(H20_4) +
          "<p>93, 48, 74 og 99 havner rett på hjemmeplassen. 29 hører hjemme på plass 9, som er opptatt av 99, så proben går rundt til plass 0. " +
          "13 hører hjemme på plass 3, men 3 og 4 er opptatt, så den havner på 5. 45 hører hjemme på plass 5, som nå er opptatt av 13, og havner på 6.</p>",
        fasitVerdi: "29, _, _, 93, 74, 13, 45, _, 48, 99",
        poeng: ["riktig utfylt tabell (2p)"] }
    ],
    hvorfor: {
      eli5: "<p>Hvert tall prøver plassen som er lik siste siffer. Er den tatt, går det ett hakk til høyre, og fra den siste plassen tilbake til den første.</p>",
      normal: "<p>Hele poenget er riktig tabell. Nøkkelen 29 tester at du går rundt fra plass 9 til plass 0, og 13 og 45 tester at du fortsetter forbi flere opptatte plasser.</p>",
      teknisk: "<p>Linear probing prøver h(k, N), så (h(k, N) + 1) mod N og så videre, til første ledige plass. mod N gjør arrayet til en ring, og det er det 29 sjekker.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2020 4",
      fasit: "<p>Det resulterende arrayet ser slik ut:</p>" + tab([29, "", "", 93, 74, 13, 45, "", 48, 99], "Det resulterende arrayet fra sensorveiledningen"),
      merknad: "Sensorveiledningen viser bare den ferdige tabellen og sier ikke noe om poengfordelingen. Oppgaven er på 2 poeng i eksamensarket. Tomme plasser står tomme hos sensor, mens vi skriver _."
    }
  };

  /* ---------- H2022 7 · Linear probing (10 poeng) ---------- */
  var H22_7 = [10, 21, 82, 20, 54, 44, "_", "_", "_", "_"];
  P["H2022-7"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: "<p class=\"mono\">10, 21, 82, 20, 54, 44, _, _, _, _</p>" + tab(H22_7) +
          "<p>21, 54 og 82 havner på hjemmeplassen. 10 hører hjemme på 0, som er ledig. 20 hører hjemme på 0, men 0, 1 og 2 er opptatt, så den havner på 3. 44 hører hjemme på 4 og havner på 5.</p>",
        fasitVerdi: "10, 21, 82, 20, 54, 44, _, _, _, _",
        poeng: ["riktig liste (2p, alt eller ingenting)"] },
      { del: "(b)",
        tekst: "<p>Vi starter på plassen i = h(k, N). Er A[i] ledig (null), setter vi inn (k, v) der, og vi er ferdige. Er plassen opptatt, er det to muligheter: " +
          "ligger nøkkelen k der fra før, skal paret overskrives med den nye verdien, så vi stopper der. Ligger det en annen nøkkel der, prøver vi neste plass, i ← (i + 1) mod N. " +
          "mod N gjør at vi går rundt til plass 0 etter plass N − 1, så vi aldri går utenfor arrayet. Fordi arrayet ikke er fullt, finner vi alltid enten k eller en ledig plass.</p>",
        kode: "hsProbeInsert",
        poeng: ["god forklaring (opptil 5p)", "korrekt pseudokode (full uttelling)", "lik nøkkel overskrives (ellers −1)", "(i + 1) mod N, ingen indekser utenfor arrayet (ellers −2)", "h brukes bare på nøkkelen (ellers −1)"] }
    ],
    hvorfor: {
      eli5: "<p>I (a) setter du inn ett tall om gangen og går til høyre når plassen er tatt. I (b) forteller du først med ord hva som skjer, og skriver så de samme stegene som kode.</p>",
      normal: "<p>(a) er alt eller ingenting, så det lønner seg å skrive opp probene for hver kollisjon. I (b) gir forklaringen opptil 5 poeng, og pseudokoden resten. Koden over har de tre tingene sensor trekker for: overskriving av lik nøkkel, mod N og riktig bruk av h.</p>",
      teknisk: "<p>Løkka stopper fordi arrayet ikke er fullt. Invarianten er at alle plassene fra h(k, N) fram til i er opptatt av andre nøkler. Derfor er første null eller første plass med nøkkelen k riktig sted å skrive.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 7",
      deler: [
        { del: "(a)",
          fasit: "<p>Det resulterende arrayet ser slik ut:</p>" + tab([10, 21, 82, 20, 54, 44, "", "", "", ""], "Det resulterende arrayet fra sensorveiledningen"),
          kriterier: "<p>2 poeng for riktig svar, ingen poeng for feil. Vi trekker ikke for unøyaktigheter rundt antall tomme plasser.</p>" },
        { del: "(b)",
          fasit: "<p>Linear probing fungerer ved å prøve å plassere nøkkel/verdi-paret på posisjonen som svarer til hashen av nøkkelen (h(k, N )). Dersom posisjonen er ledig kan vi sette inn nøkkel/verdi-paret og algoritmen er ferdig.</p>" +
            "<p>Dersom posisjonen er opptatt må vi:</p><ul><li>dersom nøkkelen på posisjonen er lik k må vi overskrive verdien;</li><li>dersom nøkkelen på posisjonen er ulik må vi prøve neste posisjon.</li></ul>",
          kode: { name: "LinearProbingInsert", params: "A, k, v",
            input: "Et array A av størrelse N , en nøkkel k og verdi v", output: "Et array som inneholder (k, v)",
            vardoc: {
              A: "hashtabellen: et array med plass 0 til N − 1",
              k: "nøkkelen vi setter inn",
              v: "verdien som hører til nøkkelen k",
              i: "plassen vi prøver nå, først den k hasher til",
              h: "hashfunksjonen, gir en plass fra 0 til N − 1",
              N: "størrelsen på arrayet A",
              "A[i]": "det som ligger på plass i (null hvis plassen er ledig)"
            },
            lines: [L("i ← h(k, N )", 1), L("", 1), L("while A[i] ≠ null do", 1), L("if key at A[i] is k then", 2), L("break // Overskriv med ny verdi", 3), L("i ← i + 1 mod N", 2), L("", 1), L("A[i] ← (k, v)", 1)] },
          kriterier: "<p>Det viktigste er at studenten formidler en god forståelse av hvordan linear probing fungerer. Opp til 5 poeng kan tildeles for en god forklaring; for full uttelling må også korrekt pseudokode være på plass. Et par ting å være oppmerksom på:</p>" +
            "<ul><li>Det trekkes 1 poeng for å ikke overskrive en lik nøkkel med ny verdi.</li><li>Det trekkes 2 poeng dersom prosedyren vil aksessere indekser utenfor området 1 . . . N − 1.</li><li>Det trekkes 1 poeng for feil bruk av hash-funksjonen (for eksempel i ← h(i + 1, N ) og lignende).</li></ul>" }
      ],
      merknad: "Sensor skriver «i ← i + 1 mod N». Det betyr i ← (i + 1) mod N, slik vi skriver det. Området «1 . . . N − 1» står slik i sensorveiledningen. Gyldige indekser er 0 til N − 1. Sensorveiledningen gir 2 poeng for (a), så (b) har de resterende 8."
    }
  };

  /* ---------- H2024 5 · Python 3.6 (10 poeng) ---------- */
  // Ordboka fra oppgaven. Hashverdiene 13, 9 og 7 er en antagelse: de gir plass 5, 1 og 7 med N = 8, slik oppgaven viser.
  // «ola» er vårt eget eksempel (antatt hashverdi 15, altså plass 7 med N = 8).
  function ref(j) { return { ref: j }; }
  var PY_ENT = [kv("«timmy»", "red"), kv("«barry»", "green"), kv("«guido»", "blue")];
  var PY_IDX8 = [null, ref(1), null, null, null, ref(0), null, ref(2)];
  var PY_IDX16 = [null, null, null, null, null, null, null, ref(2), null, ref(1), null, null, null, ref(0), null, null];
  var PY_OLD8 = [null, PY_ENT[1], null, null, null, PY_ENT[0], null, PY_ENT[2]];
  var PY_OLD16 = [null, null, null, null, null, null, null, PY_ENT[2], null, PY_ENT[1], null, null, null, PY_ENT[0], null, null];
  P["H2024-5"] = {
    type: "eksamen",
    intro: "<p><b>Eksempel i alle deloppgavene:</b> ordboka fra oppgaven, med indices = [_, 1, _, _, _, 0, _, 2] og entries = [(«timmy», «red»), («barry», «green»), («guido», «blue»)]. " +
      "Oppgaven viser at h(k, 8) gir plass 5, 1 og 7. Der vi trenger selve hashverdiene, antar vi at de er 13, 9 og 7.</p>",
    svar: [
      { del: "(a)",
        tekst: hoved("Probingen skjer i <code>indices</code>, men nøklene står i <code>entries</code>. Hver gang vi treffer en opptatt plass i indices, følger vi tallet der inn i entries og sammenligner nøkkelen.") +
          "<p>N er nå størrelsen på indices, for det er der vi prober.</p>" +
          "<p><b>Oppslag etter k, steg for steg:</b></p><ol>" +
          "<li>Regn ut i = h(k, N).</li>" +
          "<li>Er indices[i] tom, finnes ikke k, og søket stopper.</li>" +
          "<li>Ellers står det et tall j i indices[i], og paret ligger i entries[j]. Er nøkkelen der lik k, returnerer vi verdien.</li>" +
          "<li>Er nøkkelen ulik k, går vi videre til i ← (i + 1) mod N og gjentar fra steg 2.</li></ol>" +
          "<p>Vi slår altså alltid opp i entries via indices.</p>" +
          "<p><b>Innsetting av (k, v):</b></p><ol>" +
          "<li>Let på samme måte. Finner vi k i entries[j], overskriver vi verdien der. indices endres ikke.</li>" +
          "<li>Treffer vi en tom plass i i indices, setter vi indices[i] til størrelsen av entries. Det er indeksen paret kommer til å få.</li>" +
          "<li>Legg (k, v) bakerst i entries.</li></ol>" +
          "<p><b>Eksempel:</b> «guido» ligger på plass 7, så h(«guido», 8) = 7. Anta at også h(«ola», 8) = 7.</p><ul>" +
          "<li>Oppslag etter «guido»: indices[7] = 2, og entries[2] er («guido», «blue»). Funnet.</li>" +
          "<li>Innsetting av («ola», «yellow»): indices[7] = 2 peker på «guido», som ikke er «ola». Neste plass er (7 + 1) mod 8 = 0, og den er tom. " +
          "entries har 3 par, så vi setter indices[0] ← 3 og legger paret bakerst i entries, på plass 3.</li></ul>",
        kode: "hsPyInsert",
        fig: chainFig("Øverst: oppslaget etter «guido» går fra plass 7 i indices til plass 2 i entries. Nederst: «ola» kolliderer på plass 7, går videre til plass 0, og indices[0] peker på det nye paret bakerst i entries",
          "Oppslag og innsetting i ordboka med indices og entries",
          [{ type: "probe", label: "Oppslag etter «guido»: indices (N = 8)", N: 8, cells: PY_IDX8, marks: { home: 7, found: 7 } },
           { type: "entries", label: "entries: indices[7] = 2 peker hit", items: PY_ENT, marks: { found: 2 } },
           { type: "probe", label: "Etter innsetting av («ola», «yellow»): indices", N: 8, cells: [ref(3)].concat(PY_IDX8.slice(1)), marks: { home: 7, occ: [7], fresh: 0 } },
           { type: "entries", label: "entries: det nye paret ligger bakerst", items: PY_ENT.concat([kv("«ola»", "yellow")]), marks: { fresh: 3 } }]),
        etter: "<p class=\"small muted\">Pseudokoden er bare til hjelp. Oppgaven ber om naturlig språk.</p>" +
          kt("ikke spurt om her, men den er som før: forventet O(1) med god hashfunksjon og lav nok Load factor, og O(n) i verste tilfelle. Å følge tallet fra indices inn i entries er ett ekstra arrayoppslag, altså O(1) per probe, og å legge bakerst i entries er amortisert O(1)") + felle([
          "Å sammenligne nøkkelen i indices. Der står bare et tall, så nøkkelen må hentes fra entries[indices[i]]. Sensor skriver: «Det viktigste poenget for oppslag er at vi slår opp i entries via indices.»",
          "Å probe i entries. entries er tettpakket og har ingen tomme plasser. Det er indices som har hullene, og det er der probingen går.",
          "Å sette indices[i] til hashverdien eller til nøkkelen. Det skal være plassen paret får i entries, altså størrelsen av entries før paret legges til.",
          "Å bruke n i h(k, n). Hashfunksjonen bruker N, størrelsen på indices."
        ]),
        poeng: ["oppslag via indices inn i entries (2p)", "innsetting: indices[i] ← størrelsen av entries, så legg paret bakerst (2p)"],
        hvorfor: {
          eli5: "<p>indices er som en innholdsfortegnelse med mange tomme linjer, og entries er selve boka, uten tomme sider. Du leter i innholdsfortegnelsen og blar til sidetallet som står der.</p>",
          normal: "<p>Sensor gir omtrent 2 poeng for oppslag og 2 for innsetting. Svaret beskriver begge, og det viktigste poenget, at oppslaget går fra indices inn i entries, står med rene ord. For innsettingen står både hva indices[i] settes til, og at paret legges bakerst.</p>",
          teknisk: "<p>Probingen er vanlig Linear probing i indices. Det eneste nye er at nøkkelen sammenlignes via én ekstra referanse, entries[indices[i]]. Fordi indices[i] får verdien |entries| rett før paret legges bakerst, peker hver opptatt plass i indices alltid på riktig par.</p>"
        } },
      { del: "(b)",
        tekst: hoved("En rehash bygger tabellen på nytt i et større array. Den skjer når Load factor n/N blir for høy.") +
          "<ul><li><b>Hva den gjør:</b> vi lager et større underliggende array (kurset dobler N) og setter inn alle elementene på nytt med innsettingsalgoritmen til Linear probing.</li>" +
          "<li><b>Hvorfor «på nytt»:</b> hjemmeplassen h(k, N) avhenger av N. Med ny N havner nøklene på andre plasser, så vi kan ikke bare kopiere arrayet.</li>" +
          "<li><b>Hva som utløser den:</b> at Load factor n/N blir for høy, altså at det er lite ledig plass igjen. Da blir klyngene lange og probingen treg. (Kursnotatet rehasher når n/N når 0,75.)</li></ul>" +
          "<p><b>Eksempel:</b> i den gamle strukturen fra før 3.6 har entries N = 8 plasser. Med hashverdiene 13, 9 og 7 flytter «timmy» fra plass 5 til 13 og «barry» fra plass 1 til 9 når N blir 16. «guido» blir stående på plass 7, fordi 7 mod 16 = 7.</p>",
        fig: chainFig("Den gamle strukturen før og etter en rehash fra N = 8 til N = 16. Plassene regnes ut på nytt, så to av parene flytter",
          "Rehash i den gamle strukturen: alle par settes inn på nytt med ny N",
          [{ type: "probe", label: "Før: entries med N = 8", N: 8, cells: PY_OLD8 },
           { type: "probe", label: "Etter: entries med N = 16", N: 16, cells: PY_OLD16, marks: { moved: [9, 13] } }]),
        etter: kt("en rehash setter inn alle n elementene i et nytt array med N plasser: forventet O(N + n). Siden N dobles hver gang, skjer det sjelden nok til at innsetting likevel er forventet amortisert O(1)") + felle([
          "Å svare på bare ett av de to spørsmålene. Oppgaven spør både hva en rehash er og hva som forårsaker den.",
          "Å kopiere hvert element til samme indeks i det større arrayet. Plassen h(k, N) endrer seg når N endres, så alt må settes inn på nytt.",
          "Å si at en kollisjon utløser rehash. Kollisjoner er vanlige og håndteres av probingen. Det er en for høy Load factor n/N som utløser rehash."
        ]),
        poeng: ["hva en rehash er (1p)", "at høy Load factor n/N utløser den (1p)"],
        hvorfor: {
          eli5: "<p>Når skapet begynner å bli fullt, tar det lang tid å finne en ledig hylle. Da kjøper du et dobbelt så stort skap og setter alt inn på nytt, hver ting på den hylla den hører til i det nye skapet.</p>",
          normal: "<p>Sensor vil ha begge delene: hva en rehash er (større array, alt settes inn på nytt) og hva som forårsaker den (for høy Load factor n/N). Svaret sier begge, og sier i tillegg hvorfor alt må settes inn på nytt.</p>",
          teknisk: "<p>Forventet probelengde i Linear probing vokser raskt når n/N nærmer seg 1, og ved n = N finnes ingen tom plass, så et mislykket søk stopper aldri. Rehash holder n/N under en fast grense. Med dobling blir summen av alle rehash-kostnadene O(n) over n innsettinger.</p>"
        } },
      { del: "(c)",
        tekst: hoved("Bare <code>indices</code> bygges på nytt. <code>entries</code> står urørt, fordi tallene i indices peker på plasser i entries, og de plassene endrer seg ikke.") +
          "<p><b>Steg for steg:</b></p><ol>" +
          "<li>Lag et nytt, større indices, for eksempel med 2N plasser, der alle plassene er tomme.</li>" +
          "<li>For hver j fra 0 til n − 1: regn ut i = h(entries[j].key, 2N), finn første tomme plass fra i med Linear probing, og sett den plassen til j.</li>" +
          "<li>Legg ikke noe til i entries. Parene ligger der allerede, i samme rekkefølge.</li></ol>" +
          "<p><b>Eksempel:</b> med hashverdiene 13, 9 og 7 og N = 16 blir indices[13] = 0 («timmy»), indices[9] = 1 («barry») og indices[7] = 2 («guido»). entries er den samme lista som før.</p>",
        fig: chainFig("Rehash i den nye strukturen: indices går fra N = 8 til N = 16, mens entries er uendret",
          "Rehash i den nye strukturen: bare indices bygges på nytt",
          [{ type: "probe", label: "indices før (N = 8)", N: 8, cells: PY_IDX8 },
           { type: "probe", label: "indices etter (N = 16)", N: 16, cells: PY_IDX16, marks: { moved: [9, 13] } },
           { type: "entries", label: "entries (uendret)", items: PY_ENT }]),
        etter: kt("forventet O(N + n) for et nytt indices med N plasser og n innsettinger, akkurat som før. Forskjellen er at bare små tall skrives, og ingen par flyttes") + felle([
          "Å legge parene til i entries på nytt. Da står hvert par to ganger. Sensor beskriver rehash som innsetting av alle elementene, «med unntak av å legge til i entries».",
          "Å bruke innsettingen fra (a) uendret, med størrelsen av entries som verdi. Under rehash er størrelsen n hele tiden, så alle plassene ville pekt på n, en plass som ikke finnes. Riktig verdi er j, plassen paret allerede har.",
          "Å kopiere tallene i indices til samme plasser i det større arrayet. Hjemmeplassen avhenger av N, så hver plass må regnes ut på nytt."
        ]),
        poeng: ["entries uendret, bare indices bygges på nytt (2p)"],
        hvorfor: {
          eli5: "<p>Bøkene står i samme rekkefølge i hylla. Det er bare innholdsfortegnelsen du skriver på nytt, i en større bok med flere linjer.</p>",
          normal: "<p>Sensor ser etter at entries forblir uendret, og at det er indices som blir større og fylles på nytt. Begge deler står i første setning, og stegene viser hvordan det gjøres.</p>",
          teknisk: "<p>entries[j] er uavhengig av N, så parene trenger ikke flyttes. indices er den eneste delen som avhenger av h(k, N). Rehash er derfor Linear probing-innsetting av tallene 0, 1, …, n − 1 med nøklene entries[j].key.</p>"
        } },
      { del: "(d)",
        tekst: hoved("Parene ligger tett og i innsettingsrekkefølge i entries. Alle hullene er flyttet til indices, der hver plass bare er et lite tall.") +
          "<ul><li><b>Forutsigbar rekkefølge:</b> elementene kan hentes ut i den rekkefølgen de ble satt inn, fordi nye par alltid legges bakerst i entries.</li>" +
          "<li><b>Raskere iterasjon:</b> å gå gjennom ordboka tar n steg i stedet for N.</li>" +
          "<li><b>Billigere rehash:</b> rehash rører ikke parene i entries.</li>" +
          "<li><b>Mindre minne:</b> de ledige plassene finnes bare i indices, og der er hver plass bare en liten indeks, ikke et helt par.</li></ul>" +
          "<p><b>Eksempel:</b> før 3.6 brukte ordboka 8 plasser med plass til et helt par, og 5 av dem sto tomme. Nå er det 8 små tall i indices og bare 3 par i entries. Å gå gjennom ordboka gir «timmy», «barry», «guido», i den rekkefølgen de ble satt inn.</p>",
        fig: chainFig("Den samme ordboka før og etter 3.6. Før står hullene blant parene. Etter står hullene bare i indices, og entries er tettpakket",
          "Den gamle og den nye strukturen side om side",
          [{ type: "probe", label: "Før 3.6: entries med N = 8 plasser for par", N: 8, cells: PY_OLD8 },
           { type: "probe", label: "Fra 3.6: indices med N = 8 små tall", N: 8, cells: PY_IDX8 },
           { type: "entries", label: "Fra 3.6: entries med n = 3 par", items: PY_ENT }]),
        etter: kt("iterasjon blir O(n) i stedet for O(N). Oppslag og innsetting er fortsatt forventet O(1) og O(n) i verste tilfelle") + felle([
          "Å nevne bare én fordel. Sensor skriver: «Det gis full uttelling hvis to av momentene ovenfor blir nevnt.»",
          "Å påstå at oppslag blir asymptotisk raskere. Kjøretiden er den samme som før, og hver probe gjør til og med ett ekstra arrayoppslag."
        ]),
        poeng: ["to fordeler gir full uttelling (2p)"],
        hvorfor: {
          eli5: "<p>Før lå tingene spredt rundt i et stort skap med mange tomme hyller. Nå står de tett i en rekke, og det store skapet har bare lapper med hvor tingene står.</p>",
          normal: "<p>Sensor gir full uttelling for to av momentene. Svaret har fire, hvert med en kort grunn, så det er god margin.</p>",
          teknisk: "<p>Plassen går fra N par til N indekser pluss n par. Iterasjon går gjennom entries i stedet for alle N plassene, og innsettingsrekkefølgen følger av at entries bare vokser bakerst.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 5",
      deler: [
        { del: "(a)",
          kriterier: "<p>Maksimalt 4 poeng. Omtrent 2 poeng for oppslag og 2 poeng for innsetting.</p>" +
            "<p>I den nye strukturen vil oppslaget fremdeles starte med å beregne hashen i = h(k, N ) av nøkkelen k, der N er størrelsen av indices. Vi vil så slå opp indices[i], og dersom den ikke er tom, så vil vi sammenligne nøkkelen i entries, som da kan finnes på entries[indices[i]]. Dersom nøkkelen ikke stemmer overens med nøkkelen k, vil vi øke i med 1 (modulo N ), og slå opp på nytt. Dersom vi treffer en tom plass avsluttes søket.</p>" +
            "<p>Det viktigste poenget for oppslag er at vi slår opp i entries via indices.</p>" +
            "<p>For innsetting finner vi første ledige plass i indices med samme teknikk som ved oppslag. Hvis den første ledige plassen er j, så settes indices[j] til størrelsen av entries. Til slutt legger vi til nøkkel-verdi-paret på slutten av entries.</p>" },
        { del: "(b)",
          kriterier: "<p>Maksimalt 2 poeng.</p><p>En rehash forårsakes av at load faktoren n/N er for høy, altså at det ikke er så mye ledig plass. Da øker vi størrelsen på det underliggende arrayet (som var av størrelse N ), og setter inn alle elementene på nytt (med innsettingsalgoritmen til linear probing).</p>" },
        { del: "(c)",
          kriterier: "<p>Maksimalt 2 poeng.</p><p>I den nye strukturen vil entries kunne forbli uendret. Vi vil heller øke størrelsen på indices, og gjøre innsetting på alle elementene som beskrevet ovenfor (med unntak av å legge til i entries).</p>" },
        { del: "(d)",
          kriterier: "<p>Maksimalt 2 poeng.</p><p>Her er det flere fordeler:</p><ul>" +
            "<li>Elementene kan hentes ut i en forutsigbar rekkefølge (altså, rekkefølgen de ble satt inn i).</li>" +
            "<li>Iterering krever n steg i stedet for N steg (og N er alltid større enn n).</li>" +
            "<li>Rehashing påvirker ikke entries.</li>" +
            "<li>Lavere minnebruk, som følge av at det største arrayet indices kun trenger å inneholde indekser. I praksis bruker den 20% til 25% mindre minne. Disse tallene tallene er ikke mulig å forutsi fra beskrivelsen over, men man kan kanskje se at det vil resultere i lavere minnebruk.</li></ul>" +
            "<p>Det gis full uttelling hvis to av momentene ovenfor blir nevnt. Listen over er ikke nødvendigvis komplett, så andre gode poenger kan også gi uttelling.</p>" }
      ],
      merknad: "I sensorveiledningen står load faktoren som en brøk, n over N. Her er den skrevet n/N."
    }
  };

  /* ---------- H2021 9 · Flest forekomster (8 poeng, skjønn) ---------- */
  P["H2021-9"] = {
    type: "skjonn",
    svar: [
      { tekst: "<ul>" +
          "<li><b>Antagelser.</b> Hashmapet er implementert med Linear probing eller Separate chaining slik i kurset, og hashfunksjonen sprer tallene godt. A har n ≥ 1 positive heltall, så tallene kan brukes direkte som indekser i B, og k er det største tallet i A.</li>" +
          "<li><b>Strategi 1 (hashmap).</b> To løkker med n runder, og hver runde gjør et par put og get. Hver av dem er forventet O(1), så forventet kjøretid er <b>O(n)</b>. I verste tilfelle kan alle tallene havne på samme plass, så hver operasjon blir O(n), og totalt <b>O(n²)</b>. Kjøretiden avhenger ikke av k.</li>" +
          "<li><b>Strategi 2 (telle-array).</b> Å finne k er O(n), å lage og nullstille B er O(k), og den siste løkka er O(n). Totalt <b>O(n + k)</b>, både i verste og forventet tilfelle, fordi det ikke er noen hashing. Den bruker O(k) ekstra minne.</li>" +
          "<li><b>Når Strategi 2?</b> Når k ikke er stor, for eksempel k &lt; n. Da er begge lineære, men arrayoperasjonene har lavere konstantfaktorer enn hashing, som må regne hashverdier, håndtere kollisjoner og rehashe. Strategi 2 har heller ingen dårlig verste tilfelle.</li>" +
          "<li><b>Når Strategi 1?</b> Når k er mye større enn n, for eksempel k = n² eller ett enkelt svært stort tall i A. Da bruker Strategi 2 mye tid og minne på B, mens Strategi 1 fortsatt er forventet O(n).</li></ul>",
        kjoretid: "Strategi 1: O(n²) verste, O(n) forventet. Strategi 2: O(n + k) i begge.",
        poeng: ["verste og forventet tid for begge, begrunnet", "konkrete situasjoner for hver strategi (stor og liten k)", "antagelser skrevet ned", "tydelig tekst"] }
    ],
    hvorfor: {
      eli5: "<p>Du sier hvor raskt hver strategi er, både vanligvis og med uflaks, og når du ville valgt hver av dem. Og du skriver tydelig, så sensor forstår deg med en gang.</p>",
      normal: "<p>Sensor vurderer etter skjønn og ser etter de samme refleksjonene som svaret over har: O(n²) og O(n) for Strategi 1, O(n + k) for Strategi 2, at Strategi 2 er treg når k er stor, og at hashing har høyere konstantfaktorer.</p>",
      teknisk: "<p>Hashingen gir en forventet grense som er uavhengig av k, men ingen garanti. Telle-arrayet gir en garanti, men betaler O(k) for et array som kan være nesten tomt. Valget avhenger av forholdet mellom k og n, og av konstantene.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 9",
      kriterier: "<p>Dette er en oppgave som går ut på å gjøre rimelige antagelser og anvende dem til å si noe fornuftig om hvilken fremgangsmåte man bør bruke. Dette er den oppgaven fra eksamenssettet hvor sensoren er nødt til å anvende mest skjønn i poengsettingen. Tanken bak oppgaven er å få studenten til å reflektere over hvilken fremgangsmåte man bør velge i lys av kjøretidskarakteristikkene til de to strategiene. Det bør legges vekt på at teksten er godt skrevet (dette betyr ikke at det skal trekkes poeng for enkle skrivefeil, men at teksten må være tydelig og enkel å forstå; en fin tommelfingerregel er at en setning man ikke forstår etter to gjennomlesninger ignoreres). Under lister vi noen refleksjoner vi ønsker å se.</p>" +
        "<p>Strategi 1 benytter seg av et hashmap, som i verste tilfelle har lineærtid på innsetting og oppslag. Den gjør O(n) innsettinger og oppslag i H, som tilsammen utgjør O(n²) kjøretidskompleksitet i verste tilfelle. (Merk at vi her antar et hashmap implementert med linear probing eller separate chaining, slik vi har sett i kurset, og ikke for eksempel Java sine hashmaps, som bruker separate chaining, hvor hver «bøtte» er et rød-svart tre og gir logaritmisk tid på alle operasjoner i verste tilfelle.) Hashmaps har derimot forventet konstant tid på innsetting og oppslag, og dermed får O(n) forventet kjøretidskompleksitet.</p>" +
        "<p>Strategi 2 bruker kun arrayer, som har konstant tid på alle operasjoner. I motsetning til Strategi 1 finner vi det største elementet k, og lager et array B med plass til k elementer, og initialiserer det med verdien 0. Å finne det største elementet er i O(n), og opprettelsen og initialiseringen av B er i O(k). Den siste løkken er også i O(n). Tilsammen gir dette O(n + k) i både verste og forventet kjøretidskompleksitet (fordi vi ikke benytter oss av hashing).</p>" +
        "<p>Den mest vesentlige forskjellen mellom Strategi 1 og Strategi 2 er at Strategi 2 er treg dersom k er stor. Men hvis dette ikke er tilfelle (som for eksempel kan bety at k &lt; n) så vil Strategi 2 være mer effektiv enn Strategi 1, fordi en hashing har en del høyere konstantfaktorer som følge av rehashing og kollisjonshåndtering. I tillegg er det alltid en (svært liten) sjanse for at vi får mange kollisjoner, som gjenspeiles i analysen for verste tilfelle.</p>" +
        "<p>Merk: Det var en liten feil i Strategi 2, der vi lot størrelsen på B må være k, snarere enn k + 1.</p>",
      merknad: "Sensorveiledningen gir ingen poengfordeling for denne oppgaven. Eksamensarket slik det er gjengitt her, har «array of size k + 1», altså den rettede versjonen."
    }
  };
})();
