import json
p=json.load(open('poc_before.json'))
o=json.load(open('orig_measure.json'))

def top_blocks(blocks):
    # nested blocks are those fully inside a previous block's y-range
    out=[]
    for b in blocks:
        if out and b['y'] < out[-1]['y']+out[-1]['h']-2 and b['block'] not in ('richText',):
            # could be child of previous top-level block
            if b['y']+b['h'] <= out[-1]['y']+out[-1]['h']+2:
                continue
        if out and b['y'] < out[-1]['y']+out[-1]['h']-2:
            continue
        out.append(b)
    return out

def orig_top(secs):
    out=[]
    for s in secs:
        if s['h']<20: continue
        if out and s['y'] < out[-1]['y']+out[-1]['h']-2 and s['y']+s['h'] <= out[-1]['y']+out[-1]['h']+2:
            continue
        out.append(s)
    return out

for slug in ['apotheken','zahnaerzte','fachhandel','bildungseinrichtungen']:
    for w in [390,1440]:
        k=f'{slug}@{w}'
        print('='*20, k, 'POC', p[k]['sh'], 'ORIG', o['branchen-'+k]['sh'], 'delta', p[k]['sh']-o['branchen-'+k]['sh'])
        print('-- ORIG sections')
        prev_end=None
        for s in orig_top(o['branchen-'+k]['sections']):
            gap = s['y']-prev_end if prev_end is not None else 0
            print(f"  y{s['y']:6} h{s['h']:5} gap{gap:+4} bg={s['bg'][:18]:18} {s['txt'][:38]}")
            prev_end=s['y']+s['h']
        print('-- POC blocks')
        prev_end=None
        for b in top_blocks(p[k]['blocks']):
            gap = b['y']-prev_end if prev_end is not None else 0
            print(f"  y{b['y']:6} h{b['h']:5} gap{gap:+4} {b['block']:12} {b['variant']:10} {b['txt'][:34]}")
            prev_end=b['y']+b['h']
        print()
