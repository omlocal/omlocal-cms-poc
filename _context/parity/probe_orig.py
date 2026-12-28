"""Original-Referenz Startseite 1440: Intro, erste Karte, Bullets, Sektionsgrund.

Quelle: orig_mirror/home.html + CSS-Bundle (omlocal-operativ/_context/parity/breakpoints/orig_mirror).
Die Mirror-CSS-Dateien haben keine Endung -> Chromium wendet sie nicht an; deshalb vorher
eine Kopie mit .css-Endung anlegen:

    python - <<'EOF'
    import re, os, shutil
    src = r'C:\\Users\\ChristophEhrke\\omlocal-operativ\\_context\\parity\\breakpoints\\orig_mirror'
    dst = r'C:\\Users\\ChristophEhrke\\omlocal-cms-poc-homedesk\\_context\\parity\\orig_mirror_css'
    os.makedirs(dst + r'\\css', exist_ok=True)
    for f in os.listdir(src + r'\\css'):
        shutil.copyfile(src + r'\\css\\' + f, dst + r'\\css\\' + f + '.css')
    h = open(src + r'\\home.html', encoding='utf-8').read()
    h = re.sub(r'href="css/([^"]+)"', r'href="css/\\1.css"', h)
    shutil.copyfile(src + r'\\shim.css', dst + r'\\shim.css')
    open(dst + r'\\home.html', 'w', encoding='utf-8').write(h)
    EOF

Aufruf: PYTHONIOENCODING=utf-8 python probe_orig.py > orig-probe.json
"""
import json
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL = "file:///C:/Users/ChristophEhrke/omlocal-cms-poc-homedesk/_context/parity/orig_mirror_css/home.html"

JS = r"""
() => {
  const q = (s) => document.querySelector(s);
  const info = (el, props) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const o = { rect: [Math.round(r.top + scrollY), Math.round(r.height), Math.round(r.width)], tag: el.tagName, cls: (el.className||'').toString().slice(0,90) };
    props.forEach(p => o[p] = cs[p]);
    return o;
  };
  const P = ['backgroundColor','color','fontSize','fontWeight','lineHeight','marginTop','marginBottom','paddingTop','paddingBottom','paddingLeft','paddingRight','borderTopWidth','borderTopColor','borderRadius','listStyleType','fontFamily','minHeight','textAlign'];
  const out = {};
  out.section = info(q('[data-id="92303ea"]'), P);
  out.introLabel = info(q('[data-id="d80e4ad"] .elementor-heading-title'), P);
  out.introH2 = info(q('[data-id="d2b3c29"] .elementor-heading-title'), P);
  out.label1 = info(q('[data-id="7578b79"]'), P);
  out.ctaContent = info(q('[data-id="4704d66"] .elementor-cta__content'), P);
  out.ctaTitle = info(q('[data-id="4704d66"] .elementor-cta__title'), P);
  out.ctaTitleB = info(q('[data-id="4704d66"] .elementor-cta__title b'), P);
  out.ctaDesc = info(q('[data-id="4704d66"] .elementor-cta__description'), P);
  out.ctaUl = info(q('[data-id="4704d66"] .elementor-cta__description ul'), P);
  out.ctaLi = info(q('[data-id="4704d66"] .elementor-cta__description li'), P);
  out.body = info(document.body, P);
  const li = q('[data-id="4704d66"] .elementor-cta__description li');
  if (li) { const m = getComputedStyle(li, '::marker'); out.marker = { color: m.color, fontSize: m.fontSize }; }
  return out;
}
"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto(URL, wait_until="load")
    pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate(JS), indent=1, ensure_ascii=False))
    b.close()
