# -*- coding: utf-8 -*-
"""Misst die Sektionen der Use-Cases-Seiten im POC (1440 + 390) und speichert
Screenshots + JSON. Aufruf: python measure_poc.py <base_url> <out.json> <shots_dir> [--shots]
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3070"
OUT = sys.argv[2] if len(sys.argv) > 2 else "measure.json"
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None

PAGES = [
    "use-cases",
    "use-cases/brand-management",
    "use-cases/customer-service",
    "use-cases/filial-marketing",
    "use-cases/local-recruiting",
    "use-cases/news-angebotskommunikation",
]
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]

JS = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const main = document.querySelector('main') || document.body;
  const blocks = [...main.querySelectorAll('[data-block]')].filter(e => !e.parentElement.closest('[data-block]'));
  const sections = blocks.map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {block: e.dataset.block, group: e.dataset.group || '', feat: e.dataset.feature || '', side: e.dataset.mediaSide || '',
      ...r, bg: s.backgroundColor, pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom,
      cls: (e.className || '').toString().slice(0, 120),
      txt: (e.innerText || '').trim().slice(0, 50).replace(/\s+/g, ' ')};
  });
  const out = {sh: document.documentElement.scrollHeight, sections};
  const footer = document.querySelector('footer');
  if (footer) out.footer = {tag: 'footer', ...rect(footer)};
  const cards = [...main.querySelectorAll('[data-block="cards"] li')];
  if (cards.length) {
    out.cards = cards.map(li => {
      const ls = getComputedStyle(li); const lr = rect(li);
      const img = li.querySelector('img');
      const fig = li.querySelector('figure');
      const cap = li.querySelector('figcaption');
      const a = li.querySelector('a');
      return {...lr, border: ls.border, radius: ls.borderRadius, bg: ls.backgroundColor,
        img: img ? {...rect(img), fit: getComputedStyle(img).objectFit, nat: img.naturalWidth + 'x' + img.naturalHeight} : null,
        cap: cap ? {...rect(cap), pad: getComputedStyle(cap).padding, ta: getComputedStyle(cap).textAlign} : null,
        link: a ? {...rect(a), fs: getComputedStyle(a).fontSize, lh: getComputedStyle(a).lineHeight, fw: getComputedStyle(a).fontWeight, color: getComputedStyle(a).color, ta: getComputedStyle(a).textAlign} : null,
        txt: (a ? a.innerText : '').trim()};
    });
    const grid = main.querySelector('[data-block="cards"] ul');
    if (grid) { const gs = getComputedStyle(grid); out.grid = {...rect(grid), gtc: gs.gridTemplateColumns, gap: gs.gap}; }
  }
  // Unterelemente der Detailseiten
  out.parts = [...main.querySelectorAll('h1,h2,h3,[data-block="split"] img,[data-block="split"] > *, [data-block="iconBoxGrid"], [data-block="accordion"], [data-block="ctaBanner"] a')].slice(0, 80).map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {tag: e.tagName, block: (e.closest('[data-block]') || {}).dataset ? e.closest('[data-block]').dataset.block : '',
      cls: (e.className || '').toString().slice(0, 50), ...r, fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, color: s.color,
      bg: s.backgroundColor, txt: (e.innerText || '').trim().slice(0, 50).replace(/\s+/g, ' ')};
  });
  return out;
}"""


def chromium_path():
    root = os.path.join(os.path.expanduser("~"), "AppData", "Local", "ms-playwright")
    for d in sorted(os.listdir(root), reverse=True):
        for rel in (os.path.join("chrome-win64", "chrome.exe"), os.path.join("chrome-headless-shell-win64", "chrome-headless-shell.exe")):
            p = os.path.join(root, d, rel)
            if os.path.exists(p):
                return p
    return None


res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=chromium_path())
    for vname, w, h in VIEWPORTS:
        ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg = ctx.new_page()
        for slug in PAGES:
            pg.goto(BASE + "/" + slug + "/", wait_until="networkidle", timeout=90000)
            pg.wait_for_timeout(400)
            try:
                btn = pg.query_selector('[data-consent-action="all"]')
                if btn and btn.is_visible():
                    btn.click()
                    pg.wait_for_timeout(200)
            except Exception:
                pass
            # alle Bilder laden
            pg.evaluate("""async () => {
              document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
              await new Promise(r => setTimeout(r, 300));
            }""")
            pg.wait_for_timeout(600)
            data = pg.evaluate(JS)
            res[f"{slug}@{vname}"] = data
            if SHOTS:
                os.makedirs(SHOTS, exist_ok=True)
                fn = os.path.join(SHOTS, f"{slug.replace('/', '-')}-{vname}.png")
                pg.screenshot(path=fn, full_page=True)
            print(slug, vname, data["sh"], flush=True)
        ctx.close()
    br.close()

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
open(OUT, "w", encoding="utf-8").write(json.dumps(res, ensure_ascii=False, indent=1))
print("wrote", OUT)
