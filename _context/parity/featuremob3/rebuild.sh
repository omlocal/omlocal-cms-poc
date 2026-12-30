#!/bin/bash
# kill listener on 3512, rebuild, start POC (run with background=true)
powershell -c "Get-NetTCPConnection -LocalPort 3512 -State Listen -ErrorAction SilentlyContinue | % { Stop-Process -Id \$_.OwningProcess -Force }"
cd C:/Users/ChristophEhrke/cms-featuremob3 || exit 1
rm -rf .next && npx next build --webpack > ../fm3-build.log 2>&1 || { echo BUILD_FAIL; tail -30 ../fm3-build.log; exit 1; }
echo BUILD_OK
exec npx next start -p 3512
