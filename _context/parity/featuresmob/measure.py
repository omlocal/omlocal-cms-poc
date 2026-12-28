"""Sektionsmessung POC + Original-Mirror (Feature-Detailseiten)."""
import json, sys, os
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]
WIDTHS = [(1440, 900), (390, 844)]

JS_POC = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const wrap = document.querySelector('main .blocks') || document.querySelector('main');
  let secs = [...wrap.children].filter(e => e.getBoundingClientRect().height > 0);
  const secs2 = secs.flatMap(e => (e.getAttribute('data-block') ? [e] : [...e.children].filter(c => c.getBoundingClientRect().height > 0)));
  const secsF = secs2;
  return {sh: document.documentElement.scrollHeight, bodyH: document.body.scrollHeight,
    blocks: secsF.map(e => {
      const s = getComputedStyle(e); const r = rect(e);
      return {block: e.getAttribute('data-block') || e.tagName, ...r, bg: s.backgroundColor,
        pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom,
        txt: (e.innerText||'').trim().slice(0,70).replace(/\s+/g,' ')};
    }),
    footer: (() => { const f = document.querySelector('footer'); if (!f) return null; const s = getComputedStyle(f); const r = rect(f); return {...r, pt: s.paddingTop, pb: s.paddingBottom, bg: s.backgroundColor, txt: (f.innerText||'').trim().slice(0,60).replace(/\s+/g,' ')}; })(),
    header: (() => { const f = document.querySelector('header'); if (!f) return null; return rect(f); })()};
}"""

JS_ORIG = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const main = document.querySelector('main') || document.body;
  let secs = [...document.querySelectorAll('.e-con.e-parent')];
  return {sh: document.documentElement.scrollHeight, bodyH: document.body.scrollHeight,
    nParent: secs.length,
    blocks: secs.map(e => {
      const s = getComputedStyle(e); const r = rect(e);
      const head = e.querySelector('h1,h2,h3,h4');
      return {block: e.getAttribute('data-id') || '', cls: (e.className||'').toString().slice(0,70), ...r, bg: s.backgroundColor,
        pt: s.paddingTop, pb: s.paddingBottom, mt: s.marginTop, mb: s.marginBottom,
        head: head ? {tag: head.tagName, txt: head.innerText.trim().slice(0,60), ...rect(head), fs: getComputedStyle(head).fontSize, lh: getComputedStyle(head).lineHeight} : null,
        txt: (e.innerText||'').trim().slice(0,70).replace(/\s+/g,' ')};
    })};
}"""


def run(mode, only=None):
    out = {}
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=EXE)
        for slug in PAGES:
            if only and slug not in only:
                continue
            for (w, h) in WIDTHS:
                ctx = br.new_context(viewport={"width": w, "height": h})
                pg = ctx.new_page()
                def _route(route):
                    u = route.request.url
                    if mode == "orig":
                        if u.startswith("http://127.0.0.1") or "coolify-host-0.omx.services" in u:
                            route.continue_()
                        else:
                            route.abort()
                    else:
                        if u.startswith("http://127.0.0.1") or u.startswith("data:"):
                            route.continue_()
                        else:
                            route.abort()
                pg.route("**/*", _route)
                url = (f"http://127.0.0.1:8771/features-{slug}.html" if mode == "orig"
                       else f"http://127.0.0.1:3317/features/{slug}/")
                pg.goto(url, wait_until="domcontentloaded", timeout=90000)
                pg.wait_for_timeout(1500)
                try:
                    pg.wait_for_load_state("load", timeout=20000)
                except Exception:
                    pass
                # lazy images / animations durchscrollen (schrittweise, damit alles laedt)
                total = pg.evaluate("document.documentElement.scrollHeight")
                y = 0
                while y < total:
                    pg.evaluate(f"window.scrollTo(0, {y})")
                    pg.wait_for_timeout(350)
                    y += 600
                    total = pg.evaluate("document.documentElement.scrollHeight")
                pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
                pg.wait_for_timeout(800)
                # warten bis alle Bilder fertig sind
                for _ in range(40):
                    pending = pg.evaluate("() => [...document.images].filter(i => !i.complete).length")
                    if pending == 0:
                        break
                    pg.wait_for_timeout(500)
                pg.evaluate("() => window.scrollTo(0, 0)")
                pg.wait_for_timeout(500)
                pg.evaluate("() => { document.querySelectorAll('.borlabs-cookie, #borlabs-cookie').forEach(e=>e.remove()); }")
                key = f"{slug}@{w}"
                out[key] = pg.evaluate(JS_ORIG if mode == "orig" else JS_POC)
                ctx.close()
        br.close()
    return out


if __name__ == "__main__":
    mode = sys.argv[1]
    only = sys.argv[2].split(",") if len(sys.argv) > 2 and sys.argv[2] else None
    res = run(mode, only)
    dst = os.path.join(HERE, f"{mode}_measure.json")
    json.dump(res, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, v in res.items():
        print(k, "sh=", v["sh"], "blocks=", len(v["blocks"]))
