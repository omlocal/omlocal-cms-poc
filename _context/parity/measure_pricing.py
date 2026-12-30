"""Messung /pricing/ + /pricing-rechner/ Original vs POC (localhost:3506).
Usage: python measure_pricing.py [out.json]"""
import json, sys
from playwright.sync_api import sync_playwright

ORIG, POC = "https://omlocal.de", "http://localhost:3506"
JS = r"""() => {
const n=s=>(s||'').replace(/\s+/g,' ').trim();
const R=el=>{const r=el.getBoundingClientRect();return [Math.round(r.left+scrollX),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]};
const o={H:document.documentElement.scrollHeight, h2:{}, btn:[], dark:[]};
document.querySelectorAll('h2').forEach(e=>{const t=n(e.innerText).slice(0,40); if(t&&e.getBoundingClientRect().height>0&&!(t in o.h2)) o.h2[t]=R(e)});
// Absatz->Button im Budget-Block
const h=[...document.querySelectorAll('h2')].find(e=>/Dein Budget/.test(e.innerText));
if(h){ const top=h.getBoundingClientRect().top+scrollY;
  const as=[...document.querySelectorAll('a')].filter(a=>/Demo-Termin/.test(a.innerText)&&a.getBoundingClientRect().height>0).map(a=>({t:a.getBoundingClientRect().top+scrollY,a})).filter(x=>x.t>top).sort((a,b)=>a.t-b.t);
  if(as[0]){ const a=as[0].a; const ps=[...document.querySelectorAll('p,li')].filter(p=>{const r=p.getBoundingClientRect();return r.height>0&&r.bottom+scrollY<=as[0].t+1&&r.top+scrollY>top}).sort((x,y)=>y.getBoundingClientRect().bottom-x.getBoundingClientRect().bottom);
    o.btn=[R(a), ps[0]? Math.round(as[0].t-(ps[0].getBoundingClientRect().bottom+scrollY)):null, ps[0]?n(ps[0].innerText).slice(0,30):'']; } }
// dunkle Flaechen (bg rgb 41) > 300 breit
document.querySelectorAll('section,div').forEach(e=>{const c=getComputedStyle(e).backgroundColor;const r=e.getBoundingClientRect(); if(/rgb\((41|45|51), ?(41|45|51)/.test(c)&&r.width>300&&r.height>3) o.dark.push(R(e))});
return o;}"""

def run(out):
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
        for w, hh in ((1440, 900), (390, 844)):
            for path in ('/pricing/', '/pricing-rechner/'):
                for name, base in (('orig', ORIG), ('poc', POC)):
                    pg = b.new_page(viewport={'width': w, 'height': hh})
                    pg.goto(base + path, wait_until='networkidle', timeout=90000)
                    pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}")
                    pg.wait_for_timeout(800)
                    d = pg.evaluate(JS)
                    pg.screenshot(path=f"{out.rsplit('.',1)[0]}-{name}-{path.strip('/')}-{w}.png", full_page=True)
                    res[f"{path}|{w}|{name}"] = d
                    pg.close()
        b.close()
    json.dump(res, open(out, 'w'), indent=1, ensure_ascii=False)
    for path in ('/pricing/', '/pricing-rechner/'):
        for w in (1440, 390):
            o, q = res[f"{path}|{w}|orig"], res[f"{path}|{w}|poc"]
            print(f"== {path} {w}  H {o['H']} -> {q['H']}")
            for t, bo in o['h2'].items():
                bq = q['h2'].get(t)
                flag = '' if bq == bo else '  <>'
                print(f"  h2 {t[:34]:34} {bo} -> {bq}{flag}")
            print("  btn", o['btn'], '->', q['btn'])
            print("  dark", [d for d in o['dark'] if d[3] < 60], '->', [d for d in q['dark'] if d[3] < 60])

if __name__ == '__main__':
    run(sys.argv[1] if len(sys.argv) > 1 else 'C:/Users/ChristophEhrke/cms-pricing2/_context/parity/m.json')
