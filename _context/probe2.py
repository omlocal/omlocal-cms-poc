import json
from playwright.sync_api import sync_playwright
JS=r"""()=>{const q=s=>document.querySelector(s);const cs=(e,p)=>{const c=getComputedStyle(e,p);const o={};for(const k of ['content','color','paddingLeft','paddingRight','marginLeft','marginRight','marginTop','marginBottom','fontSize','fontWeight','lineHeight','display','height','width','borderTop','borderBottom','position','top','right','fill','verticalAlign','flexWrap','backgroundColor','textTransform','letterSpacing','fontFamily']) o[k]=c[k];return o};
const b=e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width,r.height]};
const wrap=q('.elementor-form-fields-wrapper');
return {after:cs(q('.elementor-mark-required .elementor-field-label'),'::after'),
wrap:[cs(wrap),b(wrap)], hr:[cs(q('form hr')),b(q('form hr'))], caret:[cs(q('.select-caret-down-wrapper')),b(q('.select-caret-down-wrapper'))], caretsvg:cs(q('.select-caret-down-wrapper svg')),
opt:[cs(q('.elementor-field-option')),b(q('.elementor-field-option'))], optlabel:cs(q('.elementor-field-option label')), cb:cs(q('#form-field-datenschutz')), sub:cs(q('.elementor-field-subgroup')),
btn:cs(q('form button')), btntext:b(q('.elementor-button-text')), ph:getComputedStyle(q('#form-field-name'),'::placeholder').color, phop:getComputedStyle(q('#form-field-name'),'::placeholder').opacity,
cap:b(q('.elementor-field-group-captcha')), formparent:[q('form').parentElement.className,b(q('form').parentElement)]}}"""
with sync_playwright() as p:
  br=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
  out={}
  for w,h in ((1440,900),(390,844)):
    pg=br.new_page(viewport={'width':w,'height':h});pg.goto('https://omlocal.de/kontakt/',wait_until='networkidle');pg.wait_for_timeout(1200)
    out[w]=pg.evaluate(JS)
  print(json.dumps(out,ensure_ascii=False,indent=0))
