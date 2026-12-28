from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    pg = br.new_page(viewport={"width": 390, "height": 844})
    pg.goto("http://127.0.0.1:3317/features/local-ads/", wait_until="domcontentloaded")
    pg.wait_for_timeout(2000)
    print(pg.evaluate("""() => [...document.querySelectorAll('[data-block]')].map(e => {
      const r = e.getBoundingClientRect();
      return {blk: e.getAttribute('data-block'), tag: e.tagName, y: Math.round(r.y+scrollY), h: Math.round(r.height),
              parent: e.parentElement.getAttribute('data-block') || e.parentElement.className.slice(0,30)};
    })"""))
    br.close()
