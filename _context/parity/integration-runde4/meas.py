"""Runde 4: Seitenhoehe, Footer-Hoehe, Logo-Band-Hoehe (orig live vs POC).
Usage: python meas.py <shotdir>; schreibt meas.json neben dieses Skript.
Cookie-Dialoge werden wie in domgap.py (korrigiert) nur echt ausgeblendet.
"""
import json, sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
P = ["/", "/pricing/", "/pricing-rechner/", "/branchen/apotheken/",
     "/services/individuelle-anpassung/", "/features/local-ads/", "/kontakt/",
     "/services/", "/use-cases/"]
SH = {"/", "/branchen/apotheken/", "/features/local-ads/", "/pricing/", "/kontakt/", "/services/"}
B = {"orig": "https://omlocal.de", "poc": os.environ.get("POC_BASE", "http://localhost:3521")}
SHOT = sys.argv[1] if len(sys.argv) > 1 else str(HERE / "shots")
DIALOG = ("#BorlabsCookieBox,#BorlabsCookieWidget,"
          "#usercentrics-root,.cmplz-cookiebanner,#CybotCookiebotDialog")
# Nur die echten Dialog-Overlays ausblenden. NICHT [class*=brlbs] / [data-consent-open]:
# die treffen die echte Cookie-Zeile im Footer (live brlbs-*, POC Footer_cookie, 45 bzw. 65 px).
HIDE = DIALOG + "{display:none!important}"

JS = r"""() => {
const b = e => { if(!e) return null; const r=e.getBoundingClientRect();
  return [Math.round(r.left), Math.round(r.top+scrollY), Math.round(r.width), Math.round(r.height)]; };
const cap = innerWidth < 768 ? 620 : 340;
const logoBand = () => {
  const imgs = [...document.querySelectorAll('img')].filter(i => {
    const s = getComputedStyle(i); const r = i.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden'; });
  // tiefste Container mit >= 6 sichtbaren Bildern = Logo-Raster
  const count = new Map();
  imgs.forEach(i => { let a = i.parentElement;
    while (a && a !== document.body) { count.set(a, (count.get(a) || 0) + 1); a = a.parentElement; } });
  let cands = [...count.entries()].filter(([el, n]) => n >= 6).map(([el]) => el);
  // nur die innersten Kandidaten behalten
  cands = cands.filter(el => !cands.some(o => o !== el && el.contains(o)));
  let best = null;
  for (const p of cands) {
    let el = p;
    for (let n = 0; n < 8 && el.parentElement && el.parentElement !== document.body; n++) {
      const pr = el.parentElement.getBoundingClientRect();
      const en = el.getBoundingClientRect();
      if (pr.height > 0 && pr.height <= cap && pr.height >= en.height - 1
          && el.parentElement.querySelectorAll('img').length === p.querySelectorAll('img').length) el = el.parentElement; else break;
    }
    const h = el.getBoundingClientRect().height;
    if (h > 120 && h <= cap && !best) best = {el, n: p.querySelectorAll('img').length};
  }
  if (!best) return null;
  const el = best.el;
  const cs = getComputedStyle(el);
  return {box: b(el), cls: (el.className || '').toString().slice(0, 80),
          n: best.n, pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft],
          gap: cs.rowGap};
};
const f = document.querySelector('footer');
return {h: document.documentElement.scrollHeight, h1: b(document.querySelector('h1')),
  footer: f ? Math.round(f.getBoundingClientRect().height) : null, logoBand: logoBand()};
}"""

out = {}
Path(SHOT).mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
    for w, hh in ((1440, 900), (390, 844)):
        c = br.new_context(viewport={"width": w, "height": hh}, device_scale_factor=1)
        pg = c.new_page()
        for path in P:
            for side, base in B.items():
                try:
                    pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
                    try: pg.wait_for_load_state("networkidle", timeout=15000)
                    except Exception: pass
                except Exception: pass
                for sel in ([] if os.environ.get("CLICK") == "0" else ["#onetrust-accept-btn-handler", "button:has-text('Alle akzeptieren')",
                            "button:has-text('Akzeptieren')", "a:has-text('Alle akzeptieren')",
                            "button:has-text('Zustimmen')"]):
                    try:
                        btn = pg.locator(sel).first
                        # nur echte Cookie-Dialoge klicken: der Footer-Button des POC
                        # ("Nur essenzielle Cookies akzeptieren") verschiebt sonst den Footer (-65 px)
                        if btn.is_visible(timeout=300) and btn.evaluate(
                                "(e, s) => !!(e.closest(s))", DIALOG): btn.click(timeout=1500); break
                    except Exception: pass
                pg.add_style_tag(content=HIDE)
                pg.evaluate("""async () => { const h=()=>document.documentElement.scrollHeight;
                  for(let y=0;y<h();y+=600){ scrollTo(0,y); await new Promise(r=>setTimeout(r,80)); }
                  scrollTo(0,h()); await new Promise(r=>setTimeout(r,400));
                  document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
                  scrollTo(0,0); await new Promise(r=>setTimeout(r,400)); }""")
                pg.wait_for_timeout(400)
                out[f"{path}|{w}|{side}"] = pg.evaluate(JS)
                print(side, w, path, out[f"{path}|{w}|{side}"]["h"],
                      (out[f"{path}|{w}|{side}"].get("logoBand") or {}).get("box"), flush=True)
                if w == 1440 and path in SH:
                    n = path.strip('/').replace('/', '_') or 'home'
                    pg.screenshot(path=f"{SHOT}/{n}-1440-{side}.png", full_page=True)
        c.close()
    br.close()
json.dump(out, open(HERE / "meas.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("written", HERE / "meas.json")
