"""Element-Detail-Dump einer Seite (POC oder Mirror) fuer einen Y-Bereich."""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
mode, slug, w = sys.argv[1], sys.argv[2], int(sys.argv[3])
JS = """() => {
  const rect = e => { const b = e.getBoundingClientRect(); return [Math.round(b.y + scrollY), Math.round(b.height), Math.round(b.width), Math.round(b.x)]; };
  const sel = 'h1,h2,h3,h4,p,li,img,summary,details,ul,button,a.button';
  return [...document.querySelectorAll(sel)].map(e => {
    const r = rect(e); const s = getComputedStyle(e);
    if (r[1] === 0) return null;
    return {tag: e.tagName, cls: (e.className||'').toString().slice(0,40), y: r[0], h: r[1], w: r[2], x: r[3],
      fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, mt: s.marginTop, mb: s.marginBottom, pad: s.padding,
      open: e.tagName === 'DETAILS' ? e.open : undefined,
      txt: (e.innerText||e.getAttribute('alt')||'').trim().slice(0,45).replace(/\\s+/g,' ')};
  }).filter(Boolean);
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
    if mode == "orig":
        pg.route("**/*", _route)
        url = f"http://127.0.0.1:8771/features-{slug}.html"
    else:
        url = f"http://127.0.0.1:3317/features/{slug}/"
    pg.goto(url, wait_until="domcontentloaded", timeout=90000)
    pg.wait_for_timeout(1200)
    for y in range(0, 12000, 700):
        pg.evaluate(f"window.scrollTo(0,{y})")
        pg.wait_for_timeout(200)
    pg.evaluate("() => window.scrollTo(0,0)")
    pg.wait_for_timeout(500)
    print("SH", pg.evaluate("document.documentElement.scrollHeight"))
    for r in pg.evaluate(JS):
        print(f"y={r['y']:5d} h={r['h']:4d} w={r['w']:4d} x={r['x']:3d} {r['tag']:8s} fs={r['fs']:>6s}/{r['lh']:>8s} fw={r['fw']} mt={r['mt']} mb={r['mb']} pad={r['pad']} open={r['open']} | {r['txt'][:42]}")
    br.close()
