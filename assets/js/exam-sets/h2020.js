(function(){var IN=window.IN;IN.EXAM_SETS=IN.EXAM_SETS||{};IN.EXAM_SETS.H2020={
  "href": "eksamen-2020.html",
  "title": "Eksamen H2020",
  "date": "10. desember 2020",
  "minutes": 240,
  "aids": "Hjemmeeksamen; alle hjelpemidler tillatt, selvstendig arbeid",
  "total": 110,
  "note": "Dette er hjemmeeksamenen fra 2020. Summen av de trykte delpoengene er 110 råpoeng, inkludert alle fire subanagram-deloppgaver og alle åtte graf-deloppgaver. Øvingen viser råpoeng uten en konstruert skalering til 100. Flervalg har ingen minuspoeng.",
  "groups": [
    {
      "key": "H2025-1",
      "title": "Oppvarming · 2 poeng"
    },
    {
      "key": "H2020-2",
      "title": "Binære søketrær · 4 poeng",
      "keep": false
    },
    {
      "key": "H2020-3",
      "title": "Grafegenskaper · 8 poeng",
      "keep": true
    },
    {
      "key": "H2020-4",
      "title": "Linear probing · 2 poeng",
      "keep": false
    },
    {
      "key": "H2020-5",
      "title": "Søk · 12 poeng",
      "keep": true
    },
    {
      "key": "H2020-6",
      "title": "AVL-innsetting · 9 poeng",
      "keep": false
    },
    {
      "key": "H2020-7",
      "title": "Subanagram (a–c) · 17 poeng",
      "keep": false
    },
    {
      "key": "H2020-7",
      "side": "sortering",
      "title": "Subanagram (d) · Sortering · 6 poeng"
    },
    {
      "key": "H2020-8",
      "title": "Fire typer grafer · 38 poeng",
      "keep": false
    },
    {
      "key": "H2020-9",
      "title": "Velformaterte tagger · 12 poeng",
      "keep": false
    }
  ]
};})();

(function () {
  var IN = window.IN, ex = IN.EXAM_SETS && IN.EXAM_SETS.H2020;
  if (!ex) return;
  /* «Hva oppgaven tester» (assets/js/exam-forstaa.js). Bygger på sensorveiledningen H2020;
     sitater fra den står i «…» med kilde. */
  ex.forstaa = {
    "H2020-2": [
      { del: "(a)", t: "Tester om du kan definisjonen av et binærtre: hver node har høyst to barn. Verdiene i nodene spiller ingen rolle her, bare hvor mange barn hver node har." },
      { del: "(b)", t: "Oppgaven tester egenskapen til et binært søketre: alt i venstre subtre er mindre enn noden, alt i høyre subtre er større. Regelen gjelder hele subtreet, ikke bare forholdet til forelderen." },
      { del: "(c)", t: "Tester om du vet at et AVL-tre er et binært søketre med et ekstra krav om balanse. Et vanlig binært søketre kan bli en lang kjede, og da er balansekravet brutt." },
      { del: "(d)", t: "Samme begrepspar som i (c), men motsatt vei: AVL-kravet kommer i tillegg til søketre-egenskapen, så hvert AVL-tre er også et binært søketre." }
    ],
    "H2020-3": [
      "Oppgaven tester om du kjenner grafbegrepene sammenhengende, tre, DAG og sterkt sammenhengende, og kan lese dem av en tegnet graf.",
      "Se først om grafen allerede har egenskapen; da er svaret «ingenting». Ellers hjelper det å vite hvilken vei egenskapen går: å legge til kanter kan ikke fjerne en sykel, og å fjerne kanter kan ikke gjøre grafen mer sammenhengende."
    ],
    "H2020-4": [
      "Tester om du kan utføre innsetting med Linear probing for hånd: hash med k mod 10, og gå én plass videre til høyre når plassen er opptatt.",
      "En lett glipp er å glemme at letingen går rundt fra slutten av arrayet til starten. Når plass 9 er tatt, havner neste tall som hasher til 9 på plass 0."
    ],
    "H2020-5": [
      "Oppgaven tester om du kan sette opp kjøretiden som en funksjon av både n og k, og sammenligne «sorter én gang og binærsøk» med «rett-frem søk for hver x».",
      "Binærsøk krever sortert input, så Intersection2 kan gi feil svar, og å sortere på nytt for hver x (Intersection4) lønner seg aldri.",
      "For k = log(n) er Intersection1 og Intersection3 like gode, og sensorveiledningen sier: «Altså er begge svar korrekte, og gir full uttelling» (sensorveiledning H2020)."
    ],
    "H2020-6": [
      { del: "(a)", t: "Tester om du kan AVL-innsetting på et tre som ikke er balansert fra før: sett inn som i et binært søketre, og gå oppover mot roten til du finner den første noden som er i ubalanse." },
      { del: "(b)", t: "Tester om du følger hele innsettingen og teller riktig. Oppgaven sier selv at en dobbelrotasjon telles som to enkle, og balanseringen fortsetter oppover etter den første rotasjonen." },
      { del: "(c)", t: "Tester om du kan sjekke AVL-kravet på det ferdige treet: høydeforskjellen mellom venstre og høyre subtre er høyst 1 i hver node." },
      { del: "(d)", t: "Tester om du har gjort alle rotasjonene, også de høyt oppe i treet. Stopper du for tidlig, får du feil rot." }
    ],
    "H2020-7": [
      { del: "(a)", t: "Tester om du kan lese kjøretid ut av pseudokode med oppgitte kostnader: løkka går s ganger, og hver runde gjør lineære operasjoner på en kopi av W." },
      { del: "(b)", t: "Tester om du bruker frekvenstabeller til å sjekke at S har minst like mange av hver bokstav som W. Sensor trekker 2 poeng for å snu sammenligningen eller bytte om S og W, og «Dersom koden ikke kjører i O(w + s) får man ingen poeng» (sensorveiledning H2020)." },
      { del: "(b)", t: "Pass på ulikheten: å sjekke at frekvensene er like tester anagram i stedet for subanagram, og det gir totalt 2 poeng." },
      { del: "(c)", t: "Drøftingsoppgave: hvilken strategi lønner seg når ordboka er stor og S er kort? Det tyngste punktet er «3 poeng for å nevne at strategi 2 lønner seg hvis S er liten og D er stor» (sensorveiledning H2020)." },
      { del: "(c)", t: "Bruk størrelsene oppgaven har gitt (d, w og s) i O-notasjon. Sensor gir «Minus 3 poeng for å snakke om n uten definisjon», og minus 1 poeng uten noen referanse til O-notasjonen (sensorveiledning H2020)." },
      { del: "(d)", t: "Tester om du ser at input allerede er sortert alfabetisk, så det holder å sortere stabilt etter lengde. Sensorveiledningen sier «Dette lukter bucket sort!», med bøtter per ordlengde (sensorveiledning H2020)." },
      { del: "(d)", t: "Lengste ord skal komme først: sensor trekker 1 poeng hvis strengene er sortert fra kortest til lengst. En stabil O(n log n)-sortering på lengde gir opptil 4 poeng." }
    ],
    "H2020-8": [
      { del: "(a)", t: "Tester om du kan skrive en verifikator: sjekk at hvert par av etterfølgende noder i C er en kant i G, også paret fra siste node tilbake til første. Sensor trekker 1 poeng for å glemme denne siste kanten." },
      { del: "(a)", t: "Sertifikatet gjør jobben for deg. Sensorveiledningen gir «Ingen poeng for å finne en generell sykel, f.eks. ved hjelp av BFS/DFS» (sensorveiledning H2020)." },
      { del: "(b)", t: "Tester om du kan definisjonen av NP: JA-instanser kan verifiseres i polynomiell tid. Det holder å vise til at verifikatoren fra (a) er polynomiell, uten detaljert kjøretidsanalyse." },
      { del: "(c)", t: "Tester om du kan bruke definisjonen av 2-sammenhengende på en hamiltonsk sykel. Fordi grafen er urettet, kan du gå sykelen begge veier, så to noder har alltid to ulike veier mellom seg." },
      { del: "(d)", t: "Tester om du ser at sertifikatet C allerede gir sykelen: finn s i C og gå hver sin vei rundt til t. Sensor gir 2 poeng for å huske modulo (eller lignende) slik at du kommer rundt fra slutten til starten." },
      { del: "(d)", t: "Å lete etter stier i grafen selv lønner seg ikke: «Ingen poeng for å finne alle stier i G ved hjelp av DFS» (sensorveiledning H2020)." },
      { del: "(e)", t: "Tester om du forstår hvordan grafene slås sammen: der det finnes flere kanter mellom samme par noder, beholder du bare den med lavest vekt." },
      { del: "(f)", t: "Tester om du kan resonnere om minimale spenntrær og Kruskal på en generell graf: like vekter gir ikke nødvendigvis ett unikt spenntre, og en ikke-sammenhengende graf kan ikke spenne ut alle nodene alene." },
      { del: "(f)", t: "Svarene må begrunnes generelt: «Kun halv uttelling hvis studenten forklarer ut fra grafene fra forrige deloppgave istedenfor for en generell graf. Manglende begrunnelse gir ikke uttelling.» (sensorveiledning H2020)." },
      { del: "(g)", t: "Tester om du utnytter strukturen i grafen. I en komplett graf går det en kant direkte fra s til t, og når alle kantene har lik vekt, finner BFS korteste vei målt i antall kanter." },
      { del: "(h)", t: "Tester om du kan finne korteste avstander for hånd i en graf med parallelle kanter. Bruk den billigste kanten mellom hvert par, og husk at en sti med flere billige kanter kan slå én dyr kant." }
    ],
    "H2020-9": [
      { del: "(a)", t: "Tester om du ser at en teller holder for én tag-type: øk ved åpning, senk ved lukking. Sensor trekker 2 poeng for å glemme å sjekke at telleren aldri blir negativ, og 1 poeng for å glemme å sjekke at den er 0 til slutt." },
      { del: "(a)", t: "Å bare sammenligne antall <code>&lt;div&gt;</code> og <code>&lt;/div&gt;</code> gir totalt 1 poeng, fordi en tag kan lukkes før den er åpnet." },
      { del: "(b)", t: "Tester om du velger en stack: legg åpne-tagger på stacken, og sjekk at hver lukke-tag har samme type som den øverste. Til slutt må stacken være tom." },
      { del: "(b)", t: "Trekkene følger samme mønster: «Her vektes poeng og trekk vanligvis på samme måte som i (a).» (sensorveiledning H2020)." }
    ]
  };
})();
