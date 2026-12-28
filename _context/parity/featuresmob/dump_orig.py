"""Detail-Dump der Original-Mirror-Sektionen (Kinder + Widget-Typen)."""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
slug = sys.argv[1] if len(sys.argv) > 1 else "local-ads"
w = int(sys.argv[2]) if len(sys.argv) > 2 else 390
JS = """() => {
  const rect = e => { const b = e.getBoundingClientRect(); return [Math.round(b.y + scrollY), Math.round(b.height), Math.round(b.width)]; };
  const secs = [...document.querySelectorAll('.e-con.e-parent')].filter(e => e.getBoundingClientRect().height > 0);
  return secs.map(e => {
    const s = getComputedStyle(e); const r = rect(e);
    const kids = [...e.querySelectorAll('.e-con')].filter(k => k.getBoundingClientRect().height > 0).slice(0, 14).map(k => {
      const ks = getComputedStyle(k); const kr = rect(k);
      const h = k.querySelector('h1,h2,h3,h4');
      const acc = k.querySelector('.e-n-accordion, .elementor-accordion');
      const ul = k.querySelector('ul');
      const img = k.querySelector('img');
      return {y: kr[0], h: kr[1], w: kr[2], cls: (k.className||'').toString().replace(/elementor-element-[a-z0-9]+/,'').slice(0,90),
        bg: ks.backgroundColor, pad: ks.padding,
        head: h ? h.innerText.trim().slice(0,50) : '', hh: h ? Math.round(h.getBoundingClientRect().height) : 0,
        hfs: h ? getComputedStyle(h).fontSize + '/' + getComputedStyle(h).lineHeight : '',
        acc: acc ? Math.round(acc.getBoundingClientRect().height) : 0,
        nacc: acc ? acc.querySelectorAll('details, .e-n-accordion-item').length : 0,
        ul: ul ? Math.round(ul.getBoundingClientRect().height) + '/' + ul.children.length : '',
        img: img ? rect(img)[1] + 'x' + rect(img)[2] : '',
        txt: (k.innerText||'').trim().slice(0,45).replace(/\\s+/g,' ')};
    });
    return {y: r[0], h: r[1], bg: s.backgroundColor, pad: s.padding, cls: (e.className||'').toString().slice(0,80), kids};
  });
}"""
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    pg = br.new_page(viewport={"width": w, "height": 844})
    def _route(route):
        u = route.request.url
        if u.startswith("http://127.0.0.1") or "coolify-host-0.omx.services" in u:
            route.continue_()
        else:
            route.abort()
    pg.route("**/*", _route)
    pg.goto(f"http://127.0.0.1:8771/features-{slug}.html", wait_until="domcontentloaded")
    pg.wait_for_timeout(1500)
    pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(1500)
    pg.evaluate("() => window.scrollTo(0, 0)")
    pg.wait_for_timeout(400)
    for s in pg.evaluate(JS):
        print(f"== SEC y={s['y']} h={s['h']} bg={s['bg']} pad={s['pad']} cls={s['cls'][:60]}")
        for k in s["kids"]:
            print(f"   y={k['y']} h={k['h']} w={k['w']} bg={k['bg']} pad={k['pad']} head={k['head']!r} hh={k['hh']} fs={k['hfs']} acc={k['acc']}/{k['nacc']} ul={k['ul']} img={k['img']} | {k['txt'][:40]}")
    print("SH", pg.evaluate("document.documentElement.scrollHeight"))
    br.close()
