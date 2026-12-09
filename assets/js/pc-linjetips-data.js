/* ============================================================
   IN2010 guide · pc-linjetips-data.js
   Ordbok og oppgavetekster for linjetipsene i eksamensløsningene (motoren er pc-linjetips.js).
   Lastes ved behov av pseudocode.js første gang en løsning med pseudokode vises.

   IN.PC_LINJETIPS = {
     DEF:    { nøkkel: { def, eks? } }   felles definisjoner, samme ordlyd i alle oppgaver
     REGLER: [[RegExp, nøkkel, når?]]    hvilken definisjon en kodelinje får (de to første treffene brukes)
                                          når(ctx) kan kreve noe av blokka, f.eks. at u er bundet
     OPPG:   { Prosedyrenavn: { "kodelinje": "tekst" | { tekst, def?, eks? } } }
                                          oppgavespesifikk tekst der algoritmen ikke har egne linjeforklaringer
   }
   Skrivemåten følger kurset (plan/symbolbank.md): bare O-notasjon, 0-indekserte array,
   heap-formlene 2i + 1, 2i + 2 og ⌊(i − 1)/2⌋, «bøtte», «løvnode», Insert/RemoveMin.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});

  var DEF = {
    /* ---------- Løkker ---------- */
    forTo: { def: "for i ← a to b do går gjennom i = a, a + 1, …, b. «to» tar med sluttverdien b.",
      eks: "for i ← 0 to 3 gir fire runder: i = 0, 1, 2 og 3." },
    forDownTo: { def: "for i ← a down to b do teller nedover: a, a − 1, …, b. Sluttverdien b er med.",
      eks: "for i ← 3 down to 0 gir i = 3, 2, 1 og 0." },
    forIn: { def: "for x in A do (eller for x ∈ M do) tar elementene ett og ett, én runde per element.",
      eks: "for x in [4, 7, 1] gir tre runder: x = 4, så 7, så 1." },
    forV: { def: "for v ∈ V do går gjennom alle nodene i grafen, én runde per node: |V| runder.",
      eks: "Med nodene a, b og c blir det tre runder." },
    naboer: { def: "for (u, v) ∈ E do går her gjennom kantene ut fra u, altså naboene v til u. Med naboliste tar det O(antall naboer). Summert over alle nodene blir det O(|E|).",
      eks: "Har u naboene a og b, blir det to runder: v = a og v = b." },
    alleKanter: { def: "for (u, v) ∈ E do uten en fast u går gjennom alle kantene i grafen: |E| runder.",
      eks: "En graf med kantene (a, b), (b, c) og (a, c) gir tre runder." },
    repeat: { def: "repeat k times gjentar linjene under nøyaktig k ganger.",
      eks: "repeat 3 times gir tre like runder." },
    whileTom: { def: "Løkka går så lenge samlingen ikke er tom. Hver runde tar ut ett element, så løkka stopper når alt er behandlet.",
      eks: "Ligger to noder der fra start, blir det minst to runder, flere hvis nye noder legges inn underveis." },
    whileL: { def: "while betingelse do gjentar linjene under så lenge betingelsen er sann. Betingelsen sjekkes før hver runde.",
      eks: "i ← 0 og while i < 3 do i ← i + 1 gir tre runder." },
    continueL: { def: "continue hopper over resten av løkka og går rett til neste runde." },
    breakL: { def: "break avslutter løkka med en gang. Koden etter løkka kjøres som vanlig." },

    /* ---------- Lister, mengder, hashmap ---------- */
    liste: { def: "En liste holder elementene i rekkefølge. append legger et element bakerst på O(1).",
      eks: "append 7 to [3, 5] gir [3, 5, 7]." },
    mengde: { def: "En mengde (hashset) har hvert element høyst én gang. Å legge til og å sjekke ∈ tar forventet O(1).",
      eks: "Legger vi 4 inn to ganger i {2}, blir mengden {2, 4}." },
    hashmap: { def: "Et hashmap kobler hver nøkkel til én verdi. Oppslag og innsetting tar forventet O(1).",
      eks: "H[\"ku\"] ← 3, og etterpå gir H[\"ku\"] verdien 3." },
    ordnetMap: { def: "En ordnet ordbok kobler nøkler til verdier og lar oss gå gjennom nøklene i sortert rekkefølge.",
      eks: "Settes nøklene inn som c, a, b, gås de likevel gjennom som a, b, c." },
    slice: { def: "A[0..k − 1] er delen av arrayet fra plass 0 til og med plass k − 1, altså k elementer.",
      eks: "A = [4, 1, 9, 7] gir A[0..1] = [4, 1]." },
    bøtte: { def: "Bøttesortering: hver nøkkel har sin bøtte. Vi legger bakerst i bøtta og tar ut forfra, så like nøkler beholder rekkefølgen sin (stabil).",
      eks: "«ape» og «elg» havner i samme bøtte. Den som kom først i A, kommer først ut av bøtta." },
    frekvens: { def: "En frekvenstabell er et hashmap fra bokstav til antall. Den bygges i én gjennomgang av ordet.",
      eks: "FreqTable(\"anna\") gir a: 2 og n: 2." },

    /* ---------- Stakk og kø ---------- */
    stakk: { def: "En stakk er «sist inn, først ut». push legger øverst, pop tar ut den øverste. Begge tar O(1).",
      eks: "push 1, 2, 3 og så pop gir 3." },
    ko: { def: "En kø er «først inn, først ut». Enqueue legger bakerst, Dequeue tar ut den som har ventet lengst. Begge tar O(1).",
      eks: "Enqueue 1, 2, 3 og så Dequeue gir 1." },

    /* ---------- Prioritetskø og heap ---------- */
    pk: { def: "En prioritetskø gir alltid ut elementet med lavest prioritet først. Med en binær heap tar Insert og RemoveMin O(log n).",
      eks: "Insert 5, 2 og 8, og så RemoveMin, gir 2." },
    insertPK: { def: "Insert legger et element inn i prioritetskøen. I en binær heap legges det bakerst og bobles opp: O(log n).",
      eks: "Heapen [2, 5, 8] og Insert 1: 1 bobler opp til roten, og vi får [1, 2, 8, 5]." },
    removeMin: { def: "RemoveMin fjerner og returnerer elementet med lavest prioritet. I en binær heap flyttes siste element til roten og bobles ned: O(log n).",
      eks: "Fra {5, 2, 8} gir RemoveMin 2, og {5, 8} blir igjen." },
    removeMax: { def: "RemoveMax fjerner og returnerer det største elementet i en heap der det største ligger øverst: O(log n).",
      eks: "Fra {5, 2, 8} gir RemoveMax 8." },
    peek: { def: "Peek ser på elementet øverst i heapen uten å fjerne det: O(1)." },
    buildHeap: { def: "BuildMinHeap (og BuildMaxHeap) gjør et helt array om til en heap ved å boble ned fra den siste noden med barn og bakover mot roten. Det tar O(n), ikke O(n log n)." },
    bubbleDown: { def: "BubbleDown flytter et element nedover i heapen. Det byttes med det barnet som skal ligge øverst (det største i BuildMaxHeap og Heapsort) til heap-egenskapen holder igjen. O(log n)." },
    heapIndeks: { def: "I en 0-indeksert heap har node i barna 2i + 1 og 2i + 2, og forelderen ⌊(i − 1)/2⌋. Roten ligger på A[0].",
      eks: "i = 4: forelderen er ⌊3/2⌋ = 1, og barna til 1 er 3 og 4." },
    swap: { def: "swap bytter innholdet på to plasser. Det tar O(1).",
      eks: "A = [4, 9] og swap A[0] and A[1] gir [9, 4]." },

    /* ---------- Hashing ---------- */
    hash: { def: "Hashfunksjonen h gjør nøkkelen om til en plass mellom 0 og N − 1. Samme nøkkel gir alltid samme plass, hjemmeplassen.",
      eks: "Med N = 10 kan h(\"katt\", 10) gi 3. Da er plass 3 hjemmeplassen til «katt»." },
    probing: { def: "Linear probing: er plassen opptatt av en annen nøkkel, prøver vi neste plass, og så neste, til vi finner en ledig plass eller nøkkelen selv.",
      eks: "Hjemmeplass 3 er opptatt og 4 er ledig: nøkkelen havner på 4." },
    mod: { def: "a mod N er resten når a deles på N. For a ≥ 0 ligger den alltid mellom 0 og N − 1, så indeksen holder seg inne i arrayet og går rundt når den kommer til enden.",
      eks: "N = 8: (7 + 1) mod 8 = 0.", eksHvis: /\+ 1\) mod/ },
    loadFactor: { def: "Load factor n/N sier hvor full tabellen er. Blir den for høy, blir probe-rekkene lange. Da lager vi en dobbelt så stor tabell og setter alt inn på nytt (rehash).",
      eks: "n = 6 og N = 8 gir 6/8 = 0,75." },

    /* ---------- Grafer ---------- */
    visited: { def: "visited er mengden av noder søket alt har nådd. Sjekken gjør at hver node behandles én gang, og at søket ikke går i ring.",
      eks: "I sykelen a, b, c, a stopper søket når det kommer tilbake til a, fordi a ∈ visited.", eksHvis: /∉ visited|not in visited/ },
    dfs: { def: "DFSVisit er dybde-først søk fra én node: søket går så langt det kan langs kantene før det går tilbake. Hver node besøkes høyst én gang, og hver kant sjekkes høyst to ganger, så hele grafen tar O(|V| + |E|)." },
    inngrad: { def: "Inngraden til v er antall kanter som går inn til v. En node med inngrad 0 har ingen forgjengere og kan tas først.",
      eks: "Kantene a → c og b → c gir c inngrad 2." },
    telNed: { def: "Når u er tatt ut, er kanten u → v «brukt opp», og v venter på én forgjenger mindre. Når inngraden blir 0, kan v tas ut. Slik virker topologisk sortering med inngrader.",
      eks: "c har inngrad 2. Etter a og b er tatt ut, er inngraden 0, og c er klar." },
    pensumKall: { def: "Et kall på en algoritme fra pensum. Fra H2023 sier eksamensforsiden at du kan anta at algoritmer kjent fra pensum er tilgjengelige, med mindre oppgaven sier noe annet. Skriv hva kallet tar inn og gir tilbake (som kommentaren her), og ta med kostnaden i kjøretiden." },
    topSort: { def: "Topologisk sortering gir nodene i en rekkefølge der u står før v for hver kant (u, v). Med inngrader tar det O(|V| + |E|), og en sykel oppdages ved at ikke alle nodene blir tatt ut." },
    bellmanFord: { def: "Bellman-Ford finner korteste vei fra én startnode, også med negative vekter, og oppdager negative sykler som kan nås fra startnoden. O(|V| · |E|)." },
    separasjon: { def: "En separasjonsnode gjør grafen usammenhengende når den fjernes. Kursets algoritme finner alle med ett dybde-først søk (depth og low): O(|V| + |E|)." },
    dijkstra: { def: "Dijkstra finner korteste vei fra én startnode når ingen vekter er negative. Med binær heap tar det O((|V| + |E|) · log(|V|))." },
    prim: { def: "Prim bygger et minimalt spenntre: start i én node og legg hele tiden til den letteste kanten ut fra treet. O((|V| + |E|) · log(|V|)) med binær heap." },
    scc: { def: "En sterkt sammenhengende komponent er en gruppe noder der alle kan nå alle langs de rettede kantene, og som ikke kan utvides med flere noder. Kosaraju finner alle med to dybde-først søk: O(|V| + |E|).",
      eks: "a → b → c → a er én komponent. Legger vi til c → d, er {d} en egen komponent." },
    reverse: { def: "Den omvendte grafen har de samme nodene, men hver kant er snudd: (u, v) blir (v, u). Den lages på O(|V| + |E|).",
      eks: "Kanten a → b i G blir b → a i Gr." },
    relakser: { def: "Å relaksere kanten (u, v): er veien til v via u kortere enn den beste vi har funnet, oppdaterer vi dist[v].",
      eks: "dist[u] = 3, w(u, v) = 2 og dist[v] = 7: 3 + 2 = 5 < 7, så dist[v] blir 5.", eksHvis: /^(?!.*\berror\b)/ },

    /* ---------- Trær ---------- */
    nullSjekk: { def: "null betyr at det ikke er noe der: et manglende barn, en tom plass eller ingen verdi. Vi sjekker før vi leser fra noe, for null har ingen felt.",
      eks: "En løvnode har v.left = null og v.right = null.", eksHvis: /\.(left|right)\b|\broot\b/ },
    nyNode: { def: "new Node lager en ny node. Den har ingen barn før vi setter left og right." },
    rotasjon: { def: "En rotasjon løfter et barn opp og flytter forelderen ned, og beholder rekkefølgen i søketreet. Den tar O(1).",
      eks: "LeftRotate(v): det høyre barnet til v blir ny rot i subtreet, og v blir dets venstre barn." },
    balanse: { def: "Balansefaktoren er høyden til venstre subtre minus høyden til høyre. I et AVL-tre må den være −1, 0 eller 1.",
      eks: "Venstre høyde 0 og høyre høyde 2 gir balansefaktor −2: for skjevt mot høyre." },
    findMin: { def: "FindMin går til venstre så lenge det går. Den minste verdien i et søketre ligger lengst til venstre." },

    /* ---------- Rekursjon og retur ---------- */
    rekursjon: { def: "Et rekursivt kall: prosedyren kaller seg selv på et mindre problem. Hvert kall kommer nærmere basistilfellet, så rekursjonen stopper.",
      eks: "Kallet på v.left løser den samme oppgaven for venstre subtre.", eksHvis: /\.left\b/ },
    rekursjonGraf: { def: "Et rekursivt kall: prosedyren kaller seg selv fra naboen v. Søket fortsetter dypere før det går tilbake til u." },
    basis: { def: "Basistilfellet er det minste tilfellet, som besvares direkte uten et nytt kall. Uten det ville rekursjonen aldri stoppet.",
      eks: "v = null er et tomt subtre: svaret er kjent med en gang.", eksHvis: /= null/ },
    hjelper: { def: "Et kall til en hjelpeprosedyre som står i samme svar. Den gjør en avgrenset del av jobben, så hovedprosedyren blir kort." },
    retur: { def: "return avslutter prosedyren med en gang og gir verdien tilbake til den som kalte den." },
    jaNei: { def: "JA og NEI er svarene på et avgjørelsesproblem. En verifikator sjekker et sertifikat og svarer JA eller NEI." },

    /* ---------- Sortering og søk ---------- */
    binærsøk: { def: "Binærsøk ser på midten av et sortert array og halverer søkeområdet hver runde: O(log n).",
      eks: "Vi leter etter 7 i [1, 3, 5, 7, 9]. Midten er 5, og 7 > 5, så vi leter videre i [7, 9]." },
    mergeSort: { def: "Merge sort deler arrayet i to, sorterer hver halvdel og fletter dem sammen. O(n log n) i alle tilfeller, og den er stabil." },
    partition: { def: "Partition velger en pivot og flytter de mindre tallene til venstre for den og de større til høyre. Pivoten havner da på sin endelige plass. O(n) for et stykke med n elementer." },
    bucketSort: { def: "Bucket sort med ett siffer som nøkkel: hvert tall legges i bøtta for sifferet, og bøttene tømmes i rekkefølge. Den er stabil, og det er det Radix sort trenger." },

    /* ---------- Småting ---------- */
    print: { def: "print skriver verdien ut. Prosedyren fortsetter på neste linje etterpå." },
    max: { def: "Max(a, b) gir den største av verdiene.", eks: "Max(3, 7) = 7." },
    min: { def: "Min(a, b) gir den minste av verdiene.", eks: "Min(3, 7) = 3." }
  };

  /* Første treff vinner for hver nøkkel; en linje får høyst to definisjoner.
     ctx: { tekst (hele blokka), proc (prosedyren linja står i), procs (navn definert i blokka),
            uBundet (u er satt før kantløkka), pk (blokka bruker en prioritetskø) } */
  var REGLER = [
    [/\/\/ input:/, "pensumKall"],          // kall-linjene i «Med pensumalgoritme» (pensum-kall.js)
    [/\bStronglyConnectedComponents\(|\bKosaraju\(/, "scc"],
    [/\bTopSort\(/, "topSort"],
    [/\bBellmanFord\(/, "bellmanFord"],
    [/\bSeparationVertices\(/, "separasjon"],
    [/\bReverseGraph\(/, "reverse"],
    [/\bDijkstra\(/, "dijkstra"],
    [/\bPrim\(G\)/, "prim"],
    [/\bDFSVisit\(/, "dfs"],
    [/\bBinarySearch\(/, "binærsøk"],
    [/\bMergeSort\(/, "mergeSort"],
    [/\bPartition\(/, "partition"],
    [/\bBucketSort\(/, "bucketSort"],
    [/\bBuild(Min|Max)Heap\(/, "buildHeap"],
    [/\bBubbleDown\(/, "bubbleDown"],
    [/\b(Left|Right)Rotate\(/, "rotasjon"],
    [/\bBalanceFactor\(/, "balanse"],
    [/\bFindMin\(v\./, "findMin"],
    [/⌊\(i\s*−\s*1\)\s*\/\s*2⌋|\b2i \+ [12]\b/, "heapIndeks"],
    [/\bswap\b/, "swap"],
    [/\bRemoveMin\(|\bremoveMin\(/, "removeMin"],
    [/\bRemoveMax\(/, "removeMax"],
    [/\bPeek\(/, "peek"],
    [/\bInsert\(/, "insertPK", function (c) { return c.pk; }],
    [/priority queue|PriorityQueue/, "pk"],
    [/\bFreqTable\(/, "frekvens"],
    [/\bn \/ N\b/, "loadFactor"],
    [/^while (A|indices)\[i\] ≠ null/, "probing", function (c) { return /mod N/.test(c.tekst); }],
    [/\bh\([^()]*, ?N\)/, "hash"],
    [/\bmod N\b/, "mod"],
    [/empty stack|stack containing|\b(stack|s)\.(push|pop)\(/, "stakk"],
    [/new Queue|queue containing|Enqueue\(|Dequeue\(|\.enqueue\(|\.dequeue\(/, "ko", function (c, kode) { return !/priority/.test(kode); }],
    [/^repeat\b/, "repeat"],
    [/^while .* is (not )?empty/, "whileTom"],
    [/^for \w+ ← .* down ?to /, "forDownTo"],
    [/^for \w+ ← .* to /, "forTo"],
    [/^for \(u, v\) ∈ E do/, "naboer", function (c) { return c.uBundet; }],
    [/^for \(u, v\) ∈ E do/, "alleKanter", function (c) { return !c.uBundet; }],
    [/^for [a-z]\w* ∈ V do/, "forV"],
    [/^for (each )?.+ (in|∈) .+ do$/, "forIn"],
    [/(∈|∉) visited\b|\bto visited\b|^visited ←|\|visited\||not in visited/, "visited"],
    [/inDeg\[v\] ← inDeg\[v\] − 1/, "telNed"],
    [/\bindegree\(/, "inngrad"],
    [/c < dist\[v\]|dist\[u\] \+ w\(u, v\) < dist\[v\]/, "relakser"],
    [/empty set|new HashSet/, "mengde"],
    [/ordered map/, "ordnetMap"],
    [/empty map|new HashMap|empty hashmap/, "hashmap"],
    [/^append .* to B\[/, "bøtte"],
    [/empty list|new list|^append /, "liste"],
    [/\b[A-Z]\[0\.\.[^\]]+\]/, "slice"],
    [/\bnew Node\(/, "nyNode"],
    [/\bcontinue\b/, "continueL"],
    [/\bbreak\b/, "breakL"],
    [/\bMax\(/, "max"],
    [/\bMin\(/, "min"],
    [/^while /, "whileL"],
    [/return (JA|NEI)\b/, "jaNei"],
    [/\bprint\(/, "print", function (c, kode) { return !/\breturn\b/.test(kode); }],
    [/[=≠] null\b/, "nullSjekk"],
    [/^return\b|\bthen return\b/, "retur"]
  ];

  /* Oppgavespesifikk tekst: bare for løsninger der algoritmen ikke har egne linjeforklaringer. */
  var OPPG = {
    /* H2024 8 (a) */
    RoundTrips: {
      "roundtrips ← empty set": "Her samler vi rundturene. Hver rundtur er selv en mengde av noder.",
      "for C ∈ StronglyConnectedComponents(G) do": "Finn de sterkt sammenhengende komponentene og se på dem én og én. Hver node er med i høyst én sykel, så en komponent med flere noder er nøyaktig én rundtur.",
      "if |C| > 1 then": { tekst: "En komponent med bare én node er ingen rundtur, for ingen node har kant til seg selv. Sensorveiledningen trekker 1 poeng hvis disse tas med.", def: false },
      "add C to roundtrips": { tekst: "Komponenten har minst to noder, så den er en rundtur.", def: "mengde" },
      "return roundtrips": "Returner alle rundturene. Hele prosedyren tar O(|V| + |E|), like lenge som å finne komponentene."
    },
    /* H2024 8 (b) */
    BestStart: {
      "Gr ← ReverseGraph(G) // w(v, u) i Gr = w(u, v) i G": "Vi vil ha avstanden fra hver s ∈ U til t. Snur vi alle kantene, blir det avstanden fra t til hver s. Vekten følger med kanten.",
      "dist ← Dijkstra(Gr, t)": "Én kjøring av Dijkstra fra t i den snudde grafen gir avstanden fra alle s til t på en gang, i stedet for |U| kjøringer. Vektene er positive, så Dijkstra virker.",
      "best ← null": { tekst: "best er det beste utfartsstedet så langt. null betyr at vi ikke har sett på noen ennå.", def: false },
      "for s ∈ U do": "Gå gjennom utfartsstedene: O(|U|).",
      "if best = null or dist[s] < dist[best] then": { tekst: "Første s blir alltid valgt. Senere tar vi s bare hvis den er nærmere t enn den beste så langt.", def: false },
      "best ← s": "s er det nye beste utfartsstedet.",
      "return best": "Utfartsstedet med kortest vei til t."
    },
    /* H2025 3 (a) */
    isCyclicUndirected: {
      "visited ← empty set": "Én felles visited for alle søkene. Grafen kan ha flere komponenter.",
      "for u ∈ V do": "Prøv hver node som start, så vi når alle komponentene.",
      "if u ∉ visited then": "Start bare et nytt søk fra noder ingen tidligere søk har nådd.",
      "if HasCycleFrom(G, null, u, visited) then return true": { tekst: "Dybde-først søk fra u med hjelpeprosedyren under. u er roten i søket og har ingen forelder, derfor null. Finner søket en sykel, er vi ferdige.", def: "hjelper" },
      "return false": "Ingen av søkene fant en sykel, så grafen har ingen."
    },
    HasCycleFrom: {
      "add u to visited": "Merk u som besøkt før vi ser på naboene.",
      "for (u, v) ∈ E do": "Gå gjennom naboene til u.",
      "if v = p then continue": { tekst: "Hopp over forelderen p. I en urettet graf står kanten {p, u} også i nabolista til u, og den er ingen sykel. Uten denne linja ville alle grafer med en kant sett ut til å ha en sykel. Sensorveiledningen trekker 2 poeng for det.", def: "continueL" },
      "if v ∈ visited then return true": { tekst: "v er besøkt og er ikke forelderen: vi har nådd v på en annen vei, og kanten {u, v} lukker en sykel.",
        eks: "Søket går a, b, c. Fra c ser vi a, som er besøkt og ikke er forelderen b. Kanten {c, a} lukker sykelen a, b, c, a." },
      "if HasCycleFrom(G, u, v, visited) then return true": { tekst: "Søk videre fra v, med u som forelder. Finner søket fra v en sykel, sender vi svaret oppover.", def: "rekursjonGraf" },
      "return false": "Ingen sykel i den delen av grafen vi nådde fra u."
    },
    /* H2025 3 (b): samme løsning som H2023 7 (a), med egne tekster for oppgaven */
    isCyclicDirected: {
      "stack ← empty stack": "Stakken holder noder med inngrad 0, som er klare til å tas ut. Samme oppsett som topologisk sortering.",
      "processed ← 0": "Teller hvor mange noder vi har tatt ut av stakken.",
      "for v ∈ V do": "Tell inngradene til alle nodene.",
      "inDeg[v] ← indegree(v)": "inDeg[v] er antall kanter inn til v.",
      "if inDeg[v] = 0 then stack.push(v)": "Inngrad 0 betyr at v ikke venter på noen forgjenger. Da er v klar og legges på stakken.",
      "while stack is not empty do": "Gjenta til ingen noder er klare lenger.",
      "u ← stack.pop()": "Ta ut en node med inngrad 0.",
      "processed ← processed + 1": "Tell u som behandlet.",
      "for (u, v) ∈ E do": "Gå gjennom kantene ut fra u.",
      "inDeg[v] ← inDeg[v] − 1": "Kanten u → v er brukt opp, så v venter på én forgjenger mindre.",
      "return processed < |V|": "Noder på en sykel venter på hverandre og får aldri inngrad 0. Ble ikke alle |V| nodene behandlet, finnes det en sykel. processed kan aldri bli større enn |V|, så < er riktig test."
    },
    /* H2025 7 (b) */
    CheckConnected: {
      "s ← an arbitrary node in V": "Start fra en vilkårlig holdeplass. Grafen er urettet, så det spiller ingen rolle hvilken.",
      "visited ← empty set": "Holdeplassene vi har nådd uten stengte strekninger.",
      "add s to visited": "Startnoden er nådd.",
      "stack ← stack containing only s": "Dybde-først søk med en stakk. Bredde-først søk med kø virker like godt.",
      "while stack is not empty do": "Gjenta til det ikke er flere holdeplasser å gå videre fra.",
      "u ← stack.pop()": "Ta ut en holdeplass vi har nådd.",
      "for (u, v) ∈ E do": "Se på strekningene ut fra u.",
      "if w(u, v) ≤ k and v ∉ visited then": { tekst: "Bare strekninger med reisetid ≤ k er åpne. Oppgaven stenger strekninger som overstiger k, så nøyaktig k er åpen. v må også være ny.", def: "visited" },
      "add v to visited": "v er nådd.",
      "stack.push(v)": "Gå videre fra v senere.",
      "return |visited| = |V|": { tekst: "Alle holdeplassene er nådd hvis og bare hvis det går an å reise mellom alle par. O(|V| + |E|), og siden G er sammenhengende er det O(|E|).",
        eks: "Fire holdeplasser, men søket nådde bare tre: |visited| = 3 ≠ 4, så svaret er false." }
    },
    /* H2025 7 (c) */
    FindMinimalK: {
      "parents ← Prim(G)": "Et minimalt spenntre holder alle holdeplassene sammen med så lette kanter som mulig. Den tyngste kanten i treet er den minste k som virker.",
      "k ← 0": "Største vekt funnet så langt.",
      "for v ∈ V do": "Hver node unntatt roten har nøyaktig én kant opp til forelderen i treet.",
      "if parents[v] ≠ null then": { tekst: "Roten har ingen forelder i spenntreet, så den hoppes over.", def: false },
      "k ← Max(k, w(parents[v], v))": "Ta vare på den tyngste kanten i treet.",
      "return k": "Den minste k som gjør at CheckConnected(G, k) svarer true. O(|E| · log(|V|)) for Prim, pluss O(|V|) for løkka."
    },
    /* ---------- Prøveeksamen 2026 (mock2026.html) ---------- */
    /* 2 (b) Linear probing: oppslag */
    Get: {
      "i ← h(k, N)": "Start på hjemmeplassen til k.",
      "repeat at most N times do": { tekst: "Vi ser på høyst N plasser. Da stopper oppslaget også når tabellen er full og k ikke finnes. return inne i løkka avslutter tidligere.", def: false },
      "if A[i] = null then return null": "En virkelig tom plass: hadde k vært i tabellen, ville den ligget her eller tidligere i probe-rekka. Altså finnes ikke k.",
      "if A[i] is not deleted and A[i].key = k then return A[i].value": "Et slettemerke er ingen treff, men søket fortsetter forbi det. Er nøkkelen her k, er vi ferdige.",
      "i ← (i + 1) mod N": "Gå til neste plass. Etter siste plass går vi rundt til plass 0.",
      "return null": "Vi har sett på alle N plassene uten å finne k."
    },
    /* 3 (a) Byggeplan: topologisk sortering med inngrader */
    Plan: {
      "for v ∈ V do": "Tell inngraden til hver jobb.",
      "inDeg[v] ← indegree(v)": "inDeg[v] er antall jobber som må være ferdige før v kan starte.",
      "Q ← queue containing all v with inDeg[v] = 0": "Jobbene uten forgjengere kan starte med en gang. Grafen kan ha flere komponenter, så det kan være flere slike.",
      "order ← empty list": "Her bygger vi rekkefølgen.",
      "while Q is not empty do": "Gjenta til ingen jobber er klare lenger.",
      "u ← Q.dequeue()": "Ta ut en jobb som er klar.",
      "append u to order": "Alle jobbene u venter på, står alt i order. Derfor kan u komme neste.",
      "for (u, v) ∈ E do": "Gå gjennom jobbene som venter på u.",
      "inDeg[v] ← inDeg[v] − 1": "u er ferdig, så v venter på én jobb mindre.",
      "if inDeg[v] = 0 then Q.enqueue(v)": "Alle forgjengerne til v er ferdige, så v er klar.",
      "if |order| < |V| then return impossible": "Jobber på en rettet sykel venter på hverandre og får aldri inngrad 0. Kom ikke alle |V| jobbene med, er planen umulig.",
      "return order": "Hver jobb står etter alle jobbene den venter på. Hver node og kant behandles én gang: O(|V| + |E|)."
    },
    /* 4 (b) Er treet et binært søketre? */
    Check: {
      "if v = null then return true": "Et tomt subtre bryter ingen regler.",
      "if v.element ≤ low or v.element ≥ high then return false": "Elementet må ligge strengt mellom grensene fra forfedrene. Nøklene er unike, så likhet er også feil.",
      "return Check(v.left, low, v.element)": "Alt i venstre subtre må være mindre enn v.element, så v.element blir ny øvre grense. Den nedre grensen arves.",
      "and Check(v.right, v.element, high)": "Alt i høyre subtre må være større enn v.element, så v.element blir ny nedre grense. Svaret er true bare hvis begge subtrærne er i orden."
    },
    IsBST: {
      "Procedure IsBST(root)": "Her starter IsBST, som sjekker hele treet ved å kalle Check fra roten.",
      "return Check(root, −∞, +∞)": "Roten kan ha hvilken som helst verdi, så grensene starter på −∞ og +∞. Hver node sjekkes én gang: O(n)."
    },
    /* 5 (b) Median underveis: L er max-heap med den nedre halvparten, U min-heap med den øvre */
    Insert: {
      "if L is empty or x ≤ L.peek() then L.push(x)": "L.peek() er den største verdien i den nedre halvparten. Er x ikke større enn den, hører x hjemme der, i max-heapen L: O(log n).",
      "else U.push(x)": "Ellers er x større enn alt i L og legges i min-heapen U, den øvre halvparten: O(log n).",
      "if |L| < |U| then L.push(U.popMin())": "U har fått flere elementer enn L. Flytt den minste fra U over til L. Da er |L| = |U| eller |U| + 1 igjen.",
      "if |L| > |U| + 1 then U.push(L.popMax())": "L har fått to flere enn U. Flytt den største fra L over til U."
    },
    Median: {
      "Procedure Median()": "Her starter Median. Medianen er den største verdien i den nedre halvparten, og den ligger øverst i L.",
      "if L is empty then return empty": "Ingen tall er mottatt ennå, så det finnes ingen median.",
      "return L.peek()": "Roten i L er medianen. Vi ser bare på den uten å fjerne den: O(1)."
    },
    /* 6 Finn en gjentatt verdi: (a) alle par, (b) sortering, (c) hashset */
    FindRepeated: {
      "for i ← 0 to n − 1 do": "i er den første plassen i paret.",
      "for j ← i + 1 to n − 1 do": "j er den andre plassen i paret, alltid etter i. n(n − 1)/2 par gir O(n²).",
      "if A[i] = A[j] then return A[i]": "To ulike plasser med samme verdi: A[i] forekommer minst to ganger.",
      "B ← MergeSort(copy(A))": "Sorter en kopi, så A ikke endres. Merge sort gir O(n log n) også i verste tilfelle, og det er det oppgaven krever.",
      "for i ← 1 to n − 1 do": "Gå gjennom naboparene i det sorterte arrayet.",
      "if B[i − 1] = B[i] then return B[i]": "Etter sorteringen ligger like verdier ved siden av hverandre. Derfor holder det å sjekke naboene.",
      "S ← empty set": "S holder verdiene vi har sett så langt.",
      "for x in A do": "Ta verdiene i A én og én.",
      "if x ∈ S then return x": { tekst: "x er sett før, på en tidligere plass. Da forekommer x minst to ganger.", def: "mengde",
        eks: "A = [3, 8, 5, 8]: når vi kommer til den andre 8-eren, er S = {3, 8, 5}. 8 ∈ S, så svaret er 8." },
      "add x to S": { tekst: "Husk x til resten av gjennomgangen. n innsettinger og oppslag gir forventet O(n) til sammen.", def: "mengde" },
      "return null": "Ingen verdi kom igjen, så alle verdiene er ulike."
    },
    /* 7 (a) Beredskapsnettet: kan alle nå alle når veier med w > k er stengt? */
    AllReachable: {
      "start ← an arbitrary node in V": "Start i en vilkårlig sentral. Grafen er urettet, så alle starter er like gode.",
      "Reached ← DFS(start, edges with w ≤ k)": "Dybde-først søk fra start som bare følger veier med w ≤ k. Veiene med w > k er stengt. Reached er sentralene søket nådde.",
      "return |Reached| = |V|": "Alle kan nå hverandre hvis og bare hvis søket nådde alle |V| sentralene. Med nabolister: O(|V| + |E|)."
    },
    /* 2 (b), alternativ: RemoveMin i en min-heap */
    RemoveMin: {
      "if H is empty then return empty": "En tom heap har ingenting å fjerne.",
      "result ← H[0]": "Den minste verdien ligger alltid i roten, H[0].",
      "last ← H.removeLast()": "Ta ut det siste elementet. Da er treet fortsatt komplett.",
      "if H is not empty then": "Var det bare ett element, er heapen tom nå, og vi er ferdige.",
      "H[0] ← last": "Det siste elementet flyttes til roten. Nå kan heap-egenskapen være brutt i roten.",
      "BubbleDown(H, 0) // bytt med minste barn mens heapkravet brytes": "Bobl den nye roten ned: bytt med det minste barnet så lenge barnet er mindre. Høyst én sti fra roten til en løvnode: O(log n).",
      "return result": "Returner den gamle roten, den minste verdien."
    },
    /* 7, alternativ: tur-retur fra depotet */
    RoundTripCosts: {
      "d ← Dijkstra(G, s)": "d[v] er korteste vei fra depotet s ut til v. Ingen vekter er negative, så Dijkstra virker.",
      "r ← Dijkstra(ReverseGraph(G), s)": "En vei fra s til v i den omvendte grafen er en vei fra v til s i G, med samme lengde. Så r[v] er korteste vei hjem fra v.",
      "for v ∈ V do": "Regn ut tur-retur-kostnaden for hver stasjon.",
      "if d[v] = ∞ or r[v] = ∞ then": "Mangler veien ut eller veien hjem, finnes ingen tur-retur.",
      "C[v] ← ∞": "Ingen tur-retur til v.",
      "else": "Begge veiene finnes.",
      "C[v] ← d[v] + r[v]": "Ut- og hjemveien kan velges hver for seg, så summen av de to korteste er den billigste tur-returen.",
      "return C": "Tur-retur-kostnaden for hver stasjon. To kjøringer av Dijkstra: O((|V| + |E|) · log(|V|))."
    },
    /* 7, alternativ: startstasjoner med sterkt sammenhengende komponenter */
    Starts: {
      "comp ← Kosaraju(G)": { tekst: "Kosaraju gir hver node nummeret på sin sterkt sammenhengende komponent.", def: "scc" },
      "for each component c do": "Gå gjennom komponentene.",
      "hasIncoming[c] ← false": "Til å begynne med har ingen komponent kanter inn fra andre komponenter.",
      "for (u, v) ∈ E do": "Gå gjennom alle kantene én gang.",
      "if comp[u] ≠ comp[v] then hasIncoming[comp[v]] ← true": "En kant mellom to ulike komponenter: komponenten til v kan nås utenfra, så den trenger ingen egen startbil. Kanter inne i en komponent teller ikke.",
      "return one representative of each c with not hasIncoming[c]": "Ingen annen komponent kan nå en kildekomponent, så hver av dem trenger én startbil. Én stasjon i hver holder, for den når hele komponenten og alt etter den."
    },
    /* Eksempler der den felles ordboka ikke treffer linja (algoritmene har egne linjeforklaringer) */
    IsDiamond: {
      "if u ∈ visited then return true": { eks: "s → a → c og s → b → c: andre gang c tas ut, er c ∈ visited." }
    },
    TwoPaths: {
      "i ← (i − 1 + N) mod N": { eks: "N = 5 og i = 0: (0 − 1 + 5) mod 5 = 4, altså den siste plassen." }
    },
    BellmanFord: {
      "if dist[u] + w(u, v) < dist[v] then error \"negativ sykel\"": { eks: "Sykelen a → b → a har vekt 2 + (−3) = −1. Hver tur rundt sykelen gjør avstandene mindre, så en kant kan fortsatt relakseres etter |V| − 1 runder." }
    },
    /* H2024 7 (c): prosedyrelinjene inne i blokka */
    MedianInsert: {
      "Procedure Balance(Q)": "Hjelpeprosedyren Balance: etter hver endring skal Q.small ha like mange elementer som Q.large, eller ett mer.",
      "Procedure RemoveMedian(Q)": "Medianen ligger alltid øverst i Q.small, så RemoveMedian tar den derfra og balanserer etterpå."
    }
  };

  IN.PC_LINJETIPS = { DEF: DEF, REGLER: REGLER, OPPG: OPPG };
})();
