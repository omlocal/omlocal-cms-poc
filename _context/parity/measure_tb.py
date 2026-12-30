import json, sys
from playwright.sync_api import sync_playwright
base = sys.argv[1]; out = sys.argv[2]
PAGES = ['/', '/pricing/', '/features/local-ads/', '/use-cases/', '/branchen/apotheken/', '/kontakt/']
JS = r"""() => {
 const r=[]; const cs=e=>getComputedStyle(e);
 const vis=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&cs(e).visibility!=='hidden'};
 for(const a of document.querySelectorAll('a,button')){
   if(!vis(a)||a.closest('header,footer,nav,#cookie,[class*=ookie]'))continue;
   const s=cs(a); const bg=s.backgroundColor;
   if(bg==='rgba(0, 0, 0, 0)'&&s.borderTopWidth==='0px')continue;
   const t=(a.innerText||'').trim().replace(/\s+/g,' ').slice(0,40); if(!t)continue;
   const b=a.getBoundingClientRect();
   r.push({k:'btn',t,bg,c:s.color,br:s.borderRadius,bd:s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor,sh:s.boxShadow,pad:s.padding,f:s.fontSize+'/'+s.fontWeight,h:Math.round(b.height),w:Math.round(b.width)});
 }
 for(const e of document.querySelectorAll('main *, body > div *')){
   const s=cs(e); if(!vis(e))continue; if(e.closest('header,footer'))continue;
   const rad=parseFloat(s.borderTopLeftRadius); const b=e.getBoundingClientRect();
   if(rad>=15 && b.width>150 && b.height>100 && (s.borderTopWidth!=='0px'||s.boxShadow!=='none')){
     const t=(e.innerText||'').trim().replace(/\s+/g,' ').slice(0,30);
     r.push({k:'card',t,bg:s.backgroundColor,br:s.borderRadius,bd:s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor,sh:s.boxShadow,pad:s.padding,w:Math.round(b.width),h:Math.round(b.height)});
   }
 }
 const seen=new Set(); return r.filter(x=>{const key=JSON.stringify([x.k,x.t,x.bg,x.br,x.bd,x.sh]);if(seen.has(key))return false;seen.add(key);return true});
}"""
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
    for vw in (1440, 390):
        pg = br.new_page(viewport={'width': vw, 'height': 900})
        for path in PAGES:
            try:
                pg.goto(base + path, wait_until='networkidle', timeout=60000)
                pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(800)
                res[f'{vw}{path}'] = pg.evaluate(JS)
            except Exception as ex:
                res[f'{vw}{path}'] = str(ex)
        pg.close()
    br.close()
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', {k: (len(v) if isinstance(v, list) else v) for k, v in res.items()})
