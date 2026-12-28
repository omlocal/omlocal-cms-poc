# -*- coding: utf-8 -*-
"""Verifikation fix/seiten: /terminbuchen/ (Reihenfolge + Absatz nur einmal) und
/ueber-uns/ (Team-Sektion zweispaltig, 2 Portraits laden, Name nur einmal).

Laeuft gegen einen laufenden next start (Default http://localhost:3055).
Aufruf: python scripts/verify-fix-seiten.py [base_url]
Screenshots: _context/parity/shots-<viewport>-<slug>.png
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3055"
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SHOTS = os.path.join(REPO, "_context", "parity", "shots")
os.makedirs(SHOTS, exist_ok=True)

INTRO = "Damit wir Dir die bestmögliche Lösung anbieten können"
VIEWPORTS = [("desktop", 1440, 900), ("mobile", 390, 844)]

# Playwright-Browser: die venv-Version erwartet einen neueren Build als installiert ist ->
# vorhandenen Chromium explizit setzen (PLAYWRIGHT_CHROMIUM oder neuester ms-playwright-Build).
def chromium_path():
    env = os.environ.get("PLAYWRIGHT_CHROMIUM")
    if env and os.path.exists(env):
        return env
    root = os.path.join(os.path.expanduser("~"), "AppData", "Local", "ms-playwright")
    cands = []
    for d in sorted(os.listdir(root), reverse=True):
        for rel in (
            os.path.join("chrome-win64", "chrome.exe"),
            os.path.join("chrome-win", "chrome.exe"),
            os.path.join("chrome-headless-shell-win64", "chrome-headless-shell.exe"),
        ):
            p = os.path.join(root, d, rel)
            if os.path.exists(p):
                cands.append(p)
    return cands[0] if cands else None

def dismiss_consent(page):
    """Cookie-Banner wegklicken (sonst dimmt das Overlay die Screenshots)."""
    try:
        btn = page.query_selector('[data-consent-action="all"]')
        if btn and btn.is_visible():
            btn.click()
            page.wait_for_timeout(300)
    except Exception:
        pass


report = {"base": BASE, "pages": {}}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chromium_path())
    for name, width, height in VIEWPORTS:
        ctx = browser.new_context(viewport={"width": width, "height": height})
        page = ctx.new_page()

        # ---------------- /terminbuchen/ ----------------
        page.goto(BASE + "/terminbuchen/", wait_until="networkidle")
        page.wait_for_timeout(400)
        dismiss_consent(page)
        tb = page.evaluate(
            """(intro) => {
              const main = document.querySelector('main');
              const text = main ? main.innerText : document.body.innerText;
              const h1 = main.querySelector('h1');
              const ps = [...main.querySelectorAll('h1, h2, h3, p')];
              const introIdx = ps.findIndex(el => (el.innerText || '').includes(intro));
              const h1Idx = h1 ? ps.indexOf(h1) : -1;
              // sichtbare Treffer des Einleitungssatzes zaehlen (nicht display:none)
              const visible = (el) => {
                const r = el.getBoundingClientRect();
                const cs = getComputedStyle(el);
                return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'
                  && !el.closest('[hidden]');
              };
              const introVisible = ps.filter(el => visible(el) && (el.innerText || '').includes(intro)).length;
              const introAll = text.split(intro).length - 1;
              return {
                h1: h1 ? h1.innerText.trim() : null,
                h1Top: h1 ? h1.getBoundingClientRect().top : null,
                h1Idx, introIdx, introVisible, introAll,
                order: ps.slice(0, 4).map(el => el.tagName + ': ' + (el.innerText || '').trim().slice(0, 60)),
                h1BeforeIntro: h1Idx >= 0 && introIdx >= 0 && h1Idx < introIdx,
              };
            }""",
            INTRO,
        )
        page.screenshot(path=os.path.join(SHOTS, f"{name}-terminbuchen.png"), full_page=True)

        # ---------------- /ueber-uns/ ----------------
        page.goto(BASE + "/ueber-uns/", wait_until="networkidle")
        page.wait_for_timeout(600)
        dismiss_consent(page)
        uu = page.evaluate(
            """() => {
              const team = document.querySelector('[data-block="team"]');
              if (!team) return { found: false };
              const members = [...team.querySelectorAll('article')];
              const grid = team.firstElementChild;
              const cs = getComputedStyle(grid);
              const rects = members.map(m => {
                const r = m.getBoundingClientRect();
                const img = m.querySelector('img');
                const ir = img ? img.getBoundingClientRect() : null;
                return {
                  text: (m.innerText || '').trim().slice(0, 80),
                  left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width),
                  img: img ? {
                    src: img.getAttribute('src'),
                    naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight,
                    complete: img.complete,
                    w: ir ? Math.round(ir.width) : 0, h: ir ? Math.round(ir.height) : 0,
                  } : null,
                  name: (m.querySelector('figcaption')?.innerText || '').trim(),
                };
              });
              const main = document.querySelector('main');
              const mainText = main ? main.innerText : '';
              const count = (t) => mainText.split(t).length - 1;
              const teamTxt = team.innerText || '';
              return {
                found: true,
                gridColumns: cs.gridTemplateColumns,
                display: cs.display,
                members: rects,
                sideBySide: rects.length === 2 && Math.abs(rects[0].top - rects[1].top) <= 2 && rects[1].left > rects[0].left,
                names: { thorsten: count('Thorsten Loth'), christoph: count('Christoph Ehrke') },
                teamNameCounts: {
                  thorsten: teamTxt.split('Thorsten Loth').length - 1,
                  christoph: teamTxt.split('Christoph Ehrke').length - 1,
                },
                memberNameCounts: members.map(m => {
                  const n = (m.querySelector('figcaption')?.innerText || '').trim();
                  const t = m.innerText || '';
                  return n ? t.split(n).length - 1 : 0;
                }),
                teamText: (team.innerText || '').replace(/\\s+/g, ' ').slice(0, 300),
                bioBoldLead: !!team.querySelector('strong'),
              };
            }"""
        )
        page.screenshot(path=os.path.join(SHOTS, f"{name}-ueber-uns.png"), full_page=True)

        report["pages"][name] = {"terminbuchen": tb, "ueber_uns": uu}
        ctx.close()
    browser.close()

print(json.dumps(report, ensure_ascii=False, indent=2))
