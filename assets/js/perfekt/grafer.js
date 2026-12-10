/* ============================================================
   IN2010 guide · perfekt/grafer.js
   «Perfekt svar» for eksamensoppgavene om grafer (lastes på 06-grafer.html,
   etter data-grafer.js). Samme format som de andre perfekt-filene.
   - svar: vårt eget fullpoengssvar på kursnivå (samme på alle nivåer).
   - sensor: sensorveiledningen ORDRETT, med kildelinje. Ingen andre ordrette
     kilder (forelesning, ukesoppgaver, lærebok) hører hjemme her.
   - H2020-8 (Fire typer grafer) vises også på 07-strategi.html og står i perfekt/delt.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.PERFEKT = IN.PERFEKT || {};
  var P = IN.PERFEKT;

  function L(code, indent) { return { code: code, indent: indent }; }
  // Pseudokode-objekt: lines = [[innrykk, kode], …]
  function PC(name, params, input, output, lines) {
    var o = { name: name, params: params, lines: lines.map(function (l) { return L(l[1], l[0]); }) };
    if (input) o.input = input;
    if (output) o.output = output;
    return o;
  }
  function N(id, x, y) { return { id: id, x: x, y: y }; }
  // Figur: en graf tegnet med guidens graftegning
  function gfig(g, cap, extra, scale) {
    return { cap: cap, draw: function (h) {
      if (!IN.vizGraph) return;
      var st = { g: g }; for (var k in (extra || {})) st[k] = extra[k];
      IN.vizGraph(h, st, { scale: scale || 0.8, ariaLabel: cap.replace(/<[^>]+>/g, "") });
    } };
  }
  // Ekstra prosedyre under hovedkoden (hjelpeprosedyre)
  function pfig(algo) { return { draw: function (h) { if (IN.pseudo) IN.pseudo.render(h, algo, { tooltips: false }); } }; }
  function tab(head, rows) {
    return '<div class="gr-pf-tab"><table class="et-tab"><tr>' + head.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i ? "<td>" + c + "</td>" : '<th style="text-align:left">' + c + "</th>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
  }

  /* ---------- H2020 3 · Grafegenskaper (8 poeng) ---------- */
  var H20_3 = [
    ["G sammenhengende", "den er allerede sammenhengende, så ingenting", "Alle de seks nodene henger sammen."],
    ["G ikke sammenhengende", "fjerne kanter", "Vi må kutte kanter til en node eller en del faller av."],
    ["G et tre", "fjerne kanter", "G har 6 noder og 7 kanter. Et tre med 6 noder har 5, så vi må fjerne to kanter (og bryte sykler)."],
    ["G ikke et tre", "den er allerede ikke et tre, så ingenting", "G har sykler, så den er ikke et tre."],
    ["H en DAG", "den er en allerede en DAG, så ingenting", "Ingen rettet sykel: alle pilene går «framover»."],
    ["H ikke en DAG", "legge til kanter", "Vi må legge til en kant bakover, for eksempel fra en node tilbake til en forgjenger, for å lage en sykel."],
    ["H sterkt sammenhengende", "legge til kanter", "Ingen kan nå startnoden (den har inngrad 0), og ingenting kommer ut av sluttnodene. Det trengs flere kanter."],
    ["H ikke sterkt sammenhengende", "den er allerede ikke sterkt sammenhengende, så ingenting", "En DAG med mer enn én node er aldri sterkt sammenhengende."]
  ];
  P["H2020-3"] = {
    type: "eksamen",
    svar: H20_3.map(function (r, i) { return { del: String(i + 1), tekst: "<p><b>" + r[1].charAt(0).toUpperCase() + r[1].slice(1) + ".</b> " + r[2] + "</p>" }; }),
    hvorfor: {
      eli5: "<p>Se først hva grafen er nå. Er den det spørsmålet spør om, er svaret «ingenting». Ellers: trenger du flere streker eller færre?</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. Nøkkelen er tre fakta: et tre med n noder har nøyaktig n − 1 kanter, å legge til kanter kan aldri fjerne en sykel, og å fjerne kanter kan aldri gjøre en graf mer sammenhengende.</p>",
      teknisk: "<p>Egenskapene er monotone: sammenheng og «har en sykel» bevares når vi legger til kanter, og «er en DAG» bevares når vi fjerner kanter. Derfor er det bare én av «legge til» og «fjerne» som kan hjelpe i hvert spørsmål.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2020 3",
      deler: H20_3.map(function (r, i) { return { del: String(i + 1), fasit: "<p>" + r[1] + "</p>" }; }),
      merknad: "Sensorveiledningen viser alternativene til hvert spørsmål og markerer det riktige. Her står bare det riktige alternativet. Sensorveiledningen sier ikke hvordan de 8 poengene fordeles."
    }
  };

  /* ---------- H2021 7 · Korteste avstander i grafer (8 poeng) ---------- */
  var H21_7 = [["Ingen negative kanter", "Dijkstra", "Dijkstra er raskest når ingen vekter er negative: O((|V| + |E|) · log(|V|))."],
    ["Vektet DAG", "Topologisk sortering", "Relakser kantene i topologisk rekkefølge. Det virker også med negative vekter, siden en DAG ikke har sykler: O(|V| + |E|)."],
    ["Uvektet", "Bredde-først søk", "BFS gir korteste vei målt i antall kanter: O(|V| + |E|)."],
    ["Ingen negative sykler", "Bellman-Ford", "Negative kanter er lov, men grafen kan ha sykler. Da trengs Bellman-Ford: O(|V| · |E|)."]];
  P["H2021-7"] = {
    type: "eksamen",
    svar: H21_7.map(function (r) { return { del: r[0], tekst: "<p><b>" + r[1] + ".</b> " + r[2] + "</p>", poeng: ["2 poeng"] }; }),
    hvorfor: {
      eli5: "<p>Bruk den enkleste metoden som fortsatt gir riktig svar. Jo mer «rotete» grafen kan være, desto kraftigere (og tregere) metode trengs.</p>",
      normal: "<p>De fire typene er sortert fra snill til vrien: uvektet (BFS), DAG (topologisk sortering), ikke-negative vekter (Dijkstra) og bare «ingen negative sykler» (Bellman-Ford).</p>",
      teknisk: "<p>«Raskest» betyr den med lavest kjøretid som fortsatt er korrekt. BFS og DAG-metoden er O(|V| + |E|), Dijkstra O((|V| + |E|) · log(|V|)) og Bellman-Ford O(|V| · |E|). Merk: en «urettet» graf med en negativ kant har alltid en negativ sykel (gå fram og tilbake), så Bellman-Ford-raden gjelder i praksis rettede grafer når det finnes negative kanter.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 7",
      deler: H21_7.map(function (r) { return { del: r[0], fasit: "<p>" + r[1] + "</p>" }; }).concat([{ kriterier: "<p>Det gis 2 poeng per riktig svar.</p>" }]),
      merknad: "I sensorveiledningen er svarene kryss i en tabell. Her står de som tekst."
    }
  };

  /* ---------- H2021 11 · To-fargelegge en graf (10 poeng) ---------- */
  P["H2021-11"] = {
    type: "eksamen",
    svar: [{
      tekst: "<p>Vi gjør et dybde-først søk fra en vilkårlig node, som blir rød. Hver gang vi finner en nabo uten farge, får den motsatt farge av noden vi kom fra. Finner vi en nabo som alt har <b>samme</b> farge, er det umulig, og vi sier fra. Grafen er sammenhengende, så ett søk når alle nodene.</p>",
      kode: "twoColor",
      etter: "<p>Det virker fordi alle fargevalgene er tvunget: startfargen er fri, men deretter bestemmer hver node fargen til naboene sine. Ser vi to naboer med samme tvungne farge, finnes det en sykel med odde antall noder, og den kan ikke fargelegges med to farger.</p>",
      kjoretid: "O(|V| + |E|), som et vanlig dybde-først søk",
      fasitVerdi: "A R, B B, C B, D R, E B, F R",
      poeng: ["DFS eller BFS som flipper fargen", "sjekk av naboer med samme farge, med melding om at det ikke er mulig", "godt presentert pseudokode"] }],
    hvorfor: {
      eli5: "<p>Den første får rød. Alle vennene dens må være blå, alle vennene deres røde, og så videre. Møter vi noen som allerede har feil farge, går det ikke.</p>",
      normal: "<p>Sensorveiledningen gir full uttelling for en godt presentert løsning med dybde- eller bredde-først søk. Den lineære kjøretiden kommer gratis med søket.</p>",
      teknisk: "<p>Tofarging er det samme som å sjekke om grafen er todelt (bipartitt). Søket gir hver node farge etter avstanden fra start (partall eller oddetall i DFS-treet), og en kant mellom to noder med samme farge lukker en odde sykel.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 11",
      deler: [
        { fasit: "<p>Å fargelegge en graf med to farger kan gjøres enkelt med et dybde-først (eller bredde-først) søk, der vi flipper fargen mellom hvert rekursive kall i søket. Dersom vi når en node, som allerede har en satt farge, som er ulik den som skal settes, så kan vi avbryte med melding om at det ikke er mulig å fargelegge grafen med to farger. Grunnen til at denne strategien fungerer (riktig nok bare for to farger), er at hvert valg av farge tvinges av foreldrenoden i DFS-spenntreet.</p>",
          kode: PC("TwoColor", "G", "En sammenhengende graf G = (V, E)", "En graf der nodene er fargelagt hvis det er mulig", [[1, "v ← arbitrary v ∈ V"], [1, "TwoColorDFS(G, v, R)"]]) },
        { kode: PC("TwoColorDFS", "G, u, C", null, null, [[1, "if u.color = null then"], [2, "u.color ← C"], [2, "for (u, v) ∈ E do"], [3, "TwoColorDFS(G, v, FlipColor(C))"], [1, "else if C ≠ u.color then"], [2, "Abort with message “impossible”"]]),
          kriterier: "<p>For full uttelling må det gis en godt presentert løsning med dybde- eller bredde først søk (eller en annen god løsning vi ikke har tenkt på enda). For en god beskrivelse av idéen kan det gis full uttelling, hvis den er svært presist formulert (altså, like presist som pseudokode).</p><p>Det gis opp til 7 poeng for riktig idé, men med vesentlige feil i pseudokoden.</p><p>Det gis ingen poeng for idéer som ikke vil lede til et korrekt svar. For idéer som gir riktig svar, men som vil ha veldig dårlig kjøretid kan det gis opp til 3 poeng.</p>" }
      ],
      merknad: "Sensors løsning er rekursiv; vår bruker en eksplisitt stakk. Begge er dybde-først søk med samme kjøretid."
    }
  };

  /* ---------- H2021 12 · Whops!-oppgjør (10 poeng) ---------- */
  P["H2021-12"] = {
    type: "eksamen",
    svar: [{
      tekst: "<p>Penger kan bare sendes langs kanter, så de kan aldri forlate en sammenhengende komponent. Oppgjøret går derfor opp hvis og bare hvis <b>summen av T i hver komponent er 0</b>. Vi finner komponentene med dybde-først søk (som i DFSFull) og summerer T for hver av dem.</p>",
      kode: "canSettle",
      etter: "<p>G₁ har komponentene {0, 1, 2} med sum 500 − 200 − 300 = 0 og {3, 4} med sum −50 + 50 = 0, så svaret er true. I G₂ har {0, 2} summen 300 + 0 = 300 ≠ 0, så svaret er false.</p>",
      kjoretid: "O(|V| + |E|): ett søk gjennom hele grafen, og hver T[v] summeres én gang",
      fasitVerdi: "true",
      poeng: ["innsikten: sjekk at hver komponent summerer til 0", "presis beskrivelse av hvordan DFS finner komponentene og hvordan summene sjekkes"] }],
    hvorfor: {
      eli5: "<p>De som kan sende penger til hverandre, er én gruppe. Pengene i en gruppe blir i gruppa. Da går det opp bare hvis hver gruppe går i null.</p>",
      normal: "<p>Sensorveiledningen gir opp til 5 poeng for selve innsikten og 5 for en presis beskrivelse av komponentsøket og summene. Svaret over har begge.</p>",
      teknisk: "<p>Summen per komponent er invariant: en overføring endrer to tall i samme komponent med +x og −x. Sum 0 er derfor nødvendig. Den er også nok: i en sammenhengende komponent kan alle sende til én node langs stier, og den noden kan så betale ut.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 12",
      deler: [
        { fasit: "<p>Innsikten som trengs for å løse denne oppgaven er at dersom summen (med hensyn til T) i hver av komponentene av grafen G er 0, så går oppgjøret opp med Whops!. Vi kan samle komponenten som tilhører en node v, ved å gjøre et dybde-først (eller bredde-først) fra v. Ved et fullt dybde-først søk samler vi komponentene for hver node v ∈ V. Til slutt kan vi gå gjennom hver komponent, og sjekke at summen av T[v] for alle v i komponenten er 0.</p>" +
            "<p>I denne oppgaven er det viktigere at studenten klarer å kommunisere idéen bak algoritmen godt, enn å skrive pseudokode som veldig enkelt lar seg oversette til et konkret programmeringsspråk. Det er helt greit om studenten gjør antagelser om representasjonen av grafen (for eksempel en nabomatrise, nabolister eller en mer objekt-orientert stil). Løsningsforslaget nedenfor er ganske detaljert, men binder seg ikke til noen spesifikk representasjon av grafen.</p>",
          kode: PC("ComponentOf", "s, G", "En graf G = (V, E) og en tabell av heltall T", "true hvis oppgjøret går opp i Whops!, false ellers.",
            [[1, "component ← empty set"], [1, "stack ← [s]"], [1, "while stack is not empty do"], [2, "v ← pop stack"], [2, "add v to component"], [2, "for (v, u) ∈ E do"], [3, "if u ∉ component then"], [4, "add u to stack"], [1, "return component"]]) },
        { kode: PC("ComponentsOf", "G", null, null, [[1, "components ← empty set"], [1, "visited ← empty set"], [1, "for v ∈ V do"], [2, "if v ∉ visited then"], [3, "C ← ComponentOf(v, G)"], [3, "add C to components"], [3, "add every c ∈ C to visited"], [1, "return components"]]) },
        { kode: PC("Settleable", "G, T", null, null, [[1, "for C in ComponentsOf(G) do"], [2, "if Σ_{v∈C} T[v] ≠ 0 then"], [3, "return false"], [1, "return true"]]),
          kriterier: "<p>En setning som tilsvarer «Sjekk at alle komponenter summerer til 0 med hensyn til T» gir opp til 5 poeng. De resterende 5 poengene fordeles etter hvor gode og presise beskrivelser studenten gir av hvordan dette skal beregnes (altså, hvordan DFS kan brukes for å beregne komponentene, og hvordan vi sjekker summene med hensyn på T).</p>" }
      ],
      merknad: "Input og Output står over den første prosedyren i sensorveiledningen og gjelder hele løsningen (Settleable)."
    }
  };

  /* ---------- H2021 13 · Whops!-logger (10 poeng) ---------- */
  P["H2021-13"] = {
    type: "eksamen",
    svar: [{
      tekst: "<p>Det første kravet er en topologisk ordning, så vi bruker kursets topologiske sortering med inngrader. Det andre kravet løser vi ved å bytte ut stakken med en <b>prioritetskø ordnet på v.ts</b>. Blant nodene som er klare (alle forgjengerne er skrevet ut), tar vi alltid den med minst tidsstempel. Da brytes aldri det første kravet, og tidsstemplene kommer så tidlig som mulig.</p>",
      kode: "logSort",
      etter: "<p>For eksempelet blir utskriften A1, B2, A4, C3, C5, B6, altså «A sent 50 to B at 1», «B received 50 from A at 2», «A sent 100 to C at 4», «C received 100 from A at 3», «C sent 200 to B at 5», «B received 200 from C at 6». I starten er bare A1 klar. Den gjør B2 og A4 klare, og B2 tas først fordi den har lavest ts. Så kommer A4, som gjør C3 klar, og deretter C3, C5 og B6. C3 må vente på A4 på grunn av kanten A4 → C3, selv om tidsstempelet er lavere.</p>",
      kjoretid: "O((|V| + |E|) · log(|V|)): hver node settes inn og tas ut av heapen én gang, O(log |V|) hver, og hver kant telles ned én gang",
      fasitVerdi: "A1, B2, A4, C3, C5, B6",
      poeng: ["topologisk sortering (krav 1)", "heap ordnet på ts i stedet for stakk (krav 2)", "kjøretid O((|V| + |E|) · log(|V|))"] }],
    hvorfor: {
      eli5: "<p>En hendelse kan skrives når alt som må skje før den, er skrevet. Av alle som er klare, tar vi den som har lavest klokkeslett.</p>",
      normal: "<p>Sensorveiledningen gir full uttelling bare for O((|V| + |E|) log |V|). En vanlig topologisk sortering gir opp til 5 poeng, og en modifisert som er kvadratisk, opp til 8. Heapen er det som gir de siste poengene.</p>",
      teknisk: "<p>Topologisk sortering er korrekt uansett hvilken struktur som holder de klare nodene. Med en min-heap på ts blir den grådige regelen «minst ts blant de klare» oppfylt i hvert steg. Grafen er en DAG (hendelser i en logg kan ikke gå i ring), så alle nodene blir skrevet ut.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 13",
      deler: [{
        fasit: "<p>Denne oppgaven kan løses med en litt modifisert topologisk sortering. I en standard topologisk sortering av nodene plasserer alle noder med inngrad 0 på en stack. For hver node u som besøkes, så fjerner vi alle kanter (u, v), og plasserer v på stacken dersom den får inngrad 0 som en konsekvens av å ha besøkt u. Dette er tilstrekkelig for å garantere at dersom det er en sti fra u til v, så skrives u ut før v. Merk at det ikke spiller noen rolle for den topologiske sorteringen om vi bruker en stack, en kø, eller en annen datastruktur med konstant tid på innsetting og uttak.</p>" +
          "<p>Det andre kravet sier at dersom det ikke er en sti fra u til v, så skal u skrives ut før v hvis u.ts &lt; v.ts; med andre ord vil vi sortere nodene etter tidsstempelet, enn så lenge det ikke bryter med det første kravet.</p>" +
          "<p>Som allerede nevnt, er det ikke viktig hva slags datastruktur vi bruker for å lagre nodene som er klare for å bli besøkt for at den topologiske sorteringen skal være korrekt. Dermed kan vi bruke en heap som ordnes etter tidsstemplene, og dermed garantere at vi hele tiden besøker den noden med det minste tidsstempelet, uten å bryte med den topologiske ordningen.</p>",
        kode: PC("TopSortLogs", "G = (V, E)", "En rettet graf G = (V, E)", "Skriv ut nodene i V slik kantene i grafen respekteres, og tidsstemplene minimeres.",
          [[1, "H ← empty heap, ordered by ts"], [1, "for v ∈ V do"], [2, "if indegree of v is 0 then"], [3, "add v to H"], [1, "while H is not empty do"], [2, "u ← pop smallest from H"], [2, "print(u)"],
           [2, "for (u, v) ∈ E do"], [3, "remove u from the incoming edges of v"], [3, "if indegree of v is 0 then"], [4, "add v to H"]]),
        kriterier: "<p>En umodifisert topologisk sortering gir opp til 5 poeng. Sortering etter tidsstemplene, uten å ta høyde for kantene i grafen gis opp til 2 trøstepoeng.</p><p>En modifisert topologisk sortering, som løser problemet i kvadratisk tid gis opp til 8 poeng. For full uttelling må algoritmen kjøre i O((|V| + |E|) log |V|).</p>" }],
      merknad: "Sensor fjerner kanter fra grafen; vi teller ned en inngrad i stedet. Det er det samme, men koster bare O(1) per kant."
    }
  };

  /* ---------- H2022 3 · Grafegenskaper (10 poeng) ---------- */
  var H22_3 = [["Grafen er sammenhengende", "Begge", "Alle nodene henger sammen i begge grafene."],
    ["Grafen er 2-sammenhengende", "Ingen", "G1 er et tre, og G2 har separasjonsnodene C og E."],
    ["Grafen er et tre", "G1", "G1 har 6 noder, 5 kanter og er sammenhengende. G2 har 6 kanter og en sykel."],
    ["Grafen har mer enn to seprasjonsnoder", "G1", "G1 har B, C og F. G2 har bare C og E."],
    ["Grafen har to (forskjellige) stier fra B til F", "G2", "G2: B – C – F og B – C – E – F. I et tre (G1) finnes bare én sti."],
    ["Grafen har to komponenter", "Ingen", "Begge er sammenhengende, altså én komponent."],
    ["Grafen er rettet", "Ingen", "Ingen av grafene har piler."],
    ["Grafen inneholder en sykel", "G2", "C – E – F – C."],
    ["Grafen blir ett tre hvis vi fjerner én kant", "G2", "Fjerner vi en kant fra sykelen C – E – F, blir G2 et tre. (Tatt ut av vurderingen fordi formuleringen var uklar.)"],
    ["Grafen er en enkel graf", "Begge", "Ingen løkker og ingen parallelle kanter."]];
  P["H2022-3"] = {
    type: "eksamen",
    svar: H22_3.map(function (r) { return { del: r[0], tekst: "<p><b>" + r[1] + ".</b> " + r[2] + "</p>" }; }),
    hvorfor: {
      eli5: "<p>Tegn grafene for deg selv, og sjekk én påstand om gangen på begge.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. G1 er et tre, og G2 er et tre pluss én kant (som gir sykelen C – E – F). Nesten alle påstandene følger av det.</p>",
      teknisk: "<p>Et tre med n noder har n − 1 kanter, og hver node med grad ≥ 2 er en separasjonsnode. Én ekstra kant lager nøyaktig én sykel, og nodene på sykelen kan ikke lenger skille resten fra hverandre langs sykelen.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 3",
      deler: H22_3.map(function (r) { return { del: r[0], fasit: "<p>" + r[1] + "</p>" }; }).concat([{ kriterier: "<p>Det gis 1 poeng per riktig svar. Spørsmålet som er uthevet i rødt er uklart, og tas ut av vurderingen.</p>" }]),
      merknad: "I sensorveiledningen er svarene kryss i en tabell. Påstanden som er uthevet i rødt, er «Grafen blir ett tre hvis vi fjerner én kant»."
    }
  };

  /* ---------- H2022 6 · Kjøretid på grafalgoritmer (8 poeng) ---------- */
  var H22_6 = [["DFSFull", "O(|V| + |E|)", "Hver node besøkes én gang, og hver kant sjekkes fra hver ende."],
    ["Prim", "O((|V| + |E|) · log(|V|))", "Hver kant går inn og ut av en prioritetskø à O(log |V|). Grafen er sammenhengende, så kurset skriver også O(|E| · log(|V|))."],
    ["TopSort", "O(|V| + |E|)", "Hver node og hver kant behandles én gang."],
    ["BellmanFord", "O(|V| · |E|)", "|V| − 1 runder over alle kantene."]];
  P["H2022-6"] = {
    type: "eksamen",
    svar: H22_6.map(function (r) { return { del: r[0], tekst: "<p><b>" + r[1] + ".</b> " + r[2] + "</p>", poeng: ["2 poeng"] }; }),
    hvorfor: {
      eli5: "<p>Søk og topologisk sortering ser på alt én gang. Prim må i tillegg holde en kø i orden, og Bellman-Ford går over alle kantene mange ganger.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. «Laveste korrekte» betyr den minste av kolonnene som fortsatt er en riktig øvre grense.</p>",
      teknisk: "<p>Lineært er O(|V| + |E|). Prim (og Dijkstra) med binær heap gir en ekstra faktor log(|V|). Bellman-Ford er O(|V| · |E|) fordi den gjør |V| − 1 runder med O(|E|) arbeid.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 6",
      deler: H22_6.map(function (r) { return { del: r[0], fasit: "<p>" + r[1] + "</p>" }; }).concat([{ kriterier: "<p>Det gis 2 poeng per riktig svar.</p>" }]),
      merknad: "I sensorveiledningen er svarene kryss i en tabell. Her står de som tekst."
    }
  };

  /* ---------- H2022 8 · Garbage collection (8 poeng) ---------- */
  P["H2022-8"] = {
    type: "eksamen",
    svar: [{
      tekst: "<p>Et objekt skal beholdes hvis og bare hvis det kan nås fra et objekt i R. Vi kjører derfor kursets <b>DFSVisit</b> fra hvert objekt i R, med én felles visited (et bredde-først søk med alle i R som startnoder virker like godt). Etterpå inneholder visited nøyaktig de objektene som kan nås fra R. Så går vi gjennom V og kaller Free på alle som ikke er i visited.</p>",
      kode: "garbageCollect",
      etter: "<p>Objekter som peker på hverandre i ring, men som ingen rot når, blir også frigjort. Det er et poeng med å merke det som kan nås, i stedet for å telle referanser.</p>",
      kjoretid: "O(|V| + |E|): søkene deler visited, så hver node og kant behandles høyst én gang, og løkka over V er O(|V|)",
      fasitVerdi: "D, F, G, H",
      poeng: ["riktig idé: søk fra R og frigjør det som ikke ble besøkt", "tydelig hvorfor DFSVisit kalles og hva resultatet er", "O(|V| + |E|)"] }],
    hvorfor: {
      eli5: "<p>Følg alle pilene fra det programmet bruker, og sett kryss. Det som ikke fikk kryss, kan ingen nå, så det kan kastes.</p>",
      normal: "<p>Sensorveiledningen godtar at vi kaller DFSVisit, men krever at det kommer tydelig fram hvorfor vi kaller den og hva resultatet er. Svaret sier begge deler. Den trekker 2 poeng for løsninger som er tregere enn O(|V| + |E|), for eksempel et nytt visited for hver rot.</p>",
      teknisk: "<p>Felles visited er det som gir lineær tid: et objekt som nås fra flere røtter, besøkes bare første gang. Med et nytt visited per rot blir det O(|R| · (|V| + |E|)).</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 8",
      deler: [{
        fasit: "<p>Oppgaven løses enklest ved å gjøre et dybde-først søk (DFSVisit) fra hver node i R, og deretter frigjøre alle noder i V som ikke er blitt besøkt.</p>",
        kode: PC("GarbageCollect", "G, R", "En objektgraf G = (V, E) og en mengde R med objekter", "Frigjør alle objekter det ikke finnes en referanse til",
          [[1, "stack ← stack initialized with elements from R"], [1, "visited ← empty set"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "if u not in visited then"], [3, "add u to visited"], [3, "for (u, v) in E do"], [4, "add v to stack"],
           [1, "// Free all unvisited vertices"], [1, "for v in V do"], [2, "if v not in visited then"], [3, "Free(v)"]]),
        kriterier: "<p>Riktig idé gir opptil 4 poeng. For full uttelling må også prosedyren være beskrevet tilstrekkelig detaljert (helst med pseudokode), ikke være unødvendig komplisert og være uten feil. De kan godt anta at de har DFSVisit tilgjengelig, men må også komme tydelig frem hvorfor de kaller på den, og hva resultatet av kallet er.</p><p>Det trekkes to poeng for løsninger som har høyere kjøretidskompleksitet enn O(|V| + |E|).</p>" }],
      merknad: "Tomme linjer i sensors pseudokode er utelatt."
    }
  };

  /* ---------- H2022 12 · Minimal forside (10 poeng) ---------- */
  P["H2022-12"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p><b>Antall sammenhengende komponenter.</b> I en urettet graf når én link inn i en komponent hele komponenten, og ingen link kan nå to komponenter. Vi teller komponentene med DFSFull: hver gang den ytre løkka starter et nytt søk, har vi funnet en ny komponent. O(|V| + |E|).</p>", poeng: ["returner antall komponenter"] },
      { del: "(b)", tekst: "<p><b>Antall noder med inngrad 0.</b> I en DAG kan alle noder nås fra en node med inngrad 0 (gå bakover langs kantene til du ikke kommer lenger). En node med inngrad 0 kan bare nås fra forsiden, så den må ha en egen link. Vi teller inngrader som i topologisk sortering. O(|V| + |E|).</p>", poeng: ["returner antall noder med inngrad 0"] },
      { del: "(c)", tekst: "<p><b>Antall komponenter med inngrad 0 i komponentgrafen.</b> Finn de sterkt sammenhengende komponentene (Kosaraju). Slå hver komponent sammen til én node. Da blir grafen en DAG, og svaret fra (b) gjelder: én link til en vilkårlig node i hver komponent som ingen kant går inn til fra en annen komponent. O(|V| + |E|).</p>", poeng: ["sterkt sammenhengende komponenter", "tell komponentene med inngrad 0 i komponentgrafen"] }
    ],
    hvorfor: {
      eli5: "<p>Forsiden må ha en vei inn til hver «øy» som ingen andre fører til. Oppgaven er å telle de øyene.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. (c) kombinerer (b) med sterkt sammenhengende komponenter: inne i en komponent når alle hverandre, så én link per «startkomponent» holder.</p>",
      teknisk: "<p>Komponentgrafen til en rettet graf er alltid en DAG. Derfor reduseres (c) til (b). Alle tre delene er lineære.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 12",
      deler: [
        { del: "(a)", fasit: "<p>Opp til 3 poeng. Returner antall komponenter grafen består av.</p>" },
        { del: "(b)", fasit: "<p>Opp til 3 poeng. Returner antall noder med inngrad 0.</p>" },
        { del: "(c)", fasit: "<p>Opp til 4 poeng. Finn de sterkt sammenhengende komponentene av grafen; returner antall noder med inngrad 0 i komponentgrafen.</p>" }
      ]
    }
  };

  /* ---------- H2023 6 · Blindern-problemet (10 poeng) ---------- */
  P["H2023-6"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<ul><li><b>Urettet og vektet.</b> En tunnel kan gås begge veier, og hver har en kostnad. Siden alle par er kartlagt, er grafen komplett.</li><li><b>Nodene</b> er bygningene.</li><li><b>Kantene</b> er mulige tunneler mellom to bygninger, med kostnaden for å grave som vekt.</li></ul>", poeng: ["urettet, vektet (komplett) graf", "noder = bygninger, kanter = tunneler med kostnad"] },
      { del: "(b)", tekst: "<p>Vi vil ha billigst mulig kantmengde som kobler sammen alle nodene: et <b>minimalt spenntre</b>. Vi bruker <b>Prims algoritme</b> (Kruskal virker like godt).</p>" +
          "<ul><li><b>Datastrukturer:</b> en prioritetskø (min-heap) med kanter ordnet på vekt, og en ordbok parents som sier hvilke noder som er med i treet (og via hvilken kant).</li>" +
          "<li><b>Slik virker den:</b> start i en vilkårlig bygning. Legg kantene ut fra den i køen. Ta ut den billigste kanten. Går den til en bygning som ikke er med i treet, tar vi den med og legger kantene ut fra den nye bygningen i køen. Går den til en bygning som alt er med, kaster vi den. Når køen er tom, er alle med.</li>" +
          "<li><b>Kjøretid:</b> O((|V| + |E|) · log(|V|)) = O(|E| · log(|V|)). Grafen er komplett, så det er O(|V|² · log(|V|)).</li></ul>",
        kode: "prim", fasitVerdi: "13",
        poeng: ["en algoritme for minimale spenntrær", "datastrukturene", "forklaringen", "riktig kjøretid"] },
      { del: "(c)", tekst: "<p>Tunnelsystemet er et tre, så det finnes nøyaktig én sti mellom to bygninger. Vi kan finne den med <b>BFS</b> (eller DFS) fra startbygningen, og så følge forelderpekerne bakover fra målet. Vektene spiller ingen rolle, siden det bare finnes én sti. Kjøretiden er O(|V| + |E|), og i et tre er |E| = |V| − 1, så O(|V|).</p>", poeng: ["BFS eller DFS i treet", "riktig kjøretid"] }
    ],
    hvorfor: {
      eli5: "<p>Først: koble alle husene billigst mulig (minimalt spenntre). Etterpå finnes det bare én vei mellom to hus, så du trenger bare å lete den opp.</p>",
      normal: "<p>Sensorveiledningen gir opp til 3 poeng for BFS eller DFS i (c), men bare opp til 1 poeng for Dijkstra. Det er fordi tunnelsystemet er et tre, så et vanlig søk er nok.</p>",
      teknisk: "<p>(b): Prim med binær heap er O(|E| · log(|V|)), og for en komplett graf er |E| = |V| · (|V| − 1) / 2. (c): i et tre er stien unik, så BFS gir den i lineær tid. Vektene i oppgaven er kostnader for å grave, ikke gangtid.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2023 6",
      deler: [
        { del: "(a)", fasit: "<p>Problemet bør tenkes på som en komplett, vektet og urettet graf, der hver node i representerer en bygning og hver kant representerer en tunnel som kan bygninges ut. Kantene er vektet etter hvor mye det koster å grave tunnelen.</p>",
          kriterier: "<p>Opptil 2 poeng for en god forklaring av hva slags graf oppgaven handler om.</p>" },
        { del: "(b)", fasit: "<p>Vi kan løse problemet ved å finne et minimalt spenntre over G. Algoritmen vi kjenner best fra kurset er Prim sin algoritme for minimale spenntrær.</p>" +
            "<p>Den fungerer ved å bygge et tre fra en vilkårlig valgt startnode. Naboene av startnoden plasseres på en prioritetskø, der vekten på kanten utgjør prioriteten. Grafen traverseres videre ved å plukke noder fra prioritetskøen, og legge dem til i treet dersom noden ikke allerede er i treet. Når alle noder er i treet vil vi ha bygninget et minimalt spenntre for G.</p>" +
            "<p>Algoritmen er i O((|V| + |E|) · log(|V|)), som kan forenkles til O(|E| · log(|V|)) fordi grafen er sammenhengende. Siden grafen er komplett kan kjøretidskompleksiteten også uttrykkes som O(|V|<sup>2</sup> · log(|V|)). Alle disse gir like god uttelling.</p>",
          kriterier: ["Opptil 5 poeng på deloppgaven for en god forklaring av en effektiv forklaring av en algoritme for minimale spenntrær.", "Opptil 2 poeng for datastrukturene.", "Opptil 2 poeng for forklaringen.", "1 poeng for riktig kjøretidskompleksitet."] },
        { del: "(c)", fasit: "<p>Det resulterende tunnelsystemet er et tre, som betyr at det kun finnes én sti mellom hvert par av noder. Derfor kan du finne stien i O(|V| + |E|), med en hvilken som helst traversering, for eksempel BFS eller DFS.</p>" +
            "<p>Å bruke Dijkjstra her er ikke helt veldefinert, fordi vektene på kantene som er beskrevet i oppgaven har med kostnaden av å bygninge tunnelene, ikke hvor lang tid det tar å gå i dem. Det vil riktignok gi riktig svar, fordi vektene ikke spiller noen rolle når det kun finnes én sti mellom hvert par av noder.</p>",
          kriterier: ["Opptil 3 poeng for en løsning med BFS eller DFS.", "Opptil 1 poeng for en løsning med Dijkstra.", "1 poeng for riktig kjøretidskompleksitet (for en løsning med Dijkstra må man ha riktig kjøretidskompleksitet for å få uttelling for deloppgaven)."] }
      ],
      merknad: "Sensorveiledningen gir ikke en fast poengsum per deloppgave, bare øvre grenser per kriterium. Steg-demoen kjører Prim på guidens egen eksempelgraf (totalvekt 13), siden arket ikke har noen graf."
    }
  };

  /* ---------- H2023 7 · Dependency hell (12 poeng) ---------- */
  P["H2023-7"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p>Vi bruker kursets topologiske sortering med inngrader, men teller bare hvor mange noder som blir behandlet. Først legges alle noder med inngrad 0 på en stakk. Så tar vi ut én node om gangen og teller ned inngraden til naboene. En nabo som får inngrad 0, legges på stakken. Noder på en sykel får aldri inngrad 0, så hvis ikke alle nodene blir behandlet, finnes det en sykel. Andre lineære løsninger er å se etter en sterkt sammenhengende komponent med mer enn én node, eller et dybde-først søk med tre tilstander (uoppdaget, under behandling, ferdig).</p>",
        kode: "hasCycleDirected", fasitVerdi: "true",
        kjoretid: "O(|V| + |E|): hver node og hver kant behandles høyst én gang",
        poeng: ["en godt beskrevet algoritme i O(|V| + |E|), med forklaring av topologisk sortering"] },
      { del: "(b)", tekst: "<p>Grafen er asyklisk. Fra hver node med inngrad 0 gjør vi et søk der vi legger <b>alle</b> naboene på stakken, også de vi har sett før. Kommer en node ut av stakken for andre gang i samme søk, har den blitt nådd fra to ulike forgjengere, altså finnes det to ulike stier dit. Der de to stiene skilles og møtes første gang, har vi to distinkte stier: en diamant. Alle noder kan nås fra en node med inngrad 0, så det holder å starte der.</p>",
        kode: "isDiamond", fasitVerdi: "true",
        kjoretid: "O(|VS| · (|V| + |E|)), der VS er nodene med inngrad 0. I verste fall O(|V| · (|V| + |E|)), men med én startnode bare O(|V| + |E|)",
        poeng: ["søk bare fra noder med inngrad 0", "oppdage en node som nås to ganger i samme søk"] }
    ],
    hvorfor: {
      eli5: "<p>(a): Hvis noen venter på hverandre i ring, blir de aldri klare. (b): Hvis du kan gå to forskjellige veier fra ett bibliotek til et annet, har du en diamant.</p>",
      normal: "<p>(a) gir opp til 5 poeng bare for en lineær løsning; en løsning i O(|V| · (|V| + |E|)) gir opp til 3. I (b) gir sensorveiledningen opp til 7 poeng for en løsning som søker fra nodene med inngrad 0, men opp til 5 for ett søk per node i grafen.</p>",
      teknisk: "<p>(a): G er en DAG hvis og bare hvis topologisk sortering behandler alle |V| nodene. (b): i en DAG betyr «nådd to ganger fra s» to ulike stier, ikke en sykel. Fordi visited nullstilles per startnode, teller ikke det at to startnoder når samme node.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2023 7",
      deler: [
        { del: "(a)", fasit: "<p>Dette bør løses på lineær tid. Mest naturlig er å bruke topologisk sortering (som oppdager sykler). Algoritmen for topologisk sortering plasserer først alle noder med inngrad 0 på en stack. Noder plukkes av stacken så lenge den ikke er tom, og for hver node som plukkes av fjernes alle dens utgående kanter (som fører til at dens naboer får lavere inngrad). Hvis en node får inngrad 0 plasseres den på stacken. Grafen er asyklisk hvis og bare hvis alle nodene blir prosessert.</p>",
          kode: PC("isCyclic", "G", null, null, [[1, "stack ← empty stack"], [1, "processed ← 0"], [1, "for v ∈ V do"], [2, "if indegree of v is 0 then"], [3, "stack.push(v)"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "processed ← processed + 1"],
            [2, "for (u, v) ∈ E do"], [3, "remove u from the incoming edges of v"], [3, "if indegree of v is 0 then"], [4, "add v to stack"], [1, "return processed < |V|"]]),
          etter: "<p>En annen mulighet er å finne de sterkt sammenhengende komponentene av grafen, og sjekke om det finnes komponenter av størrelse større enn én.</p><p>Det er også fullt mulig å skrive et modifisert dybde-først søk som oppdager sykler. I en slik løsning vil man typisk skille mellom en node er uoppdaget, under prosessering eller ferdig prosessert. Dersom man under et søk finner en kant til en node som er under prosessering kan man konkludere med at grafen inneholder en sykel. En annen lignende (og nærliggende) løsning er å sjekke om en node er på stacken (fordi da er den under prosessering); med en vanlig stack vil dette gi O(|V| · (|V| + |E|)).</p>",
          kriterier: ["Opptil 5 poeng for en godt beskrevet algoritme som løser problemet i O(|V| + |E|).", "Opptil 3 poeng dersom løsningen er i O(|V| · (|V| + |E|))."] },
        { del: "(b)", fasit: "<p>Det er tilstrekkelig å gjøre en traversering for hver node med inngrad null. Hvis vi sier at VS er nodene i V som har inngrad null vil algoritmen være i O(|VS| · (|V| + |E|)). Hvis vi antar at det kun er én node med inngrad null, så er algoritmen i O(|V| + |E|). Hvis vi antar at alle nodene har inngrad null, så algoritmen i O(|V|) (fordi alle søk vil starte og stoppe i samme node). Verste tilfelle må ligge et sted mellom disse ytterkantene, og være begrenset til O(|V| · (|V| + |E|)). Det er allikevel en betydelig forbedring fra å søke fra alle nodene.</p>",
          kode: PC("isDiamond", "G", null, null, [[1, "VS ← the empty set"], [1, "for v ∈ V do"], [2, "if indegree of v is 0 then"], [3, "add v to VS"], [1, "for s ∈ VS do"], [2, "stack ← stack containing s"], [2, "visited ← empty set"],
            [2, "while stack is not empty do"], [3, "u ← stack.pop()"], [3, "if u ∈ visited then"], [4, "return true"], [3, "add u to visited"], [3, "for (u, v) ∈ E do"], [4, "add v to stack"], [1, "return false"]]),
          etter: "<p>En lignende løsning er å ta utgangspunkt i alle noder som har inngrad større eller lik to, og søke i den reverserte grafen.</p><p>Uten disse forbedringene vil en løsning typisk gjøre én traversering for hver node, som er i O(|V| · (|V| + |E|)).</p>",
          kriterier: ["Opptil 7 poeng for en god løsning som er omtrent like effektiv som forslaget ovenfor.", "Opptil 5 poeng for en god løsning som gjør en traversering per node i grafen.", "Opptil 4 poeng for en god løsning som ikke er i O(|V| · (|V| + |E|)).", "Generelt bør det gis noe uttelling for de som viser god forståelse for problemet, og skisserer en løsning som kunne fungert."] }
      ],
      merknad: "Tomme linjer i sensors pseudokode er utelatt. Kursets HasCycleDirected teller ned en inngrad i stedet for å fjerne kanter, men gjør det samme."
    }
  };

  // Byggeklosser for H2024- og H2025-forklaringene: hovedidé først, så steg, så kjøretid og feller
  function hoved(t) { return '<div class="callout"><span class="lbl">Hovedidé</span> ' + t + "</div>"; }
  function kt(t) { return '<p class="et-pf-kt"><b>Kjøretid:</b> ' + t + "</p>"; }
  function felle(items) { return '<div class="callout felle"><span class="lbl">Typiske feller</span><ul>' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"; }
  function steg(items) { return "<ol>" + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>"; }
  // Små grafer side om side, hver med en tekst over (viz-graph.js). panels: [{ lbl, g, st, scale }]
  function grafRad(h, panels, aria) {
    var row = document.createElement("div");
    row.className = "tr-rekke";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", aria);
    panels.forEach(function (p) {
      var cell = document.createElement("div"), lbl = document.createElement("div"), gh = document.createElement("div");
      cell.className = "tr-rekke-celle"; lbl.className = "tr-rekke-lbl small"; lbl.textContent = p.lbl;
      cell.appendChild(lbl); cell.appendChild(gh); row.appendChild(cell);
      var st = { g: p.g }; for (var k in (p.st || {})) st[k] = p.st[k];
      IN.vizGraph(gh, st, { scale: p.scale || 0.95, ariaLabel: p.lbl + ": " + p.aria });
    });
    h.appendChild(row);
  }
  // Figur med grafer. pre(h) tegner noe først (f.eks. en hjelpeprosedyre). Uten viz-graph.js skjules grafene.
  function grafFig(cap, aria, panels, pre) {
    return { cap: cap, draw: function (h) {
      if (pre) { var ph = document.createElement("div"); h.appendChild(ph); pre(ph); }
      if (!IN.vizGraph) { if (!pre && h.parentNode) h.parentNode.hidden = true; return; }
      grafRad(h, panels, aria);
    } };
  }
  /* ---------- H2024 4 · Jazz eller klassisk? (10 poeng) ---------- */
  // Eksempelgrafer til figurene (egne, arket har ingen graf). JZ er det samme vennenettverket som steg-demoen bruker.
  var JZ = { directed: false, nodes: [N("S", 30, 100), N("A", 130, 40), { id: "B", x: 130, y: 160, lp: "b" }, N("C", 230, 40), { id: "D", x: 230, y: 160, lp: "b" }, N("E", 330, 40), { id: "F", x: 330, y: 160, lp: "b" }],
    edges: [["S", "A"], ["S", "B"], ["A", "B"], ["B", "D"], ["A", "C"], ["C", "E"], ["D", "F"]] };
  // Lite nettverk der et dybde-først søk med nedtelling av k og felles besøkt-mengde bommer på c (k = 2)
  var JZ_FELLE = { directed: false, nodes: [N("s", 0, 50), N("a", 95, 0), { id: "b", x: 95, y: 100, lp: "b" }, { id: "c", x: 190, y: 100, lp: "b" }], edges: [["s", "a"], ["a", "b"], ["s", "b"], ["b", "c"]] };
  P["H2024-4"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Personene er nodene, og vennskapene er kantene. Musikksmaken hører ikke til selve grafen. Den slår vi opp i ordboka M.") +
          "<p>En <b>urettet graf</b> G = (V, E): <b>nodene</b> er personene i nettverket (du selv er s), og det går en <b>kant</b> {u, v} mellom to personer som er venner. Vennskap går begge veier, så urettet er det naturlige valget. Sensorveiledningen godtar også en rettet graf.</p>",
        etter: felle([
          "Å gjøre sjangrene til noder eller kanter. Grafen viser hvem som kjenner hvem. Hva hver person liker, står i M[v].",
          "Å bare skrive «en graf». Spørsmålet ber deg si hva nodene og kantene representerer, så si begge deler."
        ]),
        poeng: ["noder = personer, kanter = vennskap"],
        hvorfor: {
          eli5: "<p>Tegn en prikk for hver person og en strek mellom to som er venner. Det er hele grafen.</p>",
          normal: "<p>Sensor gir inntil 1 poeng og skriver selv at de er «svært snille i poenggivningen på denne». Svaret sier tydelig hva nodene og kantene er, og hvorfor grafen er urettet.</p>",
          teknisk: "<p>Vennskap er symmetrisk, så hvert vennskap er en urettet kant {u, v}. Ordboka M gir en mengde sjangre for hver node. Det er data om nodene, ikke en del av kantene.</p>"
        } },
      { del: "(b)",
        tekst: hoved("«Innen k ledd» betyr at den korteste veien fra s har høyst k kanter. Det er nøyaktig det et <b>bredde-først søk</b> regner ut. Søk lag for lag fra s, ikke gå videre fra noder på avstand k, og tell sjangrene underveis.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Lag en ordbok dist og sett dist[s] = 0. dist er avstanden i antall ledd, og den fungerer også som besøkt-mengde. Legg s i en kø.",
            "Ta ut den første noden u i køen. Er u en av vennene (u ≠ s), teller vi den: liker u jazz, øker jazz med 1, og liker u klassisk, øker klassisk med 1.",
            "Er dist[u] &lt; k, ser vi på naboene til u. En nabo v som ikke har fått avstand ennå, får dist[v] = dist[u] + 1 og legges bakerst i køen. Er dist[u] = k, går vi ikke videre fra u, fordi vennene til u er k + 1 ledd unna.",
            "Når køen er tom, returnerer vi \"jazz\" hvis jazz &gt; klassisk, og ellers \"klassisk\". Oppgaven lover at det ikke blir likt."
          ]) +
          "<p><b>Eksempel</b> (første del av figuren under koden): med k = 2 når søket A og B på 1 ledd og C og D på 2 ledd. A og C liker jazz, B liker klassisk, og D liker ingen av dem. Det blir 2 mot 1, så svaret er \"jazz\". E og F er 3 ledd unna og telles ikke, selv om begge liker klassisk.</p>" +
          "<p>Sensorveiledningens kode teller også deg selv, fordi s ligger i besøkt-mengden. Begge tolkningene er rimelige, så skriv hvilken du velger.</p>",
        kode: "jazzOrClassical",
        fig: grafFig("Først: eksempelnettverket med k = 2. Ved hver node står antall ledd fra s og hva personen liker. E og F (grå) er 3 ledd unna og telles ikke. " +
            "Så: et lite nettverk, også med k = 2. Bredde-først søk finner c på 2 ledd. Et dybde-først søk som teller ned k og går s, a, b først, kommer til b med k = 0 og stopper der. Senere er b allerede besøkt, så c (rød) blir aldri talt med",
          "Bredde-først søk til dybde k, og en felle med dybde-først søk", [
            { lbl: "k = 2: 2 jazz mot 1 klassisk", aria: "A og B er 1 ledd unna, C og D er 2 ledd unna, E og F er 3 ledd unna og er grå", g: JZ, scale: 0.8,
              st: { nodes: { S: "src", A: "seen", B: "seen", C: "seen", D: "seen", E: "dim", F: "dim" }, edges: { "S>A": "tree", "S>B": "tree", "A>C": "tree", "B>D": "tree", "C>E": "dim", "D>F": "dim" },
                lab: { S: "s", A: "1 · jazz", B: "1 · klassisk", C: "2 · jazz", D: "2 · pop", E: "3", F: "3" } } },
            { lbl: "Bredde-først: c er 2 ledd unna", aria: "a og b er 1 ledd unna, c er 2 ledd unna via b", g: JZ_FELLE,
              st: { nodes: { s: "src", a: "seen", b: "seen", c: "seen" }, edges: { "s>a": "tree", "s>b": "tree", "b>c": "tree" }, lab: { s: "0", a: "1", b: "1", c: "2" } } },
            { lbl: "Dybde-først via a: c blir borte", aria: "søket går s, a, b og når b med k lik 0, c er rød og blir ikke nådd", g: JZ_FELLE,
              st: { nodes: { s: "src", a: "seen", b: "seen", c: "warn" }, edges: { "s>a": "tree", "a>b": "tree", "s>b": "dim", "b>c": "dim" }, lab: { s: "k = 2", a: "k = 1", b: "k = 0" } } }
          ]),
        fasitVerdi: "jazz",
        etter: kt("O(|V| + |E|) i verste fall, som et vanlig bredde-først søk. Hver node legges i køen høyst én gang, og hver kant sjekkes høyst én gang fra hver ende. Er k liten, ser søket bare på delen av grafen innen k ledd, og den er ofte mye mindre") + felle([
            "Å glemme k. Da teller du hele nettverket. Sensorveiledningen sier: «Det trekkes 3 poeng dersom k ikke tas høyde for i det hele tatt.»",
            "Å bomme med én på grensen. Noder på avstand k skal telles, men vi går ikke videre fra dem, så testen før naboene er dist[u] &lt; k. Sensor trekker 1–2 poeng hvis k ikke håndteres riktig.",
            "Å gå gjennom hele grafen og telle etterpå. Sensorveiledningen sier: «Det bør ikke gjøres en full traversering.»",
            "Å bruke dybde-først søk med én felles besøkt-mengde og en nedtelling av k. Sensorveiledningens eget forslag er bygd slik. Et slikt søk kan nå en venn via en lang vei først, merke den som besøkt og stoppe der, og senere hoppe over den samme vennen når den nås via en kortere vei (den siste delen av figuren). Bredde-først søk når hver node via en korteste vei første gang, så der oppstår ikke problemet."
          ]),
        poeng: ["traversering fra s som stopper ved dybde k", "tell jazz og klassisk", "ikke en full traversering"],
        hvorfor: {
          eli5: "<p>Spør først vennene dine, så vennene deres, og stopp når du har gått k ledd. Tell hvem som liker hva.</p>",
          normal: "<p>Sensor gir inntil 7 poeng for en traversering fra s som stopper ved dybde k og teller jazz og klassisk. Svaret stopper på riktig sted (dist[u] &lt; k), teller underveis og går ikke gjennom hele grafen.</p>",
          teknisk: "<p>Bredde-først søk tar ut nodene i stigende avstand fra s, og første gang en node oppdages, har den fått sin korteste avstand. Derfor er det trygt å merke den med en gang, og testen dist[u] &lt; k gjør at nøyaktig nodene med avstand opptil k blir telt.</p>"
        } },
      { del: "(c)",
        tekst: hoved("Først dine egne venner, så venners venner, og så videre: det er å gå gjennom grafen lag for lag. Det er nøyaktig rekkefølgen <b>bredde-først søk</b> (BFS) besøker nodene i.") +
          "<p>Bredde-først søk bruker en kø: først inn, først ut. Alle nodene på avstand 1 kommer inn i køen før noen node på avstand 2, og så videre. Sender vi invitasjonene i den rekkefølgen nodene tas ut av køen, går de ut lag for lag.</p>" +
          "<p><b>Eksempel</b> (figuren): A og B får invitasjon først, så C og D, og til slutt E og F.</p>",
        fig: grafFig("Lagene i eksempelnettverket. Hver farge er ett lag, og tallet er antall ledd fra s",
          "Bredde-først søk lag for lag", [
            { lbl: "Lag 1, lag 2, lag 3", aria: "A og B er lag 1, C og D er lag 2, E og F er lag 3", g: JZ, scale: 0.8,
              st: { comp: { A: 1, B: 1, C: 2, D: 2, E: 3, F: 3 }, nodes: { S: "src" }, lab: { S: "s", A: "1", B: "1", C: "2", D: "2", E: "3", F: "3" } } }
          ]),
        etter: kt("O(|V| + |E|), som i (b)") + felle([
          "Å svare dybde-først søk. Det følger én vei så langt den går før det snur, så venners venner kan få invitasjon før noen av dine egne venner.",
          "Å svare Dijkstra. Grafen har ingen vekter, og bredde-først søk er algoritmen sensorveiledningen ser etter."
        ]),
        poeng: ["BFS"],
        hvorfor: {
          eli5: "<p>Du ringer alle vennene dine først. Når du er ferdig med dem, ringer du vennene deres. Det er bredde-først søk.</p>",
          normal: "<p>Sensor gir inntil 2 poeng: «Her ønsker vi å gå lagvis gjennom grafen, som oppnås enkelt ved hjelp av et bredde-først søk.» Svaret navngir algoritmen og forklarer hvorfor den gir lag for lag.</p>",
          teknisk: "<p>Køen i bredde-først søk inneholder til enhver tid noder fra høyst to lag, d og d + 1, og alle fra lag d står foran. Derfor kommer nodene ut i stigende avstand fra s.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 4",
      deler: [
        { del: "(a)", fasit: "<p>Maksimalt 1 poeng.</p><p>Dette er en urettet graf G = (V, E), der nodene er personer i nettkverket og kantene er vennskap. Det er også mulig å tenke at vennskap er asymmetrisk, som gjør grafen rettet; det gjør ingen forskjell for algoritmen under, og gir like mye uttelling.</p><p>Oppgaveteksten er litt uklar (selv om den blir klarere sett i sammenheng med resten av oppgaveteksten). Derfor er vi svært snille i poenggivningen på denne.</p>" },
        { del: "(b)", fasit: "<p>Maksimalt 7 poeng.</p><p>Dette kan løses med en traversering fra s som stopper ved dybde k, der vi teller opp antall jazz og klassisk. Det bør ikke gjøres en full traversering.</p>",
          kode: PC("JazzOrClassicalVisit", "G, u, k, visited", null, null, [[1, "add u to visited"], [1, "if k = 0 then"], [2, "return"], [1, "for (u, v) ∈ E do"], [2, "if v ∉ visited then"], [3, "JazzOrClassicalVisit(G, v, k − 1, visited)"]]) },
        { del: "(b)", kode: PC("JazzOrClassical", "G, M, s, k", null, null, [[1, "visited ← empty set"], [1, "JazzOrClassicalVisit(G, s, k, visited)"], [1, "jazz ← 0"], [1, "classiscal ← 0"], [1, "for v ∈ visited do"], [2, "if \"jazz\" ∈ M[v] then"], [3, "jazz ← jazz + 1"],
            [2, "if \"klassisk\" ∈ M[v] then"], [3, "classical ← classical + 1"], [1, "if jazz > classical then"], [2, "return \"jazz\""], [1, "return \"klassisk\""]]),
          kriterier: "<p>Det trekkes 3 poeng dersom k ikke tas høyde for i det hele tatt. Det trekkes 1–2 poeng dersom k ikke håndteres riktig avhengig av hvor godt forsøket er.</p>" },
        { del: "(c)", fasit: "<p>Maksimalt 2 poeng.</p><p>Her ønsker vi å gå lagvis gjennom grafen, som oppnås enkelt ved hjelp av et bredde-først søk.</p>" }
      ],
      merknad: "«classiscal» står slik i sensors kode. Sensors kode teller også s selv; vår teller bare vennene."
    }
  };

  /* ---------- H2024 8 · Rundtur med DNT (12 poeng) ---------- */
  // Eksempelgrafer til figurene (egne, arket har ingen graf). DNT er det samme turområdet som steg-demoen for (a) bruker.
  var DNT = { directed: true, nodes: [N("G", 20, 90), N("A", 100, 30), N("B", 200, 30), N("C", 150, 130), N("D", 250, 130), N("E", 350, 130), N("F", 300, 220), N("H", 400, 220)],
    edges: [["G", "A"], ["A", "B"], ["B", "C"], ["C", "A"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "D"], ["F", "H"]] };
  // To utfartssteder s1 og s2 (inngrad 0) og målet t. I Gr er alle kantene snudd, med samme vekt.
  var UT_N = [N("s1", 0, 0), N("t", 220, 0), { id: "x", x: 110, y: 90, lp: "b" }, N("s2", 0, 150)];
  var UT_G = { directed: true, nodes: UT_N, edges: [["s1", "x", 4], ["s2", "x", 1], ["x", "t", 3], ["s1", "t", 9]] };
  var UT_GR = { directed: true, nodes: UT_N, edges: [["x", "s1", 4], ["x", "s2", 1], ["t", "x", 3], ["t", "s1", 9]] };
  P["H2024-8"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("En rundtur er en sykel. I en rettet graf ligger alle nodene på en sykel i samme <b>sterkt sammenhengende komponent</b>. Finn komponentene, og ta med dem som har mer enn én node.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Finn de sterkt sammenhengende komponentene med Kosaraju: ett dybde-først søk som gir nodene en rekkefølge etter når de blir ferdige, og så nye søk i grafen med alle kanter snudd, i omvendt ferdig-rekkefølge. Hvert nytt søk i andre runde gir én komponent.",
            "Gå gjennom komponentene. En komponent med bare én node er ingen rundtur, fordi ingen node har en kant til seg selv. Den hopper vi over.",
            "Hver komponent C med |C| &gt; 1 er nøyaktig én rundtur, og vi legger den i svaret."
          ]) +
          "<p><b>Hvorfor én komponent er én rundtur:</b> to noder i samme komponent når hverandre begge veier, så veien fram og veien tilbake blir til sammen en tur i ring. Hadde komponenten hatt to ulike sykler, ville minst én node ligge på begge. Det utelukker oppgaven, fordi hver node inngår i høyst én sykel.</p>" +
          "<p><b>Eksempel</b> (figuren): komponentene er {A, B, C}, {D, E, F}, {G} og {H}. Bare de to første har mer enn én node, så rundturene er {A, B, C} og {D, E, F}.</p>",
        kode: PC("RoundTrips", "G", "En graf G = (V, E)", "En mengde av mengder av noder (rundturene)",
          [[1, "roundtrips ← empty set"], [1, "for C ∈ StronglyConnectedComponents(G) do"], [2, "if |C| > 1 then"], [3, "add C to roundtrips"], [1, "return roundtrips"]]),
        fig: grafFig("Eksempelgrafen (vår egen, arket har ingen graf). Fargene viser de to sterkt sammenhengende komponentene med mer enn én node, rundturene {A, B, C} og {D, E, F}. G og H (grå) er komponenter med bare én node og er ingen rundtur",
          "Sterkt sammenhengende komponenter i en rettet graf", [
            { lbl: "To rundturer", aria: "A, B og C er én farge, D, E og F en annen, G og H er grå", g: DNT, scale: 0.8,
              st: { comp: { A: 0, B: 0, C: 0, D: 1, E: 1, F: 1 }, nodes: { G: "dim", H: "dim" }, edges: { "G>A": "dim", "C>D": "dim", "F>H": "dim" } } }
          ]),
        fasitVerdi: "{A, B, C}, {D, E, F}",
        etter: kt("O(|V| + |E|). Kosaraju er to runder med dybde-først søk, hver O(|V| + |E|), og å snu kantene er også O(|V| + |E|). Løkka over komponentene ser på hver node én gang") + felle([
            "Å ta med komponenter med bare én node. Sensorveiledningen sier: «Det trekkes 1 poeng for å ikke utelukke komponenter som kun inneholder én node.»",
            "Å lete etter sykler med et nytt dybde-først søk fra hver node. Det kan bli O(|V| · (|V| + |E|)), og oppgaven sier at du kan kalle på algoritmer fra pensum. Sterkt sammenhengende komponenter gjør hele jobben i lineær tid.",
            "Å glemme kjøretiden. Oppgaven ber om den, så skriv O(|V| + |E|) med en kort begrunnelse."
          ]),
        poeng: ["sterkt sammenhengende komponenter", "utelate komponenter med én node", "riktig kjøretid"],
        hvorfor: {
          eli5: "<p>En rundtur er en gruppe steder der du kan gå fra hvert av dem til alle de andre og komme tilbake. Det er akkurat en sterkt sammenhengende komponent.</p>",
          normal: "<p>Sensor gir inntil 5 poeng og skriver at det er «tilstrekkelig å svare at vi finner de sterkt sammenhengende komponentene av G og returnerer alle komponenter som har størrelse større enn én». Svaret gjør begge deler og oppgir O(|V| + |E|).</p>",
          teknisk: "<p>Anta at en komponent har mer enn én node, og se på en sykel i den. Inneholder komponenten noe mer, finnes det en vei ut fra sykelen og tilbake til den. Den veien og en del av sykelen danner en ny sykel, og noden der veien starter, ligger på begge. Når ingen node ligger på to sykler, er komponenten derfor nøyaktig én sykel.</p>"
        } },
      { del: "(b)",
        tekst: hoved("Mange startsteder og ett mål: snu alle kantene og kjør Dijkstra <b>én gang fra t</b>. Avstanden fra t til s i den snudde grafen er avstanden fra s til t i G.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Lag den reverserte grafen Gr: hver kant (u, v) med vekt w(u, v) blir kanten (v, u) med samme vekt.",
            "Kjør Dijkstra fra t i Gr. Vektene er positive heltall, så Dijkstra virker. Nå er dist[s] lengden av en korteste vei fra s til t i G, for hver node s.",
            "Gå gjennom U og returner den s ∈ U som har minst dist[s]."
          ]) +
          "<p><b>Hvorfor det virker:</b> en vei s → x → t i G er veien t → x → s i Gr, med de samme kantene snudd og den samme summen av vekter. En korteste vei fra t i Gr er derfor en korteste vei til t i G.</p>" +
          "<p><b>Eksempel</b> (figuren): U = {s1, s2}. Dijkstra fra t i Gr gir dist[x] = 3, dist[s2] = 1 + 3 = 4 og dist[s1] = 4 + 3 = 7. Veien om x er kortere for s1 enn kanten rett til t, som har vekt 9. Svaret er s2.</p>" +
          "<p>Sensorveiledningen nevner et like godt alternativ: legg til en ny node a med en kant av vekt 0 til hver s ∈ U, og kjør Dijkstra fra a i G. Noden rett etter a på en korteste vei til t er svaret.</p>",
        kode: PC("BestStart", "G, U, t", "En rettet graf G = (V, E) med vektfunksjon w, en mengde utfartssteder U og en node t", "Utfartsstedet s ∈ U med lavest avstand til t",
          [[1, "Gr ← ReverseGraph(G)   // w(v, u) i Gr = w(u, v) i G"], [1, "dist ← Dijkstra(Gr, t)"], [1, "best ← null"], [1, "for s ∈ U do"], [2, "if best = null or dist[s] < dist[best] then"], [3, "best ← s"], [1, "return best"]]),
        fig: grafFig("Først grafen G med utfartsstedene s1 og s2 og målet t. Så den reverserte grafen Gr, der Dijkstra går fra t. Tallet ved noden er avstanden, og de blå kantene er de korteste veiene. s2 (grønn) er nærmest",
          "Dijkstra fra t i den reverserte grafen", [
            { lbl: "G: U = {s1, s2}", aria: "kantene s1 til x med vekt 4, s2 til x med vekt 1, x til t med vekt 3 og s1 til t med vekt 9", g: UT_G,
              st: { nodes: { s1: "queued", s2: "queued", t: "src" }, lab: { s1: "∈ U", s2: "∈ U", t: "mål" } } },
            { lbl: "Gr: Dijkstra fra t", aria: "alle kantene er snudd, avstandene fra t er x 3, s2 4 og s1 7, og s2 er nærmest", g: UT_GR,
              st: { nodes: { t: "src", x: "seen", s1: "seen", s2: "done" }, edges: { "t>x": "tree", "x>s2": "tree", "x>s1": "tree", "t>s1": "dim" }, lab: { t: "0", x: "3", s2: "4", s1: "7" } } }
          ]),
        etter: kt("O((|V| + |E|) · log(|V|)). Det er Dijkstra med prioritetskø. Å snu grafen er O(|V| + |E|), og løkka over U er O(|U|), så Dijkstra bestemmer kjøretiden") + felle([
            "Å kjøre Dijkstra fra hver s ∈ U. Det gir riktig svar, men tar O(|U| · (|V| + |E|) · log(|V|)), og sensorveiledningen sier at en slik løsning «kan få opp til 4 poeng».",
            "Å kjøre Dijkstra fra t uten å snu kantene. Da får du avstanden <i>fra</i> t, men turen går <i>til</i> t, og grafen er rettet.",
            "Å snu kantene, men glemme vektene. Kanten (v, u) i Gr skal ha vekten w(u, v) fra G.",
            "Å bruke bredde-først søk. Det teller antall kanter, ikke tiden langs turveiene."
          ]),
        poeng: ["snu grafen og kjør Dijkstra én gang fra t", "velg s ∈ U med minst avstand", "riktig kjøretid"],
        hvorfor: {
          eli5: "<p>I stedet for å gå fra hvert startsted til målet, går du baklengs fra målet én gang og ser hvilket startsted som er nærmest.</p>",
          normal: "<p>Sensor gir inntil 7 poeng for å finne korteste avstander fra t i den reverserte grafen, og inntil 4 for Dijkstra fra hver s ∈ U. Svaret snur grafen, kjører Dijkstra én gang, velger s ∈ U med minst avstand og oppgir kjøretiden.</p>",
          teknisk: "<p>Å snu kantene gir en en-til-en-sammenheng mellom veier s → … → t i G og veier t → … → s i Gr, med samme vekt. Dijkstra er korrekt fordi alle vektene er positive. Én kjøring gir avstanden fra alle nodene til t på en gang, i stedet for |U| kjøringer.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 8",
      deler: [
        { del: "(a)", fasit: "<p>Maksimalt 5 poeng.</p><p>Her er det tilstrekkelig å svare at vi finner de sterkt sammenhengende komponentene av G og returnerer alle komponenter som har størrelse større enn én. Dette er i O(|V| + |E|).</p>",
          kode: PC("RoundTrip", "G", "En graf G = (V, E)", "En mengde av mengder av noder",
            [[1, "roundtrips ← empty set"], [1, "components ← StronglyConnectedComponents(G)"], [1, "for component ∈ components do"], [2, "if 1 < |component| then"], [3, "add component to roundtrips"], [1, "return roundtrips"]]),
          kriterier: "<p>Det trekkes 1 poeng for å ikke utelukke komponenter som kun inneholder én node.</p>" },
        { del: "(b)", fasit: "<p>Maksimalt 7 poeng.</p><p>En mulig løsning er å bruke Dijkstra sin algoritme for korteste stier fra hver node s ∈ U, og velge noden som har kortest avstand til t. Dette er i O(|U| · (|V| + |E|) · log(|V|)). En beskrivelse av en slik løsning kan få opp til 4 poeng.</p>" +
            "<p>En bedre løsning er å heller finne korteste avstander (med Dijkstra) fra t i den reverserte grafen Gr, altså grafen der alle kanter er snudd. I en slik løsning kan man først beregne avstander fra t til alle noder, og deretter gå gjennom alle noder i U og finne ut hvilken som er nærmest t. Dette er i O((|V| + |E|) · log(|V|)), altså samme kjøretidskompleksitet som Dijkstra. En slik løsning kan få opp til 7 poeng.</p>",
          kode: PC("BestStartLocation", "G, U, t", "En graf G = (V, E) med vektfunksjon w, en mengde med noder U og en node t", "En node s ∈ U som minimerer avstanden til t",
            [[1, "Gr ← ReverseGraph(G) // Anta at vektfunksjonen også reverseres"], [1, "dist ← Dijkstra(Gr, t)"], [1, "s ← arbitrary node in U"], [1, "for u ∈ U do"], [2, "if dist[u] < dist[s] then"], [3, "s←u"], [1, "return s"]]),
          etter: "<p>En alternativ løsning er å legge til en ny node a i grafen, og legge til en kant (a, s) med w(a, s) = 0 for alle noder s ∈ U. Hvis vi gjør Dijkstra med a som startnode, så kan man finne det beste utfartsstedet ved å finne den andre noden i den korteste stien fra a til t, som er garantert å være et utfartssted. Den vil være like effektiv som løsningen over og kan også få opp til 7 poeng.</p>" }
      ],
      merknad: "Steg-demoen for (a) bruker guidens egen eksempelgraf, siden arket ikke har noen graf."
    }
  };

  /* ---------- H2025 3 · Sykler i grafer (11 poeng) ---------- */
  var CYC_U = PC("isCyclicUndirected", "G", "En urettet graf G = (V, E)", "Returnerer true hvis grafen inneholder en sykel, og false ellers",
    [[1, "visited ← empty set"], [1, "for u ∈ V do"], [2, "if u ∉ visited then"], [3, "if HasCycleFrom(G, null, u, visited) then return true"], [1, "return false"]]);
  var CYC_F = PC("HasCycleFrom", "G, p, u, visited", null, null,
    [[1, "add u to visited"], [1, "for (u, v) ∈ E do"], [2, "if v = p then continue"], [2, "if v ∈ visited then return true"], [2, "if HasCycleFrom(G, u, v, visited) then return true"], [1, "return false"]]);
  var CYC_D = PC("isCyclicDirected", "G", "En rettet graf G = (V, E)", "Returnerer true hvis grafen inneholder en sykel, og false ellers",
    [[1, "stack ← empty stack"], [1, "processed ← 0"], [1, "for v ∈ V do"], [2, "inDeg[v] ← indegree(v)"], [2, "if inDeg[v] = 0 then stack.push(v)"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "processed ← processed + 1"],
     [2, "for (u, v) ∈ E do"], [3, "inDeg[v] ← inDeg[v] − 1"], [3, "if inDeg[v] = 0 then stack.push(v)"], [1, "return processed < |V|"]]);
  // Eksempelgrafer til figurene (egne, ikke fra arket)
  var G3A = { directed: false, nodes: [N("a", 0, 0), N("b", 100, 0), { id: "c", x: 50, y: 80, lp: "b" }, N("d", 150, 80)], edges: [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"]] };
  var G3T = { directed: false, nodes: [N("x", 0, 0), N("y", 90, 0), N("z", 180, 0)], edges: [["x", "y"], ["y", "z"]] };
  var G3C = { directed: true, nodes: [N("a", 0, 40), N("b", 90, 0), N("c", 180, 40), N("d", 90, 80)], edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "b"]] };
  var G3R = { directed: true, nodes: [N("a", 0, 40), N("b", 90, 0), N("c", 90, 80), N("d", 180, 40)], edges: [["a", "b"], ["a", "c"], ["b", "d"], ["c", "d"]] };
  P["H2025-3"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Gjør et dybde-først søk. Treffer du en nabo som allerede er besøkt, og som ikke er noden du kom fra, har du funnet en annen vei tilbake: en sykel.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Gå gjennom alle nodene, og start et søk fra hver node som ikke er besøkt. Grafen kan ha flere komponenter, og sykelen kan ligge i hvilken som helst av dem.",
            "I søket fra u: merk u som besøkt, og se på hver nabo v.",
            "Er v forelderen p, altså noden vi kom fra, hopper vi over den. I en urettet graf står kanten {p, u} også i nabolista til u, og å gå samme kant tilbake er ingen sykel.",
            "Er v besøkt fra før, lukker kanten {u, v} en sykel, og vi svarer true. Ellers søker vi videre fra v, med u som forelder.",
            "Finner ingen av søkene en slik kant, svarer vi false."
          ]) +
          "<p><b>Eksempel</b> (figuren under koden): søket går a, b, c. Fra c ser vi a, som er besøkt og ikke er forelderen b. Kanten {c, a} lukker sykelen a, b, c, a.</p>" +
          "<p>Et alternativ uten søk etter kanter er å telle komponentene c: grafen har en sykel hvis og bare hvis |E| &gt; |V| − c.</p>",
        kode: CYC_U,
        fig: grafFig("Blå kanter er kantene søket har fulgt. Til venstre lukker den røde stiplede kanten {c, a} en sykel. Til høyre er kanten fra y tilbake til x bare veien søket kom, så den teller ikke",
          "To eksempler på dybde-først søk i en urettet graf", [
            { lbl: "Sykel: c ser a", aria: "a, b og c er besøkt, søket står i c og ser kanten tilbake til a", g: G3A, st: { nodes: { a: "seen", b: "seen", c: "cur" }, edges: { "a>b": "tree", "b>c": "tree", "c>a": "back" }, lab: { c: "p = b" } } },
            { lbl: "Ingen sykel: x er forelderen", aria: "søket står i y og ser kanten tilbake til forelderen x", g: G3T, st: { nodes: { x: "seen", y: "cur" }, edges: { "x>y": "hot" }, lab: { y: "p = x" } } }
          ], function (ph) { if (IN.pseudo) IN.pseudo.render(ph, CYC_F, { tooltips: false }); }),
        fasitVerdi: "true",
        etter: kt("O(|V| + |E|). Hver node blir besøkt én gang, og hver kant blir sett høyst to ganger, én gang fra hver ende. Det er det samme som et vanlig dybde-først søk") + felle([
          "Å glemme unntaket for forelderen. Da svarer algoritmen true for alle grafer med minst én kant, og sensor trekker 2 poeng.",
          "Å bare søke fra én node. Grafen trenger ikke være sammenhengende, så sykelen kan ligge i en annen komponent.",
          "Å starte hvert søk med en ny, tom visited. Da kan hvert søk gå gjennom hele grafen, og det blir O(|V| · (|V| + |E|)), som gir høyst 3 poeng."
        ]),
        poeng: ["DFS som oppdager en besøkt nabo", "unntaket for forelderen", "O(|V| + |E|), godt formidlet med pseudokode"],
        hvorfor: {
          eli5: "<p>Kommer du til et sted du har vært før, uten å bare snu og gå samme vei tilbake, har du gått i ring.</p>",
          normal: "<p>Svaret har det sensor ser etter: et dybde-først søk i O(|V| + |E|), unntaket for forelderen (ellers trekkes 2 poeng), og et nytt søk fra hver ubesøkt node, så alle komponentene blir sjekket.</p>",
          teknisk: "<p>I et dybde-først søk i en urettet graf følger vi enten en kant til en ny node, eller vi ser en kant til en node som allerede er besøkt. Er den noden ikke forelderen, finnes det to ulike veier mellom u og v, og til sammen blir de en sykel. Uten sykler er grafen en skog, og da er |E| = |V| − c.</p>"
        } },
      { del: "(b)",
        tekst: hoved("Bruk topologisk sortering med inngrader. Noder på en sykel venter på hverandre og får aldri inngrad 0. Blir ikke alle nodene behandlet, finnes det en sykel.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Tell inngraden til hver node, og legg alle nodene med inngrad 0 på en stakk.",
            "Ta en node u av stakken og tell den som behandlet. For hver kant (u, v) trekker vi 1 fra inngraden til v. Blir den 0, legges v på stakken.",
            "Når stakken er tom, sammenligner vi: er færre enn |V| noder behandlet, finnes det en sykel."
          ]) +
          "<p><b>Eksempel</b> (venstre graf i figuren): bare a har inngrad 0. Når a er behandlet, har b fortsatt inngrad 1, fra d. Stakken er tom etter 1 av 4 noder, så svaret er true.</p>" +
          "<p>Andre lineære løsninger: se etter en sterkt sammenhengende komponent med mer enn én node, eller et dybde-først søk som skiller mellom noder som er uoppdaget, under behandling og ferdige.</p>",
        kode: CYC_D,
        fig: grafFig("Til venstre: b, c og d venter på hverandre i ring og får aldri inngrad 0 (tallet ved noden). Til høyre: ingen sykel, men d nås både via b og via c",
          "To rettede grafer, med og uten sykel", [
            { lbl: "Sykel: stopper etter a", aria: "a er behandlet, b, c og d har inngrad 1 og står i en ring", g: G3C, st: { nodes: { a: "done", b: "warn", c: "warn", d: "warn" }, edges: { "a>b": "dim", "b>c": "back", "c>d": "back", "d>b": "back" }, lab: { b: "1", c: "1", d: "1" } } },
            { lbl: "Ingen sykel, to veier til d", aria: "a peker til b og c, som begge peker til d", g: G3R, st: { nodes: { a: "done", b: "done", d: "done", c: "cur" }, edges: { "a>b": "tree", "b>d": "tree", "a>c": "tree", "c>d": "hot" } } }
          ]),
        fasitVerdi: "true",
        etter: kt("O(|V| + |E|). Hver node legges på stakken høyst én gang, og hver kant gir én nedtelling av en inngrad") + felle([
          "Å gjenbruke (a). I en rettet graf kan en kant peke til en node som er besøkt, uten at det finnes en sykel, som kanten fra c til d i figuren. Bruker du dybde-først søk, er det bare en kant til en node som er <b>under behandling</b> som gir en sykel.",
          "Å sjekke om en node er under behandling ved å lete gjennom stakken. Det gir O(|V| · (|V| + |E|)) og høyst 3 poeng.",
          "Å snu svaret. Sykel betyr at <i>færre</i> enn |V| noder ble behandlet, så returner processed &lt; |V|."
        ]),
        poeng: ["topologisk sortering som oppdager sykler", "O(|V| + |E|), godt formidlet med pseudokode"],
        hvorfor: {
          eli5: "<p>Tenk på oppgaver som venter på hverandre. Venter noen på hverandre i ring, blir ingen av dem klare til å starte.</p>",
          normal: "<p>Sensor gir inntil 6 poeng for en korrekt løsning i O(|V| + |E|) som er godt formidlet med pseudokode. Topologisk sortering er løsningen sensorveiledningen kaller mest naturlig.</p>",
          teknisk: "<p>G er uten sykler hvis og bare hvis topologisk sortering behandler alle |V| nodene. Se på den første noden på en sykel som eventuelt blir behandlet. Forgjengeren dens på sykelen er ikke behandlet ennå, så kanten derfra er ikke talt ned, og inngraden kan ikke være 0. Altså blir ingen av nodene på sykelen behandlet.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2025 3",
      deler: [
        { del: "(a)", fasit: "<p>Det finnes flere gode løsninger i O(|V| + |E|). Den mest nærliggende er kanskje et dybde-først søk.</p>",
          kode: PC("isCyclicUndirected", "G", "En urettet graf G = (V, E)", "Returnerer true hvis grafen inneholder en sykel, og false ellers",
            [[1, "visited ← empty set"], [1, "for u ∈ V do"], [2, "if u ∈ visited then"], [3, "continue"], [2, "if isCyclicComponent(G, null, u, visited) then"], [3, "return true"], [1, "return false"]]) },
        { del: "(a)", kode: PC("isCyclicComponent", "G, p, u, visited", null, null,
            [[1, "add u to visited"], [1, "for (u, v) ∈ E do"], [2, "if v = p then"], [3, "continue"], [2, "if v ∈ visited then"], [3, "return true"], [2, "if isCyclicComponent(G, u, v, visited) then"], [3, "return true"], [1, "return false"]]),
          etter: "<p>I løsningen over fastslår vi at det finnes en sykel dersom dybde-først søket har en kant til en node som allerede er besøkt, med mindre dette er den samme noden som DFS ble kalt fra (altså foreldrenoden i spenntreet). Uten denne begrensningen ville isCyclicUndirected svart true på alle grafer som inneholder en kant.</p>" +
            "<p>En annen løsning er å finne komponentene til grafen, og sjekke at hver av komponentene inneholder nøyaktig |E<sub>c</sub>| = |V<sub>c</sub>| − 1, der V<sub>c</sub> og E<sub>c</sub> henholdsvis er nodene og kantene i komponenten c.</p>" +
            "<p>En noe mer innsiktsfull løsning er å se at grafen ikke inneholder sykler hvis og bare hvis |E| = |V| − |C|, der C er mengden av komponenter. Altså inneholder grafen ingen sykler hvis antall kanter svarer til antall noder minus antall komponenter.</p>",
          kriterier: ["Inntil 5 poeng for en korrekt løsning i O(|V| + |E|) som er godt formidlet med pseudokode.", "Trekk 2 poeng hvis man ikke tar høyde for at noden må være ulik foreldrenoden i spenntreet.", "Inntil 3 poeng dersom løsningen er i O(|V| · (|V| + |E|))."] },
        { del: "(b)", fasit: "<p>Dette bør løses på lineær tid. Mest naturlig er å bruke topologisk sortering (som oppdager sykler). Algoritmen for topologisk sortering plasserer først alle noder med inngrad 0 på en stack. Noder plukkes av stacken så lenge den ikke er tom, og for hver node som plukkes av fjernes alle dens utgående kanter (som fører til at dens naboer får lavere inngrad). Hvis en node får inngrad 0 plasseres den på stacken. Grafen er asyklisk hvis og bare hvis alle nodene blir prosessert.</p>",
          kode: PC("isCyclicDirected", "G", null, null, [[1, "stack ← empty stack"], [1, "processed ← 0"], [1, "for v ∈ V do"], [2, "if indegree of v is 0 then"], [3, "stack.push(v)"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "processed ← processed + 1"],
            [2, "for (u, v) ∈ E do"], [3, "remove u from the incoming edges of v"], [3, "if indegree of v is 0 then"], [4, "add v to stack"], [1, "return processed < |V|"]]),
          etter: "<p>En annen mulighet er å finne de sterkt sammenhengende komponentene av grafen, og sjekke om det finnes komponenter av størrelse større enn én.</p><p>Det er også fullt mulig å skrive et modifisert dybde-først søk som oppdager sykler. I en slik løsning vil man typisk skille mellom en node er uoppdaget, under prosessering eller ferdig prosessert. Dersom man under et søk finner en kant til en node som er under prosessering kan man konkludere med at grafen inneholder en sykel. En annen lignende (og nærliggende) løsning er å sjekke om en node er på stacken (fordi da er den under prosessering); med en vanlig stack vil dette gi O(|V| · (|V| + |E|)).</p>",
          kriterier: ["Inntil 6 poeng for en korrekt løsning i O(|V| + |E|) som er godt formidlet med pseudokode.", "Inntil 3 poeng dersom løsningen er i O(|V| · (|V| + |E|))."] }
      ],
      merknad: "Vår HasCycleFrom er sensors isCyclicComponent med samme parametre. I (b) teller vi ned en inngrad i stedet for å fjerne kanter."
    }
  };

  /* ---------- H2025 7 · Kollektivtilbudet i Oslo (15 poeng) ---------- */
  // Egen eksempelgraf til figurene (arket har ingen graf). Minimalt spenntre: {A, C}, {C, D}, {A, B}, {D, E}, største vekt 6.
  var OSLO_N = [N("A", 0, 50), N("B", 110, 0), N("C", 110, 100), N("D", 220, 50), N("E", 320, 100)];
  var OSLO = { directed: false, nodes: OSLO_N, edges: [["A", "B", 4], ["A", "C", 2], ["B", "C", 5], ["B", "D", 10], ["C", "D", 3], ["D", "E", 6], ["C", "E", 8]] };
  var OSLO_UTEN_CE = { directed: false, nodes: OSLO_N, edges: OSLO.edges.filter(function (e) { return !(e[0] === "C" && e[1] === "E"); }) };
  var PRIS = { directed: true, nodes: [N("A", 0, 90), N("B", 110, 0), N("C", 220, 90)],
    edges: [["A", "B", "−2"], ["B", "A", 3], ["B", "C", 1], ["C", "B", 2], ["C", "A", "−1"], ["A", "C", 4]] };
  P["H2025-7"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Oversett hver grafegenskap til noe en reisende merker.") +
          "<ul><li><b>Sammenhengende:</b> du kan reise mellom to vilkårlige holdeplasser med kollektivtilbudet.</li><li><b>Urettet:</b> har du reist en strekning, kan du alltid reise samme strekning tilbake.</li></ul>",
        etter: felle(["Å gjenta definisjonen fra grafteorien. Oppgaven spør hva egenskapene betyr for en som reiser, så svar med holdeplasser og strekninger."]),
        poeng: ["begge egenskapene forklart for en reisende"],
        hvorfor: {
          eli5: "<p>Sammenhengende: du kommer deg overalt. Urettet: du kommer deg alltid hjem igjen samme vei.</p>",
          normal: "<p>Sensor gir inntil 1 poeng, og svaret forklarer begge egenskapene med ord fra hverdagen.</p>",
          teknisk: "<p>Sammenhengende betyr at det finnes en sti mellom alle par av noder. Urettet betyr at kanten {u, v} kan brukes begge veier.</p>"
        } },
      { del: "(b)",
        tekst: hoved("Stengte strekninger er kanter vi later som ikke finnes. Gjør ett vanlig søk fra en holdeplass, bruk bare kanter med w(u, v) ≤ k, og sjekk om alle holdeplassene ble nådd.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Start i en vilkårlig holdeplass s. Grafen er urettet, så kan s nå alle, kan også alle nå hverandre via s.",
            "Gjør et dybde-først søk (bredde-først virker like godt), men følg bare kanter med reisetid w(u, v) ≤ k. Strekninger som <i>overstiger</i> k minutter, er stengt.",
            "Svar true hvis og bare hvis søket nådde alle |V| holdeplassene."
          ]) +
          "<p><b>Eksempel</b> (figuren): med k = 5 er {B, D}, {C, E} og {D, E} stengt. Søket fra A når A, B, C og D, men ikke E, så svaret er false.</p>",
        kode: PC("CheckConnected", "G, k", "En sammenhengende, urettet og vektet graf G = (V, E) og en grense k", "true hvis alle holdeplassene henger sammen uten strekningene med vekt over k",
          [[1, "s ← an arbitrary node in V"], [1, "visited ← empty set"], [1, "add s to visited"], [1, "stack ← stack containing only s"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "for (u, v) ∈ E do"],
           [3, "if w(u, v) ≤ k and v ∉ visited then"], [4, "add v to visited"], [4, "stack.push(v)"], [1, "return |visited| = |V|"]]),
        fig: grafFig("Eksempelgraf med k = 5. Stiplede kanter er stengt fordi vekten overstiger 5. Blå noder nås fra A, den røde noden E nås ikke",
          "Søk som bare bruker kanter med vekt opptil k", [
            { lbl: "k = 5: E nås ikke", aria: "kantene mellom B og D, C og E, og D og E er stengt, og E er ikke nådd", g: OSLO, scale: 1,
              st: { nodes: { A: "src", B: "seen", C: "seen", D: "seen", E: "warn" }, edges: { "B>D": "dim", "C>E": "dim", "D>E": "dim", "A>B": "tree", "A>C": "tree", "C>D": "tree" } } }
          ]),
        etter: kt("O(|E|). Søket er O(|V| + |E|): hver holdeplass legges på stakken én gang, og hver strekning sjekkes fra begge ender. Grafen er sammenhengende, så |V| ≤ |E| + 1, og da er O(|V| + |E|) det samme som O(|E|)") + felle([
          "Å bruke strekninger med vekt over k. Da gis høyst 1 poeng.",
          "Å lese grensen feil. En strekning på nøyaktig k minutter overstiger ikke k, så den er åpen: bruk w(u, v) ≤ k.",
          "Å søke fra hver holdeplass. Ett søk holder fordi grafen er urettet, og |V| søk gir unødvendig høy kjøretid."
        ]),
        poeng: ["DFS som ignorerer kanter med vekt over k", "sjekk at alle nodene ble nådd", "O(|E|)"],
        hvorfor: {
          eli5: "<p>Du later som de stengte veiene er borte, går så langt du kommer fra ett sted, og ser om du har vært innom alle holdeplassene.</p>",
          normal: "<p>Sensor gir inntil 4 poeng for en løsning i O(|E|). Svaret hopper over stengte strekninger, sjekker at alle ble nådd, og begrunner hvorfor O(|V| + |E|) blir O(|E|).</p>",
          teknisk: "<p>Vi søker i delgrafen med kantene der w(u, v) ≤ k. Den er sammenhengende hvis og bare hvis ett søk fra en vilkårlig node når alle nodene.</p>"
        } },
      { del: "(c)",
        tekst: hoved("Den minste k som virker, er vekten på den <b>tyngste kanten i et minimalt spenntre</b>.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Finn et minimalt spenntre T med Prim (Kruskal virker også).",
            "La k være den største kantvekten i T, og returner k."
          ]) +
          "<p><b>Hvorfor k virker:</b> alle kantene i T har vekt ≤ k, og T binder sammen alle holdeplassene. Da svarer CheckConnected(G, k) true.</p>" +
          "<p><b>Hvorfor ingen mindre k virker:</b> fjern den tyngste kanten e fra T. Da deler T seg i to deler. Fantes det en lettere kant mellom de to delene, kunne vi byttet den inn for e og fått et lettere spenntre. Altså har alle kantene mellom delene vekt minst w(e), og med en mindre k henger ikke delene sammen.</p>" +
          "<p><b>Eksempel</b> (figuren): spenntreet er {A, C}, {C, D}, {A, B} og {D, E}, og den tyngste kanten er {D, E} med vekt 6. Med k = 5 ble E borte i (b), med k = 6 henger alt sammen.</p>" +
          "<p>Et alternativ er å sortere kantvektene og binærsøke etter den minste k der CheckConnected svarer true. Det blir også O(|E| · log(|V|)).</p>",
        kode: PC("FindMinimalK", "G", "En sammenhengende, urettet og vektet graf G = (V, E)", "Den minste k som gjør at CheckConnected(G, k) svarer true",
          [[1, "parents ← Prim(G)"], [1, "k ← 0"], [1, "for v ∈ V do"], [2, "if parents[v] ≠ null then"], [3, "k ← Max(k, w(parents[v], v))"], [1, "return k"]]),
        fig: grafFig("Kantene i det minimale spenntreet er blå. Den tyngste av dem, {D, E} med vekt 6, er markert. Den er svaret: k = 6",
          "Minimalt spenntre med den tyngste kanten markert", [
            { lbl: "Spenntreet gir k = 6", aria: "spenntreet har kantene A C, C D, A B og D E, og D E med vekt 6 er tyngst", g: OSLO, scale: 1,
              st: { edges: { "A>C": "tree", "C>D": "tree", "A>B": "tree", "D>E": "hot", "B>C": "dim", "B>D": "dim", "C>E": "dim" } } }
          ]),
        etter: kt("O(|E| · log(|V|)) for Prim med prioritetskø. Løkka som finner den største vekten, er O(|V|)") + felle([
          "Å returnere summen av vektene i spenntreet. Det er den største enkeltkanten vi er ute etter.",
          "Å bruke Dijkstra. Korteste veier gjør summen langs en vei minst mulig, men sier ingenting om den tyngste kanten som trengs for å holde alt sammen.",
          "Å prøve alle kantvektene én etter én med CheckConnected. Det er riktig, men tar O(|E|²)."
        ]),
        poeng: ["minimalt spenntre", "største vekt i treet", "O(|E| · log(|V|))"],
        hvorfor: {
          eli5: "<p>Du bygger det billigste veinettet som når alle holdeplassene. Den lengste strekningen du måtte ta med, er grensen du trenger.</p>",
          normal: "<p>Sensor gir inntil 4 poeng for en løsning i O(|E| · log(|V|)). Svaret kjenner igjen problemet som minimalt spenntre, finner den tyngste kanten, og begrunner både at k virker og at ingen mindre k gjør det.</p>",
          teknisk: "<p>Et minimalt spenntre gjør også den tyngste kanten så liten som mulig blant alle spenntrær. Bytteargumentet over er det samme som viser at Prim og Kruskal er riktige: den letteste kanten over et kutt kan alltid være med i et minimalt spenntre.</p>"
        } },
      { del: "(d)",
        tekst: hoved("Garantien betyr at grafen henger sammen uansett hvilken holdeplass som stenges. Det er det samme som at grafen er <b>2-sammenhengende</b>, altså uten separasjonsnoder.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Oversett: full stopp ved en holdeplass x er det samme som å fjerne noden x og kantene dens.",
            "Garantien for alle holdeplasser betyr at ingen node gjør grafen usammenhengende når den fjernes, altså at det ikke finnes noen separasjonsnoder.",
            "Kjør kursets algoritme for separasjonsnoder, som bruker ett dybde-først søk med depth og low. Garantien holder hvis og bare hvis den ikke finner noen."
          ]) +
          "<p><b>Eksempel</b> (figuren): grafen fra (b) og (c) tåler at hvilken som helst holdeplass stenges. Fjerner vi strekningen {C, E}, går alle veier til E gjennom D. Da er D en separasjonsnode, og garantien holder ikke.</p>",
        kode: "sepVertices",
        fig: grafFig("Til venstre er grafen 2-sammenhengende. Til høyre mangler strekningen {C, E}, og D (rød) er en separasjonsnode: stenges D, kommer ingen til E",
          "En 2-sammenhengende graf og en graf med en separasjonsnode", [
            { lbl: "Ingen separasjonsnoder", aria: "eksempelgrafen, der hver holdeplass kan stenges uten at grafen faller fra hverandre", g: OSLO, scale: 0.6, st: {} },
            { lbl: "Uten {C, E}: D er separasjonsnode", aria: "samme graf uten kanten mellom C og E, D er markert som separasjonsnode og E henger bare på D", g: OSLO_UTEN_CE, scale: 0.6, st: { nodes: { D: "warn", E: "dim" }, edges: { "D>E": "back" } } }
          ]),
        etter: kt("O(|V| + |E|), ett dybde-først søk") + felle([
          "Å fjerne én og én holdeplass og sjekke sammenhengen på nytt. Det er riktig, men gir O(|V| · (|V| + |E|)), mens sensor gir inntil 3 poeng for O(|V| + |E|).",
          "Å se etter sterkt sammenhengende komponenter. Grafen er urettet, og det er separasjonsnoder garantien handler om."
        ]),
        poeng: ["2-sammenhengende", "separasjonsnoder i O(|V| + |E|)"],
        hvorfor: {
          eli5: "<p>Finnes det en holdeplass som alle veier til et sted må gjennom, er den et svakt punkt. Garantien sier at det ikke finnes noen slike.</p>",
          normal: "<p>Sensor gir inntil 3 poeng for en løsning i O(|V| + |E|). Svaret oversetter garantien til «ingen separasjonsnoder» og bruker algoritmen fra pensum.</p>",
          teknisk: "<p>En separasjonsnode er en node som gjør grafen usammenhengende når den fjernes. Algoritmen fra pensum finner alle slike noder i ett dybde-først søk ved å sammenligne depth og low.</p>"
        } },
      { del: "(e)",
        tekst: hoved("Å tjene vilkårlig mye ved å reise rundt og rundt er det samme som en <b>negativ sykel</b>: en rundtur der summen av prisene er negativ. Bellman-Ford finner den.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Lag en rettet graf: hver strekning {u, v} blir to kanter, (u, v) med pris c(u, v) og (v, u) med pris c(v, u). Prisen kan være ulik i de to retningene.",
            "Kjør Bellman-Ford med vektfunksjonen c fra en vilkårlig holdeplass s. Grafen er sammenhengende, så alle holdeplassene, og dermed alle sykler, kan nås fra s.",
            "Rapporterer Bellman-Ford en negativ sykel, går det an å tjene vilkårlig mye. Ellers ikke."
          ]) +
          "<p><b>Eksempel</b> (figuren): rundturen A, B, C, A koster −2 + 1 + (−1) = −2. Hver runde gir 2 kroner, så du kan tjene så mye du vil. Merk at også én strekning kan være nok: er c(u, v) + c(v, u) &lt; 0, tjener du på å reise fram og tilbake.</p>",
        kode: "bellmanFord",
        fig: grafFig("Hver strekning er to rettede kanter med hver sin pris. Den markerte rundturen A, B, C, A har sum −2, en negativ sykel",
          "Rettet graf med billettpriser og en negativ sykel", [
            { lbl: "Negativ sykel A, B, C, A", aria: "kantene A til B med pris minus 2, B til C med pris 1 og C til A med pris minus 1 er markert", g: PRIS, scale: 1,
              st: { edges: { "A>B": "hot", "B>C": "hot", "C>A": "hot" } } }
          ]),
        etter: kt("O(|V| · |E|) for Bellman-Ford. Den rettede grafen har 2 · |E| kanter, som er O(|E|)") + felle([
          "Å ikke si hvilken holdeplass Bellman-Ford starter fra. Sensor trekker 1 poeng for det.",
          "Å bruke Dijkstra. Den tåler ikke negative vekter og finner ingen negative sykler.",
          "Å gjøre hver strekning til én urettet kant med én pris. Prisen kan være ulik i de to retningene, så hver retning må bli sin egen kant."
        ]),
        poeng: ["negativ sykel med Bellman-Ford", "oppgi startnode"],
        hvorfor: {
          eli5: "<p>Finnes det en rundtur der du får mer penger enn du betaler, kan du bare kjøre den om og om igjen. Bellman-Ford er algoritmen som oppdager slike rundturer.</p>",
          normal: "<p>Sensor gir inntil 3 poeng, og trekker 1 hvis startnoden mangler. Svaret kobler «vilkårlig mye» til negativ sykel, bruker Bellman-Ford med c, og sier at vi starter i en vilkårlig holdeplass.</p>",
          teknisk: "<p>Bellman-Ford gjør |V| − 1 runder der alle kantene relakseres. Kan en avstand fortsatt bli mindre i runde |V|, finnes det en negativ sykel som kan nås fra startnoden. Fordi grafen er sammenhengende, kan alle nås fra s.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2025 7",
      deler: [
        { del: "(a)", fasit: "<p>At grafen er sammenhengende vil si at en reisende kan reise mellom to vilkårlige holdeplasser ved å bruke kollektivtilbudet.</p><p>At grafen er urettet vil si at en som har reist en strekning alltid kan reise den samme strekningen tilbake.</p>", kriterier: ["Inntil 1 poeng."] },
        { del: "(b)", fasit: "<p>Her kan vi gjøre et dybde-først søk, der kanter med vekt som overstiger k ignoreres, og sjekke om alle noder nås gjennom én traversering.</p>",
          kode: PC("CheckConnected", "G, k", null, null, [[1, "stack ← stack initialized with an arbitrary vertex u ∈ V"], [1, "visited ← empty set"], [1, "while stack is not empty do"], [2, "u ← stack.pop()"], [2, "if u not in visited then"], [3, "add u to visited"], [3, "for (u, v) in E do"], [4, "if w(u, v) < k then"], [5, "add v to stack"], [1, "return visited = V"]]),
          kriterier: ["Inntil 4 poeng for en løsning i O(|E|).", "Inntil 1 poeng dersom kanter med vekt som overstiger k benyttes."] },
        { del: "(c)", fasit: "<p>En naturlig løsning er å beregne det minimale spenntreet for grafen, og finne verdien til den kanten med høyest vekt.</p>",
          kode: PC("FindMinimalK", "G", null, null, [[1, "T ← Prim(G)"], [1, "k←0"], [1, "for (u, v) in edges of T do"], [2, "k ← max(k, w(u, v))"], [1, "return k"]]),
          kriterier: ["Inntil 4 poeng for en løsning i O(|E| · log(|V|))."] },
        { del: "(d)", fasit: "<p>Her ønsker vi å sjekke om grafen er 2-sammenhengende; altså skal grafen forbli sammenhengende hvis vi fjerner en vilkårlig node (sammen med dens tilhørende kanter). Fra pensum kjenner vi en algoritme som finner alle separasjonsnoder i lineær tid, og algoritmen IsBiconnected sjekker at det ikke finnes noen separasjonsnoder i grafen. Dette er det samme som å sjekke at garantien holdes for alle holdeplasser.</p>",
          kriterier: ["Inntil 3 poeng for en løsning i O(|V| + |E|)."] },
        { del: "(e)", fasit: "<p>Her ønsker vi å finne negative sykler i en graf. Algoritmen BellmanFord finner korteste stier i en rettet graf og identifiserer negative sykler. Dermed kan vi kalle på BellmanFord med grafen G fra en vilkårlig node u ∈ V og vektfunksjonen c og returnere false dersom den ikke rapporterer at det finnes negative sykler.</p><p>Merk at BellmanFord finner avstanden fra én node til alle andre noder, derfor er input både grafen og en startnode. Siden grafen er urettet spiller det ingen rolle hvilken node vi starter fra.</p>",
          kriterier: ["Inntil 3 poeng.", "Trekk 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra."] }
      ],
      merknad: "I (b) bruker sensor w(u, v) &lt; k. Oppgaven stenger strekninger som <i>overstiger</i> k minutter, så strekninger på nøyaktig k er åpne; derfor skriver vi ≤ k. Med ≤ k er svaret i (c) nøyaktig den største vekten i spenntreet. Tomme linjer i sensors pseudokode er utelatt."
    }
  };
})();
