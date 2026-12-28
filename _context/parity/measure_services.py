import json, sys, time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:3399"
PAGES = ["/services/local-seo/", "/services/local-sea/", "/services/individuelle-anpassung/", "/pricing/"]
out = {}
JS = """() => {
  const res={h:document.documentElement.scrollHeight};
  const splits=[...document.querySelectorAll('[data-block="split"]')].map(s=>{
    const r=s.getBoundingClientRect();
    const h2=[...s.querySelectorAll('h2,h3')].map(x=>x.textContent.trim()).slice(0,2);
    const cs=getComputedStyle(s);
    return {y:Math.round(r.top+window.scrollY),h:Math.round(r.height),bg:cs.backgroundColor,side:s.getAttribute('data-media-side'),head:h2};
  });
  res.splits=splits;
  res.sections=[...document.querySelectorAll('main section, main [data-block="infobox"]')].map(s=>{
    const r=s.getBoundingClientRect();
    return {tag:s.tagName,y:Math.round(r.top+window.scrollY),h:Math.round(r.height),bg:getComputedStyle(s).backgroundColor,cls:s.className.slice(0,60)};
  });
  res.buttons=[...document.querySelectorAll('a')].filter(a=>/Jetzt Demo-Termin buchen/.test(a.textContent)).map(a=>{
    const r=a.getBoundingClientRect(); const cs=getComputedStyle(a);
    const svg=a.querySelector('svg');
    return {y:Math.round(r.top+window.scrollY),bg:cs.backgroundColor,color:cs.color,svg: svg? {vb:svg.getAttribute('viewBox'), w:Math.round(svg.getBoundingClientRect().width)}:null, inSplit: !!a.closest('[data-block="split"]'), cls:a.className};
  });
  const btn=document.querySelector('[data-block="button"]');
  res.blockButton= btn? {html: btn.outerHTML.slice(0,500), y:Math.round(btn.getBoundingClientRect().top+window.scrollY)} : null;
  return res;
}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    for vp, wh in [("1440", {"width": 1440, "height": 900}), ("390", {"width": 390, "height": 844})]:
        ctx = b.new_context(viewport=wh, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for path in PAGES:
            pg = ctx.new_page()
            pg.goto(BASE + path, wait_until="networkidle")
            pg.wait_for_timeout(500)
            out[f"{path}@{vp}"] = pg.evaluate(JS)
            pg.close()
        ctx.close()
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
