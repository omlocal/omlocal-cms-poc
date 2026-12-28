"""Original-Mirror fuer /services/ und /services/implementierung/ bauen.

Quelle:  _context/original-snapshot/html/*.html  (Wayback)
CSS:     Original-Bundle der Seite, per r.jina.ai geholt (bereits im Scratch: impl.css / hub.css)
Bilder:  ueber imgproxy /unsafe/plain/ (omlocal.de ist vom Host nicht erreichbar)
Font:    Hanken Grotesk Variable als "hk grotesk" (Shim)
"""
import os, re, shutil, sys

SRC = r"C:/Users/ChristophEhrke/AppData/Local/hermes/cache/scratch/servimpl"
SNAP = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/original-snapshot/html"
FONT = r"C:/Users/ChristophEhrke/omlocal-cms-poc-servimpl/src/fonts/HankenGrotesk-Variable.woff2"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror")
IMGPROXY = "https://yccx1ect9tplpuu5isnbfn3m.coolify-host-0.omx.services/unsafe/plain/"

os.makedirs(os.path.join(OUT, "css"), exist_ok=True)
os.makedirs(os.path.join(OUT, "fonts"), exist_ok=True)
shutil.copy(FONT, os.path.join(OUT, "fonts", "HankenGrotesk-Variable.woff2"))
shutil.copy(os.path.join(SRC, "impl.css"), os.path.join(OUT, "css", "impl.css"))
shutil.copy(os.path.join(SRC, "hub.css"), os.path.join(OUT, "css", "hub.css"))

open(os.path.join(OUT, "shim.css"), "w", encoding="utf-8").write(
    """
@font-face{font-family:'hk grotesk';src:url(fonts/HankenGrotesk-Variable.woff2) format('woff2');font-weight:100 900;font-style:normal;font-display:block}
"""
)

for src, outname, cssfile in [
    ("services__implementierung.html", "implementierung.html", "css/impl.css"),
    ("services.html", "hub.html", "css/hub.css"),
]:
    html = open(os.path.join(SNAP, src), encoding="utf-8", errors="replace").read()

    def repl(m):
        tag = m.group(0)
        if "stylesheet" in tag and "omlocal.de" in tag:
            return re.sub(r'href="[^"]+"', f'href="{cssfile}"', tag)
        return tag

    html = re.sub(r"<link[^>]+>", repl, html)
    # Bilder auf imgproxy umschreiben (absolute + protokollrelative URLs, genau einmal)
    html = re.sub(
        r"(?:https?:)?//omlocal\.de/wp-content/uploads/",
        IMGPROXY + "https://omlocal.de/wp-content/uploads/",
        html,
    )
    if "shim.css" not in html:
        html = html.replace("</head>", '<link rel="stylesheet" href="shim.css"></head>', 1)
    open(os.path.join(OUT, outname), "w", encoding="utf-8").write(html)
    print(outname, len(html))

print(sorted(os.listdir(OUT)))
