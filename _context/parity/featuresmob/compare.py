"""Vergleich Sektionshoehen Original-Mirror vs POC."""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]


def orig_secs(v):
    bs = [b for b in v["blocks"] if b["h"] > 0]
    # Duplikate/Nesting entfernen: gleiche (y,h) wie ein Vorfahre
    out = []
    for b in bs:
        if any(o["y"] == b["y"] and o["h"] == b["h"] for o in out):
            continue
        out.append(b)
    return out


def role_orig(b, i, n):
    t = (b["txt"] or "").lower()
    if i == 0 and b["h"] <= 120:
        return "Header"
    if "erfolgreiches local marketing" in t:
        return "LogoLeiste"
    if "was sind" in t or b["bg"] == "rgb(41, 41, 41)" and b["h"] < 800 and "jetzt demo" not in t and "mit im pott" not in t:
        return "InfoBox"
    if "fazit" in t:
        return "CTA"
    if "jetzt demo-termin" in t or "features local listing" in t or "mit im pott" in t:
        return "Footer"
    if "vorteile" in t:
        return "Split-Vorteile"
    if "wie omlocal" in t:
        return "Split-Wie"
    if b["y"] < 1200 and "local" in t:
        return "Hero"
    return "Split-Text"


def poc_secs(v):
    bs = [b for b in v["blocks"] if b["h"] > 0]
    f = v.get("footer")
    return bs, f


def role_poc(b):
    blk = b["block"]
    if blk == "hero":
        return "Hero"
    if blk == "logoStrip":
        return "LogoLeiste"
    if blk == "infoBox":
        return "InfoBox"
    if blk == "ctaBanner":
        return "CTA"
    return blk


o = json.load(open(os.path.join(HERE, "orig_measure.json"), encoding="utf-8"))
p = json.load(open(os.path.join(HERE, "poc_measure.json"), encoding="utf-8"))

for w in (390, 1440):
    print(f"\n######## {w}")
    for slug in PAGES:
        k = f"{slug}@{w}"
        os_ = orig_secs(o[k])
        # Footer zusammenfassen (alle Sektionen ab 'Jetzt Demo-Termin')
        o_rows = []
        for i, b in enumerate(os_):
            r = role_orig(b, i, len(os_))
            o_rows.append((r, b["y"], b["h"], b["bg"]))
        # merge consecutive Footer
        merged = []
        for r in o_rows:
            if merged and r[0] == "Footer" and merged[-1][0] == "Footer":
                merged[-1] = ("Footer", merged[-1][1], merged[-1][2] + r[2], merged[-1][3])
            else:
                merged.append(r)
        pbs, pf = poc_secs(p[k])
        p_rows = []
        for b in pbs:
            p_rows.append((role_poc(b), b["y"], b["h"], b["bg"]))
        p_rows.append(("Footer", pf["y"], pf["h"], pf["bg"]))

        print(f"\n== {slug}  origSH={o[k]['sh']}  pocSH={p[k]['sh']}  Δ={p[k]['sh']-o[k]['sh']}")
        po = {r[0]: r for r in merged}
        pp = {r[0]: r for r in p_rows}
        keys = []
        for r in merged:
            if r[0] not in keys:
                keys.append(r[0])
        for r in p_rows:
            if r[0] not in keys:
                keys.append(r[0])
        for kk in keys:
            a = po.get(kk)
            b = pp.get(kk)
            if a and b:
                print(f"   {kk:16s} orig y={a[1]:5d} h={a[2]:5d} | poc y={b[1]:5d} h={b[2]:5d} | Δh={b[2]-a[2]:+5d}")
            elif a:
                print(f"   {kk:16s} orig y={a[1]:5d} h={a[2]:5d} | poc  ---")
            else:
                print(f"   {kk:16s} orig --- | poc y={b[1]:5d} h={b[2]:5d}")
