# -*- coding: utf-8 -*-
"""Smoke nach dem Merge fix/servimpl -> fix/integration.

Misst Hoehen (1440 + 390), h1-Anzahl, Overflow, kaputte Bilder.
Aufruf: python smoke_merge_servimpl.py <base_url> <out.json> [--shots]
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3233"
OUT = sys.argv[2] if len(sys.argv) > 2 else "smoke-servimpl.json"
SHOTS = "--shots" in sys.argv

# (Pfad, erwartete Hoehe 1440, erwartete Hoehe 390 | None)
PAGES = [
    ("/services/implementierung/", 5494, 9517),
    ("/services/", 2404, 3766),
    # kein Integrations-Baseline-Wert in den Merge-Berichten (fix/services-Stand: 4840 / 8447)
    ("/services/local-sea/", None, None),
    ("/features/local-ads/", 5249, 8562),
    ("/use-cases/", 2398, 4190),
    ("/branchen/apotheken/", 8912, 13132),
    ("/ueber-uns/", 4761, 7783),
    ("/", 9087, 14734),
    ("/pricing/", 4605, 7223),
]
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]

JS = r"""() => {
  const de = document.documentElement;
  const imgs = [...document.querySelectorAll('img')];
  const broken = imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src);
  const wide = [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.right > de.clientWidth + 1 || r.left < -1);
  }).slice(0, 10).map(e => e.tagName + '.' + (e.className || '').toString().slice(0, 60) + ' ' + Math.round(e.getBoundingClientRect().right));
  return {
    h: de.scrollHeight,
    scrollW: de.scrollWidth,
    clientW: de.clientWidth,
    overflow: de.scrollWidth > de.clientWidth + 1,
    h1: document.querySelectorAll('h1').length,
    h1text: [...document.querySelectorAll('h1')].map(e => e.innerText.trim().slice(0, 60)),
    imgCount: imgs.length,
    broken,
    wide,
  };
}"""


def main():
    res = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get(
                "PW_CHROMIUM",
                r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe",
            )
        )
        for name, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            for path, exp_d, exp_m in PAGES:
                url = BASE.rstrip("/") + path
                page.goto(url, wait_until="load", timeout=60000)
                page.wait_for_timeout(500)
                page.evaluate("() => document.fonts ? document.fonts.ready : null")
                page.evaluate(
                    """async () => {
                      const imgs = [...document.querySelectorAll('img')];
                      imgs.forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; });
                      await Promise.all(imgs.map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 3000); })));
                    }"""
                )
                page.wait_for_timeout(700)
                data = page.evaluate(JS)
                exp = exp_d if name == "desktop" else exp_m
                data["expected"] = exp
                data["delta"] = None if exp is None else data["h"] - exp
                res.setdefault(path, {})[name] = data
                if SHOTS:
                    slug = path.strip("/").replace("/", "_") or "home"
                    d = os.path.join(os.path.dirname(os.path.abspath(OUT)), "shots-servimpl-merge")
                    os.makedirs(d, exist_ok=True)
                    page.screenshot(path=os.path.join(d, f"{slug}-{name}.png"), full_page=True)
                print(path, name, data["h"], "exp=%s" % exp, "d=%s" % data["delta"],
                      "h1=%d" % data["h1"], "overflow=%s" % data["overflow"],
                      "broken=%d" % len(data["broken"]))
            ctx.close()
        browser.close()
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(res, f, indent=1, ensure_ascii=False)
    print("written", OUT)


if __name__ == "__main__":
    main()
