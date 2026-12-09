(function(){var IN=window.IN;IN.EXAM_SETS=IN.EXAM_SETS||{};IN.EXAM_SETS.H2024={
  "href": "eksamen-2024.html",
  "title": "Eksamen H2024",
  "date": "27. november 2024",
  "minutes": 240,
  "missing": "Del 1 består av 22 sant/usant-påstander i Inspera. Selve påstandene og fasiten følger ikke de tilgjengelige eksamens-/sensor-PDF-ene. Alle publiserte oppgaver er med her: oppvarming og del 2, totalt 78 av 100 poeng.",
  "groups": [
    {
      "key": "H2025-1",
      "title": "Oppvarming · 2 poeng"
    },
    {
      "key": "H2024-2",
      "title": "Huffman · 10 poeng"
    },
    {
      "key": "H2024-3",
      "title": "Etymologisk ordliste · 10 poeng"
    },
    {
      "key": "H2024-4",
      "title": "Jazz eller klassisk? · 10 poeng"
    },
    {
      "key": "H2024-5",
      "title": "Python 3.6-ordbøker · 10 poeng"
    },
    {
      "key": "H2024-6",
      "title": "Laveste felles forfeder · 12 poeng"
    },
    {
      "key": "H2024-7",
      "title": "Mediankø · 12 poeng"
    },
    {
      "key": "H2024-8",
      "title": "Rundtur med DNT · 12 poeng"
    }
  ]
};})();
(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2024;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2024;
     sitater fra den står i «…» med kilde. Oppvarmingen (H2025-1) ligger i h2025.js. */
  ex.forstaa = {
    "H2024-2": [
      { del: "(a)", t: "Tester om du kan bygge Huffman-treet for hånd ved å slå sammen de to minste frekvensene om og om igjen, og lese kodelengdene av dybden til løvnodene. Riktig svar gir 2 poeng (sensorveiledning H2024)." },
      { del: "(b)", t: "Tester om du vet hva løvnodene i et Huffman-tre lagrer: «symbolene og de relative frekvensene» (sensorveiledning H2024). De interne nodene har bare summen av frekvensene og ikke noe symbol." },
      { del: "(c)", t: "Oppgaven tester om du kan forklare algoritmen: en prioritetskø ordnet på frekvens, ta ut de to minste og sett inn en ny node med summen som frekvens, stopp når én node er igjen og returner den som rot." },
      { del: "(c)", t: "Poengene fordeles med 2,5 for prioritetskøen, 2,5 for sammenslåingen, 1 for termineringen og 1 for returverdien. God forståelse kan likevel gi full uttelling selv om ikke alle momentene nevnes eksplisitt (sensorveiledning H2024)." }
    ],
    "H2024-3": [
      { del: "(a)", t: "Tester om du ser at få kategorier (N &lt; 100) gjør bucket sort til det naturlige valget: én bøtte per kategori, legg ordene inn i den rekkefølgen de står, og les bøttene ut i sortert kategorirekkefølge. En tilpasset bucket sort gir 6 poeng (sensorveiledning H2024)." },
      { del: "(a)", t: "Stabilitet er kjernen, fordi ordene skal bli liggende alfabetisk innen hver kategori. Sensor trekker 1 poeng hvis algoritmen ikke er stabil; en annen stabil sortering i O(n log n) gir opptil 4 poeng og en i O(n²) opptil 2 (sensorveiledning H2024)." },
      { del: "(b)", t: "Tester om du kobler stabiliteten fra (a) til binærsøk: innenfor intervallet K[v.category] er ordene alfabetiske, så du kan binærsøke etter <code>v.string</code> der og bruke O(log n). Lineære løsninger gir 2 poeng (sensorveiledning H2024)." }
    ],
    "H2024-4": [
      { del: "(a)", t: "Tester om du kan modellere situasjonen som en graf: personer er noder og vennskap er kanter. Både urettet og rettet graf gir uttelling, og sensorveiledningen sier de er «svært snille i poenggivningen på denne» (sensorveiledning H2024)." },
      { del: "(b)", t: "Oppgaven tester om du kan begrense en traversering fra s til k ledd og telle jazz og klassisk bare blant dem. «Det bør ikke gjøres en full traversering» (sensorveiledning H2024)." },
      { del: "(b)", t: "Sensor trekker 3 poeng dersom k ikke tas høyde for i det hele tatt, og 1–2 poeng dersom k ikke håndteres riktig (sensorveiledning H2024). En lett glipp med dybde-først søk og visited-sett er at en node merkes via en lang sti og så hoppes over når en kortere sti kommer; bredde-først søk lagvis gir riktig avstand direkte." },
      { del: "(c)", t: "Tester om du kjenner igjen at «først venner, så venners venner» er å gå lagvis gjennom grafen, altså bredde-først søk. Maksimalt 2 poeng (sensorveiledning H2024)." }
    ],
    "H2024-5": [
      { del: "(a)", t: "Tester om du kan tilpasse linear probing til to arrayer: du prober i <code>indices</code>, men sammenligner nøkkelen i <code>entries</code>. «Det viktigste poenget for oppslag er at vi slår opp i entries via indices» (sensorveiledning H2024)." },
      { del: "(a)", t: "Ved innsetting finner du første ledige plass i <code>indices</code> på samme måte, skriver dit posisjonen paret får i <code>entries</code>, og legger paret bakerst i <code>entries</code>. Omtrent 2 poeng for oppslag og 2 for innsetting (sensorveiledning H2024)." },
      { del: "(b)", t: "Tester om du vet at en rehash skyldes at Load factor n/N blir for høy, og at den lager et større underliggende array og setter inn alle elementene på nytt. Maksimalt 2 poeng (sensorveiledning H2024)." },
      { del: "(c)", t: "Tester om du ser at bare <code>indices</code> må bygges opp igjen: <code>entries</code> kan stå uendret, og hver posisjon settes inn på nytt med linear probing i et større <code>indices</code>." },
      { del: "(d)", t: "Tester om du kan peke på fordeler som forutsigbar rekkefølge (innsettingsrekkefølgen), iterasjon i n steg i stedet for N, at rehash ikke rører <code>entries</code>, og lavere minnebruk. To av momentene gir full uttelling, og andre gode poenger kan også telle (sensorveiledning H2024)." }
    ],
    "H2024-6": [
      { del: "(a)", t: "Tester om du ser at roten er forfeder til alle nodene i treet, så hvert par har minst én felles forfeder. Maksimalt 1 poeng (sensorveiledning H2024)." },
      { del: "(b)", t: "Tester om du kan bruke <code>parent</code> og <code>depth</code>: flytt den dypeste noden opp ett nivå om gangen til de er like dype, og gå så begge opp til de møtes. En god løsning er i O(h); løsninger i lineær tid gir maksimalt 3 poeng (sensorveiledning H2024)." },
      { del: "(c)", t: "Tester om du kan bruke søketreegenskapen: fra roten går du til venstre når begge verdiene er mindre, til høyre når begge er større, og første node med x ≤ v.element ≤ y er svaret. Også her gir lineær tid maksimalt 3 poeng (sensorveiledning H2024)." },
      { del: "(d)", t: "Tester om du kan uttrykke kjøretiden med høyden h: O(h), som blir O(n) i verste tilfelle når treet er skjevt, og O(log n) når treet er balansert. Maksimalt 1 poeng (sensorveiledning H2024)." }
    ],
    "H2024-7": [
      { del: "(a)", t: "Tester om du har forstått definisjonen, også regelen om å velge den minste av de to midterste ved partall antall elementer. Riktig svar er 3, 2, 4 (sensorveiledning H2024)." },
      { del: "(b)", t: "Tester om du kan velge en representasjon som gjør begge operasjonene raske, for eksempel en max-heap for den minste halvdelen og en min-heap for den største. Svaret «må ses i sammenheng med neste deloppgave» (sensorveiledning H2024)." },
      { del: "(c)", t: "Oppgaven tester om du kan holde de to heapene balansert slik at toppen av max-heapen alltid er medianen. Sensorveiledningen gir maksimalt 2 poeng for å sortere ved behov og maksimalt 4 for sortert innsetting i en liste (sensorveiledning H2024)." },
      { del: "(c)", t: "For full uttelling må forklaringen være så dekkende at man kan implementere algoritmene ut fra den (sensorveiledning H2024)." },
      { del: "(d)", t: "Tester om du kan lese kjøretiden ut av din egen løsning: med to heaper er både insert og removeMedian O(log n). Det gis 1 poeng per operasjon (sensorveiledning H2024)." },
      { del: "(e)", t: "Tester om du ser mønsteret i rekkefølgen medianene kommer ut: først midten, så vekselvis utover. Da får venstre deltre bare venstrebarn og høyre deltre bare høyrebarn, to kjeder ut fra roten." }
    ],
    "H2024-8": [
      { del: "(a)", t: "Tester om du ser at rundturene er de sterkt sammenhengende komponentene med mer enn én node, slik at et kjent algoritmekall løser oppgaven i O(|V| + |E|). Sensor trekker 1 poeng for å ikke utelukke komponenter som bare har én node (sensorveiledning H2024)." },
      { del: "(b)", t: "Oppgaven tester om du kan snu problemet: kjør Dijkstra én gang fra t i den reverserte grafen og velg utfartsstedet med minst avstand, i O((|V| + |E|) log |V|). Det gir opptil 7 poeng, mens Dijkstra fra hvert utfartssted gir opptil 4 (sensorveiledning H2024)." },
      { del: "(b)", t: "Like effektivt er å legge til en ny startnode med kanter av vekt 0 til alle utfartsstedene og kjøre Dijkstra derfra; også den kan gi opptil 7 poeng (sensorveiledning H2024)." }
    ]
  };
})();
