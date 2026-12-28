# -*- coding: utf-8 -*-
"""Messung Fix-Lane HUBS: Seitenkopf + Hoehen + Sektionsfolge der 4 Uebersichtsseiten.

Laeuft gegen einen laufenden next start (Default http://localhost:3067).
Aufruf: python scripts/verify-fix-hubs.py [base_url]
Schreibt _context/parity/verify-fix-hubs.json und Screenshots nach _context/parity/shots-hubs/.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3067"
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SHOTS = os.path.join(REPO, "_context", "parity", "shots-hubs")
os.makedirs(SHOTS, exist_ok=True)

SLUGS = ["branchen", "features", "services", "use-cases"]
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


def dismiss_consent(page):
    try:
        btn = page.query_selector('[data-consent-action="all"]')
        if btn and btn.is_visible():
            btn.click()
            page.wait_for_timeout(300)
    except Exception:
        pass


JS_MEASURE = """
() => {
  const rect = (el) => el ? el.getBoundingClientRect() : null;
  const h1s = [...document.querySelectorAll('h1')].map(h => ({
    text: h.textContent.trim().slice(0,80),
    visible: !!(h.offsetWidth || h.offsetHeight),
    rect: (() => { const r = h.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y+window.scrollY),w:Math.round(r.width),h:Math.round(r.height)} })(),
    fontSize: getComputedStyle(h).fontSize,
    color: getComputedStyle(h).color,
  }));
  const header = document.querySelector('header');
  const hero = document.querySelector('[data-block="hero"]');
  const cs = hero ? getComputedStyle(hero) : null;
  const heroR = hero ? hero.getBoundingClientRect() : null;
  const heroImg = hero ? hero.querySelector('img') : null;
  const heroCta = hero ? hero.querySelector('a') : null;
  const heroCopy = hero ? hero.querySelector('[class*="copy"]') : null;
  const r2 = (el, extra) => el ? Object.assign({x:Math.round(el.getBoundingClientRect().x),y:Math.round(el.getBoundingClientRect().y+scrollY),w:Math.round(el.getBoundingClientRect().width),h:Math.round(el.getBoundingClientRect().height)}, extra||{}) : null;
  const main = document.querySelector('main');
  const blocks = [...document.querySelectorAll('[data-block]')].map(b => {
    const r = b.getBoundingClientRect();
    return {block: b.getAttribute('data-block'), top: Math.round(r.top+window.scrollY), h: Math.round(r.height)};
  });
  const ctaInHero = hero ? [...hero.querySelectorAll('a')].map(a => a.textContent.trim()).filter(Boolean) : [];
  const imgsInHero = hero ? [...hero.querySelectorAll('img')].map(i => ({src:i.currentSrc||i.src, nw:i.naturalWidth})) : [];
  return {
    title: document.title,
    h1Count: document.querySelectorAll('h1').length,
    h1s,
    header: header ? {h: Math.round(header.getBoundingClientRect().height)} : null,
    hero: hero ? {
      top: Math.round(heroR.top+window.scrollY),
      bottom: Math.round(heroR.bottom+window.scrollY),
      height: Math.round(heroR.height),
      bg: cs.backgroundImage.slice(0,120),
      bgColor: cs.backgroundColor,
      color: cs.color,
      variant: hero.getAttribute('data-variant'),
      tone: hero.getAttribute('data-tone'),
      cta: ctaInHero,
      imgs: imgsInHero,
      img: heroImg ? r2(heroImg, {radius: getComputedStyle(heroImg).borderRadius, maxWidth: getComputedStyle(heroImg).maxWidth}) : null,
      ctaRect: heroCta ? r2(heroCta, {fontSize: getComputedStyle(heroCta).fontSize, bg: getComputedStyle(heroCta).backgroundColor}) : null,
      copy: heroCopy ? r2(heroCopy, {paddingLeft: getComputedStyle(heroCopy).paddingLeft}) : null,
    } : null,
    main: main ? {h: Math.round(main.getBoundingClientRect().height)} : null,
    docHeight: document.documentElement.scrollHeight,
    blocks,
  };
}
"""


def main():
    out = {"base": BASE, "pages": {}}
    exe = chromium_path()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        for vname, w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            for slug in SLUGS:
                page = ctx.new_page()
                page.goto(f"{BASE}/{slug}/", wait_until="networkidle")
                dismiss_consent(page)
                page.wait_for_timeout(300)
                m = page.evaluate(JS_MEASURE)
                shot = os.path.join(SHOTS, f"{vname}-{slug}.png")
                page.screenshot(path=shot, full_page=True)
                m["screenshot"] = shot
                out["pages"].setdefault(slug, {})[vname] = m
                # Kopf-Ausschnitt (0..700)
                page.screenshot(path=os.path.join(SHOTS, f"{vname}-{slug}-head.png"),
                                clip={"x": 0, "y": 0, "width": w, "height": min(700, h)})
                page.close()
            ctx.close()
        browser.close()
    jpath = os.path.join(REPO, "_context", "parity", "verify-fix-hubs.json")
    with open(jpath, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    for slug, vps in out["pages"].items():
        for vname, m in vps.items():
            print(slug, vname, "H1", m["h1Count"], "doc", m["docHeight"],
                  "hero", m["hero"] and m["hero"]["height"], "blocks", [(b["block"], b["h"]) for b in m["blocks"]][:6])
    print("JSON", jpath)


if __name__ == "__main__":
    main()
