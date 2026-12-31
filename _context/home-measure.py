"""Startseite: gezielte Messung live vs POC. Usage: python home-measure.py [orig|poc] [width]"""
import json, sys
from playwright.sync_api import sync_playwright
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
which, w = sys.argv[1], int(sys.argv[2])
url = "https://omlocal.de/" if which == 'orig' else "http://localhost:3518/"
JS = r"""() => {
const R = e => { if(!e) return null; const r=e.getBoundingClientRect(), c=getComputedStyle(e);
 return {x:Math.round(r.left), y:Math.round(r.top+scrollY), w:Math.round(r.width), h:Math.round(r.height),
  ta:c.textAlign, fs:c.fontSize, maxw:c.maxWidth, br:c.borderRadius, of:c.objectFit, op:c.objectPosition, mt:c.marginTop, mb:c.marginBottom, pt:c.paddingTop, pb:c.paddingBottom}; };
const out = {H: document.documentElement.scrollHeight};
const h1 = document.querySelector('h1'); out.h1 = R(h1); out.h1txt = h1 && h1.innerText.slice(0,60);
// Karussell heading "Alle Branchen"
const hs=[...document.querySelectorAll('h2,h3')].filter(h=>/Branchen/i.test(h.innerText));
out.branchenH = hs.map(h=>({t:h.innerText.slice(0,50), ...R(h)}));
const arrows=[...document.querySelectorAll('.elementor-swiper-button, [class*=swiper-button], [data-carousel] button')].filter(b=>b.getBoundingClientRect().width>0);
out.arrows = arrows.map(R);
const slideT=[...document.querySelectorAll('.swiper-slide h2, .swiper-slide h3, [data-carousel-track] h2, [data-carousel-track] h3')].slice(0,3);
out.slideTitles = slideT.map(e=>({t:e.innerText.slice(0,30), ...R(e), parentTa:getComputedStyle(e.parentElement).textAlign}));
const sw = document.querySelector('.swiper, [data-carousel-track]'); out.track=R(sw);
const sec = document.querySelector('[data-carousel]') || (sw && sw.closest('.e-con, section')); out.carSec=R(sec);
// testimonials
const av=[...document.querySelectorAll('.premium-testimonial-img-wrapper img, [data-block=testimonial] img')];
out.avatars = av.map(i=>({...R(i), wrap:R(i.parentElement), nat:[i.naturalWidth,i.naturalHeight], src:(i.currentSrc||i.src).split('/').pop()}));
const tq=[...document.querySelectorAll('.premium-testimonial-person-name, [data-block=testimonial] h3')]; out.tnames=tq.map(R);
// top-level sections heights
const main=document.querySelector('main')||document.querySelector('.elementor')||document.body;
let secs=[...document.querySelectorAll('[data-elementor-type=wp-page] > .e-con, [data-elementor-type=wp-page] > section, main .blocks > *')];
out.secs=secs.map(s=>({t:(s.innerText||'').replace(/\s+/g,' ').slice(0,30), y:Math.round(s.getBoundingClientRect().top+scrollY), h:Math.round(s.getBoundingClientRect().height)}));
out.header=R(document.querySelector('header')); out.footer=R(document.querySelector('footer'));
return out; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    pg = b.new_page(viewport={'width': w, 'height': 900})
    pg.goto(url, wait_until='networkidle', timeout=90000)
    pg.add_style_tag(content="[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=borlabs i],#BorlabsCookieBox{display:none!important}")
    for y in range(0, 20000, 600): pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(60)
    pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(800)
    print(json.dumps(pg.evaluate(JS), ensure_ascii=False, indent=0))
    b.close()
