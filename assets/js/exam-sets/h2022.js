(function(){var IN=window.IN;IN.EXAM_SETS=IN.EXAM_SETS||{};IN.EXAM_SETS.H2022={
  "href": "eksamen-2022.html",
  "title": "Eksamen H2022",
  "date": "1. desember 2022",
  "minutes": 240,
  "note": "Alle originale oppgaver er med. Sensor strøk én uklar påstand i oppgave 3. Vi retter derfor de ni gjenværende påstandene med ett poeng hver, uten å finne på en skalering til oppgavens opprinnelige 10 poeng. Tilgjengelig råsum i øvingen er 99 av opprinnelig 100 poeng.",
  "groups": [
    {
      "key": "H2025-1",
      "title": "Oppvarming · 2 poeng"
    },
    {
      "key": "H2022-2",
      "title": "Litt av hvert · 10 poeng",
      "keep": false
    },
    {
      "key": "H2022-3",
      "title": "Grafegenskaper · 10 poeng",
      "keep": true
    },
    {
      "key": "H2022-4",
      "title": "Balanserte søketrær (AVL) · 6 poeng",
      "keep": true
    },
    {
      "key": "H2022-5",
      "title": "Prioritetskøer og binære heaps (sant/usant) · 10 poeng",
      "keep": false
    },
    {
      "key": "H2022-6",
      "title": "Kjøretid på grafalgoritmer · 8 poeng",
      "keep": true
    },
    {
      "key": "H2022-7",
      "title": "Linear probing · 10 poeng",
      "keep": false
    },
    {
      "key": "H2022-8",
      "title": "Garbage collection · 8 poeng",
      "keep": false
    },
    {
      "key": "H2022-9",
      "title": "Autofullføring: prefikstre mot hashmap · 6 poeng",
      "keep": false
    },
    {
      "key": "H2022-10",
      "title": "Bucket queue (bøttekø) · 10 poeng",
      "keep": false
    },
    {
      "key": "H2022-11",
      "title": "Er treet et søketre? (CheckBST) · 10 poeng",
      "keep": false
    },
    {
      "key": "H2022-12",
      "title": "Minimal forside · 10 poeng",
      "keep": false
    }
  ]
};})();

(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2022;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2022;
     sitater fra den står i «…» med kilde. */
  ex.forstaa = {
    "H2022-2": [
      "Oppgaven tester om du har de grunnleggende begrepene på plass: binære trær, rotnoden, hva kjøretidskompleksitet egentlig sier, og hvorfor binærsøk trenger indeksering i konstant tid.",
      "Påstand (g) er en klassisk felle: bedre kjøretidskompleksitet sier noe om hvordan antall steg vokser med input, ikke at algoritmen bruker færre steg for alle størrelser på input.",
      "Delen rettes automatisk, og det gjøres «ingen forskjell mellom ubesvart og feil svar» (sensorveiledning H2022). Det lønner seg altså å svare på alle."
    ],
    "H2022-3": [
      "Tester om du kan lese av egenskaper rett fra en tegnet graf: sammenhengende, 2-sammenhengende, tre, separasjonsnoder, sykel, komponenter og enkel graf.",
      "Nyttig knagg: G1 er et tre, og G2 er et tre med én ekstra kant. Sjekk hver påstand mot begge grafene før du krysser av.",
      "Hvert riktig svar gir ett poeng, og én påstand er strøket: «Spørsmålet som er uthevet i rødt er uklart, og tas ut av vurderingen» (sensorveiledning H2022)."
    ],
    "H2022-4": [
      "Oppgaven tester om du kan spore innsetting i et AVL-tre, inkludert når det trengs en dobbel rotasjon (i (a) gir 2, 4, 3 en knekk).",
      "Del (b) tester sammenhengen mellom AVL-trær og rød-svarte trær: «Alle AVL-trær kan fargelegges som et rød-svart tre» (sensorveiledning H2022).",
      "I (c) holder det å følge stien der 6 havner, helt til høyre, og se om en node der blir ubalansert. En lett glipp er å glemme at balansen må sjekkes helt opp til roten."
    ],
    "H2022-5": [
      "Tester om du kjenner heap-egenskapen og hva den <em>ikke</em> sier: den ordner bare langs stier fra roten og ned, ikke mellom noder på samme dybde eller mellom søsken.",
      "Kjøretidene må sitte: å bygge en heap fra et array er O(n), innsetting er O(log(n)), og det største elementet i en min-heap ligger blant bladene, så det finner du ikke i O(log(n)).",
      "Om (g) sier sensor at begge tolkningene av byttet gir samme svar, så påstanden står: «Siden begge tolkninger gir opphav til samme svar lar vi oppgaven stå» (sensorveiledning H2022)."
    ],
    "H2022-6": [
      "Oppgaven tester om du kan kjøretidene til de sentrale grafalgoritmene i kurset, og om du velger den <em>laveste</em> korrekte grensen, ikke bare en som stemmer.",
      "Fasit: DFSFull og TopSort er O(|V| + |E|), Prim er O((|V| + |E|) · log(|V|)), og Bellman-Ford er O(|V| · |E|). «Det gis 2 poeng per riktig svar» (sensorveiledning H2022)."
    ],
    "H2022-7": [
      { del: "(a)", t: "Tester om du kan utføre linear probing for hånd: ved kollisjon prøver du neste plass, og neste igjen, til du finner en ledig." },
      { del: "(a)", t: "Her er det alt eller ingenting: «2 poeng for riktig svar, ingen poeng for feil» (sensorveiledning H2022). Feil antall tomme plasser trekkes det ikke for." },
      { del: "(b)", t: "Tester om du kan forklare og skrive innsettingen: start på h(k, N), gå videre med i ← (i + 1) mod N, og overskriv verdien hvis nøkkelen finnes fra før. «Opp til 5 poeng kan tildeles for en god forklaring» (sensorveiledning H2022)." },
      { del: "(b)", t: "Sensor trekker 1 poeng for ikke å overskrive en lik nøkkel, 2 poeng hvis prosedyren kan gå utenfor arrayet (glemt mod N), og 1 poeng for feil bruk av hashfunksjonen, for eksempel å hashe på nytt i stedet for å gå til neste indeks." }
    ],
    "H2022-8": [
      "Oppgaven tester om du kjenner igjen et nåbarhetsproblem: alt som kan nås fra R skal beholdes, og det finner du med ett dybde-først søk (eller bredde-først søk) fra objektene i R med felles visited.",
      "«Riktig idé gir opptil 4 poeng» (sensorveiledning H2022). Resten krever en tydelig og korrekt prosedyre, og bruker du DFSVisit, må det komme frem hvorfor du kaller den og hva resultatet er.",
      "Sensor trekker to poeng for løsninger som er tregere enn O(|V| + |E|). Det skjer lett hvis du nullstiller visited for hvert objekt i R og søker på nytt."
    ],
    "H2022-9": [
      "Tester om du kan drøfte en avveining mellom tid og minne: prefikstreet deler felles prefikser og sparer plass, mens hashmapet lagrer ferdige lister og gir raskt oppslag, men bruker mye mer minne.",
      "Sensor bruker mest skjønn her og legger vekt på at teksten er tydelig: «en setning man ikke forstår etter to gjennomlesninger ignoreres» (sensorveiledning H2022).",
      "Et godt svar tar med at forslagene uansett skal vises, og det tar lineær tid i antall forslag. Da blir gevinsten av det raske hashoppslaget mindre enn den ser ut."
    ],
    "H2022-10": [
      "Oppgaven tester om du ser at prioritetene er heltall fra 0 til N − 1, slik at et array av bøtter (som i Bucket sort) passer bedre enn en heap. En besvarelse som bygger på en binær heap kan få maksimalt 4 poeng (sensorveiledning H2022).",
      { del: "(a)", t: "Det sensor ser etter er et array med én bøtte per prioritet, for eksempel en lenket liste per bøtte (1 poeng)." },
      { del: "(b)", t: "Insert er bare å legge x i bøtta på plass p. Du trenger verken å lete eller å sortere (opp til 3 poeng)." },
      { del: "(c)", t: "RemoveMin går fra bøtte 0 og oppover til den første som ikke er tom, og tar ut ett element derfra (opp til 4 poeng)." },
      { del: "(d)", t: "Tester om du skjønner hva det betyr at N er fast: løkka i RemoveMin går høyst 100 ganger uansett n. «Siden N er konstant så er begge algoritmene O(1)» (sensorveiledning H2022), 1 poeng for hver." }
    ],
    "H2022-11": [
      { del: "(a)", t: "Tester om du kan definisjonen presist: verdien i hver node må være «større enn alle verdier i venstre subtre og mindre enn alle verdier i høyre subtre» (sensorveiledning H2022). Det gir 2 poeng." },
      { del: "(b)", t: "Tester om du sjekker egenskapen for hele subtrær, ikke bare mot barna. En lett glipp er å bare sammenligne hver node med sine to barn: da slipper et tre gjennom der en verdi dypt i venstre subtre er større enn roten." },
      { del: "(b)", t: "Kjøretiden teller: «Det gis opp til 4 poeng for en kvadratisk løsning, og opp til 6 poeng for en lineær løsning» (sensorveiledning H2022). Lineært får du ved å sende med nedre og øvre grense, eller ved en in-order traversering." },
      { del: "(c)", t: "Tester om du kan oppgi kjøretiden til din egen løsning: O(n) hvis hver node besøkes et fast antall ganger, O(n²) hvis du kaller FindMin og FindMax på nytt i hver node. Riktig svar gir 2 poeng." }
    ],
    "H2022-12": [
      "Oppgaven tester om du kan oversette et praktisk krav («alle sider skal kunne nås») til et grafbegrep fra kurset, og velge riktig begrep for hver type graf.",
      { del: "(a)", t: "I en urettet graf trenger forsiden én link per komponent, så svaret er antall komponenter (opp til 3 poeng)." },
      { del: "(b)", t: "I en rettet asyklisk graf kan alle noder nås fra en node med inngrad 0, og de nodene kan ikke nås fra noe annet. Svaret er antall noder med inngrad 0 (opp til 3 poeng)." },
      { del: "(c)", t: "Med sykler holder ikke inngrad 0 lenger: en sykel uten innkommende kanter har ingen slik node. Sensor ser etter sterkt sammenhengende komponenter og antall komponenter med inngrad 0 i komponentgrafen (opp til 4 poeng)." }
    ]
  };
})();
