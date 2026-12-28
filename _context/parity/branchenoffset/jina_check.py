"""Pixelvergleich gegen orig-jina: v5-POC-Shot (vorher) vs. neuer Fullpage-Shot (nachher).
Kennzahl wie visual_diff: Anteil abweichender Pixel (|d|>32 in einem Kanal) je 40-px-Band, Mittel + Hoehe."""
import sys, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
V5 = "C:/Users/ChristophEhrke/omlocal-operativ/_context/visualdiff/shots/integration-2026-12-28-v5/"
OUT = "C:/Users/ChristophEhrke/AppData/Local/hermes/cache/scratch/"
SLUGS = sys.argv[1:] or ["apotheken", "zahnaerzte", "fachhandel"]

def score(a, b):
    h = min(a.shape[0], b.shape[0]); w = min(a.shape[1], b.shape[1])
    d = (np.abs(a[:h, :w].astype(int) - b[:h, :w].astype(int)).max(axis=2) > 32)
    bands = [d[y:y + 40].mean() * 100 for y in range(0, h, 40)]
    return round(float(np.mean(bands)), 2), round(float(np.max(bands)), 1)

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for slug in SLUGS:
        for vp, (w, hh) in [("desktop", (1440, 900)), ("mobile", (390, 844))]:
            ctx = br.new_context(viewport={"width": w, "height": hh}); pg = ctx.new_page()
            pg.goto(f"http://127.0.0.1:3311/branchen/{slug}/", wait_until="load", timeout=60000); pg.wait_for_timeout(800)
            # Consent-Overlay (fixed, erste 900 px) wie visual_diff.py wegklicken
            if pg.evaluate("!!document.querySelector('[data-consent-action=\"all\"]')"):
                pg.evaluate("document.querySelector('[data-consent-action=\"all\"]').click()"); pg.wait_for_timeout(400)
            H = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, H, 700): pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(60)
            pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(500)
            path = f"{OUT}bo-{slug}-{vp}.png"; pg.screenshot(path=path, full_page=True); ctx.close()
            o = np.asarray(Image.open(f"{V5}branchen-{slug}-orig-{vp}.png").convert("RGB"))
            b = np.asarray(Image.open(f"{V5}branchen-{slug}-poc-{vp}.png").convert("RGB"))
            a = np.asarray(Image.open(path).convert("RGB"))
            print(f"{slug:12s} {vp:7s} H orig {o.shape[0]} v5 {b.shape[0]} neu {a.shape[0]} | band-mean/max v5 {score(o, b)} neu {score(o, a)}")
    br.close()
