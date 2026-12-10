/* ============================================================
   IN2010 guide · perfekt/traer.js
   «Perfekt svar» for eksamensoppgavene om trær (lastes på 04-traer.html,
   etter data-traer.js). Format: plan/gjennomgang/wp0-format.md.
   - svar: vårt eget fullpoengssvar på kursnivå (samme på alle nivåer).
   - sensor: sensorveiledningen ORDRETT, med kildelinje. Ingen andre ordrette
     kilder (forelesning, ukesoppgaver, lærebok) hører hjemme her.
   ============================================================ */
(function () {
  "use strict";
  var IN = (window.IN = window.IN || {});
  IN.PERFEKT = IN.PERFEKT || {};
  /* Oppgavetips («Fra oppgaven») på løsningsfigurene: ordrett sitat fra oppgaveteksten på et element som
     kommer rett fra teksten. Vises av assets/js/figtips.js, sitatene sjekkes av tools/sjekk-figtips.js.
     Samme hjelper står i figtips.js og de andre perfekt-filene; den som lastes først, definerer. */
  var FT = IN.figTipsSpes = IN.figTipsSpes || function (fig, fra, tips, ctx) {
    var d = fig.draw;
    fig.tipsFra = fra; fig.tips = tips;
    fig.draw = function (h) {
      h.setAttribute("data-ft-fra", fra); h.__ftTips = tips;
      if (ctx) h.setAttribute("data-ft-ctx", ctx);
      return d.apply(this, arguments);
    };
    return fig;
  };
  var TR = IN.traer || {};

  function L(code, indent) { return { code: code, indent: indent }; }
  // Binærtre fra nøstet [k, venstre, høyre] med unike id-er (pre + k), så flere trær kan stå i samme skog
  function nest(s, pre) {
    if (!s) return null;
    return { id: pre + s[0], k: s[0], l: nest(s[1], pre), r: nest(s[2], pre), h: 0 };
  }
  function gen(s, pre) {
    var v = { id: pre + s[0], k: s[0], ch: [] };
    for (var i = 1; i < s.length; i++) v.ch.push(gen(s[i], pre));
    return v;
  }
  function scale(h, f) {
    var svg = h.querySelector("svg"), vb = svg && svg.getAttribute("viewBox");
    if (vb) { svg.style.width = Math.round(+vb.split(" ")[2] * f) + "px"; svg.style.maxWidth = "100%"; }
  }
  function tree(h, step, aria, f) {
    if (!IN.vizTree) return;
    IN.vizTree(h, step, { ariaLabel: aria });
    scale(h, f || 0.9);
  }
  // En rekke små trær med en tekst over hvert (f.eks. rotasjonssekvenser).
  // it: { lbl, t, aria, marks?, lab?/sup? ({ k: tekst } under / ved noden), gen? (generelt tre [k, barn …]), scale? }
  function rekke(h, items, aria) {
    var row = document.createElement("div");
    row.className = "tr-rekke";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", aria);
    items.forEach(function (it, i) {
      var cell = document.createElement("div");
      cell.className = "tr-rekke-celle";
      var lbl = document.createElement("div");
      lbl.className = "tr-rekke-lbl small";
      lbl.textContent = it.lbl;
      var th = document.createElement("div");
      cell.appendChild(lbl); cell.appendChild(th);
      row.appendChild(cell);
      if (IN.vizTree) {
        var pre = "s" + i + "-";
        var pf = function (o) { if (!o) return null; var r = {}; for (var k in o) r[pre + k] = o[k]; return r; };
        IN.vizTree(th, { tree: it.gen ? gen(it.t, pre) : nest(it.t, pre), marks: it.marks || {}, lab: pf(it.lab), sup: pf(it.sup) }, { ariaLabel: it.lbl + ": " + it.aria });
        scale(th, it.scale || 0.7);
      }
    });
    h.appendChild(row);
  }
  function seq(lines) { return '<div class="et-sv-seq">' + lines.join("\n") + "</div>"; }

  /* ---------- H2020 2 · Binære søketrær (4 poeng) ---------- */
  IN.PERFEKT["H2020-2"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p><b>C.</b> Roten A har tre barn (B, C og D), men i et binærtre har hver node høyst to barn. C er en løvnode, så vi kan fjerne den uten å miste andre noder. (Å fjerne B eller D ville også gitt et binærtre, men da forsvinner barna deres også. Sensors svar er C.)</p>",
        poeng: ["noden C (1p)"] },
      { del: "(b)", tekst: "<p><b>5.</b> 5 står i venstre subtre til 4, men 5 &gt; 4. Fjerner vi 5, er resten et binært søketre: 2 &lt; 3 &lt; 4 &lt; 6 &lt; 8, og inorder blir 2, 3, 4, 6, 8.</p>",
        poeng: ["noden 5 (1p)"] },
      { del: "(c)", tekst: "<p><b>Nei.</b> Setter vi inn 1, 2, 3 i et vanlig binært søketre, får vi en kjede. Roten har da balansefaktor −2, så det er ikke et AVL-tre.</p>",
        poeng: ["nei (1p)"] },
      { del: "(d)", tekst: "<p><b>Ja.</b> Et AVL-tre er et binært søketre med et ekstra krav om balanse.</p>",
        poeng: ["ja (1p)"] }
    ],
    hvorfor: {
      eli5: "<p>Hver deloppgave har ett riktig svar. En kort begrunnelse viser at du ikke har gjettet.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. Begrunnelsene er med for å vise forståelse, men det er svaret som gir poenget.</p>",
      teknisk: "<p>(a) og (b) tester definisjonene: høyst to barn, og søketre-egenskapen for hele subtrær. (c) og (d) tester at AVL er et strengere krav enn BST: hvert AVL-tre er et BST, men ikke omvendt.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2020 2",
      deler: [
        { del: "(a)", fasit: "<p>Noden som inneholder C.</p>" },
        { del: "(b)", fasit: "<p>Noden som inneholder 5.</p>" },
        { del: "(c)", fasit: "<p>Nei.</p>" },
        { del: "(d)", fasit: "<p>Ja.</p>" }
      ],
      merknad: "Poengene (1 per deloppgave) står på eksamensarket."
    }
  };

  /* ---------- H2021 8 · Intervall i et binært søketre (10 poeng) ---------- */
  IN.PERFEKT["H2021-8"] = {
    type: "eksamen",
    intro: "<p>Vi antar at B er gitt ved rotnoden, at hver node har feltene <span class=\"mono\">v.element</span>, <span class=\"mono\">v.left</span> og <span class=\"mono\">v.right</span>, og at det tomme treet er <span class=\"mono\">null</span>. Kallet blir <span class=\"mono\">InRange(rot, a, b)</span>.</p>",
    svar: [
      { del: "(a)",
        tekst: "<p>En inorder-traversering gir verdiene i stigende rekkefølge. Vi skriver ut bare de som ligger i [a, b], og vi <b>hopper over</b> subtrær som ikke kan ha treff:</p>" +
          "<ul><li>Venstre subtre har bare verdier mindre enn v.element. Vi går dit bare hvis a &lt; v.element.</li>" +
          "<li>Høyre subtre har bare verdier større enn v.element. Vi går dit bare hvis v.element &lt; b.</li></ul>",
        kode: "inRange",
        etter: "<p>For B₁ gir InRange(B₁, 2, 7) utskriften 2, 5, 7. Hele høyre subtre til 10 hoppes over, fordi 10 &lt; 7 er usant. Se steg-demoen i dette kortet.</p>",
        kjoretid: "O(h + k), der h er høyden og k er antall verdier som skrives ut. I et balansert tre er det O(log n + k)",
        poeng: ["en riktig algoritme med god fremstilling", "at den er O(log n) når a = b. Det er det som gir full uttelling"] },
      { del: "(b)", tekst: "<p><b>O(n).</b> Alle n verdier ligger i intervallet og skal skrives ut, så hver node besøkes.</p>", poeng: ["riktig kjøretid"] },
      { del: "(c)", tekst: "<p><b>O(log n).</b> Med a = b går vi i hver node til høyst én side (eller ingen), så vi følger én sti fra roten. Treet er balansert, så stien har lengde O(log n).</p>", poeng: ["riktig kjøretid"] }
    ],
    hvorfor: {
      eli5: "<p>Vi går bare dit tallene kan være. Da slipper vi å se på hele treet når intervallet er lite.</p>",
      normal: "<p>Sensor gir poeng etter kjøretiden: en løsning som er O(log n) når a = b, gir full uttelling. Beskjæringen er det som gir det. En vanlig inorder uten beskjæring er O(n) og gir høyst 8 poeng.</p>",
      teknisk: "<p>Hver node vi besøker, ligger enten på en av de to stiene mot a og b (O(h)), eller er et treff (k stykker). Det gir O(h + k). Med a = b er k ≤ 1, så O(log n) i et balansert tre.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 8",
      deler: [
        { fasit: "<p>Vi gir ingen føringer på hvordan det binære treet skal være implementert. Studenten må selv gjøre rimelige antagelser her (som at det en node har et element x en venstre- og en høyrepeker). Her antar vi at B er representert ved rotnoden, og tar denne noden som input. Hver node har en venstre, høyre og en x. Vi representerer det tomme treet ved null.</p>" },
        { del: "(a)",
          kode: { name: "InRange", params: "v, a, b",
            input: "Et balansert binært søketre B og to heltall a og b der a ≤ b",
            output: "Skriver ut verdiene innenfor intervallet [a, b] i sortert rekkefølge",
            vardoc: {
              v: "noden vi står på (v.x er verdien, v.left og v.right barna)",
              a: "nedre grense i intervallet",
              b: "øvre grense i intervallet"
            },
            lines: [L("if v = null then", 1), L("return null", 2), L("if a < v.x then", 1), L("InRange(v.left, a, b)", 2),
              L("if a ≤ v.x ≤ b then", 1), L("print(v.x)", 2), L("if v.x < b then", 1), L("InRange(v.right, a, b)", 2)] },
          etter: "<p>Denne algoritmen har kjøretidskompleksitet O(log n+min(n, (b−a))), men dette trenger ikke studenten å oppgi.</p>" },
        { del: "(b)", fasit: "<p>Algoritmen kjører i O(n) dersom a og b er henholdsvis det største og minste tallet i B.</p>" },
        { del: "(c)", fasit: "<p>Dersom a = b er kjøretidskompleksiteten O(log n).</p>" },
        { kriterier: "<p>For full uttelling må studenten ha en god fremstilling av en algoritme som har O(log n) når a = b, og oppgi riktig kjøretidskompleksitet. En O(n) algoritme kan få opp til 8 poeng. En O(n · log n) algoritme kan få opp til 5 poeng. En O(n<sup>2</sup>) algoritme kan få opp til 2 poeng.</p>" }
      ],
      merknad: "Sensor skriver <span class=\"mono\">v.x</span> der vi skriver <span class=\"mono\">v.element</span>. I (b) har sensor byttet om «største» og «minste» i forhold til oppgaveteksten. Meningen er den samme: hele treet ligger i intervallet."
    }
  };

  /* ---------- H2022 11 · Er binærtreet et søketre? (10 poeng) ---------- */
  IN.PERFEKT["H2022-11"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p>For hver node v gjelder: alle verdier i venstre subtre til v er mindre enn v.element, og alle verdier i høyre subtre er større enn v.element.</p><p class=\"small muted\">Det holder ikke at hvert barn står riktig i forhold til forelderen sin. Kravet gjelder hele subtrær.</p>",
        poeng: ["riktig egenskap, for hele subtrær (2p)"] },
      { del: "(b)",
        tekst: "<p>Vi sender med et intervall (low, high) som alle nodene i subtreet må ligge strengt innenfor. Roten får (−∞, ∞). Går vi til venstre, blir v.element ny øvre grense. Går vi til høyre, blir v.element ny nedre grense. Da sjekkes hver node bare én gang.</p><p class=\"small muted\">Et like godt alternativ, også O(n): gjør en inorder-traversering og sjekk at lista er strengt stigende. Å sammenligne v.element med FindMax(v.left) og FindMin(v.right) i hver node er også riktig, men O(n<sup>2</sup>).</p>",
        kode: "checkBSTArk",
        etter: "<p>For false-treet stopper algoritmen i 9: den ligger i venstre subtre til 5 og høyre subtre til 2, så intervallet er (2, 5), og 9 er ikke innenfor. Se steg-demoen i dette kortet.</p>",
        kjoretid: "O(n)",
        poeng: ["en lineær løsning (opptil 6p). En kvadratisk løsning med FindMin/FindMax i hver node gir opptil 4p"] },
      { del: "(c)", tekst: "<p><b>O(n)</b>, der n er antall noder. Hver node får ett kall med et fast antall sammenligninger, og i tillegg kommer høyst n + 1 kall på null.</p>",
        poeng: ["riktig kjøretid for løsningen din (2p)"] }
    ],
    hvorfor: {
      eli5: "<p>Hvert tall får vite hvilke tall som er lov for det, ut fra alle tallene over seg. Da trenger vi bare å se på hvert tall én gang.</p>",
      normal: "<p>Sensor gir opptil 6 poeng i (b) for en lineær løsning og opptil 4 for en kvadratisk. Grensemetoden er lineær. Inorder-metoden (sjekk at inorder-lista er sortert) er like god.</p>",
      teknisk: "<p>Invariant: CheckBSTHelper(v, low, high) er true hvis og bare hvis subtreet til v er et søketre med alle verdier i (low, high). Hver node gir O(1) arbeid, så O(n). Sensor starter med FindMin(v) og FindMax(v) og lukkede grenser, vi starter med −∞ og ∞ og åpne grenser. Med unike tall er det samme svar.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 11",
      deler: [
        { del: "(a)", fasit: "<p>Verdien i hver node må være større enn alle verdier i venstre subtre og mindre enn alle verdier i høyre subtre.</p>",
          kriterier: "<p>Det gis 2 poeng for å oppgi riktig egenskap. Spørsmålet er gitt mest for å sørge for at studenten har dette klart for seg før neste deloppgave.</p>" },
        { del: "(b)", fasit: "<p>Her er tre «naturlige» løsninger på problemet.</p><p>En O(n<sup>2</sup>) løsning som følger definisjonen av binære søketre godt kan se slik ut:</p>",
          kode: { name: "CheckBST", params: "v",
            vardoc: {
              v: "roten i subtreet vi sjekker (null hvis det er tomt)",
              "v.element": "verdien i noden v",
              "v.left": "venstre barn av v, roten i venstre subtre",
              "v.right": "høyre barn av v, roten i høyre subtre"
            },
            lines: [L("if v = null then", 1), L("return true", 2), L("if v.element < FindMax(v.left) then", 1), L("return false", 2),
            L("if v.element > FindMin(v.right) then", 1), L("return false", 2), L("return CheckBST(v.left) and CheckBST(v.right)", 1)] } },
        { fasit: "<p>Ved å regne ut minste og største noder i treet først får vi en fin O(n) løsning:</p>",
          kode: { name: "CheckBST", params: "v",
            vardoc: {
              v: "roten i subtreet vi sjekker (null hvis det er tomt)",
              low: "minste verdi som er lov i dette subtreet",
              high: "største verdi som er lov i dette subtreet",
              "v.element": "verdien i noden v",
              "v.left": "venstre barn av v",
              "v.right": "høyre barn av v",
              checkLeft: "true hvis venstre subtre er et søketre innenfor grensene",
              checkRight: "true hvis høyre subtre er et søketre innenfor grensene"
            },
            lines: [L("return CheckBSTHelper(v, FindMin(v), FindMax(v))", 1), L("", 0),
            L("Procedure CheckBSTHelper(v, low, high)", 0), L("if v = null then", 1), L("return true", 2), L("", 1),
            L("if v.element < low or v.element > high then", 1), L("return false", 2), L("", 1),
            L("checkLeft ← CheckBSTHelper(v.left, low, v.element)", 1), L("checkRight ← CheckBSTHelper(v.right, v.element, high)", 1), L("", 1),
            L("return checkLeft and checkRight", 1)] } },
        { fasit: "<p>En annen O(n) løsning er å gjøre en in-order traversering av det binære treet, og legge nodene i en liste. Dersom den resulterende listen er sortert, så er treet også et binært søketre.</p>",
          kode: { name: "CheckBST", params: "v",
            vardoc: {
              v: "roten i treet, og i InOrder noden vi står på",
              inorder_list: "verdiene i treet i inorder-rekkefølge",
              x: "den første verdien i et par som står etter hverandre",
              y: "verdien rett etter x i lista",
              list: "lista InOrder fyller med verdiene",
              "v.element": "verdien i noden v",
              "v.left": "venstre barn av v",
              "v.right": "høyre barn av v"
            },
            lines: [L("inorder_list ← InOrder(v, empty list)", 1), L("for consecutive pairs (x, y) in inorder_list do", 1),
            L("if x > y then", 2), L("return false", 3), L("return true", 1), L("", 0), L("Procedure InOrder(v, list)", 0), L("if v = null then", 1), L("return list", 2), L("", 1),
            L("InOrder(v.left, list)", 1), L("append v.element to list", 1), L("InOrder(v.right, list)", 1), L("", 1), L("return list", 1)] },
          kriterier: "<p>Det gis opp til 4 poeng for en kvadratisk løsning, og opp til 6 poeng for en lineær løsning.</p>" },
        { del: "(c)", kriterier: "<p>Det gis 2 poeng for riktig kjøretidskompleksitet.</p>" }
      ],
      merknad: "Linjene 3, 7, 10 og 13 i sensorens andre løsning og linjene 7, 11 og 15 i den tredje er tomme i sensorveiledningen. I den tredje løsningen står <span class=\"mono\">return false</span> rykket inn under <span class=\"mono\">if x &gt; y then</span>, slik som på arket."
    }
  };

  /* ---------- H2023 5 · Diameteren til et tre (12 poeng) ---------- */
  IN.PERFEKT["H2023-5"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p><b>5.</b> Den lengste stien går fra løvnoden under det første barnet, opp til roten, og ned til den dypeste løvnoden under det fjerde barnet: f – b – a – e – h – i, som har 5 kanter.</p>",
        fig: FT({ cap: "T₄ med den lengste stien markert (bokstavene er våre navn på nodene)", draw: function (h) {
          var t = gen(["a", ["b", ["f"]], ["c"], ["d"], ["e", ["g"], ["h", ["i"]]]], "d4-");
          tree(h, { tree: t, edges: [["d4-f", "d4-b"], ["d4-b", "d4-a"], ["d4-a", "d4-e"], ["d4-e", "d4-h"], ["d4-h", "d4-i"]] }, "T4 med lengste sti f, b, a, e, h, i", 0.85);
        } }, "H2023-5", {
          "a": { fra: "Vi definerer diameteren til et tre som lengden til den lengste stien mellom to noder.", grunn: "Den markerte stien f, b, a, e, h, i har 5 kanter, og ingen sti i T₄ er lengre." },
          "f": { fra: "Hva er diameteren til T₄?", grunn: "f er den ene enden av den lengste stien." },
          "i": { fra: "Hva er diameteren til T₄?", grunn: "i er den andre enden av den lengste stien. Den er den dypeste løvnoden i T₄." }
        }),
        fasitVerdi: "5", poeng: ["riktig svar (1p)"] },
      { del: "(b)", tekst: "<p><b>Nei.</b> Ta et binærtre der den lengste stien går gjennom roten, og lag en ny rot som har hele treet som venstre subtre. Den lengste stien er fortsatt den samme, og den går ikke gjennom den nye roten. Den nye roten har jo bare ett barn, så en sti gjennom den kan bare gå ned på én side.</p>",
        poeng: ["riktig svar (1p)", "en god begrunnelse, for eksempel et moteksempel (1p)"] },
      { del: "(c)",
        tekst: "<p>Den lengste stien som går gjennom en node v, går fra den dypeste noden i venstre subtre, via v, til den dypeste noden i høyre subtre. Lengden er hL + hR + 2, der hL og hR er høydene til subtrærne (høyden til et tomt tre er −1). Diameteren er den største slike verdien over alle noder.</p>" +
          "<p>For å få lineær tid regner vi ut høyden og diameteren i <b>samme</b> rekursjon. Hjelpeprosedyren returnerer paret (h, d) for subtreet. Det er en postorder: barna regnes ut før noden selv.</p>",
        kode: "diameterArk",
        etter: "<p>For T₂ fra oppgaveteksten gir dette 4, som oppgaven sier. Se steg-demoen i dette kortet.</p>",
        poeng: ["en løsning i lineær tid (opptil 8p). Kvadratisk tid gir opptil 5p"] },
      { del: "(d)", tekst: "<p><b>O(n).</b> DiameterPair kalles én gang for hver node og én gang for hvert tomt barn (høyst n + 1), og hvert kall gjør et fast antall operasjoner.</p>",
        kjoretid: "O(n)", poeng: ["riktig kjøretid for løsningen din (1p)"] }
    ],
    hvorfor: {
      eli5: "<p>Hver node spør barna sine to ting: «Hvor høye er dere, og hvor lang er den lengste stien hos dere?» Da trenger vi bare å gå gjennom treet én gang.</p>",
      normal: "<p>(c) gir 8 poeng bare for en lineær løsning. Det vanlige fallet er å kalle Height på nytt i hver node, som gir O(n<sup>2</sup>) for en kjede. Ved å returnere høyden sammen med diameteren unngår vi det.</p>",
      teknisk: "<p>Alle stier i subtreet til v går enten gjennom v, eller ligger helt i v.left eller v.right. Derfor er d(v) = Max(hL + hR + 2, dL, dR). Sensorløsningen holder i stedet en største d utenfor rekursjonen. Begge er O(n) og gir full uttelling.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2023 5",
      deler: [
        { del: "(a)", fasit: "<p>Svaret er 5. Det gis 1 poeng for riktig svar.</p>" },
        { del: "(b)", fasit: "<p>Nei. Se for deg et komplett binærtre med mange noder; der vil den lengste stien gå gjennom rotnoden. Hvis du lager en ny rotnode som har det komplette binærtreet som sitt venstre subtre, så vil den lengste stien gå gjennom de samme nodene, og ikke gjennom den nye rotnoden.</p>",
          kriterier: ["Opptil 2 poeng for hele deloppgaven.", "Det gis 1 poeng for riktig svar.", "Det gis 1 poeng for en god begrunnelse."] },
        { del: "(c)",
          fasit: "<p>Hvis vi først antar at rotnoden er med i den lengste stien, så vil den lengste stien gå fra den dypeste noden i det venstre subtreet, via rotnoden, og ned til den dypeste noden i det høyre subtreet. Høyden av et subtre angir antall kanter til den dypeste noden i treet.</p>" +
            "<p>Hvis vi antar at hL og hR er høydene til venstre og høyre subtre av rotnoden, så vil diameteren være gitt av hL + hR + 2.</p>" +
            "<p>Mer generelt vil den lengste stien som går gjennom en node være gitt av hL + hR + 2 gi (der vi antar at hL og hR er høydene av den aktuelle noden).</p>" +
            "<p>Altså kan problemet løses ved å for hver node beregne lengden på den lengste stien den inngår i, og til slutt returnere den lengste av disse lengdene. Dette kan gjøres i lineær tid.</p>",
          kode: { name: "Diameter", params: "v",
            vardoc: {
              d: "den lengste stien vi har funnet så langt, målt i kanter",
              v: "roten i treet, og i DiameterRec noden vi står på",
              hL: "høyden til venstre subtre av v (−1 hvis det er tomt)",
              hR: "høyden til høyre subtre av v (−1 hvis det er tomt)",
              "v.left": "venstre barn av v",
              "v.right": "høyre barn av v"
            },
            lines: [L("d←0", 1), L("", 1), L("Procedure DiameterRec(v)", 1), L("if v = null then", 2), L("return −1", 3),
            L("hL ← DiameterRec(v.left)", 2), L("hR ← DiameterRec(v.right)", 2), L("d ← max(d, hL + hR + 2)", 2), L("return 1 + max(hL, hR)", 2), L("", 1),
            L("DiameterRec(v)", 1), L("return d", 1)] },
          etter: "<p>Her er problemet løst ved å gå gjennom treet én gang. Den definerer en indre prosedyre for å unngå å bruke en global variabel, men dette er helt uvesentlig med tanke på vurdering av oppgaven.</p>" +
            "<p>Det er muligens enklere å løse dette ved å dele opp problemet i flere steg. For eksempel kan høyden i hver node beregnes først, deretter en lokal diameter for hver node, og til slutt løpe over alle nodene og finne den største diameteren. Ingen slike avveininger har noen påvirkning på poenggivningen.</p>" +
            "<p>Det kan være fort gjort å ende opp med en kvadratisk løsning.</p>",
          kriterier: ["Opptil 8 poeng for en løsning i lineær tid.", "Opptil 5 poeng for en løsning i kvadratisk tid.", "Opptil 3 poeng for gode forsøk, men som ikke vil fungere."] },
        { del: "(d)", kriterier: "<p>1 poeng for riktig kjøretidskompleksitet avhengig av svaret som ble gitt i forrige deloppgave. Det kan gis poeng selv hvis det er store mangler i forrige deloppgave.</p>" }
      ]
    }
  };

  // Byggeklosser for H2024- og H2025-forklaringene: hovedidé først, så steg, så kjøretid og feller
  function hoved(t) { return '<div class="callout"><span class="lbl">Hovedidé</span> ' + t + "</div>"; }
  function kt(t) { return '<p class="et-pf-kt"><b>Kjøretid:</b> ' + t + "</p>"; }
  function felle(items) { return '<div class="callout felle"><span class="lbl">Typiske feller</span><ul>' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"; }
  function steg(items) { return "<ol>" + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>"; }
  // Figur med en rekke små trær. Uten viz-tree.js skjules figuren.
  function rekkeFig(cap, aria, items) {
    return { cap: cap, draw: function (h) {
      if (!IN.vizTree) { if (h.parentNode) h.parentNode.hidden = true; return; }
      rekke(h, items, aria);
    } };
  }
  /* ---------- H2024 6 · Laveste felles forfeder (12 poeng) ---------- */
  // Treet fra eksamensarket (som TR.LCATRE i data-traer.js) og dybdene til nodene
  var LCA_TRE = ["a", ["b", ["f"]], ["c"], ["d"], ["e", ["g"], ["h", ["j"]]]];
  var LCA_DYBDE = { a: "0", b: "1", c: "1", d: "1", e: "1", f: "2", g: "2", h: "2", j: "3" };
  // Eget søketre til (c) og (d), det samme som steg-demoen bruker
  var LCA_BST = [50, [30, [20], [40]], [70, [60], [80]]];
  var LCA_KJEDE = [10, null, [20, null, [30, null, [40, null, [50]]]]];
  IN.PERFEKT["H2024-6"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Roten er en forfeder av alle nodene i treet.") +
          "<p>Fra hver node kan vi følge foreldrene oppover til vi kommer til roten. Derfor er roten en forfeder av alle nodene, og hvert par av noder har minst én felles forfeder, nemlig roten.</p>",
        etter: felle(["Å bare vise et eksempel fra treet på arket. Spørsmålet gjelder hvert par av noder i alle trær, så svaret må bruke noe som alltid holder: alle noder har roten over seg."]),
        poeng: ["at roten er forfeder av alle noder (1p)"],
        hvorfor: {
          eli5: "<p>Alle i treet har roten som tipp-tipp-oldeforelder. Da har to vilkårlige noder alltid i hvert fall roten felles.</p>",
          normal: "<p>Sensor gir inntil 1 poeng for at rotnoden er en forfeder av alle noder i treet. Det er hele svaret.</p>",
          teknisk: "<p>Et tre er sammenhengende og har én rot, så stien fra en node opp via foreldrene ender alltid i roten. Arket regner også en node som etterkommer av seg selv (a og a gir a), så roten er felles forfeder selv når en av nodene er roten.</p>"
        } },
      { del: "(b)",
        tekst: hoved("La de to nodene klatre oppover mot roten. Den dypeste av dem kan ikke være svaret, så den klatrer ett nivå om gangen. Der de møtes, er den laveste felles forfederen.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Er u = v, har de møttes, og svaret er u. En node regnes som etterkommer av seg selv, så dette dekker også at den ene noden er forfederen til den andre.",
            "Er u.depth &lt; v.depth, er v dypest. v kan ikke være forfederen til u, så vi går videre med v.parent i stedet for v.",
            "Ellers går vi videre med u.parent i stedet for u. Er dybdene like og u ≠ v, kan ingen av dem være svaret, og det holder å flytte den ene."
          ]) +
          "<p><b>Eksempel</b> (figuren under koden): u = g og v = j. j har dybde 3 og g dybde 2, så j klatrer til h. Nå har g og h begge dybde 2, så u klatrer fra g til e. Da er h dypest og klatrer til e. Nå er u = v = e, og svaret er e. Se også steg-demoen i dette kortet.</p>",
        kode: "lowestCommonAncestor",
        fig: rekkeFig("Treet fra arket. Det lille tallet ved hver node er dybden. j, h og g er nodene som klatrer opp, og de møtes i den fylte noden e", "Laveste felles forfeder av g og j", [
          { lbl: "LCA(g, j) = e", t: LCA_TRE, gen: true, sup: LCA_DYBDE, scale: 0.8, aria: "treet med roten a. Stien fra j via h og fra g er markert, og e er funnet", marks: { path: ["s0-j", "s0-h", "s0-g"], found: "s0-e" } }
        ]),
        etter: kt("O(h), der h er høyden til treet. Hvert kall flytter én av nodene ett nivå opp. Det blir høyst dybde(u) + dybde(v) + 1 ≤ 2h + 1 kall") + felle([
            "Å lete gjennom hele treet, for eksempel ved å gå nedover fra roten med children for å finne stiene. Det tar lineær tid, og sensorveiledningen sier: «Maksimalt 3 poeng for løsninger i lineær tid.»",
            "Å flytte begge nodene opp samtidig fra starten. Har de ulik dybde, beholder de den samme forskjellen hele veien og står aldri i samme node. Flytt den dypeste først.",
            "Å glemme tilfellet u = v. Det er det som stopper rekursjonen, og det gir riktig svar når den ene noden er forfederen til den andre, som e og j (svaret er e)."
          ]),
        poeng: ["en løsning i O(h) (opptil 5p). En løsning i lineær tid gir høyst 3p"],
        hvorfor: {
          eli5: "<p>To klatrere står på hver sin grein. Den som står lavest, klatrer opp ett trinn om gangen. Der de møtes, er svaret.</p>",
          normal: "<p>Sensor gir inntil 5 poeng for en god løsning i O(h), og høyst 3 for lineær tid. Svaret bruker bare parent og depth, følger én sti oppover og er O(h).</p>",
          teknisk: "<p>Den laveste felles forfederen w har dybde høyst min(dybde(u), dybde(v)). Er v strengt dypest, er v derfor ikke w, men w er fortsatt en forfeder av v.parent. Å erstatte v med v.parent bevarer altså svaret. Summen av dybdene synker med 1 per kall, så rekursjonen stopper.</p>"
        } },
      { del: "(c)",
        tekst: hoved("Bruk søketreegenskapen og gå nedover fra roten. Ligger begge verdiene på samme side av v, går vi dit. Den første noden der x og y skilles, eller som er en av dem, er svaret.") +
          "<p><b>Steg for steg:</b></p>" + steg([
            "Start i roten v.",
            "Er x ≤ v.element ≤ y, er v svaret. Da ligger x og y på hver sin side av v, eller en av dem er v selv.",
            "Er y &lt; v.element, er også x &lt; v.element, fordi x &lt; y. Begge ligger i venstre subtre, så vi går til v.left.",
            "Ellers er begge større enn v.element, og vi går til v.right."
          ]) +
          "<p><b>Eksempel</b> (arket har ikke noe søketre her, så vi bruker 50, 30, 70, 20, 40, 60, 80 som i steg-demoen): for x = 20 og y = 40 er 40 &lt; 50, så vi går til venstre. I 30 gjelder 20 ≤ 30 ≤ 40, så svaret er 30. For x = 30 og y = 40 er svaret også 30, fordi 30 selv er forfederen til 40.</p>",
        kode: "lowestCommonAncestorBST",
        fig: rekkeFig("Søkestien i tre eksempler. Den fylte noden er den første der x ≤ v.element ≤ y", "Laveste felles forfeder i et binært søketre", [
          { lbl: "x = 20, y = 40: svar 30", t: LCA_BST, aria: "stien 50, 30, og 30 er funnet", marks: { path: ["s0-50", "s0-30"], found: "s0-30" } },
          { lbl: "x = 30, y = 40: svar 30", t: LCA_BST, aria: "stien 50, 30, og 30 er funnet fordi x er lik 30", marks: { path: ["s1-50", "s1-30"], found: "s1-30" } },
          { lbl: "x = 40, y = 60: svar 50", t: LCA_BST, aria: "roten 50 er funnet med en gang", marks: { path: ["s2-50"], found: "s2-50" } }
        ]),
        etter: kt("O(h). Hvert kall går ett nivå ned, så vi følger én sti fra roten") + felle([
            "Å bruke streng ulikhet, x &lt; v.element &lt; y. Da går søket forbi svaret når en av nodene selv er forfederen, som x = 30 og y = 40 i figuren.",
            "Å velge retning ut fra x alene, med «går til venstre hvis x &lt; v.element». Er x &lt; v.element &lt; y, er v svaret, så sjekk mellom-tilfellet først.",
            "Å lete gjennom hele treet. Søketreegenskapen gjør at vi bare trenger én sti, og sensorveiledningen sier: «Maksimalt 3 poeng for løsninger i lineær tid.»"
          ]),
        poeng: ["en løsning i O(h) (opptil 5p). En løsning i lineær tid gir høyst 3p"],
        hvorfor: {
          eli5: "<p>Du går ned fra toppen akkurat som når du leter etter et tall. Så lenge begge tallene ligger samme vei, går du dit. Der veiene deres skilles, stopper du.</p>",
          normal: "<p>Sensor gir inntil 5 poeng for en god løsning i O(h). Svaret bruker søketreegenskapen til å velge én retning i hver node, og tar med endepunktene med ≤, slik sensorveiledningens løsning gjør.</p>",
          teknisk: "<p>Over splittpunktet ligger x og y i samme subtre, så den laveste felles forfederen ligger der også. I den første noden v med x ≤ v.element ≤ y ligger x i venstre subtre eller i v, og y i høyre subtre eller i v. Ingen node under v har begge som etterkommere, så v er svaret.</p>"
        } },
      { del: "(d)",
        tekst: hoved("Algoritmen følger én sti fra roten, så den er O(h). Svaret avhenger av hvor høyt treet kan bli.") +
          "<ul><li><b>Verste tilfelle: O(n).</b> Et binært søketre kan være en kjede, for eksempel når tallene settes inn i sortert rekkefølge. Da er høyden n − 1, og stien kan gå gjennom nesten alle nodene.</li>" +
          "<li><b>Balansert tre: O(log n).</b> Da er høyden O(log n), så stien er kort.</li></ul>" +
          "<p>Løsningen på (b) er også O(h), så den har de samme kjøretidene.</p>",
        fig: rekkeFig("Samme søk i en kjede og i et balansert tre. Kjeden har høyde n − 1, det balanserte treet høyde 2", "Kjede og balansert søketre", [
          { lbl: "Kjede: x = 40, y = 50", t: LCA_KJEDE, aria: "kjeden 10, 20, 30, 40, 50 der stien går ned til 40", marks: { path: ["s0-10", "s0-20", "s0-30", "s0-40"], found: "s0-40" } },
          { lbl: "Balansert: x = 20, y = 40", t: LCA_BST, aria: "det balanserte treet der stien går fra 50 til 30", marks: { path: ["s1-50", "s1-30"], found: "s1-30" } }
        ]),
        etter: kt("O(h): O(n) i verste tilfelle, O(log n) når treet er balansert") + felle([
            "Å bare svare O(h). Spørsmålet er stilt med n, så oversett høyden til n i begge tilfellene.",
            "Å anta at et binært søketre alltid er balansert. Det er det bare hvis vi passer på det, som i et AVL-tre."
          ]),
        poeng: ["riktig kjøretid (1p)"],
        hvorfor: {
          eli5: "<p>Er treet en lang stige, kan du måtte gå hele veien ned. Er det bredt og lavt, er du nede etter noen få steg.</p>",
          normal: "<p>Sensor gir inntil 1 poeng for riktig kjøretidskompleksitet. Svaret gir begge tilfellene, O(n) og O(log n), og sier hvorfor.</p>",
          teknisk: "<p>Algoritmen gjør O(1) arbeid per nivå og går høyst h + 1 nivåer ned. Et binærtre med n noder har høyde mellom omtrent log n og n − 1.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 6",
      deler: [
        { del: "(a)", fasit: "<p>Maksimalt 1 poeng. Hvert par av noder vil ha en felles forfeder, fordi rotnoden er en forfeder av alle noder i treet.</p>" },
        { del: "(b)", fasit: "<p>Maksimalt 5 poeng.</p>",
          kode: { name: "LowestCommonAncestor", params: "u, v", input: "To noder u of v", output: "Returnerer laveste felles forfeder av u og v",
            vardoc: {
              u: "den ene noden",
              v: "den andre noden",
              "u.depth": "dybden til u: antall kanter fra roten ned til u",
              "v.depth": "dybden til v: antall kanter fra roten ned til v",
              "u.parent": "forelderen til u",
              "v.parent": "forelderen til v"
            },
            lines: [L("if u = v then", 1), L("return u", 2), L("if u.depth < v.depth then", 1), L("return LowestCommonAncestor(u, v.parent)", 2), L("return LowestCommonAncestor(u.parent, v)", 1)] },
          etter: "<p>En god løsning vil være i O(h) der h er høyden til treet (slik som den over). Maksimalt 3 poeng for løsninger i lineær tid.</p>" },
        { del: "(c)", fasit: "<p>Maksimalt 5 poeng.</p>",
          kode: { name: "LowestCommonAncestorBST", params: "v, x, y", input: "En node v og to verdier x og y der x < y", output: "Returnerer laveste felles forfeder nodene som har elementene x og y",
            vardoc: {
              v: "noden vi står på, først roten",
              x: "den minste av de to verdiene",
              y: "den største av de to verdiene",
              "v.element": "verdien i noden v",
              "v.left": "venstre barn av v",
              "v.right": "høyre barn av v"
            },
            lines: [L("if x ≤ v.element ≤ y then", 1), L("return v", 2), L("if y < v.element then", 1), L("return LowestCommonAncestorBST(v.left, x, y)", 2), L("return LowestCommonAncestorBST(v.right, x, y)", 1)] },
          etter: "<p>En god løsning vil være i O(h) der h er høyden til treet (slik som den over). Maksimalt 3 poeng for løsninger i lineær tid.</p>" },
        { del: "(d)", kriterier: "<p>Maksimalt 1 poeng for riktig kjøretidskompleksitet.</p>" }
      ],
      merknad: "«u of v» er en skrivefeil for «u og v», både på eksamensarket og i sensorveiledningen."
    }
  };

  /* ---------- H2020 6 · AVL (9 poeng) ---------- */
  var AVLSEQ = [
    { lbl: "Etter innsetting av 5", t: [1, null, [2, null, [3, null, [4, null, [5]]]]], aria: "høyrekjeden 1, 2, 3, 4, 5" },
    { lbl: "L(3)", t: [1, null, [2, null, [4, [3], [5]]]], aria: "1, 2, og 4 med barna 3 og 5" },
    { lbl: "L(2)", t: [1, null, [4, [2, null, [3]], [5]]], aria: "1 med høyre barn 4; 4 har barna 2 og 5; 2 har høyre barn 3" },
    { lbl: "R(4)", t: [1, null, [2, null, [4, [3], [5]]]], aria: "1, 2, og 4 med barna 3 og 5" },
    { lbl: "L(1)", t: [2, [1], [4, [3], [5]]], aria: "2 med barna 1 og 4; 4 har barna 3 og 5" }
  ];
  IN.PERFEKT["H2020-6"] = {
    type: "eksamen",
    intro: "<p>5 settes inn som høyre barn av 4. Så kjører Balance på hver node på veien opp mot roten: 4, 3, 2 og 1.</p>",
    svar: [
      { del: "(a)", tekst: "<p>Den første noden på veien opp med |balansefaktor| &gt; 1 er 3 (b = −2). Høyre barn 4 har b = −1, så det er ingen knekk, og vi gjør en <b>venstrerotasjon på 3</b>. Treet blir 1 → 2 → 4, der 4 har barna 3 og 5.</p>",
        fig: FT({ cap: "Treet etter den første rotasjonen, L(3)", draw: function (h) { tree(h, { tree: nest([1, null, [2, null, [4, [3], [5]]]], "a1-"), marks: { rot: ["a1-3", "a1-4"] } }, "Treet etter første rotasjon: 1, 2, og 4 med barna 3 og 5"); } }, "H2020-6", {
          "5": { fra: "Sett inn 5 i treet ved bruk av AVL-innsetting.", grunn: "5 er tallet som settes inn." }
        }),
        poeng: ["riktig tre (2p)"] },
      { del: "(b)", tekst: "<p><b>4 rotasjoner.</b></p><ol class=\"small\">" +
          "<li>L(3): 3 har b = −2 og høyre barn 4 har b = −1.</li>" +
          "<li>L(2): 2 har b = −2. Høyre barn 4 har b = 0, så det blir en enkel venstrerotasjon.</li>" +
          "<li>R(4) og L(1): 1 har b = −3. Høyre barn 4 har b = +1 (subtreet 2–3 er høyere enn 5). Det er en knekk, så det blir en dobbel rotasjon. Den teller som to.</li></ol>",
        fig: FT({ cap: "Alle rotasjonene, fra venstre mot høyre", draw: function (h) { rekke(h, AVLSEQ, "Rotasjonssekvensen L(3), L(2), R(4), L(1)"); } }, "H2020-6", {
          "5": { fra: "Sett inn 5 i treet ved bruk av AVL-innsetting.", grunn: "5 er tallet som settes inn." }
        }),
        poeng: ["riktig antall, 4 (4p)"] },
      { del: "(c)", tekst: "<p><b>Ja.</b> I sluttreet har alle nodene balansefaktor −1, 0 eller 1: 2 har b = −1, 4 har b = 0, og 1, 3 og 5 er løvnoder.</p>", poeng: ["ja (1p)"] },
      { del: "(d)", tekst: "<p><b>2.</b> Sluttreet har 2 i roten, 1 som venstre barn og 4 som høyre barn med barna 3 og 5.</p>", poeng: ["2 (2p)"] }
    ],
    hvorfor: {
      eli5: "<p>Vi sjekker hver node på veien opp og vrir der det er for skjevt. Tegn treet etter hver vridning, så er det lett å telle.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen. Det vanskelige er den siste noden, 1: barnet 4 er venstretungt, så det blir to rotasjoner der, ikke én.</p>",
      teknisk: "<p>Startreet er ikke et AVL-tre, så Balance kan finne ubalanse på flere nivåer etter én innsetting. Det skjer ikke når vi starter med et AVL-tre. Hver Balance-sjekk bruker høydene etter rotasjonene lenger ned.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2020 6",
      deler: [
        { fasit: "<p class=\"muted\">[Vår beskrivelse av illustrasjonen: fem trær etter hverandre, med L(3), L(2), R(4) og L(1) på pilene mellom dem. Trærne er de samme som i vårt svar på (b).]</p>" },
        { del: "(a)", fasit: "<p>Se det andre treet i illustrasjonen.</p>" },
        { del: "(b)", fasit: "<p>Det blir gjort 4 rotasjoner.</p>" },
        { del: "(c)", fasit: "<p>Ja, det blir et AVL-tre</p>" },
        { del: "(d)", fasit: "<p>Verdien i rotnoden er 2.</p>" }
      ],
      merknad: "Sensorveiledningen viser trærne som en tegning. Den er beskrevet med ord her og tegnet på nytt i vårt svar. Poengene står på eksamensarket."
    }
  };

  /* ---------- H2022 4 · Balanserte søketrær (6 poeng) ---------- */
  IN.PERFEKT["H2022-4"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: "<p><b>5.</b> Etter 2, 4, 3 er det en knekk i 2 (4 er høyre barn, 3 er venstre barn av 4). En dobbel rotasjon, R(4) og så L(2), gjør 3 til rot med barna 2 og 4. Så havner 1 til venstre for 2 og 5 til høyre for 4, uten nye rotasjoner. Det er tre (5).</p>",
        fig: FT({ cap: "Tre (5): sluttreet etter 2, 4, 3, 1, 5", draw: function (h) { tree(h, { tree: nest([3, [2, [1], null], [4, null, [5]]], "b5-") }, "Tre 5: 3 med barna 2 og 4; 2 har venstre barn 1; 4 har høyre barn 5"); } }, "H2022-4", {
          "3": { fra: "2, 4, 3, 1, 5", grunn: "Etter 2, 4, 3 er det en knekk i 2, og den doble rotasjonen gjør 3 til rot." },
          "1": { fra: "2, 4, 3, 1, 5", grunn: "1 settes inn som nummer fire og havner til venstre for 2, uten nye rotasjoner." },
          "5": { fra: "2, 4, 3, 1, 5", grunn: "5 settes inn sist og havner til høyre for 4, uten nye rotasjoner." }
        }),
        fasitVerdi: "5", poeng: ["riktig tall"] },
      { del: "(b)", tekst: "<p><b>6.</b> Alle AVL-trær kan fargelegges som rød-svarte trær.</p>", poeng: ["riktig tall"] },
      { del: "(c)", tekst: "<p><b>11.</b> 6 havner alltid til høyre for 5. Det gir rotasjon i tre (2), der roten 2 får b = −2, og i tre (4) og (5), der noden 4 får b = −2. I tre (1), (3) og (6) holder alle nodene seg innenfor −1, 0 og 1. 2 + 4 + 5 = 11.</p>", poeng: ["riktig sum"] }
    ],
    hvorfor: {
      eli5: "<p>Spor hver innsetting, og skriv høyden ved nodene. Da ser du hvor treet blir for skjevt.</p>",
      normal: "<p>Hver deloppgave har ett riktig tall, og svarene er de samme som i sensorveiledningen. Poengene per deloppgave står ikke i sensorveiledningen.</p>",
      teknisk: "<p>I (c) er det nok å se på stien fra roten ned til 5: en rotasjon skjer der en node på stien får høyre subtre to høyere enn venstre etter at 6 er satt inn.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 4",
      deler: [
        { del: "(a)", fasit: "<p>5.</p>" },
        { del: "(b)", fasit: "<p>6. Alle AVL-trær kan fargelegges som et rød-svart tre.</p>" },
        { del: "(c)", fasit: "<p>2 + 4 + 5 = 11.</p>" }
      ]
    }
  };

  /* ---------- H2025 4 · Anti-AVL (12 poeng) ---------- */
  var ANTISEQ = [
    { lbl: "Sett inn 3", t: [3], aria: "bare 3" },
    { lbl: "Sett inn 1", t: [3, [1], null], aria: "3 med venstre barn 1" },
    { lbl: "↷ etter høyrerotasjon", t: [1, null, [3]], aria: "1 med høyre barn 3" },
    { lbl: "Sett inn 4", t: [1, null, [3, null, [4]]], aria: "kjeden 1, 3, 4" },
    { lbl: "Sett inn 2", t: [1, null, [3, [2], [4]]], aria: "1, og 3 med barna 2 og 4" },
    { lbl: "↷ etter høyrerotasjon", t: [1, null, [2, null, [3, null, [4]]]], aria: "kjeden 1, 2, 3, 4" },
    { lbl: "Sett inn 5", t: [1, null, [2, null, [3, null, [4, null, [5]]]]], aria: "kjeden 1, 2, 3, 4, 5" }
  ];
  var KJEDE5 = [1, null, [2, null, [3, null, [4, null, [5]]]]];
  IN.PERFEKT["H2025-4"] = {
    type: "eksamen",
    svar: [
      { del: "(a)",
        tekst: hoved("Følg koden nøyaktig: vanlig innsetting i et binært søketre, og på veien opp roterer hver node som har et venstre barn, til høyre.") +
          "<p><b>Svar:</b> treet blir en <b>høyrekjede</b>: 1 er roten, 2 er høyre barn av 1, 3 er høyre barn av 2, og så videre til 5. Ingen noder har venstre barn. Det skjer <b>2 rotasjoner</b> totalt.</p>" +
          "<p><b>Steg for steg:</b></p>" + steg([
            "3: treet er tomt, så 3 blir roten.",
            "1: 1 &lt; 3, så 1 blir venstre barn av 3. På veien opp har 3 et venstre barn, så 3 roterer til høyre: 1 blir roten, og 3 blir høyre barn av 1. <b>Rotasjon 1.</b>",
            "4: 4 er større enn både 1 og 3, så 4 blir høyre barn av 3. Ingen node har venstre barn, så ingen rotasjon.",
            "2: 2 &gt; 1 og 2 &lt; 3, så 2 blir venstre barn av 3. Da roterer 3: 2 tar plassen til 3, og 3 blir høyre barn av 2. <b>Rotasjon 2.</b>",
            "5: 5 er størst og havner nederst til høyre. Ingen rotasjon."
          ]),
        fig: rekkeFig("Innsettingene 3, 1, 4, 2, 5. ↷ er en høyrerotasjon", "Anti-AVL-innsettingene steg for steg", ANTISEQ),
        etter: felle([
          "Å bare se etter rotasjoner i roten. Linja «if v.left ≠ null» sjekkes i hver node på veien tilbake opp, og begge rotasjonene her skjer i noden 3.",
          "Å gi bare formen eller bare antallet. Sensor gir 1 poeng for hver."
        ]),
        fasitVerdi: "1 → 2 → 3 → 4 → 5 (2 rotasjoner)", poeng: ["beskrivelsen av treet (1p)", "antall rotasjoner, 2 (1p)"],
        hvorfor: {
          eli5: "<p>Hver gang et tall havner til venstre, vris det opp så alt peker mot høyre igjen. Det skjer to ganger, for 1 og for 2.</p>",
          normal: "<p>Svaret har begge tingene sensor gir poeng for: hvordan treet ser ut (1 poeng) og antall rotasjoner (1 poeng). Steglista viser hvor hver rotasjon skjer.</p>",
          teknisk: "<p>Rekursjonen sjekker «if v.left ≠ null» i hver node på stien tilbake til roten. Bare noden der den nye noden ble venstre barn, får et venstre barn, så hver innsetting gir høyst én rotasjon.</p>"
        } },
      { del: "(b)",
        tekst: hoved("Ingen node har venstre barn. Et Anti-AVL-tre er derfor en kjede av høyrepekere med elementene i stigende rekkefølge, som en sortert lenket liste.") +
          "<p><b>Hvorfor det alltid blir slik:</b> anta at treet er en høyrekjede før en innsetting. Den nye noden havner enten nederst til høyre, og da er kjeden hel, eller som venstre barn av en node. Da roterer den noden, og den nye noden løftes inn i kjeden på riktig plass (figuren). Etter innsettingen er treet igjen en høyrekjede. Siden det er et søketre, står elementene i stigende rekkefølge nedover.</p>",
        fig: rekkeFig("En ny node som venstre barn blir løftet inn i kjeden med én høyrerotasjon", "Innsetting av 2 i kjeden 1, 3, 4", [ANTISEQ[4], ANTISEQ[5]]),
        etter: felle(["Å bare beskrive treet fra (a). Oppgaven spør hvordan Anti-AVL-trær ser ut generelt, uansett hvilke tall som settes inn og i hvilken rekkefølge."]),
        poeng: ["at hver node bare har et høyre barn (opptil 2p)"],
        hvorfor: {
          eli5: "<p>Alle grener til venstre blir vridd bort, så treet blir en lang stige mot høyre.</p>",
          normal: "<p>Sensor ser etter at hver node bare har et høyre barn, og at treet ser ut som en sortert lenket liste. Begrunnelsen viser at det gjelder alle Anti-AVL-trær, ikke bare treet i (a).</p>",
          teknisk: "<p>Invarianten «ingen node har venstre barn» holder i det tomme treet, og hver innsetting bevarer den. Da holder den etter alle innsettinger.</p>"
        } },
      { del: "(c)",
        tekst: hoved("<b>Ja.</b> Innsettingen er vanlig innsetting i et binært søketre, og det eneste ekstra er en høyrerotasjon. En høyrerotasjon bevarer søketreegenskapen.") +
          "<p><b>Begrunnelse steg for steg:</b></p>" + steg([
            "Uten rotasjonen er InsertAntiAVL vanlig innsetting i et binært søketre. Den holder søketreegenskapen.",
            "Se på en høyrerotasjon i z, der y er venstre barn av z (figuren). Før rotasjonen gjelder T1 &lt; y &lt; T2 &lt; z &lt; T3. Subtreet T2 = y.right ligger til høyre for y, men i venstre subtre til z.",
            "Etter rotasjonen er y øverst, z er høyre barn av y, og T2 er venstre barn av z. Rekkefølgen T1 &lt; y &lt; T2 &lt; z &lt; T3 er den samme, så hver node har fortsatt mindre elementer til venstre og større til høyre.",
            "Delen som roterte, har de samme elementene som før, så resten av treet merker ingenting."
          ]),
        fig: rekkeFig("Høyrerotasjon i z. T1, T2 og T3 er subtrær. Inorder-rekkefølgen T1, y, T2, z, T3 er lik før og etter", "Høyrerotasjon før og etter", [
          { lbl: "Før", t: ["z", ["y", ["T1"], ["T2"]], ["T3"]], aria: "z med venstre barn y og høyre subtre T3. y har subtrærne T1 og T2", marks: { rot: ["s0-z", "s0-y"] } },
          { lbl: "Etter RightRotate(z)", t: ["y", ["T1"], ["z", ["T2"], ["T3"]]], aria: "y med venstre subtre T1 og høyre barn z. z har subtrærne T2 og T3", marks: { rot: ["s1-z", "s1-y"] } }
        ]),
        etter: felle([
          "Å bare svare «ja». Inntil 3 poeng er for forklaringen, så si hvorfor rotasjonen bevarer rekkefølgen.",
          "Å la seg lure av at formen endres. Formen er helt annerledes enn i et vanlig søketre, men inorder-rekkefølgen er den samme."
        ]),
        poeng: ["en god forklaring (opptil 3p)"],
        hvorfor: {
          eli5: "<p>Rotasjonen flytter på grenene, men tallene står fortsatt i riktig rekkefølge fra venstre mot høyre.</p>",
          normal: "<p>Sensor gir inntil 3 poeng for en god forklaring. Svaret bruker de to tingene sensorveiledningen peker på: innsettingen er vanlig søketreinnsetting, og en høyrerotasjon bevarer søketreegenskapen.</p>",
          teknisk: "<p>Et binærtre er et søketre hvis og bare hvis inorder-rekkefølgen er stigende. En rotasjon endrer bare noen få pekere og lar inorder-rekkefølgen T1, y, T2, z, T3 være som den var.</p>"
        } },
      { del: "(d)",
        tekst: hoved("Oppslag følger én vei nedover fra roten. I en kjede kan den veien gå gjennom hele treet.") +
          "<p><b>Svar: O(n)</b>, der n er antall noder.</p>" +
          "<p>Oppslag fungerer som i et vanlig søketre: sammenlign med noden, og gå til venstre eller høyre. Fra (b) vet vi at et Anti-AVL-tre er en kjede med høyde n − 1. Det største elementet ligger nederst, så for å finne det følger vi n − 1 høyrepekere. I treet fra (a) må oppslaget på 5 innom alle de fem nodene.</p>",
        fig: rekkeFig("Oppslag på 5 i treet fra (a) går gjennom alle nodene", "Søkestien til 5 i kjeden", [
          { lbl: "Oppslag på 5", t: KJEDE5, aria: "kjeden 1, 2, 3, 4, 5 med hele stien markert", marks: { path: ["s0-1", "s0-2", "s0-3", "s0-4", "s0-5"], found: "s0-5" } }
        ]),
        etter: kt("O(n) for oppslag, fordi høyden er n − 1") + felle([
          "Å svare O(log n) fordi navnet minner om AVL. Anti-AVL balanserer ikke, tvert imot.",
          "Å svare uten begrunnelse. Sensor gir 1 poeng for svaret og 1 for begrunnelsen."
        ]),
        poeng: ["O(n) (1p)", "begrunnelsen: kjede med høyde n − 1 (1p)"],
        hvorfor: {
          eli5: "<p>Treet er en lang stige. Skal du helt ned, må du gå alle trinnene.</p>",
          normal: "<p>Svaret gir både kjøretiden og begrunnelsen: kjeden har høyde n − 1, og oppslag på det største elementet går gjennom alle nodene.</p>",
          teknisk: "<p>Oppslag i et binært søketre er O(h), der h er høyden. For et Anti-AVL-tre er h = n − 1, så oppslag er O(n).</p>"
        } },
      { del: "(e)",
        tekst: hoved("AVL holder treet så balansert som mulig. Anti-AVL gjør det så ubalansert som mulig.") +
          "<ul><li><b>AVL:</b> hver node lagrer høyden sin. Etter en innsetting roterer vi der høydene til de to subtrærne skiller seg med mer enn 1. Høyden holder seg O(log n).</li>" +
          "<li><b>Anti-AVL:</b> lagrer ingen høyder. Den sjekker bare om en node har et venstre barn, og roterer da alltid til høyre. Høyden blir n − 1.</li></ul>" +
          "<p><b>Eksempel</b> (figuren): de samme tallene 3, 1, 4, 2, 5 gir et AVL-tre med høyde 2 uten noen rotasjoner, men en Anti-AVL-kjede med høyde 4.</p>",
        fig: rekkeFig("Samme innsettinger, 3, 1, 4, 2, 5, i et AVL-tre og i et Anti-AVL-tre", "AVL-tre og Anti-AVL-tre side om side", [
          { lbl: "AVL: høyde 2", t: [3, [1, null, [2]], [4, null, [5]]], aria: "3 i roten, 1 med høyre barn 2 til venstre, 4 med høyre barn 5 til høyre" },
          { lbl: "Anti-AVL: høyde 4", t: KJEDE5, aria: "kjeden 1, 2, 3, 4, 5" }
        ]),
        etter: felle(["Å bare si at de roterer forskjellig. Sensor gir 2 poeng for den tydelige forskjellen, balansert mot ubalansert, og 1 poeng for at AVL roterer ut fra høydene. Få med begge."]),
        poeng: ["balansert mot ubalansert (2p)", "at AVL roterer ut fra høydene (1p)"],
        hvorfor: {
          eli5: "<p>AVL passer på at treet blir bredt og lavt. Anti-AVL gjør det smalt og høyt.</p>",
          normal: "<p>Svaret har begge punktene sensor gir poeng for: den tydelige forskjellen, balansert mot svært ubalansert (2 poeng), og at AVL bruker høydene for å bestemme når det skal roteres (1 poeng).</p>",
          teknisk: "<p>AVL bruker balansefaktoren, høyden til venstre subtre minus høyden til høyre, og roterer når den blir større enn 1 i absoluttverdi. Anti-AVL bruker ingen balanseinformasjon. Den eneste regelen fører til den mest ubalanserte formen.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2025 4",
      deler: [
        { del: "(a)", fasit: "<p class=\"muted\">[Vår beskrivelse av illustrasjonen: trærne etter hver innsetting, med ↷ der det skjer en høyrerotasjon. Det siste treet er kjeden 1, 2, 3, 4, 5.]</p>" +
            "<p>Treet har 1 som rot, 2 som høyre-barn av roten, 3 som høyre barn av 2, og så videre. Altså er det en sortert lenket liste hvis du anser right som en neste-peker.</p><p>Det gjøres 2 rotasjoner total.</p>",
          kriterier: ["Inntil 2 poeng.", "1 poeng for beskrivelsen og 1 poeng for antall rotasjoner."] },
        { del: "(b)", fasit: "<p>Et Anti-AVL-tre er et binært søketre der hver node kun har et høyre-barn. Det vil se ut som en sortert lenket liste av høyre-pekere.</p>", kriterier: ["Inntil 2 poeng."] },
        { del: "(c)", fasit: "<p>Ja, Anti-AVL er binære søketrær. En høyre-rotasjon bevarer BST-egenskapen. Siden innsetting i Anti-AVL-trær er identisk med ordinære binære søketrær, bortsett fra at det gjør en høyre-rotasjon i tilfellet der noden har et venstre barn, så vil innsetting fremdeles respektere BST-egenskapen.</p>", kriterier: ["Inntil 3 poeng for en god forklaring."] },
        { del: "(d)", fasit: "<p>Oppslag i et Anti-AVL-tre er i O(n), der n er antall noder i treet. Hvis vi skal slå opp det største elementet i treet, vil vi følge n − 1 høyre-barn, som er O(n).</p>", kriterier: ["Inntil 2 poeng.", "1 poeng for riktig svar og 1 poeng for begrunnelsen."] },
        { del: "(e)", fasit: "<p>Den viktigste, og klareste forskjellen, er at AVL-trær bygger et svært balansert binært søketre, men Anti-AVL-trær bygger et svært ubalansert binært søketre.</p><p>AVL-trær er avhengig av at hver node lagrer høyden til sitt subtre, foretar rotasjoner dersom høydeforskjellen mellom to subtrær overstiger 1. Anti-AVL-trær sjekker kun om det venstre subtre er tomt.</p>",
          kriterier: ["Inntil 3 poeng.", "2 poeng for å peke ut den veldig tydelige forskjellen, og 1 poeng for å peke ut at AVL-trær gjør rotasjoner basert på høyden."] }
      ],
      merknad: "Sensorveiledningen viser innsettingene som en tegning. Den er beskrevet med ord her og tegnet på nytt i vårt svar på (a)."
    }
  };

  /* ---------- H2024 2 · Huffman-trær (10 poeng) ---------- */
  IN.PERFEKT["H2024-2"] = {
    type: "eksamen",
    svar: [
      { del: "(a)", tekst: hoved("Slå alltid sammen de to nodene med minst frekvens, og legg den nye noden tilbake. Kodelengden til et symbol er dybden til løvnoden, altså hvor mange sammenslåinger den er med i.") +
          "<p><b>Svar: A = 3, B = 2, C = 1, D = 3</b> (antall bit).</p><p><b>Steg for steg:</b></p><ol>" +
          "<li>De to minste er A (1) og D (2). De slås sammen til en node med frekvens 3.</li>" +
          "<li>Nå er de to minste B (3) og den nye noden (3). De slås sammen til 6.</li>" +
          "<li>Til slutt slås 6 og C (7) sammen til roten, 13.</li>" +
          "<li>Les av dybdene i treet: C ligger rett under roten (1 bit), B på dybde 2, og A og D på dybde 3.</li></ol>" +
          "<p class=\"small muted\">I steg 2 har B og den nye noden samme frekvens. Velger vi i en annen rekkefølge, kan treet speiles annerledes og bitene i kodene bli andre, men kodelengdene blir de samme.</p>",
        fig: FT({ cap: "Huffman-treet (venstre kant = 0, høyre = 1). Tallet under en løvnode er frekvensen", draw: function (h) {
          var H = TR.huffman ? TR.huffman([["A", 1], ["B", 3], ["C", 7], ["D", 2]]) : null;
          if (!H) return;
          var lab = {};
          (function w(v) { if (!v) return; if (v.sym !== undefined) lab[v.id] = String(v.f); w(v.l); w(v.r); })(H.root);
          tree(h, { tree: H.root, lab: lab, bits: true }, "Huffman-tre: roten 13 har venstre barn 6 og høyre barn C. 6 har venstre barn B og høyre barn 3. 3 har barna A og D.");
        } }, "H2024-2", {
          "A": { fra: "symbolene A, B, C og D", grunn: "A og D har de to laveste frekvensene (1 og 2). De slås sammen først og havner dypest, med 3 bit." },
          "D": { fra: "symbolene A, B, C og D", grunn: "A og D har de to laveste frekvensene (1 og 2). De slås sammen først og havner dypest, med 3 bit." },
          "C": { fra: "symbolene A, B, C og D", grunn: "C har den høyeste frekvensen (7), så den slås sammen sist og får den korteste koden, 1 bit." }
        }),
        etter: felle([
          "Å glemme at den nye noden går tilbake i køen. Etter første sammenslåing er de to minste B (3) og den nye noden (3), ikke B og C.",
          "Å slå sammen de to største først. Da får de vanligste symbolene de lengste kodene, stikk motsatt av det Huffman-koding skal oppnå.",
          "Å svare med frekvensene eller selve kodene. Spørsmålet er kodelengdene, altså antall bit for hvert symbol."
        ]),
        fasitVerdi: "A = 3, B = 2, C = 1, D = 3", poeng: ["riktige kodelengder (2p)"],
        hvorfor: {
          eli5: "<p>Vi slår alltid sammen de to minste. Bokstaver som brukes lite, havner langt nede og får lange koder. C brukes mest og får den korteste.</p>",
          normal: "<p>Sensor gir 2 poeng for riktig svar. Svaret gir alle fire kodelengdene, og steglista viser hvordan de kommer fram.</p>",
          teknisk: "<p>Kodelengden til et symbol er dybden til løvnoden. Ved lik frekvens kan valget gi et annet tre, men den totale lengden Σ f · lengde blir den samme. Her blir også hver kodelengde den samme.</p>"
        } },
      { del: "(b)", tekst: hoved("Løvnodene er symbolene. De lagrer <b>symbolet og frekvensen</b> til symbolet.") +
          "<p>De interne nodene har bare en frekvens, summen av frekvensene til barna, og symbolet er null. I figuren i (a) er A, B, C og D løvnoder, mens 3, 6 og 13 er interne noder.</p>",
        etter: felle([
          "Å svare bare symbolene. Sensorveiledningens svar har med begge: «De vil inneholde symbolene og de relative frekvensene.»",
          "Å tro at de interne nodene også har et symbol. Bare løvnodene har symbol, og det er derfor ingen kode er starten på en annen."
        ]),
        poeng: ["symbol og frekvens (1p)"],
        hvorfor: {
          eli5: "<p>Nederst i treet henger bokstavene, hver med tallet for hvor ofte den brukes. Oppe i treet står bare summer.</p>",
          normal: "<p>Sensor gir 1 poeng for riktig svar, og svaret nevner begge delene sensorveiledningen har med: symbolene og frekvensene.</p>",
          teknisk: "<p>Med feltene fra oppgaven har en løvnode v.symbol ≠ null og v.left = v.right = null, mens en intern node har v.symbol = null og to barn. Fordi symbolene bare står i løvnodene, er koden prefiksfri.</p>"
        } },
      { del: "(c)", tekst: hoved("Bruk en prioritetskø ordnet etter frekvens. Ta ut de to minste, slå dem sammen til en ny node med summen som frekvens, og legg den nye noden tilbake. Når én node er igjen, er den roten.") +
          "<p><b>Steg for steg</b> (ett steg for hvert moment sensor gir poeng for):</p>" + steg([
            "<b>Prioritetskøen:</b> lag en prioritetskø Q ordnet etter frekvens, med minst frekvens først. Legg inn én node uten barn for hvert par (s, f).",
            "<b>Sammenslåingen:</b> ta ut de to nodene med minst frekvens, v1 og v2. Lag en ny node uten symbol, med v1 og v2 som barn og frekvens v1.freq + v2.freq, og legg den inn i Q.",
            "<b>Termineringen:</b> gjenta sammenslåingen så lenge Q har mer enn én node.",
            "<b>Returverdien:</b> den ene noden som er igjen, er roten i Huffman-treet. Ta den ut og returner den."
          ]) +
          "<p><b>Eksempel</b> med frekvensene fra (a):</p>" +
          "<div class=\"gr-pf-tab\"><table class=\"et-tab\"><tr><th>Runde</th><th>Tar ut</th><th>Ny node</th><th>Køen etterpå</th></tr>" +
          "<tr><td>Start</td><td></td><td></td><td>A 1, D 2, B 3, C 7</td></tr>" +
          "<tr><td>1</td><td>A 1, D 2</td><td>3</td><td>B 3, (3), C 7</td></tr>" +
          "<tr><td>2</td><td>B 3, (3)</td><td>6</td><td>(6), C 7</td></tr>" +
          "<tr><td>3</td><td>(6), C 7</td><td>13</td><td>(13)</td></tr></table></div>" +
          "<p>Nå er det bare én node igjen, så vi stopper og returnerer roten med frekvens 13. Tall i parentes er interne noder.</p>",
        kode: "huffman",
        etter: kt("O(n log n) for n symboler. Køen har høyst n noder. Det blir n innsettinger først, og så n − 1 runder med to uttak og én innsetting, hver O(log n) med en heap") + felle([
          "Å sortere frekvensene én gang og så slå sammen fra starten av lista. Den nye noden må tilbake på riktig plass blant de andre, og det er det prioritetskøen sørger for.",
          "Å fortsette til køen er tom. Da er det ingen node å returnere, eller du prøver å ta ut to noder når bare én er igjen. Betingelsen er Size(Q) &gt; 1.",
          "Å glemme å si hva som returneres. Sensor gir 1 poeng for at roten returneres."
        ]),
        poeng: ["prioritetskø ordnet etter frekvens (2,5p)", "sammenslåingen av de to minste (2,5p)", "stopp når det er én node igjen (1p)", "returner roten (1p)"],
        hvorfor: {
          eli5: "<p>Legg alle bokstavene i en kø der den sjeldneste står først. Hent de to første, lim dem sammen, og sett dem tilbake. Til slutt er alt limt sammen til ett tre.</p>",
          normal: "<p>Sensor gir inntil 7 poeng: 2,5 for en prioritetskø ordnet etter frekvens, 2,5 for hvordan to noder slås sammen, 1 for termineringen og 1 for returverdien. Steglista har ett steg for hvert av de fire momentene.</p>",
          teknisk: "<p>Hver runde gjør antall noder i køen én mindre, så med n symboler blir det nøyaktig n − 1 sammenslåinger og et tre med 2n − 1 noder. Grådigheten er trygg: de to sjeldneste symbolene kan alltid ligge dypest, som søsken.</p>"
        } }
    ],
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2024 2",
      deler: [
        { del: "(a)", fasit: "<p>2 poeng for riktig svar.</p><p>Kodelengdene for de ulike symbolene er:</p><table class=\"et-tab\"><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr><tr><td>3</td><td>2</td><td>1</td><td>3</td></tr></table>" },
        { del: "(b)", fasit: "<p>1 poeng for riktig svar.</p><p>De vil inneholde symbolene og de relative frekvensene.</p>" },
        { del: "(c)", fasit: "<p>Maksimalt 7 poeng.</p><p>Algoritmen består av å opprette en prioritetskø som ordnes etter frekvensen til noden. Vi oppretter en node for hvert symbol- og frekvens par (uten barn) og plasserer disse på køen. Vi vil så ta ut to noder u og v fra prioritetskøen, og lage en ny node w (uten noe satt symbol) som har u og v som barn, og frekvens som svarer til summen av frekvensene til u og v. Den nye noden plasseres på prioritetskøen. Algoritmen terminerer når det kun er én node igjen på prioritetskøen, og den noden vil være rotnoden for Huffman-treet, som returneres som siste steg av algoritmen.</p>",
          kode: { name: "Huffman", params: "C", input: "En mengde C med par (s, f) der s er et symbol og f er en frekvens", output: "Et Huffman-tre",
            vardoc: {
              C: "mengden med par (symbol, frekvens)",
              Q: "prioritetskøen med noder, ordnet etter frekvens",
              s: "et symbol",
              f: "en frekvens: for symbolet s, eller summen for en ny node",
              v1: "noden med minst frekvens i køen",
              v2: "noden med nest minst frekvens i køen",
              "v1.freq": "frekvensen til v1",
              "v2.freq": "frekvensen til v2"
            },
            lines: [L("Q ← new PriorityQueue", 1), L("for (s, f) ∈ C do", 1), L("Insert(Q, new Node(s, f, null, null))", 2), L("while Size(Q) > 1 do", 1),
              L("v1 ← RemoveMin(Q)", 2), L("v2 ← RemoveMin(Q)", 2), L("f ← v1.freq + v2.freq", 2), L("Insert(Q, new Node(null, f, v1, v2))", 2), L("return RemoveMin(Q)", 1)] },
          kriterier: ["2.5 poeng for å få frem at det brukes en prioritetskø ordnet etter frekvens.", "2.5 poeng for hvordan to noder slås sammen.", "1 poeng for termineringskriterie.", "1 poeng for returverdien.",
            "En student som viser god forståelse for algoritmen kan få full uttelling selv hvis noen av momentene ovenfor ikke blir nevnt eksplisitt."] }
      ],
      merknad: "I sensorveiledningen står «RemoveM in» på linje 6 og 7. Det er en setteteknisk feil for RemoveMin, og er rettet her."
    }
  };

  /* ---------- H2021 5 · Huffmantrær (5 poeng) ---------- */
  IN.PERFEKT["H2021-5"] = {
    type: "eksamen",
    intro: "<p>Kodelengdene i Huffman-treet blir a = 3, b = 4, c = 1, d = 4, e = 2. b og d (1 og 1) slås sammen først, så den nye noden (2) med a (2), så resultatet (4) med e (4), og til slutt med c (12).</p>",
    svar: [
      { del: "(a)", tekst: "<p><b>4.</b> b og d havner dypest, på dybde 4.</p>", poeng: ["1p"] },
      { del: "(b)", tekst: "<p><b>2.</b></p>", poeng: ["1p"] },
      { del: "(c)", tekst: "<p><b>26.</b> Strengen har 3 a, 2 b, 1 c, 1 d og 2 e: 3 · 3 + 2 · 4 + 1 · 1 + 1 · 4 + 2 · 2 = 9 + 8 + 1 + 4 + 4 = 26.</p>", poeng: ["1p"] },
      { del: "(d)", tekst: "<p><b>15.</b> Treet har 8 løvnoder, og hver av de 7 sammenslåingene lager én indre node: 8 + 7 = 15.</p>", poeng: ["1p"] },
      { del: "(e)", tekst: "<p><b>7.</b> Det lengste mulige er når treet er en kjede av indre noder, for eksempel med frekvensene 1, 1, 2, 4, 8, 16, 32, 64. Da har de to dypeste løvnodene 7 kanter opp til roten.</p>", poeng: ["1p"] }
    ],
    hvorfor: {
      eli5: "<p>Hver deloppgave har ett tall som svar. Regn nøye, og sjekk summen i (c) en gang til.</p>",
      normal: "<p>Svarene er de samme som i sensorveiledningen, og hver deloppgave gir 1 poeng.</p>",
      teknisk: "<p>n symboler gir n − 1 sammenslåinger, altså 2n − 1 noder. Den lengste koden er n − 1, når hver sammenslåing tar med den forrige noden.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2021 5",
      deler: [
        { del: "(a)", fasit: "<p>4.</p>" },
        { del: "(b)", fasit: "<p>2.</p>" },
        { del: "(c)", fasit: "<p>26.</p><p>Kodelengdene for de ulike symbolene er:</p><table class=\"et-tab\"><tr><th>a</th><th>b</th><th>c</th><th>d</th><th>e</th></tr><tr><td>3</td><td>4</td><td>1</td><td>4</td><td>2</td></tr></table>" +
            "<p>Vi har 3 a-er, 2 b-er, 1 c, 1 d og 2 e-er, som gir 3 · 3 + 2 · 4 + 1 + 4 + 2 · 2 = 9 + 8 + 1 + 4 + 4 = 26.</p>" },
        { del: "(d)", fasit: "<p>15. Det vil ha 8 løvnoder og 7 interne noder.</p>" },
        { del: "(e)", fasit: "<p>7.</p>" },
        { kriterier: "<p>Det gis 1 poeng per deloppgave.</p>" }
      ]
    }
  };

  /* ---------- H2022 9 · Auto complete (6 poeng, skjønn) ---------- */
  IN.PERFEKT["H2022-9"] = {
    type: "skjonn",
    svar: [
      { del: "Prefikstre (strategi 1)", tekst: "<p><b>Minne:</b> felles prefikser lagres bare én gang. I eksempelet deler bin, binary og bind stien b–i–n, og head og headache deler h–e–a–d. Jo flere ord som deler prefiks, desto mer sparer vi, og treet kan bli mindre enn en vanlig liste med alle ordene.</p>" +
          "<p><b>Innsetting:</b> vi går ned bokstav for bokstav og lager noder som mangler. Tiden er proporsjonal med lengden på ordet.</p>" +
          "<p><b>Oppslag:</b> vi følger prefikset ned (tid lik lengden på prefikset), og samler så alle ordene i subtreet under. Det tar tid lineært i størrelsen på subtreet. For den tomme strengen er det hele treet, men for hver bokstav brukeren skriver, blir subtreet mye mindre.</p>" },
      { del: "Hashmap (strategi 2)", tekst: "<p><b>Minne:</b> mye. Hvert ord ligger i lista til hvert av prefiksene sine, og den tomme strengen peker på hele ordlista. Plassen blir proporsjonal med summen av lengdene til alle ordene.</p>" +
          "<p><b>Innsetting:</b> ett ord med lengde k har k + 1 prefikser (med den tomme strengen), og vi legger ordet til i lista for hvert av dem. Tiden er proporsjonal med lengden på ordet, hvis rekkefølgen i listene ikke betyr noe.</p>" +
          "<p><b>Oppslag:</b> ett oppslag i hashmapet, forventet O(1), og lista er ferdig. Men forslagene skal vises, og det tar tid lineært i antall forslag.</p>" },
      { del: "Konklusjon", tekst: "<p>Det er en avveining mellom tid og minne. Hashmapet gir raskest oppslag, men bruker mye mer minne. Siden vi uansett må vise alle forslagene, er det lite tid å spare på det raske oppslaget. Prefikstreet er derfor et godt valg, særlig hvis forslagene først vises etter noen få bokstaver.</p>" }
    ],
    hvorfor: {
      eli5: "<p>Sensor vil se at du tenker over begge løsningene, både hvor mye plass de tar og hvor raske de er, og at du skriver tydelig.</p>",
      normal: "<p>Oppgaven vurderes etter skjønn. Svaret dekker minne, innsetting og oppslag for begge strategiene, bruker eksempelordene, og ender i en tydelig avveining.</p>",
      teknisk: "<p>Hovedpoenget er at oppslaget i hashmapet er O(1), men at resultatet uansett må skrives ut i tid lineært i antall forslag. Da forsvinner mye av fordelen, mens minnekostnaden er der hele tiden.</p>"
    },
    sensor: {
      kilde: "Kilde: sensorveiledning IN2010 H2022 9",
      kriterier: "<p>Dette er en oppgave som går ut på å gjøre rimelige antagelser og anvende dem til å si noe fornuftig om hvilken fremgangsmåte man bør bruke. Dette er den oppgaven fra eksamenssettet hvor sensoren er nødt til å anvende mest skjønn i poengsettingen. Tanken bak oppgaven er å få studenten til å reflektere over hvilken fremgangsmåte man bør velge i lys av kjøretidskarakteristikkene til de to strategiene. Det bør legges vekt på at teksten er godt skrevet (dette betyr ikke at det skal trekkes poeng for enkle skrivefeil, men at teksten må være tydelig og enkel å forstå; en fin tommelfingerregel er at en setning man ikke forstår etter to gjennomlesninger ignoreres). Under er et eksempel på et svar som inneholder mange refleksjoner vi ønsker å se.</p>" +
        "<p>Strategi 1 bruker et prefiks-tre, som er en minneeffektiv representasjon av ordlisten. Det er viktig å merke seg at denne representasjonen kan være mer plassbesparende enn å kun lagre ordlisten som en liste av strenger. Desto flere ord som deler prefiks, desto mer plassbesparende er representasjonen i forhold til en ordliste.</p>" +
        "<p>Å legge til et nytt ord i prefiks-treet er veldig effektivt, med tidsbruk proporsjonalt med antall bokstaver i det nye ordet.</p>" +
        "<p>I tillegg gir prefiks-treet opphav til en veldig naturlig algoritme for å finne måter å fullføre et påbegynt ord. Vi kan følge stien som er diktert av det påbegynte ordet, og fra subtreet til noden kan ordene samles. Dette tar lineær tid med hensyn til størrelsen av subtreet. Det vil si at dersom det på begynte ordet er den tomme strengen, så må hele ordlisten genereres, som tar lineær tid med hensyn til hele treet. Dersom vi antar at treet har høy forgrening (for eksempel 26, en for hver bokstav i det engelske alfabetet), og at størrelsen på hvert subtre er ca. like stort (som ikke er en helt rimelig antagelse), så vil hver bokstav som legges til i det påbegynte ordet korte ned antall måter å fullføre det på med 26. Det vil altså si at antall måter å fullføre ordet på minker drastisk for hver bokstav som legges til, og som gjør at det etter all sannsynlighet vil være veldig effektivt dersom vi kun lar «auto-completion»-mekanismen til å slå til dersom vi har skrevet noen få bokstaver.</p>" +
        "<p>Strategi 2 bruker et hashmap fra prefikser til ordlister. Dette er en veldig lite minneeffektiv representasjon. Den tomme strengen vil mappe til hele ordlisten, mens lenger ord vil mappe til kortere lister. Plassbruken vil være proporsjonalt med summen av antall bokstaver av alle ord i ordlisten.</p>" +
        "<p>Å legge til et nytt ord i hashmapet er veldig effektivt, med tidsbruk proporsjonalt med antall bokstaver i det nye ordet. Dette er under antagelsen om at rekkefølgen på ordlistene ikke spiller noen rolle (ofte vil man kanskje ha de sortert eller prioritert etter frekvens).</p>" +
        "<p>Å hente ut alle måter å fullføre et påbegynt ord er forventet konstant tid, ettersom vi kan returnere en liste som allerede er lagret. Dette er altså mer effektivt enn prefiks-trevarianten. Det sagt vil forslagene vises frem, og det krever lineær tid med hensyn til antall «completions».</p>" +
        "<p>Til slutt ender dette med å være hovedsakelig en avveining mellom tidsbruk og minnebruk. Hvis vi tar det å vise ordene med i betraktningen, så virker det som at det er lite tid å spare på det raske oppslaget i hashmapet.</p>"
    }
  };

  // Disse brukes også av siden (tegning av sekvensene i oppgaveteksten er ikke nødvendig, men eksporteres for gjenbruk)
  IN.PERFEKT.__traer = { nest: nest, rekke: rekke, seq: seq };
})();
