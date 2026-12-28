# -*- coding: utf-8 -*-
"""Messung Fix-Lane HERO-GEOMETRIE DETAILSEITEN am POC (next start).

Aufruf: python scripts/verify-fix-herodetail.py [base_url]
Schreibt _context/parity/verify-fix-herodetail.json und Screenshots nach
_context/parity/shots-herodetail/.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3081"
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SHOTS = os.path.join(REPO, "_context", "parity", "shots-herodetail")
os.makedirs(SHOTS, exist_ok=True)

SLUGS = [
    "branchen/apotheken",
    "branchen/spa-und-beauty-services",
    "features/local-ads",
    "features/storefinder",
    "use-cases/brand-management",
    "use-cases/news-angebotskommunikation",
    "services/local-seo",
    "branchen",
    "features",
    "use-cases",
    "",
]
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]

JS = r"""
() => {
  const R = (el, extra) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return Object.assign({
      x: Math.round(r.x), y: Math.round(r.y + scrollY),
      w: Math.round(r.width), h: Math.round(r.height),
      padding: cs.padding, margin: cs.margin,
      maxWidth: cs.maxWidth, borderRadius: cs.borderRadius,
      justifyContent: cs.justifyContent,
    }, extra || {});
  };
  const hero = document.querySelector('[data-block="hero"]');
  const h1 = document.querySelector('h1');
  const img = hero ? hero.querySelector('img') : null;
  const copy = hero ? hero.querySelector('[class*="copy"]') : null;
  const media = hero ? hero.querySelector('[class*="media"]') : null;
  const inner = hero ? hero.querySelector('[class*="inner"]') : null;
  const cta = hero ? hero.querySelector('a') : null;
  const blocks = [...document.querySelectorAll('[data-block]')].map(b => {
    const r = b.getBoundingClientRect();
    return {block: b.getAttribute('data-block'), top: Math.round(r.top + scrollY), h: Math.round(r.height)};
  });
  return {
    title: document.title,
    h1Count: document.querySelectorAll('h1').length,
    h1: h1 ? R(h1, {text: h1.textContent.trim().slice(0, 60), fontSize: getComputedStyle(h1).fontSize, lineHeight: getComputedStyle(h1).lineHeight, color: getComputedStyle(h1).color}) : null,
    hero: hero ? R(hero, {
      variant: hero.getAttribute('data-variant'), tone: hero.getAttribute('data-tone'),
      bg: getComputedStyle(hero).backgroundImage.slice(0, 110),
    }) : null,
    inner: R(inner),
    copy: R(copy),
    media: R(media),
    img: img ? R(img, {src: (img.currentSrc || img.src).split('/').pop().slice(0, 60), radius: getComputedStyle(img).borderRadius}) : null,
    cta: R(cta, {text: cta ? cta.textContent.trim() : ''}),
    blocks,
    docHeight: document.documentElement.scrollHeight,
  };
}
"""


def dismiss_consent(page):
    try:
        btn = page.query_selector('[data-consent-action="all"]')
        if btn and btn.is_visible():
            btn.click()
            page.wait_for_timeout(300)
    except Exception:
        pass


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


def main():
    tag = sys.argv[2] if len(sys.argv) > 2 else ""
    out = {"base": BASE, "pages": {}}
    exe = chromium_path()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for vname, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            for slug in SLUGS:
                key = slug or "home"
                page = ctx.new_page()
                page.goto(f"{BASE}/{slug}/" if slug else f"{BASE}/", wait_until="networkidle", timeout=60000)
                page.wait_for_timeout(400)
                dismiss_consent(page)
                m = page.evaluate(JS)
                shot = os.path.join(SHOTS, f"{vname}-{key.replace('/', '_')}{tag}.png")
                page.screenshot(path=shot, full_page=True)
                m["screenshot"] = shot
                out["pages"].setdefault(key, {})[vname] = m
                page.close()
            ctx.close()
        browser.close()
    jname = "verify-fix-herodetail.json" if not tag else f"verify-fix-herodetail{tag}.json"
    jpath = os.path.join(REPO, "_context", "parity", jname)
    with open(jpath, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    for key, vps in out["pages"].items():
        for vname, m in vps.items():
            print(f"{key:42s} {vname:7s} var={m['hero'] and m['hero']['variant']:6s} "
                  f"hero={m['hero'] and (m['hero']['h'], m['hero']['padding'])} "
                  f"h1=({m['h1'] and m['h1']['x']},{m['h1'] and m['h1']['y']}) "
                  f"img={m['img'] and (m['img']['w'], m['img']['h'], m['img']['x'], m['img']['radius'], m['img']['maxWidth'])} "
                  f"doc={m['docHeight']}")
    print("JSON", jpath)


if __name__ == "__main__":
    main()
