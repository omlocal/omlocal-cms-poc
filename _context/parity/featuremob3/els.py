import json, sys
d = json.load(open(sys.argv[1], encoding="utf8"))
for s, v in d.items():
    o, q = v["orig"]["els"], v["poc"]["els"]
    print(f"== {s} orig {v['orig']['H']} poc {v['poc']['H']}")
    used = set()
    for e in o:
        m = None
        for j, f in enumerate(q):
            if j not in used and f["tag"] == e["tag"] and f["t"][:20] == e["t"][:20]:
                m = j; break
        if m is None:
            print(f"  {e['tag']:4} {e['y']:5} {e['w']}x{e['h']} {e['t'][:34]:34} | --"); continue
        used.add(m); f = q[m]
        print(f"  {e['tag']:4} {e['y']:5} {e['w']:>3}x{e['h']:<4} {e['t'][:34]:34} | {f['y']:5} {f['w']:>3}x{f['h']:<4} dy{f['y']-e['y']:+}")
    for j, f in enumerate(q):
        if j not in used: print(f"  EXTRA {f['tag']} {f['y']} {f['w']}x{f['h']} {f['t'][:40]}")
