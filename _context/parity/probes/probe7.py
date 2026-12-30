from playwright.sync_api import sync_playwright
import sys
J=r"""()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Nutze die Chance/.test(e.innerText));let c=h;for(let i=0;i<6;i++)c=c.parentElement;return [...c.querySelectorAll('img,[style*=background],.elementor-cta__bg')].map(e=>e.tagName+' '+e.className.toString().slice(0,40)+' '+(e.alt||'')+' bg='+getComputedStyle(e).backgroundImage.slice(0,80)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1:]:
    pg=b.new_page(viewport={'width':1440,'height':900});pg.goto(base+'/branchen/apotheken/',wait_until='networkidle');print(base,pg.evaluate(J))
