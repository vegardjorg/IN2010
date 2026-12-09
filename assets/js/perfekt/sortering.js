/* ============================================================
   IN2010 guide · perfekt/sortering.js
   «Perfekt svar» for eksamensoppgavene om sortering (lastes på 01-sortering.html,
   etter data-algos.js). Format: plan/gjennomgang/wp0-format.md.
   - svar: vårt eget fullpoengssvar på kursnivå (samme på alle nivåer).
   - sensor: sensorveiledningen ORDRETT, med kildelinje. Ingen andre ordrette
     kilder (forelesning, ukesoppgaver, lærebok) hører hjemme her.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.PERFEKT = IN.PERFEKT || {};

  function L(code, indent) { return { code: code, indent: indent }; }

  /* ---------- H2023 4 · Gnome sort (10 poeng) ---------- */
  IN.PERFEKT["H2023-4"] = {
    type: "eksamen",
    intro: "<p>En drøftingsoppgave uten én fasit. Svaret under dekker de fire punktene oppgaven ber om, og knytter Gnome sort tett til Insertion sort. Det er det sensor krever for full uttelling.</p>",
    svar: [
      {
        del: "Virkemåte",
        tekst: "<p>Gnome sort går gjennom arrayet fra venstre med én indeks <span class=\"mono\">i</span>. Står elementet på plass i riktig i forhold til naboen foran (eller står vi helt først), går vi ett steg fram. Er det mindre enn naboen foran, bytter vi de to og går ett steg tilbake. Slik flyttes et element som står for langt bak, bakover med nabobytter til det står riktig, og så går vi fram igjen.</p>" +
          "<p>Det er nesten nøyaktig det Insertion sort gjør. Forskjellen er at Insertion sort har to indekser: den ytre husker hvor vi var, så den kan hoppe rett tilbake etter en innsetting. Gnome sort har bare én indeks og må gå hele veien fram igjen, ett steg om gangen, og sammenligne på nytt underveis.</p>",
        poeng: ["en god forklaring med vanlige ord (opptil 3p)", "at den er nær i slekt med Insertion sort. Det kreves for full uttelling"]
      },
      {
        del: "Kjøretid",
        tekst: "<p><b>O(n²)</b> i verste tilfelle. Hvert bytte retter opp nøyaktig ett par som står i feil rekkefølge (en inversjon), og et array kan ha opptil n(n − 1)/2 slike par, for eksempel når det er sortert baklengs. For hvert bytte går indeksen ett steg tilbake og senere ett steg fram igjen. Det gir kvadratisk mange steg. Beste tilfelle er <b>O(n)</b>: er arrayet allerede sortert, går indeksen rett gjennom uten bytter.</p>" +
          "<p>Gnome sort gjør like mange bytter som Insertion sort, men omtrent dobbelt så mange sammenligninger, fordi den sammenligner på nytt når den går fram igjen.</p>",
        kjoretid: "O(n²) verst, O(n) best",
        poeng: ["riktig kjøretid med en kort begrunnelse (opptil 2p)"]
      },
      {
        del: "Sammenligning",
        tekst: "<p>Gnome sort hører til i gruppen med Bubble, Selection og Insertion sort: enkle, sammenligningsbaserte og kvadratiske. Mot Merge sort, Heapsort og Quicksort (O(n log n)) taper den klart på store arrayer. Den har ingen fordel over Insertion sort, som gjør samme bytter med færre sammenligninger. Fordelen er at koden er svært kort, med bare én løkke og én indeks.</p>" +
          "<p>Bucket sort og Radix sort sammenligner ikke elementer i det hele tatt. De forutsetter noe om nøklene, så de er vanskelige å sammenligne direkte med Gnome sort.</p>",
        poeng: ["riktig plassering mot sorteringsalgoritmene i pensum (opptil 2p)"]
      },
      {
        del: "Stabil og in-place",
        tekst: "<p><b>Stabil:</b> den bytter bare naboer, og bare når den foran er strengt større. To like elementer bytter derfor aldri plass. <b>In-place:</b> den bruker bare arrayet den får inn, pluss én indeks.</p>",
        poeng: ["stabil og in-place med en kort begrunnelse (opptil 2p)"]
      }
    ],
    hvorfor: {
      eli5: "<p>Sensor vil se at du forstår nissen: han går fram når alt er i orden, og bytter og går tilbake når noe står feil. Det er det samme som når du sorterer kort på hånda ved å skyve et kort bakover til det passer. Si det, si at det tar lang tid med mange kort, og si at like kort aldri bytter plass.</p>",
      normal: "<p>Alle fire punktene er med, og hvert har en kort begrunnelse: virkemåten med vanlige ord, O(n²) begrunnet med bytter tilbake og fram, plasseringen blant de kvadratiske algoritmene, og stabil og in-place begrunnet med nabobytter og ingen ekstra struktur. Slektskapet med Insertion sort er nevnt eksplisitt. Det er kravet for full uttelling.</p>",
      teknisk: "<p>Svaret binder analysen til inversjoner: hvert nabobytte fjerner nøyaktig én inversjon, så antall bytter er det samme som i Insertion sort, og O(n²) følger av at det kan være n(n − 1)/2 inversjoner. Forskjellen ligger i sammenligningene, fordi Gnome sort ikke husker hvor den var og må sammenligne seg fram igjen etter hver innsetting. Stabiliteten følger av at bare naboer med streng ulikhet byttes.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2023 4",
      fasit: "<p>Gnome sort fungerer ved å løpe over elementene, og når den finner et element som er større enn det foregående elementet skal et flyttes bakover i arrayet. Oppførselen til Gnome sort er nesten helt lik Insertion sort, men den gjør dette med å kun vedlikeholde én indeks. Den mest vesentlige forskjellen fra Insertion sort er at den vil gjøre dobbelt så mange sammenligninger i det som svarer til én innsetting i Insertion sort.</p>" +
        "<p>Det er altså en sorteringsalgoritme med kvadratisk kjøretidskompleksitet (i likhet med bubble sort og selection sort). Den gjør akkurat like mange bytter som Insertion sort, men en god del flere sammenligninger.</p>" +
        "<p>På grunn av kjøretidskompleksiteten vil den være langt mindre egnet for store arrayer enn de raskeste sammenligningsbaserte sorteringsalgoritmene vi kjenner fra pensum (Merge, Heap og Quick). Den er sammenligningsbasert, og er derfor vanskelig å sammenligne direkte mot Bucket- og Radix sort.</p>" +
        "<p>Algoritmen er (i likhet med Insertion sort) stabil, som er enkelt å se fordi den kun bytter elementer som står direkte ved siden av hverandre. Den er også in-place, fordi den ikke bruker andre datastrukturer enn arrayet som er gitt som input.</p>",
      kriterier: "<p>Dette er en litt friere oppgave, som gjør at sensor må yte eget skjønn. Her er noen veiledende kommentarer om poenggivning:</p>" +
        "<ul><li>Opptil 3 poeng for en god forklaring.</li><li>Opptil 2 poeng for riktig kjøretidskompleksitet.</li>" +
        "<li>Opptil 2 poeng for å «plassere» Gnome sort riktig i forhold til andre sorteringsalgoritmer.</li>" +
        "<li>Opptil 2 poeng for en redegjørelse om stabilitet og in-place (disse krever lite forklaring).</li>" +
        "<li>For full uttelling må studenten identifisere det svært nære beslektskapet med Insertion sort.</li></ul>" +
        "<p>Det vektlegges at studenten viser god vurderingsevne med tanke på å trekke frem viktige momenter for å tegne et godt bilde av sorteringsalgoritmen sammenlignet med andre sorteringsalgoritmer. Lykkes de med det kan det gis noe mer uttelling enn hva punktene over foreslår.</p>",
      merknad: "Første setning i sensorteksten har to skrivefeil (sic). Det skal stå «mindre enn det foregående elementet»: et element flyttes bakover når det er mindre enn naboen foran, se linje 4 i pseudokoden. «et flyttes» skal være «det flyttes». Poengene i punktlista summerer til 9 av 10. Resten gis etter skjønn, slik sensor skriver."
    }
  };

  /* ---------- H2024 3 · Etymologisk ordliste (10 poeng) ---------- */
  // Byggeklosser for forklaringene: hovedidé først, så steg, så kjøretid og feller (samme mønster som H2025-svarene)
  function hoved(t) { return '<div class="callout"><span class="lbl">Hovedidé</span> ' + t + "</div>"; }
  function kt(t) { return '<p class="et-pf-kt"><b>Kjøretid:</b> ' + t + "</p>"; }
  function felle(items) { return '<div class="callout felle"><span class="lbl">Typiske feller</span><ul>' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"; }
  // Tabell med overskriftsrad og rader, i en rulleboks så den ikke sprenger smale skjermer
  function tabell(aria, hode, rader) {
    return '<div class="gr-pf-tab"><table class="et-tab" aria-label="' + aria + '"><tr>' + hode.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>" +
      rader.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
  }
  // Eksempelet: sju ord i alfabetisk rekkefølge, tre kategorier (samme som steg-demoen i kortet)
  var ETY = [["arm", 0], ["banan", 1], ["fiolin", 2], ["hals", 0], ["kanel", 1], ["sonate", 2], ["tå", 0]];
  var ETY_KAT = ["Kropp", "Mat", "Musikk"];
  // To tilstander med viz-buckets.js: etter fordelingen og etter samlingen. Uten viz-buckets.js skjules figuren.
  var etyFig = {
    cap: "Sju ord i tre kategorier. Øverst: alle ordene er lagt bakerst i bøtta si, og hver bøtte er fortsatt alfabetisk. Nederst: bøttene er tømt tilbake i A, Kropp først, så Mat og Musikk",
    draw: function (h) {
      var fig = h.parentNode;
      if (!IN.vizBuckets) { if (fig) fig.hidden = true; return; }
      h.setAttribute("role", "group");
      h.setAttribute("aria-label", "EtymologySort på arm, banan, fiolin, hals, kanel, sonate, tå. Bøttene blir Kropp: arm, hals, tå. Mat: banan, kanel. Musikk: fiolin, sonate. Resultatet er arm, hals, tå, banan, kanel, fiolin, sonate.");
      var A = ETY.map(function (p) { return { v: p[0], key: p[1] }; });
      var B = ETY_KAT.map(function (_, k) { return A.filter(function (it) { return it.key === k; }); });
      var ut = [].concat.apply([], B), alle = A.map(function (_, i) { return i; });
      [["Etter fordelingen", { A: A, B: B, labels: ETY_KAT, done: alle }],
       ["Etter samlingen", { A: ut, B: [], labels: ETY_KAT, written: alle }, true]].forEach(function (x) {
        h.appendChild(IN.el("p", { class: "small muted", style: "margin:.4rem 0 .2rem", text: x[0] }));
        var d = IN.el("div"); h.appendChild(d);
        IN.vizBuckets(d, x[1], { compact: true });
        // Etter samlingen er bøttene tomme: vis bare arrayet
        var soner = d.querySelectorAll(".bk-zone");
        if (x[2] && soner.length > 1) soner[1].parentNode.removeChild(soner[1]);
      });
    }
  };
  IN.PERFEKT["H2024-3"] = {
    type: "eksamen",
    intro: "<p><b>Eksempel i begge deloppgavene:</b> A = arm, banan, fiolin, hals, kanel, sonate, tå (alfabetisk). Kategoriene er Kropp (arm, hals, tå), Mat (banan, kanel) og Musikk (fiolin, sonate).</p>",
    svar: [
      {
        del: "(a)",
        tekst: hoved("Få kategorier betyr bøttesortering: én bøtte per kategori. Ordene legges <b>bakerst</b> i bøtta og tas ut <b>forfra</b>, så de holder seg alfabetiske innen hver kategori.") +
          "<p><b>Steg for steg</b> (samme rekkefølge som koden under):</p><ol>" +
          "<li>Lag én tom bøtte per kategori, med kategoriene i sortert rekkefølge.</li>" +
          "<li>Gå gjennom A fra venstre, altså i alfabetisk rekkefølge, og legg hvert ordobjekt bakerst i bøtta til kategorien sin.</li>" +
          "<li>Gå gjennom bøttene i kategoriens rekkefølge og skriv ordene tilbake i A, forfra i hver bøtte.</li></ol>" +
          "<p><b>Hvorfor den er stabil:</b> innenfor en bøtte ligger ordene i den rekkefølgen de ble lagt inn. Siden A var alfabetisk, er hver bøtte alfabetisk. Ingen sorteringsalgoritme kalles.</p>" +
          "<p><b>Eksempel:</b> bøttene blir Kropp: arm, hals, tå. Mat: banan, kanel. Musikk: fiolin, sonate. Tømt tilbake gir det A = arm, hals, tå, banan, kanel, fiolin, sonate.</p>",
        kode: "etymologySort",
        fig: etyFig,
        etter: kt("O(N + n) = O(n). Fordelingen går gjennom de n ordene én gang, og samlingen går gjennom de N bøttene og skriver hvert ord tilbake én gang. Siden N &lt; 100 er en konstant, er det O(n)") + felle([
          "Å kalle en sorteringsalgoritme. Oppgaven sier rett ut: «Prosedyren skal ikke inneholde kall på sorteringsalgoritmer.» (Eksamen IN2010 H2024, oppgave 3 (a))",
          "Å miste stabiliteten, for eksempel ved å ta ordene ut bakfra. Da kommer Kropp ut som tå, hals, arm. Sensor trekker 1 poeng dersom algoritmen ikke er stabil, og (b) virker ikke lenger.",
          "Å skrive en sammenligningsbasert sortering på category. Selv en stabil sortering i O(n log n) gir høyst 4 poeng, og en i O(n²) høyst 2. Bøttesortering gir 6.",
          "Å gå gjennom bøttene i den rekkefølgen kategoriene dukket opp første gang i A. Da er ikke kategoriene nødvendigvis sortert. Bøttene må leses ut i kategoriens rekkefølge."
        ]),
        poeng: ["bøttesortering tilpasset oppgaven (6p)", "en annen stabil O(n log n)-sortering gir opptil 4p, og 1p trekkes hvis den ikke er stabil", "en O(n²)-sortering gir opptil 2p"],
        hvorfor: {
          eli5: "<p>Ordene ligger i alfabetisk rekkefølge. Du legger dem i én kasse per tema, alltid bakerst i kassa. Da ligger ordene i hver kasse fortsatt alfabetisk, og du tømmer kassene tilbake én etter én.</p>",
          normal: "<p>Sensor sier oppgaven «løses best med bucket sort», og gir 6 poeng for en rimelig tilpasning. Svaret er nettopp det, og sier både hvorfor det er lineært (N &lt; 100 bøtter) og hvorfor det er stabilt (bakerst inn, forfra ut).</p>",
          teknisk: "<p>Bøttesortering er O(N + n), og her er N en konstant. Stabiliteten gjør at den gamle ordningen, alfabetisk, overlever som sekundær nøkkel innen hver kategori. Det er akkurat den egenskapen (b) bygger på.</p>"
        }
      },
      {
        del: "(b)",
        tekst: hoved("Etter (a) er hver kategori et sammenhengende, alfabetisk stykke av A. Da kan vi binærsøke etter ordet, men bare inne i stykket K[v.category].") +
          "<p><b>Steg for steg:</b></p><ol>" +
          "<li>Slå opp <span class=\"mono\">[low, high] = K[v.category]</span>.</li>" +
          "<li>Kjør binærsøk etter <span class=\"mono\">v.string</span> i A[low..high], i stedet for å starte med low = 0 og high = n − 1.</li>" +
          "<li>Finner binærsøket ordet, finnes v i A. Blir low større enn high, finnes det ikke.</li></ol>" +
          "<p><b>Eksempel:</b> A = arm, hals, tå, banan, kanel, fiolin, sonate (plass 0 til 6), og K[Kropp] = [0, 2].</p>" +
          tabell("Binærsøk i kategorien Kropp", ["Søk etter", "low, high", "Midten", "Hva skjer"], [
            ["tå", "0, 2", "1: hals", "tå kommer etter hals: low ← 2"],
            ["tå", "2, 2", "2: tå", "funnet"],
            ["fot", "0, 2", "1: hals", "fot kommer før hals: high ← 0"],
            ["fot", "0, 0", "0: arm", "fot kommer etter arm: low ← 1"],
            ["fot", "1, 0", "", "low &gt; high: finnes ikke"]
          ]),
        etter: kt("O(log n). Oppslaget i K tar konstant tid, siden det er færre enn 100 kategorier. Stykket har høyst n ord, og binærsøket halverer det i hver runde") + felle([
          "Å søke lineært gjennom stykket eller hele A. Det gir 2 av 4 poeng.",
          "Å binærsøke etter v.string i hele A. A er ikke alfabetisk som helhet (tå står foran banan), så søket kan gå feil vei. Søk bare i stykket fra K.",
          "Å glemme å si hvorfor binærsøk er lov. Det er stabiliteten fra (a) som gjør stykket alfabetisk. Si det."
        ]),
        poeng: ["binærsøk i intervallet fra K med O(log n) (4p)", "en lineær løsning gir 2p"],
        hvorfor: {
          eli5: "<p>Du går rett til riktig tema, og slår opp ordet ved å bla på midten, slik som i en ordbok.</p>",
          normal: "<p>Sensor vil ha binærsøk i O(log n) med low og high fra K[v.category]. Svaret har alle tre delene, og knytter det til stabiliteten fra (a). Lineært søk ville bare gitt 2 poeng.</p>",
          teknisk: "<p>Binærsøk krever at området er sortert på nøkkelen vi søker etter. A[low..high] er sortert på string fordi (a) er stabil og A var sortert på string før. Området har høyst n elementer, så O(log n).</p>"
        }
      }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 3",
      deler: [
        {
          del: "(a)",
          fasit: "<p>Denne oppgaven løses best med bucket sort, og en rimelig gjengiving av bucket sort tilpasset oppgaven gir 6 poeng.</p>",
          kode: {
            name: "EtymologySort", params: "A",
            input: "Et array A med n ordobjekter",
            output: "Et array A med de samme n ordobjektene som er ordnet etter category",
            vardoc: {
              B: "bøttene: en ordnet ordbok fra kategori til liste med ord",
              i: "indeksen vi står på i A",
              n: "antall ordobjekter i A",
              k: "en kategori, nøkkelen til en bøtte i B",
              A: "arrayet med ordobjektene vi sorterer",
              "A[i]": "ordobjektet på plass i",
              "B[k]": "bøtta med ordene i kategori k",
              j: "neste ledige plass i A når vi skriver ordene tilbake",
              x: "et ordobjekt i bøtta B[k]"
            },
            lines: [
              L("B ← ordered dictionary with an empty list as default value", 1),
              L("for i ← 0 to n − 1 do", 1),
              L("k ← A[i].category", 2),
              L("Append A[i] to the list B[k]", 2),
              L("j ← 0", 1),
              L("for k in keys of B do", 1),
              L("for x in B[k] do", 2),
              L("A[j] ← x", 3),
              L("j ← j + 1", 3),
              L("return A", 1)
            ]
          },
          kriterier: "<p>Maksimalt 6 poeng.</p><p>En annen stabil sorteringsalgoritme i O(n · log(n)) gir opptil 4 poeng. Det trekkes 1 poeng dersom algoritmen ikke er stabil. En sorteringsalgoritme i O(n²) gir opp til 2 poeng.</p>"
        },
        {
          del: "(b)",
          fasit: "<p>Siden sorteringen ovenfor er stabil, vil ordene være ordnet alfabetisk innenfor hvert tema, så vi kan bruke binærsøk og gjøre dette i O(log(n)). I stedet for et binærsøk som starter med low = 0 og high = n − 1, så vil vi heller starte med low og high som gitt av K[v.category] og søke etter v.string.</p>",
          kriterier: "<p>Maksimalt 4 poeng.</p><p>Det gis 2 poeng for lineærtidsløsninger.</p>"
        }
      ]
    }
  };

  /* ---------- H2021 2 · Stabilitet (3 poeng) ---------- */
  IN.PERFEKT["H2021-2"] = {
    type: "eksamen",
    svar: [
      {
        del: "(a)",
        tekst: "<p><b>Nei.</b> De to 22-åringene har byttet innbyrdes rekkefølge. Den som lå først (A[3]), ligger nå sist (A[9]), og den som lå sist (A[42]), ligger nå først (A[7]). En stabil sortering beholder rekkefølgen mellom like nøkler.</p>",
        fasitVerdi: "Nei"
      },
      {
        del: "(b)",
        tekst: "<p><b>22.</b> Etter sortering på alder ligger alle med samme alder samlet. A[7] og A[9] er begge 22, så alt mellom dem, også A[8], er 22.</p>",
        fasitVerdi: "22"
      },
      {
        del: "(c)",
        tekst: "<p><b>Bøttesortering (Bucket sort).</b> Alderen er et heltall fra 0 til 100, så vi kan bruke N = 101 bøtter. Det gir O(N + n) = O(n), som slår alle sammenligningsbaserte sorteringer. De kan ikke bli raskere enn O(n log n) i verste fall.</p>",
        fasitVerdi: "Bucket sort"
      }
    ],
    hvorfor: {
      eli5: "<p>To like gamle personer bytter plass, så sorteringen passet ikke på rekkefølgen deres. Den var altså ikke stabil. Alle som er 22 står ved siden av hverandre, så den i midten er også 22. Og når ingen er over 100, kan vi lage én kasse per alder og slippe å sammenligne.</p>",
      normal: "<p>Stabilitet handler bare om elementer med lik nøkkel. Her har de byttet rekkefølge, så svaret er nei. Like nøkler ligger samlet etter sortering, og det gir 22 i (b). Med få mulige heltallsnøkler er bøttesortering lineær, og det er svaret sensor gir.</p>",
      teknisk: "<p>(a) følger direkte av definisjonen: et par med lik nøkkel har snudd. (b) følger av at et sortert array er ikke-synkende, så A[7] = A[9] = 22 gir A[8] = 22. (c): nøkkeldomenet {0, …, 100} er konstant stort, så Bucket sort er O(N + n) = O(n).</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 2",
      deler: [
        { del: "(a)", fasit: "<p>Nei.</p>" },
        { del: "(b)", fasit: "<p>22.</p>" },
        { del: "(c)", fasit: "<p>Bucket sort.</p>" }
      ],
      merknad: "Sensorveiledningen gir bare svarene og ingen poengfordeling for de tre deloppgavene. Oppgaven gir 3 poeng til sammen."
    }
  };
})();
