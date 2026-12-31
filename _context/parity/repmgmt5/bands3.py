import sys, os
from playwright.sync_api import sync_playwright
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
POC = os.environ.get("DG_POC", "http://localhost:3525")
JS_ORIG = r"""() => {
const kill = () => document.querySelectorAll('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[id*=usercentrics i],[class*=borlabs i],#BorlabsCookieBox').forEach(e=>e.style.display='none');
kill();
const root = document.querySelector('.elementor-location-single') || document.querySelector('body > div.elementor') || document.body;
const out = [];
for (const c of root.querySelectorAll('.elementor-element')) {
  const r = c.getBoundingClientRect(); const cs = getComputedStyle(c);
  if (r.height < 100 || r.width < 300) continue;
  const padT = parseFloat(cs.paddingTop);
  const bg = cs.backgroundColor;
  if (!(padT > 0 || (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'))) continue;
  if (r.width < 900 && scrollX === 0 && innerWidth > 900) continue;
  // skip if an ancestor within root already matched (nested boxes)
  out.push({y:Math.round(r.top+scrollY), h:Math.round(r.height), w:Math.round(r.width), bg, pad:cs.paddingTop+' '+cs.paddingBottom,
    head:((c.querySelector('h1,h2,h3')||c).innerText||'').replace(/\s+/g,' ').trim().slice(0,48)});
}
out.sort((a,b)=>a.y-b.y || b.h-a.h);
return {h:document.documentElement.scrollHeight, rows: out};
}"""
JS_POC = r"""() => {
const kill = () => document.querySelectorAll('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[class*=consentBanner i]').forEach(e=>e.style.display='none');
kill();
const root = document.querySelector('main .blocks') || document.querySelector('main');
const out = [];
for (const c of root.children) {
  const r = c.getBoundingClientRect(); const cs = getComputedStyle(c);
  if (r.height < 60) continue;
  out.push({y:Math.round(r.top+scrollY), h:Math.round(r.height), w:Math.round(r.width), bg:cs.backgroundColor, pad:cs.paddingTop+' '+cs.paddingBottom,
    cls:(c.className||'').toString().slice(0,40),
    head:((c.querySelector('h1,h2,h3')||c).innerText||'').replace(/\s+/g,' ').trim().slice(0,48)});
}
return {h:document.documentElement.scrollHeight, rows: out};
}"""
for path in sys.argv[1:]:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=CHROME)
        for w, hh in ((1440, 900), (390, 844)):
            c = br.new_context(viewport={"width": w, "height": hh}); pg = c.new_page()
            for side, base, js in (("orig", "https://omlocal.de", JS_ORIG), ("poc", POC, JS_POC)):
                pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
                try: pg.wait_for_load_state("networkidle", timeout=10000)
                except Exception: pass
                pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
                pg.wait_for_timeout(500)
                d = pg.evaluate(js)
                print(f"===== {path} {w} {side} H={d['h']}")
                for r in d["rows"]:
                    print(f"  y={r['y']:5d} h={r['h']:4d} w={r['w']:4d} bg={r['bg']:18s} pad={r['pad']:13s} | {r['head']}")
            c.close()
        br.close()
