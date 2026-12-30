from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (390,1440):
    pg=b.new_page(viewport={'width':w,'height':900});pg.goto('https://omlocal.de/pricing-rechner/',wait_until='networkidle')
    print(w,pg.evaluate(r"""()=>{let e=document.querySelectorAll('.elementor-price-table')[1];const o=[];for(let i=0;i<5;i++){e=e.parentElement;const c=getComputedStyle(e);o.push([e.className.slice(0,50),Math.round(e.getBoundingClientRect().height),c.minHeight,c.height,c.padding,c.display,c.flexGrow,c.alignSelf])}return o}"""))
  b.close()
