"""Verifikation Fix-Lane Startseite Desktop: 1440 + 390.

Misst am POC (next start):
- Hoehe scrollHeight (1440 gegen 9863, 390 gegen 14886)
- Sektionshintergruende der 7 Feature-Karten (Soll: kein #666666-Band)
- Intro-Zeile vorhanden + H2-Farbe/Groesse
- Bullet-Listen: list-style, padding-left, 3 Eintraege, fettes Lead-in
- Karten: Rahmen, Radius, Hoehe
- Screenshots _context/parity/shots/fix-homedesk-{1440,390}.png
Aufruf: python verify_homedesk.py http://127.0.0.1:3411
"""
import json
import sys
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3411"
OUT = "_context/parity"

JS = r"""
() => {
  const main = document.querySelector('main');
  const cards = [...main.querySelectorAll("[data-block='ctaBanner']")];
  const headings = [...main.querySelectorAll(".blocks > [data-block='heading']")];
  const intro1 = headings.find(h => /All-in-One-Lösung für Multi-Location/.test(h.textContent));
  const intro2 = headings.find(h => /vereinfacht das Management/.test(h.textContent));
  const cs = (el) => el ? getComputedStyle(el) : null;
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.top + scrollY), Math.round(b.height)]; };
  const out = {
    scrollHeight: document.documentElement.scrollHeight,
    intro1: intro1 ? { text: intro1.textContent.trim().slice(0,70), h2: cs(intro1.querySelector('h2')).color, size: cs(intro1.querySelector('h2')).fontSize, lh: cs(intro1.querySelector('h2')).lineHeight, rect: r(intro1) } : null,
    intro2: intro2 ? { h2: cs(intro2.querySelector('h2')).color, size: cs(intro2.querySelector('h2')).fontSize, lh: cs(intro2.querySelector('h2')).lineHeight, rect: r(intro2) } : null,
    cards: cards.map(c => {
      const card = c.querySelector("[class*='cardWrap'] > div") || c.querySelector("[class*='card']");
      const ccs = cs(card);
      const ul = c.querySelector('ul');
      const li = c.querySelector('li');
      const b = c.querySelector('li b');
      return {
        bg: cs(c).backgroundColor, pad: cs(c).paddingTop + '/' + cs(c).paddingBottom,
        cardBorder: ccs.borderTopWidth + ' ' + ccs.borderTopColor, radius: ccs.borderRadius, cardBg: ccs.backgroundColor,
        rect: r(c), cardRect: r(card),
        titleColor: cs(c.querySelector('h2')).color, hlColor: c.querySelector('[data-highlight]') ? cs(c.querySelector('[data-highlight]')).color : null,
        ulListStyle: ul ? cs(ul).listStyleType : null, ulPadLeft: ul ? cs(ul).paddingLeft : null, liCount: c.querySelectorAll('li').length,
        liMarker: li ? cs(li, '::marker').color : null, boldLead: b ? b.textContent.trim() : null,
      };
    }),
  };
  out.overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  out.h1 = document.querySelectorAll('h1').length;
  return out;
}
"""

def run(pg, w, h, shot):
    pg.set_viewport_size({"width": w, "height": h})
    pg.goto(BASE + "/", wait_until="networkidle")
    pg.wait_for_timeout(800)
    # durchscrollen, damit Lazy-Bilder (next/image loading=lazy) vor dem Vollseiten-Shot laden
    total = pg.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < total:
        pg.evaluate(f"window.scrollTo(0, {y})")
        pg.wait_for_timeout(120)
        y += 700
    pg.evaluate("window.scrollTo(0, 0)")
    pg.wait_for_timeout(600)
    data = pg.evaluate(JS)
    pg.screenshot(path=f"{OUT}/{shot}", full_page=True)
    return data

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    res = {}
    for w, h, shot in [(1440, 900, "shots/fix-homedesk-1440.png"), (390, 844, "shots/fix-homedesk-390.png")]:
        res[w] = run(pg, w, h, shot)
        d = res[w]
        print(f"=== {w}: scrollHeight {d['scrollHeight']}  overflowX {d['overflowX']}  h1 {d['h1']}")
        print("  intro1:", d["intro1"])
        print("  intro2:", d["intro2"])
        for i, c in enumerate(d["cards"]):
            print(f"  card{i+1}: bg={c['bg']} pad={c['pad']} rect={c['rect']} cardRect={c['cardRect']} border={c['cardBorder']} radius={c['radius']} cardBg={c['cardBg']}")
            print(f"        title={c['titleColor']} hl={c['hlColor']} ul={c['ulListStyle']} pl={c['ulPadLeft']} li={c['liCount']} marker={c['liMarker']} bold='{c['boldLead']}'")
    b.close()
    with open(f"{OUT}/verify-fix-homedesk.json", "w", encoding="utf-8") as f:
        json.dump(res, f, indent=1, ensure_ascii=False)
