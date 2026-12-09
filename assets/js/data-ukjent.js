/* ============================================================
   IN2010 guide · data-ukjent.js
   Steg-for-steg-analyser av alle eksamensoppgavene med ukjente
   algoritmer, nye datastrukturer og strategidrøfting (H2020–H2025),
   pluss en interaktiv drill-quiz for fanen «Ukjent & drøfting»
   på 07-strategi.html. Klassisk script (ingen ES-moduler).
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});

  IN.UKJENT = {
    /* De 8 eksamensoppgavene som tester ukjent algoritme / ny struktur / drøfting */
    CASES: [
      {
        id: "gnome",
        label: "H2023 · Gnome sort",
        kat: "Ukjent pseudokode",
        poeng: "10 p",
        side: "sortering",
        kortId: "exam-gnome",
        emneLenke: "01-sortering.html#fane=gnome",
        kortTittel: "H2023 Oppgave 4 · Gnome sort (10 p)",
        forstaa: [
          "Kjør pseudokoden på et lite eksempel som <code>[5, 2, 4]</code> med én peker <code>i = 0</code>.",
          "<code>i = 0</code>: går fram til <code>i = 1</code>. Ser <code>5 &gt; 2</code> → bytter til <code>[2, 5, 4]</code> og går <i>tilbake</i> til <code>i = 0</code>.",
          "<code>i = 0 → 1 → 2</code>: ser <code>5 &gt; 4</code> → bytter til <code>[2, 4, 5]</code> og går tilbake til <code>i = 1</code>. Ser <code>2 ≤ 4</code> → går fram til <code>i = 2 → 3</code> og stopper.",
          "<b>Invariante:</b> alt til venstre for <code>i</code> er alltid sortert seg imellom. Når et mindre element dukker opp, dyttes det bakover med nabobytter til det står på riktig plass — og så vandrer <code>i</code> steg for steg fram igjen."
        ],
        kjoretid: [
          "<b>Beste tilfelle – O(n):</b> når arrayet allerede er sortert, slår <code>if</code>-testen aldri til. <code>i</code> økes fra 0 til n uten et eneste tilbakesteg → n sammenligninger.",
          "<b>Verste tilfelle – O(n²):</b> når arrayet er omvendt sortert (f.eks. <code>[n, …, 2, 1]</code>). Element k må dyttes k steg tilbake til indeks 0 (k bytter), og deretter må <code>i</code> gå k steg fram igjen (+k sammenligninger).",
          "<b>Utregning:</b> totalt <code>1 + 2 + … + (n − 1) = n(n − 1)/2</code> bytter og omtrent <code>2 · n(n − 1)/2 ≈ n²</code> steg → <b>O(n²)</b>.",
          "<b>Egenskaper:</b> bytter bare naboer ved strengt større (<code>A[i−1] &gt; A[i]</code>) → <b>stabil</b>. Bruker bare indeksen <code>i</code> → <b>in-place</b>."
        ],
        ligner: "<b>Insertion sort.</b> Begge holder venstre del sortert og setter inn neste element ved å flytte det bakover med nabobytter. De gjør <i>eksakt like mange bytter</i>. Forskjellen er at Insertion sort husker hvor den var i ytre løkke og hopper rett dit, mens Gnome sort bare har én indeks <code>i</code> og må gå steg for steg fram igjen — derfor ca. dobbelt så mange sammenligninger.",
        seEtter: [
          "Løkke der indeksen både kan øke (<code>i ← i + 1</code>) og minke (<code>i ← i − 1</code>) — tell totalt antall tilbakesteg, ikke bare lengden på arrayet.",
          "Sammenligning med strengt ulikhetstegn (<code>&gt;</code> vs. <code>≥</code>) avgjør stabilitet for nabobytte-algoritmer.",
          "På eksamen krevde full uttelling at man så slektskapet med <b>Insertion sort</b>, ikke bare at den var O(n²)."
        ]
      },
      {
        id: "antiavl",
        label: "H2025 · Anti-AVL",
        kat: "Ukjent pseudokode",
        poeng: "12 p",
        side: "traer",
        kortId: "exam-h2025-3",
        emneLenke: "04-traer.html#fane=antiavl",
        kortTittel: "H2025 Oppgave 4 · Anti-AVL (12 p)",
        forstaa: [
          "Ikke anta at koden oppfører seg som vanlig AVL — følg hver linje på <code>3, 1, 4, 2, 5</code>!",
          "Sett inn <code>3</code> (rot). Sett inn <code>1</code> → venstre barn av <code>3</code>. På vei opp ser <code>3</code> at <code>v.left ≠ null</code> → kaller <code>RightRotate(3)</code> → treet blir <code>1 → 3</code> (høyrekjede).",
          "Sett inn <code>4</code> → høyre barn av <code>3</code> (ingen venstre barn → ingen rotasjon). Sett inn <code>2</code> → venstre barn av <code>3</code> → <code>RightRotate(3)</code> gir <code>1 → 2 → 3 → 4</code>. Til slutt <code>5</code> nederst til høyre.",
          "<b>Invariante:</b> etter hver innsetting har <i>ingen</i> node et venstre barn. Treet er alltid en ren høyrekjede (en sortert lenket liste)."
        ],
        kjoretid: [
          "<b>Treets høyde:</b> siden ingen node har venstre barn, ligger alle n nodene på én lang gren til høyre → høyde <code>h = n − 1</code>.",
          "<b>Oppslag – O(n):</b> standard BST-søk følger én sti fra roten. For å finne største verdi (eller en verdi større enn alt) må søket gå gjennom alle <code>n − 1</code> høyrepekerne → <b>O(n)</b> i verste tilfelle.",
          "<b>Innsetting – O(n):</b> først søk ned til plass (opptil n steg), så maks én O(1)-høyrerotasjon på vei opp → <b>O(n)</b>."
        ],
        ligner: "<b>AVL-tre (som motsetning) og vanlig BST / sortert lenket liste.</b> Den bruker vanlig BST-innsetting pluss samme <code>RightRotate</code> som AVL, så <b>BST-egenskapen bevares</b> (inorder er fortsatt sortert). Forskjellen er utløseren: AVL lagrer høyder og roterer for å <i>minke</i> høyden til O(log n); Anti-AVL sjekker bare <code>v.left ≠ null</code> og roterer for å gjøre treet <i>maksimalt skjevt</i> (høyde n − 1).",
        seEtter: [
          "Sjekk alltid <i>betingelsen</i> som utløser rotasjonen, ikke navnet på prosedyren.",
          "Husk at rotasjoner alltid bevarer BST-egenskapen (inorder er uendret) — det gir 3 enkle poeng i (c).",
          "Felle: å svare O(log n) av ren refleks fordi det står «AVL» i tittelen."
        ]
      },
      {
        id: "python",
        label: "H2024 · Python 3.6-dict",
        kat: "Ny datastruktur",
        poeng: "10 p",
        side: "hashing",
        kortId: "exam-h2024-5",
        emneLenke: "05-hashing.html#fane=python",
        kortTittel: "H2024 Oppgave 5 · Python 3.6-ordbøker (10 p)",
        forstaa: [
          "Sammenlign før og etter i eksempelet: før lå <code>(k, v)</code>-parene rett i det glisne arrayet med mange <code>(_, _)</code>-hull.",
          "Nå deles tabellen i to: <code>indices</code> (størrelse <code>N</code>, glissent, holder bare små heltallsindekser) og <code>entries</code> (størrelse <code>n</code>, tettpakket i innsettingsrekkefølge).",
          "Spor et oppslag på <code>\"barry\"</code>: regn <code>i = h(\"barry\", N)</code> (der <code>N = |indices|</code>), slå opp <code>j = indices[i]</code>, og sjekk nøkkelen i <code>entries[j]</code>. Matcher den ikke, probe videre i <code>indices</code> med <code>(i + 1) mod N</code>.",
          "Ny innsetting: når du treffer tom plass <code>i</code> i <code>indices</code>, lagre <code>indices[i] ← |entries|</code> og legg <code>(k, v)</code> bakerst i <code>entries</code>."
        ],
        kjoretid: [
          "<b>Oppslag og innsetting:</b> akkurat som vanlig Linear probing — forventet <b>O(1)</b> når Load factor <code>n/N</code> holdes lav (under f.eks. 0,75), og <b>O(n)</b> i verste tilfelle (alle kolliderer). Det ekstra oppslaget <code>entries[j]</code> er O(1).",
          "<b>Rehash – O(n):</b> når <code>n/N</code> blir for høy, lages et nytt <code>indices</code>-array med dobbel størrelse <code>2N</code>, og alle <code>j = 0 … n − 1</code> hashes inn i det nye <code>indices</code>. <code>entries</code> står urørt! Fordi N dobles, er innsetting <b>amortisert forventet O(1)</b>.",
          "<b>Iterasjon – O(n) mot O(N):</b> å gå gjennom alle nøkler leser bare <code>entries</code> (lengde n), ikke det glisne arrayet (lengde N)."
        ],
        ligner: "<b>Linear probing-hashtabell</b> + <b>dynamisk array</b>. Probinglogikken, hashfunksjonen <code>h(k, N)</code> og rehash-regelen er identiske med pensums Linear probing — forskjellen er bare én ekstra indireksjon (<code>indices[i] → entries[j]</code>).",
        seEtter: [
          "Presiser eksplisitt at <code>N = |indices|</code> (ikke <code>|entries|</code>) — sensor ser spesifikt etter dette.",
          "Ved rehash: <code>entries</code> røres ikke, bare <code>indices</code> bygges på nytt.",
          "Husk minst to konkrete fordeler: mindre minne (tomme plasser er små heltall, ikke store poster), bevart innsettingsrekkefølge, raskere iterasjon og billigere rehash."
        ]
      },
      {
        id: "bucketq",
        label: "H2022 · Bucket queue",
        kat: "Ny datastruktur",
        poeng: "10 p",
        side: "heap",
        kortId: "exam-pk",
        emneLenke: "03-heap.html#fane=pk",
        kortTittel: "H2022 Oppgave 10 · Bucket queue (10 p)",
        forstaa: [
          "Les forutsetningen nøye: prioritetene er heltall <code>0 … N − 1</code>, der <code>N</code> er kjent når køen lages.",
          "Lag et array <code>Q</code> med lengde <code>N</code>, der hver plass <code>Q[p]</code> er en liste/kø av alle elementene med prioritet <code>p</code>.",
          "<code>Insert(Q, x, p)</code>: legg <code>x</code> rett inn i lista <code>Q[p]</code> (ingen sammenligninger!).",
          "<code>RemoveMin(Q)</code>: gå fra <code>p = 0</code> oppover til første ikke-tomme liste <code>Q[p]</code>, og fjern og returner ett element derfra."
        ],
        kjoretid: [
          "<b>Insert – O(1):</b> direkte arrayoppslag <code>Q[p]</code> + innsetting først/bakerst i lenket liste → <b>O(1)</b>.",
          "<b>RemoveMin – O(N), som er O(1) når N = 100:</b> løkka sjekker høyst <code>N</code> bøtter før den finner en ikke-tom bøtte. Når oppgaven setter <code>N = 100</code> (en konstant uavhengig av <code>n</code>), blir <code>O(100) = O(1)</code>.",
          "<b>Sammenligning:</b> med konstant <code>N</code> slår bøttekøen binær heap (<code>O(log n)</code>) på begge operasjoner!"
        ],
        ligner: "<b>Bucket sort</b> (for datastrukturen: ett array av bøtter indeksert direkte på heltallsnøkkel) og <b>Prioritetskø / binær heap</b> (for ADT-grensesnittet <code>Insert</code> og <code>RemoveMin</code>).",
        seEtter: [
          "Nøkkelordet «heltall i fast, lite område <code>0 … N − 1</code>» roper alltid <b>bøtter / direkte indeksering</b> (samme mønster som Bucket sort og telle-array).",
          "Felle: å implementere den med en vanlig binær heap (ga maks 4 av 10 poeng i H2022).",
          "Husk å skrive både generell tid <code>O(N)</code> og konstant tid <code>O(1)</code> når <code>N = 100</code>."
        ]
      },
      {
        id: "median",
        label: "H2024 · Mediankø",
        kat: "Ny datastruktur",
        poeng: "12 p",
        side: "heap",
        kortId: "exam-median",
        emneLenke: "03-heap.html#fane=median",
        kortTittel: "H2024 Oppgave 7 · Mediankø (12 p)",
        forstaa: [
          "En vanlig prioritetskø gir deg den <i>minste</i> i O(1)/O(log n). Her skal du i stedet alltid få tak i den <i>midterste</i> (medianen).",
          "Del tallene i to halvdeler: nedre halvdel i en <b>max-heap</b> (<code>small</code>) og øvre halvdel i en <b>min-heap</b> (<code>large</code>).",
          "<b>Invariante:</b> hold <code>|large| ≤ |small| ≤ |large| + 1</code>, og alle elementer i <code>small</code> ≤ alle i <code>large</code>. Da er den største av de små — altså toppen av <code>small</code> — alltid medianen!",
          "Både etter <code>insert</code> og <code>removeMedian</code> kaller du <code>Balance</code> som flytter maks ett toppelement over mellom heapene hvis størrelsesforskjellen brytes."
        ],
        kjoretid: [
          "<b>insert(x) – O(log n):</b> én sammenligning mot toppen av <code>small</code> (O(1)), én heap-<code>insert</code> (O(log n)), pluss maks én <code>remove</code> + <code>insert</code> i <code>Balance</code> (2 · O(log n)) → <b>O(log n)</b>.",
          "<b>removeMedian() – O(log n):</b> én <code>removeMax</code> fra <code>small</code> (O(log n)) + <code>Balance</code> (O(log n)) → <b>O(log n)</b>.",
          "<b>Kjøretidstrapp:</b> to heaper gir O(log n) (6/6 p); sortert dobbeltlenket liste med midtpeker gir O(n) insert / O(1) removeMedian (maks 4 p); usortert + sortering ved behov gir O(n log n) (maks 2 p)."
        ],
        ligner: "<b>Binær heap / prioritetskø</b> — bruker to heaper som byggeklosser rygg-mot-rygg slik at midten av samlingen blir tilgjengelig i toppen.",
        seEtter: [
          "Si tydelig hvilken heap som er <b>max-heap</b> (nedre halvdel) og hvilken som er <b>min-heap</b> (øvre halvdel).",
          "Husk kanttilfellet når <code>small</code> er tom ved første <code>insert</code>, og husk å kalle <code>Balance</code> etter <i>både</i> <code>insert</code> og <code>removeMedian</code>.",
          "Sjekk hvordan partall-medianen er definert i oppgaveteksten (her: den <i>minste</i> av de to midterste → derfor skal <code>small</code> ha det ekstra elementet ved oddetall)."
        ]
      },
      {
        id: "autocomplete",
        label: "H2022 · Auto complete",
        kat: "Strategidrøfting",
        poeng: "6 p",
        side: "traer",
        kortId: "exam-h2022-8",
        emneLenke: "04-traer.html#fane=huffman",
        kortTittel: "H2022 Oppgave 9 · Prefikstre mot hashmap (6 p)",
        forstaa: [
          "Les de to strategiene og se hva som lagres for ordet <code>\"sleepy\"</code> (lengde <code>m = 6</code>):",
          "<b>Strategi 1 (Prefikstre / trie):</b> én node per bokstav langs stien fra roten; ord som deler prefiks (<code>sleep</code> og <code>sleepy</code>) deler noder. For å finne fullføringer av <code>p</code> går du ned til noden for <code>p</code> og traverserer hele subtreet under den.",
          "<b>Strategi 2 (Hashmap):</b> lagrer <i>hvert eneste prefiks</i> (<code>\"s\"</code>, <code>\"sl\"</code>, <code>\"sle\"</code>, …) som egen nøkkel i hashmapet, der verdien er en hel liste med alle ord som starter med det prefikset."
        ],
        kjoretid: [
          "Definer variabler først: <code>n</code> = antall ord, <code>m</code> = ordlengde (eller lengde på prefiks <code>p</code>), <code>k</code> = antall treff som skal returneres.",
          "<b>Oppslag:</b> Hashmap slår opp <code>H[p]</code> i forventet <b>O(|p|)</b> (hash av strengen) og returnerer peker til ferdig liste (eller <b>O(|p| + k)</b> for å skrive ut k ord). Prefikstreet går <code>|p|</code> steg ned og traverserer hele subtreet under noden (proporsjonalt med antall noder i subtreet, verste fall <b>O(n · m)</b>).",
          "<b>Innsetting:</b> Prefikstre setter inn ett ord på <b>O(m)</b>. Hashmap må legge ordet inn i <code>m</code> ulike prefikslister (<b>O(m²)</b> med strengkopiering av prefiksene).",
          "<b>Minne (den store forskjellen!):</b> Prefikstreet deler prefikser og bruker <b>O(n · m)</b> noder i verste fall (ofte langt mindre). Hashmapet dupliserer hvert ord opptil <code>m</code> ganger i ulike lister + lagrer alle prefiksstrengene → <b>O(n · m²)</b> minne!"
        ],
        ligner: "<b>Trær (søketre/DFS)</b> mot <b>Hashing (hashmap)</b> — klassisk avveining mellom <i>tid</i> (forhåndsberegnede svar i hashmap) og <i>minne</i> (kompakt deling av prefikser i tre).",
        seEtter: [
          "Drøft <i>både</i> kjøretid (oppslag og innsetting) <i>og</i> minnebruk — oppgaven spør eksplisitt om begge.",
          "Ikke kår én absolutt vinner: hashmap vinner på raskt oppslag ved rikelig minne og sjeldne oppdateringer; prefikstre vinner på minnebruk, mange lange ord med felles prefiks, og sortert rekkefølge.",
          "Husk alltid å si <b>forventet</b> tid for hashmap og nevne verste fall ved kollisjoner."
        ]
      },
      {
        id: "mostfreq",
        label: "H2021 · Flest forekomster",
        kat: "Strategidrøfting",
        poeng: "8 p",
        side: "hashing",
        kortId: "exam-h2021-9",
        emneLenke: "05-hashing.html#fane=triks",
        kortTittel: "H2021 Oppgave 9 · Flest forekomster (8 p)",
        forstaa: [
          "Input er et array <code>A</code> med <code>n</code> heltall i området <code>0 … k</code>. Begge strategiene teller forekomster av hvert tall, men med ulik datastruktur:",
          "<b>Strategi 1 (Hashmap):</b> løper gjennom <code>A</code> og øker <code>M[x]</code> for hvert tall <code>x</code>. Lager bare oppføringer for tall som faktisk finnes i <code>A</code>.",
          "<b>Strategi 2 (Telle-array):</b> oppretter et array <code>B</code> med <code>k + 1</code> plasser (initialisert til 0), øker <code>B[x]</code> for hvert tall i <code>A</code>, og skanner hele <code>B</code> til slutt for å finne maks."
        ],
        kjoretid: [
          "<b>Strategi 1 (Hashmap):</b> én løkke over <code>n</code> elementer med forventet O(1) per oppslag/innsetting → <b>forventet O(n)</b>, men <b>O(n²)</b> i verste tilfelle (alle kolliderer). Minne: <b>O(n)</b>.",
          "<b>Strategi 2 (Telle-array):</b> opprette og skanne <code>B</code> tar <code>O(k)</code>, og telleløkka over <code>A</code> tar <code>O(n)</code> → <b>garantert O(n + k)</b> (både tid og minne).",
          "<b>Avveiningen mellom n og k:</b> når <code>k</code> er liten (f.eks. <code>k ≤ n</code> eller konstant), er Strategi 2 garantert O(n) og ofte raskere i praksis (ingen hashing). Når <code>k ≫ n</code> (f.eks. <code>k = n²</code> eller milliarder), eksploderer både tiden og minnet til <code>B</code>, og Strategi 1 vinner klart."
        ],
        ligner: "<b>Hashing som teller</b> mot <b>Bucket sort / telle-array</b> (samme skille som sammenligning/hashing mot direkte heltallsindeksering).",
        seEtter: [
          "Definer <i>både</i> <code>n</code> (lengden på A) og <code>k</code> (største mulige tallverdi) før du skriver O-uttrykk.",
          "Skriv eksplisitt <b>når</b> hver strategi vinner (liten <code>k</code> vs. stor <code>k</code>), og ta med både tid og minne.",
          "Nevn at Strategi 1 bare er <i>forventet</i> O(n) (O(n²) verste fall), mens Strategi 2 er <i>garantert</i> O(n + k)."
        ]
      },
      {
        id: "subanagram",
        label: "H2020 · Subanagram (7c)",
        kat: "Strategidrøfting",
        poeng: "6 p",
        side: "strategi",
        kortId: "exam-h2020-7c",
        emneLenke: "07-strategi.html#fane=strategier",
        kortTittel: "H2020 Oppgave 7c · To strategier for subanagram (6 p)",
        forstaa: [
          "Vi har en ordbok <code>D</code> med <code>d</code> ord og får inn en streng <code>S</code> (lengde <code>s</code>) og skal finne alle subanagrammer av <code>S</code> i <code>D</code>.",
          "<b>Strategi 1 (Rett fram mot ordboka):</b> for hvert eneste ord <code>W</code> i <code>D</code>, sjekk om <code>W</code> er et subanagram av <code>S</code> med frekvenstabell.",
          "<b>Strategi 2 (Forhåndsprosessering + delmengder):</b> bygg én gang et hashmap fra <code>sortert(ord) → liste av anagrammer</code>. Ved spørring: generer alle <code>2ˢ</code> delstrenger (delmengder av bokstaver) av <code>S</code>, sorter hver delstreng, og slå opp i hashmapet."
        ],
        kjoretid: [
          "<b>Strategi 1:</b> sjekker alle <code>d</code> ord i ordboka, hvert ord tar <code>O(|W| + s)</code> (eller <code>O(m + s)</code> der <code>m</code> er maks ordlengde) → <b>O(d · (m + s))</b> per spørring. Ingen forarbeid.",
          "<b>Strategi 2:</b> forarbeid én gang for å bygge hashmapet (sortere hvert ord i <code>D</code>): <b>O(d · m log m)</b>. Deretter koster hver spørring <b>O(2ˢ)</b> oppslag (uavhengig av hvor stor ordboka <code>d</code> er!).",
          "<b>Når vinner hvilken?</b> Strategi 2 er lynrask når ordboka <code>d</code> er enorm, det kommer <b>mange spørringer</b>, og input-strengen <code>S</code> er <b>kort</b> (f.eks. s ≤ 10 → 2¹⁰ = 1024). Strategi 1 vinner når <code>S</code> er <b>lang</b> (2³⁰ er ubrukelig!), eller ved bare én spørring."
        ],
        ligner: "<b>«Gjør jobben én gang» + Hashing</b> mot <b>lineært søk</b> — eksakt samme prinsipp som <code>Intersection1</code> mot <code>Intersection3</code> (H2020 Oppgave 5), bare at spørringskostnaden her er eksponentiell i <code>s</code>.",
        seEtter: [
          "Skill tydelig mellom <b>forarbeidstid</b> (én gang) og <b>spørringstid</b> (per kall).",
          "Eksponentiell tid <code>O(2ˢ)</code> er ikke automatisk «dårlig» hvis <code>s</code> er svært liten og <code>d</code> er enorm — nettopp den nyansen gir full pott i en drøfting.",
          "Husk å nevne minnebruken til hashmapet i Strategi 2."
        ]
      }
    ],

    /* 10-spørsmåls interaktiv drill på ukjente algoritmer, kjøretid, slektskap og drøfting */
    DRILL: [
      {
        q: "Du får utdelt denne ukjente sorteringsalgoritmen:<pre class=\"st-mini-code\">for i ← 0 to n − 2 do\n  for j ← n − 1 downto i + 1 do\n    if A[j] &lt; A[j − 1] then\n      swap A[j] and A[j − 1]</pre>Hvilken pensumalgoritme ligner den mest på, og er den stabil?",
        options: [
          "Selection sort — ustabil",
          "Bubble sort — stabil (bytter bare naboer ved strengt mindre)",
          "Insertion sort — ustabil",
          "Quicksort — stabil"
        ],
        answer: 1,
        explain: "Den går gjennom alle nabopar i hver runde og bobler det minste elementet helt til venstre (indeks i) — en speilvendt Bubble sort. Siden den bare bytter naboer ved strengt mindre (&lt;), bytter like elementer aldri plass, så den er stabil og in-place."
      },
      {
        q: "Hva er <b>beste</b> og <b>verste</b> kjøretid for koden over (uten noen <code>swapped</code>-stoppbetingelse)?",
        options: [
          "Beste O(n), verste O(n²)",
          "Beste O(n log n), verste O(n²)",
          "Beste O(n²), verste O(n²) — begge løkkene går alltid helt ut",
          "Beste O(1), verste O(n)"
        ],
        answer: 2,
        explain: "Uten en tidlig stoppsjekk (som <code>if not swapped then break</code>) kjører den indre løkka alltid (n−1) + (n−2) + … + 1 = n(n−1)/2 ganger, uansett om input er sortert eller ikke. Både beste og verste tilfelle er derfor O(n²)."
      },
      {
        q: "En ukjent tre-innsetting gjør vanlig BST-innsetting og kaller deretter <code>LeftRotate(v)</code> hver gang en node har <code>v.right ≠ null</code> (speilvendt av Anti-AVL). Hva blir oppslagstiden i verste tilfelle?",
        options: [
          "O(log n), fordi rotasjonene balanserer treet",
          "O(n), fordi alle noder ender i en ren venstrekjede med høyde n − 1",
          "O(n log n)",
          "O(1)"
        ],
        answer: 1,
        explain: "Når ethvert høyrebarn roteres bort, ender treet opp uten noen høyrebarn — en ren venstrekjede av lengde n − 1. Oppslag følger kjeden og blir O(n) i verste fall. Ikke la ordet «Rotate» lure deg til å svare O(log n)!"
      },
      {
        q: "Du får utdelt denne prosedyren:<pre class=\"st-mini-code\">Procedure Mystery(A)\n  i ← 0\n  while i &lt; n − 1 do\n    if A[i] &gt; A[i + 1] then\n      swap A[i] and A[i + 1]\n      i ← 0\n    else\n      i ← i + 1</pre>Hva er verste kjøretid?",
        options: [
          "O(n²), akkurat som Gnome sort",
          "O(n³) — hvert av de opptil O(n²) byttene sender i helt tilbake til 0 og må gå opptil O(n) steg fram igjen",
          "O(n log n)",
          "O(2ⁿ)"
        ],
        answer: 1,
        explain: "Her er den avgjørende forskjellen fra Gnome sort: Gnome sort gjør <code>i ← i − 1</code> (ett steg tilbake), mens denne gjør <code>i ← 0</code> (helt til starten!). Antall inversjoner kan være n(n−1)/2, og hvert bytte kan tvinge i til å gå opptil n steg fra 0 før neste bytte → O(n³)."
      },
      {
        q: "En ukjent sorteringsalgoritme finner det <i>minste</i> elementet i <code>A[i … n−1]</code> og bytter det rett inn på <code>A[i]</code>, men bruker også en <code>if minIdx ≠ i</code>-sjekk. Er den stabil?",
        options: [
          "Ja, fordi den bare bytter når minIdx ≠ i",
          "Nei — dette er Selection sort, og et langt bytte kan hoppe et element forbi et annet med lik nøkkel",
          "Ja, fordi den bare gjør ett bytte per runde",
          "Bare hvis n er partall"
        ],
        answer: 1,
        explain: "Moteksempel: <code>[2a, 2b, 1]</code>. Første runde finner minste element <code>1</code> og bytter det med <code>2a</code> → <code>[1, 2b, 2a]</code>. De to like 2-erne har byttet rekkefølge! Lange hopp ødelegger stabilitet."
      },
      {
        q: "En oppgave beskriver en prioritetskø der prioritetene alltid er heltall fra <code>1</code> til <code>10</code>, og det skal settes inn <code>n = 1 000 000</code> elementer. Hvilken datastruktur gir best asymptotisk kjøretid?",
        options: [
          "Binær min-heap: O(log n) for både insert og removeMin",
          "Bøttekø (array med 10 køer): O(1) for både insert og removeMin",
          "Sortert array: O(1) for removeMin og O(n) for insert",
          "AVL-tre: O(log n) for begge"
        ],
        answer: 1,
        explain: "Når antall prioriteter N = 10 er en liten konstant, gir et array med 10 bøtter O(1) insert og O(N) = O(1) removeMin — akkurat som Bucket queue i H2022."
      },
      {
        q: "Du skal drøfte to strategier for å finne flest forekomster i et array med <code>n</code> heltall i området <code>0 … k</code>: Strategi A (hashmap) mot Strategi B (telle-array av lengde <code>k + 1</code>). Hva er det <b>beste</b> svaret på eksamen?",
        options: [
          "Strategi A er alltid best fordi den er O(n).",
          "Strategi B er alltid best fordi den ikke har kollisjoner.",
          "Strategi A er forventet O(n) (O(n²) verste fall) og O(n) minne, best når k ≫ n. Strategi B er garantert O(n + k) tid og minne, best når k er liten (f.eks. k ≤ n).",
          "Begge er O(n) i alle tilfeller."
        ],
        answer: 2,
        explain: "I en drøftingsoppgave må du alltid oppgi kjøretid (og minne) med alle relevante variabler (n og k), skille forventet fra garantert, og si tydelig <i>når</i> hver strategi vinner."
      },
      {
        q: "En ny hashtabell-variant (som Python 3.6-dict) lagrer data i et tett array <code>entries</code> (lengde <code>n</code>) og indekser i et glissent array <code>indices</code> (lengde <code>N</code>). Hva skjer ved rehash når Load factor blir for høy?",
        options: [
          "Både entries og indices må bygges på nytt og alle nøkler re-hashes",
          "Bare indices lages større (f.eks. 2N) og fylles på nytt ved å hashe nøklene i entries; entries selv endres ikke",
          "Bare entries dobles; indices forblir uendret",
          "Rehash trengs aldri i denne strukturen"
        ],
        answer: 1,
        explain: "Probingen skjer bare i <code>indices</code> (med N = |indices|). Ved rehash dobles bare <code>indices</code>, og for hver j = 0 … n − 1 settes j inn i det nye <code>indices</code>. <code>entries</code> står urørt og beholder innsettingsrekkefølgen."
      },
      {
        q: "En oppgave gir deg to strategier for å finne alle ord i en ordbok (<code>d</code> ord) som matcher en spørring av lengde <code>s</code>: Strategi 1 tar <code>O(d · s)</code> uten forarbeid, Strategi 2 bruker <code>O(d · m log m)</code> forarbeid og <code>O(2ˢ)</code> per spørring. Når lønner Strategi 2 seg?",
        options: [
          "Aldri, fordi O(2ˢ) er eksponentielt",
          "Når d er svært stor, det kommer mange spørringer, og s er liten (f.eks. s ≤ 10)",
          "Når s er stor (f.eks. s = 50) og d er liten",
          "Når vi bare skal gjøre én eneste spørring"
        ],
        answer: 1,
        explain: "Dette er poenget i H2020 Oppgave 7c (Subanagram): når d er enorm (f.eks. 10⁶ ord), mange spørringer kommer inn og s er liten (2⁸ = 256), knuser O(2ˢ) en full skanning av ordboka O(d · s). Ved stor s eller én spørring vinner Strategi 1."
      },
      {
        q: "Du får en ukjent rekursiv prosedyre på et binærtre som kaller <code>Height(v.left)</code> og <code>Height(v.right)</code> inni hver node, i tillegg til å kalle seg selv rekursivt på begge barn. Hva er verste kjøretid?",
        options: [
          "O(n), fordi hver node besøkes én gang",
          "O(n log n) alltid",
          "O(n²) — på en kjede koster Height O(n) i hver av de n nodene",
          "O(h)"
        ],
        answer: 2,
        explain: "Skjult lineært kall inni en tre-traversering! På et ubalansert tre (kjede) bruker Height (n−1) + (n−2) + … + 1 = O(n²). Løsningen i pensum er å returnere høyden sammen med svaret i én postorder-gjennomgang (som i Diameter H2023)."
      }
    ],

    /* «Fra oppgavetekst til svar» (assets/js/tekst-til-svar.js): designoppgaver der du lager en struktur
       eller prosedyre med et krav til kjøretid. Oppgaveteksten er ordrett fra eksamensarket (samme tekst som
       eksamenskortene i kort/heap.js og kort/sok.js), med kilde. Hver ref er en eksakt delstreng av én tekstnode
       i teksten. Flere oppgaver legges til ved å føye et nytt objekt til lista (se formatet øverst i tekst-til-svar.js). */
    DESIGN: [
      {
        id: "median",
        caseId: "median",
        label: "H2024 · Mediankø",
        tittel: "H2024 Oppgave 7 · Mediankø",
        poeng: "12 p",
        kilde: "Ordrett fra eksamensarket IN2010 H2024, oppgave 7. Deloppgave (a) og (e) er utelatt her, fordi de ikke handler om designet. <a href=\"03-heap.html#fane=median\">Hele oppgaven med løsning →</a>",
        tekst: "<p>En mediankø er en abstrakt datatype for en samling som støtter følgende operasjoner:</p>" +
          "<ul><li><span class=\"mono\">insert(Q, x)</span> – plasserer et element x på køen</li><li><span class=\"mono\">removeMedian(Q)</span> – fjerner og returnerer median-elementet fra køen</li></ul>" +
          "<p>Medianen er det «midterste» elmentet i samlingen, dersom elementene ordnes fra minst til størst. Dersom vi setter inn tallene 8, 3, 1, 5 og 7 i en mediankø, så vil:</p>" +
          "<ul><li>første kall på removeMedian gi 5</li><li>andre kall på removeMedian gi 3</li><li>tredje kall på removeMedian gi 7</li><li>fjerde kall på removeMedian gi 1</li><li>femte kall på removeMedian gi 8</li></ul>" +
          "<p>Merk at vi velger det minste av de to midterste elementene når køen inneholder et partall antall elementer, som vist i eksempelet ovenfor.</p>" +
          "<p><b>(b)</b> Forklar kort hvordan du vil representere en mediankø. (1p)</p>" +
          "<p><b>(c)</b> Forklar hvordan du ville ha implementert operasjonene insert og removeMedian. Du kan bruke pseudokode som en del av forklaringen din, men det er ikke et krav. Alle datastrukturer nevnt i pensum er tilgjengelige for deg. (6p)</p>" +
          "<p><b>(d)</b> Basert på forklaringen din i (c), hva kan du si om kjøretidskompleksiteten til insert og removeMedian? (2p)</p>",
        merker: [
          { id: "ins", ref: "insert(Q, x)", type: "op", kort: "insert" },
          { id: "rem", ref: "removeMedian(Q)", type: "op", kort: "removeMedian" },
          { id: "midt", ref: "det «midterste» elmentet i samlingen", type: "grense", kort: "midterste" },
          { id: "par", ref: "vi velger det minste av de to midterste elementene", type: "grense", kort: "partall" },
          { id: "pensum", ref: "Alle datastrukturer nevnt i pensum er tilgjengelige for deg", type: "hint", kort: "pensum" },
          { id: "tid", ref: "kjøretidskompleksiteten til insert og removeMedian", type: "krav", kort: "kjøretid" }
        ],
        les: [
          { tag: "Les hele teksten først", merk: [],
            tekst: "Les oppgaven én gang uten å skrive noe. Se etter tre ting: hvilke operasjoner strukturen skal ha, hva som alltid må stemme, og hva som sies om kjøretid." },
          { tag: "Operasjonene", merk: ["ins", "rem"],
            tekst: "Strukturen skal ha to operasjoner: <code>insert</code> og <code>removeMedian</code>. Det er dem du skal skrive pseudokode for, og det er dem kjøretiden i (d) gjelder." },
          { tag: "Hva er medianen?", merk: ["midt", "par"],
            tekst: { eli5: "Medianen er tallet i midten når du legger tallene på rad fra minst til størst. Er det et partall antall tall, tar vi det minste av de to i midten.",
                     normal: "Medianen er det midterste elementet i sortert rekkefølge. Ved partall antall skal vi ta det minste av de to midterste. Det avgjør senere hvilken halvdel som får det ekstra elementet.",
                     teknisk: "Medianen er elementet med rang ⌈n/2⌉ (det minste av de to midterste ved partall). Strukturen må altså gi rask tilgang til nettopp denne rangen, også etter innsetting og uttak." } },
          { tag: "Byggeklosser og kjøretid", merk: ["pensum", "tid"],
            tekst: "Du får bruke alt fra pensum, for eksempel heaper og AVL-trær. Teksten setter ikke noe tall på kjøretiden, men (d) spør etter den. Sensorveiledningen kaller to heaper med logaritmisk tid på begge operasjonene den beste løsningen. En sortert lenket liste med midtpeker ga høyst 4 av 6 poeng på (c), og en usortert samling som sorteres ved behov høyst 2. Så O(log n) er målet." }
        ],
        struktur: "To heaper: <code>Q.small</code> er en max-heap med den nedre halvdelen, og <code>Q.large</code> er en min-heap med den øvre halvdelen.",
        valg: [
          { tag: "Velg datastruktur", merk: ["midt"],
            punkt: "Medianen ligger på grensa mellom nedre og øvre halvdel.",
            tekst: "Tenk på medianen som grensa mellom to halvdeler. Det største elementet i nedre halvdel står rett ved medianen. Klarer vi å hente det største i nedre halvdel raskt, har vi medianen." },
          { tag: "Hvorfor heaper?", merk: ["pensum", "tid"],
            punkt: "En max-heap har det største på toppen, en min-heap det minste. Innsetting og uttak av toppen tar O(log n).",
            tekst: "En heap er laget for akkurat dette: å hente ut det største eller det minste raskt. Med én heap for hver halvdel har vi begge sider av midten på toppen." },
          { tag: "Invarianten", merk: ["par"],
            punkt: "Vi holder <code>|Q.large| ≤ |Q.small| ≤ |Q.large| + 1</code>, og alt i <code>Q.small</code> er ≤ alt i <code>Q.large</code>. Da er toppen av <code>Q.small</code> alltid medianen.",
            tekst: "Den nedre halvdelen får ha ett element ekstra. Ved oddetall er det ekstra elementet medianen. Ved partall er toppen av <code>Q.small</code> det minste av de to midterste, akkurat som teksten krever." },
          { tag: "Hva med andre valg?", merk: ["tid"],
            punkt: "Sortert lenket liste med midtpeker: insert O(n). Usortert samling som sorteres ved behov: O(n log n). Begge ga færre poeng (høyst 4 og høyst 2 av 6 på (c)).",
            tekst: "Det er lurt å nevne kort hvorfor du ikke valgte noe enklere. Da ser sensor at valget er bevisst." }
        ],
        plan: "Teksten nevner to operasjoner, og invarianten må rettes opp etter begge. Svaret får derfor tre prosedyrer: <code>MedianInsert</code>, en hjelpeprosedyre <code>Balance</code> og <code>RemoveMedian</code>.",
        kode: [
          { code: "Procedure MedianInsert(Q, x)", indent: 0, oppfyller: ["ins"],
            tekst: "Første prosedyre svarer til <code>insert(Q, x)</code> i teksten." },
          { code: "if |Q.small| = 0 or x < Peek(Q.small) then", indent: 1, oppfyller: ["midt"],
            tekst: "Hører x til nedre halvdel? Sammenlign med det største i nedre halvdel, som ligger på toppen av <code>Q.small</code>. Er <code>Q.small</code> tom, legger vi x der." },
          { code: "Insert(Q.small, x)", indent: 2, oppfyller: ["ins"],
            tekst: "Sett x inn i nedre halvdel." },
          { code: "else Insert(Q.large, x)", indent: 1, oppfyller: ["ins"],
            tekst: "Ellers hører x til øvre halvdel." },
          { code: "Balance(Q)", indent: 1, oppfyller: ["par"],
            tekst: "Nå kan den ene halvdelen ha blitt for stor. <code>Balance</code> retter opp størrelsene." },
          { code: "Procedure Balance(Q)", indent: 0, oppfyller: ["par"],
            tekst: "Hjelpeprosedyren holder invarianten. Det er den som gjør regelen om partall sann." },
          { code: "if |Q.small| > |Q.large| + 1 then", indent: 1, oppfyller: ["par"],
            tekst: "Har nedre halvdel fått to flere enn øvre?",
            grense: { q: "Hvorfor «+ 1»?", a: "Nedre halvdel får lov å ha ett element ekstra. Det er det elementet som er medianen ved oddetall. Uten + 1 ville vi flyttet fram og tilbake hver gang antallet er oddetall." } },
          { code: "Insert(Q.large, RemoveMax(Q.small))", indent: 2, oppfyller: ["midt"],
            tekst: "Flytt det største fra nedre til øvre halvdel. Det er ≤ alt i øvre halvdel, så ordningen mellom halvdelene holder fortsatt." },
          { code: "if |Q.small| < |Q.large| then", indent: 1, oppfyller: ["par"],
            tekst: "Har øvre halvdel flest? Da må ett element ned, fordi det ekstra elementet skal ligge i <code>Q.small</code>." },
          { code: "Insert(Q.small, RemoveMin(Q.large))", indent: 2, oppfyller: ["midt"],
            tekst: "Flytt det minste fra øvre til nedre halvdel." },
          { code: "Procedure RemoveMedian(Q)", indent: 0, oppfyller: ["rem"],
            tekst: "Andre operasjon fra teksten: <code>removeMedian(Q)</code>." },
          { code: "x ← RemoveMax(Q.small)", indent: 1, oppfyller: ["rem", "midt"],
            tekst: "Medianen ligger på toppen av <code>Q.small</code>. Ta den ut." },
          { code: "Balance(Q)", indent: 1, oppfyller: ["par"],
            tekst: "Etter uttaket kan <code>Q.large</code> ha flest. <code>Balance</code> fikser det." },
          { code: "return x", indent: 1, oppfyller: ["rem"],
            tekst: "Teksten sier at removeMedian både fjerner og <i>returnerer</i> medianen." }
        ],
        kjoretid: [
          { tag: "Definer n", merk: ["tid"], linjer: [],
            punkt: "La n være antall elementer i køen. Hver heap har høyst n elementer, så Insert, RemoveMax og RemoveMin på én heap tar O(log n), og Peek tar O(1).",
            tekst: "Start alltid med å si hva n er. Så kan du gi hver linje en pris." },
          { tag: "Balance", merk: [], linjer: [6, 7, 8, 9],
            punkt: "Balance flytter høyst ett element: ett uttak og én innsetting, altså O(log n).",
            tekst: "Bare én av de to flyttingene kan skje i samme kall, og hver flytting er to heap-operasjoner." },
          { tag: "insert", merk: ["ins"], linjer: [1, 2, 3, 4],
            punkt: "<code>insert</code>: én sammenligning med Peek (O(1)), én heap-innsetting (O(log n)) og én Balance (O(log n)). Til sammen <b>O(log n)</b>.",
            tekst: "Et fast antall operasjoner som hver er O(log n), blir O(log n) til sammen." },
          { tag: "removeMedian", merk: ["rem"], linjer: [11, 12, 13],
            punkt: "<code>removeMedian</code>: én RemoveMax (O(log n)) og én Balance (O(log n)). Til sammen <b>O(log n)</b>.",
            tekst: "Samme resonnement: konstant mange heap-operasjoner." }
        ],
        ferdig: "Ferdig svar: (b) to heaper med hver sin halvdel, (c) de tre prosedyrene, og (d) O(log n) for både insert og removeMedian. Alle merkene i teksten er dekket."
      },
      {
        id: "bucketq",
        caseId: "bucketq",
        label: "H2022 · Bucket queue",
        tittel: "H2022 Oppgave 10 · Bucket queue (bøttekø)",
        poeng: "10 p",
        kilde: "Ordrett fra eksamensarket IN2010 H2022, oppgave 10. Prosedyreskjelettene på arket er ikke tatt med. <a href=\"03-heap.html#fane=pk\">Hele oppgaven med løsning →</a>",
        tekst: "<p>En bucket queue (eller en bøttekø) er en datastruktur som er inspirert av bucket sort og kan brukes som en prioritetskø.</p>" +
          "<p>I en bucket queue kan elementer bli lagt til med en prioritet mellom 0 og N − 1, der N er et positivt heltall som fastsettes når køen opprettes. Ved et kall på RemoveMin, så vil et element med lavest mulig prioritet fjernes og returneres; dersom det er flere elementer med samme prioritet spiller det ikke noen rolle hvilket element som fjernes og returneres.</p>" +
          "<p><b>(a)</b> Forklar kort hvilken datastruktur som passer godt for en bucket queue. (1p)</p>" +
          "<p><b>(b)</b> Gi en algoritme for Insert for en bucket queue. (3p)</p>" +
          "<p><b>(c)</b> Gi en algoritme for RemoveMin for en bucket queue. Du kan anta at køen ikke er tom. (4p)</p>" +
          "<p><b>(d)</b> Anta at N = 100. Oppgi kjøretidskompleksiteten på Insert og RemoveMin for en kø med n elementer. (2p)</p>",
        merker: [
          { id: "bs", ref: "inspirert av bucket sort", type: "hint", kort: "bucket sort" },
          { id: "pk", ref: "kan brukes som en prioritetskø", type: "op", kort: "prioritetskø" },
          { id: "omr", ref: "en prioritet mellom 0 og N − 1", type: "grense", kort: "0 … N − 1" },
          { id: "nfast", ref: "N er et positivt heltall som fastsettes når køen opprettes", type: "grense", kort: "N fast" },
          { id: "rm", ref: "et element med lavest mulig prioritet fjernes og returneres", type: "op", kort: "RemoveMin" },
          { id: "fritt", ref: "spiller det ikke noen rolle hvilket element som fjernes og returneres", type: "grense", kort: "fritt valg" },
          { id: "ins", ref: "Gi en algoritme for Insert", type: "op", kort: "Insert" },
          { id: "ikketom", ref: "Du kan anta at køen ikke er tom", type: "grense", kort: "ikke tom" },
          { id: "n100", ref: "Anta at N = 100", type: "grense", kort: "N = 100" },
          { id: "tid", ref: "Oppgi kjøretidskompleksiteten på Insert og RemoveMin for en kø med n elementer", type: "krav", kort: "kjøretid" }
        ],
        les: [
          { tag: "Les hele teksten først", merk: [],
            tekst: "Les oppgaven én gang uten å skrive noe. Se etter operasjonene, det som begrenser input, og hva som spørres om kjøretid." },
          { tag: "Hint og operasjoner", merk: ["bs", "pk", "rm", "ins"],
            tekst: "Teksten gir et hint rett ut: strukturen er <i>inspirert av bucket sort</i>. Den skal fungere som en prioritetskø med to operasjoner: <code>Insert</code> og <code>RemoveMin</code>." },
          { tag: "Begrensningene", merk: ["omr", "nfast", "fritt", "ikketom"],
            tekst: { eli5: "Prioritetene er bare hele tall fra 0 opp til N − 1, og vi vet N fra starten. Vi får ta ut hvilket som helst av de minste, og køen er aldri tom når vi tar ut.",
                     normal: "Prioritetene er heltall i et fast område 0 … N − 1, og N er kjent når køen lages. Ved like prioriteter står vi fritt, og vi trenger ikke håndtere tom kø.",
                     teknisk: "Nøkkelrommet er endelig og kjent ({0, …, N − 1}), så vi kan indeksere direkte på prioriteten i stedet for å sammenligne. Fritt valg ved like prioriteter betyr at bøttene ikke trenger noen indre orden. Forutsetningen om ikke-tom kø fjerner et spesialtilfelle." } },
          { tag: "Kjøretidsspørsmålet", merk: ["n100", "tid"],
            tekst: "I (d) er N = 100. Legg merke til at det står <i>for en kø med n elementer</i>: n og N er to forskjellige størrelser. Det er nøkkelen til svaret." }
        ],
        struktur: "Et array <code>Q</code> med N bøtter. Bøtte <code>Q[p]</code> er en lenket liste med elementene som har prioritet p.",
        valg: [
          { tag: "Velg datastruktur", merk: ["bs", "omr", "nfast"],
            punkt: "Heltall i et fast, kjent område 0 … N − 1: bruk prioriteten direkte som indeks i et array, slik som bøttene i Bucket sort.",
            tekst: "Når nøklene er små heltall i et kjent område, trenger vi ikke sammenligne dem. Vi går rett til plassen med samme nummer." },
          { tag: "Hva ligger i bøtta?", merk: ["fritt"],
            punkt: "Hver bøtte er en lenket liste. Rekkefølgen inni bøtta spiller ingen rolle, så vi legger inn og tar ut først i lista på O(1).",
            tekst: "Teksten sier at det ikke spiller noen rolle hvilket av de minste som tas ut. Da trenger ikke bøtta være sortert." },
          { tag: "Hvorfor ikke en heap?", merk: ["pk"],
            punkt: "En binær heap virker også, men gir O(log n) og bruker ikke at prioritetene er små heltall. Den ga høyst 4 av 10 poeng.",
            tekst: "Det er fristende å svare «prioritetskø = heap». Her er det feil valg, fordi teksten har gitt deg en forutsetning som en heap ikke utnytter." }
        ],
        plan: "Deloppgave (b) og (c) ber om hver sin algoritme, så svaret får to prosedyrer: <code>Insert(Q, x, p)</code> og <code>RemoveMin(Q)</code>.",
        kode: [
          { code: "Procedure Insert(Q, x, p)", indent: 0, oppfyller: ["ins"],
            tekst: "Prosedyren for (b). Parameterne er køen, elementet og prioriteten." },
          { code: "add x to Q[p]", indent: 1, oppfyller: ["omr", "fritt"],
            tekst: "Prioriteten p er indeksen. Legg x først i lista i bøtte p. Ingen sammenligninger trengs." },
          { code: "Procedure RemoveMin(Q)", indent: 0, oppfyller: ["rm"],
            tekst: "Prosedyren for (c)." },
          { code: "for i ← 0 to N − 1 do", indent: 1, oppfyller: ["omr", "ikketom"],
            tekst: "Gå gjennom bøttene fra lavest prioritet og oppover. Køen er ikke tom, så løkka finner alltid en bøtte med noe i, og vi trenger ingen kode etter løkka.",
            grense: { q: "Hvorfor «N − 1» og ikke N?", a: "Prioritetene er 0, 1, …, N − 1, altså N bøtter. «to» tar med sluttverdien, så «to N» ville sett etter en bøtte som ikke finnes." } },
          { code: "if Q[i] is not empty then", indent: 2, oppfyller: ["rm"],
            tekst: "Alle bøttene før i var tomme. Den første bøtta med noe i har derfor lavest prioritet." },
          { code: "return Q[i].pop()", indent: 3, oppfyller: ["rm", "fritt"],
            tekst: "Fjern og returner første element i bøtta. Hvilket av elementene det er, spiller ingen rolle." }
        ],
        kjoretid: [
          { tag: "Insert", merk: ["tid"], linjer: [1],
            punkt: "<code>Insert</code>: ett arrayoppslag og innsetting først i en lenket liste. <b>O(1)</b>.",
            tekst: "Ingenting her avhenger av n eller N." },
          { tag: "RemoveMin generelt", merk: ["tid"], linjer: [3, 4, 5],
            punkt: "<code>RemoveMin</code>: løkka ser på høyst N bøtter, og hver sjekk er O(1). Generelt <b>O(N)</b>.",
            tekst: "Verste tilfelle er at bare den siste bøtta har noe i." },
          { tag: "Med N = 100", merk: ["n100", "tid"], linjer: [3],
            punkt: "Med N = 100 er N en konstant som ikke vokser med n. Da er <code>RemoveMin</code> O(100) = <b>O(1)</b>, og <code>Insert</code> er O(1).",
            tekst: "Skriv gjerne begge deler: O(N) generelt, og O(1) når N = 100. Da viser du at du har sett forskjellen på n og N." }
        ],
        ferdig: "Ferdig svar: (a) array med N bøtter, (b) og (c) de to prosedyrene, og (d) O(1) for begge når N = 100. Alle merkene i teksten er dekket."
      },
      {
        id: "kminste",
        label: "H2025 · Finn k minste (c)",
        tittel: "H2025 Oppgave 6 · Finn k minste",
        poeng: "5 p på (c)",
        kilde: "Ordrett fra eksamensarket IN2010 H2025, oppgave 6. Deloppgave (a) O(k · n) og (b) O(n · log(n)) er utelatt her. <a href=\"02-sok.html#fane=kminste\">Hele oppgaven med løsning →</a>",
        tekst: "<p>Gitt et array A med n sammenlignbare elementer, ønsker vi å finne de k minste elementene i A der 1 ≤ k ≤ n.</p>" +
          "<p class=\"mono\">Procedure FindMin(A, k)<br>Input: Et array A av n sammenlignbare elementer, og et heltall 1 ≤ k ≤ n<br>Output: En liste med de k minste elementene fra A</p>" +
          "<p>Skriv en prosedyre som beregner FindMin(A, k) i:</p>" +
          "<p><b>(c)</b> O(n · log(k)) eller O(n + k · log(n)) (5p)</p>",
        merker: [
          { id: "samm", ref: "n sammenlignbare elementer", type: "grense", kort: "sammenlignbare" },
          { id: "kmin", ref: "de k minste elementene", type: "op", kort: "k minste" },
          { id: "kn", ref: "1 ≤ k ≤ n", type: "grense", kort: "1 ≤ k ≤ n" },
          { id: "ut", ref: "En liste med de k minste elementene fra A", type: "op", kort: "output" },
          { id: "krav2", ref: "O(n + k · log(n))", type: "krav", kort: "O(n + k log n)" },
          { id: "krav1", ref: "O(n · log(k))", type: "krav", kort: "O(n log k)", alternativ: true }
        ],
        les: [
          { tag: "Les hele teksten først", merk: [],
            tekst: "Les teksten og prosedyrehodet. Her er kjøretiden selve oppgaven: du skal treffe et bestemt O-uttrykk." },
          { tag: "Hva skal vi finne?", merk: ["kmin", "ut", "kn"],
            tekst: "Vi skal returnere en liste med de k minste elementene. Siden 1 ≤ k ≤ n, finnes det alltid nok elementer, og k kan være alt fra 1 til hele arrayet." },
          { tag: "Hva vet vi om elementene?", merk: ["samm"],
            tekst: "Elementene er bare <i>sammenlignbare</i>. Vi vet ikke at de er heltall i et lite område, så bøtter er uaktuelt. Vi må bruke sammenligninger." },
          { tag: "Kravet til kjøretid", merk: ["krav2", "krav1"],
            tekst: { eli5: "Vi får to mål å velge mellom. Vi trenger bare å treffe ett av dem.",
                     normal: "To krav å velge mellom, og ett holder. Les O-uttrykket som en oppskrift: O(n + k log n) er «gå gjennom alt én gang, og gjør så k operasjoner som koster log n hver».",
                     teknisk: "O(n + k log n) antyder en lineær forbehandling pluss k operasjoner på en struktur med n elementer. O(n log k) antyder n operasjoner på en struktur som aldri blir større enn k." } }
        ],
        struktur: "En min-heap av hele A, bygget med <code>BuildMinHeap</code>.",
        valg: [
          { tag: "Les kravet som en oppskrift", merk: ["krav2"],
            punkt: "O(n + k log n): ett ledd n (gå gjennom A én gang) og k ledd som koster log n (k uttak fra en struktur med n elementer).",
            tekst: "Leddet n passer med å bygge noe av hele arrayet. Leddet k log n passer med k uttak fra en heap med n elementer." },
          { tag: "Hvorfor en heap?", merk: ["samm", "kmin"],
            punkt: "<code>BuildMinHeap</code> bygger en heap av n elementer på O(n). <code>removeMin</code> tar O(log n) og gir alltid det minste som er igjen.",
            tekst: "En min-heap gir det minste elementet på toppen. Tar vi ut k ganger, får vi de k minste i stigende rekkefølge." },
          { tag: "Hvorfor ikke bare sortere?", merk: ["krav2"],
            punkt: "Å sortere hele A er O(n log n). Det er kravet i (b), og det er ikke godt nok her når k er liten.",
            tekst: "Når k er mye mindre enn n, er n + k log n mye mindre enn n log n. Vi trenger ikke sortere elementer vi aldri skal returnere." },
          { tag: "Et annet gyldig valg", merk: ["krav1"],
            punkt: "Alternativ for O(n log k): hold de k minste hittil i en max-heap med høyst k elementer. Begge svarene oppfyller (c).",
            tekst: "Det er nok å vise én løsning. Velg den du kan skrive sikrest." }
        ],
        plan: "Prosedyrehodet står allerede i teksten. Svaret får én prosedyre: bygg heapen, ta ut k ganger, og returner lista.",
        kode: [
          { code: "Procedure FindMin(A, k)", indent: 0, oppfyller: ["kmin"],
            tekst: "Samme prosedyrehode som i oppgaveteksten." },
          { code: "H ← BuildMinHeap(A)", indent: 1, oppfyller: ["samm"],
            tekst: "Bygg en min-heap av alle n elementene. Det går fordi elementene er sammenlignbare." },
          { code: "R ← new Array(k)", indent: 1, oppfyller: ["ut"],
            tekst: "Plass til svaret: lista med de k minste." },
          { code: "for i ← 0 to k − 1 do", indent: 1, oppfyller: ["kmin", "kn"],
            tekst: "k runder, én for hvert element vi skal finne. Siden k ≤ n, blir heapen aldri tom underveis.",
            grense: { q: "Hvorfor «k − 1» og ikke k?", a: "Indeksene i R er 0, 1, …, k − 1. Det er k runder. «to» tar med sluttverdien, så «to k» ville gitt én runde for mye." } },
          { code: "R[i] ← removeMin(H)", indent: 2, oppfyller: ["kmin"],
            tekst: "Ta ut det minste som er igjen. Etter runde i ligger de i + 1 minste i R." },
          { code: "return R", indent: 1, oppfyller: ["ut"],
            tekst: "Returner lista, slik Output i prosedyrehodet sier." }
        ],
        kjoretid: [
          { tag: "BuildMinHeap", merk: [], linjer: [1],
            punkt: "<code>BuildMinHeap(A)</code> bygger heapen nedenfra og opp på <b>O(n)</b>.",
            tekst: "Husk at BuildMinHeap er O(n), ikke O(n log n). Det er nettopp det som gjør leddet n mulig." },
          { tag: "Løkka", merk: [], linjer: [3, 4],
            punkt: "Løkka går k ganger, og hvert <code>removeMin</code> koster O(log n), fordi heapen har høyst n elementer. Til sammen <b>O(k log n)</b>.",
            tekst: "Tell antall runder, og gang med prisen per runde." },
          { tag: "Til sammen", merk: ["krav2"], linjer: [1, 3, 4],
            punkt: "O(n) + O(k log n) = <b>O(n + k log n)</b>, som er kravet i (c). Siden 1 ≤ k ≤ n, er dette også innenfor O(k · n) og O(n log n), så svaret oppfyller (a) og (b) også.",
            tekst: "Legg sammen leddene og sammenlign med kravet ord for ord." }
        ],
        ferdig: "Ferdig svar: en min-heap av hele A, k uttak, og kjøretiden O(n + k log n). Alle merkene er dekket, bortsett fra alternativet O(n log k), som vi bare har nevnt."
      }
    ]
  };
})();
