from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    pg = br.new_page(viewport={"width": 390, "height": 844})
    pg.goto("http://127.0.0.1:3317/features/local-ads/", wait_until="domcontentloaded")
    pg.wait_for_timeout(1500)
    for r in pg.evaluate("""() => { const m=document.querySelector('main'); return [...m.children].map(e=>({tag:e.tagName, blk:e.getAttribute('data-block'), h:Math.round(e.getBoundingClientRect().height), y:Math.round(e.getBoundingClientRect().y+scrollY), cls:(e.className||'').slice(0,70)})); }"""):
        print(r)
    print("SH", pg.evaluate("document.documentElement.scrollHeight"))
    br.close()
