"""Original-Mirror der 7 Feature-Detailseiten bauen.

- HTML aus omlocal-operativ/_context/original-snapshot/html/features__*.html
- Original-CSS-Bundle je Seite per r.jina.ai (Cache in orig_mirror/css/<slug>.css)
- Bilder ueber imgproxy (wie globalmasse/rewrite_imgs.py)
- shim.css: hk-grotesk-Webfont
"""
import os, re, urllib.request

SNAP = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/original-snapshot/html"
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror")
PROXY = "https://yccx1ect9tplpuu5isnbfn3m.coolify-host-0.omx.services/unsafe/rs:fit:1800:0/q:75/plain/https://omlocal.de/wp-content/uploads/"
UPLOADS = re.compile(r'(?<!plain/)(?:https?:)?//omlocal\.de/wp-content/uploads/')

PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]


def fetch_css(url, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000:
        return os.path.getsize(dst)
    import subprocess
    subprocess.run(["curl", "-s", "-m", "240", "-H", "x-respond-with: text",
                    "-o", dst, "https://r.jina.ai/" + url], check=True)
    return os.path.getsize(dst)


os.makedirs(os.path.join(BASE, "css"), exist_ok=True)
for slug in PAGES:
    html = open(os.path.join(SNAP, f"features__{slug}.html"), encoding="utf-8", errors="replace").read()
    m = re.search(r'swift-performance/omlocal\.de/css/([a-f0-9]+\.css)', html)
    cssid = m.group(1)
    cssurl = f"https://omlocal.de/wp-content/cache/swift-performance/omlocal.de/css/{cssid}"
    cssfile = f"css/{slug}.css"
    n = fetch_css(cssurl, os.path.join(BASE, cssfile))
    print(slug, cssid, n)

    def repl(t):
        tag = t.group(0)
        if "stylesheet" in tag and "omlocal.de" in tag:
            return re.sub(r'href="[^"]+"', f'href="{cssfile}"', tag)
        return tag
    html = re.sub(r'<link[^>]+>', repl, html)
    html = UPLOADS.sub(PROXY, html)
    # CSS-interne uploads-URLs (z.B. Hero-Background) ebenfalls auf Proxy
    html = html.replace("</head>", '<link rel="stylesheet" href="shim.css"></head>', 1)
    open(os.path.join(BASE, f"features-{slug}.html"), "w", encoding="utf-8").write(html)
    print("  ->", f"features-{slug}.html", len(html))
