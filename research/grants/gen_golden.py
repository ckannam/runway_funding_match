#!/usr/bin/env python3
"""Regenerate test/grants.golden.json — the status matrix the node parity test
(test/grants.test.js) checks engine/grants.js against.

Run this whenever grant data changes (after editing build_grants.py and copying the
assembled_<id>.json + startup_grant_profiles.json blocks into schools/<id>/data/):

    python3 research/grants/gen_golden.py      # or: npm run golden

It reads the SHIPPED per-school data (schools/<id>/data/grants.json + grant_profiles.json)
so the golden always matches what the site serves, and evaluates it with the exact
evaluate() from profiles_and_eval.py (the Python source of truth). The node test then
asserts the JS port produces the same status for every school x startup x grant cell.
"""
import json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

# evaluate() copied VERBATIM from profiles_and_eval.py — keep in sync if that changes.
def evaluate(g, d, uni):
    s = g.get("baseStatus", "eligible"); out = []; blanks = 0
    rank = {"eligible": 0, "likely": 1, "conditional": 2, "ineligible": 3}
    def worse(a, b): return a if rank[a] >= rank[b] else b
    for r in g["rules"]:
        v = d.get(r["field"], "")
        if v in ("", None):
            kind = r.get("blank", "warn")
            if kind == "warn": kind = "blank"; blanks += 1
        elif v in r["fail"]: kind = "fail"
        elif v in r["warn"]: kind = "warn"
        elif v in r["pass"]: kind = "pass"
        else: kind = r.get("other", "pass")
        m = r["msg"].get("blank" if kind == "blank" else kind, "") or (r["msg"].get("warn", "") if kind == "blank" else "")
        if kind == "fail": s = "ineligible"
        elif kind == "warn": s = worse("conditional", s)
        elif kind == "blank": s = worse("likely", s)
        if m: out.append({"t": "todo" if kind == "blank" else kind, "x": m.replace("{UNIVERSITY}", uni)})
    for n in g["notes"]:
        if n.get("downgrade"): s = worse("conditional", s)
        out.append({"t": n["t"], "x": n["x"]})
    return s, out

# university short name comes from each school's own config.grants.university
def uni_of(sid):
    import re
    txt = open(os.path.join(ROOT, "schools", sid, "config.yaml")).read()
    m = re.search(r"^\s*university:\s*(.+?)\s*$", txt, re.M)
    return m.group(1).strip() if m else ""

schools = [d for d in os.listdir(os.path.join(ROOT, "schools"))
           if os.path.exists(os.path.join(ROOT, "schools", d, "data", "grant_profiles.json"))]
golden = {}
for sid in sorted(schools):
    grants = json.load(open(os.path.join(ROOT, "schools", sid, "data", "grants.json")))
    profiles = json.load(open(os.path.join(ROOT, "schools", sid, "data", "grant_profiles.json")))
    uni = uni_of(sid)
    golden[sid] = {name: {g["id"]: evaluate(g, d, uni)[0] for g in grants} for name, d in profiles.items()}

json.dump(golden, open(os.path.join(ROOT, "test", "grants.golden.json"), "w"), indent=0)
cells = sum(len(x) for s in golden.values() for x in s.values())
print(f"wrote test/grants.golden.json: {len(golden)} schools, {cells} status cells")
