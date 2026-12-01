/* Påstandene er levert av brukeren 1.12.2026 fra årets prøveeksamen,
   identifisert av brukeren som del 1 i H2025. Fasit og begrunnelser nedenfor
   er faglig utledet for guiden, ikke hentet fra en offisiell T/F-fasit. */
(function () {
  "use strict";
  var IN = window.IN, ex = IN.EXAM_SETS.H2025;
  var rows = [
    ["Alle binære søketrær med tre noder er også AVL-trær.", false, "En kjede med tre noder har høydeforskjell 2 ved roten og bryter AVL-kravet."],
    ["Det er mer effektivt å gjøre oppslag i en sortert lenket liste enn i et binært søketre.", false, "En lenket liste krever generelt O(n) søk. Et balansert søketre bruker O(log n). Et ubalansert søketre kan være lineært; påstanden er ingen generell regel."],
    ["Et binært søketre er avhengig av en god hashfunksjon.", false, "Søketreet bruker sammenligninger og trestruktur, ikke hashing."],
    ["Den minste verdien i et binært søketre kan finnes ved å følge venstre-kanter frem til første node som ikke har et venstre barn.", true, "Alle mindre verdier ligger mot venstre. I et ikke-tomt søketre er noden lengst til venstre minimum."],
    ["Et binært søketre er et søketre der hver verdi enten er 0 eller 1.", false, "Binær viser til høyst to barn per node, ikke til hvilke verdier som lagres."],
    ["En binær heap som er implementert med noder og pekere kan ha like god kjørekompleksitet på innsetting og fjerning av minste som en binær heap som er implementert med et array.", true, "Med antall noder kan indeksens binære sifre styre en sti til siste/neste blad i O(log n). Bobling opp eller ned tar også O(log n), som i array-varianten."],
    ["Man kan implementere en prioritetskø som en sortert liste, der innsetting er i O(n) og fjerne minste er i O(1).", true, "Hold minste ved enden som kan fjernes i konstant tid. Å finne og sette inn på riktig plass kan koste O(n)."],
    ["Man kan implementere en prioritetskø som et usortert array, der innsetting er i O(n) og fjerne minste er i O(1).", false, "I den vanlige representasjonen må fjerne-minste søke gjennom det usorterte arrayet: O(n). Innsetting bakerst er normalt O(1) amortisert. Dette er de motsatte kostnadene."],
    ["Et Huffman-tre vil alltid være minst like balansert som et AVL-tre.", false, "Huffman optimaliserer vektet kodelengde, ikke høydebalanse. Skjeve frekvenser kan gi et skjevt Huffman-tre."],
    ["I et Huffman-tre forekommer symbolene som løvnoder.", true, "Symbolene lagres i bladene. Indre noder representerer sammenslåtte frekvenser."],
    ["En sorteringsalgoritme er stabil hvis den alltid bruker like mange steg på å sortere n elementer.", false, "Stabilitet betyr at elementer med lik nøkkel beholder sin innbyrdes rekkefølge."],
    ["En sorteringsalgoritme kalles in-place dersom den garanterer at ingen elementer bytter plass.", false, "In-place handler om lite ekstra arbeidsminne. Elementene kan flyttes og byttes."],
    ["Den sorteringsalgoritmen som gjør færrest bytter vil alltid være den som har lavest kjøretidskompleksitet.", false, "Også sammenligninger og andre operasjoner teller. Selectionsort gjør få bytter, men bruker O(n²) sammenligninger."],
    ["En komplett graf med tre eller flere noder kan ikke være et tre.", true, "En komplett enkel urettet graf med minst tre noder har en trekant, og dermed en sykel. Et tre er asyklisk."],
    ["Det er garantert ingen sykler innad i en sterkt sammenhengende komponent.", false, "En rettet sykel med flere noder er selv en sterkt sammenhengende komponent."],
    ["To noder fra forskjellige sterkt sammenhengende komponenter kan ikke inngå i samme sykel.", true, "Langs en rettet sykel finnes en sti i begge retninger mellom nodene. Da tilhører de samme sterkt sammenhengende komponent."],
    ["En node er en separasjonsnode hvis og bare hvis den har mer enn én nabo.", false, "Graden alene avgjør ikke. Alle noder i en trekant har to naboer, men ingen er separasjonsnoder."],
    ["Alle grafer som inneholder en separasjonsnode er også trær.", false, "To trekanter som deler én node, har en separasjonsnode og inneholder sykler. Grafen er ikke et tre."],
    ["Alle trær med tre eller flere noder inneholder minst én separasjonsnode.", true, "Et slikt tre har minst én indre node med minst to naboer. Når noden fjernes, havner grenene i ulike komponenter."],
    ["Hvis du forbinder to vilkårlige separasjonsnoder med en kant, vil ingen av dem forbli separasjonsnoder.", false, "Kanten forsvinner når en av endenodene fjernes. Den reparerer derfor ikke oppdelingen som fjerning av endenoden skaper."],
    ["Hvis du forbinder to vilkårlige separasjonsnoder med en kant, vil begge forbli separasjonsnoder.", true, "Fjern én av endenodene: den nye kanten fjernes samtidig, så oppdelingen ved fjerning av noden består. Det samme gjelder den andre endenoden."],
    ["En graf består av en mengde med noder og en mengde med kanter.", true, "Dette er definisjonen G = (V, E)."],
    ["Hvis to algoritmer som løser samme problem har samme kjøretidskompleksitet, så vil de også være like raske i praksis.", false, "Konstanter, minnetilgang og detaljer i implementasjonen kan gi stor forskjell, selv med samme asymptotiske vekst."],
    ["Alle algoritmer som er i O(n) er også i O(n²).", true, "O er en øvre grense. En lineær øvre grense er også en kvadratisk øvre grense for store nok n."],
    ["Alle algoritmer som er i O(n) er også i O(1).", false, "En algoritme som må lese alle n elementer, er lineær og er ikke begrenset av en konstant uavhengig av n."],
    ["Innsetting og oppslag med linear probing er avhengig av en god hashfunksjon for å være effektive.", true, "Dårlig spredning gir mange kollisjoner og lange probe-sekvenser. En lav load factor er også viktig; god hashing alene er ingen garanti." ]
  ];
  ex.missing = null;
  ex.groups.splice(1, 0, { title: "Del 1 · Sant/usant · 26 poeng", custom: function () {
    return [{ key: "SET-H2025-TF", id: "o-SET-H2025-TF", year: "H2025", parent: "H2025-TF", theme: "del1",
      oppgave_nr: "Del 1", title: "26 sant/usant-påstander", points: 26,
      kilde: "Påstander levert av brukeren fra prøveeksamen 2026, identifisert som H2025 del 1. Fasit: guidens faglige utledning.",
      oppgave: IN.el("div", { html: "<p>Ta stilling til hver påstand. Ubesvart teller som feil, så det lønner seg å svare på alle.</p><p class=\"small muted\">Påstandene er levert fra årets prøveeksamen og oppgitt som H2025. Fasit og forklaringer er faglig utledet for guiden; ingen separat offisiell T/F-fasit er brukt.</p>" }),
      perfekt: { type: "eksamen", svar: rows.map(function (r, i) { return { del: String(i + 1), tekst: "<p><b>" + (r[1] ? "Sant." : "Usant.") + "</b> " + r[2] + "</p>" }; }),
        sensor: { kilde: "Kilde: sensorveiledning IN2010 H2025, side 2 (poengregelen).", deler: [{ kriterier: "<p>Hver oppgave teller ett poeng, og for å få den totale poengsummen for den første delen skalerer vi poengene med formelen 2 · max(n − 13, 0), hvor n er antall spørsmål som er korrekt besvart.</p>" }], merknad: "Regelen ovenfor er fra sensorveiledningen. Den konkrete T/F-fasiten i Løsning er guidens faglige utledning fra påstandene levert av brukeren." } },
      inspera: { type: "M", kolonner: ["Sant", "Usant"], rader: rows.map(function (r, i) { return { s: "(" + (i + 1) + ") " + r[0], svar: r[1] ? 0 : 1, explain: r[2] }; }),
        regelTekst: "2 · max(n − 13, 0), der n er antall riktige. Ubesvart teller som feil. Maks 26 poeng.", regel: { riktig: 1, feil: -1, blankt: -1, min: 0, maks: 26 } }
    }];
  } });
})();
