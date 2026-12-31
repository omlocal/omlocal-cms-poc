import sys, json
from playwright.sync_api import sync_playwright
url = sys.argv[1]; w = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
JS = r"""() => {
 const out = {H: document.documentElement.scrollHeight, secs: [], els: []};
 const main = document.querySelector('main') || document.body;
 let secs = [...document.querySelectorAll('[data-elementor-type="wp-page"] > .e-con, [data-elementor-type="wp-page"] > section, main > section, main > div > section, main section')];
 secs = secs.filter(s => !secs.some(p => p !== s && p.contains(s)));
 for (const s of secs) { const r = s.getBoundingClientRect(); const cs = getComputedStyle(s);
   out.secs.push({top: Math.round(r.top+scrollY), h: Math.round(r.height), pt: cs.paddingTop, pb: cs.paddingBottom, txt: (s.innerText||'').trim().slice(0,40).replace(/\s+/g,' ')}); }
 for (const e of document.querySelectorAll('h1,h2,h3,p,img,ul')) { const r = e.getBoundingClientRect(); if (!r.height) continue; const cs=getComputedStyle(e);
   out.els.push({t: e.tagName, x: Math.round(r.left), y: Math.round(r.top+scrollY), w: Math.round(r.width), h: Math.round(r.height), fs: cs.fontSize, mt: cs.marginTop, mb: cs.marginBottom, txt: (e.innerText||e.alt||'').trim().slice(0,30).replace(/\s+/g,' ')}); }
 return out; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
    pg = b.new_page(viewport={'width': w, 'height': 900})
    pg.goto(url, wait_until='networkidle', timeout=90000)
    pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0)}")
    pg.wait_for_timeout(1500)
    d = pg.evaluate(JS)
    print('H', d['H'])
    for s in d['secs']: print('S', s)
    for e in d['els']: print('E', e['t'], e['x'], e['y'], e['w'], e['h'], e['fs'], e['mt'], e['mb'], e['txt'])
    b.close()
