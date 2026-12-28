"""Referenz-Baender (orig-jina) klassifizieren und mit POC-Sektionen vergleichen."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]
bands = json.load(open(os.path.join(HERE, "ref_bands.json")))
poc = json.load(open(os.path.join(HERE, "poc_measure.json"), encoding="utf-8"))


def classify(c):
    r, g, b = c
    if max(c) <= 60:
        return "dark"
    if 90 <= r <= 110 and 90 <= g <= 110:
        return "cta"
    if 238 <= r <= 252 and abs(r - g) < 6 and abs(g - b) < 6:
        return "gray"
    if r >= 252 and g >= 252 and b >= 252:
        return "white"
    return "other"


def ref_sections(bs):
    out = []
    for y, h, c in bs:
        k = classify(c)
        if k == "other":
            continue
        if out and out[-1][2] == k and y - (out[-1][0] + out[-1][1]) <= 8:
            out[-1][1] = y + h - out[-1][0]
        else:
            out.append([y, h, k])
    return [s for s in out if s[1] >= 60]


for w in (390, 1440):
    print(f"\n######## {w}")
    for slug in PAGES:
        k = f"{slug}@{w}"
        ref = ref_sections(bands[k])
        print(f"\n== {slug}  refSH={bands[k][-1][0]+bands[k][-1][1]}  pocSH={poc[k]['sh']}")
        print("  REF:  " + " ".join(f"{y}+{h}{'(%s)' % t[:2]}" for y, h, t in ref))
        pb = []
        for b in poc[k]["blocks"]:
            pb.append(f"{b['y']}+{b['h']}({b['block'][:4]})")
        f = poc[k]["footer"]
        pb.append(f"{f['y']}+{f['h']}(foot)")
        print("  POC:  " + " ".join(pb))
