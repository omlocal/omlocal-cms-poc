"""Computed styles for selectors. python styles.py side slug W sel1 sel2 ..."""
import sys, json
from playwright.sync_api import sync_playwright
CH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
side, s, W = sys.argv[1], sys.argv[2], int(sys.argv[3])
base = {"orig": "https://omlocal.de", "poc": "http://localhost:3512"}[side]
JS = r"""(sels)=>sels.map(q=>{const e=document.querySelector(q);if(!e)return q+': --';const c=getComputedStyle(e);const r=e.getBoundingClientRect();
return `${q}: y${Math.round(r.top+scrollY)} x${Math.round(r.left)} ${Math.round(r.width)}x${Math.round(r.height)} bg=${c.backgroundColor} col=${c.color} bd=${c.borderTop}/${c.borderBottom}/${c.borderLeft} fs=${c.fontSize}/${c.lineHeight}/${c.fontWeight} ff=${c.fontFamily.slice(0,20)} pad=${c.padding} rad=${c.borderRadius} shadow=${c.boxShadow}`}).join('\n')"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    pg = b.new_page(viewport={"width": W, "height": 844})
    pg.goto(f"{base}/features/{s}/", wait_until="networkidle", timeout=90000)
    pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
    print(pg.evaluate(JS, sys.argv[4:]))
