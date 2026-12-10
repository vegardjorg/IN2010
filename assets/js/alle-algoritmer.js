/* ============================================================
   IN2010 guide · alle-algoritmer.js
   Fanen «Alle algoritmer» på pseudokode.html: all pseudokoden i guiden
   samlet på ett sted, gruppert etter blokk. Hver algoritme er en lukket
   <details>; innholdet (enkel oppsummering, kode med forklaring linje for
   linje, kjøretid) tegnes først når boksen åpnes.
   Datafilene (data-*.js) lastes først når fanen vises. De registrerer bare
   IN.algos / IN.gen og hjelpere, og overskriver aldri nøkler som finnes.
   Ingen demoer kjøres her. Klassisk script.
   ============================================================ */
(function () {
  "use strict";
  var IN = window.IN, el = IN.el, qs = IN.qs, qsa = IN.qsa;

  var panel = qs('[data-panel="alle"]');
  if (!panel) return;

  /* Blokkene i samme rekkefølge som toppmenyen. fil = datafila som registrerer blokkens algoritmer
     (data-algos.js er allerede lastet på siden og er felles for sortering). */
  var GRUPPER = [
    { id: "lister",    navn: "Lister og stakk",       side: "lister.html",       fil: "data-lister.js" },
    { id: "sortering", navn: "Sortering",             side: "01-sortering.html", fil: "data-algos.js" },
    { id: "sok",       navn: "Søk",                   side: "02-sok.html",       fil: "data-sok.js" },
    { id: "heap",      navn: "Heap og prioritetskø",  side: "03-heap.html",      fil: "data-heap.js" },
    { id: "traer",     navn: "Trær",                  side: "04-traer.html",     fil: "data-traer.js" },
    { id: "hashing",   navn: "Hashing",               side: "05-hashing.html",   fil: "data-hashing.js" },
    { id: "grafer",    navn: "Grafer",                side: "06-grafer.html",    fil: "data-grafer.js" },
    { id: "strategi",  navn: "Strategi og kjøretid",  side: "07-strategi.html",  fil: "data-strategi.js" }
  ];
  // Algoritmer som ligger i en annen fil enn blokka de forklares i
  var FLYTT = { binarySearch: "sok", heapInsert: "heap" };
  // Rekkefølgen filene lastes i (data-sok.js etter data-algos.js, som filene selv krever)
  var LAST = ["data-sok.js", "data-heap.js", "data-traer.js", "data-hashing.js", "data-grafer.js", "data-lister.js", "data-strategi.js"];

  /* Fanen der algoritmen forklares grundig (fanenavn hentes fra siden når den finnes i FANER). */
  var FANE = {"selectionSort":"selection","bubbleSort":"bubble","insertionSort":"insertion","gnomeSort":"gnome","binarySearch":"binaersok","heapInsert":"innsetting","mergeSort":"merge","merge":"merge","quickSort":"quick","partition":"quick","bucketSort":"bucket","radixSort":"radix","linearSearch":"rettfrem","binarySearchFirst":"varianter","binarySearchRec":"varianter","findDupSorted":"duplikat","findDupScan":"duplikat","findDupHash":"duplikat","findMinKSelect":"kminste","findMinKSort":"kminste","findMinKHeap":"kminste","findSummandsSorted":"triks","findSummandsHash":"triks","mostFrequent":"triks","commonElements":"triks","isPermutation":"triks","removeMin":"removemin","bubbleDownMin":"buildheap","buildMinHeap":"buildheap","heapBubbleDown":"heapsort","buildMaxHeap":"heapsort","heapSort":"heapsort","levelOrderHeap":"levelorder","medianInsert":"median","medianBalance":"median","removeMedian":"median","bucketQueueInsert":"pk","bucketQueueRemoveMin":"pk","treDepth":"begreper","treHeight":"begreper","preorder":"trav","inorder":"trav","postorder":"trav","levelOrder":"trav","iterativePreorder":"iterativ","iterativeInorder":"iterativ","iterativePostorder":"iterativ","bstSearch":"bst","bstInsert":"bst","findMin":"bst","bstRemove":"bst","checkBST":"bst","inRange":"bst","treDiameter":"diameter","lca":"lca","lcaBST":"lca","safeHeight":"avl","setHeight":"avl","balanceFactor":"avl","leftRotate":"avl","rightRotate":"avl","avlBalance":"avl","avlInsert":"avl","avlRemove":"avl","insertAntiAVL":"antiavl","rightRotateAntiAVL":"antiavl","huffman":"huffman","hsChainInsert":"chaining","hsChainGet":"chaining","hsProbeInsert":"probing","hsProbeGet":"probing","hsProbeRemove":"probing","hsMarkInsert":"probing","hsMarkGet":"probing","hsMarkRemove":"probing","hsInsertRehash":"kjoretid","hsRehash":"kjoretid","hsPyGet":"python","hsPyInsert":"python","hsMostFrequent":"triks","hsSubanagram":"triks","bfsVisit":"bfs","bfsFull":"bfs","dfsVisit":"dfs","dfsFull":"dfs","topSort":"topologisk","hasCycleDirected":"sykler","dfsTopSort":"topologisk","dfsVisitStack":"topologisk","dijkstra":"dijkstra","bellmanFord":"dijkstra","prim":"mst","kruskal":"mst","scc":"scc","hasCycle":"sykler","hasCycleFrom":"sykler","sepVertices":"sammenheng","sepVisit":"sammenheng","lsPushBack":"dynamisk","lsEnsureCapacity":"dynamisk","lsPopBack":"dynamisk","lsAdd":"dynamisk","lsRemove":"dynamisk","lsNodeAt":"lenket","lsInsertAfter":"lenket","lsRemoveAfter":"lenket","lsDInsertAfter":"lenket","lsRemoveNode":"lenket","lsGoodDivs":"stakk","lsGoodTags":"stakk","lsUpdate":"lru","stConstant":"kjoretid","stLog":"kjoretid","stLinear":"kjoretid","stLinLog":"kjoretid","stQuadratic":"kjoretid","stExp":"kjoretid","stSumTo1":"kjoretid","stSumTo2":"kjoretid","stSumTo3":"kjoretid","stType2Verifier":"pnp","stEvenViaOdd":"pnp"};
  var FANENAVN = {
    lister: { dynamisk: "Dynamisk array", lenket: "Lenkede lister", stakk: "Stakk og kø", lru: "Nylige søk (LRU)" },
    sortering: { selection: "Selection", bubble: "Bubble", insertion: "Insertion", merge: "Merge", quick: "Quick", bucket: "Bøtte", radix: "Radix", gnome: "Gnome" },
    sok: { rettfrem: "Rett-frem søk", binaersok: "Binærsøk", varianter: "Varianter", duplikat: "Finn duplikat", kminste: "Finn k minste", triks: "Array-triks" },
    heap: { innsetting: "Insert", removemin: "RemoveMin", buildheap: "BuildHeap", levelorder: "Level-order", median: "Mediankø", heapsort: "Heapsort", pk: "Prioritetskø" },
    traer: { begreper: "Begreper", trav: "Traverseringer", iterativ: "Uten rekursjon", bst: "Binært søketre", diameter: "Diameter", lca: "Felles forfeder", avl: "AVL og rotasjoner", antiavl: "Anti-AVL", huffman: "Huffman" },
    hashing: { chaining: "Separate chaining", probing: "Linear probing", kjoretid: "Rehash og kjøretid", python: "Python-ordbøker", triks: "Hashing som verktøy" },
    grafer: { bfs: "Bredde-først (BFS)", dfs: "Dybde-først (DFS)", topologisk: "Topologisk sortering", dijkstra: "Korteste vei", mst: "Minimale spenntrær", scc: "Sterkt sammenhengende", sykler: "Sykler", sammenheng: "2-sammenheng" },
    strategi: { kjoretid: "Kjøretidsanalyse", pnp: "P og NP" }
  };

  /* Hvor ofte algoritmen har kommet på eksamen: årene (H2020–H2025) der den, eller en direkte variant av den,
     var del av en oppgave eller var verktøyet sensorveiledningen ventet. Kilde: oppgavesettene og
     sensorveiledningene (plan/eksamensmonster.md, plan/eksamensbank). Sant/usant-påstandene for H2023–H2025
     er ikke kjent, så de er ikke talt med. Ikke oppført = ikke spurt om i noen av de seks settene. */
  var EKS = {
    selectionSort: "21 25", bubbleSort: "21 23", insertionSort: "21 23", gnomeSort: "23",
    mergeSort: "22 23 25", merge: "22 23 25", quickSort: "23 25", partition: "23 25",
    bucketSort: "20 21 22 24", radixSort: "21 23", etymologySort: "24", sortSubanagrams: "20",
    heapSort: "23",
    linearSearch: "20", binarySearch: "20 22 23 24", binarySearchRec: "20 22 23 24", binarySearchFirst: "23 24",
    findDupSorted: "23", findDupScan: "23", findDupHash: "23",
    findMinKSelect: "25", findMinKSort: "25", findMinKHeap: "25",
    findSummandsSorted: "21", findSummandsHash: "21", mostFrequent: "21", hsMostFrequent: "21", commonElements: "20",
    heapInsert: "21 22 23 24", removeMin: "21 22 24", bubbleDownMin: "21 22 24",
    levelOrderHeap: "25", medianInsert: "24", medianBalance: "24", removeMedian: "24",
    bucketQueueInsert: "22", bucketQueueRemoveMin: "22",
    treHeight: "20 22 23 25", treDepth: "21 22 24",
    preorder: "21 22", inorder: "21 22", postorder: "21 22", levelOrder: "25", levelOrderBST: "25", levelOrderBSTExam: "25", constructBSTExam: "25",
    bstSearch: "20 21 22 24 25", bstInsert: "20 21 22 24 25", checkBST: "22", checkBSTArk: "22", inRange: "21",
    treDiameter: "23", diameterArk: "23",
    lca: "24", lcaBST: "24", lowestCommonAncestor: "24", lowestCommonAncestorBST: "24",
    safeHeight: "20 22 25", setHeight: "20 22 25", balanceFactor: "20 22 25", leftRotate: "20 22 25",
    rightRotate: "20 22 25", avlBalance: "20 22 25", avlInsert: "20 22 25",
    insertAntiAVL: "25", rightRotateAntiAVL: "25", huffman: "21 22 24",
    hsChainInsert: "25", hsChainGet: "25", hsProbeInsert: "20 22 24", hsProbeGet: "20 22 24",
    hsInsertRehash: "24", hsRehash: "24", hsPyGet: "24", hsPyInsert: "24", hsSubanagram: "20", stSubanagram1: "20",
    bfsVisit: "21 22 23 24 25", bfsFull: "21 22 23 24 25", dfsVisit: "21 22 23 24 25", dfsFull: "21 22 23 24 25",
    topSort: "21 22 23 25", dfsTopSort: "21 22 23 25", dfsVisitStack: "21 22 23 25",
    hasCycle: "21 22 23 25", hasCycleFrom: "21 22 23 25", hasCycleDirected: "21 22 23 25",
    dijkstra: "20 21 22 24", bellmanFord: "21 22 25", prim: "20 22 23 25", kruskal: "20 22 23 25",
    scc: "20 22 23 24", sepVertices: "20 22 25", sepVisit: "20 22 25",
    type2Verifier: "20", stType2Verifier: "20", twoPaths: "20", garbageCollect: "22", twoColor: "21",
    logSort: "21", canSettle: "21", isDiamond: "23", jazzOrClassical: "24",
    lsGoodDivs: "20", lsGoodTags: "20", stEvenViaOdd: "21"
  };
  var EKS_NIVA = ["", "ikke spurt om ennå", "kom én gang", "har kommet et par ganger", "kommer jevnlig", "kommer ofte"];
  function eksAar(key) { return EKS[key] ? EKS[key].split(" ").map(function (y) { return "H20" + y; }) : []; }
  function eksNiva(key) { var n = eksAar(key).length; return n >= 4 ? 5 : n + 1; }
  function eksTekst(key) {
    var aar = eksAar(key);
    return "Eksamen H2020–H2025: " + EKS_NIVA[eksNiva(key)] + (aar.length
      ? " (" + aar.length + " av 6 sett: " + aar.join(", ") + ")"
      : " (sant/usant-påstandene for H2023–H2025 er ikke kjent)");
  }
  function eksBarer(niva, label) {
    var s = el("span", label ? { class: "al-eks al-eks-" + niva, role: "img", "aria-label": label, title: label }
                             : { class: "al-eks al-eks-" + niva, "aria-hidden": "true" });
    for (var i = 1; i <= 5; i++) s.appendChild(el("i", i <= niva ? { class: "pa" } : null));
    return s;
  }

  // Procedure-linja (linje 1) har ingen forklaring i dataene
  var PROC = {
    eli5: "Her starter oppskriften. Den får et navn, og i parentesen står det den trenger for å virke.",
    normal: "Prosedyrens navn og parameterne den tar inn.",
    teknisk: "Prosedyredeklarasjon: navn og parametere. Input og Output står over."
  };

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }

  /* ---------- Verktøylinje ---------- */
  var sokFelt = qs("#al-sok"), statusEl = qs("#al-status"), listeEl = qs("#al-liste");
  var scope = IN.levelScope({ initial: "eli5" });
  var nivaHost = qs("#al-niva");
  if (nivaHost) nivaHost.appendChild(scope.el);

  var alle = [];   // { key, algo, gruppe, det, sokTekst, malt, ex: [{ td, line }] }
  var bygget = false;

  /* ---------- Tegning av én algoritme (ved første åpning) ---------- */
  function linjer(algo) {
    var head = { code: "Procedure " + algo.name + "(" + (algo.params || "") + ")", indent: 0, tekst: PROC };
    return [head].concat(algo.lines.map(function (l) {
      return { code: l.code || "", indent: l.indent || 0,
        tekst: { eli5: l.eli5, normal: l.normal != null ? l.normal : l.what, teknisk: l.teknisk != null ? l.teknisk : l.why } };
    }));
  }
  function guides(n) { var s = ""; for (var i = 0; i < n; i++) s += '<span class="indent">│  </span>'; return s; }

  function malEx(rad) {
    var txt = IN.level.pick(rad.line.tekst, scope.get());
    rad.td.innerHTML = txt || '<span class="muted">(ingen forklaring)</span>';
    IN.symbolTips(rad.td);
  }

  function tegn(a) {
    if (a.malt) return;
    a.malt = true;
    var algo = a.algo, body = a.body;
    var fane = FANE[a.key], g = a.gruppe;
    var lenke = g.side + (fane ? "#fane=" + fane : "");
    var lenkeTekst = g.navn + (fane && FANENAVN[g.id] && FANENAVN[g.id][fane] ? " → " + FANENAVN[g.id][fane] : "");
    body.appendChild(el("p", { class: "al-lenke small" }, [
      "Forklart grundig, med demo: ", el("a", { href: lenke, text: lenkeTekst })
    ]));
    body.appendChild(el("p", { class: "al-eks-linje small" }, [eksBarer(eksNiva(a.key), ""), " " + eksTekst(a.key) + "."]));

    // «Enkelt forklart» øverst når feltet finnes (legges til algoritmene etter hvert)
    if (algo.enkel && algo.enkel.length && IN.pseudo && IN.pseudo.enkel) {
      IN.pseudo.enkel(body, algo, { alltid: true, open: true });
    }

    if (algo.input || algo.output) {
      var io = el("div", { class: "al-io" });
      var sp = IN.pseudo && IN.pseudo.symPlain ? IN.pseudo.symPlain : esc;
      if (algo.input) io.appendChild(el("div", { html: "<b>Input:</b> " + sp(algo.input) }));
      if (algo.output) io.appendChild(el("div", { html: "<b>Output:</b> " + sp(algo.output) }));
      body.appendChild(io);
    }

    var tab = el("table", { class: "al-tab" });
    tab.appendChild(el("caption", { class: "al-sr", text: "Pseudokoden for " + algo.name + " linje for linje, med forklaring" }));
    tab.appendChild(el("thead", null, el("tr", null, [
      el("th", { scope: "col", class: "al-ln", text: "Nr." }),
      el("th", { scope: "col", text: "Pseudokode" }),
      el("th", { scope: "col", text: "Forklaring" })
    ])));
    var tb = el("tbody");
    a.ex = [];
    linjer(algo).forEach(function (l, i) {
      var tr = el("tr");
      tr.appendChild(el("td", { class: "al-ln", text: String(i + 1) }));
      tr.appendChild(el("td", { class: "al-code", html: '<span class="pc-ind">' + guides(l.indent) + '</span><span class="pc-txt">' + IN.pseudo.tokenize(l.code) + "</span>" }));
      var ex = el("td", { class: "al-ex" });
      tr.appendChild(ex);
      tb.appendChild(tr);
      a.ex.push({ td: ex, line: l });
    });
    tab.appendChild(tb);
    body.appendChild(el("div", { class: "al-tabwrap" }, tab));
    // Tastatur: første forekomst av hvert symbol i koden får tabulatorstopp (som i .pseudo-boksene)
    var seen = {};
    qsa(".al-code .sym", tab).forEach(function (s) {
      var k = s.getAttribute("data-sym") + (s.getAttribute("data-arg") || "");
      if (!seen[k]) { seen[k] = 1; s.tabIndex = 0; }
    });
    a.ex.forEach(malEx);

    if (algo.bigO && IN.pseudo.bigO) {
      var b = IN.pseudo.bigO(algo, { compact: true });
      if (b) body.appendChild(b);
    }
  }

  scope.onChange(function () {
    alle.forEach(function (a) { if (a.malt) a.ex.forEach(malEx); });
  });

  /* ---------- Bygg lista (etter at datafilene er lastet) ---------- */
  function bygg(eier) {
    bygget = true;
    IN.clear(listeEl);
    var perGruppe = {};
    GRUPPER.forEach(function (g) { perGruppe[g.id] = []; });
    Object.keys(IN.algos).forEach(function (k) {
      var algo = IN.algos[k];
      if (!algo || !Array.isArray(algo.lines) || !algo.lines.length || !algo.name) return;
      var gid = FLYTT[k] || eier[k];
      if (!gid || !perGruppe[gid]) return;   // ikke fra en av datafilene
      perGruppe[gid].push(k);
    });
    GRUPPER.forEach(function (g) {
      var keys = perGruppe[g.id];
      if (!keys.length) return;
      // Mest eksamensaktuelle først; lik vekt beholder rekkefølgen fra datafila (sort er stabil)
      keys.sort(function (x, y) { return eksNiva(y) - eksNiva(x); });
      var sec = el("section", { class: "al-gruppe", "aria-labelledby": "al-h-" + g.id });
      g.sec = sec;
      g.antallEl = el("span", { class: "al-antall" });
      sec.appendChild(el("h3", { id: "al-h-" + g.id }, [g.navn + " ", g.antallEl]));
      sec.appendChild(el("p", { class: "small muted al-gside" }, ["Blokka: ", el("a", { href: g.side, text: g.navn })]));
      keys.forEach(function (k) {
        var algo = IN.algos[k];
        var det = el("details", { class: "al-algo", id: "al-" + k });
        var sum = el("summary", null, [
          el("span", { class: "al-navn", text: algo.name }),
          el("span", { class: "al-sub", text: algo.title || algo.input || "" }),
          eksBarer(eksNiva(k), eksTekst(k))
        ]);
        det.appendChild(sum);
        var body = el("div", { class: "al-body" });
        det.appendChild(body);
        var a = { key: k, algo: algo, gruppe: g, det: det, body: body, malt: false, ex: [],
          sokTekst: norm(algo.name + " " + (algo.title || "") + " " + k) };
        det.addEventListener("toggle", function () { if (det.open) tegn(a); });
        alle.push(a);
        sec.appendChild(det);
      });
      listeEl.appendChild(sec);
    });
    filtrer();
    // Dyplenke: #fane=alle&algo=<nøkkel> åpner og viser den boksen
    var m = location.hash.match(/[&#]algo=([\w-]+)/);
    if (m) {
      var d = document.getElementById("al-" + m[1]);
      if (d) { d.open = true; setTimeout(function () { d.scrollIntoView({ block: "start" }); }, 500); }   // etter at fanene har plassert seg
    }
  }

  function synlige() { return alle.filter(function (a) { return !a.det.hidden; }); }
  function filtrer() {
    var q = norm(sokFelt && sokFelt.value);
    var n = 0;
    alle.forEach(function (a) {
      var vis = !q || a.sokTekst.indexOf(q) >= 0;
      a.det.hidden = !vis;
      if (vis) n++;
    });
    GRUPPER.forEach(function (g) {
      if (!g.sec) return;
      var tot = alle.filter(function (a) { return a.gruppe === g; });
      var vis = tot.filter(function (a) { return !a.det.hidden; }).length;
      g.sec.hidden = vis === 0;
      g.antallEl.textContent = "(" + (q ? vis + " av " + tot.length : tot.length) + ")";
    });
    if (statusEl) statusEl.textContent = !alle.length ? "" : q
      ? (n ? "Viser " + n + " av " + alle.length + " algoritmer." : "Ingen algoritmer passer med «" + sokFelt.value.trim() + "».")
      : alle.length + " algoritmer.";
  }

  if (sokFelt) sokFelt.addEventListener("input", function () {
    filtrer();
    // Søket står fast øverst: har man scrollet forbi starten av lista, hoppes det tilbake dit treffene begynner
    var verk = qs(".al-sokrad");
    if (verk && listeEl.getBoundingClientRect().top < verk.getBoundingClientRect().bottom) {
      window.scrollTo(0, window.pageYOffset + listeEl.getBoundingClientRect().top - verk.getBoundingClientRect().bottom - 8);
    }
  });
  var apne = qs("#al-apne"), lukk = qs("#al-lukk");
  if (apne) apne.addEventListener("click", function () { synlige().forEach(function (a) { a.det.open = true; tegn(a); }); });
  if (lukk) lukk.addEventListener("click", function () { alle.forEach(function (a) { a.det.open = false; }); });

  /* ---------- Last datafilene første gang fanen vises ---------- */
  var laster = null;
  function start() {
    if (laster || bygget) return;
    var eier = {};
    function merk(gid) {
      Object.keys(IN.algos).forEach(function (k) { if (!eier[k]) eier[k] = gid; });
    }
    merk("sortering");   // data-algos.js er alt lastet på siden
    var filTilGruppe = {};
    GRUPPER.forEach(function (g) { filTilGruppe[g.fil] = g.id; });
    if (statusEl) statusEl.textContent = "Laster algoritmene …";
    laster = LAST.reduce(function (p, f) {
      return p.then(function () { return IN.loadScript("assets/js/" + f); }).then(function () { merk(filTilGruppe[f]); });
    }, Promise.resolve()).then(function () { bygg(eier); }, function (e) {
      laster = null;
      if (statusEl) statusEl.textContent = "Kunne ikke laste alle algoritmene. Last siden på nytt for å prøve igjen.";
      if (window.console) console.warn(e);
    });
  }
  panel.addEventListener("in:shown", start);
  // Åpnet rett på fanen (#fane=alle): fanene kan alt være aktivert før dette skriptet kjørte
  function sjekk() { if (!panel.hidden) start(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(sjekk, 0); });
  else setTimeout(sjekk, 0);
})();
