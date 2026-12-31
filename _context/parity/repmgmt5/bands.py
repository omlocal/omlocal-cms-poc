import json, sys, os
from playwright.sync_api import sync_playwright
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
B = {"orig": "https://omlocal.de", "poc": os.environ.get("DG_POC", "http://localhost:3525")}
JS = r"""() => {
const vis = el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  return r.width>1 && r.height>1 && cs.display!=='none' && cs.visibility!=='hidden' && parseFloat(cs.opacity)>0.01; };
const info = el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  return {tag:el.tagName.toLowerCase(), cls:(el.className||'').toString().slice(0,90),
    y:Math.round(r.top+scrollY), h:Math.round(r.height), w:Math.round(r.width),
    bg:cs.backgroundColor, pad:cs.paddingTop+' '+cs.paddingBottom,
    head:((el.querySelector('h1,h2,h3')||el).innerText||'').replace(/\s+/g,' ').trim().slice(0,55)}; };
const root = document.querySelector('main') || document.body;
let out = [];
const walk = (el, depth) => {
  for (const c of el.children) {
    if (!vis(c)) continue;
    const r = c.getBoundingClientRect();
    if (r.height < 60) continue;
    out.push({...info(c), depth});
    if (depth < 2 && r.height > 700) walk(c, depth+1);
  }
};
walk(root, 0);
return {h:document.documentElement.scrollHeight, bands: out};
}"""
paths = sys.argv[1:]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    for w, hh in ((1440, 900), (390, 844)):
        c = br.new_context(viewport={"width": w, "height": hh})
        pg = c.new_page()
        for path in paths:
            for side, base in B.items():
                pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
                try: pg.wait_for_load_state("networkidle", timeout=12000)
                except Exception: pass
                pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}")
                pg.wait_for_timeout(600)
                d = pg.evaluate(JS)
                print(f"===== {path} {w} {side} H={d['h']}")
                for b in d["bands"]:
                    print(f"  d{b['depth']} y={b['y']:5d} h={b['h']:4d} w={b['w']:4d} {b['tag']:7s} {b['cls'][:55]:55s} | {b['head']}")
        c.close()
    br.close()
