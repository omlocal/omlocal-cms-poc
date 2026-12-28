"""Misst die Sektion 'Warum lokales Online-Marketing ...' (H2 + Absatz) in Orig-Mirror und POC."""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
POC = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3311"
JS = r"""() => {
 const R = e => { const b=e.getBoundingClientRect(); return [Math.round(b.y+scrollY), Math.round(b.height)]; };
 const h = [...document.querySelectorAll('h2')].find(x => x.innerText.trim().startsWith('Warum'));
 let n = h.parentElement; while (n && !n.querySelector('p')) n = n.parentElement;
 const ps = [...n.querySelectorAll('p')].map(p => { const s=getComputedStyle(p); return {r:R(p), mt:s.marginTop, mb:s.marginBottom, fs:s.fontSize, lh:s.lineHeight}; });
 const next = [...document.querySelectorAll('h2')].find(x => x.innerText.trim().startsWith('Wie'));
 const nb = next.closest('[data-block="infoBox"]') || next.closest('.e-con.e-parent');
 return {sh: document.documentElement.scrollHeight, h2: R(h), ps, next: R(nb), wie: R(next)};
}"""
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for slug in ["apotheken", "zahnaerzte", "fachhandel"]:
        for w, hh in [(1440, 900), (390, 844)]:
            out = []
            for src in ["orig", "poc"]:
                ctx = br.new_context(viewport={"width": w, "height": hh}); pg = ctx.new_page()
                if src == "orig":
                    pg.route("**/*", lambda r: r.continue_() if (r.request.url.startswith("http://127.0.0.1") or "coolify-host-0" in r.request.url) else r.abort())
                    pg.goto(f"http://127.0.0.1:8777/branchen-{slug}.html", wait_until="domcontentloaded", timeout=60000); pg.wait_for_timeout(1800)
                    try: pg.wait_for_load_state("load", timeout=20000)
                    except Exception: pass
                else:
                    pg.goto(f"{POC}/branchen/{slug}/", wait_until="load", timeout=60000)
                pg.wait_for_timeout(800)
                out.append(pg.evaluate(JS)); ctx.close()
            print(slug, w); print("  O", out[0]); print("  P", out[1])
    br.close()
