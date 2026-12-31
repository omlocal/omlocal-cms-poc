"""DOM gap: original omlocal.de vs POC. Usage: python domgap.py [measure|compare|all] [path ...]"""
import json, re, sys, os, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(os.environ.get("DG_ROOT") or Path(__file__).parent)
ORIG, POC = "https://omlocal.de", os.environ.get("DG_POC", "https://cms-poc.omlocal.de")
WIDTHS = {1440: 900, 390: 844}
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"

EXTRACT = r"""() => {
const norm = s => (s||'').replace(/\s+/g,' ').trim().slice(0,80);
const vis = el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  if(!(r.width>1 && r.height>1 && cs.visibility!=='hidden' && cs.display!=='none' && parseFloat(cs.opacity)>0.01)) return false;
  if(r.right<=0 || r.left>=innerWidth) return false;
  for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){ const ac=getComputedStyle(a);
    if(parseFloat(ac.opacity)<0.01) return false;
    if(ac.overflowX!=='visible'||ac.overflowY!=='visible'){ const q=a.getBoundingClientRect();
      if(r.right<=q.left+1||r.left>=q.right-1||r.bottom<=q.top+1||r.top>=q.bottom-1) return false; } }
  return true; };
const bg = el => { for(let e=el;e;e=e.parentElement){ const c=getComputedStyle(e).backgroundColor;
  if(c && c!=='transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;} return 'rgb(255, 255, 255)'; };
const hidden = el => el.closest('#BorlabsCookieBox,#BorlabsCookieWidget,[class*=brlbs],[data-consent-open],#usercentrics-root,.cmplz-cookiebanner,#CybotCookiebotDialog,[aria-hidden=true]');
const sx=scrollX, sy=scrollY;
const info = (el, kind) => { const r=el.getBoundingClientRect(), cs=getComputedStyle(el);
  return {kind, tag: el.tagName.toLowerCase(),
   text: kind==='img' ? norm(el.getAttribute('alt')||(el.currentSrc||el.src||'').split('/').pop()) : norm(el.innerText),
   box: {x:Math.round(r.left+sx), y:Math.round(r.top+sy), w:Math.round(r.width), h:Math.round(r.height)},
   style: {fontSize:cs.fontSize, fontWeight:cs.fontWeight, lineHeight:cs.lineHeight, fontFamily:cs.fontFamily.split(',')[0].replace(/["']/g,''),
    color:cs.color, backgroundColor:bg(el), borderRadius:cs.borderRadius,
    paddingTop:cs.paddingTop, paddingBottom:cs.paddingBottom, paddingLeft:cs.paddingLeft, paddingRight:cs.paddingRight,
    marginTop:cs.marginTop, marginBottom:cs.marginBottom}}; };
const out=[];
document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,img').forEach(el => {
  if(!vis(el) || hidden(el)) return;
  const t=el.tagName.toLowerCase();
  let kind = /^h\d$/.test(t)?'heading': (t==='p'||t==='li')?'text': t==='img'?'img':'cta';
  if(kind!=='img' && !norm(el.innerText)) return;
  if(kind==='text' && t==='li' && el.querySelector('p,li')) return;
  out.push(info(el, kind)); });
// sections
let root = document.querySelector('main') || document.body;
let kids = [...root.children].filter(vis);
for(let n=0;n<6;n++){ const tot=kids.reduce((m,k)=>m+k.getBoundingClientRect().height,0);
  const big=kids.find(k=>k.getBoundingClientRect().height>0.8*tot && k.children.length>1);
  if(!big) break; const rest=kids.filter(k=>k!==big); kids=[...[...big.children].filter(vis)];
  if(rest.length){ kids = kids.concat(rest).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);} }
const secs = [];
const pushSec = el => { if(hidden(el)) return; const s=info(el,'section'); s.text=norm((el.querySelector('h1,h2,h3')||el).innerText).slice(0,50); secs.push(s); };
kids.forEach(el => { if(el.getBoundingClientRect().height>80) pushSec(el); });
const hdr=document.querySelector('header'), ftr=document.querySelector('footer');
return {url: location.href, height: document.documentElement.scrollHeight, elements: out,
  sections: secs, header: hdr&&vis(hdr)?info(hdr,'section'):null, footer: ftr&&vis(ftr)?info(ftr,'section'):null};
}"""

# Runde 4: zusaetzlich [class*=CookieBanner] = der POC-eigene Nachbau des Consent-Dialogs
# (CookieBanner_overlay/dialog). Ohne ihn zaehlt domgap auf POC die Dialogtexte als ZUSATZ.
DIALOG = ("#BorlabsCookieBox,#BorlabsCookieWidget,[class*=brlbs],[data-consent-open],"
          "#usercentrics-root,.cmplz-cookiebanner,#CybotCookiebotDialog,[class*=CookieBanner]")
DIALOG_CLICK = "#BorlabsCookieBox,#usercentrics-root,.cmplz-cookiebanner,#CybotCookiebotDialog"

HIDE_CSS = (DIALOG + "{display:none!important}")

def slug(path):
    s = path.strip('/').replace('/', '_')
    return s or 'home'

def paths():
    xml = urllib.request.urlopen(POC + "/sitemap.xml", timeout=30).read().decode()
    out = []
    for loc in re.findall(r"<loc>([^<]+)</loc>", xml):
        p = re.sub(r"^https?://[^/]+", "", loc.strip()) or "/"
        if p not in out: out.append(p)
    return out

def load(page, url):
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    try: page.wait_for_load_state("networkidle", timeout=15000)
    except Exception: pass
    for sel in ([] if os.environ.get("DG_NOCLICK") == "1" else ["#onetrust-accept-btn-handler", "button:has-text('Alle akzeptieren')", "button:has-text('Akzeptieren')",
                "button:has-text('Accept all')", "a:has-text('Alle akzeptieren')", "button:has-text('Zustimmen')"]):
        try:
            b = page.locator(sel).first
            # Runde 4: nur echte Cookie-Dialoge klicken (POC-Footerbutton "Nur essenzielle
            # Cookies akzeptieren" wuerde sonst den Footer um 65 px verkleinern)
            if b.is_visible(timeout=300) and b.evaluate("(e, s) => !!(e.closest(s))", DIALOG_CLICK):
                b.click(timeout=1500); break
        except Exception: pass
    page.add_style_tag(content=HIDE_CSS)
    page.evaluate("""async () => { const h=()=>document.documentElement.scrollHeight;
      for(let y=0;y<h();y+=600){ scrollTo(0,y); await new Promise(r=>setTimeout(r,80)); }
      scrollTo(0,h()); await new Promise(r=>setTimeout(r,400));
      document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
      scrollTo(0,0); await new Promise(r=>setTimeout(r,400)); }""")
    try: page.wait_for_load_state("networkidle", timeout=8000)
    except Exception: pass
    page.wait_for_timeout(500)
    return page.evaluate(EXTRACT)

def measure(plist):
    (ROOT/"orig").mkdir(exist_ok=True); (ROOT/"poc").mkdir(exist_ok=True)
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=CHROME, headless=True)
        for w, h in WIDTHS.items():
            ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            page = ctx.new_page()
            for p in plist:
                for side, base in (("orig", ORIG), ("poc", POC)):
                    f = ROOT/side/f"{slug(p)}-{w}.json"
                    try:
                        d = load(page, base + p)
                        if len(d["elements"]) < 5:
                            page.wait_for_timeout(3000); d = load(page, base + p)
                        d["status"] = "ok"
                    except Exception as e:
                        d = {"status": "error", "error": str(e)[:300], "elements": [], "sections": []}
                    f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
                    print(side, w, p, d["status"], len(d["elements"]), flush=True)
            ctx.close()
        br.close()

# ---------------- compare ----------------
def key(e): return (e["tag"], e["text"].lower())
def px(v):
    try: return float(str(v).replace("px", "").split()[0])
    except Exception: return None
STYLE_KEYS = ["fontSize", "fontWeight", "color", "backgroundColor", "borderRadius",
              "paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]

def style_diffs(a, b):
    out = []
    for k in STYLE_KEYS:
        va, vb = a["style"].get(k), b["style"].get(k)
        if va == vb: continue
        na, nb = px(va), px(vb)
        if k == "fontWeight" and na and nb and abs(na - nb) < 100: continue
        if na is not None and nb is not None and k not in ("color", "backgroundColor") and abs(na - nb) <= 1: continue
        if k in ("color", "backgroundColor") and close_color(va, vb): continue
        out.append((k, va, vb))
    return out

def rgb(c):
    n = re.findall(r"[\d.]+", c or "")
    return [float(x) for x in n[:3]] if len(n) >= 3 else None
def close_color(a, b):
    ra, rb = rgb(a), rgb(b)
    return bool(ra and rb and max(abs(x - y) for x, y in zip(ra, rb)) <= 6)

def compare_one(o, q):
    oe, qe = o["elements"], q["elements"]
    used = set(); pairs = []; missing = []
    idx = {}
    for j, e in enumerate(qe): idx.setdefault(key(e), []).append(j)
    for i, e in enumerate(oe):
        cand = [j for j in idx.get(key(e), []) if j not in used]
        if cand:
            j = min(cand, key=lambda j: abs(qe[j]["box"]["y"] - e["box"]["y"]))
            used.add(j); pairs.append((e, qe[j], "text"))
        else: missing.append(e)
    # fallback: imgs + untexted by tag + nearest y (tolerance 150px)
    still = []
    for e in missing:
        if e["kind"] == "img":
            cand = [j for j, x in enumerate(qe) if j not in used and x["tag"] == "img" and abs(x["box"]["y"] - e["box"]["y"]) < 150]
            if cand:
                j = min(cand, key=lambda j: abs(qe[j]["box"]["y"] - e["box"]["y"]) + abs(qe[j]["box"]["x"] - e["box"]["x"]))
                used.add(j); pairs.append((e, qe[j], "y")); continue
        still.append(e)
    extra = [x for j, x in enumerate(qe) if j not in used]
    issues = []
    for e in still:
        issues.append({"type": "FEHLT", "sev": 100 + (50 if e["kind"] == "heading" else 0), "tag": e["tag"], "text": e["text"],
                       "detail": f"orig y={e['box']['y']} {e['box']['w']}x{e['box']['h']}"})
    for x in extra:
        issues.append({"type": "ZUSATZ", "sev": 80 + (40 if x["kind"] == "heading" else 0), "tag": x["tag"], "text": x["text"],
                       "detail": f"poc y={x['box']['y']} {x['box']['w']}x{x['box']['h']}"})
    for a, b, how in pairs:
        ba, bb = a["box"], b["box"]
        d = {k: bb[k] - ba[k] for k in "xywh"}
        if any(abs(v) > 8 for v in d.values()):
            m = max(abs(d["x"]), abs(d["w"]), abs(d["h"])) * 1.0 + min(abs(d["y"]), 400) * 0.1
            issues.append({"type": "GEOMETRIE", "sev": round(min(m, 99), 1), "tag": a["tag"], "text": a["text"],
                           "detail": f"orig {ba['x']},{ba['y']} {ba['w']}x{ba['h']} -> poc {bb['x']},{bb['y']} {bb['w']}x{bb['h']} (dx{d['x']:+} dy{d['y']:+} dw{d['w']:+} dh{d['h']:+})"})
        sd = style_diffs(a, b)
        if sd:
            sev = 0
            for k, va, vb in sd:
                na, nb = px(va), px(vb)
                sev += 30 if k in ("color", "backgroundColor") else (min(abs(na - nb) * 3, 40) if na is not None and nb is not None else 10)
            issues.append({"type": "STIL", "sev": round(min(sev, 95), 1), "tag": a["tag"], "text": a["text"],
                           "detail": "; ".join(f"{k} {va} -> {vb}" for k, va, vb in sd)})
    issues.sort(key=lambda i: -i["sev"])
    secs = []
    os_, qs = o.get("sections", []), q.get("sections", [])
    for i in range(max(len(os_), len(qs))):
        a = os_[i] if i < len(os_) else None; b = qs[i] if i < len(qs) else None
        secs.append({"i": i, "orig": a and {"y": a["box"]["y"], "h": a["box"]["h"], "t": a["text"][:40]},
                     "poc": b and {"y": b["box"]["y"], "h": b["box"]["h"], "t": b["text"][:40]}})
    cnt = {t: sum(1 for i in issues if i["type"] == t) for t in ("FEHLT", "ZUSATZ", "GEOMETRIE", "STIL")}
    return {"counts": cnt, "pairs": len(pairs), "orig_elements": len(oe), "poc_elements": len(qe),
            "orig_height": o.get("height"), "poc_height": q.get("height"),
            "score": round(sum(i["sev"] for i in issues) / max(len(oe), 1), 1), "issues": issues, "sections": secs}

def compare():
    res = {}
    for f in sorted((ROOT/"orig").glob("*.json")):
        g = ROOT/"poc"/f.name
        if not g.exists(): continue
        o = json.loads(f.read_text(encoding="utf-8")); q = json.loads(g.read_text(encoding="utf-8"))
        if o.get("status") != "ok" or q.get("status") != "ok":
            res[f.stem] = {"error": o.get("error") or q.get("error")}; continue
        res[f.stem] = compare_one(o, q)
    tot = {t: sum(r["counts"][t] for r in res.values() if "counts" in r) for t in ("FEHLT", "ZUSATZ", "GEOMETRIE", "STIL")}
    summary = {"pages": len(res), "totals": tot, "results": {k: ({kk: v[kk] for kk in v if kk not in ("issues", "sections")} | {"top10": v["issues"][:10]}) if "counts" in v else v for k, v in res.items()}}
    (ROOT/"summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8")
    L = ["# DOM-Gap Report: omlocal.de (Original) vs cms-poc.omlocal.de", "",
         f"Seiten×Breiten: **{len(res)}** · FEHLT **{tot['FEHLT']}** · ZUSATZ **{tot['ZUSATZ']}** · GEOMETRIE **{tot['GEOMETRIE']}** · STIL **{tot['STIL']}**", "",
         "| Seite-Breite | Score | Höhe orig→poc | Elem orig/poc | FEHLT | ZUSATZ | GEOM | STIL |", "|---|---|---|---|---|---|---|---|"]
    order = sorted(res, key=lambda k: -res[k].get("score", 1e9))
    for k in order:
        r = res[k]
        if "counts" not in r: L.append(f"| {k} | ERROR | {r['error'][:60]} | | | | | |"); continue
        c = r["counts"]
        L.append(f"| {k} | {r['score']} | {r['orig_height']}→{r['poc_height']} | {r['orig_elements']}/{r['poc_elements']} | {c['FEHLT']} | {c['ZUSATZ']} | {c['GEOMETRIE']} | {c['STIL']} |")
    for k in order:
        r = res[k]
        if "counts" not in r: continue
        L += ["", f"## {k}  (Score {r['score']})", "", "**Sektionen** (y/h orig → poc):", ""]
        L += [f"- #{s['i']}: " + (f"{s['orig']['y']}/{s['orig']['h']} «{s['orig']['t']}»" if s['orig'] else "—") + " → " +
              (f"{s['poc']['y']}/{s['poc']['h']} «{s['poc']['t']}»" if s['poc'] else "—") for s in r["sections"]]
        L += ["", "| Typ | Sev | Tag | Text | Detail |", "|---|---|---|---|---|"]
        for i in r["issues"][:40]:
            L.append(f"| {i['type']} | {i['sev']} | {i['tag']} | {i['text'][:50].replace('|','/')} | {i['detail'].replace('|','/')} |")
        if len(r["issues"]) > 40: L.append(f"| … | | | +{len(r['issues'])-40} weitere | |")
    (ROOT/"report.md").write_text("\n".join(L), encoding="utf-8")
    print("totals", tot)

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    plist = sys.argv[2:] or paths()
    if mode in ("measure", "all"): measure(plist)
    if mode in ("compare", "all"): compare()
