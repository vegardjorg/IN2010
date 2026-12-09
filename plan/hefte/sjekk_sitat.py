"""Sjekker at alle sitater i oppslagene står ordrett i kilden.

Et sitat skrives som <q data-k="in2010-h2023-sensorveiledning">…</q>, der data-k er navnet på en PDF i
kilder/eksamener (uten .pdf). Kildene er UiO-materiale og ligger utenfor git. Skriptet leter i
<repo>/kilder/eksamener, så i miljøvariabelen IN2010_KILDER, så i hovedtreet C:/prosjekter/Eksamen/2010/kilder/eksamener.
Mellomrom, linjeskift og orddeling med bindestrek på linjeslutt regnes ikke med.
Bruk: python plan/hefte/sjekk_sitat.py
"""
import glob
import html
import os
import re
import subprocess
import sys
import unicodedata

HER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HER))
KANDIDATER = [os.path.join(REPO, "kilder", "eksamener"), os.environ.get("IN2010_KILDER", ""),
              r"C:/prosjekter/Eksamen/2010/kilder/eksamener"]
KILDER = next((k for k in KANDIDATER if k and os.path.isdir(k)), None)


def sq(s):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", s))


_cache = {}


def kildetekst(k):
    if k not in _cache:
        pdf = os.path.join(KILDER, k + ".pdf")
        t = subprocess.run(["pdftotext", "-enc", "UTF-8", pdf, "-"], capture_output=True).stdout.decode("utf-8", "replace")
        _cache[k] = (sq(t), sq(re.sub(r"-\s*\n\s*", "", t)))
    return _cache[k]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if not KILDER:
        print("Fant ikke kilder/eksamener. Sett IN2010_KILDER.")
        return 2
    feil = n = 0
    for f in sorted(glob.glob(os.path.join(HER, "*.html"))):
        s = open(f, encoding="utf-8").read()
        for k, q in re.findall(r'<q data-k="([^"]+)">(.*?)</q>', s, re.S):
            n += 1
            tekst = sq(html.unescape(re.sub(r"<[^>]+>", "", q)))
            a, b = kildetekst(k)
            if tekst not in a and tekst not in b:
                feil += 1
                print("IKKE ORDRETT:", os.path.basename(f), k, "|", html.unescape(re.sub(r"<[^>]+>", "", q)))
    print(n, "sitater sjekket,", feil, "avvik")
    return 1 if feil else 0


if __name__ == "__main__":
    sys.exit(main())
