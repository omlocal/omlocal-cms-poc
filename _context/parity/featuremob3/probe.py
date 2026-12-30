"""Detail: alle sichtbaren Blattelemente in einem y-Bereich. python probe.py slug y0 y1 [width]"""
import sys
from playwright.sync_api import sync_playwright
CH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
s, y0, y1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); W = int(sys.argv[4]) if len(sys.argv) > 4 else 390
side = sys.argv[5] if len(sys.argv) > 5 else "both"
JS = r"""([y0,y1])=>{const sy=scrollY;const o=[];
document.querySelectorAll('h1,h2,h3,h4,p,li,img,a.elementor-button,a[class*=btn],a[class*=button],section,div').forEach(e=>{const r=e.getBoundingClientRect();const y=r.top+sy;
 if(r.height<2||y<y0||y>y1) return; const cs=getComputedStyle(e);
 const isLeaf=!/^(DIV|SECTION)$/.test(e.tagName); const pad=cs.paddingTop!=='0px'||cs.paddingBottom!=='0px'||cs.marginTop!=='0px'||cs.marginBottom!=='0px'||cs.rowGap!=='normal'&&cs.display.includes('flex');
 if(!isLeaf && !(pad && r.width>300)) return;
 o.push(`${e.tagName.padEnd(7)} y${Math.round(y)} h${Math.round(r.height)} x${Math.round(r.left)} w${Math.round(r.width)} pt${cs.paddingTop} pb${cs.paddingBottom} mt${cs.marginTop} mb${cs.marginBottom} gap${cs.rowGap} fs${cs.fontSize}/${cs.lineHeight} ${(e.className||'').toString().slice(0,45)} | ${(e.innerText||e.alt||'').replace(/\s+/g,' ').slice(0,30)}`)});return o.join('\n')}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    for nm, base in (("orig", "https://omlocal.de"), ("poc", "http://localhost:3512")):
        if side != "both" and side != nm: continue
        pg = b.new_page(viewport={"width": W, "height": 844})
        pg.goto(f"{base}/features/{s}/", wait_until="networkidle", timeout=90000)
        pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
        pg.wait_for_timeout(600)
        print(f"===== {nm}"); print(pg.evaluate(JS, [y0, y1]))
