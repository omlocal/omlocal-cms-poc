# -*- coding: utf-8 -*-
"""Struktur-Check der servimpl-Merkmale nach dem Merge (1440 + 390)."""
import json
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3233"

MEASURE = r"""() => {
  const q = (s) => document.querySelector(s);
  const rect = (el) => el ? (() => { const r = el.getBoundingClientRect(); return {x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height)}; })() : null;
  const cs = (el, p) => el ? getComputedStyle(el)[p] : null;
  const out = {};
  const main = q('main');
  out.slug = main && main.getAttribute('data-page-slug');

  // Hero
  const hero = q('[data-block="hero"]') || q('section');
  out.hero = rect(hero);
  const h1 = q('h1');
  out.h1 = h1 ? {rect: rect(h1), text: h1.innerText.trim().slice(0, 50), fs: cs(h1,'fontSize'), lh: cs(h1,'lineHeight')} : null;
  const heroImg = hero ? hero.querySelector('img') : null;
  out.heroImg = rect(heroImg);
  out.heroCols = hero ? cs(hero.querySelector('div'), 'gridTemplateColumns') : null;

  // Karten (Hub)
  const cards = q('[data-block="cards"]');
  if (cards) {
    const items = [...cards.querySelectorAll('li')].map(li => {
      const img = li.querySelector('img');
      const fig = li.querySelector('figure');
      return {li: rect(li), img: rect(img), border: cs(fig || li, 'border'), radius: cs(fig || li, 'borderRadius')};
    });
    out.cards = {section: rect(cards), count: items.length, gridGap: cs(cards.querySelector('ul'), 'gap'), items};
  }

  // Splits
  out.splits = [...document.querySelectorAll('[data-block="split"]')].map(sp => {
    const inner = sp.querySelector('div');
    const cols = inner ? getComputedStyle(inner).gridTemplateColumns : null;
    const img = sp.querySelector('img');
    const content = sp.querySelector('[data-split-content]') || (sp.querySelector('div > div'));
    return {rect: rect(sp), cols, img: rect(img), imgRadius: cs(img && img.parentElement, 'borderRadius'), bg: cs(sp, 'backgroundColor'),
            content: rect(content)};
  });

  // TextSection
  const ts = q('[data-block="textSection"]');
  out.textSection = ts ? {rect: rect(ts), inner: rect(ts.firstElementChild), pad: cs(ts,'padding'), h2: rect(ts.querySelector('h2')), h2fs: cs(ts.querySelector('h2'),'fontSize'),
    boxes: [...ts.querySelectorAll('li')].map(li => rect(li))} : null;

  // InfoBox-Baender
  out.infoBoxes = [...document.querySelectorAll('[data-block="infoBox"]')].map(ib => {
    const t = ib.querySelector('h2');
    const badge = ib.querySelector('[class*="badge"]');
    return {title: t && t.innerText.trim().slice(0,40), rect: rect(ib), bg: cs(ib,'backgroundColor'), tone: ib.getAttribute('data-tone'),
            h2: rect(t), h2fs: cs(t,'fontSize'), h2lh: cs(t,'lineHeight'), badgeBg: cs(badge,'backgroundColor'), badgeRadius: cs(badge,'borderRadius'), badge: rect(badge)};
  });
  return out;
}"""


def main():
    out = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe"
        )
        for w, h in ((1440, 900), (390, 844)):
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            for path in ("/services/", "/services/implementierung/"):
                page.goto(BASE.rstrip("/") + path, wait_until="load", timeout=60000)
                page.wait_for_timeout(600)
                page.evaluate(
                    """async () => {
                      const imgs=[...document.querySelectorAll('img')];
                      imgs.forEach(i=>{ if(i.loading==='lazy') i.loading='eager'; });
                      await Promise.all(imgs.map(i=>i.complete?null:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,3000);})));
                    }"""
                )
                page.wait_for_timeout(500)
                out[f"{path}@{w}"] = page.evaluate(MEASURE)
            ctx.close()
        browser.close()
    print(json.dumps(out, indent=1, ensure_ascii=False))


if __name__ == "__main__":
    main()
