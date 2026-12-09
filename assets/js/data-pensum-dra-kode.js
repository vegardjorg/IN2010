/* ============================================================
   IN2010 guide · data-pensum-dra-kode.js  (GENERERT, ikke rediger for hånd)
   Lages av: node tools/lag-pensum-dra.js
   «Med pensumalgoritme»-varianten av hver blokk i pensum-kall-data.js, i samme rekkefølge.
   lines: [[innrykk, kode], …]. Kall-linjene har kommentaren «// input: …; output: …».
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.PENSUM_DRA_KODE = [
 {
  "kort": "H2021-12",
  "navn": "Settleable",
  "har": "DFSVisit(G, v, C)",
  "kilde": "H2021-12",
  "algo": {
   "name": "Settleable",
   "params": "G, T",
   "input": "En graf G = (V, E) og en tabell av heltall T",
   "output": "true hvis oppgjøret går opp, false ellers",
   "lines": [
    [1, "visited ← empty set"],
    [1, "for v ∈ V do"],
    [2, "if v ∉ visited then"],
    [3, "C ← empty set"],
    [3, "DFSVisit(G, v, C)  // input: graf G, startnode v, tom mengde C; output: C inneholder alle noder som kan nås fra v, altså komponenten til v"],
    [3, "add every u ∈ C to visited"],
    [3, "if Σ_{u ∈ C} T[u] ≠ 0 then"],
    [4, "return false"],
    [1, "return true"]
   ]
  }
 },
 {
  "kort": "H2022-8",
  "navn": "GarbageCollect",
  "har": "DFSVisit(G, r, visited)",
  "kilde": "H2022-8",
  "algo": {
   "name": "GarbageCollect",
   "params": "G, R",
   "input": "En objektgraf G = (V, E) og en mengde R med objekter",
   "output": "Frigjør alle objekter det ikke finnes en referanse til",
   "lines": [
    [1, "visited ← empty set"],
    [1, "for r ∈ R do"],
    [2, "if r ∉ visited then"],
    [3, "DFSVisit(G, r, visited)  // input: objektgraf G, startnode r, mengden visited; output: alt som kan nås fra r, er lagt i visited"],
    [1, "for v ∈ V do"],
    [2, "if v ∉ visited then"],
    [3, "Free(v)"]
   ]
  }
 },
 {
  "kort": "H2023-3",
  "navn": "FindSortedIndicesOfDuplicate",
  "har": "BinarySearch(A, x)",
  "kilde": "H2023-3",
  "algo": {
   "name": "FindSortedIndicesOfDuplicate",
   "params": "A, x",
   "input": "Et sortert array A med n elementer der nøyaktig ett element, x, forekommer to ganger",
   "output": "Skriver ut de to indeksene der x står",
   "lines": [
    [1, "i ← BinarySearch(A, x)  // input: sortert array A, element x; output: en indeks i der A[i] = x (varianten som gir indeksen)"],
    [1, "if i > 0 and A[i − 1] = x then"],
    [2, "print(i − 1, i)"],
    [1, "else"],
    [2, "print(i, i + 1)"]
   ]
  }
 },
 {
  "kort": "H2023-7",
  "navn": "HasCycleDirected",
  "har": "processed",
  "kilde": "H2023-7",
  "algo": {
   "name": "HasCycleDirected",
   "params": "G",
   "input": "En rettet graf G = (V, E)",
   "output": "true hvis G har en sykel, ellers false",
   "lines": [
    [1, "components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G"],
    [1, "for C ∈ components do"],
    [2, "if |C| > 1 then return true"],
    [1, "return false"]
   ]
  }
 },
 {
  "kort": "H2025-3",
  "navn": "isCyclicDirected",
  "har": "inDeg[v] ← indegree(v)",
  "kilde": "H2025-3",
  "algo": {
   "name": "isCyclicDirected",
   "params": "G",
   "input": "En rettet graf G = (V, E)",
   "output": "Returnerer true hvis grafen inneholder en sykel, og false ellers",
   "lines": [
    [1, "components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G"],
    [1, "for C ∈ components do"],
    [2, "if |C| > 1 then return true"],
    [1, "for (u, v) ∈ E do"],
    [2, "if u = v then return true"],
    [1, "return false"]
   ]
  }
 },
 {
  "kort": "H2024-8",
  "navn": "RoundTrips",
  "har": "StronglyConnectedComponents(G)",
  "kilde": "H2024-8",
  "algo": {
   "name": "RoundTrips",
   "params": "G",
   "input": "En graf G = (V, E)",
   "output": "En mengde av mengder av noder (rundturene)",
   "lines": [
    [1, "roundtrips ← empty set"],
    [1, "components ← StronglyConnectedComponents(G)  // input: rettet graf G; output: mengden av sterkt sammenhengende komponenter i G"],
    [1, "for C ∈ components do"],
    [2, "if |C| > 1 then"],
    [3, "add C to roundtrips"],
    [1, "return roundtrips"]
   ]
  }
 },
 {
  "kort": "H2024-8",
  "navn": "BestStart",
  "har": "Dijkstra(Gr, t)",
  "kilde": "H2024-8",
  "algo": {
   "name": "BestStart",
   "params": "G, U, t",
   "input": "En rettet graf G = (V, E) med vektfunksjon w, en mengde utfartssteder U og en node t",
   "output": "Utfartsstedet s ∈ U med lavest avstand til t",
   "lines": [
    [1, "Gr ← ReverseGraph(G)   // w(v, u) i Gr = w(u, v) i G"],
    [1, "dist ← Dijkstra(Gr, t)  // input: vektet graf Gr uten negative vekter, startnode t; output: dist[v] = korteste avstand fra t til v i Gr"],
    [1, "best ← null"],
    [1, "for s ∈ U do"],
    [2, "if best = null or dist[s] < dist[best] then"],
    [3, "best ← s"],
    [1, "return best"]
   ]
  }
 },
 {
  "kort": "H2025-6",
  "navn": "FindMin",
  "har": "MergeSort(A)",
  "kilde": "H2025-6",
  "algo": {
   "name": "FindMin",
   "params": "A, k",
   "input": "Et array A med n sammenlignbare elementer og et heltall k med 1 ≤ k ≤ n",
   "output": "En liste med de k minste elementene",
   "lines": [
    [1, "B ← MergeSort(A)  // input: array A med n elementer; output: et sortert array med de samme n elementene"],
    [1, "return B[0..k − 1]"]
   ]
  }
 },
 {
  "kort": "H2025-6",
  "navn": "FindMin",
  "har": "BuildMinHeap(A)",
  "kilde": "H2025-6",
  "algo": {
   "name": "FindMin",
   "params": "A, k",
   "input": "Et array A med n sammenlignbare elementer og et heltall k med 1 ≤ k ≤ n",
   "output": "Et array R med de k minste elementene, i stigende rekkefølge",
   "lines": [
    [1, "H ← BuildMinHeap(A)  // input: array A med n elementer; output: en min-heap H med de samme elementene"],
    [1, "R ← new Array(k)"],
    [1, "for i ← 0 to k − 1 do"],
    [2, "R[i] ← RemoveMin(H)  // input: min-heap H; output: det minste elementet i H, som tas ut av heapen"],
    [1, "return R"]
   ]
  }
 },
 {
  "kort": "H2025-7",
  "navn": "CheckConnected",
  "har": "add s to visited",
  "kilde": "H2025-7",
  "algo": {
   "name": "CheckConnected",
   "params": "G, k",
   "input": "En sammenhengende, urettet og vektet graf G = (V, E) og en grense k",
   "output": "true hvis alle holdeplassene henger sammen uten strekningene med vekt over k",
   "lines": [
    [1, "Gk ← G with only the edges where w(u, v) ≤ k"],
    [1, "s ← an arbitrary node in V"],
    [1, "visited ← empty set"],
    [1, "DFSVisit(Gk, s, visited)  // input: graf Gk, startnode s, tom mengde visited; output: visited inneholder alle holdeplasser som kan nås fra s"],
    [1, "return |visited| = |V|"]
   ]
  }
 },
 {
  "kort": "H2025-7",
  "navn": "FindMinimalK",
  "har": "Prim(G)",
  "kilde": "H2025-7",
  "algo": {
   "name": "FindMinimalK",
   "params": "G",
   "input": "En sammenhengende, urettet og vektet graf G = (V, E)",
   "output": "Den minste k som gjør at CheckConnected(G, k) svarer true",
   "lines": [
    [1, "parents ← Prim(G)  // input: sammenhengende, vektet, urettet graf G; output: parents[v] = forelderen til v i et minimalt spenntre (null for roten)"],
    [1, "k ← 0"],
    [1, "for v ∈ V do"],
    [2, "if parents[v] ≠ null then"],
    [3, "k ← Max(k, w(parents[v], v))"],
    [1, "return k"]
   ]
  }
 },
 {
  "kort": "H2025-7",
  "navn": "SeparationVertices",
  "har": "Visit(G, r)",
  "kilde": "H2025-7",
  "algo": {
   "name": "IsBiconnected",
   "params": "G",
   "input": "En sammenhengende, urettet graf G = (V, E)",
   "output": "true hvis grafen fortsatt henger sammen når én vilkårlig node fjernes",
   "lines": [
    [1, "seps ← SeparationVertices(G)  // input: sammenhengende, urettet graf G; output: mengden av alle separasjonsnodene i G"],
    [1, "return |seps| = 0"]
   ]
  }
 },
 {
  "kort": "H2025-7",
  "navn": "BellmanFord",
  "har": "negativ sykel",
  "kilde": "H2025-7",
  "algo": {
   "name": "HasNegativeCycle",
   "params": "G, c",
   "input": "En sammenhengende, urettet graf G = (V, E) med billettpriser c(u, v) for hver retning",
   "output": "true hvis det går an å tjene vilkårlig mye ved å reise rundt og rundt",
   "lines": [
    [1, "Gd ← G with each {u, v} ∈ E as the two edges (u, v) and (v, u), with w(u, v) = c(u, v)"],
    [1, "s ← an arbitrary node in V"],
    [1, "dist ← BellmanFord(Gd, s)  // input: rettet graf Gd med vekter w, startnode s; output: korteste avstand fra s til hver node, eller feilen «negativ sykel»"],
    [1, "if BellmanFord gave the error \"negativ sykel\" then return true"],
    [1, "return false"]
   ]
  }
 },
 {
  "kort": "MOCK2026-",
  "navn": "Plan",
  "har": "inDeg[v] ← indegree(v)",
  "kilde": "MOCK2026-3-a",
  "algo": {
   "name": "Plan",
   "params": "G",
   "lines": [
    [1, "order ← TopSort(G)  // input: rettet graf G; output: alle nodene i topologisk rekkefølge, eller feilen «G har en sykel»"],
    [1, "if TopSort gave the error \"G har en sykel\" then return impossible"],
    [1, "return order"]
   ]
  }
 },
 {
  "kort": "MOCK2026-",
  "navn": "FindRepeated",
  "har": "MergeSort(copy(A))",
  "kilde": "MOCK2026-6-b",
  "algo": {
   "name": "FindRepeated",
   "params": "A",
   "lines": [
    [1, "B ← MergeSort(copy(A))  // input: en kopi av A med n elementer; output: et sortert array med de samme n elementene"],
    [1, "for i ← 1 to n − 1 do"],
    [2, "if B[i − 1] = B[i] then return B[i]"],
    [1, "return null"]
   ]
  }
 },
 {
  "kort": "MOCK2026-",
  "navn": "AllReachable",
  "har": "DFS(",
  "kilde": "MOCK2026-7-a",
  "algo": {
   "name": "AllReachable",
   "params": "G, k",
   "lines": [
    [1, "Gk ← G with only the edges where w(u, v) ≤ k"],
    [1, "start ← an arbitrary node in V"],
    [1, "Reached ← empty set"],
    [1, "DFSVisit(Gk, start, Reached)  // input: graf Gk, startnode start, tom mengde Reached; output: Reached inneholder alle noder som kan nås fra start"],
    [1, "return |Reached| = |V|"]
   ]
  }
 },
 {
  "kort": "MOCK2026-",
  "navn": "RoundTripCosts",
  "har": "Dijkstra(G, s)",
  "kilde": "MOCK2026-7-turretur-v2-b",
  "algo": {
   "name": "RoundTripCosts",
   "params": "G, s",
   "lines": [
    [1, "d ← Dijkstra(G, s)  // input: vektet graf G uten negative vekter, startnode s; output: d[v] = korteste avstand fra s til v"],
    [1, "r ← Dijkstra(ReverseGraph(G), s)  // input: den omvendte grafen, startnode s; output: r[v] = korteste avstand fra v til s i G"],
    [1, "for v ∈ V do"],
    [2, "if d[v] = ∞ or r[v] = ∞ then"],
    [3, "C[v] ← ∞"],
    [2, "else"],
    [3, "C[v] ← d[v] + r[v]"],
    [1, "return C"]
   ]
  }
 },
 {
  "kort": "MOCK2026-",
  "navn": "Starts",
  "har": "Kosaraju(G)",
  "kilde": "MOCK2026-7-startsteder-v2-b",
  "algo": {
   "name": "Starts",
   "params": "G",
   "lines": [
    [1, "comp ← Kosaraju(G)  // input: rettet graf G; output: comp[v] = nummeret på den sterkt sammenhengende komponenten til v"],
    [1, "for each component c do"],
    [2, "hasIncoming[c] ← false"],
    [1, "for (u, v) ∈ E do"],
    [2, "if comp[u] ≠ comp[v] then hasIncoming[comp[v]] ← true"],
    [1, "return one representative of each c with not hasIncoming[c]"]
   ]
  }
 }
];
})();
