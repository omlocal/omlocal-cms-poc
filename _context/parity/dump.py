import sys
from playwright.sync_api import sync_playwright
w, y0, y1 = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); path = sys.argv[4] if len(sys.argv) > 4 else '/pricing-rechner/'
JS = r"""([y0,y1])=>{const o=[];document.querySelectorAll('h2,h3,p,li,a,button,input,img,div').forEach(e=>{const r=e.getBoundingClientRect();const y=r.top+scrollY;if(y<y0||y>y1||r.height<2)return;
const t=(e.innerText||e.alt||e.tagName).replace(/\s+/g,' ').trim().slice(0,30);if(e.tagName==='DIV'&&(e.children.length>0||!t))return;
o.push(`${Math.round(y)} ${e.tagName} ${Math.round(r.left)},${Math.round(r.width)}x${Math.round(r.height)} ${t}`)});return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
    for base in ('https://omlocal.de', 'http://localhost:3506'):
        pg = b.new_page(viewport={'width': w, 'height': 900}); pg.goto(base+path, wait_until='networkidle')
        pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
        pg.wait_for_timeout(500)
        print('##', base); [print('  ', x) for x in pg.evaluate(JS, [y0, y1])]
    b.close()
