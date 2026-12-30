"""Sektionshoehen + Seitenhoehe Original vs POC. python sec.py OUT.json [width] [pages...]"""
import json, sys
from playwright.sync_api import sync_playwright
CH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
ORIG, POC = "https://omlocal.de", "http://localhost:3512"
PAGES = ["local-pages", "local-ads", "reputation-management", "storefinder", "monitoring-reporting"]
JS = r"""() => {
const vis=e=>{const r=e.getBoundingClientRect();const c=getComputedStyle(e);return r.height>1&&c.display!=='none'&&c.visibility!=='hidden'};
const sy=scrollY;
// Original: elementor top sections; POC: main > children
let secs=[...document.querySelectorAll('[data-elementor-type="wp-page"] > .e-con, [data-elementor-type="wp-page"] > section, [data-elementor-type="wp-page"] > div > .e-con')];
const hero=document.querySelector('[data-elementor-type="single-page"] > .e-con, [data-elementor-type="single-post"] > .e-con');
if(secs.length && hero && !secs.includes(hero)) secs.unshift(hero);
if(!secs.length){ let e=document.querySelector('main'); while(e.children.length && [...e.children].filter(vis).length<3){ e=[...e.children].sort((a,b)=>b.getBoundingClientRect().height-a.getBoundingClientRect().height)[0]; } secs=[...e.children]; }
const out=secs.filter(vis).map(e=>{const r=e.getBoundingClientRect();const h=e.querySelector('h1,h2,h3');
 return {y:Math.round(r.top+sy),h:Math.round(r.height),t:(h?h.innerText:e.innerText).replace(/\s+/g,' ').trim().slice(0,40)}});
const hs=[...document.querySelectorAll('h1,h2,h3,img')].filter(vis).map(e=>{const r=e.getBoundingClientRect();
 return {tag:e.tagName,y:Math.round(r.top+sy),x:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height),t:(e.innerText||e.alt||(e.currentSrc||'').split('/').pop()).replace(/\s+/g,' ').trim().slice(0,40)}});
return {H:document.body.scrollHeight, secs:out, els:hs};
}"""
out = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
pages = sys.argv[3:] or PAGES
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    for side, base in (("orig", ORIG), ("poc", POC)):
        ctx = b.new_context(viewport={"width": W, "height": 844 if W < 800 else 900})
        pg = ctx.new_page()
        for s in pages:
            pg.goto(f"{base}/features/{s}/", wait_until="networkidle", timeout=90000)
            for sel in ["button:has-text('Alle akzeptieren')", "button:has-text('Akzeptieren')", "a:has-text('Alle akzeptieren')", "button:has-text('Zustimmen')"]:
                try:
                    bt = pg.locator(sel).first
                    if bt.is_visible(timeout=300): bt.click(timeout=1500); break
                except Exception: pass
            pg.add_style_tag(content="[id*=cookie i],[class*=borlabs i],#BorlabsCookieBox{display:none!important}")
            pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}")
            pg.wait_for_timeout(800)
            res.setdefault(s, {})[side] = pg.evaluate(JS)
        ctx.close()
json.dump(res, open(out, "w", encoding="utf8"), indent=1, ensure_ascii=False)
for s in pages:
    o, q = res[s]["orig"], res[s]["poc"]
    print(f"== {s} W{W}: orig {o['H']} poc {q['H']} diff {q['H']-o['H']}")
    for i in range(max(len(o['secs']), len(q['secs']))):
        a = o['secs'][i] if i < len(o['secs']) else {}; c = q['secs'][i] if i < len(q['secs']) else {}
        print(f"  {a.get('y','')!s:>5} {a.get('h','')!s:>5} {a.get('t','')[:28]:28} | {c.get('y','')!s:>5} {c.get('h','')!s:>5} {c.get('t','')[:28]}")
