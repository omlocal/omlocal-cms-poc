"""Vergleicht H1-H3-Positionen POC (before/after) gegen orig-Mirror (branchenmob/orig_measure2.json)."""
import json
o = json.load(open('branchenmob/orig_measure2.json'))
p = json.load(open('branchenoffset/after.json'))
q = json.load(open('branchenoffset/before.json'))
for s in ['apotheken', 'zahnaerzte', 'fachhandel']:
    for w in ['1440', '390']:
        O, P, Q = o[f'branchen-{s}@{w}'], p[f'{s}@{w}'], q[f'{s}@{w}']
        print(s, w, 'sh before/after', Q['sh'], P['sh'], '| footer y orig/before/after', O['footer']['y'], Q['footer']['y'], P['footer']['y'])
        print('   dy before', [b['y'] - a['y'] for a, b in zip(O['headings'], Q['headings'])])
        print('   dy after ', [b['y'] - a['y'] for a, b in zip(O['headings'], P['headings'])])
