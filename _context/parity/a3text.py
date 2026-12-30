import json, sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1]
JS=r"""(needle)=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){if(n.nodeValue.includes(needle)){let e=n.parentElement;const chain=[];for(let i=0;i<7&&e;i++,e=e.parentElement){const cs=getComputedStyle(e),r=e.getBoundingClientRect();chain.push(`${e.tagName}.${(e.className||'').toString().slice(0,60)} ta=${cs.textAlign} jc=${cs.justifyContent} ai=${cs.alignItems} disp=${cs.display} x=${Math.round(r.left)} w=${Math.round(r.width)} fs=${cs.fontSize} fw=${cs.fontWeight} c=${cs.color}`);}
 const li=n.parentElement.closest('li'); let ic=null; if(li){const s=li.querySelector('svg,i'); if(s){const p=s.tagName==='svg'?(s.querySelector('path')||s):s; const r=s.getBoundingClientRect(); ic=`${s.tagName} fill=${getComputedStyle(p).fill} color=${getComputedStyle(s).color} x=${Math.round(r.left)} w=${Math.round(r.width)}`;}}
 out.push({chain,ic});break;}}return out;}"""
pairs=json.loads(sys.argv[2])
with sync_playwright() as p:
    br=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
    pg=br.new_page(viewport={"width":390,"height":844})
    for path,needles in pairs:
        pg.goto(BASE+path,wait_until="networkidle",timeout=60000);pg.wait_for_timeout(1000)
        for nd in needles:
            print("==",path,nd)
            for o in pg.evaluate(JS,nd):
                print("  icon:",o["ic"])
                for c in o["chain"]: print("   ",c)
    br.close()
