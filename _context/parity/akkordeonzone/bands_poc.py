import sys, re, urllib.request
for p in sys.argv[1].split(","):
    s = urllib.request.urlopen("http://127.0.0.1:3587/" + p + "/").read().decode("utf-8")
    print("==", p)
    for m in re.finditer(r'<section[^>]*data-variant="band"[^>]*>(.{0,1200})', s, re.S):
        t = m.group(0)
        cls = re.search(r'class="([^"]*)"', t).group(1)
        ex = "excl" if ("192 512" in t or "exclamation" in t) else "-"
        print("  ", cls, ex, re.sub("<[^>]+>", "", t)[:70].strip())
