"""Misst die Feature-Split-Zeilen (Icon/Label/H3/Text/Button/Bild) in Original-Mirror und POC."""
import json, sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
POC = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3311"
OUT = sys.argv[2] if len(sys.argv) > 2 else None
SLUGS = ["apotheken", "zahnaerzte", "fachhandel"]
JS = r"""(titles) => {
 const R = e => { const b=e.getBoundingClientRect(); return [Math.round(b.y+scrollY), Math.round(b.height), Math.round(b.x), Math.round(b.width)]; };
 const res = {sh: document.documentElement.scrollHeight};
 const h3s = [...document.querySelectorAll('h3')].filter(h => titles.some(t => h.innerText.trim().startsWith(t)));
 res.rows = h3s.map(h => {
   let row = h; while (row && !(row.querySelector('img') && row.querySelector('h3') === h && row.getBoundingClientRect().width > innerWidth*0.6)) row = row.parentElement;
   if (!row) return {t: h.innerText};
   // outer section = walk up while still a single feature
   let col = h; while (col.parentElement && !col.parentElement.querySelector('img')) col = col.parentElement;
   const kids = [...col.children].map(k => { const s=getComputedStyle(k); return {tag:k.tagName, cls:(k.className||'').toString().slice(0,40), r:R(k), mt:s.marginTop, mb:s.marginBottom, pt:s.paddingTop, pb:s.paddingBottom, fs:s.fontSize, txt:(k.innerText||'').trim().slice(0,25)}; });
   const img = row.querySelector('img'); const btn = col.querySelector('a[href]:not([href^="#"])');
   const rs = getComputedStyle(row), cs = getComputedStyle(col);
   return {t: h.innerText.trim().slice(0,30), row: R(row), rowPad: rs.padding, rowGap: rs.gap, col: R(col), colPad: cs.padding, colGap: cs.gap,
           img: img ? R(img) : null, imgRad: img ? getComputedStyle(img).borderRadius : null, btn: btn ? R(btn) : null, kids};
 });
 return res;
}"""
TITLES = ["Effizientes Local SEO", "Intuitiver Store Finder", "Effektive Ankündigungen"]
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for src in ["orig", "poc"]:
        for slug in SLUGS:
            for w, hgt in [(1440, 900), (390, 844)]:
                ctx = br.new_context(viewport={"width": w, "height": hgt}); pg = ctx.new_page()
                if src == "orig":
                    pg.route("**/*", lambda r: r.continue_() if (r.request.url.startswith("http://127.0.0.1") or "coolify-host-0" in r.request.url) else r.abort())
                    pg.goto(f"http://127.0.0.1:8777/branchen-{slug}.html", wait_until="domcontentloaded", timeout=60000); pg.wait_for_timeout(1800)
                    try: pg.wait_for_load_state("load", timeout=20000)
                    except Exception: pass
                else:
                    pg.goto(f"{POC}/branchen/{slug}/", wait_until="load", timeout=60000); pg.wait_for_timeout(800)
                H = pg.evaluate("document.documentElement.scrollHeight")
                for y in range(0, H, 800): pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(40)
                pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(500)
                res[f"{src}:{slug}@{w}"] = pg.evaluate(JS, TITLES); ctx.close()
    br.close()
if OUT: json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for slug in SLUGS:
    for w in (1440, 390):
        o, q = res[f"orig:{slug}@{w}"], res[f"poc:{slug}@{w}"]
        print(f"== {slug}@{w} sh orig {o['sh']} poc {q['sh']}")
        for a, b in zip(o["rows"], q["rows"]):
            print(" ", a["t"]); 
            for k in ("row","rowPad","rowGap","col","colPad","colGap","img","imgRad","btn"): print(f"    {k:7s} O {a.get(k)}  P {b.get(k)}")
            for x in a.get("kids", []): print("    O.kid", x)
            for x in b.get("kids", []): print("    P.kid", x)
