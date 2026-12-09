/* ============================================================
   IN2010 guide · pensum-kall-data.js
   Data til pensum-kall.js: regelen om pensumalgoritmer på eksamen (med ordrette sitater fra
   eksamensforsiden og sensorveiledningene) og løsningsblokkene som får bryteren
   «Uten pensumalgoritme / Med pensumalgoritme».

   BLOKKER: [{
     kort:    nøkkelen til eksamenskortet (data-key), sammenlignes med startsWith
     navn:    prosedyrenavnet i løsningen, har: tekst som må stå i koden (skiller like navn)
     start:   "med" | "uten"  variant som vises først (den som ligner løsningen slik den var)
     algos:   pensumalgoritmene blokka bruker (navn til infoboksen)
     med:     variant med kall. { linjer: [[innrykk, kode, tips?], …] } eller { erstatt: { "kode": [[kode, tips?], …] } }
              (erstatt endrer løsningens egne linjer; alt annet beholdes med sine linjetips)
     uten:    variant uten kall. Som med, eller { fraMed: true } (med uten kommentarene), pluss
              tillegg: ["nøkkel i IN.algos", …] (pensumalgoritmen skrevet ut som egen prosedyre) og
              egne: [{ name, params, lines: [[innrykk, kode, tips?], …] }]. null: ingen bryter, bare infoboks.
     hva, kjoretid, merk (html), side (siden med den grønne boksen)
   }]
   Kall-linjene har kommentaren «// input: …; output: …». Tipsene på linjene vises som linjetips
   (pc-linjetips.js) i fanen «Løsning». Skrivemåten følger plan/symbolbank.md: bare O-notasjon.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  if (IN.PENSUM_KALL) return;

  /* ---------- Regelen, ordrett med kilde ---------- */
  var FORSIDE = {
    sitat: "Du kan anta at du har algoritmer og datastrukturer kjent fra pensum tilgjengelig, med mindre noe annet er spesifisert.",
    kilde: "Eksamensforsiden IN2010 H2023, H2024 og H2025, under «Kommentarer og tips»"
  };
  var SENSOR = [
    { sitat: "De kan godt anta at de har DFSVisit tilgjengelig, men må også komme tydelig frem hvorfor de kaller på den, og hva resultatet av kallet er.",
      kilde: "Sensorveiledning IN2010 H2022, oppgave 8 (Garbage collection)" },
    { sitat: "Trekk 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra.",
      kilde: "Sensorveiledning IN2010 H2025, oppgave 7 (e), om kallet på BellmanFord" }
  ];
  var UNNTAK = [
    { sitat: "Prosedyren skal ikke inneholde kall på sorteringsalgoritmer.",
      kilde: "Eksamen IN2010 H2024, oppgave 3 (a)",
      tekst: "Her er kall på sortering forbudt, så du må skrive sorteringen selv." },
    { sitat: "Dersom prosedyren din benytter seg av algoritmer kjent fra pensum må du redgjøre kort for hvordan de fungerer.",
      kilde: "Eksamen IN2010 H2023, oppgave 7 (a)",
      tekst: "Her er kallet lov, men du må i tillegg forklare kort hvordan algoritmen virker." },
    { tekst: "Ber oppgaven deg skrive selve algoritmen (for eksempel innsetting i en heap, H2023 oppgave 2), er det den du skal skrive. Da hjelper det ikke å kalle den." }
  ];
  var EKSEMPEL = {
    linje: "dist ← Dijkstra(G, s)  // input: vektet graf G uten negative vekter, startnode s; output: dist[v] = korteste avstand fra s til v",
    kjoretid: "Kallet koster O((|V| + |E|) · log(|V|)), og den kostnaden skal med i kjøretiden for hele løsningen."
  };

  /* ---------- Pensumalgoritmene (guidens oversikt, ikke en offisiell liste) ---------- */
  var LISTE = [
    { id: "grafer", tittel: "Grafer", side: "06-grafer.html", algos: [
      ["Dybde-først søk (DFS, DFSVisit)", "O(|V| + |E|)"],
      ["Bredde-først søk (BFS)", "O(|V| + |E|)"],
      ["Topologisk sortering (TopSort)", "O(|V| + |E|)"],
      ["Dijkstra", "O((|V| + |E|) · log(|V|))"],
      ["Bellman-Ford", "O(|V| · |E|)"],
      ["Prim", "O(|E| · log(|V|))"],
      ["Kruskal", "O(|E| · log(|V|))"],
      ["Sterkt sammenhengende komponenter (Kosaraju)", "O(|V| + |E|)"],
      ["Separasjonsnoder og 2-sammenheng", "O(|V| + |E|)"]
    ] },
    { id: "sortering", tittel: "Sortering", side: "01-sortering.html", algos: [
      ["Bubble sort, Selection sort, Insertion sort", "O(n²)"],
      ["Merge sort", "O(n log n)"],
      ["Heapsort", "O(n log n)"],
      ["Quicksort", "O(n²) i verste tilfelle, typisk O(n log n)"],
      ["Bucket sort", "O(N + n)"],
      ["Radix sort", "O(d · (N + n))"]
    ] },
    { id: "sok", tittel: "Søk", side: "02-sok.html", algos: [
      ["Binærsøk (BinarySearch) i et sortert array", "O(log n)"]
    ] },
    { id: "heap", tittel: "Heap og prioritetskø", side: "03-heap.html", algos: [
      ["Insert og RemoveMin", "O(log n)"],
      ["BuildMinHeap og BuildMaxHeap", "O(n)"]
    ] },
    { id: "traer", tittel: "Trær og hashing", side: "04-traer.html", algos: [
      ["Søk, innsetting og sletting i binære søketrær", "O(h), der h er høyden"],
      ["Det samme i AVL-trær", "O(log n)"],
      ["Huffman", "O(n log n)"],
      ["Oppslag og innsetting i hashmap og hashset", "forventet O(1)"]
    ] }
  ];
  var IKKE_PENSUM = "Floyd-Warshall og Tarjan er ikke en del av kurset. Bruker du en algoritme som ikke er pensum, må du skrive den ut selv.";

  /* ---------- Hjelpeprosedyrer som ikke finnes i IN.algos ---------- */
  var REVERSE = { name: "ReverseGraph", params: "G", lines: [
    [1, "Er ← empty set", "Kantene i den omvendte grafen. Den starter tom."],
    [1, "for (u, v) ∈ E do", "Gå gjennom alle kantene én gang."],
    [2, "add (v, u) to Er with the same weight as (u, v)", "Snu kanten og behold vekten: en vei fra v til s i G blir en vei fra s til v i den omvendte grafen, like lang."],
    [1, "return (V, Er)", "Samme noder, alle kantene snudd. O(|V| + |E|)."]
  ] };

  /* ---------- Tips til kall-linjene (linjetips) ---------- */
  var T = {
    dfsVisit: "Kall på DFSVisit fra pensum i stedet for å skrive søket selv. Kommentaren sier hva kallet tar inn og hva det gir tilbake.",
    dijkstra: "Kall på Dijkstra fra pensum. Kommentaren sier hva den tar inn og gir tilbake. Ingen vekter er negative, så Dijkstra virker.",
    scc: "Kall på algoritmen for sterkt sammenhengende komponenter fra pensum (Kosaraju). Kommentaren sier hva den tar inn og gir tilbake. O(|V| + |E|).",
    mergeSort: "Kall på Merge sort fra pensum. Den er O(n log n) også i verste tilfelle.",
    prim: "Kall på Prim fra pensum. Kommentaren sier hva den tar inn og gir tilbake. O(|E| · log(|V|)).",
    binarySearch: "Kall på binærsøk fra pensum, O(log n). Kursets BinarySearch svarer bare true eller false, så kommentaren sier at vi bruker varianten som gir indeksen.",
    buildHeap: "Kall på BuildMinHeap fra pensum. Den bygger heapen på O(n), raskere enn n innsettinger.",
    removeMin: "Kall på RemoveMin fra pensum: tar ut det minste elementet på O(log n).",
    topSort: "Kall på topologisk sortering fra pensum. Kommentaren sier hva den gir tilbake, også når grafen har en sykel.",
    sep: "Kall på kursets algoritme for separasjonsnoder. Kommentaren sier hva den tar inn og gir tilbake. O(|V| + |E|).",
    bellmanFord: "Kall på Bellman-Ford fra pensum, med startnoden oppgitt. Sensor trakk ett poeng når startnoden manglet."
  };

  /* ---------- Løsningsblokkene ---------- */
  var BLOKKER = [
    /* H2021 12 · Whops!-oppgjør */
    { kort: "H2021-12", navn: "Settleable", har: "DFSVisit(G, v, C)", start: "med", algos: ["DFSVisit"], side: "06-grafer.html",
      med: { erstatt: { "DFSVisit(G, v, C)": [["DFSVisit(G, v, C)  // input: graf G, startnode v, tom mengde C; output: C inneholder alle noder som kan nås fra v, altså komponenten til v", T.dfsVisit + " Her samler kallet komponenten til v i C."]] } },
      uten: { tillegg: ["dfsVisit"] },
      hva: "Kallet på DFSVisit samler én sammenhengende komponent. Du trenger ikke skrive dybde-først søket selv, bare si hva kallet gir: alle nodene som kan nås fra v.",
      kjoretid: "O(|V| + |E|) i begge variantene. Hver node havner i nøyaktig én komponent, så alle kallene på DFSVisit koster O(|V| + |E|) til sammen.",
      merk: "Forsiden i H2021 hadde ikke setningen om pensumalgoritmer. Den kom fra H2023. Sensorveiledningen for H2021 beskriver selv løsningen som et dybde-først (eller bredde-først) søk fra v." },

    /* H2022 8 · Garbage collection */
    { kort: "H2022-8", navn: "GarbageCollect", har: "DFSVisit(G, r, visited)", start: "med", algos: ["DFSVisit"], side: "06-grafer.html",
      med: { erstatt: { "DFSVisit(G, r, visited)": [["DFSVisit(G, r, visited)  // input: objektgraf G, startnode r, mengden visited; output: alt som kan nås fra r, er lagt i visited", T.dfsVisit + " Alle søkene deler visited, så ingen node besøkes to ganger."]] } },
      uten: { tillegg: ["dfsVisit"] },
      hva: "Kallet på DFSVisit merker alt som kan nås fra r. Etter løkka er visited nøyaktig de objektene som skal beholdes.",
      kjoretid: "O(|V| + |E|) i begge variantene. Søkene deler visited, så hver node og kant behandles høyst én gang.",
      merk: "Sensor godtok kallet allerede i H2022, men stilte et krav: «De kan godt anta at de har DFSVisit tilgjengelig, men må også komme tydelig frem hvorfor de kaller på den, og hva resultatet av kallet er.» (Sensorveiledning IN2010 H2022, oppgave 8). Kommentaren på kall-linja dekker akkurat det." },

    /* H2023 3 (a) · Finn duplikat i sortert array */
    { kort: "H2023-3", navn: "FindSortedIndicesOfDuplicate", har: "BinarySearch(A, x)", start: "med", algos: ["BinarySearch"], side: "02-sok.html",
      med: { erstatt: { "i ← BinarySearch(A, x)": [["i ← BinarySearch(A, x)  // input: sortert array A, element x; output: en indeks i der A[i] = x (varianten som gir indeksen)", T.binarySearch]] } },
      uten: { tillegg: ["binarySearch"] },
      hva: "Binærsøk finner én av de to kopiene av x på O(log n). Resten av løsningen sjekker bare naboene.",
      kjoretid: "O(log n) i begge variantene: binærsøket er O(log n), og resten er O(1).",
      merk: "Kursets BinarySearch svarer bare true eller false. Her trenger vi indeksen, så det må stå som en antagelse, slik kommentaren gjør. Forsiden ber deg også: «Redgjør for eventuelle antagelser du gjør.» (Eksamensforsiden IN2010 H2023)" },

    /* H2023 7 (a) · Dependency hell */
    { kort: "H2023-7", navn: "HasCycleDirected", har: "processed", start: "uten", algos: ["Sterkt sammenhengende komponenter"], side: "06-grafer.html",
      med: { linjer: [
        [1, "components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G", T.scc],
        [1, "for C ∈ components do", "Se på komponentene én og én."],
        [2, "if |C| > 1 then return true", "Nodene i en komponent kan nå hverandre begge veier. Har den minst to noder, finnes det en sykel gjennom dem, og den består av minst to noder, slik oppgaven krever."],
        [1, "return false", "Alle komponentene har bare én node, så det finnes ingen sykel med minst to noder."]
      ] },
      uten: { orig: true },
      hva: "«Uten»-varianten er løsningen med topologisk sortering skrevet ut. «Med»-varianten kaller i stedet algoritmen for sterkt sammenhengende komponenter. Sensorveiledningen nevner den selv: «En annen mulighet er å finne de sterkt sammenhengende komponentene av grafen, og sjekke om det finnes komponenter av størrelse større enn én.»",
      kjoretid: "O(|V| + |E|) i begge variantene. Komponentene finnes på O(|V| + |E|), og løkka går gjennom hver node én gang.",
      merk: "Akkurat denne deloppgaven har et unntak: «Dersom prosedyren din benytter seg av algoritmer kjent fra pensum må du redgjøre kort for hvordan de fungerer.» (Eksamen IN2010 H2023, oppgave 7 (a)). Kallet er lov, men skriv også et par setninger om hvordan komponentene finnes: et dybde-først søk som gir nodene i synkende ferdigtid, og et nytt dybde-først søk i den omvendte grafen i den rekkefølgen." },

    /* H2025 3 (b) · Sykel i rettet graf */
    { kort: "H2025-3", navn: "isCyclicDirected", har: "inDeg[v] ← indegree(v)", start: "uten", algos: ["Sterkt sammenhengende komponenter"], side: "06-grafer.html",
      med: { linjer: [
        [1, "components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G", T.scc],
        [1, "for C ∈ components do", "Se på komponentene én og én."],
        [2, "if |C| > 1 then return true", "Nodene i en komponent med minst to noder kan nå hverandre begge veier, så det finnes en sykel."],
        [1, "for (u, v) ∈ E do", "Gå gjennom alle kantene én gang."],
        [2, "if u = v then return true", "En kant fra en node til seg selv er også en sykel her (en sti fra u tilbake til u). En slik node er en komponent alene, så komponentene viser den ikke."],
        [1, "return false", "Ingen komponent med flere noder og ingen kant til seg selv: grafen har ingen sykel."]
      ] },
      uten: { orig: true },
      hva: "«Uten»-varianten er topologisk sortering med inngrader, skrevet ut. «Med»-varianten kaller algoritmen for sterkt sammenhengende komponenter og sjekker i tillegg kanter fra en node til seg selv, fordi oppgaven regner dem som sykler.",
      kjoretid: "O(|V| + |E|) i begge variantene: komponentene på O(|V| + |E|), og så én runde over nodene og én over kantene." },

    /* H2024 8 (a) · Rundturer */
    { kort: "H2024-8", navn: "RoundTrips", har: "StronglyConnectedComponents(G)", start: "med", algos: ["Sterkt sammenhengende komponenter"], side: "06-grafer.html",
      med: { erstatt: { "for C ∈ StronglyConnectedComponents(G) do": [
        ["components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G", T.scc + " Hver node er med i høyst én sykel, så en komponent med flere noder er nøyaktig én rundtur."],
        ["for C ∈ components do", "Se på komponentene én og én."]] } },
      uten: null,
      hva: "Hele løsningen er ett kall på algoritmen for sterkt sammenhengende komponenter. Sensorveiledningens egen løsning er også bare kallet: «components ← StronglyConnectedComponents(G)».",
      kjoretid: "O(|V| + |E|), samme som å finne komponentene.",
      utenGrunn: "Her viser vi ingen «uten»-variant. Algoritmen for komponentene består av to dybde-først søk og en omvendt graf, og oppgaven sier selv: «Du kan kalle på algoritmer kjent fra pensum.» (Eksamen IN2010 H2024, oppgave 8 (a))." },

    /* H2024 8 (b) · Beste utfartssted */
    { kort: "H2024-8", navn: "BestStart", har: "Dijkstra(Gr, t)", start: "med", algos: ["Dijkstra"], side: "06-grafer.html",
      med: { erstatt: { "dist ← Dijkstra(Gr, t)": [["dist ← Dijkstra(Gr, t)  // input: vektet graf Gr uten negative vekter, startnode t; output: dist[v] = korteste avstand fra t til v i Gr", T.dijkstra + " Én kjøring fra t i den omvendte grafen gir avstanden fra hver s til t."]] } },
      uten: { tillegg: ["dijkstra"], egne: [REVERSE] },
      hva: "Kallet på Dijkstra fra t i den omvendte grafen gir avstanden fra hvert utfartssted til t på én gang. Det er dette sensorveiledningen også gjør: «dist ← Dijkstra(Gr, t)».",
      kjoretid: "O((|V| + |E|) · log(|V|)) i begge variantene: Dijkstra én gang, pluss O(|V| + |E|) for å snu grafen og O(|U|) for løkka." },

    /* H2025 6 (b) · Finn k minste med sortering */
    { kort: "H2025-6", navn: "FindMin", har: "MergeSort(A)", start: "med", algos: ["Merge sort"], side: "01-sortering.html",
      med: { erstatt: { "B ← MergeSort(A)": [["B ← MergeSort(A)  // input: array A med n elementer; output: et sortert array med de samme n elementene", T.mergeSort]] } },
      uten: { tillegg: ["mergeSort", "merge"] },
      hva: "Etter sorteringen ligger de k minste først. Merge sort er pensum, så du kan kalle den.",
      kjoretid: "O(n log n) i begge variantene: sorteringen er O(n log n), og å ta ut de k første er O(k)." },

    /* H2025 6 (c) · Finn k minste med heap */
    { kort: "H2025-6", navn: "FindMin", har: "BuildMinHeap(A)", start: "med", algos: ["BuildMinHeap", "RemoveMin"], side: "03-heap.html",
      med: { erstatt: {
        "H ← BuildMinHeap(A)": [["H ← BuildMinHeap(A)  // input: array A med n elementer; output: en min-heap H med de samme elementene", T.buildHeap]],
        "R[i] ← removeMin(H)": [["R[i] ← RemoveMin(H)  // input: min-heap H; output: det minste elementet i H, som tas ut av heapen", T.removeMin]] } },
      uten: { erstatt: {
        "H ← BuildMinHeap(A)": [["H ← A", "Vi bygger heapen rett i arrayet."], ["BuildMinHeap(H, n)", "Hjelpeprosedyren under gjør H om til en min-heap på O(n)."]],
        "R[i] ← removeMin(H)": [["R[i] ← RemoveMin(H)", "Hjelpeprosedyren under tar ut det minste elementet på O(log n)."]] },
        tillegg: ["buildMinHeap", "bubbleDownMin", "removeMin"] },
      hva: "BuildMinHeap og RemoveMin er pensum. Med dem er løsningen tre linjer.",
      kjoretid: "O(n + k log n) i begge variantene: O(n) for å bygge heapen og O(log n) for hvert av de k uttakene." },

    /* H2025 7 (b) · Kollektivtilbudet: sammenhengende uten lange strekninger */
    { kort: "H2025-7", navn: "CheckConnected", har: "add s to visited", start: "uten", algos: ["DFSVisit"], side: "06-grafer.html",
      med: { linjer: [
        [1, "Gk ← G with only the edges where w(u, v) ≤ k", "Strekningene over k minutter er stengt, så vi lager grafen uten dem. Det tar O(|V| + |E|)."],
        [1, "s ← an arbitrary node in V", "Grafen skal henge sammen, så vi kan starte hvor som helst."],
        [1, "visited ← empty set", "Her havner alle holdeplassene søket når."],
        [1, "DFSVisit(Gk, s, visited)  // input: graf Gk, startnode s, tom mengde visited; output: visited inneholder alle holdeplasser som kan nås fra s", T.dfsVisit],
        [1, "return |visited| = |V|", "Nås alle holdeplassene uten de stengte strekningene, kan man reise mellom alle par."]
      ] },
      uten: { orig: true },
      hva: "«Uten»-varianten skriver dybde-først søket ut med en stakk og hopper over kanter med vekt over k. «Med»-varianten lager først grafen uten de stengte strekningene og kaller DFSVisit på den.",
      kjoretid: "O(|V| + |E|) i begge variantene. Å lage Gk er O(|V| + |E|), og søket er O(|V| + |E|)." },

    /* H2025 7 (c) · Minste k */
    { kort: "H2025-7", navn: "FindMinimalK", har: "Prim(G)", start: "med", algos: ["Prim"], side: "06-grafer.html",
      med: { erstatt: { "parents ← Prim(G)": [["parents ← Prim(G)  // input: sammenhengende, vektet, urettet graf G; output: parents[v] = forelderen til v i et minimalt spenntre (null for roten)", T.prim + " Den tyngste kanten i treet er svaret."]] } },
      uten: { tillegg: ["prim"] },
      hva: "Kallet på Prim gir et minimalt spenntre. Den tyngste kanten i treet er den minste k som holder grafen sammen.",
      kjoretid: "O(|E| · log(|V|)) i begge variantene: Prim, pluss O(|V|) for løkka." },

    /* H2025 7 (d) · Garanti ved full stopp: 2-sammenheng */
    { kort: "H2025-7", navn: "SeparationVertices", har: "Visit(G, r)", start: "uten", algos: ["Separasjonsnoder"], side: "06-grafer.html",
      med: { navn: "IsBiconnected", params: "G", input: "En sammenhengende, urettet graf G = (V, E)", output: "true hvis grafen fortsatt henger sammen når én vilkårlig node fjernes", linjer: [
        [1, "seps ← SeparationVertices(G)  // input: sammenhengende, urettet graf G; output: mengden av alle separasjonsnodene i G", T.sep],
        [1, "return |seps| = 0", "Uten separasjonsnoder holder grafen sammen uansett hvilken holdeplass som stenges. Da holder garantien."]
      ] },
      uten: { fraMed: true, tillegg: ["sepVertices", "sepVisit"] },
      hva: "Oppgaven spør hvordan vi kan bruke en algoritme kjent fra pensum. Sensorveiledningen svarer: «Fra pensum kjenner vi en algoritme som finner alle separasjonsnoder i lineær tid, og algoritmen IsBiconnected sjekker at det ikke finnes noen separasjonsnoder i grafen.» «Med»-varianten er nettopp det kallet. «Uten»-varianten skriver algoritmen ut.",
      kjoretid: "O(|V| + |E|) i begge variantene: ett dybde-først søk med depth og low." },

    /* H2025 7 (e) · Negative billettpriser */
    { kort: "H2025-7", navn: "BellmanFord", har: "negativ sykel", start: "uten", algos: ["Bellman-Ford"], side: "06-grafer.html",
      med: { navn: "HasNegativeCycle", params: "G, c", input: "En sammenhengende, urettet graf G = (V, E) med billettpriser c(u, v) for hver retning", output: "true hvis det går an å tjene vilkårlig mye ved å reise rundt og rundt", linjer: [
        [1, "Gd ← G with each {u, v} ∈ E as the two edges (u, v) and (v, u), with w(u, v) = c(u, v)", "Prisen kan være ulik i de to retningene, så hver strekning blir to rettede kanter med hver sin vekt."],
        [1, "s ← an arbitrary node in V", "Grafen henger sammen, så alle sykler kan nås fra en vilkårlig startnode."],
        [1, "dist ← BellmanFord(Gd, s)  // input: rettet graf Gd med vekter w, startnode s; output: korteste avstand fra s til hver node, eller feilen «negativ sykel»", T.bellmanFord],
        [1, "if BellmanFord gave the error \"negativ sykel\" then return true", "En negativ sykel betyr at hver runde rundt den gir penger tilbake."],
        [1, "return false", "Ingen negativ sykel: man kan ikke tjene vilkårlig mye."]
      ] },
      uten: { fraMed: true, tillegg: ["bellmanFord"] },
      hva: "Oppgaven spør hvordan vi kan bruke en algoritme kjent fra pensum. «Med»-varianten kaller Bellman-Ford og leser av om den melder en negativ sykel. «Uten»-varianten skriver Bellman-Ford ut.",
      kjoretid: "O(|V| · |E|) i begge variantene: O(|V| + |E|) for å lage Gd, og O(|V| · |E|) for Bellman-Ford.",
      merk: "Kallet må si hvor søket starter: «Trekk 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra.» (Sensorveiledning IN2010 H2025, oppgave 7 (e))." },

    /* Prøveeksamen 2026 · jobbplan med sykeltest */
    { kort: "MOCK2026-", navn: "Plan", har: "inDeg[v] ← indegree(v)", start: "uten", algos: ["Topologisk sortering"], side: "06-grafer.html",
      med: { linjer: [
        [1, "order ← TopSort(G)  // input: rettet graf G; output: alle nodene i topologisk rekkefølge, eller feilen «G har en sykel»", T.topSort],
        [1, "if TopSort gave the error \"G har en sykel\" then return impossible", "En sykel betyr at jobbene venter på hverandre i ring. Da finnes ingen gyldig rekkefølge."],
        [1, "return order", "En gyldig rekkefølge for alle jobbene."]
      ] },
      uten: { orig: true },
      hva: "«Uten»-varianten er topologisk sortering med inngrader, skrevet ut. «Med»-varianten kaller TopSort og bruker at den melder fra om en sykel.",
      kjoretid: "O(|V| + |E|) i begge variantene.",
      merk: "Oppgaven ber deg begrunne sykeltesten. Med kallet holder det å si hvorfor TopSort oppdager sykler: den tar bare ut noder med inngrad 0, og en node på en sykel får aldri inngrad 0." },

    /* Prøveeksamen 2026 · gjentatt verdi i O(n log n) */
    { kort: "MOCK2026-", navn: "FindRepeated", har: "MergeSort(copy(A))", start: "med", algos: ["Merge sort"], side: "01-sortering.html",
      med: { erstatt: { "B ← MergeSort(copy(A))": [["B ← MergeSort(copy(A))  // input: en kopi av A med n elementer; output: et sortert array med de samme n elementene", T.mergeSort + " Vi sorterer en kopi, så A ikke endres."]] } },
      uten: { tillegg: ["mergeSort", "merge"] },
      hva: "Etter sorteringen står like verdier ved siden av hverandre. Merge sort er pensum, så du kan kalle den.",
      kjoretid: "O(n log n) i begge variantene: sorteringen er O(n log n), og løkka er O(n)." },

    /* Prøveeksamen 2026 · alle sentraler nås */
    { kort: "MOCK2026-", navn: "AllReachable", har: "DFS(", start: "med", algos: ["DFSVisit"], side: "06-grafer.html",
      med: { linjer: [
        [1, "Gk ← G with only the edges where w(u, v) ≤ k", "Kanter med vekt over k er stengt, så vi lager grafen uten dem. O(|V| + |E|)."],
        [1, "start ← an arbitrary node in V", "Alle skal kunne nå hverandre, så vi kan starte hvor som helst."],
        [1, "Reached ← empty set", "Her havner alle nodene søket når."],
        [1, "DFSVisit(Gk, start, Reached)  // input: graf Gk, startnode start, tom mengde Reached; output: Reached inneholder alle noder som kan nås fra start", T.dfsVisit],
        [1, "return |Reached| = |V|", "Nås alle nodene, henger sentralene fortsatt sammen."]
      ] },
      uten: { fraMed: true, tillegg: ["dfsVisit"] },
      hva: "Kallet på DFSVisit finner alt som kan nås fra én sentral når de stengte kantene er fjernet.",
      kjoretid: "O(|V| + |E|) i begge variantene." },

    /* Prøveeksamen 2026 · tur-retur fra depotet */
    { kort: "MOCK2026-", navn: "RoundTripCosts", har: "Dijkstra(G, s)", start: "med", algos: ["Dijkstra"], side: "06-grafer.html",
      med: { erstatt: {
        "d ← Dijkstra(G, s)": [["d ← Dijkstra(G, s)  // input: vektet graf G uten negative vekter, startnode s; output: d[v] = korteste avstand fra s til v", T.dijkstra + " d[v] er veien ut fra depotet."]],
        "r ← Dijkstra(ReverseGraph(G), s)": [["r ← Dijkstra(ReverseGraph(G), s)  // input: den omvendte grafen, startnode s; output: r[v] = korteste avstand fra v til s i G", T.dijkstra + " I den omvendte grafen er r[v] veien hjem fra v."]] } },
      uten: { tillegg: ["dijkstra"], egne: [REVERSE] },
      hva: "To kall på Dijkstra: ett i G for veien ut, og ett i den omvendte grafen for veien hjem.",
      kjoretid: "O((|V| + |E|) · log(|V|)) i begge variantene: to kjøringer av Dijkstra og O(|V| + |E|) for å snu grafen." },

    /* Prøveeksamen 2026 · startbiler */
    { kort: "MOCK2026-", navn: "Starts", har: "Kosaraju(G)", start: "med", algos: ["Sterkt sammenhengende komponenter"], side: "06-grafer.html",
      med: { erstatt: { "comp ← Kosaraju(G)": [["comp ← Kosaraju(G)  // input: rettet graf G; output: comp[v] = nummeret på den sterkt sammenhengende komponenten til v", T.scc]] } },
      uten: null,
      hva: "Kosaraju gir hver node nummeret på komponenten sin. Resten av løsningen ser bare på kantene mellom komponentene.",
      kjoretid: "O(|V| + |E|).",
      utenGrunn: "Her viser vi ingen «uten»-variant. Kosaraju består av to dybde-først søk og en omvendt graf, og kallet er det naturlige svaret. Oppgaven ber deg likevel beskrive hvordan komponentene kan finnes, så skriv et par setninger om de to søkene." }
  ];

  IN.PENSUM_KALL = { FORSIDE: FORSIDE, SENSOR: SENSOR, UNNTAK: UNNTAK, EKSEMPEL: EKSEMPEL, LISTE: LISTE, IKKE_PENSUM: IKKE_PENSUM, BLOKKER: BLOKKER };
})();
