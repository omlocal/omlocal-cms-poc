import json, sys, os
from pathlib import Path
import domgap_local as dg
from playwright.sync_api import sync_playwright

ROOT = Path(os.environ["DG_ROOT"])
POC = os.environ.get("DG_POC", "http://localhost:3525")
paths = sys.argv[1:]
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=dg.CHROME, headless=True)
    for w, h in dg.WIDTHS.items():
        ctx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
        page = ctx.new_page()
        for p in paths:
            f = ROOT / "poc" / f"{dg.slug(p)}-{w}.json"
            try:
                d = dg.load(page, POC + p)
                if len(d["elements"]) < 5:
                    page.wait_for_timeout(3000); d = dg.load(page, POC + p)
                d["status"] = "ok"
            except Exception as e:
                d = {"status": "error", "error": str(e)[:300], "elements": [], "sections": []}
            f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
            print("poc", w, p, d["status"], len(d.get("elements", [])), d.get("height"), flush=True)
        ctx.close()
    br.close()
