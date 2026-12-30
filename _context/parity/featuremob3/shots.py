"""Fullpage-Screenshots 390 (Fazit-Ausschnitt + Vollseite) Original vs POC. python shots.py TAG [W]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
CH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
tag = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
sides = sys.argv[3].split(",") if len(sys.argv) > 3 else ["orig", "poc"]
PAGES = ["local-pages", "local-ads", "reputation-management", "storefinder", "monitoring-reporting"]
out = Path(__file__).parent / "shots"; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    for side in sides:
        base = {"orig": "https://omlocal.de", "poc": "http://localhost:3512"}[side]
        pg = b.new_page(viewport={"width": W, "height": 844})
        for s in PAGES:
            pg.goto(f"{base}/features/{s}/", wait_until="networkidle", timeout=90000)
            for sel in ["button:has-text('Alle akzeptieren')", "button:has-text('Akzeptieren')"]:
                try:
                    bt = pg.locator(sel).first
                    if bt.is_visible(timeout=300): bt.click(timeout=1500); break
                except Exception: pass
            pg.add_style_tag(content="[id*=cookie i],[class*=borlabs i],#BorlabsCookieBox{display:none!important}")
            pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}")
            pg.wait_for_timeout(800)
            pg.screenshot(path=str(out / f"{tag}-{side}-{s}-{W}.png"), full_page=True)
        pg.close()
print("ok")
