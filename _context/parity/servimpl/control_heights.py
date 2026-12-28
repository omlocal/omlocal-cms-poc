"""Kontrollmessung: Seitenhoehen (scrollHeight) einer Liste bei 1440 und 390."""
import json
import sys
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
BASE = "http://127.0.0.1:3223"
PATHS = sys.argv[1:] or [
    "/branchen/apotheken/", "/features/local-ads/", "/services/local-sea/",
    "/services/local-seo/", "/services/individuelle-anpassung/", "/pricing/", "/ueber-uns/", "/use-cases/",
]
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    for vp, wh in [("1440", {"width": 1440, "height": 900}), ("390", {"width": 390, "height": 844})]:
        ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for path in PATHS:
            pg = ctx.new_page()
            pg.goto(BASE + path, wait_until="networkidle", timeout=120000)
            pg.wait_for_timeout(400)
            out[f"{path}@{vp}"] = pg.evaluate("document.documentElement.scrollHeight")
            pg.close()
        ctx.close()
    b.close()
for k, v in out.items():
    print(k, v)
