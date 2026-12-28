# -*- coding: utf-8 -*-
"""Misst den Original-Mirror (Use-Cases) mit Playwright (1440 + 390)."""
import json
import os
import sys

from playwright.sync_api import sync_playwright

MIRROR = "http://127.0.0.1:8768/"
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig.json")
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
PAGES = [
    "use-cases",
    "use-cases-brand-management",
    "use-cases-customer-service",
    "use-cases-filial-marketing",
    "use-cases-local-recruiting",
    "use-cases-news-angebotskommunikation",
]
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]

JS = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const wrap = document.querySelector('[data-elementor-post-type="page"]') || document.body;
  const top = [...wrap.children];
  const sections = top.map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {id: e.getAttribute('data-id') || '', ...r, bg: s.backgroundColor, bgImg: s.backgroundImage.slice(0,80), pt: s.paddingTop, pb: s.paddingBottom, pl: s.paddingLeft, pr: s.paddingRight, mt: s.marginTop, mb: s.marginBottom, gap: s.rowGap + '/' + s.columnGap, mw: s.maxWidth, cw: s.getPropertyValue('--content-width'),
      txt: (e.innerText || '').trim().slice(0, 50).replace(/\s+/g, ' ')};
  });
  const out = {sh: document.documentElement.scrollHeight, sections};
  const footer = document.querySelector('.elementor-location-footer');
  if (footer) { const r = rect(footer); out.footer = r; }
  const header = document.querySelector('.elementor-location-header');
  if (header) { const r = rect(header); out.header = r; }

  const fmt = e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {...r, tag: e.tagName, cls: (e.className || '').toString().slice(0, 60), id: e.getAttribute('data-id') || '',
      display: s.display, flexDir: s.flexDirection, fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, color: s.color,
      bg: s.backgroundColor, pad: s.padding, margin: s.margin, gap: s.rowGap + '/' + s.columnGap, border: s.border, radius: s.borderRadius,
      txt: (e.innerText || '').trim().slice(0, 45).replace(/\s+/g, ' ')};
  };
  out.headings = [...wrap.querySelectorAll('h1,h2,h3,h4,.elementor-heading-title')].slice(0, 60).map(fmt);

  // Detail: alle Widgets der Sektionen 2.. (Herausforderungen, Wie, Vorteile, CTA)
  out.widgets = [...wrap.querySelectorAll('[data-widget_type]')].slice(0, 80).map(e => {
    const f = fmt(e); f.widget = e.getAttribute('data-widget_type'); return f;
  });
  // Icon-Box-Items
  out.iconboxes = [...wrap.querySelectorAll('[data-widget_type="icon-box.default"]')].slice(0, 20).map(e => {
    const f = fmt(e);
    const inner = e.querySelector('.elementor-icon-box-wrapper');
    const title = e.querySelector('.elementor-icon-box-title');
    const desc = e.querySelector('.elementor-icon-box-description');
    const icon = e.querySelector('.elementor-icon-box-icon');
    return {...f, inner: inner ? fmt(inner) : null, title: title ? fmt(title) : null, desc: desc ? fmt(desc) : null, icon: icon ? fmt(icon) : null};
  });
  // Accordion-Items
  out.accordion = [...wrap.querySelectorAll('.elementor-accordion-item, .e-n-accordion-item')].slice(0, 12).map(e => {
    const f = fmt(e);
    const t = e.querySelector('.elementor-accordion-title, .e-n-accordion-item-title');
    const c = e.querySelector('.elementor-tab-content, .e-n-accordion-item-content');
    return {...f, t: t ? fmt(t) : null, c: c ? {...fmt(c), display: getComputedStyle(c).display} : null};
  });
  // Loop-Karten (Hub)
  const grid = wrap.querySelector('.elementor-loop-container');
  if (grid) {
    const gs = getComputedStyle(grid);
    out.cards = {grid: {...rect(grid), gtc: gs.gridTemplateColumns, gap: gs.gap, rowGap: gs.rowGap, colGap: gs.columnGap, maxw: gs.maxWidth, width: gs.width},
      items: [...grid.children].map(it => {
        const inner = it.querySelector('.e-con-inner') || it.firstElementChild;
        const w = it.querySelector('[data-widget_type="image.default"]');
        const img = it.querySelector('img');
        const imgc = img ? img.parentElement : null;
        const hw = it.querySelector('[data-widget_type="heading.default"]');
        const h = it.querySelector('.elementor-heading-title');
        const a = it.querySelector('a');
        return {item: fmt(it), inner: inner ? fmt(inner) : null,
          imgw: w ? fmt(w) : null, img: img ? {...rect(img), fit: getComputedStyle(img).objectFit} : null,
          imgc: imgc ? fmt(imgc) : null, hw: hw ? fmt(hw) : null,
          heading: h ? fmt(h) : null, a: a ? fmt(a) : null};
      })};
  }
  // Widget-Baum der ersten beiden Sektionen nach dem Hero (fuer Struktur)
  out.tree = top.slice(0, 7).map(sec => ({
    id: sec.getAttribute('data-id'),
    tree: [...sec.querySelectorAll('.e-con, .elementor-widget')].slice(0, 40).map(e => {
      const s = getComputedStyle(e); const r = rect(e);
      return {tag: e.tagName, cls: (e.className || '').toString().slice(0, 70), id: e.getAttribute('data-id') || '', widget: e.getAttribute('data-widget_type') || '',
        ...r, display: s.display, dir: s.flexDirection, pad: s.padding, margin: s.margin, gap: s.rowGap + '/' + s.columnGap, bg: s.backgroundColor, w: s.getPropertyValue('--width'),
        fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, txt: (e.innerText || '').trim().slice(0, 30).replace(/\s+/g, ' ')};
    })
  }));
  return out;
}"""


def chromium_path():
    root = os.path.join(os.path.expanduser("~"), "AppData", "Local", "ms-playwright")
    for d in sorted(os.listdir(root), reverse=True):
        for rel in (os.path.join("chrome-win64", "chrome.exe"),):
            p = os.path.join(root, d, rel)
            if os.path.exists(p):
                return p
    return None


res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=chromium_path())
    for vname, w, h in VIEWPORTS:
        ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg = ctx.new_page()

        def _route(route):
            u = route.request.url
            if u.startswith("http://127.0.0.1:8768") or u.startswith("http://localhost:3070") or u.startswith("data:"):
                route.continue_()
            else:
                route.abort()

        pg.route("**/*", _route)
        for slug in PAGES:
            pg.goto(MIRROR + slug + ".html", wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_timeout(900)
            try:
                pg.wait_for_load_state("load", timeout=15000)
            except Exception:
                pass
            pg.evaluate("() => { document.querySelectorAll('.borlabs-cookie, #BorlabsCookieBox').forEach(e => e.remove()); }")
            pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
            pg.wait_for_timeout(500)
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(300)
            res[f"{slug}@{vname}"] = pg.evaluate(JS)
            if SHOTS:
                os.makedirs(SHOTS, exist_ok=True)
                pg.screenshot(path=os.path.join(SHOTS, f"{slug}-{vname}.png"), full_page=True)
            print(slug, vname, res[f"{slug}@{vname}"]["sh"], flush=True)
        ctx.close()
    br.close()

open(OUT, "w", encoding="utf-8").write(json.dumps(res, ensure_ascii=False, indent=1))
print("wrote", OUT)
