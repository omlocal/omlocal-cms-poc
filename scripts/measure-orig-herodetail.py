# -*- coding: utf-8 -*-
"""Messung ORIGINAL (omlocal.de live): Hero-Geometrie der Detailseiten fuer Fix-Lane HERO-GEOMETRIE DETAILSEITEN.

Aufruf: python scripts/measure-orig-herodetail.py
Schreibt _context/parity/orig-detail-1440.json und orig-detail-390.json.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "https://omlocal.de"
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)

SLUGS = [
    "branchen/apotheken",
    "branchen/spa-und-beauty-services",
    "features/local-ads",
    "features/storefinder",
    "use-cases/brand-management",
    "use-cases/news-angebotskommunikation",
    "services/local-seo",
    "pricing",
    "pricing-rechner",
    "ueber-uns",
    "branchen",
    "use-cases",
]
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]


def chromium_path():
    env = os.environ.get("PLAYWRIGHT_CHROMIUM")
    if env and os.path.exists(env):
        return env
    root = os.path.join(os.path.expanduser("~"), "AppData", "Local", "ms-playwright")
    cands = []
    for d in sorted(os.listdir(root), reverse=True):
        for rel in (
            os.path.join("chrome-win64", "chrome.exe"),
            os.path.join("chrome-win", "chrome.exe"),
            os.path.join("chrome-headless-shell-win64", "chrome-headless-shell.exe"),
        ):
            p = os.path.join(root, d, rel)
            if os.path.exists(p):
                cands.append(p)
    return cands[0] if cands else None


JS = r"""
() => {
  const R = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      x: Math.round(r.x), y: Math.round(r.y + scrollY),
      w: Math.round(r.width), h: Math.round(r.height),
      padding: cs.padding, margin: cs.margin,
      maxWidth: cs.maxWidth, borderRadius: cs.borderRadius,
      display: cs.display, gridTemplateColumns: cs.gridTemplateColumns,
      justifyContent: cs.justifyContent, textAlign: cs.textAlign,
      bg: cs.backgroundImage.slice(0, 90),
    };
  };
  const h1 = document.querySelector('h1');
  // Hero-Container: Theme-Builder 21e02e0 ODER Template 2272 (58df9dab) ODER anderer e-parent mit h1
  const hero = document.querySelector('.elementor-element-21e02e0')
    || document.querySelector('.elementor-element-58df9dab')
    || (h1 ? h1.closest('.e-parent') : null);
  const heroR = R(hero);
  // Zeile (3f2a91d) bzw. .e-con-inner des boxed Heros
  const row = hero ? (hero.querySelector('.elementor-element-3f2a91d') || hero.querySelector('.e-con-inner')) : null;
  const copy = hero ? (hero.querySelector('.elementor-element-d34f159') || (h1 ? h1.closest('.e-child') : null)) : null;
  const img = hero ? hero.querySelector('img') : null;
  const imgWrap = img ? img.closest('.e-child') : null;
  const cta = hero ? hero.querySelector('a.elementor-button, .elementor-button-link, a[href*="terminbuchen"]') : null;
  const sub = hero && h1 ? (() => { const w = h1.closest('.elementor-widget'); return w ? w.parentElement.querySelector('.elementor-widget-text-editor') : null })() : null;
  const h1cs = h1 ? getComputedStyle(h1) : null;
  return {
    heroId: hero ? (hero.getAttribute('data-id') || hero.className) : null,
    hero: heroR,
    row: R(row),
    copy: R(copy),
    h1: h1 ? Object.assign(R(h1), {
      text: h1.textContent.trim().slice(0, 60),
      fontSize: h1cs.fontSize, lineHeight: h1cs.lineHeight, fontWeight: h1cs.fontWeight, color: h1cs.color,
      rects: h1.getClientRects().length,
    }) : null,
    sub: R(sub),
    img: img ? Object.assign(R(img), { src: (img.currentSrc || img.src).split('/').pop(), natural: img.naturalWidth + 'x' + img.naturalHeight }) : null,
    imgWrap: R(imgWrap),
    cta: R(cta),
    docHeight: document.documentElement.scrollHeight,
    h1Count: document.querySelectorAll('h1').length,
  };
}
"""


def main():
    exe = chromium_path()
    out = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for vname, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            res = {}
            for slug in SLUGS:
                page = ctx.new_page()
                page.goto(f"{BASE}/{slug}/", wait_until="networkidle", timeout=60000)
                page.wait_for_timeout(600)
                try:
                    btn = page.query_selector('[data-consent-action="all"], #cookie-accept, .cc-accept')
                    if btn and btn.is_visible():
                        btn.click()
                        page.wait_for_timeout(300)
                except Exception:
                    pass
                res[slug] = page.evaluate(JS)
                page.close()
            ctx.close()
            out[vname] = res
        browser.close()
    for vname in out:
        path = os.path.join(REPO, "_context", "parity", f"orig-detail-{vname.split('e')[0] if False else ('1440' if vname == 'desktop' else '390')}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(out[vname], f, ensure_ascii=False, indent=1)
        print("===", vname, path)
        for slug, m in out[vname].items():
            print(slug, "hero", m["heroId"], "h", m["hero"] and m["hero"]["h"],
                  "pad", m["hero"] and m["hero"]["padding"],
                  "| row", m["row"] and (m["row"]["w"], m["row"]["h"], m["row"]["margin"]),
                  "| h1 x/y", m["h1"] and (m["h1"]["x"], m["h1"]["y"], m["h1"]["w"], m["h1"]["h"], m["h1"]["fontSize"]),
                  "| copy", m["copy"] and (m["copy"]["x"], m["copy"]["w"], m["copy"]["padding"]),
                  "| img", m["img"] and (m["img"]["x"], m["img"]["y"], m["img"]["w"], m["img"]["h"], m["img"]["borderRadius"], m["img"]["maxWidth"]),
                  "| cta", m["cta"] and (m["cta"]["x"], m["cta"]["y"], m["cta"]["w"], m["cta"]["h"]))


if __name__ == "__main__":
    main()
