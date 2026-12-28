import json, sys
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
BASE = "http://127.0.0.1:3211"
SLUGS = ["apotheken", "zahnaerzte", "fachhandel", "bildungseinrichtungen"]
VIEW = [(1440, 900), (390, 844)]
OUT = sys.argv[1] if len(sys.argv) > 1 else "poc_before.json"

JS = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const out = {sh: document.documentElement.scrollHeight, header: Math.round(document.querySelector('header').getBoundingClientRect().height)};
  const depth = e => { let n = 0, p = e.parentElement; while (p) { if (p.hasAttribute && p.hasAttribute('data-block')) n++; p = p.parentElement; } return n; };
  out.blocks = [...document.querySelectorAll('main [data-block]')].map(e => {
    const s = getComputedStyle(e);
    return {block: e.getAttribute('data-block'), variant: e.getAttribute('data-variant')||e.getAttribute('data-layout')||'', depth: depth(e), ...rect(e),
            pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom, bg: s.backgroundColor,
            txt: (e.innerText||'').replace(/\s+/g,' ').slice(0,40)};
  });
  out.splits = [...document.querySelectorAll('main [data-block="split"]')].map(e => {
    const s = getComputedStyle(e);
    const im = e.querySelector('img');
    const hs = [...e.querySelectorAll('h2,h3')].map(h => { const hs2 = getComputedStyle(h); const r = rect(h); return {tag:h.tagName, fs:hs2.fontSize, lh:hs2.lineHeight, ...r, txt:(h.innerText||'').trim().slice(0,40)}; });
    return {...rect(e), variant: e.getAttribute('data-variant')||'', pt: s.paddingTop, pb: s.paddingBottom,
            img: im ? {...rect(im), fit: getComputedStyle(im).objectFit, nat: im.naturalWidth+'x'+im.naturalHeight} : null,
            headings: hs, txt: (e.innerText||'').replace(/\s+/g,' ').slice(0,50)};
  });
  out.headings = [...document.querySelectorAll('main h1,main h2,main h3')].map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {tag: e.tagName, fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, mt:s.marginTop, mb:s.marginBottom, ...r, txt: (e.innerText||'').trim().slice(0,50).replace(/\s+/g,' ')};
  });
  out.main = rect(document.querySelector('main'));
  const f = document.querySelector('footer');
  out.footer = f ? rect(f) : null;
  return out;
}"""

res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for slug in SLUGS:
        for (w, h) in VIEW:
            ctx = br.new_context(viewport={"width": w, "height": h})
            pg = ctx.new_page()
            pg.goto(f"{BASE}/branchen/{slug}/", wait_until="load", timeout=60000)
            pg.wait_for_timeout(800)
            H = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, H, 800):
                pg.evaluate(f"window.scrollTo(0,{y})")
                pg.wait_for_timeout(50)
            pg.evaluate("window.scrollTo(0,0)")
            pg.wait_for_timeout(400)
            res[f"{slug}@{w}"] = pg.evaluate(JS)
            ctx.close()
    br.close()
json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for k, v in res.items():
    print(k, "sh", v["sh"], "blocks", len(v["blocks"]), "splits", len(v["splits"]), "footer", v["footer"])
