from playwright.sync_api import sync_playwright
J="""()=>{const a=[...document.querySelectorAll('a')].find(x=>/Demo-Termin/.test(x.innerText)&&!x.closest('header'));let e=a,o=[];for(let i=0;i<6&&e;i++,e=e.parentElement){const c=getComputedStyle(e),r=e.getBoundingClientRect();o.push(e.tagName+'.'+String(e.className).slice(0,40)+' x='+Math.round(r.left)+' w='+Math.round(r.width)+' pad='+c.padding+' disp='+c.display)}return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
  for B in ["https://omlocal.de","http://localhost:3503"]:
    pg=b.new_page(viewport={"width":390,"height":844});pg.goto(B+"/use-cases/",wait_until="networkidle");print(B);[print(' ',l) for l in pg.evaluate(J)];pg.close()
