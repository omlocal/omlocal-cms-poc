"""Gegenprobe Medien-Vollstaendigkeit.

Zaehlt je Route die <img>-Elemente nach Quelle (Media vs. imgproxy), prueft
naturalWidth>0 (auch sichtbar/lazy) und laedt 10 Media-Dateien parallel.

Aufruf: python scripts/verify-media-rest.py http://127.0.0.1:3233
"""
import json
import sys
import urllib.request
import urllib.error
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3233"
CHROME = r"C:\Users\ChristophEhrke\AppData\Local\ms-playwright\chromium-1255\chrome-win64\chrome.exe"
ROUTES = ["/", "/branchen/", "/features/local-ads/", "/terminbuchen/", "/use-cases/local-recruiting/"]

out = {}
all_media_urls = set()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME)
    for path in ROUTES:
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        console_errors, failed, requests = [], [], []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on(
            "response",
            lambda r: (failed.append({"url": r.url, "status": r.status}) if r.status >= 400 else None, requests.append(r.url)),
        )
        page.on("requestfailed", lambda r: failed.append({"url": r.url, "status": "failed"}))
        resp = page.goto(BASE + path, wait_until="load", timeout=60000)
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
        def kind(i):
            src = i["src"] or ""
            attr = i["attr"] or ""
            both = src + " " + attr
            if "coolify-host-0.omx.services" in both:
                return "imgproxy"
            if "/_next/image" in both and ("api%2Fmedia" in both or "api/media" in both):
                return "media"
            if "/api/media/file/" in both:
                return "media"
            if i["visible"]:
                return "other"
            return "other-hidden"
        counts = {}
        for i in imgs:
            k = kind(i)
            counts[k] = counts.get(k, 0) + 1
            if k == "media":
                u = i["attr"] or i["src"]
                if u.startswith("/"):
                    all_media_urls.add(u)
                elif "/api/media/file/" in u:
                    all_media_urls.add("/api/media/file/" + u.split("/api/media/file/")[1])
        broken = [i for i in imgs if i["visible"] and i["naturalWidth"] == 0]
        imgproxy_reqs = [u for u in requests if "coolify-host-0.omx.services" in u]
        out[path] = {
            "status": resp.status if resp else None,
            "images": len(imgs),
            "counts": counts,
            "broken": broken,
            "failedRequests": failed,
            "consoleErrors": console_errors,
            "imgproxyRequests": imgproxy_reqs,
        }
        ctx.close()
    browser.close()

# 10 Media-Dateien parallel laden (gleicher Weg wie der Browser) + 10 next/image-URLs
direct = sorted({u.split("url=")[1].split("&")[0] for u in all_media_urls if "url=" in u})
direct = ["/" + urllib.parse.unquote(d).lstrip("/") for d in direct]
direct += sorted({u for u in all_media_urls if "/api/media/file/" in u and "url=" not in u})
direct = sorted(set(direct))
urls = direct[:10]


def fetch(u):
    url = BASE + u
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            body = r.read()
            return {"url": u, "status": r.status, "bytes": len(body), "type": r.headers.get("content-type")}
    except urllib.error.HTTPError as e:
        return {"url": u, "status": e.code, "bytes": 0}
    except Exception as e:  # noqa: BLE001
        return {"url": u, "status": "error", "error": str(e), "bytes": 0}


with ThreadPoolExecutor(max_workers=10) as ex:
    par = list(ex.map(fetch, urls))

out["parallel"] = {"n": len(par), "ok": sum(1 for x in par if x.get("status") == 200 and x.get("bytes", 0) > 0), "results": par}
print(json.dumps(out, indent=2, ensure_ascii=False))
