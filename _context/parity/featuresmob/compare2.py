"""Vergleich nach festen Rollen (Anker: LogoLeiste, InfoBox, CTA, Footer)."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]


def orig_secs(v):
    bs = [b for b in v["blocks"] if b["h"] > 0]
    out = []
    for b in bs:
        if any(o["y"] == b["y"] and o["h"] == b["h"] for o in out):
            continue
        out.append(b)
    return [b for b in out if b["y"] > 0 or b["h"] > 120]  # headerleiste weg


def poc_secs(v):
    return [b for b in v["blocks"] if b["h"] > 0]


def summarize_orig(v):
    secs = orig_secs(v)
    hero = secs[0]
    logo = next(b for b in secs if "erfolgreiches local marketing" in (b["txt"] or "").lower())
    info = next(b for b in secs if b["bg"] == "rgb(41, 41, 41)" and b["h"] > 300 and b["y"] < 3000 and b is not logo and "jetzt demo" not in (b["txt"] or "").lower())
    cta = next(b for b in secs if b["bg"] in ("rgb(102, 102, 102)",) or "fazit" in (b["txt"] or "").lower())
    footer = [b for b in secs if b["y"] >= cta["y"] + cta["h"] - 2]
    mids = [b for b in secs if b["y"] >= info["y"] + info["h"] - 2 and b["y"] + b["h"] <= cta["y"] + 2]
    return dict(hero=hero, logo=logo, info=info, mids=mids, cta=cta,
                footer_h=sum(b["h"] for b in footer), footer_y=footer[0]["y"], sh=v["sh"])


def summarize_poc(v):
    secs = poc_secs(v)
    hero = secs[0]
    logo = next(b for b in secs if b["block"] == "logoStrip")
    info = next(b for b in secs if b["block"] == "infoBox")
    cta = next(b for b in secs if b["block"] == "ctaBanner")
    f = v["footer"]
    mids = [b for b in secs if b["y"] >= info["y"] + info["h"] - 2 and b["y"] + b["h"] <= cta["y"] + 2]
    return dict(hero=hero, logo=logo, info=info, mids=mids, cta=cta,
                footer_h=f["h"], footer_y=f["y"], sh=v["sh"])


o = json.load(open(os.path.join(HERE, "orig_measure.json"), encoding="utf-8"))
p = json.load(open(os.path.join(HERE, "poc_measure.json"), encoding="utf-8"))

for w in (390, 1440):
    print(f"\n######## {w}")
    print(f"{'Seite':26s} {'Hero':>12s} {'Logo':>12s} {'InfoBox':>13s} {'Mitte':>13s} {'CTA':>12s} {'Footer':>13s} {'SH':>13s}")
    for slug in PAGES:
        k = f"{slug}@{w}"
        a = summarize_orig(o[k])
        b = summarize_poc(p[k])

        def mid(s):
            if not s["mids"]:
                return 0, 0
            return (s["mids"][0]["y"], s["mids"][-1]["y"] + s["mids"][-1]["h"] - s["mids"][0]["y"])

        def cell(x, y, unit=1):
            return f"{x}{unit}/{y}{unit} ({y-x:+d})"

        print(f"{slug:26s} "
              f"{a['hero']['h']:5d}/{b['hero']['h']:5d}({b['hero']['h']-a['hero']['h']:+4d}) "
              f"{a['logo']['h']:5d}/{b['logo']['h']:5d}({b['logo']['h']-a['logo']['h']:+4d}) "
              f"{a['info']['h']:5d}/{b['info']['h']:5d}({b['info']['h']-a['info']['h']:+4d}) "
              f"{mid(a)[1]:5d}/{mid(b)[1]:5d}({mid(b)[1]-mid(a)[1]:+4d}) "
              f"{a['cta']['h']:5d}/{b['cta']['h']:5d}({b['cta']['h']-a['cta']['h']:+4d}) "
              f"{a['footer_h']:5d}/{b['footer_h']:5d}({b['footer_h']-a['footer_h']:+4d}) "
              f"{a['sh']:5d}/{b['sh']:5d}({b['sh']-a['sh']:+4d})")
