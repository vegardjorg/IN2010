"""Bygger «Står du fast?»-heftet for IN2010: assets/staar-du-fast.pdf og assets/staar-du-fast-tosidig.pdf.

Bruk (fra hvor som helst):
  python plan/hefte/bygg.py                        -> enkeltsidig hefte, sidetall på forside og i register fylles inn
  python plan/hefte/bygg.py --tosidig              -> tosidig utgave (fanene ytterst på begge sider)
  python plan/hefte/bygg.py --preview a05 X.pdf    -> bare ett eller flere oppslag (kommaseparert), uten register

Oppslagene ligger som aNN.html i samme mappe, forsiden i forside.html og malen i mal.html.
Første linje i hvert oppslag er <h2 id="...">, og id-en brukes som {{s:id}} på forsiden.
Stikkord: <i class="sk" data-k="Dijkstra"></i> der stikkordet forklares. Registeret bygges av disse.
PDF-en lages av pdf.cjs (headless Chrome over CDP, lukkes alltid). Den samlede HTML-en skrives til %TEMP%.
Krever node (v22+) og pdftotext (poppler) på PATH.
"""
import html
import os
import re
import subprocess
import sys
import tempfile

HER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HER))
TOSIDIG = "--tosidig" in sys.argv
UT_PDF = os.path.join(REPO, "assets", "staar-du-fast-tosidig.pdf" if TOSIDIG else "staar-du-fast.pdf")
UT_HTML = os.path.join(tempfile.gettempdir(), "hefte2010", "IN2010_staar_du_fast%s.html" % ("_tosidig" if TOSIDIG else ""))

DELER = {1: ("Del 1 Analyse og design", "#1f6b3a", "#2e8b57"),
         2: ("Del 2 Datastrukturer og sortering", "#1f4e8a", "#2f6fbf"),
         3: ("Del 3 Grafer", "#8a3a1f", "#c0602f")}

# (fil, del, kort tekst i bunnteksten)
OPPSLAG = [
    ("a01", 1, "Kjøretid: løkker"),
    ("a02", 1, "Kjøretid: rekursjon"),
    ("a03", 1, "Ukjent algoritme"),
    ("a04", 1, "Designoppgaver"),
    ("a05", 2, "Heap: insert og removeMin"),
    ("a06", 2, "Heap: BuildHeap og Heapsort"),
    ("a07", 2, "Linear probing"),
    ("a08", 2, "Separate chaining"),
    ("a09", 2, "Binært søketre"),
    ("a10", 2, "AVL og rotasjoner"),
    ("a11", 2, "Sortering: stabil og in-place"),
    ("a12", 3, "BFS og DFS"),
    ("a13", 3, "Topologisk sortering"),
    ("a14", 3, "Dijkstra"),
    ("a15", 3, "Prim og Kruskal"),
    ("a16", 3, "Sterkt sammenhengende komponenter"),
]

# Registerfaner i høyre marg: én per oppslag, pluss Oversikt og Register.
FANER = [("forside", 0, "Oversikt"),
         ("a01", 1, "Løkker"), ("a02", 1, "Rekursjon"), ("a03", 1, "Ukjent|algoritme"), ("a04", 1, "Design"),
         ("a05", 2, "Heap|insert"), ("a06", 2, "BuildHeap|Heapsort"), ("a07", 2, "Linear|probing"),
         ("a08", 2, "Separate|chaining"), ("a09", 2, "BST"), ("a10", 2, "AVL"), ("a11", 2, "Stabil|in-place"),
         ("a12", 3, "BFS|DFS"), ("a13", 3, "Topologisk"), ("a14", 3, "Dijkstra"), ("a15", 3, "Prim|Kruskal"),
         ("a16", 3, "SCC"),
         ("register", 0, "Register")]
FANE_B, FANE_H, FANE_GAP = 11.0, 12.6, 0.8      # mm
LYS = {0: "#ececec", 1: "#e6f2ea", 2: "#e5edf8", 3: "#f6e9e2"}
MORK = {0: "#666666", 1: "#2e8b57", 2: "#2f6fbf", 3: "#c0602f"}


def les(n):
    p = os.path.join(HER, n)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def render(htmlfil, pdf):
    if os.path.exists(pdf):
        os.remove(pdf)
    for forsok in range(3):  # Chrome kan av og til bruke lang tid på å starte når maskinen er travel
        r = subprocess.run(["node", os.path.join(HER, "pdf.cjs"), htmlfil, pdf], capture_output=True, text=True,
                           encoding="utf-8", timeout=300)
        if r.returncode == 0:
            break
    if r.stdout.strip():
        print(r.stdout.strip())
    if r.returncode != 0:
        raise SystemExit("pdf.cjs feilet: " + r.stderr)
    return pdf


def sider(pdf):
    out = subprocess.run(["pdftotext", "-enc", "UTF-8", pdf, "-"], capture_output=True).stdout.decode("utf-8", "replace")
    return out.split("\f")


def fane_svg(aktiv, venstre=False):
    import urllib.parse
    H = len(FANER) * (FANE_H + FANE_GAP) - FANE_GAP
    deler = ['<svg xmlns="http://www.w3.org/2000/svg" width="%smm" height="%.2fmm" viewBox="0 0 %s %.2f">' % (FANE_B, H, FANE_B, H)]
    for i, (navn, d, tekst) in enumerate(FANER):
        y = i * (FANE_H + FANE_GAP)
        er = navn == aktiv
        # venstre=True: speilvendt for venstresider ved tosidig utskrift (fanen stikker ut mot venstre kant)
        deler.append('<rect x="%s" y="%.2f" width="%s" height="%s" rx="1.2" fill="%s"/>' % (-2 if venstre else 0, y, FANE_B + 2, FANE_H, MORK[d] if er else LYS[d]))
        if not er:
            deler.append('<rect x="%s" y="%.2f" width="0.5" height="%s" fill="%s"/>' % (FANE_B - 0.5 if venstre else 0, y, FANE_H, MORK[d]))
        linjer = tekst.split("|")
        fs = 1.7
        y0 = y + FANE_H / 2 - (len(linjer) - 1) * fs * 0.55 + fs * 0.35
        for j, l in enumerate(linjer):
            deler.append('<text x="%s"%s y="%.2f" font-family="Calibri, Segoe UI, sans-serif" font-size="%s"%s fill="%s">%s</text>'
                         % (FANE_B - 1.2 if venstre else 1.2, ' text-anchor="end"' if venstre else "", y0 + j * fs * 1.1, fs, ' font-weight="bold"' if er else "", "#ffffff" if er else "#444444", html.escape(l)))
    deler.append("</svg>")
    return "data:image/svg+xml," + urllib.parse.quote("".join(deler))


def css_faner():
    ut = ['@page %s { @right-middle { content: url("%s"); text-align: right; vertical-align: middle; } }' % (n, fane_svg(n)) for n, d, t in FANER]
    if TOSIDIG:
        # Venstresider (partall): fanene ut mot venstre kant, delstripen inn mot ryggen, speilvendte marger
        ut.append("@page :left { margin-left: 14mm; margin-right: 16mm; }")
        for n, d, t in FANER:
            stripe = "#888" if d == 0 else MORK[d]
            ut.append('@page %s:left { @left-middle { content: url("%s"); text-align: left; vertical-align: middle; background: none; width: auto; margin-right: 0; }'
                      ' @right-middle { content: ""; background: %s; width: 1.6mm; margin-left: 6mm; } }' % (n, fane_svg(n, True), stripe))
    return "\n".join(ut)


def css_sider(liste):
    rader = []
    for fil, d, kort in liste:
        navn, farge, stripe = DELER[d]
        tekst = ("IN2010 Står du fast? · " + navn + " · " + kort).replace('"', '\\"')
        rader.append('@page %s { @bottom-left { content: "%s"; font: 8.5pt Calibri, sans-serif; color: %s; }\n'
                     '  @left-middle { content: ""; background: %s; width: 1.6mm; margin-right: 6mm; } }' % (fil, tekst, farge, stripe))
    return "\n".join(rader) + "\n" + css_faner()


def graf_svg(attr):
    """<graf n="A:20,52;B:90,14" e="A-B:4;!A>C:2;D>E@18" b="60"></graf> -> inline SVG.
    n: noder med koordinater (viewBox i enheter). e: kanter, «-» urettet, «>» rettet, «!» foran = uthevet,
    «:tekst» = vekt, «@k» = bue (k enheter til siden). b: bredde i mm."""
    import math
    a = dict(re.findall(r'(\w+)="([^"]*)"', attr))
    noder = {}
    for d in a["n"].split(";"):
        navn, xy = d.split(":")
        x, y = xy.split(",")
        noder[navn.strip()] = (float(x), float(y))
    R = 10.5
    xs = [p[0] for p in noder.values()]
    ys = [p[1] for p in noder.values()]
    x0, y0, x1, y1 = min(xs) - R - 6, min(ys) - R - 6, max(xs) + R + 6, max(ys) + R + 6
    W, H = x1 - x0, y1 - y0
    bredde = float(a.get("b", "60"))
    ut = ['<svg xmlns="http://www.w3.org/2000/svg" width="%.1fmm" height="%.1fmm" viewBox="%.1f %.1f %.1f %.1f" class="graf">'
          % (bredde, bredde * H / W, x0, y0, W, H),
          '<defs><marker id="pil" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
          '<path d="M0,0 L10,5 L0,10 z" fill="#333"/></marker>'
          '<marker id="pilu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">'
          '<path d="M0,0 L10,5 L0,10 z" fill="#c0602f"/></marker></defs>']
    for k in [k.strip() for k in a.get("e", "").split(";") if k.strip()]:
        uth = k.startswith("!")
        k = k.lstrip("!")
        vekt = ""
        if ":" in k:
            k, vekt = k.split(":", 1)
        bue = 0.0
        if "@" in k:
            k, b = k.split("@")
            bue = float(b)
        rettet = ">" in k
        u, v = re.split(r"[>-]", k)
        (ux, uy), (vx, vy) = noder[u.strip()], noder[v.strip()]
        dx, dy = vx - ux, vy - uy
        L = math.hypot(dx, dy)
        px, py = -dy / L, dx / L                  # normal
        mx, my = (ux + vx) / 2 + px * bue, (uy + vy) / 2 + py * bue
        # start/slutt på sirkelkanten, i retning kontrollpunktet
        def kant(ax, ay, bx, by):
            ddx, ddy = bx - ax, by - ay
            ll = math.hypot(ddx, ddy)
            return ax + ddx / ll * R, ay + ddy / ll * R
        sx, sy = kant(ux, uy, mx, my) if bue else kant(ux, uy, vx, vy)
        ex, ey = kant(vx, vy, mx, my) if bue else kant(vx, vy, ux, uy)
        farge = "#c0602f" if uth else "#555"
        tykk = 2.6 if uth else 1.1
        mark = (' marker-end="url(#pilu)"' if uth else ' marker-end="url(#pil)"') if rettet else ""
        if bue:
            ut.append('<path d="M%.1f,%.1f Q%.1f,%.1f %.1f,%.1f" fill="none" stroke="%s" stroke-width="%s"%s/>' % (sx, sy, mx, my, ex, ey, farge, tykk, mark))
            lx, ly = (ux + vx) / 2 + px * bue * 0.5, (uy + vy) / 2 + py * bue * 0.5
        else:
            ut.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%s"%s/>' % (sx, sy, ex, ey, farge, tykk, mark))
            lx, ly = (ux + vx) / 2, (uy + vy) / 2
        if vekt:
            ox, oy = (px * 7, py * 7) if not bue else (px * 5 * (1 if bue > 0 else -1), py * 5 * (1 if bue > 0 else -1))
            ut.append('<text x="%.1f" y="%.1f" font-family="Calibri, sans-serif" font-size="10" text-anchor="middle" dominant-baseline="central" fill="%s"%s>%s</text>'
                      % (lx + ox, ly + oy, "#8a3a1f" if uth else "#1f4e8a", ' font-weight="bold"', html.escape(vekt)))
    for navn, (x, y) in noder.items():
        ut.append('<circle cx="%.1f" cy="%.1f" r="%s" fill="#f5f8fc" stroke="#2b5797" stroke-width="1.2"/>' % (x, y, R))
        ut.append('<text x="%.1f" y="%.1f" font-family="Calibri, sans-serif" font-size="11" font-weight="bold" text-anchor="middle" dominant-baseline="central" fill="#111">%s</text>' % (x, y, html.escape(navn)))
    ut.append("</svg>")
    return "".join(ut)


def ekspander(s):
    return re.sub(r'<graf ((?:[^>"]|"[^"]*")*)></graf>', lambda m: graf_svg(m.group(1)), s)


STIKK = re.compile(r'<i class="sk" data-k="([^"]+)"></i>')


def sett_sammen(liste):
    deler, stikk = [], []
    for fil, d, kort in liste:
        s = ekspander(les(fil + ".html"))
        if not s.strip():
            s = '<h2 id="%s-mangler">%s (kommer)</h2>' % (fil, html.escape(kort))

        def sett(m):
            ider = []
            for k in STIKK.findall(m.group(0)):
                ider.append("QQK%dQQ" % len(stikk))
                stikk.append(k)
            return '<span class="mk">%s</span>' % " ".join(ider)
        s = re.sub(r'(?:<i class="sk" data-k="[^"]+"></i>\s*)+', sett, s)
        s = re.sub(r'(<table class="(?:fast|mini)[^"]*"[^>]*>\s*)<tr>(.*?)</tr>', lambda m: m.group(1) + '<thead><tr>' + m.group(2) + '</tr></thead>', s, flags=re.S)
        s = re.sub(r'(<h2[^>]*\bid="([^"]+)"[^>]*>)', lambda m: m.group(1) + '<span class="mk">QQ%sQQ</span>' % m.group(2).replace("-", ""), s, count=1)
        deler.append('<section class="opp d%d" style="page: %s">\n<p class="delmerke">%s</p>\n%s\n</section>' % (d, fil, DELER[d][0], s))
    return "\n".join(deler), stikk


def ids(liste):
    res = []
    for fil, d, kort in liste:
        m = re.search(r'<h2[^>]*\bid="([^"]+)"', les(fil + ".html"))
        res.append(m.group(1) if m else fil + "-mangler")
    return res


def finn_sider(pdf, hids):
    s_h, s_k = {}, {}
    for i, txt in enumerate(sider(pdf), start=1):
        for hid in hids:
            if ("QQ%sQQ" % hid.replace("-", "")) in txt and hid not in s_h:
                s_h[hid] = i
        for k in re.findall(r"QQK(\d+)QQ", txt):
            s_k.setdefault(int(k), i)
    return s_h, s_k


NORSK = "abcdefghijklmnopqrstuvwxyzæøå"


def sorteringsnokkel(ord_):
    w = re.sub(r"^[«»\"'(]+", "", ord_.lower())
    return [(1, NORSK.index(c)) if c in NORSK else (0, ord(c)) if c.isdigit() else (2, ord(c)) for c in w]


def forbokstav(ord_):
    c = re.sub(r"^[«»\"'(]+", "", ord_).lower()[:1]
    if c.isdigit():
        return "0–9"
    return c.upper() if c in NORSK else "Tegn"


def register_html(stikk, s_k):
    sam = {}
    for i, k in enumerate(stikk):
        sam.setdefault(k, set())
        if i in s_k:
            sam[k].add(s_k[i])
    rader, forrige = [], None
    for k in sorted(sam, key=sorteringsnokkel):
        b = forbokstav(k)
        if b != forrige:
            rader.append('<div class="bokstav">%s</div>' % b)
            forrige = b
        ps = sorted(sam[k])
        deler, i = [], 0
        while i < len(ps):
            j = i
            while j + 1 < len(ps) and ps[j + 1] == ps[j] + 1:
                j += 1
            deler.append(str(ps[i]) if i == j else "%d–%d" % (ps[i], ps[j]))
            i = j + 1
        rader.append('<div><span class="t">%s</span><span class="p">%s</span></div>' % (k, ", ".join(deler) or "?"))
    return ('<section class="register">\n<h2 id="register"><span class="mk">QQregisterQQ</span>Stikkordregister</h2>\n'
            '<p class="liten">Sidetallene viser til dette heftet. Første side i hvert oppslag står også på forsiden.</p>\n'
            '<div class="reg">\n' + "\n".join(rader) + "\n</div>\n</section>")


def bygg(liste, forside, ut_html, ut_pdf, med_register=True):
    os.makedirs(os.path.dirname(ut_html), exist_ok=True)
    mal = les("mal.html").replace("/*@PAGES@*/", css_sider(liste))
    body, stikk = sett_sammen(liste)
    hids = ids(liste) + (["register"] if med_register else [])
    s_h, s_k = {}, {}
    for runde in range(5):
        fs = forside
        for hid, nr in s_h.items():
            fs = fs.replace("{{s:%s}}" % hid, str(nr))
        fs = re.sub(r"\{\{s:[^}]+\}\}", "?", fs)
        reg = register_html(stikk, s_k) if med_register else ""
        s = mal.replace("<!--FORSIDE-->", fs).replace("<!--OPPSLAG-->", body).replace("<!--REGISTER-->", reg)
        open(ut_html, "w", encoding="utf-8").write(s)
        render(ut_html, ut_pdf)
        n_h, n_k = finn_sider(ut_pdf, hids)
        print("runde", runde, "sider:", len(sider(ut_pdf)) - 1)
        if n_h == s_h and n_k == s_k:
            break
        s_h, s_k = n_h, n_k
    print("Oppslag:", [(h, s_h.get(h)) for h in hids])
    mangler = [stikk[i] for i in range(len(stikk)) if i not in s_k]
    if mangler:
        print("Stikkord uten side:", mangler)
    return s_h, s_k


def rydd_profiler():
    """pdf.cjs sletter Chrome-profilen sin, men Windows slipper filene av og til først etter noen sekunder.
    Prøv igjen her i opptil 30 s, så det ikke blir liggende hefte2010-cdp-mapper i %TEMP%."""
    import glob
    import shutil
    import time
    for _ in range(30):
        rest = glob.glob(os.path.join(tempfile.gettempdir(), "hefte2010-cdp-*"))
        for d in rest:
            shutil.rmtree(d, ignore_errors=True)
        if not glob.glob(os.path.join(tempfile.gettempdir(), "hefte2010-cdp-*")):
            return
        time.sleep(1)
    print("Advarsel: fikk ikke slettet", rest)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) > 1 and sys.argv[1] == "--preview":
        navn = sys.argv[2].split(",")
        liste = [x for x in OPPSLAG if x[0] in navn]
        pdf = os.path.abspath(sys.argv[3])
        h = os.path.join(tempfile.gettempdir(), "hefte2010", "_preview_%s.html" % "_".join(navn))
        bygg(liste, "", h, pdf, med_register=False)
    else:
        bygg(OPPSLAG, les("forside.html"), UT_HTML, UT_PDF)
    rydd_profiler()
