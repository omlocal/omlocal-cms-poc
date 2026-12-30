import sys
from playwright.sync_api import sync_playwright
w = int(sys.argv[1])
JS = r"""()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Dein Budget/.test(e.innerText));const top=h.getBoundingClientRect().top;
const a=[...document.querySelectorAll('a')].filter(a=>/Demo-Termin/.test(a.innerText)&&a.getBoundingClientRect().top>top)[0];
const out=[];for(const e of [a,...a.querySelectorAll('*')]){const c=getComputedStyle(e),r=e.getBoundingClientRect();out.push(`${e.tagName} ${Math.round(r.width)}x${Math.round(r.height)} pad ${c.padding} gap ${c.gap} fs ${c.fontSize} ls ${c.letterSpacing} ff ${c.fontFamily.slice(0,20)} fw ${c.fontWeight} mar ${c.margin} bw ${c.borderWidth} disp ${c.display}`)}return out}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
    for base in ('https://omlocal.de', 'http://localhost:3506'):
        pg = b.new_page(viewport={'width': w, 'height': 900}); pg.goto(base+'/pricing/', wait_until='networkidle')
        print('##', base); [print('  ', x) for x in pg.evaluate(JS)]
    b.close()
