from playwright.sync_api import sync_playwright
JS=r"""()=>{const h=[...document.querySelectorAll('h3,h4,h5,figcaption,a,span,p')].find(e=>e.innerText&&e.innerText.trim()==='Apotheken'&&e.getBoundingClientRect().width>0);if(!h)return 'none';const out=[];let e=h;for(let i=0;i<7&&e;i++,e=e.parentElement){const s=getComputedStyle(e),b=e.getBoundingClientRect();out.push([e.tagName,e.className.toString().slice(0,40),s.borderTopWidth+' '+s.borderTopColor,s.borderRadius,s.boxShadow.slice(0,40),s.backgroundColor,Math.round(b.width),Math.round(b.height)])}return out}"""
with sync_playwright() as p:
  br=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in ['https://omlocal.de','http://localhost:3501']:
    for vw in (1440,390):
      pg=br.new_page(viewport={'width':vw,'height':900});pg.goto(base+'/',wait_until='networkidle');pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg.wait_for_timeout(800)
      print('==',base,vw)
      r=pg.evaluate(JS)
      for x in (r if isinstance(r,list) else [r]): print(' ',x)
