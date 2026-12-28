# -*- coding: utf-8 -*-
"""Prueft die natuerliche Kartenhoehe der Hub-Karten mobil, wenn height:auto gesetzt wird."""
import json
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3233"
PATHS = ["/services/", "/use-cases/", "/branchen/", "/features/"]
JS = r"""() => {
  const cards = [...document.querySelectorAll('[data-block="cards"] li')];
  const before = cards.map(c => Math.round(c.getBoundingClientRect().height));
  cards.forEach(c => { c.style.height = 'auto'; });
  const after = cards.map(c => Math.round(c.getBoundingClientRect().height));
  const caps = cards.map(c => { const f = c.querySelector('figcaption'); return f ? Math.round(f.getBoundingClientRect().height) : null; });
  const titles = cards.map(c => (c.querySelector('a')||{}).innerText);
  return {count: cards.length, before, after, caps, titles};
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe")
    for path in PATHS:
        ctx = b.new_context(viewport={"width": 390, "height": 844})
        pg = ctx.new_page()
        pg.goto(BASE.rstrip("/") + path, wait_until="load", timeout=60000)
        pg.wait_for_timeout(800)
        print(path, json.dumps(pg.evaluate(JS), ensure_ascii=False))
        ctx.close()
    b.close()
