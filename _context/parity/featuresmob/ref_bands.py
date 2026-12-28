"""Detektiert Hintergrund-Baender in den orig-jina-Referenzbildern."""
import sys, json
from PIL import Image
import numpy as np

PATH = r"C:/Users/ChristophEhrke/omlocal-operativ/_context/abnahme/orig-jina"
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]


def bands(file, width):
    im = Image.open(file).convert("RGB")
    a = np.asarray(im).astype(int)
    # Spalten links/rechts (Rand, 5 px) als Hintergrundprobe
    strip = np.concatenate([a[:, 2:8, :], a[:, -8:-2, :]], axis=1).mean(axis=1)
    out = []
    cur = None
    start = 0
    for y in range(a.shape[0]):
        c = tuple(int(v) for v in strip[y])
        key = tuple(round(v / 8) * 8 for v in c)
        if key != cur:
            if cur is not None and y - start >= 12:
                out.append((start, y - start, cur))
            elif out and cur is not None and y - start < 12 and out[-1][1] >= 12:
                pass
            cur = key
            start = y
    out.append((start, a.shape[0] - start, cur))
    # merge short runs < 12 px
    merged = []
    for b in out:
        if merged and b[1] < 12 and abs(b[2][0] - merged[-1][2][0]) < 20:
            s, h, c = merged[-1]
            merged[-1] = (s, h + b[1], c)
        else:
            merged.append(list(b) if False else b)
    return merged


if __name__ == "__main__":
    res = {}
    for slug in PAGES:
        for view, f in [("1440", f"{PATH}/features__{slug}.png"), ("390", f"{PATH}/mobil/features__{slug}.png")]:
            bs = bands(f, int(view))
            res[f"{slug}@{view}"] = [[b[0], b[1], list(b[2])] for b in bs]
            print(f"== {slug}@{view}")
            for y, h, c in bs:
                print(f"   y={y:5d} h={h:5d} rgb={tuple(c)}")
    json.dump(res, open(r"C:/Users/ChristophEhrke/omlocal-cms-poc-featuresmob/_context/parity/featuresmob/ref_bands.json", "w"), indent=1)
