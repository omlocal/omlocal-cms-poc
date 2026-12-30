from playwright.sync_api import sync_playwright
JS=r"""()=>{const h=[...document.querySelectorAll('li,p')].find(e=>/Bessere Kundenerfahrung/.test(e.innerText)&&e.innerText.length<200);const o=[];for(let e=h;e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.borderTopWidth!=='0px')o.push([e.tagName,e.className.toString().slice(0,30),s.backgroundColor,s.borderTopWidth+' '+s.borderTopColor,s.boxShadow.slice(0,36),Math.round(e.getBoundingClientRect().width)])}return o}"""
with sync_playwright() as p:
  br=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for b in ['https://omlocal.de','http://localhost:3501']:
    for vw in (1440,390):
      pg=br.new_page(viewport={'width':vw,'height':900});pg.goto(b+'/',wait_until='networkidle');print(b,vw,pg.evaluate(JS))
