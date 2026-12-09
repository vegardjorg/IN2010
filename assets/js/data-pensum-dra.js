/* ============================================================
   IN2010 guide · data-pensum-dra.js
   Data til drillen «Pensumalgoritmer: hvor kalles de?» (pensum-dra.js, fanen på pugg.html).
   Én oppgave per løsningsblokk i pensum-kall-data.js (IN.PENSUM_KALL.BLOKKER), ingen andre.
   Koden («Med pensumalgoritme»-varianten) står IKKE her: den lages av tools/lag-pensum-dra.js
   og ligger i data-pensum-dra-kode.js. Her står bare det drillen legger til.

   OPPGAVER: [{
     id, blokk (indeks i BLOKKER), kort, navn, har   (må peke på samme blokk; sjekkes av verktøyet)
     tittel, kilde, tekst: [html, …]   oppgaveteksten ORDRETT. «…» markerer utelatt tekst; hver bit mellom
                                       «…» må stå ordrett i oppgaveteksten (sjekkes av tools/lag-pensum-dra.js)
     felt:  [{ kall: navnet i kall-linja som byttes ut med et tomt felt, riktig: valg-id }]
     valg:  [{ id, kode (navnet slik det står i kallet), hel (fullt navn), tid (kallets kjøretid),
               hvorfor: html  | { "0": html, "1": html } (per felt når oppgaven har flere felt) }]
     riktig: html  hvorfor det riktige valget passer (input, output, hva resultatet brukes til, kjøretid)
     bruk:   html  hva resultatet av kallet brukes til i løsningen (sjekklista)
     lov:    html  hvorfor kallet er lov akkurat her
     steg:   [[bidrag, O(…), forklaring?], …]   kjøretiden steg for steg
     sum:    html  hvordan bidragene legges sammen, og hvilket ledd som dominerer
   }]
   Skrivemåte etter plan/symbolbank.md: bare O, log uten grunntall, «dybde-først søk».
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  if (IN.PENSUM_DRA) return;

  /* Kjøretidene til kallene (samme som listen i pensum-kall-data.js) */
  var TID = {
    lin: "O(|V| + |E|)",
    dij: "O((|V| + |E|) · log(|V|))",
    bf: "O(|V| · |E|)",
    mst: "O(|E| · log(|V|))",
    nlogn: "O(n log n)"
  };
  var FORSIDE = "Eksamensforsiden sier at du kan anta at algoritmer fra pensum er tilgjengelige, med mindre noe annet er spesifisert. Oppgaven sier ikke noe annet.";
  var MOCK_LOV = "Prøveeksamenen følger samme regel som eksamensforsiden fra H2023: algoritmer fra pensum kan kalles, med mindre oppgaven sier noe annet.";

  /* Valg som går igjen. hvorfor fylles inn per oppgave. */
  function v(id, kode, hel, tid, hvorfor) { return { id: id, kode: kode, hel: hel, tid: tid, hvorfor: hvorfor }; }

  var OPPGAVER = [
    /* 0 · H2021 12 */
    { id: "h2021-12", blokk: 0, kort: "H2021-12", navn: "Settleable", har: "DFSVisit(G, v, C)",
      tittel: "Whops!-oppgjør", kilde: "Eksamen IN2010 H2021, oppgave 12",
      tekst: [
        "<p>Du lar G = (V, E), der hver ansatt er representert ved en node v ∈ V, og lar det være en (urettet) kant {u, v} ∈ E mellom to ansatte dersom de ikke har blokkert hverandre på Whops!. For hver ansatt v ∈ V kan du slå opp i en tabell T, der T[v] er et heltall som angir hvor mye v skylder eller har lagt ut totalt. … Du vet at summen av alle tallene i T er nøyaktig 0. …</p>",
        "<p>Du skal gi en algoritme som tar G og T som input og svarer true hvis oppgjøret kan gjøres gjennom Whops!, og false dersom det ikke er mulig.</p>"],
      felt: [{ kall: "DFSVisit", riktig: "dfs" }],
      valg: [
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Topologisk sortering gjelder rettede grafer uten sykler og gir en rekkefølge av alle nodene. G er urettet, og vi trenger ikke en rekkefølge, men mengden av ansatte som kan nås fra v."),
        v("prim", "Prim", "Minimalt spenntre", TID.mst,
          "Prim finner et minimalt spenntre i en vektet, sammenhengende graf. G har ingen vekter og henger ikke nødvendigvis sammen. Det er nettopp delene som henger sammen vi leter etter, og Prim ville dessuten kostet O(|E| · log(|V|)).")
      ],
      riktig: "DFSVisit(G, v, C) legger alle nodene som kan nås fra v, i C. I en urettet graf er det komponenten til v. Oppgjøret går opp akkurat når summen av T er 0 i hver komponent. Et bredde-først søk hadde virket like godt (sensorveiledningen nevner begge).",
      bruk: "C er komponenten til v. Løsningen summerer T over C og svarer false hvis summen ikke er 0.",
      lov: "Forsiden i H2021 hadde ikke setningen om pensumalgoritmer, men sensorveiledningen beskriver selv løsningen som et dybde-først (eller bredde-først) søk fra v. Skriv tydelig hva kallet gir.",
      steg: [
        ["Alle kallene på DFSVisit til sammen", TID.lin, "Hver node havner i nøyaktig én komponent, så hver node og kant behandles i bare ett av søkene."],
        ["Legge C inn i visited, alle rundene til sammen", "O(|V|)", "Hver node legges inn én gang."],
        ["Summere T over C, alle rundene til sammen", "O(|V|)", "Hver node er med i én sum."],
        ["Løkka over V uten søkene", "O(|V|)"]
      ],
      sum: "O(|V| + |E|) + O(|V|) + O(|V|) + O(|V|) = <b>O(|V| + |E|)</b>. Søket dominerer. Merk: det er ikke |V| kall à O(|V| + |E|), fordi søket bare startes fra noder som ikke er besøkt." },

    /* 1 · H2022 8 */
    { id: "h2022-8", blokk: 1, kort: "H2022-8", navn: "GarbageCollect", har: "DFSVisit(G, r, visited)",
      tittel: "Garbage collection", kilde: "Eksamen IN2010 H2022, oppgave 8",
      tekst: [
        "<p>Vi lar en G = (V, E) være en objektgraf, der V representerer alle objektene som er opprettet, og en (rettet) kant fra u til v betyr at objektet u har en referanse til objektet v. I tillegg har vi en mengde R med alle objektene som kan refereres til direkte (typisk objekter som refereres til av programvariabler). … Objektene som skal frigjøres er ikke i R, og kan heller ikke nås fra noe objekt i R.</p>",
        "<p>Anta at du har en prosedyre Free som frigjør et objekt. Du skal gi en prosedyre GarbageCollect som tar en graf G = (V, E) og en mengde R som input, og kaller Free på alle objekter det ikke kan nås fra R.</p>"],
      felt: [{ kall: "DFSVisit", riktig: "dfs" }],
      valg: [
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin),
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter", TID.lin,
          "Komponentene sier hvilke objekter som kan nå hverandre begge veier. Et objekt skal beholdes hvis det kan nås fra R, også når det ikke peker tilbake. Vi trenger nåbarhet én vei, ikke komponenter."),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Objekter kan peke på hverandre i ring, så objektgrafen kan ha sykler, og da feiler topologisk sortering. En rekkefølge sier heller ikke hva som kan nås fra R.")
      ],
      riktig: "DFSVisit(G, r, visited) legger alt som kan nås fra r, i visited. Alle søkene deler visited, så etter løkka er visited nøyaktig objektene som kan nås fra R. Resten frigjøres. Et bredde-først søk virker like godt.",
      bruk: "Etter løkka er visited alt som skal beholdes. Løsningen kaller Free på hver v ∈ V som ikke er i visited.",
      lov: "Sensor godtok kallet: «De kan godt anta at de har DFSVisit tilgjengelig, men må også komme tydelig frem hvorfor de kaller på den, og hva resultatet av kallet er.» (Sensorveiledning IN2010 H2022, oppgave 8)",
      steg: [
        ["Alle kallene på DFSVisit til sammen", TID.lin, "Søkene deler visited, så hver node og kant behandles høyst én gang."],
        ["Løkka over R uten søkene", "O(|R|) ≤ O(|V|)", "Alle objekter i R er også i V."],
        ["Løkka over V med Free", "O(|V|)"]
      ],
      sum: "O(|V| + |E|) + O(|V|) + O(|V|) = <b>O(|V| + |E|)</b>. Med et nytt visited for hvert objekt i R blir det O(|R| · (|V| + |E|)), og sensor trekker to poeng for løsninger tregere enn O(|V| + |E|)." },

    /* 2 · H2023 3 (a) */
    { id: "h2023-3a", blokk: 2, kort: "H2023-3", navn: "FindSortedIndicesOfDuplicate", har: "BinarySearch(A, x)",
      tittel: "Finn duplikatet i et sortert array", kilde: "Eksamen IN2010 H2023, oppgave 3 (a)",
      tekst: [
        "<p>Du er gitt et array A med sammenlignbare elementer. Du får vite at A inneholder nøyaktig ett duplikat. …</p>",
        "<p>Anta at du er gitt et sortert array A, og får vite at x er duplikatet i A. Skriv en effektiv prosedyre som skriver ut de to posisjonene som inneholder x. Oppgi kjøretidskompleksiteten på algoritmen.</p>"],
      felt: [{ kall: "BinarySearch", riktig: "bs" }],
      valg: [
        v("bs", "BinarySearch", "Binærsøk", "O(log n)"),
        v("merge", "MergeSort", "Merge sort", TID.nlogn,
          "A er allerede sortert, så sortering gjør ingenting nyttig. Den koster O(n log n), og den sier ikke hvor x står. Løsningen ville blitt tregere enn et vanlig lineært søk."),
        v("heap", "BuildMinHeap", "Bygg en min-heap", "O(n)",
          "En min-heap gir raskt det minste elementet, ikke posisjonen til x. Å bygge den koster O(n) og flytter elementene, så indeksene i A går tapt.")
      ],
      riktig: "BinarySearch(A, x) bruker at A er sortert og finner en indeks i der A[i] = x på O(log n). Den andre kopien står rett ved siden av, så resten er O(1). Kursets BinarySearch svarer bare true eller false, så skriv at du bruker varianten som gir indeksen.",
      bruk: "i er posisjonen til én av de to kopiene. Løsningen sjekker naboen til venstre og skriver ut de to posisjonene.",
      lov: FORSIDE + " Skriv antagelsen om at binærsøket gir indeksen. Forsiden ber også: «Redgjør for eventuelle antagelser du gjør.»",
      steg: [
        ["BinarySearch(A, x)", "O(log n)", "Halverer søkeområdet i hver runde."],
        ["Sjekke A[i − 1] og skrive ut", "O(1)"]
      ],
      sum: "O(log n) + O(1) = <b>O(log n)</b>. Kallet dominerer. Et lineært søk ville gitt O(n)." },

    /* 3 · H2023 7 (a) */
    { id: "h2023-7a", blokk: 3, kort: "H2023-7", navn: "HasCycleDirected", har: "processed",
      tittel: "Dependency hell: sykliske avhengigheter", kilde: "Eksamen IN2010 H2023, oppgave 7 (a)",
      tekst: [
        "<p>Avhengighetene mellom biblioteker er gitt som en rettet graf G = (V, E), der en node representerer et bibliotek, og hvor det går en kant fra u til v dersom u bruker v som et bibliotek. …</p>",
        "<p>Mer presist sier vi at grafen inneholder en syklisk avhengighet dersom det finnes en sti fra en node v til den samme noden v som består av minst to noder. Skriv en prosedyre som, gitt en rettet graf G = (V, E), returner true dersom grafen inneholder sykliske avhengigheter, og false ellers. Dersom prosedyren din benytter seg av algoritmer kjent fra pensum må du redgjøre kort for hvordan de fungerer.</p>"],
      felt: [{ kall: "StronglyConnectedComponents", riktig: "scc" }],
      valg: [
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter (Kosaraju)", TID.lin),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Topologisk sortering kan også avsløre sykler, men den gir en rekkefølge eller feilen «sykel», ikke komponenter. Linjene under går gjennom komponenter C og ser på |C|. Og pass på: en kant fra en node til seg selv gjør også at TopSort melder sykel, mens oppgaven bare teller sykler med minst to noder."),
        v("bfs", "BFS", "Bredde-først søk", TID.lin,
          "Bredde-først søk fra én node gir hvem som kan nås, og avstanden i antall kanter. Det sier ikke hvilke noder som kan nå hverandre begge veier, og det er det en sykel krever.")
      ],
      riktig: "StronglyConnectedComponents(G) gir mengden av sterkt sammenhengende komponenter. Nodene i en komponent kan nå hverandre begge veier, så en komponent med minst to noder inneholder en sykel med minst to noder. Sensorveiledningen nevner selv denne løsningen.",
      bruk: "components gjennomgås, og løsningen svarer true hvis en komponent har mer enn én node.",
      lov: "Kallet er lov, men akkurat her står det: «Dersom prosedyren din benytter seg av algoritmer kjent fra pensum må du redgjøre kort for hvordan de fungerer.» Skriv derfor et par setninger: ett dybde-først søk gir nodene i synkende ferdigtid, og et nytt dybde-først søk i den omvendte grafen i den rekkefølgen finner komponentene.",
      steg: [
        ["StronglyConnectedComponents(G)", TID.lin, "To dybde-først søk og en omvendt graf."],
        ["Løkka over komponentene", "O(|V|)", "Det finnes høyst |V| komponenter, og |C| er kjent for hver."]
      ],
      sum: "O(|V| + |E|) + O(|V|) = <b>O(|V| + |E|)</b>. Kallet dominerer." },

    /* 4 · H2025 3 (b) */
    { id: "h2025-3b", blokk: 4, kort: "H2025-3", navn: "isCyclicDirected", har: "inDeg[v] ← indegree(v)",
      tittel: "Sykel i en rettet graf", kilde: "Eksamen IN2010 H2025, oppgave 3 (b)",
      tekst: [
        "<p>Anta at grafen G = (V, E) er en rettet graf. Grafen inneholder en sykel hvis det finnes en sti fra en node u tilbake til samme node u. Skriv en prosedyre som avgjør om grafen inneholder en sykel.</p>"],
      felt: [{ kall: "StronglyConnectedComponents", riktig: "scc" }],
      valg: [
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter (Kosaraju)", TID.lin),
        v("bfs", "BFS", "Bredde-først søk", TID.lin,
          "Bredde-først søk fra én node sier hvem som kan nås derfra. Det sier ikke om en node kan nå seg selv igjen, og det gir ingen komponenter C å se på."),
        v("prim", "Prim", "Minimalt spenntre", TID.mst,
          "Prim gjelder urettede, vektede og sammenhengende grafer og gir et minimalt spenntre. G er rettet og har ingen vekter, og et spenntre sier ingenting om rettede sykler.")
      ],
      riktig: "StronglyConnectedComponents(G) gir komponentene. En komponent med minst to noder inneholder en sykel. Her teller også en kant fra en node til seg selv, og en slik node er en komponent alene, så løsningen sjekker de kantene for seg. Topologisk sortering med inngrader er også en god løsning, men da ser koden annerledes ut.",
      bruk: "components gjennomgås: en komponent med mer enn én node betyr sykel. Etterpå sjekkes kanter fra en node til seg selv.",
      lov: FORSIDE,
      steg: [
        ["StronglyConnectedComponents(G)", TID.lin],
        ["Løkka over komponentene", "O(|V|)"],
        ["Løkka over kantene (u = v?)", "O(|E|)"]
      ],
      sum: "O(|V| + |E|) + O(|V|) + O(|E|) = <b>O(|V| + |E|)</b>. Ingen ledd er større enn kallet." },

    /* 5 · H2024 8 (a) */
    { id: "h2024-8a", blokk: 5, kort: "H2024-8", navn: "RoundTrips", har: "StronglyConnectedComponents(G)",
      tittel: "Rundturer", kilde: "Eksamen IN2010 H2024, oppgave 8 (a)",
      tekst: [
        "<p>Grafen som bygges er en rettet graf G = (V, E), der hver node u ∈ V representerer en lokasjon, og en kant (u, v) ∈ E representerer en turvei fra u til v. Ingen noder har en kant til seg selv.</p>",
        "<p>Det viser seg at grafen har en ganske spesiell egenskap: Hver node inngår i makismalt én sykel. Hver sykel representerer en rundtur. Gi en algoritme som finner alle rundturene i grafen, og oppgi kjøretidskompleksiteten. Du kan kalle på algoritmer kjent fra pensum.</p>"],
      felt: [{ kall: "StronglyConnectedComponents", riktig: "scc" }],
      valg: [
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter (Kosaraju)", TID.lin),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Grafen har sykler (det er rundturene vi leter etter), og da feiler topologisk sortering. Den gir dessuten en rekkefølge, ikke grupper av noder."),
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij,
          "Det finnes ingen vekter i (a), og vi trenger ikke avstander. Korteste avstander fra én node sier ikke hvilke noder som ligger på samme sykel, og kallet koster en ekstra log-faktor.")
      ],
      riktig: "StronglyConnectedComponents(G) gir komponentene. Siden hver node er med i høyst én sykel, er hver komponent med flere noder nøyaktig én rundtur. Sensorveiledningens løsning er også bare dette kallet.",
      bruk: "Hver komponent C med |C| > 1 legges til i roundtrips.",
      lov: "Oppgaven sier det selv: «Du kan kalle på algoritmer kjent fra pensum.»",
      steg: [
        ["StronglyConnectedComponents(G)", TID.lin],
        ["Løkka over komponentene", "O(|V|)"]
      ],
      sum: "O(|V| + |E|) + O(|V|) = <b>O(|V| + |E|)</b>." },

    /* 6 · H2024 8 (b) */
    { id: "h2024-8b", blokk: 6, kort: "H2024-8", navn: "BestStart", har: "Dijkstra(Gr, t)",
      tittel: "Beste utfartssted", kilde: "Eksamen IN2010 H2024, oppgave 8 (b)",
      tekst: [
        "<p>Dette blir gitt som en vektfunksjon w, slik at for hver kant (u, v) ∈ E, så angir w(u, v) tidsbruk som et positivt heltall. …</p>",
        "<p>Input er en rettet og vektet graf G = (V, E) med vektfunksjon w, en mengde med utfartssteder U og en node t i reisemålet. Output er noden s ∈ U slik at avstanden mellom s og t er så lav som mulig. Gi en algoritme som effektivt finner utfartsstedet som har lavest avstand til t i reisemålet, og oppgi kjøretidskompleksiteten. Du kan kalle på algoritmer kjent fra pensum.</p>"],
      felt: [{ kall: "Dijkstra", riktig: "dij" }],
      valg: [
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij),
        v("bfs", "BFS", "Bredde-først søk", TID.lin,
          "Bredde-først søk finner korteste vei målt i antall kanter. Her har kantene vekter (tidsbruk), så en vei med få, men lange turveier kan bli valgt feil."),
        v("bf", "BellmanFord", "Bellman-Ford", TID.bf,
          "Bellman-Ford gir riktige avstander, men koster O(|V| · |E|). Vektene er positive, så Dijkstra gjør samme jobben raskere, og oppgaven ber om en effektiv algoritme.")
      ],
      riktig: "Dijkstra(Gr, t) gir korteste avstand fra t til hver node i den omvendte grafen Gr, altså fra hver node til t i G. Vektene er positive, så Dijkstra virker. Ett kall gir avstanden for alle utfartsstedene på én gang. Startnoden er t.",
      bruk: "dist[s] for hver s ∈ U sammenlignes, og utfartsstedet med lavest dist returneres.",
      lov: "Oppgaven sier det selv: «Du kan kalle på algoritmer kjent fra pensum.» Husk å skrive startnoden (her t).",
      steg: [
        ["Snu grafen (ReverseGraph)", "O(|V| + |E|)", "Hver kant snus én gang."],
        ["Dijkstra(Gr, t), ett kall", TID.dij],
        ["Løkka over U", "O(|U|) ≤ O(|V|)"]
      ],
      sum: "O(|V| + |E|) + O((|V| + |E|) · log(|V|)) + O(|V|) = <b>O((|V| + |E|) · log(|V|))</b>. Dijkstra dominerer. Ett Dijkstra-kall fra hver s ∈ U i stedet ville gitt O(|U| · (|V| + |E|) · log(|V|))." },

    /* 7 · H2025 6 (b) */
    { id: "h2025-6b", blokk: 7, kort: "H2025-6", navn: "FindMin", har: "MergeSort(A)",
      tittel: "De k minste med sortering", kilde: "Eksamen IN2010 H2025, oppgave 6 (b)",
      tekst: [
        "<p>Gitt et array A med n sammenlignbare elementer, ønsker vi å finne de k minste elementene i A der 1 ≤ k ≤ n. Skriv en prosedyre som beregner FindMin(A, k) i: … O(n · log(n))</p>"],
      felt: [{ kall: "MergeSort", riktig: "merge" }],
      valg: [
        v("merge", "MergeSort", "Merge sort", TID.nlogn),
        v("quick", "Quicksort", "Quicksort", "O(n²) i verste tilfelle",
          "Quicksort er O(n²) i verste tilfelle. Oppgaven krever O(n · log(n)), og da regner vi med verste tilfelle. Merge sort holder O(n log n) uansett input."),
        v("heap", "BuildMinHeap", "Bygg en min-heap", "O(n)",
          "En min-heap har det minste elementet i roten, men resten ligger ikke sortert. B[0..k − 1] er da ikke de k minste. Med heap må du ta ut ett og ett element, som i deloppgave (c).")
      ],
      riktig: "MergeSort(A) gir et sortert array med de samme n elementene på O(n log n), også i verste tilfelle. Da ligger de k minste først.",
      bruk: "B[0..k − 1], de k første plassene i det sorterte arrayet, returneres.",
      lov: FORSIDE,
      steg: [
        ["MergeSort(A)", TID.nlogn],
        ["Ta ut B[0..k − 1]", "O(k) ≤ O(n)"]
      ],
      sum: "O(n log n) + O(k) = <b>O(n log n)</b>, fordi k ≤ n." },

    /* 8 · H2025 6 (c) */
    { id: "h2025-6c", blokk: 8, kort: "H2025-6", navn: "FindMin", har: "BuildMinHeap(A)",
      tittel: "De k minste med heap", kilde: "Eksamen IN2010 H2025, oppgave 6 (c)",
      tekst: [
        "<p>Gitt et array A med n sammenlignbare elementer, ønsker vi å finne de k minste elementene i A der 1 ≤ k ≤ n. Skriv en prosedyre som beregner FindMin(A, k) i: … O(n + k · log(n))</p>"],
      felt: [{ kall: "BuildMinHeap", riktig: "build" }, { kall: "RemoveMin", riktig: "remove" }],
      valg: [
        v("build", "BuildMinHeap", "Bygg en min-heap", "O(n)",
          { "1": "BuildMinHeap bygger en heap av et array. Her har vi alt heapen H, og vi skal ta ut det minste elementet." }),
        v("remove", "RemoveMin", "Ta ut det minste", "O(log n)",
          { "0": "RemoveMin tar ut fra en heap som alt finnes. A er bare et array, så heapen må bygges først." }),
        v("max", "BuildMaxHeap", "Bygg en max-heap", "O(n)",
          { "0": "En max-heap har det største elementet i roten. Vi skal finne de k minste, så vi trenger en min-heap.",
            "1": "BuildMaxHeap bygger en heap, den tar ikke ut noe. Og vi skal ha de minste, ikke de største." }),
        v("merge", "MergeSort", "Merge sort", TID.nlogn,
          { "0": "Sortering virker, men koster O(n log n). Deloppgaven krever O(n + k · log(n)), og det er bedre når k er liten.",
            "1": "Merge sort sorterer et array. Her skal vi ta ut det minste elementet fra heapen H, ett om gangen." })
      ],
      riktig: "BuildMinHeap(A) bygger en min-heap med de samme elementene på O(n). RemoveMin(H) tar ut det minste elementet på O(log n). k uttak gir de k minste i stigende rekkefølge.",
      bruk: "H er heapen som RemoveMin tar ut fra. Hvert uttak legges i R[i], og R returneres.",
      lov: FORSIDE,
      steg: [
        ["BuildMinHeap(A)", "O(n)", "Bottom-up bygging, raskere enn n innsettinger à O(log n)."],
        ["R ← new Array(k)", "O(k)"],
        ["k kall på RemoveMin(H)", "k · O(log n) = O(k log n)", "Løkka går k ganger, og hvert kall er O(log n)."]
      ],
      sum: "O(n) + O(k) + O(k log n) = <b>O(n + k log n)</b>. Ingen av leddene dominerer alltid: for liten k dominerer O(n), for stor k dominerer O(k log n)." },

    /* 9 · H2025 7 (b) */
    { id: "h2025-7b", blokk: 9, kort: "H2025-7", navn: "CheckConnected", har: "add s to visited",
      tittel: "Kollektivtilbudet: stengte strekninger", kilde: "Eksamen IN2010 H2025, oppgave 7 (b)",
      tekst: [
        "<p>La kollektivtilbudet være representert som en sammenhengende, urettet og vektet graf G = (V, E), der u ∈ V er en holdeplass, en kant {u, v} ∈ E er en strekning og vektfunksjonen w angir reisetid (i minutter) for en strekning. …</p>",
        "<p>Bystyret har vedtatt at det skal bygges nye holdeplasser langs alle strekninger som overstiger k minutter. Under bygningsarbeidet vil det ikke være mulig å reise langs noen av disse strekningene. Skriv en algoritme som tar grafen som representerer det nåværende kollektivtilbudet, samt en grense k, og sjekker om det vil være mulig å reise mellom alle par av holdeplasser under bygningsarbeidet.</p>"],
      felt: [{ kall: "DFSVisit", riktig: "dfs" }],
      valg: [
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin),
        v("prim", "Prim", "Minimalt spenntre", TID.mst,
          "Prim lager et minimalt spenntre og forutsetter at grafen henger sammen. Det er akkurat det vi skal sjekke. Vi trenger bare å vite hvilke holdeplasser som kan nås, og Prim koster O(|E| · log(|V|))."),
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij,
          "Dijkstra regner ut korteste reisetid, som vi ikke trenger. Den ville riktignok vist hvem som kan nås, men koster O((|V| + |E|) · log(|V|)) mot O(|V| + |E|) for et vanlig søk.")
      ],
      riktig: "DFSVisit(Gk, s, visited) legger alle holdeplassene som kan nås fra s uten de stengte strekningene, i visited. Nås alle, kan man reise mellom alle par. Et bredde-først søk virker like godt.",
      bruk: "|visited| sammenlignes med |V|: like store betyr at alle holdeplassene henger sammen.",
      lov: FORSIDE + " Husk å si hvor søket starter (her en vilkårlig holdeplass s).",
      steg: [
        ["Lage Gk uten kantene med w(u, v) > k", "O(|V| + |E|)"],
        ["DFSVisit(Gk, s, visited)", TID.lin],
        ["Sammenligne |visited| og |V|", "O(1)"]
      ],
      sum: "O(|V| + |E|) + O(|V| + |E|) + O(1) = <b>O(|V| + |E|)</b>." },

    /* 10 · H2025 7 (c) */
    { id: "h2025-7c", blokk: 10, kort: "H2025-7", navn: "FindMinimalK", har: "Prim(G)",
      tittel: "Kollektivtilbudet: minste k", kilde: "Eksamen IN2010 H2025, oppgave 7 (c)",
      tekst: [
        "<p>La kollektivtilbudet være representert som en sammenhengende, urettet og vektet graf G = (V, E), der u ∈ V er en holdeplass, en kant {u, v} ∈ E er en strekning og vektfunksjonen w angir reisetid (i minutter) for en strekning. …</p>",
        "<p>Det viser seg at algoritmen fra deloppgave (b) svarer false for k-en bystyret hadde i tankene. Gi en algoritme som bystyret kan bruke til å finne den minste verdien for k som algoritmen fra deloppgave (b) svarer true for.</p>"],
      felt: [{ kall: "Prim", riktig: "prim" }],
      valg: [
        v("prim", "Prim", "Minimalt spenntre", TID.mst),
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij,
          "Dijkstra gir et korteste-vei-tre fra én node, ikke et minimalt spenntre. Den tyngste kanten i et korteste-vei-tre kan være tyngre enn nødvendig, så svaret kan bli for stort."),
        v("bfs", "BFS", "Bredde-først søk", TID.lin,
          "Bredde-først søk ser bort fra vektene. Treet det gir, kan bruke tunge strekninger der lettere finnes, så den tyngste kanten blir ikke den minste k.")
      ],
      riktig: "Prim(G) gir et minimalt spenntre som parents[v]. Et minimalt spenntre minimerer også den tyngste kanten, så den tyngste kanten i treet er den minste k som holder grafen sammen. Kruskal hadde vært like riktig, men gir en mengde kanter i stedet for parents, så koden under måtte vært skrevet litt annerledes.",
      bruk: "Løkka går gjennom parents og finner den største vekten w(parents[v], v). Den er svaret k.",
      lov: FORSIDE,
      steg: [
        ["Prim(G)", TID.mst],
        ["Løkka over V", "O(|V|)"]
      ],
      sum: "O(|E| · log(|V|)) + O(|V|) = <b>O(|E| · log(|V|))</b>. Grafen er sammenhengende, så |V| ≤ |E| + 1 og løkka blir aldri større enn kallet." },

    /* 11 · H2025 7 (d) */
    { id: "h2025-7d", blokk: 11, kort: "H2025-7", navn: "SeparationVertices", har: "Visit(G, r)",
      tittel: "Kollektivtilbudet: garanti ved full stopp", kilde: "Eksamen IN2010 H2025, oppgave 7 (d)",
      tekst: [
        "<p>La kollektivtilbudet være representert som en sammenhengende, urettet og vektet graf G = (V, E), der u ∈ V er en holdeplass … </p>",
        "<p>Bystyret har vedtatt en garanti: dersom det blir full stopp ved en holdeplass, skal det fremdeles være mulig for reisende å nå sin destinasjon via en alternativ rute. Garantien gjelder for alle holdeplasser. Forklar hvordan vi kan bruke en algoritme kjent fra pensum til å sjekke om kollektivtilbudet leverer denne garantien.</p>"],
      felt: [{ kall: "SeparationVertices", riktig: "sep" }],
      valg: [
        v("sep", "SeparationVertices", "Separasjonsnoder", TID.lin),
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter", TID.lin,
          "Sterkt sammenhengende komponenter gjelder rettede grafer. G er urettet og sammenhengende, så hele grafen er én komponent. Det sier ingenting om hva som skjer når en holdeplass stenges."),
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin,
          "Ett søk viser bare at grafen henger sammen nå. For å sjekke hver holdeplass må du fjerne den og søke på nytt, |V| ganger: O(|V| · (|V| + |E|)). Algoritmen for separasjonsnoder gjør alt i ett søk.")
      ],
      riktig: "SeparationVertices(G) gir mengden av alle separasjonsnodene: holdeplasser som deler grafen hvis de fjernes. Ingen separasjonsnoder betyr at grafen henger sammen uansett hvilken holdeplass som stenges. Sensorveiledningen sier det samme.",
      bruk: "Løsningen svarer true akkurat når mengden er tom.",
      lov: "Oppgaven ber selv om det: «Forklar hvordan vi kan bruke en algoritme kjent fra pensum».",
      steg: [
        ["SeparationVertices(G)", TID.lin, "Ett dybde-først søk med depth og low."],
        ["Sjekke |seps| = 0", "O(1)"]
      ],
      sum: "O(|V| + |E|) + O(1) = <b>O(|V| + |E|)</b>." },

    /* 12 · H2025 7 (e) */
    { id: "h2025-7e", blokk: 12, kort: "H2025-7", navn: "BellmanFord", har: "negativ sykel",
      tittel: "Kollektivtilbudet: negative billettpriser", kilde: "Eksamen IN2010 H2025, oppgave 7 (e)",
      tekst: [
        "<p>Før de setter i gang med prosjektet må de forsikre seg om at det ikke er mulig å opptjene seg vilkårlig høye summer i negative billettpriser ved å reise rundt og rundt.</p>",
        "<p>Billettprisen for en strekning er gitt av en vektfunksjon c. En strekning kan være svært trafikkert i én retning, men lite trafikkert i den andre, derfor kan c(u, v) være ulik c(v, u) for en strekning {u, v} ∈ E.</p>",
        "<p>Forklar hvordan vi kan bruke en algoritme kjent fra pensum til å sjekke om det finnes måter å opptjene vilkårlig høye summer i negative billettpriser.</p>"],
      felt: [{ kall: "BellmanFord", riktig: "bf" }],
      valg: [
        v("bf", "BellmanFord", "Bellman-Ford", TID.bf),
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij,
          "Dijkstra forutsetter at ingen vekter er negative. Her er noen billettpriser negative, så Dijkstra kan gi feil avstander, og den melder aldri fra om en negativ sykel."),
        v("prim", "Prim", "Minimalt spenntre", TID.mst,
          "Prim finner et minimalt spenntre i en urettet graf. Gd er rettet med ulik pris i hver retning, og et spenntre har ingen sykler, så det kan ikke avsløre en negativ sykel.")
      ],
      riktig: "BellmanFord(Gd, s) gir korteste avstand fra s, eller feilen «negativ sykel». En negativ sykel betyr at man tjener penger på hver runde. Grafen henger sammen, så alle sykler kan nås fra en vilkårlig startnode s.",
      bruk: "Melder Bellman-Ford en negativ sykel, svarer løsningen true.",
      lov: "Oppgaven ber selv om det: «Forklar hvordan vi kan bruke en algoritme kjent fra pensum». Si hvor algoritmen starter: «Trekk 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra.» (Sensorveiledning IN2010 H2025, oppgave 7 (e))",
      steg: [
        ["Lage Gd med to rettede kanter per strekning", "O(|V| + |E|)", "Gd har 2|E| kanter. Konstanten 2 forsvinner i O."],
        ["BellmanFord(Gd, s)", TID.bf, "|V| − 1 runder over alle kantene, pluss én runde til for å se etter negativ sykel."]
      ],
      sum: "O(|V| + |E|) + O(|V| · |E|) = <b>O(|V| · |E|)</b>. Bellman-Ford dominerer." },

    /* 13 · Prøveeksamen 2026, oppgave 3 (a) */
    { id: "mock-3a", blokk: 13, kort: "MOCK2026-", navn: "Plan", har: "inDeg[v] ← indegree(v)",
      tittel: "Byggeplan med avhengigheter", kilde: "Egenlaget prøveeksamen IN2010 2026, oppgave 3 (a). Ikke en offisiell eksamensoppgave.",
      tekst: [
        "<p>En rettet graf har én node per jobb. En kant u → v betyr at u må fullføres før v kan starte. Grafen kan ha flere komponenter.</p>",
        "<p>(a) Gi en algoritme som enten returnerer en gyldig rekkefølge for alle jobbene eller melder at planen er umulig. Begrunn sykeltesten.</p>"],
      felt: [{ kall: "TopSort", riktig: "topo" }],
      valg: [
        v("topo", "TopSort", "Topologisk sortering", TID.lin),
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin,
          "DFSVisit gir mengden av noder som kan nås fra én node, ikke en rekkefølge. Grafen kan ha flere komponenter, og en mengde sier ikke hvilken jobb som må komme først."),
        v("scc", "StronglyConnectedComponents", "Sterkt sammenhengende komponenter", TID.lin,
          "Komponentene avslører sykler (en komponent med flere noder), men de gir ingen rekkefølge for jobbene. Du måtte i tillegg sortere, så kallet alene løser ikke oppgaven.")
      ],
      riktig: "TopSort(G) gir alle nodene i topologisk rekkefølge, eller feilen «G har en sykel». Sykeltesten: den tar bare ut noder med inngrad 0, og en node på en sykel får aldri inngrad 0.",
      bruk: "order returneres som rekkefølgen. Melder TopSort en sykel, er planen umulig.",
      lov: MOCK_LOV,
      steg: [
        ["TopSort(G)", TID.lin, "Hver node og kant behandles én gang."],
        ["Sjekke feilen og returnere", "O(1)"]
      ],
      sum: "O(|V| + |E|) + O(1) = <b>O(|V| + |E|)</b>." },

    /* 14 · Prøveeksamen 2026, oppgave 6 (b) */
    { id: "mock-6b", blokk: 14, kort: "MOCK2026-", navn: "FindRepeated", har: "MergeSort(copy(A))",
      tittel: "Finn en gjentatt verdi", kilde: "Egenlaget prøveeksamen IN2010 2026, oppgave 6 (b). Ikke en offisiell eksamensoppgave.",
      tekst: [
        "<p>A inneholder n heltall. Du skal returnere en verdi som forekommer minst to ganger, eller null dersom alle verdiene er ulike.</p>",
        "<p>(b) Gi en løsning med O(n log n) tid i verste tilfelle.</p>"],
      felt: [{ kall: "MergeSort", riktig: "merge" }],
      valg: [
        v("merge", "MergeSort", "Merge sort", TID.nlogn),
        v("quick", "Quicksort", "Quicksort", "O(n²) i verste tilfelle",
          "Quicksort er O(n²) i verste tilfelle, og oppgaven krever O(n log n) i verste tilfelle."),
        v("bs", "BinarySearch", "Binærsøk", "O(log n)",
          "Binærsøk forutsetter at arrayet alt er sortert, og det leter etter én gitt verdi. Her vet vi ikke hvilken verdi som går igjen, og A er ikke sortert.")
      ],
      riktig: "MergeSort(copy(A)) gir et sortert array med de samme n elementene på O(n log n), også i verste tilfelle. Etter sorteringen står like verdier ved siden av hverandre. Vi sorterer en kopi, så A ikke endres.",
      bruk: "Løkka sammenligner naboparene B[i − 1] og B[i].",
      lov: MOCK_LOV,
      steg: [
        ["Kopiere A", "O(n)"],
        ["MergeSort", TID.nlogn],
        ["Løkka over naboparene", "O(n)"]
      ],
      sum: "O(n) + O(n log n) + O(n) = <b>O(n log n)</b>. Sorteringen dominerer." },

    /* 15 · Prøveeksamen 2026, oppgave 7 (a) */
    { id: "mock-7a", blokk: 15, kort: "MOCK2026-", navn: "AllReachable", har: "DFS(",
      tittel: "Beredskapsnettet", kilde: "Egenlaget prøveeksamen IN2010 2026, oppgave 7 (a). Ikke en offisiell eksamensoppgave.",
      tekst: [
        "<p>Beredskapssentraler og veier er en sammenhengende, urettet graf G med positive kjøretider w. En vei med w > k stenges.</p>",
        "<p>(a) Avgjør om alle sentralene fortsatt kan nå hverandre etter stengingen.</p>"],
      felt: [{ kall: "DFSVisit", riktig: "dfs" }],
      valg: [
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Topologisk sortering gjelder rettede grafer uten sykler. G er urettet, og vi trenger ikke en rekkefølge, bare hvilke sentraler som kan nås."),
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij,
          "Dijkstra regner ut korteste kjøretid, som vi ikke trenger. Den ville vist hvem som kan nås, men koster O((|V| + |E|) · log(|V|)) mot O(|V| + |E|) for et vanlig søk.")
      ],
      riktig: "DFSVisit(Gk, start, Reached) legger alle sentralene som kan nås fra start uten de stengte veiene, i Reached. Nås alle, henger nettet fortsatt sammen. Et bredde-først søk virker like godt.",
      bruk: "|Reached| sammenlignes med |V|.",
      lov: MOCK_LOV + " Husk å si hvor søket starter.",
      steg: [
        ["Lage Gk uten veiene med w > k", "O(|V| + |E|)"],
        ["DFSVisit(Gk, start, Reached)", TID.lin],
        ["Sammenligne |Reached| og |V|", "O(1)"]
      ],
      sum: "O(|V| + |E|) + O(|V| + |E|) + O(1) = <b>O(|V| + |E|)</b>." },

    /* 16 · Prøveeksamen 2026, oppgave 7 (b), alternativ tur-retur */
    { id: "mock-7-turretur-b", blokk: 16, kort: "MOCK2026-", navn: "RoundTripCosts", har: "Dijkstra(G, s)",
      tittel: "Tur-retur fra depotet", kilde: "Egenlaget prøveeksamen IN2010 2026, oppgave 7 (b), alternativet «Tur-retur fra depotet». Ikke en offisiell eksamensoppgave.",
      tekst: [
        "<p>Et veinett er en rettet graf med ikke-negative kantvekter og nabolister. Et depot s skal sende en bil til en stasjon v og få bilen tilbake. Ut- og hjemveien kan være forskjellige. …</p>",
        "<p>(b) Gi en effektiv algoritme for billigste tur-retur-kostnad til alle noder. Begrunn hvorfor en omvendt graf kan brukes.</p>"],
      felt: [{ kall: "Dijkstra", riktig: "dij" }, { kall: "Dijkstra", riktig: "dij" }],
      valg: [
        v("dij", "Dijkstra", "Korteste vei med vekter", TID.dij),
        v("bfs", "BFS", "Bredde-først søk", TID.lin,
          "Bredde-først søk finner korteste vei målt i antall kanter. Veiene har vekter, så en vei med få, men dyre kanter kan bli valgt feil."),
        v("bf", "BellmanFord", "Bellman-Ford", TID.bf,
          "Bellman-Ford gir riktige avstander, men koster O(|V| · |E|). Vektene er ikke-negative, så Dijkstra gjør samme jobben raskere, og oppgaven ber om en effektiv algoritme.")
      ],
      riktig: "Dijkstra(G, s) gir korteste avstand ut fra depotet til hver v. Dijkstra(ReverseGraph(G), s) gir korteste avstand fra s i den omvendte grafen, som er veien hjem fra v til s i G. Vektene er ikke-negative, så Dijkstra virker. Startnoden er s i begge kallene.",
      bruk: "C[v] = d[v] + r[v], eller ∞ hvis en av veiene mangler.",
      lov: MOCK_LOV + " Skriv startnoden (s) i begge kallene.",
      steg: [
        ["Dijkstra(G, s)", TID.dij],
        ["Snu grafen (ReverseGraph)", "O(|V| + |E|)"],
        ["Dijkstra(ReverseGraph(G), s)", TID.dij],
        ["Løkka over V", "O(|V|)"]
      ],
      sum: "2 · O((|V| + |E|) · log(|V|)) + O(|V| + |E|) + O(|V|) = <b>O((|V| + |E|) · log(|V|))</b>. To kall er en konstant faktor, som forsvinner i O." },

    /* 17 · Prøveeksamen 2026, oppgave 7 (b), alternativ startsteder */
    { id: "mock-7-startsteder-b", blokk: 17, kort: "MOCK2026-", navn: "Starts", har: "Kosaraju(G)",
      tittel: "Startstasjoner i et rettet nett", kilde: "Egenlaget prøveeksamen IN2010 2026, oppgave 7 (b), alternativet «Startstasjoner i et rettet nett». Ikke en offisiell eksamensoppgave.",
      tekst: [
        "<p>En rettet graf beskriver hvilke stasjoner man kan kjøre mellom. Vi kan plassere startbiler på utvalgte stasjoner. Hver stasjon skal kunne nås fra minst én startbil. Kantvekter er irrelevante.</p>",
        "<p>(b) Utform en algoritme som finner et minste antall startbiler, og hvor de kan plasseres. Beskriv også hvordan SCC-ene kan finnes.</p>"],
      felt: [{ kall: "Kosaraju", riktig: "scc" }],
      valg: [
        v("scc", "Kosaraju", "Sterkt sammenhengende komponenter", TID.lin),
        v("topo", "TopSort", "Topologisk sortering", TID.lin,
          "Nettet kan ha sykler (a → b og b → a), og da feiler topologisk sortering. Den gir dessuten en rekkefølge, ikke et komponentnummer for hver stasjon."),
        v("dfs", "DFSVisit", "Dybde-først søk fra én node", TID.lin,
          "DFSVisit gir hvem som kan nås fra én stasjon, ikke komp[v] for alle. Ett søk fra hver stasjon ville kostet O(|V| · (|V| + |E|)).")
      ],
      riktig: "Kosaraju(G) gir comp[v], nummeret på den sterkt sammenhengende komponenten til v. Inne i en komponent når alle hverandre, så én startbil per komponent uten innkommende kant fra en annen komponent holder.",
      bruk: "comp brukes til å se hvilke kanter som går mellom ulike komponenter, og til å finne komponentene uten innkommende kant.",
      lov: MOCK_LOV + " Oppgaven ber deg likevel beskrive hvordan komponentene finnes: ett dybde-først søk gir ferdigrekkefølgen, og et nytt i den omvendte grafen i synkende ferdigtid finner komponentene.",
      steg: [
        ["Kosaraju(G)", TID.lin],
        ["Nullstille hasIncoming for hver komponent", "O(|V|)", "Høyst |V| komponenter."],
        ["Løkka over kantene", "O(|E|)"],
        ["Velge én representant per kildekomponent", "O(|V|)"]
      ],
      sum: "O(|V| + |E|) + O(|V|) + O(|E|) + O(|V|) = <b>O(|V| + |E|)</b>." }
  ];

  IN.PENSUM_DRA = { OPPGAVER: OPPGAVER };
})();
