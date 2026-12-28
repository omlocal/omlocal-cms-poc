"""Verifikation: alle Bilder auf / und /branchen/ laden (naturalWidth>0), 0 imgproxy-Fehler.
Aufruf: python.exe verify-media.py http://127.0.0.1:3222"""
import json
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3222"
PAGES = sys.argv[3].split(",") if len(sys.argv) > 3 else ["/", "/branchen/"]

out = {}
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=sys.argv[2]
        if len(sys.argv) > 2
        else r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe"
    )
    for path in PAGES:
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        console_errors = []
        failed = []
        requests = []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("response", lambda r: (failed.append({"url": r.url, "status": r.status}) if r.status >= 400 else None, requests.append(r.url)))
        page.on("requestfailed", lambda r: failed.append({"url": r.url, "status": "failed"}))
        resp = page.goto(BASE + path, wait_until="load", timeout=60000)
        # Lazy-Load ausloesen: bis Seitenende scrollen
        height = page.evaluate("document.body.scrollHeight")
        y = 0
        while y < height:
            page.evaluate(f"window.scrollTo(0, {y})")
            page.wait_for_timeout(150)
            y += 600
            height = page.evaluate("document.body.scrollHeight")
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(2500)
        imgs = page.evaluate(
            """() => Array.from(document.querySelectorAll('img')).map(i => ({
                src: i.currentSrc || i.src, attr: i.getAttribute('src'), naturalWidth: i.naturalWidth,
                naturalHeight: i.naturalHeight, complete: i.complete, alt: i.alt,
                w: Math.round(i.getBoundingClientRect().width), visible: i.getBoundingClientRect().width > 0
            }))"""
        )
        icon = page.evaluate("(() => { const l = document.querySelector('link[rel~=\"icon\"]'); return l ? l.getAttribute('href') : null })()")
        broken = [i for i in imgs if i["complete"] and i["naturalWidth"] == 0 and i["visible"]]
        not_complete = [i for i in imgs if not i["complete"] and i["visible"]]
        imgproxy_reqs = [u for u in requests if "coolify-host-0.omx.services" in u]
        omocal_reqs = [u for u in requests if "omlocal.de" in u and "127.0.0.1" not in u]
        out[path] = {
            "status": resp.status if resp else None,
            "images": len(imgs),
            "visibleImages": sum(1 for i in imgs if i["visible"]),
            "broken": broken,
            "notComplete": not_complete,
            "failedRequests": failed,
            "consoleErrors": console_errors,
            "imgproxyRequests": len(imgproxy_reqs),
            "omlocalDirectRequests": omocal_reqs,
            "iconLink": icon,
            "sampleSrc": imgs[:3],
            "localMediaSrc": sum(1 for i in imgs if "/api/media/file/" in (i["src"] or "") or "_next/image" in (i["src"] or "")),
            "nextImageSrc": sum(1 for i in imgs if "/_next/image" in (i["src"] or "")),
        }
        ctx.close()
    browser.close()
print(json.dumps(out, indent=2, ensure_ascii=False))
