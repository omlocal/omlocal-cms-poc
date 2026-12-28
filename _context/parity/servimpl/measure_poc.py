"""Messung des POC (Sektions-/Blockstruktur) bei 1440 und 390 + Vollseiten-Screenshots."""
import json
import os
import sys
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
BASE = "http://127.0.0.1:3223"
TAG = sys.argv[1] if len(sys.argv) > 1 else "before"
OUT = os.path.dirname(os.path.abspath(__file__))
PAGES = [("/services/implementierung/", "implementierung"), ("/services/", "hub")]

JS = """() => {
  const out = {h: document.documentElement.scrollHeight};
  const main = document.querySelector('main');
  const rows = [];
  const node = (el, depth) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      d: depth,
      tag: el.tagName.toLowerCase(),
      block: el.getAttribute('data-block') || '',
      layout: el.getAttribute('data-layout') || '',
      cls: (el.className || '').toString().slice(0, 60),
      y: Math.round(r.top + window.scrollY),
      h: Math.round(r.height),
      w: Math.round(r.width),
      x: Math.round(r.left),
      bg: cs.backgroundColor,
      pad: [cs.paddingTop, cs.paddingBottom, cs.paddingLeft, cs.paddingRight].join(' '),
      txt: (el.textContent || '').trim().slice(0, 50),
    };
  };
  const push = (el, depth, maxDepth) => {
    rows.push(node(el, depth));
    if (depth >= maxDepth) return;
    for (const c of [...el.children]) {
      const r = c.getBoundingClientRect();
      if (r.height < 15) continue;
      push(c, depth + 1, maxDepth);
    }
  };
  for (const s of [...main.children]) push(s, 0, 2);
  out.rows = rows;
  out.header = (() => { const h = document.querySelector('header'); if (!h) return null; const r = h.getBoundingClientRect(); return {y: Math.round(r.top + scrollY), h: Math.round(r.height)}; })();
  out.footer = (() => { const h = document.querySelector('footer'); if (!h) return null; const r = h.getBoundingClientRect(); return {y: Math.round(r.top + scrollY), h: Math.round(r.height)}; })();
  return out;
}"""

result = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    for vp, wh in [("1440", {"width": 1440, "height": 900}), ("390", {"width": 390, "height": 844})]:
        ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for path, name in PAGES:
            pg = ctx.new_page()
            pg.goto(BASE + path, wait_until="networkidle", timeout=120000)
            pg.wait_for_timeout(800)
            # Cookie-Overlay wegklicken, damit die Screenshots die Seite unverdeckt zeigen.
            try:
                btn = pg.get_by_role("button", name="Ich akzeptiere alle")
                if btn.count() > 0:
                    btn.first.click(timeout=3000)
                    pg.wait_for_timeout(600)
            except Exception:
                pass
            # Lazy-Bilder laden: einmal bis unten scrollen
            pg.evaluate("async () => { const h = document.documentElement.scrollHeight; for (let y = 0; y < h; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); }")
            pg.wait_for_timeout(800)
            result[f"{name}@{vp}"] = pg.evaluate(JS)
            pg.screenshot(path=f"{OUT}/{TAG}-{name}-{vp}.png", full_page=True)
            pg.close()
        ctx.close()
    b.close()

json.dump(result, open(f"{OUT}/{TAG}_measure.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for k, v in result.items():
    print(k, "scrollHeight", v["h"], "header", v["header"], "footer", v["footer"])
