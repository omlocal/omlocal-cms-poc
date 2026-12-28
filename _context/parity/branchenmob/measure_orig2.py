import json, sys
from playwright.sync_api import sync_playwright

MIRROR = "http://127.0.0.1:8776/"
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
PAGES = ["branchen-apotheken", "branchen-zahnaerzte", "branchen-fachhandel", "branchen-bildungseinrichtungen"]
WIDTHS = [(1440, 900), (390, 844)]

JS = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const out = {sh: document.documentElement.scrollHeight, header: Math.round(document.querySelector('header')?.getBoundingClientRect().height||0)};
  const main = document.querySelector('main') || document.body;
  const all = [...main.querySelectorAll('.e-con')].filter(e => { const b=e.getBoundingClientRect(); return b.height >= 40; });
  out.cons = all.map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {cls: (e.className||'').toString().slice(0,80), ...r, bg: s.backgroundColor, pad: s.padding,
      parent: (e.parentElement?.className||'').toString().slice(0,50),
      txt: (e.innerText||'').trim().slice(0,50).replace(/\s+/g,' ')};
  });
  out.headings = [...main.querySelectorAll('h1,h2,h3,h4')].slice(0,60).map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    return {tag: e.tagName, fs: s.fontSize, lh: s.lineHeight, fw: s.fontWeight, ...r, txt: (e.innerText||'').trim().slice(0,50).replace(/\s+/g,' ')};
  });
  const f = document.querySelector('footer');
  if (f) out.footer = rect(f);
  return out;
}"""

res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for path in PAGES:
        for (w, h) in WIDTHS:
            ctx = br.new_context(viewport={"width": w, "height": h})
            pg = ctx.new_page()
            def _route(route):
                u = route.request.url
                if u.startswith("http://127.0.0.1") or "coolify-host-0.omx.services" in u:
                    route.continue_()
                else:
                    route.abort()
            pg.route("**/*", _route)
            pg.goto(MIRROR + path + ".html", wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_timeout(1800)
            try: pg.wait_for_load_state("load", timeout=20000)
            except Exception: pass
            pg.evaluate("() => { window.scrollTo(0, document.body.scrollHeight); }")
            pg.wait_for_timeout(1500)
            pg.evaluate("() => { window.scrollTo(0, 0); }")
            pg.wait_for_timeout(500)
            pg.evaluate("() => { document.querySelectorAll('.borlabs-cookie').forEach(e=>e.remove()); }")
            res[f"{path}@{w}"] = pg.evaluate(JS)
            ctx.close()
    br.close()
json.dump(res, open("orig_measure2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for k, v in res.items():
    print(k, "sh", v["sh"], "cons", len(v["cons"]))
