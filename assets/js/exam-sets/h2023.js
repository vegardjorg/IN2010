(function(){var IN=window.IN;IN.EXAM_SETS=IN.EXAM_SETS||{};IN.EXAM_SETS.H2023={
  "href": "eksamen-2023.html",
  "title": "Eksamen H2023",
  "date": "15. desember 2023",
  "minutes": 240,
  "missing": "Del 1 består av 32 sant/usant-påstander i Inspera. Selve påstandene og fasiten følger ikke de tilgjengelige eksamens-/sensor-PDF-ene. Alle publiserte oppgaver er med her: oppvarming og del 2, totalt 68 av 100 poeng.",
  "groups": [
    {
      "key": "H2025-1",
      "title": "Oppvarming · 2 poeng"
    },
    {
      "key": "H2023-2",
      "title": "Innsetting i heap · 10 poeng"
    },
    {
      "key": "H2023-3",
      "title": "Finn duplikat · 12 poeng"
    },
    {
      "key": "H2023-4",
      "title": "Gnome sort · 10 poeng"
    },
    {
      "key": "H2023-5",
      "title": "Diameteren til et tre · 12 poeng"
    },
    {
      "key": "H2023-6",
      "title": "Blindern-problemet · 10 poeng"
    },
    {
      "key": "H2023-7",
      "title": "Dependency hell · 12 poeng"
    }
  ]
};})();

(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2023;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2023;
     sitater fra den står i «…» med kilde. */
  ex.forstaa = {
    "H2023-2": [
      { del: "(a)", t: "Tester om du kan sette inn i en min-heap for hånd: legg hvert tall på neste ledige plass, og bytt det oppover så lenge det er mindre enn forelderen." },
      { del: "(a)", t: "Rekkefølgen betyr noe. Et svar som er en min-heap, men ikke den heapen denne rekkefølgen gir, eller som er ett bytte unna, regnes som nesten riktig og gir 1 av 2 poeng (sensorveiledning H2023)." },
      { del: "(b)", t: "Tester om du kan forklare og skrive HeapInsert med arrayrepresentasjonen: nytt element på indeks n, forelderen til i ligger på ⌊(i − 1)/2⌋, og løkka stopper ved roten eller når forelderen er mindre." },
      { del: "(b)", t: "Poengene fordeles på tre ting: hvor elementet plasseres (1), at det bytter med forelderen når det er mindre (2), og en godt skissert algoritme (3) (sensorveiledning H2023)." },
      { del: "(c)", t: "Tester om du kan begrunne O(log(n)): treet er komplett, så høyden er O(log(n)), og hver runde i løkka flytter elementet ett nivå opp. «Det gis 1 poeng for riktig kjøretidskompleksitet og 1 poeng for redegjørelsen» (sensorveiledning H2023)." }
    ],
    "H2023-3": [
      "Oppgaven tester om du utnytter det du vet om input. Jo mer du vet (sortert, kjent verdi), desto raskere kan du løse det. I alle tre delene trekker sensor 1 poeng for feil eller manglende kjøretidskompleksitet.",
      { del: "(a)", t: "Når arrayet er sortert og x er kjent, kan du bruke binærsøk og se på naboene. Det gir O(log(n)) og opp til 4 poeng, mens en lineær løsning gir opp til 2. Nevn at binærsøket må returnere indeksen, ellers kan det trekkes opptil 1 poeng (sensorveiledning H2023)." },
      { del: "(b)", t: "Uten x hjelper ikke binærsøk, men i et sortert array ligger duplikatene ved siden av hverandre. Én gjennomgang der du sammenligner A[i] med A[i + 1] gir O(n) og opp til 3 poeng." },
      { del: "(c)", t: "Tester om du kommer på et hashmap som husker første posisjon for hver verdi. Det gir lineær tid og opp til 5 poeng. Sortering gir O(n log n) og opp til 4 poeng, men da må du finne de opprinnelige posisjonene i en ny gjennomgang." },
      { del: "(c)", t: "Bucket sort og Radix sort kan ikke brukes, siden «alt vi vet om elementene er at de er sammenlignbare» (sensorveiledning H2023)." }
    ],
    "H2023-4": [
      "Tester om du kan lese en ukjent algoritme og plassere den blant sorteringsalgoritmene i kurset: hvordan den virker, kjøretid med begrunnelse, sammenligning, og om den er stabil og in-place.",
      "Det viktigste momentet: «For full uttelling må studenten identifisere det svært nære beslektskapet med Insertion sort» (sensorveiledning H2023). Gnome sort gjør de samme byttene, bare med én indeks og flere sammenligninger.",
      "Kjøretiden er O(n²), og den er stabil (bytter bare naboer) og in-place. Sensor bruker skjønn og kan gi «noe mer uttelling» for et svar som trekker frem de viktige momentene."
    ],
    "H2023-5": [
      { del: "(a)", t: "Tester om du har forstått definisjonen: diameteren er antall kanter på den lengste stien mellom to noder, uansett om stien går gjennom roten. Riktig svar gir 1 poeng." },
      { del: "(b)", t: "Svaret er nei. «Det gis 1 poeng for riktig svar» og 1 poeng for en god begrunnelse (sensorveiledning H2023). Et lite moteksempel er nok: en rot med et stort subtre bare på den ene siden." },
      { del: "(c)", t: "Tester om du kan regne ut høyde og lengste sti i samme rekursive gjennomgang. For hver node er lengste sti gjennom den hL + hR + 2, når et tomt subtre har høyde −1." },
      { del: "(c)", t: "Lineær tid gir opp til 8 poeng og kvadratisk opp til 5. «Det kan være fort gjort å ende opp med en kvadratisk løsning» (sensorveiledning H2023), for eksempel ved å kalle en egen høydeprosedyre på nytt i hver node." },
      { del: "(d)", t: "Kjøretiden skal stemme med din egen løsning i (c): O(n) for én gjennomgang, O(n²) hvis høyden regnes på nytt for hver node. Du kan få dette poenget selv om (c) har mangler." }
    ],
    "H2023-6": [
      "Oppgaven tester om du kan modellere et praktisk problem som en graf og kjenne igjen hvilket grafproblem det er.",
      { del: "(a)", t: "Sensor ser etter en «komplett, vektet og urettet graf» (sensorveiledning H2023): bygninger er noder, mulige tunneler er kanter, og kostnaden er vekten (opptil 2 poeng)." },
      { del: "(b)", t: "Tester om du ser at det billigste tunnelsystemet som binder alt sammen er et minimalt spenntre, for eksempel med Prim. Poengene fordeles på datastrukturer (2), forklaring (2) og kjøretid (1)." },
      { del: "(b)", t: "Kjøretiden kan skrives O((|V| + |E|) · log(|V|)), O(|E| · log(|V|)) eller, siden grafen er komplett, O(|V|² · log(|V|)). «Alle disse gir like god uttelling» (sensorveiledning H2023)." },
      { del: "(c)", t: "Tester om du ser at tunnelsystemet er et tre, så det finnes bare én sti mellom to bygninger. BFS eller DFS i O(|V| + |E|) gir opp til 3 poeng, mens Dijkstra gir opp til 1, siden vektene er byggekostnad og ikke gangtid." }
    ],
    "H2023-7": [
      "Oppgaven tester om du kan bruke kjente grafalgoritmer til å oppdage strukturer i en rettet graf, og om du holder kjøretiden nede.",
      { del: "(a)", t: "Topologisk sortering oppdager sykler: grafen er asyklisk hvis og bare hvis alle nodene blir prosessert. Et DFS som ser etter en kant til en node under prosessering, virker også. Bruker du en algoritme fra pensum, må du kort forklare hvordan den virker." },
      { del: "(a)", t: "O(|V| + |E|) gir opp til 5 poeng, mens O(|V| · (|V| + |E|)) gir opp til 3. Det siste får du lett ved å sjekke om en node ligger på stacken med en vanlig stack (sensorveiledning H2023)." },
      { del: "(b)", t: "Tester om du ser at en diamant betyr at du kan nå samme node to ganger fra samme start. I en DAG holder det å traversere fra hver node med inngrad 0 og se om en node blir besøkt på nytt." },
      { del: "(b)", t: "En løsning omtrent like effektiv som forslaget gir opp til 7 poeng, én traversering per node opp til 5. Sensor sier også at det «bør gis noe uttelling» for en skisse som viser god forståelse (sensorveiledning H2023)." }
    ]
  };
})();
