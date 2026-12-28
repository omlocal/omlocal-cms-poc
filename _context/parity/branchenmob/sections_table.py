import json

o = json.load(open('orig_measure2.json'))
pb = json.load(open('poc_before.json'))
pa = json.load(open('poc_after_final.json'))
SLUGS = ['apotheken', 'zahnaerzte', 'fachhandel', 'bildungseinrichtungen']
VW = [(390, '390'), (1440, '1440')]


def poc_sec(d):
    blocks = d['blocks']
    top = [b for b in blocks if b['depth'] == 0]
    hero = next(b for b in top if b['block'] == 'hero')['h']
    logo = next((b['h'] for b in top if b['block'] == 'logoStrip'), 0)
    info = next((b for b in top if b['block'] == 'infoBox'), None)
    splits = [b['h'] for b in top if b['block'] == 'split']
    cta = next(b for b in top if b['block'] == 'ctaBanner')
    hero_end = next(b for b in top if b['block'] == 'hero')['y'] + hero
    logo_end = hero_end + logo
    first_split = min(b['y'] for b in top if b['block'] == 'split')
    warum = (info['y'] if info else first_split) - logo_end
    vorteile = cta['y'] - (splits_end := max(b['y'] + b['h'] for b in top if b['block'] == 'split'))
    return {
        'hero': hero, 'logo': logo, 'warum': warum, 'info': info['h'] if info else 0,
        'splits': splits, 'splits_sum': sum(splits),
        'vorteile': vorteile, 'cta': cta['h'], 'footer': d['footer']['h'], 'sh': d['sh'],
    }


def orig_sec(v, w):
    cons = sorted(v['cons'], key=lambda c: (c['y'], -c['h']))
    sh = v['sh']
    hero = next(c for c in cons if c['pad'].startswith(('80px 0px', '150px 0px')) and c['w'] == w and c['y'] < 200)
    hero_end = hero['y'] + hero['h']
    # logo strip (grey, full width, pad '0px 10px')
    logos = [c for c in cons if c['bg'] == 'rgb(246, 246, 246)' and c['pad'] == '0px 10px' and c['w'] == w]
    logo = logos[0] if logos else None
    logo_end = (logo['y'] + logo['h']) if logo else hero_end
    # infoBox section: transparent full-width wrapper with pad '0px 10px' containing hint
    infos = [c for c in cons if c['w'] == w and c['pad'] == '0px 10px' and c['bg'].startswith('rgba')
             and 'OMlocal!' in c['txt'] and 450 <= c['h'] <= 950
             and not c['txt'].startswith(('Vorteile', 'Warum', 'Erfolgreiches', 'Nutze', 'Bringe', 'Lass', 'Entfalte', 'Mehr'))]
    info = sorted(infos, key=lambda c: c['y'])[0]
    warum = info['y'] - logo_end
    # split bands: grey full-width pad '0px'
    bands = [c for c in cons if c['bg'] == 'rgb(246, 246, 246)' and c['pad'] == '0px' and c['w'] == w and c['h'] >= 600]
    bands = sorted(bands, key=lambda c: c['y'])
    # exclude nested? keep distinct y
    seen = set(); bs = []
    for b in bands:
        if b['y'] in seen:
            continue
        seen.add(b['y']); bs.append(b)
    split_h = [b['h'] for b in bs]
    last_end = bs[-1]['y'] + bs[-1]['h']
    cta = next(c for c in cons if c['bg'] == 'rgb(102, 102, 102)')
    vorteile = cta['y'] - last_end
    foot = v['footer']
    return {
        'hero': hero['h'], 'logo': logo['h'] if logo else 0, 'warum': warum,
        'info': info['h'], 'splits': split_h, 'splits_sum': sum(split_h),
        'vorteile': vorteile, 'cta': cta['h'], 'footer': foot['h'], 'sh': sh,
    }


out = {}
for slug in SLUGS:
    for w, wl in VW:
        k = f'{slug}@{wl}'
        ok = f'branchen-{k}'
        a = poc_sec(pb[k])
        b = poc_sec(pa[k])
        c = orig_sec(o[ok], w)
        out[k] = {'before': a, 'after': b, 'orig': c}
        for label, d in [('before', a), ('after', b), ('orig', c)]:
            s = d['hero'] + d['logo'] + d['warum'] + d['info'] + d['splits_sum'] + d['vorteile'] + d['cta'] + d['footer']
            s += 100 if '390' in k else 80
            if abs(s - d['sh']) > 3:
                print('WARN', k, label, 'sum', s, 'sh', d['sh'], d)
json.dump(out, open('sections_table.json', 'w', encoding='utf-8'), indent=1)

for slug in SLUGS:
    for w, wl in VW:
        k = f'{slug}@{wl}'
        r = out[k]
        print('=' * 12, k)
        for sec in ['hero', 'logo', 'warum', 'info', 'splits_sum', 'vorteile', 'cta', 'footer', 'sh']:
            bf = r['before'][sec]; af = r['after'][sec]; og = r['orig'][sec]
            print(f"  {sec:11} before {bf:6} after {af:6} orig {og:6}  d_before {bf-og:+6} d_after {af-og:+6}")
        print('  splits before', r['before']['splits'])
        print('  splits after ', r['after']['splits'])
        print('  splits orig  ', r['orig']['splits'])
