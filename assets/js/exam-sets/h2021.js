(function(){var IN=window.IN;IN.EXAM_SETS=IN.EXAM_SETS||{};IN.EXAM_SETS.H2021={
  "href": "eksamen-2021.html",
  "title": "Eksamen H2021",
  "date": "10. desember 2021",
  "minutes": 240,
  "groups": [
    {
      "key": "H2025-1",
      "title": "Oppvarming · 2 poeng"
    },
    {
      "key": "H2021-2",
      "title": "Stabilitet · 3 poeng",
      "keep": true
    },
    {
      "key": "H2021-3",
      "title": "Litt sortering · 10 poeng",
      "custom": function(){return IN.EXAM_2021_SORTERING();}
    },
    {
      "key": "H2021-4",
      "title": "Binære heaps · 6 poeng",
      "keep": true
    },
    {
      "key": "H2021-5",
      "title": "Huffman-trær · 5 poeng",
      "keep": true
    },
    {
      "key": "H2021-6",
      "title": "Litt om beregnbarhet og kompleksitet · 8 poeng",
      "keep": false
    },
    {
      "key": "H2021-7",
      "title": "Korteste avstander i grafer · 8 poeng",
      "keep": true
    },
    {
      "key": "H2021-8",
      "title": "Verdier i et intervall (InRange) · 10 poeng",
      "keep": false
    },
    {
      "key": "H2021-9",
      "title": "Flest forekomster · 8 poeng",
      "keep": false
    },
    {
      "key": "H2021-10",
      "title": "Finn par som summerer til x · 10 poeng",
      "keep": false
    },
    {
      "key": "H2021-11",
      "title": "To-fargelegge en graf · 10 poeng",
      "keep": false
    },
    {
      "key": "H2021-12",
      "title": "Whops!-oppgjør · 10 poeng",
      "keep": false
    },
    {
      "key": "H2021-13",
      "title": "Whops!-logger · 10 poeng",
      "keep": false
    }
  ]
};})();

(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2021;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2021;
     sitater fra den står i «…» med kilde. */
  ex.forstaa = {
    "H2021-2": [
      "Oppgaven tester om du forstår stabilitet: en stabil sortering beholder den innbyrdes rekkefølgen til elementer med lik nøkkel. Her har to 22-åringer byttet rekkefølge, så sorteringen var ikke stabil.",
      "I (b) må du se at alle plasser mellom to like nøkler i et sortert array har samme nøkkel. I (c) er nøkkelen et heltall med kjent øvre grense, og da slår Bucket sort de sammenligningsbaserte algoritmene."
    ],
    "H2021-3": [
      "Tester om du kjenner hva som er sant etter i runder av den ytre løkka i Bubble sort, Selection sort og Insertion sort, og hvordan de bytter elementer.",
      "Hold dem fra hverandre: Bubble sort får de i siste plassene på plass, Selection sort de i første med endelige verdier, og Insertion sort holder de i første sortert innbyrdes. I sensors fasit er det bare Selection sort som garanterer et minimalt antall bytter, fordi den flytter hvert element rett på plass med ett bytte.",
      "Feil svar koster: «Det gis 1 poeng for riktig svar og −1 for feil eller ubesvart.» Til gjengjeld kan man «få full uttelling med én feil» (sensorveiledning H2021)."
    ],
    "H2021-4": [
      "Tester om du kan RemoveMin og Insert i en binær min-heap på array-form: flytt siste element til roten og boble ned mot det minste barnet, eller legg til bakerst og boble opp.",
      "I (c) er poenget at «En heap tillater duplikater» (sensorveiledning H2021), så et barn kan ha samme verdi som forelderen. Svaret 28 gir 1 poeng av 2."
    ],
    "H2021-5": [
      "Tester om du kan bygge et huffmantre ved å slå sammen de to minste frekvensene om og om igjen, og lese kodelengden som dybden til løvnoden.",
      "De generelle spørsmålene tester formen på treet: hver interne node har to barn, så 8 løvnoder gir 7 interne noder, og et helt skjevt tre gir lengst mulig kode. «Det gis 1 poeng per deloppgave.» (sensorveiledning H2021)"
    ],
    "H2021-6": [
      "Tester om du kan definisjonene av P og NP: hva som er bevist, at P ligger i NP, at NP handler om polynomiell verifisering av JA-instanser, og at alle NP-komplette problemer kan reduseres til hverandre i polynomiell tid.",
      "Gjetting koster: 1 poeng for riktig og −1 for feil eller ubesvart, og «Maksimalt får man 8 poeng og minimalt 0 poeng» (sensorveiledning H2021)."
    ],
    "H2021-7": [
      "Oppgaven tester om du velger den raskeste algoritmen som fortsatt er korrekt for hver graftype: BFS for uvektet, topologisk sortering for vektet DAG, Dijkstra uten negative kanter og Bellman-Ford når bare negative sykler er utelukket.",
      "«Det gis 2 poeng per riktig svar.» (sensorveiledning H2021)"
    ],
    "H2021-8": [
      "Tester om du bruker søketre-egenskapen til å hoppe over subtrær som ligger helt utenfor [a, b], og skriver ut i sortert rekkefølge ved å gå venstre, node, høyre.",
      "For full uttelling må algoritmen kjøre i O(log n) når a = b, og kjøretidene i (b) og (c) må stemme. Å gå gjennom hele treet gir O(n) selv når intervallet er lite: «En O(n) algoritme kan få opp til 8 poeng.» (sensorveiledning H2021)"
    ],
    "H2021-9": [
      "Drøftingsoppgave: tester om du skiller verste tilfelle fra forventet kjøretid. Hashmappet gir forventet O(n), men O(n²) i verste tilfelle, mens arrayet gir O(n + k) uansett.",
      "Poenget er når k (største verdi) er stor eller liten sammenlignet med n. Skriv tydelig: «en setning man ikke forstår etter to gjennomlesninger ignoreres» (sensorveiledning H2021)."
    ],
    "H2021-10": [
      "Tester om du utnytter at A er sortert i (a): to indekser som går mot hverandre fra hver sin ende gir O(n). I (b) kan du bruke en hashbasert mengde (forventet O(n)) eller sortere først.",
      "Lavere kjøretid gir mer: «For en O(n · log n) løsning på (b) kan man få opp til 8 poeng», og «For kvadratisk tid på begge løsninger kan det gis opp til 3 poeng» (sensorveiledning H2021)."
    ],
    "H2021-11": [
      "Tester om du kan bruke dybde-først søk (eller bredde-først søk) til å fargelegge: naboen får alltid motsatt farge, og møter du en node som allerede har feil farge, er det umulig.",
      "Idéen må være riktig: «Det gis opp til 7 poeng for riktig idé, men med vesentlige feil i pseudokoden.» Idéer som ikke gir riktig svar gir ingen poeng (sensorveiledning H2021)."
    ],
    "H2021-12": [
      "Tester om du ser grafidéen bak tekstoppgaven: oppgjøret går opp hvis og bare hvis summen av T er 0 i hver sammenhengende komponent, og komponentene finner du med dybde-først søk.",
      "Innsikten alene gir opptil 5 poeng. Resten avhenger av hvor presist du beskriver hvordan komponentene og summene beregnes."
    ],
    "H2021-13": [
      "Tester om du kjenner igjen topologisk sortering og ser at du kan bytte ut stacken med en heap ordnet etter tidsstempel, slik at noden med minst tidsstempel blant de klare alltid velges.",
      "«En umodifisert topologisk sortering gir opp til 5 poeng», og full uttelling krever O((|V| + |E|) log |V|). Å bare sortere på tidsstempel uten å ta hensyn til kantene gir opptil 2 poeng (sensorveiledning H2021)."
    ]
  };
})();
