import sys
from playwright.sync_api import sync_playwright
base,tag=sys.argv[1],sys.argv[2]
P={"home":"/","apotheken":"/branchen/apotheken/","local-ads":"/features/local-ads/"}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
  pg=b.new_page(viewport={"width":390,"height":844})
  for n,u in P.items():
    pg.goto(base+u,wait_until="networkidle");pg.wait_for_timeout(1000)
    pg.add_style_tag(content="[id*=cookie i],[class*=cookie i],[class*=consent i],#BorlabsCookieBox{display:none!important}")
    pg.screenshot(path=f"shots/{tag}-{n}-top.png")
    if n!="home":
      el=pg.locator("text=Hervorragende Sichtbarkeit" if n=="apotheken" else "text=Geografisch zielgerichtet").first
      el.scroll_into_view_if_needed();pg.wait_for_timeout(500);pg.screenshot(path=f"shots/{tag}-{n}-list.png")
    else:
      pg.locator("text=Konsistente Daten").first.scroll_into_view_if_needed();pg.wait_for_timeout(500);pg.screenshot(path=f"shots/{tag}-{n}-list.png")
  b.close()
