/* ============================================================
   IN2010 guide · figtips.js
   Forklaringer på elementene i figurene: hold over, fokuser eller trykk på en node, en kant,
   en vekt, en heap-plass eller en søyle, så står en kort forklaring i en flytende boks.

   Lastes når siden er ledig (viz-graph.js, viz-tree.js og viz-bars.js ber om den), så den koster
   ingenting før det. Én delegert lytter per hendelsestype på document, ingen lyttere per element.
   Teksten regnes ut først når den skal vises, fra tilstanden figuren ble tegnet med.

   Figurer som får forklaringer (velgerne i FIG):
     graf      svg.gv-svg   (viz-graph.js)  noder [data-n], kanter og vekter [data-e], etiketter [data-nl]
     tre       svg.tv-svg   (viz-tree.js)   noder g[data-id], kanter line[data-a][data-b], etiketter [data-lab]
     heap      svg.hv-tree og .hv-arr (data-heap.js)  plassene [data-i]
     søyler    .bars        (viz-bars.js)   .bar-col
   Ingen forklaringer (AV): i oppgaveteksten (.et-oppg), i puggekort, dra-øvinger og quizer, i alt som
   ligger inni [data-ft-av], og på elementer som selv er knapper (utforskerne der et klikk velger en node).
   Der er figuren selv oppgaven, eller siden viser alt svaret i et eget felt.

   Tastatur: hver figur er ett tabstopp. Pil ned / pil opp (og Home / End) går gjennom elementene,
   Escape lukker. Piltast venstre / høyre er ledige for stegspilleren. Trykk (mobil): trykk viser,
   nytt trykk eller trykk utenfor lukker. Klikk sendes videre som før (ingen preventDefault).

   Oppgavetips («Fra oppgaven»): en løsningsfigur i perfekt/*.js kan få et tillegg med ordrett sitat fra
   oppgaveteksten. Figuren pakkes med IN.figTipsSpes(fig, "H2021-4", { nøkkel: { fra, grunn } }), som
   setter data-ft-fra på verten før den tegnes. Nøkler: graf: node-id «A», kant «A-B» (rettet: «A>B»);
   tre: nodens tekst «7», kant «5-7»; heap og søyler: verdien «7» eller indeksen «#3».
   Sitatene sjekkes mot oppgaveteksten av tools/sjekk-figtips.js.

   IN.figTips.skann()            klargjør nye figurer (tabstopp, rolle); kjøres av sin egen observatør
   IN.figTips.tekst(element)     forklaringen til et element ("" = ingen), for testing
   IN.figTips.ubrukte(rot)       oppgavetips-nøkler som ikke traff noe element, for testing
   Klassisk script. Lastes etter core.js.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  if (IN.figTips) return;

  var FIG = "svg.gv-svg, svg.tv-svg, svg.hv-tree, .hv-arr, .bars";
  var ITEM = "[data-n], [data-e], [data-nl], g[data-id], line[data-a], text[data-lab], .hv-node[data-i], .hv-cell[data-i], .bar-col";
  var AV = ".et-oppg, .pg-kort, .dra, .qz, [data-ft-av]";

  /* ---------- Hjelpere ---------- */
  function minus(n) { return n < 0 ? "−" + Math.abs(n) : String(n); }
  function ledd(n) { return n < 0 ? "(" + minus(n) + ")" : String(n); }
  function liste(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " og " + a[a.length - 1]; }
  function txt(n) { return n ? String(n.textContent || "").trim() : ""; }
  function figOf(item) { return item.closest(FIG); }
  function av(el) { return !!el.closest(AV); }

  /* ---------- Oppgavetips («Fra oppgaven») ---------- */
  function spesTekst(v) {
    if (v == null || v === "") return "";
    if (typeof v === "string") return v;
    var fra = [].concat(v.fra || []).filter(Boolean), t = "";
    if (fra.length) {
      t = "Fra oppgaven: " + fra.map(function (q) { return "«" + q + "»"; }).join(" og ");
      if (!/[.?!]$/.test(fra[fra.length - 1])) t += ".";
    }
    if (v.grunn) t += (t ? " " : "") + v.grunn;
    return t;
  }
  function spesFor(item, keys) {
    var host = item.closest("[data-ft-fra]");
    var T = host && host.__ftTips;
    if (!T) return "";
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] != null && Object.prototype.hasOwnProperty.call(T, keys[i])) return spesTekst(T[keys[i]]);
    }
    return "";
  }
  // Samme hjelper står i perfekt-filene (de lastes før denne fila); den som lastes først, definerer.
  IN.figTipsSpes = IN.figTipsSpes || function (fig, fra, tips, ctx) {
    var d = fig.draw;
    fig.tipsFra = fra; fig.tips = tips;
    fig.draw = function (h) {
      h.setAttribute("data-ft-fra", fra); h.__ftTips = tips;
      if (ctx) h.setAttribute("data-ft-ctx", ctx);
      return d.apply(this, arguments);
    };
    return fig;
  };

  /* ---------- Graf (viz-graph.js) ---------- */
  var RAMME = {
    BFSVisit: "bfs", DFSVisit: "dfs", DFSFull: "dfs", Dijkstra: "dijkstra", Prim: "prim", Kruskal: "kruskal",
    HasCycleFrom: "sykel", TopSort: "topsort", HasCycleDirected: "topsort", TwoColor: "tofarge"
  };
  function grafKontekst(svg, item) {
    var h = item.closest("[data-ft-ctx]");
    if (h) return h.getAttribute("data-ft-ctx");
    return RAMME[svg.__ftFrame] || "";
  }
  function kantNavn(u, v, dir) { return dir ? "(" + u + ", " + v + ")" : "{" + u + ", " + v + "}"; }
  var NODE_ST = {
    cur: { dfs: "DFS står i denne noden nå. Kallet for den ligger øverst på kallstakken.",
           bfs: "Noden vi behandler nå: den er tatt ut av køen, og vi sjekker naboene.",
           dijkstra: "Noden vi står i: den er tatt ut av prioritetskøen, og vi relakserer kantene ut fra den.",
           prim: "Noden som nettopp ble tatt ut av prioritetskøen.",
           sykel: "Noden vi står i nå.", topsort: "Noden vi tar ut nå.", "": "Noden vi ser på nå." },
    seen: { dfs: "Besøkt, men ikke ferdig: kallet for den ligger fortsatt på kallstakken.",
            sykel: "Besøkt, og kallet for den ligger fortsatt på kallstakken.",
            bfs: "Besøkt (i visited).", "": "Besøkt." },
    queued: { bfs: "I køen: oppdaget, men naboene er ikke sjekket ennå.",
              dijkstra: "I prioritetskøen: vi kjenner en vei hit, men den er kanskje ikke den korteste ennå.",
              topsort: "På stakken: inngraden er 0, så noden kan tas ut når som helst.", "": "Venter i køen." },
    done: { dfs: "Ferdig: alle naboene er sjekket, og kallet har returnert.",
            sykel: "Ferdig: alle naboene er sjekket uten å finne en sykel herfra.",
            bfs: "Ferdig: alle naboene er sjekket.",
            dijkstra: "Ferdig (i visited): avstanden er endelig og endrer seg ikke mer.",
            prim: "Med i treet.", topsort: "Tatt ut og skrevet i output.", "": "" },
    warn: { sykel: "Ligger på sykelen vi fant.", sep: "Separasjonsnode: fjerner vi den, henger ikke resten av grafen sammen lenger.", "": "" }
  };
  function stTekst(tab, st, ctx) { var r = tab[st]; return r ? (r[ctx] != null ? r[ctx] : r[""]) : ""; }
  function grafNode(svg, item, id) {
    var s = svg.__ftStep || {}, g = s.g || { nodes: [], edges: [] }, dir = !!g.directed, ctx = grafKontekst(svg, item);
    var n = (g.nodes || []).filter(function (x) { return String(x.id) === id; })[0];
    if (!n) return "";
    var navn = n.label != null && n.label !== "" ? String(n.label) : id;
    var t = [], ut = [], inn = [];
    (g.edges || []).forEach(function (e) {
      var a = String(e[0]), b = String(e[1]);
      if (a === id) ut.push(b);
      if (b === id) inn.push(a);
    });
    if (dir) {
      var d = "Node " + navn + ".";
      d += ut.length ? " Kanter ut til " + liste(ut.sort()) + "." : " Ingen kanter ut.";
      d += inn.length ? " Kanter inn fra " + liste(inn.sort()) + " (inngrad " + inn.length + ")." : " Ingen kanter inn (inngrad 0).";
      t.push(d);
    } else {
      var nb = ut.concat(inn).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
      t.push("Node " + navn + "." + (nb.length ? " Naboer: " + liste(nb) + "." : " Ingen naboer."));
    }
    var st = s.nodes && s.nodes[id];
    var sx = st ? stTekst(NODE_ST, st, ctx) : "";
    if (sx) t.push(sx);
    var lab = s.lab && s.lab[id];
    if (lab != null && lab !== "") t.push(lappTekst(String(lab), ctx, st));
    var sp = spesFor(item, [id]);
    return t.filter(Boolean).join(" ") + (sp ? "\n" + sp : "");
  }
  function lappTekst(lab, ctx, st) {
    if (ctx === "dijkstra") {
      if (lab === "∞") return "dist = ∞: ingen vei hit er funnet ennå.";
      if (lab === "0") return "dist = 0: dette er startnoden.";
      return "dist = " + lab + ": lengden på den korteste veien fra startnoden som vi har funnet" + (st === "done" || st === "cur" ? ". Den er endelig." : " så langt. Den kan fortsatt bli kortere.");
    }
    if (ctx === "bfs") return "Tallet " + lab + " er antall kanter fra startnoden. BFS finner nodene lag for lag, så det er færrest mulig.";
    if (ctx === "topsort") return "Tallet " + lab + " er inngraden som gjenstår: kanter inn fra noder som ikke er tatt ut ennå.";
    return "";
  }
  var KANT_ST = {
    tree: { dfs: "Kant i DFS-treet: DFS fant en ny node langs denne kanten.",
            bfs: "Kant i BFS-treet: BFS oppdaget en ny node langs denne kanten. Stien fra startnoden langs slike kanter har færrest mulig kanter.",
            dijkstra: "Beste kjente vei: siste kant på den korteste veien vi har funnet til noden i enden.",
            prim: "Med i spenntreet: Prim tok den med fordi den var den letteste kanten ut fra treet.",
            kruskal: "Valgt: endene lå i hvert sitt tre, så kanten lager ingen sykel.",
            mst: "Med i det minimale spenntreet.",
            sykel: "Kant i DFS-treet: søket gikk langs denne kanten til en ny node.",
            sep: "Kant i DFS-treet: søket gikk langs denne kanten til en ny node.",
            "": "Med i treet." },
    hot: { dijkstra: "Kanten vi relakserer nå: blir veien til noden i enden kortere via denne kanten?",
           prim: "Kanten vi ser på nå.", kruskal: "Kanten vi ser på nå.", "": "Kanten vi sjekker nå." },
    back: { sykel: "Ligger på sykelen. Kanten som lukket den, er en tilbakekant: den går til en besøkt node som ikke er forelderen. Da har grafen en sykel.",
            tofarge: "Begge endene har samme farge, så grafen kan ikke fargelegges med to farger.",
            "": "Ligger på en sykel." },
    dim: { kruskal: "Forkastet: endene lå alt i samme tre, så kanten ville laget en sykel.",
           topsort: "Tatt bort: noden kanten går ut fra, er alt tatt ut.", "": "" }
  };
  var RANK = { hot: 6, back: 5, cand: 4, tree: 3, done: 3, dim: 1 };
  function kantTilstand(map, u, v, dir) {
    if (!map) return null;
    var a = map[u + ">" + v] || null;
    if (dir) return a;
    var b = map[v + ">" + u] || null;
    if (!a || !b) return a || b;
    return (RANK[b] || 0) > (RANK[a] || 0) ? b : a;
  }
  function grafKant(svg, item, key) {
    var s = svg.__ftStep || {}, g = s.g || { edges: [] }, dir = !!g.directed, ctx = grafKontekst(svg, item);
    var p = key.split(">"), u = p[0], v = p[1];
    var e = (g.edges || []).filter(function (x) { return String(x[0]) === u && String(x[1]) === v; })[0];
    var t = [dir ? "Kant " + kantNavn(u, v, true) + ": fra " + u + " til " + v + "." : "Kant " + kantNavn(u, v, false) + "."];
    if (e && e[2] != null && svg.__ftWeights !== false) t.push("Vekt w(" + u + ", " + v + ") = " + e[2] + ".");
    var st = kantTilstand(s.edges, u, v, dir);
    var sx = st ? stTekst(KANT_ST, st, ctx) : "";
    if (sx) t.push(sx);
    var keys = dir ? [u + ">" + v, u + "-" + v] : [u + "-" + v, v + "-" + u];
    var sp = spesFor(item, keys);
    return t.join(" ") + (sp ? "\n" + sp : "");
  }

  /* ---------- Tre (viz-tree.js) ---------- */
  function treRotter(s) { return s.forest ? s.forest : (s.tree ? [s.tree] : []); }
  function binar(v) { return v && !v.ch; }
  function hoyde(v) {
    if (!v) return -1;
    var ks = v.ch ? v.ch : [v.l, v.r], m = -1;
    ks.forEach(function (c) { if (c) m = Math.max(m, hoyde(c)); });
    return m + 1;
  }
  function finn(s, id) {
    var res = null;
    treRotter(s).forEach(function (r) {
      (function w(v, par, d, sti, bits) {
        if (!v || res) return;
        if (String(v.id) === id) { res = { v: v, par: par, d: d, sti: sti, bits: bits, rot: r }; return; }
        if (v.ch) v.ch.forEach(function (c) { w(c, v, d + 1, sti.concat([v]), bits); });
        else { w(v.l, v, d + 1, sti.concat([v]), bits + "0"); w(v.r, v, d + 1, sti.concat([v]), bits + "1"); }
      })(r, null, 0, [], "");
    });
    return res;
  }
  function inorden(r) {
    var out = [];
    (function w(v) { if (!v) return; w(v.l); out.push(v.k); w(v.r); })(r);
    return out;
  }
  function erSoketre(r) {
    if (!binar(r)) return false;
    var a = inorden(r);
    if (a.length < 2) return false;
    var num = a.every(function (x) { return typeof x === "number" || (/^-?\d+(\.\d+)?$/).test(String(x)); });
    for (var i = 1; i < a.length; i++) {
      var x = num ? +a[i - 1] : String(a[i - 1]), y = num ? +a[i] : String(a[i]);
      if (!(x < y)) return false;
    }
    return true;
  }
  var TRE_ST = [["rot", "Med i rotasjonen."], ["found", "Funnet."], ["fresh", "Ny node."], ["cur", "Noden vi står i nå."]];
  function inA(a, id) { return Array.isArray(a) ? a.indexOf(id) >= 0 : a === id; }
  function treNode(svg, item, id) {
    var s = svg.__ftStep || {}, f = finn(s, id);
    if (!f) return "";
    var v = f.v, k = String(v.k), t = [];
    var barn = v.ch ? v.ch.filter(Boolean) : [v.l, v.r].filter(Boolean);
    if (s.bits && binar(v)) {
      // Huffman-tre: koden til en løvnode er stien fra roten
      if (!barn.length) t.push("Løvnode " + k + ". Koden er stien fra roten, 0 til venstre og 1 til høyre: " + (f.bits || "(roten alene)") + ", " + f.bits.length + " bit.");
      else t.push("Indre node. Den har ikke noe symbol, bare frekvensen, som er summen av frekvensene til barna.");
      var sp0 = spesFor(item, [k, id]);
      return t.join(" ") + (sp0 ? "\n" + sp0 : "");
    }
    var h = hoyde(v);
    var d = (f.par ? "Node " + k + "." : "Roten, " + k + ".") + " Dybde " + f.d + ", høyde " + h + (barn.length ? "." : " (løvnode).");
    if (f.par) d += " Forelder: " + f.par.k + ".";
    if (barn.length) {
      if (binar(v)) d += (v.l ? " Venstre barn: " + v.l.k + "." : " Ikke noe venstre barn.") + (v.r ? " Høyre barn: " + v.r.k + "." : " Ikke noe høyre barn.");
      else d += " Barn: " + liste(barn.map(function (c) { return String(c.k); })) + ".";
    }
    t.push(d);
    if (erSoketre(f.rot)) {
      var hl = hoyde(v.l), hr = hoyde(v.r), b = hl - hr;
      t.push("Balansefaktor: høyden til venstre subtre minus høyden til høyre subtre = " + minus(hl) + " − " + ledd(hr) + " = " + minus(b) + "." +
        (Math.abs(b) <= 1 ? " Det er innenfor −1, 0 og 1, som et AVL-tre krever." : " Det er utenfor −1, 0 og 1, så treet er ikke et AVL-tre slik det ser ut nå."));
    }
    var m = s.marks || {};
    TRE_ST.forEach(function (x) { if (inA(m[x[0]], id)) t.push(x[1]); });
    var sp = spesFor(item, [k, id]);
    return t.join(" ") + (sp ? "\n" + sp : "");
  }
  function treKant(svg, item, a, b) {
    var s = svg.__ftStep || {}, fa = finn(s, a), fb = finn(s, b);
    if (!fa || !fb) return "";
    var pa = fa.v, ch = fb.v, t;
    if (binar(pa)) {
      var side = pa.l === ch ? "venstre" : "høyre";
      t = "Kant fra " + pa.k + " ned til " + side + " barn " + ch.k + ".";
      if (s.bits) t += " Biten er " + (side === "venstre" ? "0" : "1") + " (0 = venstre, 1 = høyre).";
    } else t = "Kant fra forelderen " + pa.k + " ned til barnet " + ch.k + ".";
    var sp = spesFor(item, [pa.k + "-" + ch.k, ch.k + "-" + pa.k]);
    return t + (sp ? "\n" + sp : "");
  }
  function treLapp(svg, item, id) {
    var s = svg.__ftStep || {}, f = finn(s, id);
    if (!f || !s.bits) return "";
    return "Frekvensen til " + f.v.k + ".";
  }

  /* ---------- Heap (data-heap.js) ---------- */
  function heapData(item) {
    var root = item.closest(".hv") || item.parentNode;
    var tre = root.querySelector("svg.hv-tree"), arr = root.querySelector(".hv-arr");
    var vals = [], size = 0;
    if (arr) Array.prototype.forEach.call(arr.querySelectorAll(".hv-cell[data-i]"), function (c) { vals[+c.getAttribute("data-i")] = txt(c.querySelector(".v")); });
    if (tre) {
      var ns = tre.querySelectorAll(".hv-node[data-i]");
      size = ns.length;
      Array.prototype.forEach.call(ns, function (n) { var i = +n.getAttribute("data-i"); if (vals[i] == null) vals[i] = txt(n.querySelector(".hv-val")); });
    } else size = vals.length;
    return { vals: vals, size: size };
  }
  function heapType(vals, size) {
    var min = true, max = true;
    for (var i = 1; i < size; i++) {
      var p = Math.floor((i - 1) / 2), a = +vals[p], b = +vals[i];
      if (isNaN(a) || isNaN(b)) return "";
      if (a > b) min = false;
      if (a < b) max = false;
    }
    return size < 2 ? "" : min ? "min" : max ? "max" : "";
  }
  function heapPlass(item) {
    var i = +item.getAttribute("data-i"), D = heapData(item), A = D.vals, n = D.size, v = A[i];
    if (v == null || v === "?" || v === "") return "";
    var celle = item.classList.contains("hv-cell");
    if (i >= n) return "Indeks " + i + ", verdi " + v + ". Utenfor heapen: her ligger den sorterte delen, som ikke er med i treet lenger.";
    var t = [(celle ? "A[" + i + "] = " + v + "." : "Indeks " + i + ", verdi " + v + ".")];
    if (i === 0) t.push("Roten ligger alltid på indeks 0 og har ingen forelder.");
    else { var p = Math.floor((i - 1) / 2); t.push("Forelder: ⌊(i − 1)/2⌋ = ⌊(" + i + " − 1)/2⌋ = " + p + " (verdi " + A[p] + ")."); }
    var l = 2 * i + 1, r = 2 * i + 2;
    if (l >= n) t.push("Barna ville ligget på 2i + 1 = " + l + " og 2i + 2 = " + r + ", men heapen har bare " + n + " elementer (indeks 0 til " + (n - 1) + "), så dette er en løvnode.");
    else t.push("Venstre barn: 2i + 1 = 2·" + i + " + 1 = " + l + " (verdi " + A[l] + ")." +
      (r < n ? " Høyre barn: 2i + 2 = " + r + " (verdi " + A[r] + ")." : " Høyre barn ville ligget på 2i + 2 = " + r + ", men det er utenfor heapen."));
    var ty = heapType(A, n);
    if (i === 0 && ty === "min") t.push("Min-heap: hver node er ≥ forelderen, så det minste elementet står i roten.");
    if (i === 0 && ty === "max") t.push("Max-heap: hver node er ≤ forelderen, så det største elementet står i roten.");
    var sp = spesFor(item, ["#" + i, String(v)]);
    return t.join(" ") + (sp ? "\n" + sp : "");
  }

  /* ---------- Søyler (viz-bars.js) ---------- */
  var BAR_ST = [["is-swap", "Byttes nå."], ["is-compare", "Sammenlignes nå."], ["is-min", "Merket som minste hittil."], ["is-sorted", "Grønn: ligger i den sorterte delen."]];
  function soyle(item) {
    var bars = item.parentNode, i = Array.prototype.indexOf.call(bars.children, item);
    var bar = item.querySelector(".bar"), v = txt(bar && bar.querySelector(".val"));
    var t = ["Indeks " + i + ", verdi " + v + "."];
    if (bar) BAR_ST.forEach(function (x) { if (bar.classList.contains(x[0])) t.push(x[1]); });
    if (item.classList.contains("sok-out")) t.push("Tonet ned: utenfor området vi fortsatt leter i.");
    var ps = Array.prototype.map.call(item.querySelectorAll(".ptr"), txt).filter(Boolean);
    if (ps.length === 1) t.push("Pekeren " + ps[0] + " står her (" + ps[0] + " = " + i + ").");
    else if (ps.length > 1) t.push("Pekerne " + liste(ps) + " står her (alle er " + i + ").");
    var sp = spesFor(item, ["#" + i, v]);
    return t.join(" ") + (sp ? "\n" + sp : "");
  }

  /* ---------- Tekst for et element ---------- */
  function tekst(item) {
    var fig = figOf(item);
    if (!fig || av(item) || item.getAttribute("role") === "button" || item.classList.contains("click")) return "";
    if (fig.matches("svg.gv-svg")) {
      if (item.hasAttribute("data-n")) return grafNode(fig, item, item.getAttribute("data-n"));
      if (item.hasAttribute("data-nl")) return grafNode(fig, item, item.getAttribute("data-nl"));
      if (item.hasAttribute("data-e")) return grafKant(fig, item, item.getAttribute("data-e"));
      return "";
    }
    if (fig.matches("svg.tv-svg")) {
      if (item.hasAttribute("data-a")) return treKant(fig, item, item.getAttribute("data-a"), item.getAttribute("data-b"));
      if (item.hasAttribute("data-lab")) return treLapp(fig, item, item.getAttribute("data-lab"));
      if (item.hasAttribute("data-id")) return treNode(fig, item, item.getAttribute("data-id"));
      return "";
    }
    if (item.hasAttribute("data-i") && (fig.matches("svg.hv-tree") || fig.matches(".hv-arr"))) return heapPlass(item);
    if (fig.matches(".bars") && item.classList.contains("bar-col")) return soyle(item);
    return "";
  }
  function itemOf(t) {
    if (!t || !t.closest) return null;
    var it = t.closest(ITEM);
    return it && figOf(it) ? it : null;
  }

  /* ---------- Boksen ---------- */
  var box = null, cur = null, shownAt = 0;
  function boks() {
    if (box) return box;
    box = document.createElement("div");
    box.id = "ft-tip"; box.className = "pc-tip ft-tip"; box.setAttribute("role", "tooltip"); box.hidden = true;
    document.body.appendChild(box);
    return box;
  }
  function vis(item) {
    var t = tekst(item);
    if (!t) { skjul(); return false; }
    var b = boks();
    var pc = document.getElementById("pc-tip");
    if (pc && !pc.hidden) { pc.hidden = true; if (IN.tips && IN.tips._st) IN.tips._st.current = null; }
    if (cur && cur !== item) cur.classList.remove("ft-aktiv");
    b.textContent = t;
    b.hidden = false;
    var r = item.getBoundingClientRect(), tw = b.getBoundingClientRect().width;
    var vw = document.documentElement.clientWidth;
    var left = window.pageXOffset + r.left;
    var maxLeft = window.pageXOffset + vw - tw - 10;
    if (left > maxLeft) left = Math.max(window.pageXOffset + 8, maxLeft);
    b.style.left = left + "px";
    b.style.top = (window.pageYOffset + r.bottom + 6) + "px";
    cur = item; shownAt = Date.now();
    item.classList.add("ft-aktiv");
    item.setAttribute("aria-describedby", "ft-tip");
    return true;
  }
  function skjul() {
    if (box) box.hidden = true;
    if (cur) { cur.classList.remove("ft-aktiv"); cur.removeAttribute("aria-describedby"); }
    cur = null;
  }

  /* ---------- Klargjøring: ett tabstopp per figur ---------- */
  function klar(fig) {
    if (fig.__ftKlar) return;
    fig.__ftKlar = true;
    if (av(fig) || !fig.querySelector(ITEM)) return;
    if (fig.querySelector('[role="button"], .click')) return;   // utforskere: nodene er alt knapper
    if (!fig.hasAttribute("tabindex")) fig.setAttribute("tabindex", "0");
    fig.classList.add("ft-fig");
    var lbl = fig.getAttribute("aria-label");
    if (fig.getAttribute("role") === "img") fig.setAttribute("role", "group");
    if (!lbl) fig.setAttribute("aria-label", fig.matches(".bars") ? "Array" : fig.matches(".hv-arr") ? "Array" : "Figur");
    fig.setAttribute("aria-description", "Pil ned og pil opp viser forklaringen på hvert element.");
  }
  function skann() {
    var figs = document.querySelectorAll(FIG);
    for (var i = 0; i < figs.length; i++) if (!figs[i].__ftKlar) klar(figs[i]);
  }

  /* ---------- Delegerte lyttere ---------- */
  var ptr = "mouse";
  document.addEventListener("pointerover", function (e) {
    ptr = e.pointerType || "mouse";
    if (ptr === "touch") return;
    var it = itemOf(e.target);
    if (it && it !== cur) vis(it);
  }, { passive: true });
  document.addEventListener("pointerout", function (e) {
    if (!cur || (e.pointerType || "mouse") === "touch") return;
    var to = e.relatedTarget;
    if (to && cur.contains(to)) return;
    if (document.activeElement === cur) return;
    if (itemOf(e.target) === cur) skjul();
  }, { passive: true });
  document.addEventListener("pointerdown", function (e) { ptr = e.pointerType || "mouse"; }, { passive: true, capture: true });
  document.addEventListener("click", function (e) {
    var it = itemOf(e.target);
    if (it && ptr === "touch") {
      if (cur === it && Date.now() - shownAt > 400) skjul(); else vis(it);
      return;
    }
    if (cur && !(it && it === cur)) skjul();
  });
  document.addEventListener("focusin", function (e) {
    var it = itemOf(e.target);
    if (it) vis(it);
    else if (cur) skjul();
  });
  document.addEventListener("focusout", function (e) {
    if (cur && e.target === cur) skjul();
  });
  function items(fig) {
    return Array.prototype.filter.call(fig.querySelectorAll(ITEM), function (n) { return figOf(n) === fig && tekst(n); });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (cur) { var c = cur; skjul(); if (c !== document.activeElement && c.focus) return; } return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    var t = e.target, fig = t && t.closest && t.closest(".ft-fig");
    if (!fig || !(t === fig || itemOf(t))) return;
    var list = items(fig);
    if (!list.length) return;
    e.preventDefault();
    var i = list.indexOf(t), n;
    if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    else if (e.key === "ArrowDown") n = i < 0 ? 0 : Math.min(list.length - 1, i + 1);
    else n = i < 0 ? 0 : Math.max(0, i - 1);
    var nx = list[n];
    if (!nx.hasAttribute("tabindex")) nx.setAttribute("tabindex", "-1");
    nx.focus();
  });
  window.addEventListener("scroll", function () { if (cur && document.activeElement !== cur) skjul(); }, { passive: true });

  // Nye figurer (stegspilleren tegner hvert steg på nytt): klargjør bare det som ble lagt til
  function nye(recs) {
    for (var r = 0; r < recs.length; r++) {
      var add = recs[r].addedNodes;
      for (var a = 0; a < add.length; a++) {
        var n = add[a];
        if (n.nodeType !== 1) continue;
        if (n.matches(FIG)) klar(n);
        else if (n.firstElementChild) { var fs = n.querySelectorAll(FIG); for (var f = 0; f < fs.length; f++) klar(fs[f]); }
      }
    }
  }
  if (typeof MutationObserver === "function") new MutationObserver(nye).observe(document.body, { childList: true, subtree: true });

  // Stilarket for fokusringen og markøren (egen fil, ikke styles.css)
  if (!document.querySelector('link[data-ft-css]')) {
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "assets/css/figtips.css" + (IN.VERSION ? "?v=" + IN.VERSION : ""); l.setAttribute("data-ft-css", "");
    document.head.appendChild(l);
  }

  IN.figTips = {
    skann: skann,
    tekst: tekst,
    ubrukte: function (root) {
      var out = [];
      Array.prototype.forEach.call((root || document).querySelectorAll("[data-ft-fra]"), function (h) {
        var T = h.__ftTips || {}, brukt = {};
        Array.prototype.forEach.call(h.querySelectorAll(ITEM), function (it) {
          Object.keys(T).forEach(function (k) {
            if (brukt[k]) return;
            var one = {}; one[k] = T[k];
            var save = h.__ftTips; h.__ftTips = one;
            if (tekst(it).indexOf(spesTekst(T[k])) >= 0) brukt[k] = 1;
            h.__ftTips = save;
          });
        });
        Object.keys(T).forEach(function (k) { if (!brukt[k]) out.push(h.getAttribute("data-ft-fra") + " [" + k + "]"); });
      });
      return out;
    }
  };
  skann();
})();
