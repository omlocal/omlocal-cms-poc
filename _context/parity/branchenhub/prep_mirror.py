"""Original-Mirror /branchen/ (Hub): Snapshot-HTML + live CSS-Bundle (b3563e38…, per curl nach orig_mirror/css/hub.css) + imgproxy + shim.css."""
import os, re

SNAP = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/original-snapshot/html/branchen.html"
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror")
PROXY = "https://yccx1ect9tplpuu5isnbfn3m.coolify-host-0.omx.services/unsafe/rs:fit:1800:0/q:75/plain/https://omlocal.de/wp-content/uploads/"
UPLOADS = re.compile(r'(?<!plain/)(?:https?:)?//omlocal\.de/wp-content/uploads/')
html = open(SNAP, encoding="utf-8", errors="replace").read()
html = re.sub(r'<link[^>]+>', lambda t: re.sub(r'href="[^"]+"', 'href="css/hub.css"', t.group(0))
              if "stylesheet" in t.group(0) and "omlocal.de" in t.group(0) else t.group(0), html)
html = UPLOADS.sub(PROXY, html).replace("</head>", '<link rel="stylesheet" href="shim.css"></head>', 1)
open(os.path.join(BASE, "branchen.html"), "w", encoding="utf-8").write(html)
print(len(html))
