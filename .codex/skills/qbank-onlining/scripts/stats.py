"""考点分布统计：python3 -I stats.py <resource 仓根> [track]  → 打印并写 qbank/<track>/_stats.json 与 _index.json（服务端的卷子清单）"""
import json, os, sys, glob, collections
repo = sys.argv[1]; track = sys.argv[2] if len(sys.argv) > 2 else "soe"
tree = collections.defaultdict(lambda: collections.defaultdict(collections.Counter)); per = {}
for f in sorted(glob.glob(os.path.join(repo, "qbank", track, "*.json"))):
    if os.path.basename(f).startswith("_"): continue
    d = json.load(open(f)); c = collections.Counter()
    for q in d["questions"]:
        tree[q["module"]][q["type"]][q["point"]] += 1; c[q["module"]] += 1
    per[d["slug"]] = {"short": d["short"], "title": d["title"], "count": d["count"], "modules": dict(c)}
total = sum(v["count"] for v in per.values())
res = {"track": track, "total": total, "tree": {m: {t: dict(c) for t, c in ts.items()} for m, ts in tree.items()}, "papers": per}
json.dump(res, open(os.path.join(repo, "qbank", track, "_stats.json"), "w"), ensure_ascii=False, indent=1)
# 服务端只按 _index.json 找卷子：没登记进来的卷子线上看不到
idx = [{"slug": s, "short": v["short"], "title": v["title"], "count": v["count"]} for s, v in per.items()]
json.dump({"track": track, "papers": idx}, open(os.path.join(repo, "qbank", track, "_index.json"), "w"), ensure_ascii=False, indent=1)
print("总题数", total)
for m, ts in sorted(tree.items(), key=lambda x: -sum(sum(c.values()) for c in x[1].values())):
    s = sum(sum(c.values()) for c in ts.values()); print(f"{m} {s} ({s/total:.0%})")
    for t, c in ts.items(): print("   ", t, dict(c.most_common()))
