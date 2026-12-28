# -*- coding: utf-8 -*-
"""Abstaende in den InfoBox-Baendern auf /services/implementierung/."""
import json
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3233"
JS = r"""() => [...document.querySelectorAll('[data-block="infoBox"]')].map(ib => {
  const head = ib.querySelector('[class*="bandHead"]');
  const p = ib.querySelector('[class*="bandInner"] p');
  const badge = ib.querySelector('[class*="badge"]');
  const r = (e) => e ? e.getBoundingClientRect() : null;
  const hr = r(head), pr = r(p), br = r(badge), ir = r(ib);
  const cs = (e,p) => e ? getComputedStyle(e)[p] : null;
  return {
    title: (ib.querySelector('h2')||{}).innerText,
    bandH: Math.round(ir.height), padTop: cs(ib,'paddingTop'), padBottom: cs(ib,'paddingBottom'),
    innerGap: cs(ib.querySelector('[class*="bandInner"]'),'rowGap'),
    headMarginBottom: cs(head,'marginBottom'),
    headBottomToP: pr ? Math.round(pr.top - hr.bottom) : null,
    badgeToHeadBottom: Math.round(hr.bottom - br.bottom),
    pMarginBottom: cs(p,'marginBottom'),
    lastChildMargin: p ? Math.round(ir.bottom - pr.bottom) : null,
  };
})"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe")
    for w, h in ((1440, 900), (390, 844)):
        ctx = b.new_context(viewport={"width": w, "height": h})
        pg = ctx.new_page()
        pg.goto(BASE.rstrip("/") + "/services/implementierung/", wait_until="load", timeout=60000)
        pg.wait_for_timeout(900)
        print(w, json.dumps(pg.evaluate(JS), indent=1, ensure_ascii=False))
        ctx.close()
    b.close()
