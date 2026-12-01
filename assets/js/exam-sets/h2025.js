(function () {
  var IN = window.IN; IN.EXAM_SETS = IN.EXAM_SETS || {};
  IN.EXAM_SETS.H2025 = {
    href: "eksamen-2025.html", title: "Eksamen H2025", date: "5. desember 2025", minutes: 240,
    missing: "Del 1 består av 26 sant/usant-påstander i Inspera. Påstandene og fasiten følger ikke de publiserte PDF-ene. Her kan du løse oppvarmingen og hele del 2, til sammen 74 av 100 poeng.",
    groups: [{ key: "H2025-1", title: "Oppvarming · 2 poeng" }, { key: "H2025-2", title: "Separate chaining · 10 poeng" },
      { key: "H2025-3", title: "Sykler i grafer · 11 poeng" }, { key: "H2025-4", title: "Anti-AVL · 12 poeng" },
      { key: "H2025-5", title: "Level-order · 12 poeng" }, { key: "H2025-6", title: "Finn k minste · 12 poeng" },
      { key: "H2025-7", title: "Kollektivtilbudet i Oslo · 15 poeng" }],
    subtitles: {
      "H2025-2": ["Sett inn nøkkel/verdi-parene", "Forklar og skriv innsettingsalgoritmen", "Analyser kjøretiden"],
      "H2025-3": ["Sykler i en urettet graf", "Sykler i en rettet graf"],
      "H2025-4": ["Sett inn tallene og tell rotasjonene", "Beskriv formen på Anti-AVL-trær", "Er søketreegenskapen bevart?", "Kjøretid for oppslag", "Sammenlign innsetting med vanlig AVL"],
      "H2025-5": ["Level-order fra et heap-array", "Level-order i et binært søketre", "Kjøretid for begge traverseringene", "Sammenlign input-treet og output-treet"],
      "H2025-6": ["Finn k minste i O(k · n)", "Finn k minste i O(n log n)", "Heapløsning for k minste"],
      "H2025-7": ["Forklar sammenhengende og urettet", "Nåbarhet når lange strekninger stenges", "Finn minste terskelverdi k", "Tål bortfall av én holdeplass", "Oppdag negative sykler"]
    },
    keywords: {
      "SET-H2025-1": [[["presis", "entydig", "oppskrift"]], [["steg", "endelig", "terminer"]], [["problem", "input", "output"]], [["organiser", "lagre", "struktur"]], [["operasjon", "effektiv", "oppslag", "tilgang"]]],
      "SET-H2025-2-c": [[["o n", "lineaer", "verste"]], [["o 1", "konstant", "forventet"]]],
      "SET-H2025-3-a": [[["dfs", "dybde", "besokt"]], [["forelder", "parent"]], [["o v e", "lineaer", "noder", "kanter"]]],
      "SET-H2025-3-b": [[["topologisk", "inngrad", "kahn", "graa", "rekursjonsstakk", "tre tilstander"]], [["o v e", "lineaer", "kanter"]]],
      "SET-H2025-7-c": [[["spenntre", "mst", "prim", "kruskal"]], [["storste", "tyngste", "maks", "max"]], [["log", "o e log v"]]],
      "SET-H2025-7-e": [[["negativ", "bellman"]], [["start", "vilkarlig", "superkilde"]]]
    }
  };
})();
