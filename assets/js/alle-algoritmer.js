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
          el("span", { class: "al-sub", text: algo.title || algo.input || "" })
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

  if (sokFelt) sokFelt.addEventListener("input", filtrer);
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
