"""Detail-Dump einer Elementor-Sektion im Original-Mirror (per Element-ID) oder eines POC-Selektors.

Aufruf:
  python detail.py mirror <element-id> [1440|390] [html]
  python detail.py poc <css-selector> [1440|390] [url-path]
"""
import sys
from playwright.sync_api import sync_playwright

CHROME = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
mode, target = sys.argv[1], sys.argv[2]
vp = sys.argv[3] if len(sys.argv) > 3 else "1440"
extra = sys.argv[4] if len(sys.argv) > 4 else None

if mode == "mirror":
    url = "http://127.0.0.1:8766/" + (extra or "implementierung.html")
    root_js = f"document.querySelector('[data-id=\"{target}\"]') || document.querySelector('.elementor-element-{target}')"
elif mode == "sel":
    url = "http://127.0.0.1:8766/" + (extra or "implementierung.html")
    root_js = f"document.querySelector({target!r})"
else:
    url = "http://127.0.0.1:3223" + (extra or "/services/implementierung/")
    root_js = f"document.querySelector({target!r})"

JS = """([rootExpr]) => {
  const root = eval(rootExpr);
  if (!root) return {err: 'root not found'};
  const rows = [];
  const push = (el, d) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.height < 4 && d > 0) return;
    rows.push({
      d, tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 40),
      y: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width), x: Math.round(r.left),
      bg: cs.backgroundColor, color: cs.color, fs: cs.fontSize, lh: cs.lineHeight, fw: cs.fontWeight,
      pad: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
      mar: `${cs.marginTop} ${cs.marginBottom}`, rad: cs.borderRadius, gap: cs.rowGap + '/' + cs.columnGap,
      disp: cs.display, txt: (el.textContent || '').trim().slice(0, 34),
    });
    if (d >= 7) return;
    for (const c of [...el.children]) push(c, d + 1);
  };
  push(root, 0);
  return {rows};
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    w = int(vp)
    wh = {"width": w, "height": 900 if w > 1000 else 844}
    ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
    pg = ctx.new_page()
    pg.goto(url, wait_until="networkidle", timeout=120000)
    pg.wait_for_timeout(600)
    res = pg.evaluate(JS, [root_js])
    if "err" in res:
        print(res["err"], target)
    else:
        for r in res["rows"]:
            print(
                f'{"  "*r["d"]}[{r["tag"]}.{r["cls"][:34]:34}] y={r["y"]:5} h={r["h"]:4} w={r["w"]:5} x={r["x"]:4} bg={r["bg"]:19} c={r["color"]:19} {r["fs"]:>5}/{r["lh"]:>5} w{r["fw"]} pad={r["pad"]:26} mar={r["mar"]:11} rad={r["rad"]:10} gap={r["gap"]:10} d={r["disp"]:11} {r["txt"]!r}'
            )
    b.close()
