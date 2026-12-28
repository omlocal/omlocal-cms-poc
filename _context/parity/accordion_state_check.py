# -*- coding: utf-8 -*-
"""Akkordeon-Startzustand + Smoke-Kurzcheck ueber alle Feature-/Use-Cases-Detailseiten."""
import os, sys
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3191"
SLUGS = [
    "features/announcements", "features/monitoring-reporting", "features/local-ads",
    "features/local-listing-management", "features/local-pages", "features/storefinder",
    "features/reputation-management",
    "use-cases/customer-service", "use-cases/filial-marketing",
    "use-cases/news-angebotskommunikation", "use-cases/brand-management",
    "use-cases/local-recruiting",
]
JS = "() => { const d=[...document.querySelectorAll('details')]; return {n:d.length, open:d.filter(x=>x.hasAttribute('open')).length, h:document.documentElement.scrollHeight, ov:document.documentElement.scrollWidth>document.documentElement.clientWidth+1, h1:document.querySelectorAll('h1').length}; }"

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for w, h in [(1440, 900), (390, 844)]:
        ctx = br.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        for s in SLUGS:
            pg.goto(f"{BASE}/{s}/", wait_until="load", timeout=60000)
            pg.wait_for_timeout(400)
            d = pg.evaluate(JS)
            print(f"{w:4d} /{s}/  h={d['h']}  acc={d['open']}/{d['n']}  h1={d['h1']}  overflow={d['ov']}")
        ctx.close()
    br.close()
