from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  pg=b.new_page(viewport={'width':390,'height':900});pg.goto(url,wait_until='networkidle')
  print(pg.evaluate(r"""()=>{const t=document.querySelectorAll('.elementor-price-table')[1];if(!t)return 'none';const w=t.parentElement;
  return [...w.children].map(c=>[c.className,c.getBoundingClientRect().height,getComputedStyle(c).padding, c.outerHTML.slice(0,200)]).concat([...t.children].map(c=>[c.className,c.getBoundingClientRect().height,getComputedStyle(c).padding]))
  .concat([[getComputedStyle(w).padding, getComputedStyle(w.parentElement).padding, w.parentElement.getBoundingClientRect().height]])}"""))
  li=pg.evaluate(r"""()=>{const t=document.querySelectorAll('.elementor-price-table')[1];if(!t)return 'none';const s=t.querySelectorAll('li')[1];const sp=s.querySelector('span');const d=s.querySelector('div');return [getComputedStyle(d).width,getComputedStyle(sp).fontFamily,sp.getBoundingClientRect().width, d.innerHTML.replace(/<svg[\s\S]*?<\/svg>/,'SVG')]}""")
  print(li)
  b.close()
