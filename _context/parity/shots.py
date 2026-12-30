from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  br=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for n,base in [('orig','https://omlocal.de'),('poc','http://localhost:3501')]:
    for vw,y in [(1440,1850),(390,2000)]:
      pg=br.new_page(viewport={'width':vw,'height':1100})
      pg.goto(base+'/',wait_until='networkidle')
      pg.evaluate("document.querySelectorAll('[id*=cookie i],[class*=cookie i],[class*=borlabs i],#BorlabsCookieBox,[id*=consent i]').forEach(e=>e.remove())")
      pg.evaluate(f"window.scrollTo(0,{y})");pg.wait_for_timeout(600)
      pg.screenshot(path=f'shots/home-{n}-{vw}.png')
