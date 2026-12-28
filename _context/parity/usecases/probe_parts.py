# -*- coding: utf-8 -*-
"""Detaillierte Sektions-/Komponentenmessung fuer Use-Cases-Seiten.
Aufruf: python probe_parts.py <base_url> <out.json> <slug1,slug2,...> [--orig]
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/")
OUT = sys.argv[2]
SLUGS = sys.argv[3].split(",")
ORIG = "--orig" in sys.argv

JS = r"""() => {
  const ORIG = __ORIG__;
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const info = e => {
    if (!e) return null;
    const s = getComputedStyle(e);
    return {...rect(e), tag: e.tagName, cls: (e.className || '').toString().slice(0, 50),
      fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, color: s.color, bg: s.backgroundColor,
      pad: s.padding, margin: s.margin, gap: s.rowGap + '/' + s.columnGap, display: s.display, dir: s.flexDirection,
      border: s.borderTopWidth + ' ' + s.borderBottomWidth + ' ' + s.borderColor, radius: s.borderRadius,
      txt: (e.innerText || '').trim().slice(0, 40).replace(/\s+/g, ' ')};
  };
  const main = document.querySelector('main') || document.querySelector('[data-elementor-post-type="page"]') || document.body;
  const blocks = ORIG ?
    [...(document.querySelector('[data-elementor-post-type="page"]') || main).children] :
    [...main.querySelectorAll('[data-block]')].filter(e => !e.parentElement.closest('[data-block]'));
  const out = {sh: document.documentElement.scrollHeight, sections: []};
  for (const b of blocks) {
    const sec = info(b);
    const o = {sec, type: b.dataset.block || b.getAttribute('data-id') || '', children: []};
    // direkte Inhalts-Container
    const split = ORIG ? b : (b.matches('[data-block="split"]') ? b : null);
    if (b.dataset && b.dataset.block === 'split' || (ORIG && b.querySelector('.e-con'))) {
      // Spalten: beim POC direkte Kinder mit Klasse column/inner; beim Original .e-con Kinder
      let cols = [];
      if (ORIG) cols = [...b.querySelectorAll(':scope > .e-con-inner > .e-con, :scope > .e-con')];
      else cols = [...b.querySelectorAll(':scope > * > *, :scope > *')];
      // dedupe und nur sinnvolle Container
      o.cols = cols.slice(0, 6).map(c => {
        const ci = info(c);
        return {...ci, kids: [...c.children].slice(0, 8).map(info)};
      });
      const img = b.querySelector('img');
      o.img = info(img);
      const h = b.querySelector('h2');
      o.h2 = info(h);
      const rt = b.querySelector('[data-block="richText"], .elementor-widget-text-editor');
      o.rt = info(rt);
      const btxt = [...b.querySelectorAll('a')].filter(a => /Demo-Termin/i.test(a.innerText || ''))[0];
      o.btn = info(btxt);
      const ib = b.querySelector('[data-block="iconBoxGrid"]') || b.querySelector('.elementor-widget-icon-box');
      if (ib) {
        const items = ORIG ? [...b.querySelectorAll('.elementor-widget-icon-box')] : [...ib.querySelectorAll('li, .item, [class*="item"]')].filter(x => x.querySelector('h3'));
        o.ib = {box: info(ib), count: items.length, items: items.slice(0, 6).map(it => {
          const t = it.querySelector('h3, .elementor-icon-box-title');
          const d = it.querySelector('p, .elementor-icon-box-description');
          const ic = it.querySelector('svg, img, .elementor-icon-box-icon');
          return {box: info(it), title: info(t), desc: info(d), icon: info(ic)};
        })};
      }
      const acc = b.querySelector('[data-block="accordion"]') || b.querySelector('.elementor-widget-accordion');
      if (acc) {
        const items = ORIG ? [...b.querySelectorAll('.elementor-accordion-item')] : [...acc.querySelectorAll('details')];
        o.acc = {box: info(acc), count: items.length, items: items.slice(0, 8).map(it => {
          const t = it.querySelector('summary, .elementor-accordion-title');
          const c = it.querySelector('.content, .elementor-tab-content');
          return {item: info(it), open: it.open !== undefined ? !!it.open : (c ? getComputedStyle(c).display !== 'none' : null), title: info(t), content: c ? info(c) : null};
        })};
      }
    } else if (b.dataset && b.dataset.block === 'cards' || (ORIG && b.querySelector('.elementor-loop-container'))) {
      const grid = ORIG ? b.querySelector('.elementor-loop-container') : b.querySelector('ul');
      o.grid = info(grid);
      o.cards = (grid ? [...grid.children] : []).slice(0, 6).map(it => {
        const img = it.querySelector('img');
        const h = it.querySelector('a, .elementor-heading-title');
        const card = ORIG ? (it.querySelector('.e-con-inner') || it) : it;
        return {card: info(card), item: info(it), img: info(img), link: info(h)};
      });
    } else if (b.dataset && (b.dataset.block === 'iconBoxGrid' || b.dataset.block === 'heading')) {
      o.self = info(b);
      const t = b.querySelector('h2, h3');
      o.title = info(t);
      const items = [...b.querySelectorAll('li, .item, [class*="item"]')].filter(x => x.querySelector('h3'));
      if (items.length) {
        o.items = items.slice(0, 8).map(it => {
          const tt = it.querySelector('h3'); const d = it.querySelector('p'); const ic = it.querySelector('svg, img, [class*="icon"]');
          return {box: info(it), title: info(tt), desc: info(d), icon: info(ic)};
        });
      }
    }
    if (b.dataset && b.dataset.block === 'logoStrip') {
      o.self = info(b); o.h2 = info(b.querySelector('h2')); o.logos = [...b.querySelectorAll('img')].slice(0, 8).map(info);
    }
    if (b.dataset && b.dataset.block === 'ctaBanner') {
      o.self = info(b);
      o.h2 = info(b.querySelector('h2'));
      o.rt = info(b.querySelector('p'));
      o.btn = info(b.querySelector('a'));
    }
    out.sections.push(o);
  }
  return out;
}"""

JS = JS.replace("__ORIG__", "true" if ORIG else "false")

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
    for vname, w, h in [("desktop", 1440, 900), ("mobile", 390, 844)]:
        ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg = ctx.new_page()
        def _route(route):
            u = route.request.url
            if u.startswith("http://127.0.0.1") or u.startswith("http://localhost") or u.startswith("data:"):
                route.continue_()
            else:
                route.abort()
        if ORIG:
            pg.route("**/*", _route)
        for slug in SLUGS:
            url = BASE + "/" + slug + (".html" if ORIG else "/")
            pg.goto(url, wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_timeout(900)
            try:
                pg.wait_for_load_state("networkidle", timeout=12000)
            except Exception:
                pass
            pg.evaluate("() => { document.querySelectorAll('.borlabs-cookie, #BorlabsCookieBox').forEach(e => e.remove()); }")
            pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
            pg.wait_for_timeout(400)
            pg.evaluate("() => window.scrollTo(0, 0)")
            pg.wait_for_timeout(200)
            res[f"{slug}@{vname}"] = pg.evaluate(JS)
            print(slug, vname, res[f"{slug}@{vname}"]["sh"], flush=True)
        ctx.close()
    br.close()
open(OUT, "w", encoding="utf-8").write(json.dumps(res, ensure_ascii=False, indent=1))
print("wrote", OUT)
