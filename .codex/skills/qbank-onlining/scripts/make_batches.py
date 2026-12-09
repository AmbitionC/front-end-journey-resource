"""把 pdf2bank 的 paper.json 切成给 Codex 改写解析的批次。
用法: python3 -I make_batches.py <papers.json> <转换输出根目录> <批次目录> [--size 50] [--only slug,slug]
转换输出根目录下每个子目录名 = papers.json 里的 company，内含 paper.json 与 img/。
一组资料（资料分析/完形/阅读）不拆到两个批次里。已有 .in.json 的批次不覆盖。
"""
import json, os, sys, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taxonomy import classify

ap = argparse.ArgumentParser(); ap.add_argument("papers"); ap.add_argument("root"); ap.add_argument("out")
ap.add_argument("--size", type=int, default=50); ap.add_argument("--only", default="")
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
only = set(filter(None, a.only.split(",")))
total = 0; nb = 0
for p in json.load(open(a.papers)):
    if only and p["slug"] not in only: continue
    f = os.path.join(a.root, p["company"], "paper.json")
    if not os.path.exists(f): print("缺转换结果:", p["company"]); continue
    d = json.load(open(f)); bad = {n for n, _ in d.get("problems", [])}
    groups = []; last_mat = object()
    for q in d["questions"]:
        if q["no"] in bad: continue  # 有问题的题走人工修复，不进改写批次
        if q.get("material") is not None and q["material"] == last_mat: groups[-1].append(q)
        else: groups.append([q])
        last_mat = q.get("material")
    batches = [[]]
    for g in groups:
        if batches[-1] and len(batches[-1]) + len(g) > a.size: batches.append([])
        batches[-1].extend(g)
    for i, b in enumerate(batches, 1):
        name = f"{p['slug']}-{i:02d}"; path = os.path.join(a.out, name + ".in.json")
        nb += 1; total += len(b)
        if os.path.exists(path): continue
        items = []
        for q in b:
            mod, tp, pt = classify(q)
            mi = q.get("material")
            items.append({
                "id": f"{p['slug']}-{q['no']:03d}", "section": q.get("section", ""),
                "hint": {"module": mod, "type": tp, "point": pt},
                "stem": q["stem"], "options": q["options"], "answer": q.get("answer", ""),
                "has_figure": bool(q.get("figs")),
                "material": None if mi is None else {"key": f"{p['slug']}-m{mi}", "text": d["materials"][mi]["text"], "has_figure": bool(d["materials"][mi]["figs"])},
                "source_analysis": q.get("source_analysis", ""),
            })
        json.dump({"batch": name, "paper": p["slug"], "company": p["company"], "items": items}, open(path, "w"), ensure_ascii=False, indent=1)
print(f"{nb} 批，{total} 题 → {a.out}")
