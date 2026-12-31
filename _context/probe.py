import json,sys
from playwright.sync_api import sync_playwright
base=sys.argv[1]; out=sys.argv[2]
JS=r"""()=>{const f=document.querySelector('form'); if(!f) return null;
const box=e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.left),y:Math.round(r.top+scrollY),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10}};
const st=e=>{const c=getComputedStyle(e);return {fs:c.fontSize,fw:c.fontWeight,lh:c.lineHeight,ff:c.fontFamily.split(',')[0],color:c.color,bg:c.backgroundColor,border:c.borderTop,br:c.borderRadius,pad:c.padding,mb:c.marginBottom}};
const items=[...f.querySelectorAll('label,input,select,textarea,button,.elementor-field-group,a,span.elementor-field-required')].filter(e=>e.type!=='hidden').map(e=>({tag:e.tagName,cls:e.className,id:e.id,name:e.name,type:e.type,ph:e.placeholder,req:e.required,text:(e.innerText||'').trim().slice(0,90),opts:e.tagName==='SELECT'?[...e.options].map(o=>o.text+'|'+o.value):undefined,box:box(e),st:st(e)}));
return {action:f.action,formbox:box(f),h:document.documentElement.scrollHeight,html:f.outerHTML.slice(0,9000),items}}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
  res={}
  for w,h in ((1440,900),(390,844)):
    pg=b.new_page(viewport={'width':w,'height':h}); pg.goto(base+'/kontakt/',wait_until='networkidle'); pg.wait_for_timeout(1500)
    pg.add_style_tag(content="[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],#usercentrics-root,[class*=borlabs i]{display:none!important}")
    res[w]=pg.evaluate(JS)
    if w==1440:
      try:
        pg.click('form button[type=submit]'); pg.wait_for_timeout(1500)
        res['afterEmptySubmit']=pg.evaluate("""()=>({valid:[...document.querySelectorAll('form input,form select,form textarea')].map(e=>[e.name,e.validationMessage]),msgs:[...document.querySelectorAll('.elementor-message,.elementor-error,.elementor-help-inline')].map(e=>e.innerText)})""")
      except Exception as e: res['afterEmptySubmit']=str(e)
    pg.close()
  json.dump(res,open(out,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
