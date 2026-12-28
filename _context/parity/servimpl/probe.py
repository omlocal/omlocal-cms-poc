"""Ad-hoc-Probe: Element per Text finden und Boxen/Computed Styles ausgeben.

Aufruf: python probe.py <url> <viewport 1440|390> <suchtext> [depth-up]
"""
import json
import sys
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
url, vp, needle = sys.argv[1], sys.argv[2], sys.argv[3]

JS = """([needle]) => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    if (!n.textContent.includes(needle)) continue;
    let el = n.parentElement;
    const chain = [];
    let cur = el;
    for (let i = 0; i < 8 && cur; i++) {
      const r = cur.getBoundingClientRect();
      const cs = getComputedStyle(cur);
      chain.push({
        lvl: i, tag: cur.tagName.toLowerCase(), cls: (cur.className || '').toString().slice(0, 46),
        y: Math.round(r.top + window.scrollY), h: Math.round(r.height), w: Math.round(r.width), x: Math.round(r.left),
        bg: cs.backgroundColor, pad: [cs.paddingTop, cs.paddingBottom].join('/'), mar: [cs.marginTop, cs.marginBottom].join('/'),
        txt: (cur.textContent || '').trim().slice(0, 40),
      });
      cur = cur.parentElement;
    }
    out.push(chain);
    break;
  }
  return out;
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    w = int(vp) if vp.isdigit() else (1440 if vp == "1440" else 390)
    wh = {"width": w, "height": 900 if w > 1000 else 844}
    ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
    pg = ctx.new_page()
    pg.goto(url, wait_until="networkidle", timeout=120000)
    pg.wait_for_timeout(600)
    res = pg.evaluate(JS, [needle])
    for chain in res:
        for c in chain:
            print(f'{"  "*c["lvl"]}[{c["tag"]}.{c["cls"][:40]:40}] y={c["y"]:5} h={c["h"]:5} w={c["w"]:5} x={c["x"]:4} bg={c["bg"]:20} pad={c["pad"]:10} mar={c["mar"]:8} {c["txt"][:36]!r}')
    if not res:
        print("NOT FOUND:", needle)
    b.close()
