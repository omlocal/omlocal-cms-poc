# -*- coding: utf-8 -*-
"""Sektionsvergleich: aktueller fix/integration-Build vs. fix/featuresmob-Baseline.
Aufruf: python section_compare_integration.py <base_url>
Schreibt nur stdout; Quelle Baseline = poc_measure.json (fix/featuresmob).
"""
import json, os, sys
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3191"
PAGES = ["local-ads", "reputation-management"]
WIDTHS = [(1440, 900), (390, 844)]

JS_POC = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const wrap = document.querySelector('main .blocks') || document.querySelector('main');
  let secs = [...wrap.children].filter(e => e.getBoundingClientRect().height > 0);
  const secs2 = secs.flatMap(e => (e.getAttribute('data-block') ? [e] : [...e.children].filter(c => c.getBoundingClientRect().height > 0)));
  return {sh: document.documentElement.scrollHeight,
    blocks: secs2.map(e => {
      const s = getComputedStyle(e); const r = rect(e);
      return {block: e.getAttribute('data-block') || e.tagName, ...r, bg: s.backgroundColor,
        pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom,
        txt: (e.innerText||'').trim().slice(0,50).replace(/\s+/g,' ')};
    }),
    footer: (() => { const f = document.querySelector('footer'); if (!f) return null; const r = rect(f); return {...r, txt: (f.innerText||'').trim().slice(0,40).replace(/\s+/g,' ')}; })(),
    header: (() => { const f = document.querySelector('header'); if (!f) return null; return rect(f); })()};
}"""


def main():
    base = json.load(open(os.path.join(HERE, "poc_measure.json"), encoding="utf-8"))
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=EXE)
        for slug in PAGES:
            for (w, h) in WIDTHS:
                ctx = br.new_context(viewport={"width": w, "height": h})
                pg = ctx.new_page()

                def _route(route):
                    u = route.request.url
                    if u.startswith(BASE) or u.startswith("data:"):
                        route.continue_()
                    else:
                        route.abort()

                pg.route("**/*", _route)
                pg.goto(f"{BASE}/features/{slug}/", wait_until="domcontentloaded", timeout=90000)
                pg.wait_for_timeout(1200)
                total = pg.evaluate("document.documentElement.scrollHeight")
                y = 0
                while y < total:
                    pg.evaluate(f"window.scrollTo(0, {y})")
                    pg.wait_for_timeout(300)
                    y += 600
                    total = pg.evaluate("document.documentElement.scrollHeight")
                pg.wait_for_timeout(800)
                for _ in range(40):
                    if pg.evaluate("() => [...document.images].filter(i => !i.complete).length") == 0:
                        break
                    pg.wait_for_timeout(500)
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(400)
                cur = pg.evaluate(JS_POC)
                old = base[f"{slug}@{w}"]
                print(f"\n=== {slug}@{w}  now sh={cur['sh']}  baseline sh={old['sh']}  d={cur['sh']-old['sh']}")
                print(f"    header now={cur.get('header')}   footer now={cur.get('footer')}")
                print(f"    footer old={ {k: old.get('footer', {}).get(k) for k in ('y','h')} if old.get('footer') else None}")
                nb, ob = cur["blocks"], old["blocks"]
                for i in range(max(len(nb), len(ob))):
                    a = nb[i] if i < len(nb) else None
                    b = ob[i] if i < len(ob) else None
                    if a and b and abs(a["h"] - b["h"]) <= 1 and abs(a["y"] - b["y"]) <= 1:
                        continue
                    print("   ", i, (b or {}).get("block"), "old", (b or {}).get("h"), (b or {}).get("y"),
                          "-> now", (a or {}).get("h"), (a or {}).get("y"),
                          "|", (a or {}).get("txt", "")[:40])
                ctx.close()
        br.close()


if __name__ == "__main__":
    main()
