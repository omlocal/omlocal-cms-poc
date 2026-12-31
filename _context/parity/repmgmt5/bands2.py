import sys, os, json
from playwright.sync_api import sync_playwright
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
B = {"orig": "https://omlocal.de", "poc": os.environ.get("DG_POC", "http://localhost:3525")}
JS = r"""() => {
const vis = el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  return r.height>1 && r.width>1 && cs.display!=='none' && cs.visibility!=='hidden' && parseFloat(cs.opacity)>0.01; };
const kill = () => document.querySelectorAll('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[id*=usercentrics i],[class*=borlabs i],#BorlabsCookieBox,[aria-hidden=true],[class*=consentBanner i]').forEach(e=>e.style.display='none');
kill();
let root = document.querySelector('main') || document.body;
let kids = [...root.children].filter(vis);
for (let n=0;n<10;n++){
  if (kids.length !== 1) break;
  const k = kids[0];
  const ch = [...k.children].filter(vis);
  if (ch.length <= 1) break;
  kids = ch;
}
// if still a single wrapper, descend while only one child
for (let n=0;n<10;n++){
  if (kids.length !== 1) break;
  const ch = [...kids[0].children].filter(vis);
  if (!ch.length) break;
  const k = kids[0];
  // descend if child is nearly same height
  if (Math.abs(ch[0].getBoundingClientRect().height - k.getBoundingClientRect().height) < 200 && ch.length===1) kids = ch;
  else break;
}
const rows = kids.map(el => { const r=el.getBoundingClientRect(), cs=getComputedStyle(el);
  return {y:Math.round(r.top+scrollY), h:Math.round(r.height), w:Math.round(r.width),
    cls:(el.className||'').toString().slice(0,55),
    bg:cs.backgroundColor, pad:cs.paddingTop+' '+cs.paddingBottom,
    head:((el.querySelector('h1,h2,h3')||el).innerText||'').replace(/\s+/g,' ').trim().slice(0,50)}; });
const ftr=document.querySelector('footer');
return {h:document.documentElement.scrollHeight, rows, footer: ftr? Math.round(ftr.getBoundingClientRect().height):null};
}"""
for path in sys.argv[1:]:
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=CHROME)
        for w, hh in ((1440, 900), (390, 844)):
            c = br.new_context(viewport={"width": w, "height": hh}); pg = c.new_page()
            for side, base in B.items():
                pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
                try: pg.wait_for_load_state("networkidle", timeout=10000)
                except Exception: pass
                pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
                pg.wait_for_timeout(500)
                d = pg.evaluate(JS)
                print(f"===== {path} {w} {side} H={d['h']} footer={d['footer']}")
                for r in d["rows"]:
                    print(f"  y={r['y']:5d} h={r['h']:4d} w={r['w']:4d} bg={r['bg']:18s} pad={r['pad']:13s} | {r['head'][:44]}")
            c.close()
        br.close()
