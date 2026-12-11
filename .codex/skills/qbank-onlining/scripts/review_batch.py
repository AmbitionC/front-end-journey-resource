"""机检 Codex 改写结果，并生成给 Claude 逐题复核的清单。
用法: python3 -I review_batch.py <批次目录> <批次名>   （读 <名>.in.json 与 <名>.out.json，写 <名>.review.md 与 <名>.check.json）
退出码 0 = 机检全过；1 = 有硬错误（需打回 Codex 重做对应题）。
"""
import json, os, re, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taxonomy import TREE
d, name = sys.argv[1], sys.argv[2]
inp = json.load(open(os.path.join(d, name + ".in.json")))
out = json.load(open(os.path.join(d, name + ".out.json")))
got = {x["id"]: x for x in out.get("items", [])}
BANNED = re.compile(r"高顿|粉笔|中公|华图|天明|千题册|文段出处|半月谈|QZZN|真题|原解析|参考解析|本解析|答案版|学生版|汇编卷|小编|同学们|老铁|给定(的)?(答案|选择|选项)|命题(意图|人|者)|出题人|对比择优|题目答案|本题答案(有|存)")
LETTER_REF = re.compile(r"故(本题)?(正确)?答案(为|是|选)\s*([A-H]+)")
def grams(s, n=8):
    s = re.sub(r"\s+", "", s); return {s[i:i + n] for i in range(len(s) - n + 1)}
hard, soft, rows = [], [], []
for q in inp["items"]:
    i = q["id"]; r = got.get(i)
    if not r: hard.append((i, "缺输出")); continue
    for k in ("stem", "options", "answer"):
        if k in r and r[k] != q[k]: hard.append((i, f"改动了 {k}（只允许写解析和分类）"))
    m, t, p = r.get("module"), r.get("type"), r.get("point")
    if m not in TREE or t not in TREE[m] or p not in TREE[m][t] + ["其他"]: hard.append((i, f"分类不在树上: {m}/{t}/{p}"))
    if r.get("difficulty") not in (1, 2, 3): hard.append((i, "difficulty 须为 1/2/3"))
    an = (r.get("analysis") or "").strip()
    if len(an) < 30: hard.append((i, "解析过短"))
    if len(an) > 900: soft.append((i, f"解析偏长 {len(an)} 字"))
    if BANNED.search(an): hard.append((i, "出现禁用词: " + BANNED.search(an).group(0)))
    mm = LETTER_REF.findall(an)
    if not mm: hard.append((i, "结尾缺「故正确答案为 X」"))
    elif mm[-1][3] != q["answer"]: hard.append((i, f"解析结论 {mm[-1][3]} ≠ 答案 {q['answer']}"))
    src = grams(q.get("source_analysis", ""))
    if src:
        ov = len(grams(an) & src) / max(1, len(grams(an)))
        if ov > 0.35: hard.append((i, f"与原解析重合 {ov:.0%}（须重写，不许照抄）"))
        elif ov > 0.2: soft.append((i, f"与原解析重合 {ov:.0%}"))
    for f in r.get("flags", []): soft.append((i, "Codex 标记: " + f))
extra = set(got) - {q["id"] for q in inp["items"]}
for i in extra: hard.append((i, "多出的题号"))
# 复核清单：算术类、带图、被标记的全看，其余随机抽 30%
flag_ids = {i for i, _ in hard + soft}
random.seed(name)
must = [q for q in inp["items"] if q["id"] in flag_ids or q["has_figure"] or (got.get(q["id"], {}).get("module") in ("数量关系", "资料分析"))]
rest = [q for q in inp["items"] if q not in must]
pick = must + random.sample(rest, max(0, min(len(rest), round(len(rest) * 0.3))))
lines = [f"# {name} 复核清单（{len(pick)}/{len(inp['items'])} 题）", "", "逐题判断：解析推理是否正确、是否讲清思路、结论与答案一致、考点归类是否合理。不合格的写进 <名>.verdict.json。", ""]
for q in pick:
    r = got.get(q["id"], {})
    lines += [f"## {q['id']}  答案 {q['answer']}  ·  {r.get('module')}/{r.get('type')}/{r.get('point')}  难度 {r.get('difficulty')}" + ("  ·  有图" if q["has_figure"] else "")]
    if q.get("material"): lines += ["> 资料: " + q["material"]["text"][:300].replace("\n", " ") + ("…" if len(q["material"]["text"]) > 300 else "")]
    lines += ["", q["stem"], "", "  ".join(f"{k}. {v}" for k, v in q["options"].items()), "", "**新解析**：" + (r.get("analysis") or "（缺）"), ""]
    probs = [m for x, m in hard + soft if x == q["id"]]
    if probs: lines += ["⚠ " + "；".join(probs), ""]
open(os.path.join(d, name + ".review.md"), "w").write("\n".join(lines))
json.dump({"batch": name, "hard": hard, "soft": soft, "review": [q["id"] for q in pick]}, open(os.path.join(d, name + ".check.json"), "w"), ensure_ascii=False, indent=1)
print(f"{name}: 硬错误 {len(hard)}，提醒 {len(soft)}，复核 {len(pick)} 题")
for x in hard[:30]: print("  ✗", *x)
sys.exit(1 if hard else 0)
