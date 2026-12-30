import sys,json
from playwright.sync_api import sync_playwright
JS=r"""()=>[...document.querySelectorAll('main a, main button, a')].filter(a=>/Mehr erfahren|Jetzt Demo buchen|Demo-Termin/.test(a.innerText)&&a.getBoundingClientRect().height>0&&!a.closest('header')).map(a=>{const s=getComputedStyle(a),b=a.getBoundingClientRect();return [a.innerText.trim().slice(0,20),Math.round(b.top+scrollY),s.backgroundColor,s.boxShadow.slice(0,40),Math.round(b.width),Math.round(b.height),s.gap,s.padding,a.className.slice(0,50)]})"""
with sync_playwright() as p:
  br=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1:]:
    pg=br.new_page(viewport={'width':1440,'height':900})
    for path in ['/','/pricing/','/branchen/apotheken/']:
      pg.goto(base+path,wait_until='networkidle');print('==',base,path)
      for r in pg.evaluate(JS): print(' ',r)
