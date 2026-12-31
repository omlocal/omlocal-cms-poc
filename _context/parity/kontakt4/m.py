import json,sys
from playwright.sync_api import sync_playwright
tag=sys.argv[1] if len(sys.argv)>1 else 'x'
JS='''()=>{const H=document.documentElement.scrollHeight;const out=[];
const sel=document.querySelector('main[data-page-slug]')?'main > .blocks > *, header, footer, main':'[data-elementor-type] > .elementor-element, header, footer, .elementor-location-header, .elementor-location-footer';
document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();out.push([e.tagName+'.'+(e.className+'').slice(0,40)+(e.dataset.block?'#'+e.dataset.block:''),Math.round(r.top+scrollY),Math.round(r.height)])});
const t=[...document.querySelectorAll('h1,h2,h3,iframe,form,.fp,[data-brevo-state]')].map(e=>{const r=e.getBoundingClientRect();return [e.tagName,(e.innerText||e.className||'').slice(0,30),Math.round(r.top+scrollY),Math.round(r.height),getComputedStyle(e).backgroundImage.slice(0,40)]});
return {H,out,t}}'''
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for name,url in [('orig','https://omlocal.de/kontakt/'),('poc','http://localhost:3520/kontakt/')]:
    for w in (1440,390):
      pg=b.new_page(viewport={'width':w,'height':900});pg.goto(url,wait_until='networkidle');pg.wait_for_timeout(1500)
      pg.screenshot(path=f'{name}-{w}-{tag}.png',full_page=True)
      r=pg.evaluate(JS);print('==',name,w,r['H']);[print(' ',x) for x in r['out']];[print('  T',x) for x in r['t']]
      pg.close()
