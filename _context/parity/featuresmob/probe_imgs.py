from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
PAGES = ["announcements", "monitoring-reporting", "local-ads", "local-listing-management",
         "local-pages", "storefinder", "reputation-management"]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for slug in PAGES:
        pg = br.new_page(viewport={"width": 1440, "height": 900})
        fails = []
        pg.on("requestfailed", lambda r: fails.append(r.url[:100]))
        pg.on("response", lambda r: fails.append(f"{r.status} {r.url[:100]}") if r.status >= 400 else None)
        def _route(route):
            u = route.request.url
            if u.startswith("http://127.0.0.1") or "coolify-host-0.omx.services" in u:
                route.continue_()
            else:
                route.abort()
        pg.route("**/*", _route)
        pg.goto(f"http://127.0.0.1:8771/features-{slug}.html", wait_until="domcontentloaded")
        pg.wait_for_timeout(1500)
        for y in range(0, 9000, 700):
            pg.evaluate(f"window.scrollTo(0,{y})")
            pg.wait_for_timeout(250)
        pg.wait_for_timeout(2000)
        bad = pg.evaluate("""() => [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => (i.currentSrc||i.src||'').slice(-90))""")
        print(slug, "SH", pg.evaluate("document.documentElement.scrollHeight"), "imgs", pg.evaluate("document.images.length"), "bad", len(bad), "fails", len(fails))
        for b in bad[:4]:
            print("   bad:", b)
        pg.close()
    br.close()
