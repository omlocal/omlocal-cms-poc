import sys, json
from playwright.sync_api import sync_playwright
path, w = sys.argv[1], int(sys.argv[2]); pats = sys.argv[3:]
JS = r"""(pats)=>{const out={};for(const p of pats){const re=new RegExp(p);
const el=[...document.querySelectorAll('h1,h2,h3,p,a,li,img')].find(e=>re.test(e.innerText||e.alt||'')&&e.getBoundingClientRect().height>0);
if(!el){out[p]=null;continue}const ch=[];let e=el;for(let i=0;i<7&&e&&e!==document.body;i++,e=e.parentElement){const r=e.getBoundingClientRect(),c=getComputedStyle(e);
ch.push(`${e.tagName.toLowerCase()}.${(e.className||'').toString().slice(0,60)} [${Math.round(r.left)},${Math.round(r.top+scrollY)},${Math.round(r.width)}x${Math.round(r.height)}] pad ${c.padding} mar ${c.margin} fs ${c.fontSize}/${c.lineHeight} disp ${c.display} ${c.flexDirection} ai ${c.alignItems} bg ${c.backgroundColor} maxw ${c.maxWidth}`)}out[p]=ch}return out}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
    for base in ('https://omlocal.de', 'http://localhost:3506'):
        pg = b.new_page(viewport={'width': w, 'height': 900}); pg.goto(base+path, wait_until='networkidle')
        pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
        print('#####', base)
        for k, v in pg.evaluate(JS, pats).items():
            print('--', k); [print('   ', x) for x in (v or [])]
    b.close()
