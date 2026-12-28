"""CSS-Kandidat per add_style_tag in /features/local-pages/ (390) einspielen und Ankerpositionen gegen orig-jina messen.
Usage: python tune_lp.py candidate.css [width]"""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
css = open(sys.argv[1], encoding='utf-8').read() if len(sys.argv) > 1 and sys.argv[1] != '-' else ''
W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
REF = {'InfoBox-H2': 1551, 'Warum-H2': 2044, 'Vorteile-H2': 3266, 'Wie-H2': 4037, 'Fazit': 5355, 'Footer': 5980, 'H': 7421}
JS = r"""() => {const y=e=>e?Math.round(e.getBoundingClientRect().top+scrollY):null;
 const h2=[...document.querySelectorAll('main h2')]; const f=t=>h2.find(e=>e.innerText.startsWith(t));
 return {'InfoBox-H2':y(f('Was sind')),'Warum-H2':y(f('Warum')),'Vorteile-H2':y(f('Die Vorteile')),'Wie-H2':y(f('Wie OMlocal')),
 'Fazit':y(document.querySelector('[data-block=ctaBanner]')),'Footer':y(document.querySelector('footer')),'H':document.documentElement.scrollHeight}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    pg = b.new_page(viewport={'width': W, 'height': 844})
    pg.goto('http://127.0.0.1:%s/features/local-pages/' % __import__('os').environ.get('PORT','3341'), wait_until='networkidle')
    if css: pg.add_style_tag(content=css)
    pg.wait_for_timeout(500)
    r = pg.evaluate(JS)
    for k, v in r.items():
        print(f'{k:12s} poc={v}  ref={REF[k] if W == 390 else "-"}  d={v - REF[k] if W == 390 else ""}')
    if '-v' in sys.argv:
        print(pg.evaluate(r"""() => [...document.querySelectorAll('main .blocks > *, [data-block=ctaBanner] *')].filter(e=>e.getBoundingClientRect().height>30).slice(0,40).map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return `${Math.round(r.top+scrollY)} h=${Math.round(r.height)} ${e.tagName} ${e.dataset.block||''} ${(e.className||'').toString().slice(0,40)} m=${cs.marginTop}/${cs.marginBottom} p=${cs.paddingTop}/${cs.paddingBottom}`}).join('\n')"""))
    pg.screenshot(path=f'tune_lp_{W}.png', full_page=True)
    b.close()
