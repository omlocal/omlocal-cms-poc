"""Baum-Dump POC main .blocks (rekursiv) zum Vergleich."""
import sys, json
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
slug = sys.argv[1] if len(sys.argv) > 1 else "local-ads"
w = int(sys.argv[2]) if len(sys.argv) > 2 else 390
JS = """() => {
  const rect = e => { const b = e.getBoundingClientRect(); return [Math.round(b.y + scrollY), Math.round(b.height), Math.round(b.width)]; };
  const walk = (e, depth) => {
    const r = rect(e); const s = getComputedStyle(e);
    const out = [{d: depth, tag: e.tagName, blk: e.getAttribute('data-block'), y: r[0], h: r[1], w: r[2],
      bg: s.backgroundColor, pad: s.padding, mt: s.marginTop, mb: s.marginBottom,
      txt: (e.innerText||'').trim().slice(0,50).replace(/\\s+/g,' ')}];
    for (const c of e.children) {
      if (c.getAttribute('data-block') || (depth < 1)) out.push(...walk(c, depth + 1));
    }
    return out;
  };
  const wrap = document.querySelector('main .blocks') || document.querySelector('main');
  return walk(wrap, 0);
}"""
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    pg = br.new_page(viewport={"width": w, "height": 844})
    pg.goto(f"http://127.0.0.1:3317/features/{slug}/", wait_until="domcontentloaded")
    pg.wait_for_timeout(1500)
    pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(1000)
    pg.evaluate("() => window.scrollTo(0, 0)")
    pg.wait_for_timeout(300)
    for r in pg.evaluate(JS):
        print("  " * r["d"], r["blk"], r["tag"], f"y={r['y']} h={r['h']} w={r['w']}", r["bg"], "pad", r["pad"], "mt", r["mt"], "mb", r["mb"], "|", r["txt"][:45])
    print("SH", pg.evaluate("document.documentElement.scrollHeight"))
    br.close()
