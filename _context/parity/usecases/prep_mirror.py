# -*- coding: utf-8 -*-
"""Baut den Original-Mirror fuer die 6 Use-Cases-Seiten.
HTML aus original-snapshot/html, CSS-Bundles aus lokalen Wayback-Bestaenden
(breakpoints/wb_css; r.jina.ai ist derzeit durch Cloudflare blockiert).
Bilder: lokale POC-Media per /api/media/file/<name> (localhost:3070).
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
MIR = os.path.join(ROOT, "orig_mirror")
os.makedirs(os.path.join(MIR, "css"), exist_ok=True)
SNAP = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/original-snapshot/html"
WB = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/parity/breakpoints/wb_css"
MEDIA = r"C:/Users/ChristophEhrke/omlocal-cms-poc-usecases/media"

# CSS: Hub-Bundle (3087e2f4, enthaelt .elementor-795/.ece6b44) und News-Bundle
# (f0f9705f = exakter Hash des News-Snapshots; alle Detailseiten teilen die Basisregeln).
shutil.copy(os.path.join(WB, "3087e2f4cc5e13cb1e1e806588fa9596.css"), os.path.join(MIR, "css", "hub.css"))
shutil.copy(os.path.join(WB, "f0f9705f4c49a7cd2a514919b29c1c05.css"), os.path.join(MIR, "css", "detail.css"))
# Font aus POC-Build
for cand in [
    r"C:/Users/ChristophEhrke/omlocal-cms-poc-usecases/src/fonts/HankenGrotesk-Variable.woff2",
    r"C:/Users/ChristophEhrke/omlocal-cms-poc-globalmasse/_context/parity/globalmasse/orig_mirror/HankenGrotesk.woff2",
]:
    if os.path.exists(cand):
        shutil.copy(cand, os.path.join(MIR, "HankenGrotesk.woff2"))
        break

SHIM = """/* Mirror-Shim: Loop-Items min-width:0 (fehlt im Bundle), Font, Karten-Layout */
.elementor-loop-container > .e-loop-item { min-width: 0; }
@font-face { font-family: 'hk grotesk'; src: url('HankenGrotesk.woff2') format('woff2'); font-weight: 100 900; font-style: normal; font-display: block; }
@font-face { font-family: 'Hanken Grotesk'; src: url('HankenGrotesk.woff2') format('woff2'); font-weight: 100 900; font-style: normal; font-display: block; }
"""
open(os.path.join(MIR, "shim.css"), "w", encoding="utf-8").write(SHIM)

media_files = set(os.listdir(MEDIA))
IMG_RE = re.compile(r'https?:?//omlocal\.de/wp-content/uploads/([^"\'\s)]+)')


def rewrite_url(m):
    name = m.group(1)
    base = name.split("?")[0].split("/")[-1]
    if base in media_files:
        return "http://localhost:3070/api/media/file/" + base
    return m.group(0)


PAGES = {
    "use-cases": "use-cases.html",
    "use-cases-brand-management": "use-cases__brand-management.html",
    "use-cases-customer-service": "use-cases__customer-service.html",
    "use-cases-filial-marketing": "use-cases__filial-marketing.html",
    "use-cases-local-recruiting": "use-cases__local-recruiting.html",
    "use-cases-news-angebotskommunikation": "use-cases__news-angebotskommunikation.html",
}

for out, src in PAGES.items():
    html = open(os.path.join(SNAP, src), encoding="utf-8", errors="replace").read()
    css = "css/hub.css" if out == "use-cases" else "css/detail.css"
    html = re.sub(r'<link[^>]+rel="stylesheet"[^>]*>', f'<link rel="stylesheet" href="{css}">', html)
    html = html.replace("</head>", '<link rel="stylesheet" href="shim.css"></head>', 1)
    html = IMG_RE.sub(rewrite_url, html)
    open(os.path.join(MIR, out + ".html"), "w", encoding="utf-8").write(html)
    print(out, len(html))
print("done", os.listdir(MIR))
