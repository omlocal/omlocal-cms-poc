from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (1440,390):
    for k,base in (('orig','https://omlocal.de'),('poc','http://localhost:3509')):
      pg=b.new_page(viewport={'width':w,'height':900});pg.goto(base+'/branchen/apotheken/',wait_until='networkidle');pg.add_style_tag(content='[id*=cookie i],[class*=cookie i],[class*=borlabs i]{display:none!important}')
      pg.wait_for_timeout(800)
      for nm,rx in (('vorteile','Vorteile von'),('feat','Effizientes Local SEO')):
        y=pg.evaluate("(rx)=>{const h=[...document.querySelectorAll('h2,h3')].find(e=>new RegExp(rx).test(e.innerText));return h.getBoundingClientRect().top+scrollY-40}",rx)
        pg.evaluate(f"window.scrollTo(0,{y})");pg.wait_for_timeout(500);pg.screenshot(path=f'shot-{nm}-{w}-{k}.png')
      pg.close()
