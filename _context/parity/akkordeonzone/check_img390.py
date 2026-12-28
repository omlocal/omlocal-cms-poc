import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    c = b.new_context(viewport={"width": 390, "height": 844})
    pg = c.new_page(); pg.goto("http://127.0.0.1:3587/features/monitoring-reporting/", wait_until="networkidle")
    img = pg.locator('[data-has-accordion="true"] img').first
    print("before scroll", img.evaluate("i=>[i.complete,i.naturalWidth,i.loading,i.currentSrc.slice(-60)]"))
    img.scroll_into_view_if_needed(); pg.wait_for_timeout(1500)
    print("after scroll", img.evaluate("i=>[i.complete,i.naturalWidth,i.loading,i.currentSrc.slice(-60)]"))
    sec = pg.locator('[data-has-accordion="true"]').first
    sec.screenshot(path=sys.argv[1])
    b.close()
