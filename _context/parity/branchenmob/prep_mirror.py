import re, os, urllib.request, shutil

base = r"C:/Users/ChristophEhrke/omlocal-cms-poc-branchenmob/_context/parity/branchenmob/orig_mirror"
snap = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/original-snapshot/html"
os.makedirs(os.path.join(base, "css"), exist_ok=True)

PAGES = [
    ("branchen__apotheken.html", "branchen-apotheken.html", "3e1ab514ab068c35b2abb6272d705c9a", "apotheken.css"),
    ("branchen__zahnaerzte.html", "branchen-zahnaerzte.html", "7a9e5137d9a6e65fb810e14b545fb6ee", "zahnaerzte.css"),
    ("branchen__fachhandel.html", "branchen-fachhandel.html", "b8cb6230576794e8eeb4222b035b02e8", "fachhandel.css"),
    ("branchen__bildungseinrichtungen.html", "branchen-bildungseinrichtungen.html", "d3fc15da6134e5bfed6a227511acd9a7", "bildung.css"),
]


def fetch_css(url, dst):
    req = urllib.request.Request("https://r.jina.ai/" + url, headers={"x-respond-with": "text", "Accept": "text/html", "User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=240) as r:
        t = r.read().decode("utf-8", "replace")
    open(dst, "w", encoding="utf-8").write(t)
    return len(t)


# apotheken bundle already fetched in earlier lane
apo_dst = os.path.join(base, "css", "apotheken.css")
if not os.path.exists(apo_dst) or os.path.getsize(apo_dst) < 1000:
    shutil.copy(r"C:/Users/ChristophEhrke/omlocal-operativ/_context/parity/breakpoints/jina_branchen.css", apo_dst)

for src, outname, hashid, cssfile in PAGES:
    dst = os.path.join(base, "css", cssfile)
    if not os.path.exists(dst) or os.path.getsize(dst) < 1000:
        url = f"https://omlocal.de/wp-content/cache/swift-performance/omlocal.de/css/{hashid}.css"
        print("fetch", cssfile, fetch_css(url, dst))
    else:
        print("have", cssfile, os.path.getsize(dst))

    html = open(os.path.join(snap, src), encoding="utf-8", errors="replace").read()

    def repl(m):
        tag = m.group(0)
        if "stylesheet" in tag and "omlocal.de" in tag:
            return re.sub(r'href="[^"]+"', f'href="css/{cssfile}"', tag)
        return tag
    html = re.sub(r"<link[^>]+>", repl, html)
    html = html.replace("</head>", '<link rel="stylesheet" href="shim.css"></head>', 1)
    open(os.path.join(base, outname), "w", encoding="utf-8").write(html)
    print(outname, len(html))
print(sorted(os.listdir(base)), sorted(os.listdir(os.path.join(base, "css"))))
