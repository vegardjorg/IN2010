/* Påstandene er levert av brukeren 1.12.2026 fra årets prøveeksamen,
   identifisert av brukeren som del 1 i H2025. Sensorveiledningen for H2025 gir bare
   poengregelen for del 1, ingen fasit per påstand. Fasit og forklaringer nedenfor er
   derfor faglig utledet for guiden, ikke hentet fra en offisiell T/F-fasit.

   Hver påstand: s (påstanden), svar, tema, kort (svaret og grunnen i én setning),
   mer (kort begrunnelse og eksempel), felle (den typiske feilen), illu (valgfri figur,
   tegnes av IN.tfIllu i assets/js/tf-illu.js). Forklaringen vises først etter at påstanden
   er besvart, så figurene avslører ikke svaret på forhånd.

   IN.H2025_TF brukes både av eksamenssettet (eksamen-2025.html) og av testen i
   00-begreper.html#fane=test. */
(function () {
  "use strict";
  var IN = window.IN;

  var STI = [{ id: "a", x: 20, y: 75 }, { id: "b", x: 80, y: 75, cls: "hi" }, { id: "c", x: 140, y: 75, cls: "dim" }, { id: "d", x: 200, y: 75, cls: "hi" }, { id: "e", x: 260, y: 75 }];
  var STI_KANTER = [{ a: "a", b: "b" }, { a: "b", b: "c" }, { a: "c", b: "d" }, { a: "d", b: "e" }, { a: "b", b: "d", cls: "ny", bend: -55 }];
  var STI_ALT = "Stien a, b, c, d, e med en ny kant mellom b og d. b og d er fortsatt separasjonsnoder, c er det ikke lenger.";
  var STI_CAP = "Stiplet: den nye kanten {b, d}. Fjern b: a blir alene. Fjern d: e blir alene. Kanten {b, d} forsvinner jo sammen med noden. Men c er ikke lenger separasjonsnode.";

  var rows = [
    { s: "Alle binære søketrær med tre noder er også AVL-trær.", svar: false, tema: "AVL",
      kort: "Tre noder kan ligge som en kjede, og da er høydeforskjellen ved roten 2.",
      mer: "Sett inn 1, 2, 3 i den rekkefølgen i et vanlig binært søketre. Roten 1 har et tomt venstre subtre (høyde −1) og et høyre subtre med høyde 1. Forskjellen er 2, men AVL tillater høyst 1. Treet er et gyldig binært søketre, men ikke et AVL-tre.",
      felle: "Å tenke at tre noder er for lite til at treet kan bli skjevt. Ett moteksempel holder for å gjøre en «alle»-påstand usann.",
      illu: { type: "tree", alt: "Kjede med nodene 1, 2 og 3, der hver node bare har et høyre barn.",
        cap: "Innsetting av 1, 2, 3 gir en kjede. Ved roten er høydene −1 (venstre) og 1 (høyre).",
        root: { v: 1, cls: "bad", note: "−1 mot 1", r: { v: 2, note: "høyde 1", r: { v: 3, note: "høyde 0" } } } } },

    { s: "Det er mer effektivt å gjøre oppslag i en sortert lenket liste enn i et binært søketre.", svar: false, tema: "Søketrær",
      kort: "En lenket liste må gås gjennom fra starten, så oppslag er O(n) selv om lista er sortert.",
      mer: "Binærsøk krever at vi kan hoppe rett til midten, og det kan vi bare i et array. Et binært søketre bruker O(h), der h er høyden. I verste fall er treet en kjede og like tregt som lista, men aldri tregere, og et balansert søketre gir O(log n).",
      felle: "Ordet «sortert» lokker fram binærsøk. Sortering hjelper bare når du kan slå opp på indeks." },

    { s: "Et binært søketre er avhengig av en god hashfunksjon.", svar: false, tema: "Søketrær",
      kort: "Et binært søketre finner veien ved å sammenligne nøkler med mindre enn og større enn, ikke ved å hashe.",
      mer: "Hashfunksjoner hører til hashmap og hashset. I et søketre er det høyden på treet som avgjør kjøretiden, ikke hvor godt nøklene spres.",
      felle: "Å blande sammen to strukturer fordi begge brukes til oppslag." },

    { s: "Den minste verdien i et binært søketre kan finnes ved å følge venstre-kanter frem til første node som ikke har et venstre barn.", svar: true, tema: "Søketrær",
      kort: "Alt som er mindre enn en node, ligger i venstre subtre, så når en node mangler venstre barn, finnes det ikke noe mindre.",
      mer: "Følg venstre-pekeren fra roten til den er null. Det tar O(h). I treet under er 2 minst, selv om 2 har et høyre barn.",
      felle: "Å lete etter den første løvnoden. Den minste noden kan godt ha et høyre barn, slik 2 har her.",
      illu: { type: "tree", alt: "Søketre med rot 6, venstre barn 2 og høyre barn 9. 2 har høyre barn 4, og 4 har venstre barn 3. Stien fra 6 til 2 er markert.",
        cap: "Én gang til venstre, og så stopp: 2 har ikke venstre barn og er minst, men er ingen løvnode.",
        root: { v: 6, cls: "hi", l: { v: 2, cls: "ok", edge: "hi", r: { v: 4, l: { v: 3 } } }, r: { v: 9 } } } },

    { s: "Et binært søketre er et søketre der hver verdi enten er 0 eller 1.", svar: false, tema: "Søketrær",
      kort: "«Binært» betyr at hver node har høyst to barn, ikke at verdiene er 0 eller 1.",
      mer: "Verdiene kan være hva som helst som kan sammenlignes: tall, ord, datoer. Det som gjør treet til et søketre, er at venstre subtre har mindre verdier og høyre subtre større.",
      felle: "Å lese «binær» som totallssystemet. Her betyr det to barn." },

    { s: "En binær heap som er implementert med noder og pekere kan ha like god kjørekompleksitet på innsetting og fjerning av minste som en binær heap som er implementert med et array.", svar: true, tema: "Heap",
      kort: "Treet har samme form og høyde O(log n) enten det ligger i et array eller i noder, så bobling opp og ned koster det samme.",
      mer: "Det eneste arrayet gir gratis, er å finne neste ledige plass og den siste noden. Med pekere kan vi finne dem i O(log n): nummerer plassene 1, 2, 3, … i nivåorden, skriv nummeret i totallssystemet, dropp første 1 og les resten fra venstre (0 = gå til venstre, 1 = gå til høyre). Med n = 5 er neste plass nummer 6, som er 110: høyre, så venstre. Med forelderpekere kan vi boble opp. Da blir både insert og removeMin O(log n).",
      felle: "Å tro at pekervarianten må lete gjennom hele treet etter siste node. Ordet «kan» betyr at det holder at det finnes én måte.",
      illu: { type: "tree", alt: "Heap med plassene 1 til 5 og en stiplet ny plass 6 som venstre barn av 3. Stien 1, 3, 6 er markert.",
        cap: "Tallene er plassnumre, ikke verdier. Plass 6 er 110 i totallssystemet. Dropp første 1: «1» betyr høyre, «0» betyr venstre.",
        root: { v: 1, cls: "hi", l: { v: 2, l: { v: 4 }, r: { v: 5 } }, r: { v: 3, cls: "hi", edge: "hi", l: { v: 6, cls: "ny", edge: "hi" } } } } },

    { s: "Man kan implementere en prioritetskø som en sortert liste, der innsetting er i O(n) og fjerne minste er i O(1).", svar: true, tema: "Prioritetskø",
      kort: "Hold lista sortert med minste element der det kan tas ut direkte, så koster fjerne minste O(1) og innsetting O(n).",
      mer: "Innsetting må lete fram riktig plass, og i et array også flytte elementer. Det er O(n). Minste ligger alltid ytterst og tas ut i O(1), for eksempel først i en lenket liste eller sist i et array som er sortert synkende.",
      felle: "Å legge minste i A[0] i et array. Da må alle de andre flyttes ett hakk når den fjernes, og det blir O(n). Påstanden sier «kan», så det holder at én variant fungerer." },

    { s: "Man kan implementere en prioritetskø som et usortert array, der innsetting er i O(n) og fjerne minste er i O(1).", svar: false, tema: "Prioritetskø",
      kort: "Det er omvendt: innsetting bakerst er O(1), men minste kan ligge hvor som helst og må letes fram i O(n).",
      mer: "«Innsetting er i O(n)» stemmer for så vidt, for O er en øvre grense og O(1) er også O(n). Det er «fjerne minste er i O(1)» som gjør påstanden usann: i et usortert array vet vi ikke hvor minste ligger uten å se på alle elementene.",
      felle: "Å blande sammen med den sorterte lista i påstanden over, der kostnadene er motsatt." },

    { s: "Et Huffman-tre vil alltid være minst like balansert som et AVL-tre.", svar: false, tema: "Huffman",
      kort: "Formen på et Huffman-tre bestemmes av frekvensene, og skjeve frekvenser gir et skjevt tre.",
      mer: "Med frekvensene 1, 1, 2, 4, 8 slås de to minste sammen hver gang, og treet blir en kjede med høyde 4 for bare fem symboler. Et AVL-tre med fem noder har høyde høyst 2. Huffman gjør den samlede kodelengden (vektet med frekvens) så liten som mulig, ikke høyden.",
      felle: "Å tro at «optimal kode» betyr «balansert tre». Vanlige symboler skal ha korte koder, så treet blir skjevt med vilje.",
      illu: { type: "tree", alt: "Huffman-tre for A:1, B:1, C:2, D:4, E:8. Hver sammenslåing henger seg på den forrige, så treet blir en kjede med høyde 4.",
        cap: "A:1 og B:1 blir 2, så 2 + C:2 blir 4, så 4 + D:4 blir 8, og til slutt 8 + E:8 blir 16. Symbolene (markert) er løvnoder.",
        root: { v: 16, l: { v: 8, l: { v: 4, l: { v: 2, l: { v: "A:1", cls: "hi" }, r: { v: "B:1", cls: "hi" } }, r: { v: "C:2", cls: "hi" } }, r: { v: "D:4", cls: "hi" } }, r: { v: "E:8", cls: "hi" } } } },

    { s: "I et Huffman-tre forekommer symbolene som løvnoder.", svar: true, tema: "Huffman",
      kort: "Hvert symbol starter som en egen node, og sammenslåingene lager bare nye interne noder over dem.",
      mer: "Koden for et symbol er stien fra roten ned til løvnoden, for eksempel 0 for venstre og 1 for høyre. Siden ingen symboler ligger i interne noder, kan ingen kode være starten på en annen kode.",
      felle: "Å tro at interne noder også har et symbol. De har bare summen av frekvensene under seg." },

    { s: "En sorteringsalgoritme er stabil hvis den alltid bruker like mange steg på å sortere n elementer.", svar: false, tema: "Stabilitet",
      kort: "Stabil betyr at like nøkler beholder rekkefølgen de hadde før sorteringen. Det har ingenting med antall steg å gjøre.",
      mer: "Ta to elementer med samme nøkkel, 3a og 3b, der 3a står først. En stabil sortering gir 1, 3a, 3b. Gir den 1, 3b, 3a, er den ustabil, selv om resultatet er riktig sortert på nøkkel. Stabilitet er nyttig når vi sorterer på flere nøkler etter hverandre.",
      felle: "Å forveksle «stabil» med «forutsigbar kjøretid». Spør deg selv: hva skjer med to like nøkler?",
      illu: { type: "rows", alt: "Før: 3a, 1, 3b. Stabil sortering: 1, 3a, 3b. Ustabil sortering: 1, 3b, 3a.",
        cap: "Begge resultatene er sortert på nøkkel. Bare den stabile beholder a foran b.",
        rows: [
          { t: "Før", cells: [{ v: "3", sub: "a", cls: "a" }, { v: "1" }, { v: "3", sub: "b", cls: "b" }] },
          { t: "Stabil", cells: [{ v: "1" }, { v: "3", sub: "a", cls: "a" }, { v: "3", sub: "b", cls: "b" }] },
          { t: "Ustabil", cells: [{ v: "1" }, { v: "3", sub: "b", cls: "b" }, { v: "3", sub: "a", cls: "a" }] }
        ] } },

    { s: "En sorteringsalgoritme kalles in-place dersom den garanterer at ingen elementer bytter plass.", svar: false, tema: "In-place",
      kort: "In-place betyr at algoritmen sorterer i selve arrayet uten en ekstra datastruktur for elementene, og elementene bytter gjerne plass hele tiden.",
      mer: "Quicksort og Heapsort er in-place og bytter mye. Merge sort fletter via et hjelpearray og er derfor ikke in-place. En algoritme der ingen elementer bytter plass, sorterer jo ingenting.",
      felle: "Å lese «in-place» som at elementene blir der de er. Det handler om minnet, ikke om flytting." },

    { s: "Den sorteringsalgoritmen som gjør færrest bytter vil alltid være den som har lavest kjøretidskompleksitet.", svar: false, tema: "Sortering",
      kort: "Kjøretiden teller alt arbeid, også sammenligninger, ikke bare bytter.",
      mer: "Selection sort gjør høyst n − 1 bytter, men bruker O(n²) sammenligninger for å finne minste i hver runde. Heapsort gjør flere bytter, men er O(n log n). Færrest bytter er altså ikke det samme som raskest.",
      felle: "Å måle kjøretid med én type operasjon. Spør heller: hva gjør algoritmen mest av?" },

    { s: "En komplett graf med tre eller flere noder kan ikke være et tre.", svar: true, tema: "Grafer",
      kort: "En komplett graf med tre eller flere noder inneholder en trekant, altså en sykel, og et tre har ingen sykler.",
      mer: "Du kan også telle kanter: et tre med n noder har nøyaktig n − 1 kanter, mens en komplett graf har n(n − 1)/2. For n = 3 er det 3 mot 2, og forskjellen vokser med n.",
      felle: "Å overse hvorfor det står «tre eller flere». Med to noder er den komplette grafen én kant, og det er et tre." },

    { s: "Det er garantert ingen sykler innad i en sterkt sammenhengende komponent.", svar: false, tema: "SCC",
      kort: "Det er omvendt: i en sterkt sammenhengende komponent med minst to noder finnes det alltid en sykel.",
      mer: "Kan u nå v og v nå u, danner de to stiene til sammen en sykel. Den rettede sykelen a → b → c → a er selv én sterkt sammenhengende komponent. Det som er asyklisk, er grafen vi får når hver komponent slås sammen til én node.",
      felle: "Å blande komponentene med kantene mellom dem. Syklene ligger inni komponentene, ikke mellom dem.",
      illu: { type: "graph", w: 140, h: 146, alt: "Rettet sykel a til b til c og tilbake til a. Alle tre nodene er én sterkt sammenhengende komponent.",
        cap: "a → b → c → a: alle når alle, så de tre nodene er én komponent, og den inneholder en sykel.",
        groups: [{ x: 3, y: 4, w: 134, h: 138, t: "én komponent" }],
        nodes: [{ id: "a", x: 70, y: 30 }, { id: "b", x: 112, y: 96 }, { id: "c", x: 28, y: 96 }],
        edges: [{ a: "a", b: "b", cls: "hi" }, { a: "b", b: "c", cls: "hi" }, { a: "c", b: "a", cls: "hi" }], directed: true } },

    { s: "To noder fra forskjellige sterkt sammenhengende komponenter kan ikke inngå i samme sykel.", svar: true, tema: "SCC",
      kort: "Ligger to noder på samme rettede sykel, kan de nå hverandre begge veier, og da hører de til samme komponent.",
      mer: "Følg sykelen fra u til v, og videre fra v tilbake til u. Det er nettopp kravet for at u og v er i samme sterkt sammenhengende komponent. Mellom to ulike komponenter kan det gå kanter, men bare én vei.",
      felle: "Å tro at en kant mellom to komponenter gir en sykel. Uten en vei tilbake blir det ingen sykel.",
      illu: { type: "graph", w: 200, h: 150, alt: "To komponenter: a og b peker på hverandre, c og d peker på hverandre. En kant går fra b til c, men ingen vei går tilbake.",
        cap: "Kanten b → c går bare én vei. Derfor kan ingen sykel inneholde både b og c.",
        groups: [{ x: 0, y: 4, w: 80, h: 142, t: "komponent 1" }, { x: 120, y: 4, w: 80, h: 142, t: "komponent 2" }],
        nodes: [{ id: "a", x: 40, y: 30 }, { id: "b", x: 40, y: 100 }, { id: "c", x: 160, y: 100 }, { id: "d", x: 160, y: 30 }],
        edges: [{ a: "a", b: "b", bend: 14 }, { a: "b", b: "a", bend: 14 }, { a: "c", b: "d", bend: 14 }, { a: "d", b: "c", bend: 14 }, { a: "b", b: "c", cls: "hi" }], directed: true } },

    { s: "En node er en separasjonsnode hvis og bare hvis den har mer enn én nabo.", svar: false, tema: "2-sammenheng",
      kort: "Graden alene avgjør ikke: i en trekant har alle nodene to naboer, men ingen av dem er separasjonsnoder.",
      mer: "En separasjonsnode deler grafen i flere deler når den fjernes sammen med kantene sine. Fjerner du en node i trekanten, henger de to andre fortsatt sammen. I stien a, b, c er derimot b en separasjonsnode. Bare den ene retningen stemmer: i en sammenhengende graf har en separasjonsnode minst to naboer.",
      felle: "«Hvis og bare hvis» krever at begge retninger holder. Ett moteksempel for én av retningene gjør påstanden usann.",
      illu: { type: "graph", w: 300, h: 132, alt: "Til venstre en trekant x, y, z der alle har to naboer. Til høyre stien a, b, c der b er separasjonsnode.",
        cap: "Venstre: alle har to naboer, ingen er separasjonsnode. Høyre: fjerner du b, blir a og c skilt.",
        nodes: [{ id: "x", x: 65, y: 25 }, { id: "y", x: 100, y: 88 }, { id: "z", x: 30, y: 88 },
          { id: "a", x: 170, y: 56 }, { id: "b", x: 225, y: 56, cls: "hi" }, { id: "c", x: 280, y: 56 }],
        edges: [{ a: "x", b: "y" }, { a: "y", b: "z" }, { a: "z", b: "x" }, { a: "a", b: "b" }, { a: "b", b: "c" }],
        labels: [{ x: 65, y: 124, t: "ingen skiller" }, { x: 225, y: 100, t: "b skiller", cls: "ok" }] } },

    { s: "Alle grafer som inneholder en separasjonsnode er også trær.", svar: false, tema: "2-sammenheng",
      kort: "To trekanter som deler én node har en separasjonsnode, men inneholder sykler og er derfor ikke et tre.",
      mer: "Fjerner du den delte noden c, faller grafen i to deler, så c er en separasjonsnode. Likevel har grafen to sykler. Det som stemmer, er den andre veien: et tre med minst tre noder har alltid en separasjonsnode.",
      felle: "Å snu en sann påstand. «Trær har separasjonsnoder» betyr ikke at «grafer med separasjonsnoder er trær».",
      illu: { type: "graph", w: 170, h: 120, alt: "To trekanter a, b, c og c, d, e som deler noden c. c er separasjonsnode, og grafen har to sykler.",
        cap: "c er separasjonsnode, men grafen har to sykler. Den er ikke et tre.",
        nodes: [{ id: "a", x: 25, y: 25 }, { id: "b", x: 25, y: 95 }, { id: "c", x: 85, y: 60, cls: "hi" }, { id: "d", x: 145, y: 25 }, { id: "e", x: 145, y: 95 }],
        edges: [{ a: "a", b: "b" }, { a: "b", b: "c" }, { a: "c", b: "a" }, { a: "c", b: "d" }, { a: "d", b: "e" }, { a: "e", b: "c" }] } },

    { s: "Alle trær med tre eller flere noder inneholder minst én separasjonsnode.", svar: true, tema: "2-sammenheng",
      kort: "Et tre med minst tre noder har en node med minst to naboer, og fjerner du den, faller treet fra hverandre.",
      mer: "I et tre finnes det nøyaktig én sti mellom hvert par av noder. Fjerner du en node midt på en slik sti, finnes det ingen annen vei. Alle noder med to eller flere naboer er derfor separasjonsnoder, mens løvnodene ikke er det.",
      felle: "Å overse hvorfor det står «tre eller flere». Et tre med to noder er bare én kant, og ingen av nodene er separasjonsnode." },

    { s: "Hvis du forbinder to vilkårlige separasjonsnoder med en kant, vil ingen av dem forbli separasjonsnoder.", svar: false, tema: "2-sammenheng",
      kort: "Begge endenodene forblir separasjonsnoder, fordi den nye kanten forsvinner sammen med noden når vi fjerner den.",
      mer: "Fjerner du u, fjernes alle kantene til u, også den nye kanten {u, v}. Grafen uten u er da akkurat den samme som før kanten kom, og den var delt. Det samme gjelder v.",
      felle: "Å tro at en ny kant reparerer endenodene. Den kan gjøre at andre noder slutter å være separasjonsnoder, slik c gjør i figuren, men ikke endenodene selv.",
      illu: { type: "graph", w: 280, h: 96, alt: STI_ALT, cap: STI_CAP, nodes: STI, edges: STI_KANTER } },

    { s: "Hvis du forbinder to vilkårlige separasjonsnoder med en kant, vil begge forbli separasjonsnoder.", svar: true, tema: "2-sammenheng",
      kort: "Den nye kanten forsvinner når en av endenodene fjernes, så grafen uten noden er like delt som før.",
      mer: "Fjerner du u, forsvinner også kanten {u, v}, og resten av grafen er nøyaktig som før kanten ble lagt til. Den var delt, og den er fortsatt delt. Samme argument gjelder v.",
      felle: "Å se på hele grafen med den nye kanten i stedet for å fjerne noden først. Testen er alltid: fjern noden og kantene dens, og se om resten henger sammen.",
      illu: { type: "graph", w: 280, h: 96, alt: STI_ALT, cap: STI_CAP, nodes: STI, edges: STI_KANTER } },

    { s: "En graf består av en mengde med noder og en mengde med kanter.", svar: true, tema: "Grafer",
      kort: "Dette er definisjonen: en graf G = (V, E) består av en mengde noder V og en mengde kanter E.",
      mer: "Hver kant forbinder to noder, {u, v} for urettet og (u, v) for rettet. Kantmengden kan godt være tom.",
      felle: "Å lete etter et lurespørsmål i en ren definisjon. Noen påstander er rett og slett sanne." },

    { s: "Hvis to algoritmer som løser samme problem har samme kjøretidskompleksitet, så vil de også være like raske i praksis.", svar: false, tema: "Stor O",
      kort: "Samme O-klasse sier bare hvordan kjøretiden vokser, ikke hvor rask algoritmen er.",
      mer: "O skjuler konstantfaktorer og lavere ordens ledd. En algoritme som bruker n steg og en som bruker 100n steg, er begge O(n), men den ene er hundre ganger tregere. I praksis spiller også minnebruk og detaljer i implementasjonen inn.",
      felle: "Å lese O som en stoppeklokke. O sammenligner hvordan kjøretiden vokser for store n." },

    { s: "Alle algoritmer som er i O(n) er også i O(n²).", svar: true, tema: "Stor O",
      kort: "O er en øvre grense, og det som vokser høyst lineært, vokser også høyst kvadratisk.",
      mer: "Er kjøretiden høyst c · n, er den også høyst c · n² når n ≥ 1. O(n²) er bare en løsere øvre grense. O(n) er den mest presise, men O(n²) er ikke feil.",
      felle: "Å lese O(n²) som «nøyaktig kvadratisk». O betyr «høyst»." },

    { s: "Alle algoritmer som er i O(n) er også i O(1).", svar: false, tema: "Stor O",
      kort: "Retningen er motsatt: alt som er i O(1), er også i O(n), men ikke omvendt.",
      mer: "Å summere n tall krever at vi ser på alle n tallene, så arbeidet vokser med n og kan ikke holdes under en fast konstant. Ett slikt moteksempel gjør «alle»-påstanden usann.",
      felle: "Å snu påstanden over. Fra O(n) til O(n²) går fint, fordi grensen blir løsere. Fra O(n) til O(1) krever en strammere grense, og den holder ikke generelt." },

    { s: "Innsetting og oppslag med linear probing er avhengig av en god hashfunksjon for å være effektive.", svar: true, tema: "Hashing",
      kort: "Med linear probing havner kollisjoner i nabocellene, så en dårlig hashfunksjon gir lange klynger som må gås gjennom.",
      mer: "Sender hashfunksjonen mange nøkler til samme område, vokser en sammenhengende klynge. Innsetting og oppslag må gå gjennom klyngen celle for celle, og i verste fall blir det O(n). Forventet O(1) forutsetter både en god hashfunksjon og en lav nok load factor.",
      felle: "Å tro at linear probing løser kollisjoner gratis. Probing flytter bare problemet til nabocellen.",
      illu: { type: "array", idx: true, alt: "Array med plass 0 til 9. Nøklene 13, 23, 33, 43 og 53 ligger på plass 3 til 7. Nøkkelen 63 havner på plass 8.",
        cap: "Med h(k) = k mod 10 hasher alle nøklene til 3. Nøkkel 63 må forbi fem opptatte celler før den finner plass 8.",
        note: [{ i: 3, t: "h = 3" }, { i: 8, t: "63" }],
        cells: [{}, {}, {}, { v: 13, cls: "hi" }, { v: 23, cls: "hi" }, { v: 33, cls: "hi" }, { v: 43, cls: "hi" }, { v: 53, cls: "hi" }, { v: 63, cls: "ny" }, {}] } }
  ];

  function forklaring(r, medSvar) {
    var h = "<p>" + (medSvar ? "<b>" + (r.svar ? "Sant." : "Usant.") + "</b> " : "") + r.kort + "</p>";
    if (r.mer) h += "<p>" + r.mer + "</p>";
    if (r.illu && IN.tfIllu) h += IN.tfIllu.html(r.illu);
    if (r.felle) h += '<p class="tf-felle"><b>Typisk felle:</b> ' + r.felle + "</p>";
    return h;
  }

  // Til IN.tfTest (00-begreper.html#fane=test). «Riktig svar: …» vises der allerede.
  IN.H2025_TF = rows.map(function (r) { return { s: r.s, answer: r.svar, explain: forklaring(r, false), tema: r.tema }; });

  var ex = IN.EXAM_SETS && IN.EXAM_SETS.H2025;
  if (!ex) return;
  ex.missing = null;
  ex.groups.splice(1, 0, { title: "Del 1 · Sant/usant · 26 poeng", custom: function () {
    return [{ key: "SET-H2025-TF", id: "o-SET-H2025-TF", year: "H2025", parent: "H2025-TF", theme: "del1",
      oppgave_nr: "Del 1", title: "26 sant/usant-påstander", points: 26,
      kilde: "Påstander levert av brukeren fra prøveeksamen 2026, identifisert som H2025 del 1. Fasit: guidens faglige utledning.",
      oppgave: IN.el("div", { html: "<p>Ta stilling til hver påstand. Ubesvart teller som feil, så det lønner seg å svare på alle.</p><p class=\"small muted\">Påstandene er levert fra årets prøveeksamen og oppgitt som H2025. Sensorveiledningen gir bare poengregelen for del 1, ingen fasit per påstand. Fasit og forklaringer er derfor faglig utledet for guiden.</p>" }),
      perfekt: { type: "eksamen", svar: rows.map(function (r, i) { return { del: String(i + 1), tekst: forklaring(r, true) }; }),
        sensor: { kilde: "Kilde: sensorveiledning IN2010 H2025, side 2 (poengregelen).", deler: [{ kriterier: "<p>Hver oppgave teller ett poeng, og for å få den totale poengsummen for den første delen skalerer vi poengene med formelen 2 · max(n − 13, 0), hvor n er antall spørsmål som er korrekt besvart.</p>" }], merknad: "Regelen ovenfor er fra sensorveiledningen. Den konkrete T/F-fasiten i Løsning er guidens faglige utledning fra påstandene levert av brukeren." } },
      inspera: { type: "M", kolonner: ["Sant", "Usant"], rader: rows.map(function (r, i) { return { s: "(" + (i + 1) + ") " + r.s, svar: r.svar ? 0 : 1, explain: forklaring(r, false) }; }),
        regelTekst: "2 · max(n − 13, 0), der n er antall riktige. Ubesvart teller som feil. Maks 26 poeng.", regel: { riktig: 1, feil: -1, blankt: -1, min: 0, maks: 26 } }
    }];
  } });
})();
