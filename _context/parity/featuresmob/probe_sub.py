"""Subtree-Probe ab einem Y-Punkt (Original-Mirror)."""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
slug, y0, y1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
w = int(sys.argv[4]) if len(sys.argv) > 4 else 390
JS = """([y0, y1]) => {
  const rect = e => { const b = e.getBoundingClientRect(); return [Math.round(b.y + scrollY), Math.round(b.height), Math.round(b.width), Math.round(b.x)]; };
  const out = [];
  const walk = (e, d) => {
    const r = rect(e);
    if (r[0] > y1 || r[0] + r[1] < y0 || r[1] === 0 || d > 9) return;
    const s = getComputedStyle(e);
    out.push({d, tag: e.tagName, cls: (e.className||'').toString().replace(/elementor-element-[0-9a-f]+/, '').slice(0,55),
      y: r[0], h: r[1], w: r[2], x: r[3], mt: s.marginTop, mb: s.marginBottom, pt: s.paddingTop, pb: s.paddingBottom,
      disp: s.display, gap: s.rowGap + '/' + s.columnGap, txt: (e.innerText||'').trim().slice(0,28).replace(/\\s+/g, ' ')});
    for (const c of e.children) walk(c, d + 1);
  };
  for (const e of document.querySelectorAll('.elementor-widget-icon-box, .elementor-widget-icon-list, .elementor-widget-text-editor')) {
    const r = rect(e);
    if (r[0] >= y0 && r[0] <= y1) walk(e, 0);
  }
  return out;
}"""
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    pg = br.new_page(viewport={"width": w, "height": 844})
    def _route(route):
        u = route.request.url
        if u.startswith("http://127.0.0.1") or "coolify-host-0.omx.services" in u:
            route.continue_()
        else:
            route.abort()
    pg.route("**/*", _route)
    pg.goto(f"http://127.0.0.1:8771/features-{slug}.html", wait_until="domcontentloaded")
    pg.wait_for_timeout(1200)
    for y in range(0, 9000, 700):
        pg.evaluate(f"window.scrollTo(0,{y})")
        pg.wait_for_timeout(200)
    pg.evaluate("() => window.scrollTo(0,0)")
    pg.wait_for_timeout(300)
    for r in pg.evaluate(JS, [y0, y1]):
        print("  " * r["d"] + f"{r['tag']:6s} y={r['y']:5d} h={r['h']:4d} w={r['w']:4d} x={r['x']:3d} {r['disp']:10s} gap={r['gap']:9s} mt={r['mt']:>5s} mb={r['mb']:>5s} pt={r['pt']:>4s} pb={r['pb']:>4s} | {r['cls'][-40:]} | {r['txt'][:24]}")
    br.close()
