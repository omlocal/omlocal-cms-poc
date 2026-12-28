#!/usr/bin/env bash
# Rebuild + next start :3311 + Messungen (Detailseiten, Split-Probe, Kontrollen)
cd "$(dirname "$0")/../../.."
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3311 -State Listen -EA SilentlyContinue | % { Stop-Process -Id \$_.OwningProcess -Force }"
npx tsc --noEmit; echo "TSC $?"
npx next build --webpack > "$TMPDIR/bo-build.log" 2>&1; echo "BUILD $?"
(npx next start -p 3311 > "$TMPDIR/bo-start.log" 2>&1 &); sleep 10
cd _context/parity
python branchenoffset/measure_poc.py branchenoffset/after.json > /dev/null
python branchenoffset/compare_headings.py
python branchenoffset/probe_split.py http://127.0.0.1:3311 branchenoffset/probe_after.json > branchenoffset/probe_after.txt 2>&1
grep -n "==\|img \|col \|btn" branchenoffset/probe_after.txt | head -60
python branchenoffset/controls.py http://127.0.0.1:3311 branchenoffset/controls_after.json | cut -c1-70
