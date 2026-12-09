(function () {
  var IN = window.IN; IN.EXAM_SETS = IN.EXAM_SETS || {};
  IN.EXAM_SETS.H2025 = {
    href: "eksamen-2025.html", title: "Eksamen H2025", date: "5. desember 2025", minutes: 240,
    missing: "Del 1 består av 26 sant/usant-påstander i Inspera. Påstandene og fasiten følger ikke de publiserte PDF-ene. Her kan du løse oppvarmingen og hele del 2, til sammen 74 av 100 poeng.",
    groups: [{ key: "H2025-1", title: "Oppvarming · 2 poeng" }, { key: "H2025-2", title: "Separate chaining · 10 poeng" },
      { key: "H2025-3", title: "Sykler i grafer · 11 poeng" }, { key: "H2025-4", title: "Anti-AVL · 12 poeng" },
      { key: "H2025-5", title: "Level-order · 12 poeng" }, { key: "H2025-6", title: "Finn k minste · 12 poeng" },
      { key: "H2025-7", title: "Kollektivtilbudet i Oslo · 15 poeng" }],
    subtitles: {
      "H2025-2": ["Sett inn nøkkel/verdi-parene", "Forklar og skriv innsettingsalgoritmen", "Analyser kjøretiden"],
      "H2025-3": ["Sykler i en urettet graf", "Sykler i en rettet graf"],
      "H2025-4": ["Sett inn tallene og tell rotasjonene", "Beskriv formen på Anti-AVL-trær", "Er søketreegenskapen bevart?", "Kjøretid for oppslag", "Sammenlign innsetting med vanlig AVL"],
      "H2025-5": ["Level-order fra et heap-array", "Level-order i et binært søketre", "Kjøretid for begge traverseringene", "Sammenlign input-treet og output-treet"],
      "H2025-6": ["Finn k minste i O(k · n)", "Finn k minste i O(n log n)", "Heapløsning for k minste"],
      "H2025-7": ["Forklar sammenhengende og urettet", "Nåbarhet når lange strekninger stenges", "Finn minste terskelverdi k", "Tål bortfall av én holdeplass", "Oppdag negative sykler"]
    },
    keywords: {
      "SET-H2025-1": [[["presis", "entydig", "oppskrift"]], [["steg", "endelig", "terminer"]], [["problem", "input", "output"]], [["organiser", "lagre", "struktur"]], [["operasjon", "effektiv", "oppslag", "tilgang"]]],
      "SET-H2025-2-c": [[["o n", "lineaer", "verste"]], [["o 1", "konstant", "forventet"]]],
      "SET-H2025-3-a": [[["dfs", "dybde", "besokt"]], [["forelder", "parent"]], [["o v e", "lineaer", "noder", "kanter"]]],
      "SET-H2025-3-b": [[["topologisk", "inngrad", "kahn", "graa", "rekursjonsstakk", "tre tilstander"]], [["o v e", "lineaer", "kanter"]]],
      "SET-H2025-7-c": [[["spenntre", "mst", "prim", "kruskal"]], [["storste", "tyngste", "maks", "max"]], [["log", "o e log v"]]],
      "SET-H2025-7-e": [[["negativ", "bellman"]], [["start", "vilkarlig", "superkilde"]]]
    }
  };
})();
(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2025;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2025;
     sitater fra den står i «…» med kilde. H2025-1 (oppvarmingen) vises også i andre sett.
     H2025-TF: påstandene og fasiten er ikke fra en offisiell fasit, så punktene her
     beskriver bare hva del 1 tester og retteregelen. */
  ex.forstaa = {
    "H2025-1": [
      "Tester om du med egne ord kan forklare hva en algoritme og en datastruktur er. Det er ikke et «fasitsvar» de er ute etter, og «alle rimelige svar gir full uttelling» (sensorveiledning H2025).",
      "Et godt svar får med at en algoritme er en presis og entydig fremgangsmåte som løser et problem, og at en datastruktur organiserer data slik at operasjonene vi trenger blir effektive.",
      "Full uttelling krever likevel at oppgaven er besvart, og det «kan trekkes poeng dersom deler av svaret inneholder vesentlige feil» (sensorveiledning H2025)."
    ],
    "H2025-TF": [
      "Del 1 tester bred begrepsforståelse på tvers av pensum. Påstandene her spenner over søketrær og AVL-trær, heaper og prioritetskøer, Huffman, egenskaper ved sortering (stabil, in-place), grafbegreper som sterkt sammenhengende komponenter og separasjonsnoder, O-notasjon og hashing.",
      "Hver påstand teller ett poeng, og delen skaleres med «2 · max(n − 13, 0), hvor n er antall spørsmål som er korrekt besvart» (sensorveiledning H2025). Ubesvart og feil teller likt.",
      "Regelen korrigerer for gjetning: 13 riktige gir 0 poeng og alle 26 riktige gir 26. Siden et blankt svar aldri er bedre enn et feil, lønner det seg å svare på alle."
    ],
    "H2025-2": [
      { del: "(a)", t: "Tester om du kan utføre separate chaining for hånd: siste siffer gir bøtta, og en nøkkel som finnes fra før får ny verdi. Riktig svar gir 3 poeng, og sensor trekker 1,5 poeng «for å ikke overskrive en lik nøkkel med ny verdi» (sensorveiledning H2025)." },
      { del: "(b)", t: "Oppgaven tester om du kan forklare og skrive innsettingen: hash nøkkelen til en indeks, let i bøtta etter nøkkelen og erstatt verdien, ellers legg paret til. Mangler pseudokoden, gis inntil 3 poeng (sensorveiledning H2025)." },
      { del: "(b)", t: "Sensor trekker 1 poeng for å ikke overskrive en lik nøkkel, og 1 poeng dersom det ikke kommer klart frem hvordan bøttene initialiseres (sensorveiledning H2025)." },
      { del: "(c)", t: "Tester om du skiller verste tilfelle O(n) fra forventet O(1) med god hashfunksjon og lav nok load factor. Bare det ene av dem gir 1 av 2 poeng (sensorveiledning H2025)." }
    ],
    "H2025-3": [
      { del: "(a)", t: "Tester sykeldeteksjon i en urettet graf, typisk med dybde-først søk i O(|V| + |E|), fra hver ubesøkt node så alle komponentene blir sjekket. Kanten tilbake til noden du kom fra er ingen sykel." },
      { del: "(a)", t: "Sensor trekker 2 poeng hvis man ikke tar høyde for at noden må være ulik foreldrenoden i spenntreet, og en løsning i O(|V| · (|V| + |E|)) gir inntil 3 poeng (sensorveiledning H2025)." },
      { del: "(b)", t: "Tester om du har en lineær metode for rettede grafer: topologisk sortering (grafen er asyklisk hvis og bare hvis alle nodene blir prosessert), sterkt sammenhengende komponenter, eller dybde-først søk som skiller mellom uoppdaget, under prosessering og ferdig." },
      { del: "(b)", t: "Inntil 6 poeng for O(|V| + |E|) og inntil 3 for O(|V| · (|V| + |E|)) (sensorveiledning H2025). En lett glipp er å gjenbruke (a): i en rettet graf kan en kant til en ferdig node peke inn i en annen gren uten at det finnes noen sykel." }
    ],
    "H2025-4": [
      { del: "(a)", t: "Tester om du kan følge pseudokoden nøyaktig. Treet blir en kjede av høyrebarn 1, 2, 3, 4, 5, og det skjer 2 rotasjoner totalt; 1 poeng for beskrivelsen og 1 for antallet (sensorveiledning H2025)." },
      { del: "(b)", t: "Tester om du kan generalisere fra eksempelet: rotasjonen fjerner hvert nytt venstrebarn, så alle noder har bare høyrebarn. Treet blir en sortert kjede av høyrepekere, som en lenket liste." },
      { del: "(c)", t: "Tester om du vet at en høyrerotasjon bevarer søketreegenskapen, og kan bruke det til å begrunne at Anti-AVL-trær er binære søketrær. Inntil 3 poeng for en god forklaring (sensorveiledning H2025)." },
      { del: "(d)", t: "Tester sammenhengen mellom høyde og oppslag: for å finne det største elementet følger du n − 1 høyrebarn, så oppslag er O(n). Det gis 1 poeng for svaret og 1 for begrunnelsen (sensorveiledning H2025)." },
      { del: "(e)", t: "Tester om du ser hovedforskjellen: AVL bygger et balansert søketre, Anti-AVL et svært ubalansert. 2 poeng for denne forskjellen og 1 for å nevne at AVL-trær roterer ut fra høyden (sensorveiledning H2025)." }
    ],
    "H2025-5": [
      { del: "(a)", t: "Tester om du kjenner array-representasjonen av en heap: arrayet ligger allerede i level-order, så det holder å kopiere elementene i rekkefølge. Inntil 2 poeng (sensorveiledning H2025)." },
      { del: "(b)", t: "Oppgaven tester bredde-først søk med kø fra roten. Sensor trekker 3 poeng for stack i stedet for kø (det gir dybde først) og inntil 2 poeng for manglende null-sjekker på venstre og høyre barn (sensorveiledning H2025)." },
      { del: "(b)", t: "Et visited-sett trengs ikke i et tre. Det gir ikke trekk, men det «trekker litt ned på helhetsinntrykket» (sensorveiledning H2025)." },
      { del: "(c)", t: "Tester om du kan begrunne kjøretiden: begge algoritmene er O(n), siden hvert element flyttes over i lista én gang. Inntil 1 poeng for riktig svar på begge (sensorveiledning H2025)." },
      { del: "(d)", t: "Tester om du ser at innsetting i level-order gjenskaper samme tre: hver node settes inn etter alle sine forfedre og havner derfor på samme plass. Inntil 3 poeng, og oppgaven krever ikke begrunnelse (sensorveiledning H2025)." }
    ],
    "H2025-6": [
      "En korrekt løsning på (c) er også et korrekt svar på (a) og (b), og det kan gi full uttelling å vise til den (sensorveiledning H2025).",
      { del: "(a)", t: "Tester om du kan finne de k minste med k runder der du plukker minste gjenværende, som k steg av selection sort. Sensor trekker 1 poeng for å ikke se bort fra elementer som allerede er tatt med, og 1 poeng for å ikke håndtere like elementer (sensorveiledning H2025)." },
      { del: "(b)", t: "Tester om du ser at det holder å sortere med en O(n log n)-algoritme og ta de k første. Quicksort gir inntil 3 poeng (O(n²) i verste tilfelle), og en kvadratisk sortering inntil 1 poeng (sensorveiledning H2025)." },
      { del: "(c)", t: "Tester bruk av heap: en max-heap som holder de k minste hittil gir O(n log k), mens å bygge en min-heap i lineær tid og ta ut k elementer gir O(n + k log n). Inntil 5 poeng for en av disse (sensorveiledning H2025)." }
    ],
    "H2025-7": [
      { del: "(a)", t: "Tester om du kan oversette grafegenskaper til hverdagen: sammenhengende betyr at du kan reise mellom to vilkårlige holdeplasser, urettet at du alltid kan reise samme strekning tilbake. Inntil 1 poeng (sensorveiledning H2025)." },
      { del: "(b)", t: "Tester en traversering som hopper over strekninger over k minutter og sjekker om alle holdeplassene nås fra én start. Inntil 4 poeng for O(|E|), men bare inntil 1 poeng dersom kanter med vekt som overstiger k brukes (sensorveiledning H2025)." },
      { del: "(c)", t: "Tester om du kjenner igjen minimalt spenntre: den minste k er vekten på den tyngste kanten i spenntreet. Inntil 4 poeng for en løsning i O(|E| · log(|V|)) (sensorveiledning H2025)." },
      { del: "(d)", t: "Tester om du ser at garantien betyr at grafen er 2-sammenhengende, altså uten separasjonsnoder, og at det kan sjekkes med algoritmen for separasjonsnoder. Inntil 3 poeng for O(|V| + |E|) (sensorveiledning H2025)." },
      { del: "(e)", t: "Tester om du kobler «tjene vilkårlig mye» til negative sykler og Bellman-Ford, med hver strekning som to rettede kanter med pris c(u, v) og c(v, u). Sensor trekker 1 poeng dersom det ikke er spesifisert hvilken node algoritmen skal starte fra (sensorveiledning H2025)." }
    ]
  };
})();
