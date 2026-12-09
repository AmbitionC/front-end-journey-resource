"""渲染某批次的 Codex 提示词：python3 -I codex_prompt.py <批次目录> <批次名>"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taxonomy import TREE
d, name = sys.argv[1], sys.argv[2]
tpl = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "references", "codex-rewrite-prompt.md")).read()
body = tpl.split("---", 1)[1].strip()
tree = "\n".join(f"- {m}：" + "；".join(f"{t}（{'、'.join(ps)}）" for t, ps in ts.items()) for m, ts in TREE.items())
print(body.replace("{IN}", os.path.join(d, name + ".in.json")).replace("{OUT}", os.path.join(d, name + ".out.json")).replace("{TREE}", tree))
