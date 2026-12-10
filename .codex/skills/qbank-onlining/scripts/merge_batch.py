"""把审核通过的批次并进发布文件（resource 仓 qbank/<track>/<slug>.json + images/qbank/<slug>/）。
用法: python3 -I merge_batch.py <papers.json> <转换输出根目录> <批次目录> <批次名> <resource 仓根>
前提：<名>.check.json 无硬错误；<名>.verdict.json（Claude 复核结论）存在，形如
  {"reviewer": "claude", "rejected": {"id": "原因"}, "fixed": {"id": {"analysis": "...", "point": "..."}}}
rejected 的题不合入（下批重做）；fixed 的字段覆盖 Codex 输出。
fixed 里也可以带 stem / options：只用于对照原卷修正转换错误（公式、分数、根号丢失等），答案永远不改。原解析 source_analysis 永不进仓库。
"""
import json, os, sys, shutil, datetime
papers_f, root, bdir, name, repo = sys.argv[1:6]
chk = json.load(open(os.path.join(bdir, name + ".check.json")))
if chk["hard"]: sys.exit("还有硬错误，先打回重做")
vf = os.path.join(bdir, name + ".verdict.json")
if not os.path.exists(vf): sys.exit("缺 Claude 复核结论 " + vf)
verdict = json.load(open(vf)); rej = verdict.get("rejected", {}); fixed = verdict.get("fixed", {})
inp = json.load(open(os.path.join(bdir, name + ".in.json")))
out = {x["id"]: x for x in json.load(open(os.path.join(bdir, name + ".out.json")))["items"]}
p = next(x for x in json.load(open(papers_f)) if x["slug"] == inp["paper"])
raw = json.load(open(os.path.join(root, p["company"], "paper.json")))
byno = {q["no"]: q for q in raw["questions"]}
pub_f = os.path.join(repo, "qbank", p["track"], p["slug"] + ".json"); os.makedirs(os.path.dirname(pub_f), exist_ok=True)
img_dir = os.path.join(repo, "images", "qbank", p["slug"]); os.makedirs(img_dir, exist_ok=True)
pub = json.load(open(pub_f)) if os.path.exists(pub_f) else {
    "slug": p["slug"], "track": p["track"], "company": p["company"], "short": p["short"],
    "title": p.get("title") or f"{p['short']}笔试题", "sourceLabel": f"来源：{p['collection']}", "materials": {}, "questions": []}
def img(f):
    shutil.copyfile(os.path.join(root, p["company"], "img", f), os.path.join(img_dir, f)); return f"images/qbank/{p['slug']}/{f}"
have = {q["id"] for q in pub["questions"]}; n = 0
for it in inp["items"]:
    i = it["id"]
    if i in rej or i in have: continue
    r = dict(out[i]); r.update(fixed.get(i, {})); q = byno[int(i.rsplit("-", 1)[1])]
    mk = None
    if it["material"]:
        mk = it["material"]["key"]; m = raw["materials"][q["material"]]
        pub["materials"].setdefault(mk, {"text": m["text"], "figs": [img(f) for f in m["figs"]]})
    pub["questions"].append({"id": i, "no": q["no"], "module": r["module"], "type": r["type"], "point": r["point"],
        "difficulty": r["difficulty"], "stem": r.get("stem", q["stem"]), "options": r.get("options", q["options"]), "answer": q["answer"],
        "analysis": r["analysis"], "figs": [img(f) for f in q.get("figs", [])], "material": mk})
    n += 1
pub["questions"].sort(key=lambda x: x["no"]); pub["count"] = len(pub["questions"])
pub["updatedAt"] = datetime.date.today().isoformat()
json.dump(pub, open(pub_f, "w"), ensure_ascii=False, indent=1)
print(f"{name}: 合入 {n} 题，打回 {len(rej)} 题 → {pub_f}（共 {pub['count']} 题）")
