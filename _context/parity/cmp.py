import json,sys
o=json.load(open('orig.json',encoding='utf-8'));p=json.load(open(sys.argv[1],encoding='utf-8'))
norm=lambda t:t.replace('\xad','')
ok=bad=0;L=[]
for k in o:
  pi={}
  for x in p[k]: pi.setdefault((x['k'],norm(x['t'])),x)
  for x in o[k]:
    if 'ookie' in x['t'] or 'Einwilligung' in x['t'] or 'Präferenzen' in x['t'] or 'akzeptiere' in x['t'] or 'Dia' in x['t'] or 'entsperren' in x['t'] or 'Erforderlichen' in x['t']: continue
    y=pi.get((x['k'],norm(x['t'])))
    if not y: L.append(f"{k} {x['k']} '{x['t']}' FEHLT-IM-POC");continue
    keys=['bg','br','bd','sh','h'] if x['k']=='btn' else ['br','bd','sh','pad']
    d=[f"{a}: {x.get(a)} | {y.get(a)}" for a in keys if str(x.get(a))!=str(y.get(a))]
    if d: bad+=1; L.append(f"{k} {x['k']} '{x['t'][:25]}' :: "+' ; '.join(d))
    else: ok+=1
print('MATCH',ok,'DIFF',bad);print('\n'.join(L))
