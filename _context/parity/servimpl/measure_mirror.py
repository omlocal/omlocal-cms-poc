"""Messung des Original-Mirrors (Elementor-Struktur) bei 1440 und 390."""
import json
import sys
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
BASE = "http://127.0.0.1:8766"
PAGES = ["implementierung.html", "hub.html"]

JS = """() => {
  const out = {h: document.documentElement.scrollHeight};
  const main = document.querySelector('main') || document.body;
  const walk = (el, depth) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const node = {
      d: depth,
      tag: el.tagName.toLowerCase(),
      cls: (el.className || '').toString().slice(0, 70),
      y: Math.round(r.top + window.scrollY),
      h: Math.round(r.height),
      w: Math.round(r.width),
      x: Math.round(r.left),
      bg: cs.backgroundColor,
      pad: [cs.paddingTop, cs.paddingBottom, cs.paddingLeft, cs.paddingRight].join(' '),
      txt: (el.textContent || '').trim().slice(0, 60),
    };
    return node;
  };
  const rows = [];
  const secs = [...main.querySelectorAll(':scope > *')];
  const push = (el, depth, maxDepth) => {
    rows.push(walk(el, depth));
    if (depth >= maxDepth) return;
    const kids = [...el.children].filter((c) => {
      const r = c.getBoundingClientRect();
      return r.height > 20 && r.width > 100;
    });
    for (const c of kids) push(c, depth + 1, maxDepth);
  };
  for (const s of secs) push(s, 0, 3);
  out.rows = rows;
  return out;
}"""

result = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    for vp, wh in [("1440", {"width": 1440, "height": 900}), ("390", {"width": 390, "height": 844})]:
        ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for name in PAGES:
            pg = ctx.new_page()
            pg.goto(BASE + "/" + name, wait_until="networkidle", timeout=120000)
            pg.wait_for_timeout(1200)
            result[f"{name}@{vp}"] = pg.evaluate(JS)
            pg.screenshot(path=f"{sys.argv[1] if len(sys.argv) > 1 else '.'}/mirror-{name.replace('.html','')}-{vp}.png", full_page=True)
            pg.close()
        ctx.close()
    b.close()

json.dump(result, open(f"{sys.argv[1] if len(sys.argv) > 1 else '.'}/mirror_measure.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for k, v in result.items():
    print(k, "scrollHeight", v["h"], "rows", len(v["rows"]))
