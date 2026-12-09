"""汇编卷 PDF（学生版 + 答案版）→ 结构化题目 JSON + 配图。
用法: python3 -I pdf2bank.py 学生版.pdf 答案版.pdf 出处名 输出目录

只做「搬运」：题干、选项、答案原样保留（仅把 PDF 硬换行接回去），
原解析放 source_analysis，只供改写参考，不发布。
"""
import pymupdf, re, sys, json, os, collections, hashlib
STU, ANS, SOURCE, OUT = sys.argv[1:5]
os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
NOISE = re.compile(r"^(内部资料\s*仅供学习交流|\d{1,3})$")
SEC = re.compile(r"^(第[一二三四五六七八九十]+部分[：:\s]*\S{1,10}|言语理解(与表达)?|判断推理|数量关系|资料分析|常识判断|逻辑推理|综合知识|通用能力|专业知识|英语|公基|企业文化|时政)$")
QNO = re.compile(r"^(\d{1,3})[\.．、]\s*(.*)$")
MAT = re.compile(r"根据(以下|下列|下面)?(资料|材料).{0,6}回答\s*(\d+)\s*[~～\-—至]\s*(\d+)\s*题")

def watermark_xrefs(doc):
    c = collections.Counter()
    for p in doc:
        for x in {i[0] for i in p.get_images()}: c[x] += 1
    return {x for x, n in c.items() if n >= 3}

def stream(path, keep_figures):
    """按页、按纵坐标输出 ('text', 行) 与 ('fig', 文件名) 两种记号"""
    doc = pymupdf.open(path); wm = watermark_xrefs(doc)
    for pno, page in enumerate(doc):
        items = []
        d = page.get_text("dict")
        for b in d["blocks"]:
            if b["type"] != 0: continue
            for ln in b["lines"]:
                t = "".join(s["text"] for s in ln["spans"]).strip()
                if t and not NOISE.match(t): items.append((ln["bbox"][1], ln["bbox"][0], "text", t))
        if keep_figures:
            # 矢量图表/表格：把绘图对象聚成块，块内的文字不再当正文
            rects = [pymupdf.Rect(dr["rect"]) for dr in page.get_drawings()]
            rects = [r for r in rects if not (r.height < 2 and r.width > page.rect.width * 0.5)]  # 页眉横线
            clusters = []
            for r in rects:
                r = r + (-8, -8, 8, 8)
                for c in clusters:
                    if c.intersects(r): c |= r; break
                else: clusters.append(pymupdf.Rect(r))
            changed = True
            while changed:
                changed = False
                for i in range(len(clusters)):
                    for j in range(i + 1, len(clusters)):
                        if clusters[i].intersects(clusters[j]):
                            clusters[i] |= clusters[j]; clusters.pop(j); changed = True; break
                    if changed: break
            area = page.rect.width * page.rect.height
            clusters = [c for c in clusters if c.height > 30 and c.width > 60 and c.width * c.height < area * 0.45]
            # 框里有题号的不算图（带边框的题目、整页边框）
            clusters = [c for c in clusters if not any(it[2] == "text" and re.match(r"^\d{1,3}[\.．、]", it[3]) and c.contains(pymupdf.Point(it[1] + 1, it[0] + 2)) for it in items)]
            if clusters:
                items = [it for it in items if not any(c.contains(pymupdf.Point(it[1] + 1, it[0] + 2)) for c in clusters)]
                for c in clusters: items.append((c.y0, c.x0, "figrect", (pno, tuple(c))))
            for info in page.get_image_info(xrefs=True):
                if info["xref"] in wm or info["xref"] == 0: continue
                r = pymupdf.Rect(info["bbox"])
                if r.width < 20 or r.height < 12: continue
                items.append((r.y0, r.x0, "figrect", (pno, tuple(r))))
        items.sort(key=lambda x: (round(x[0] / 3), x[1]))
        # 同一行的多个文本片段合并（选项常两列并排）
        merged = []
        for y, x, k, v in items:
            if k == "text" and merged and merged[-1][2] == "text" and abs(merged[-1][0] - y) < 3:
                merged[-1] = (merged[-1][0], merged[-1][1], "text", merged[-1][3] + "  " + v)
            else: merged.append((y, x, k, v))
        # 相邻的图片框合并成一张图（题干图+选项图常是多张小图）
        out = []
        for it in merged:
            if it[2] == "figrect" and out and out[-1][2] == "figrect":
                a = pymupdf.Rect(out[-1][3][1]); b = pymupdf.Rect(it[3][1])
                if b.y0 - a.y1 < 40: out[-1] = (out[-1][0], out[-1][1], "figrect", (pno, tuple(a | b))); continue
            out.append(it)
        for y, x, k, v in out:
            if k == "figrect":
                pno_, r = v; base = pymupdf.Rect(r); r = base + (-6, -4, 6, 18)  # 带上图下的 A/B/C/D 标签
                # 但不能把下一行的选项文字（「A. A  B. B」）切进来半截
                for ty, tx, tk, tv in out:
                    if tk == "text" and base.y1 - 2 < ty < r.y1 and re.match(r"^[A-H][\.．、]", tv):
                        r.y1 = ty - 1
                pg = doc[pno_]
                for xr in wm:
                    try: pg.delete_image(xr)
                    except Exception: pass
                pix = pg.get_pixmap(dpi=160, clip=r)
                name = hashlib.md5(pix.samples).hexdigest()[:12] + ".png"
                pix.save(os.path.join(OUT, "img", name))
                yield ("fig", name)
            else: yield ("text", v)

def split_options(raw):
    # 卷面选项多用「A.」「A．」；只有整题都没有这种写法时才认「A、」——否则「A. C、B」里的「C、」会被当成选项
    sep = r"[\.．]" if re.search(r"(?:(?<=\s)|^)[A-D][\.．]", raw) else r"[\.．、]"
    parts = re.split(r"(?:(?<=\s)|^)([A-H])" + sep + r"\s*", raw)
    stem = parts[0]; opts = {}
    for i in range(1, len(parts) - 1, 2): opts[parts[i]] = re.sub(r"(?<=[\u4e00-\u9fff，、；：])\s+(?=[\u4e00-\u9fff，。、；：])", "", re.sub(r"\s+", " ", parts[i + 1])).strip()  # 中文折行处不留空格
    return stem, opts

SUB = re.compile(r"^(完形填空|阅读理解|Text\s*\d+|Passage\s*\w+|Part\s*\w+|Section\s*\w+|Directions.*|翻译|写作|单项选择|词汇|语法)$", re.I)
def has_all_options(raw):
    return bool(re.search(r"(^|\s)D[\.．、]", raw))
def parse_student(path):
    qs, mats = [], []; cur = None; sec = []; mat = None; last = 0; buf = []; bufigs = []
    def open_mat(text, figs, frm, to=None):
        m = {"from": frm, "to": to, "text": text, "figs": figs}; mats.append(m); return m
    for k, v in stream(path, True):
        if k == "fig":
            if cur is not None and not has_all_options(cur["raw"]) : cur["figs"].append(v)
            elif mat is not None and mat.get("collecting"): mat["figs"].append(v)
            else: bufigs.append(v)
            continue
        if SEC.match(v):
            sec = [v] if v.startswith("第") else sec[:1] + [v]; mat = None; cur = None; buf = []; continue
        if SUB.match(v):
            mat = None; cur = None; buf = []; continue
        m = MAT.search(v)
        if m and not QNO.match(v):
            mat = open_mat(v, [], int(m.group(3)), int(m.group(4))); mat["collecting"] = True; cur = None; buf = []; continue
        m = QNO.match(v)
        if m and (last < int(m.group(1)) <= last + 3 or int(m.group(1)) == 1) and not re.match(r"^\d+[\.．]\d", v):
            n = int(m.group(1)); last = n
            if mat is not None: mat["collecting"] = False
            if buf and sum(len(x) for x in buf) > 80:
                mat = open_mat("\n".join(buf), bufigs, n); bufigs = []
            buf = []
            if mat is not None and mat["to"] is not None and n > mat["to"]: mat = None
            cur = {"no": n, "section": " / ".join(sec), "raw": m.group(2), "figs": bufigs, "material": (len(mats) - 1) if mat is not None else None}
            bufigs = []
            qs.append(cur); continue
        if mat is not None and mat.get("collecting"): mat["text"] += "\n" + v
        elif cur is not None and not has_all_options(cur["raw"]): cur["raw"] += "\n" + v
        elif cur is not None and re.match(r"^[A-H][\.．、]", v) : cur["raw"] += "\n" + v
        elif cur is not None and not buf and cur["raw"] and len(cur["raw"].split("\n")[-1].rstrip()) >= 36 and cur["raw"].rstrip()[-1:] not in "。！？；）)": cur["raw"] += v.strip()  # 最后一个选项折行
        else: buf.append(v)
    for m_ in mats:
        m_.pop("collecting", None)
        if m_["to"] is None:
            m_["to"] = max(q["no"] for q in qs if q.get("material") == mats.index(m_))
    for q in qs:
        stem, opts = split_options(q.pop("raw"))
        q["stem"] = stem.strip(); q["options"] = opts
    return qs, mats

def parse_answers(path):
    text = "\n".join(v for k, v in stream(path, False))
    out = collections.defaultdict(list)
    parts = re.split(r"\n(\d{1,3})[\.．]\s*【答案】", "\n" + text)
    for i in range(1, len(parts), 2):
        body = re.sub(r"\s*\n\s*", "", parts[i + 1]).strip()
        m = re.match(r"([A-H]+)[。．.]?\s*(?:解析[：:])?\s*(.*)", body, re.S)
        out[int(parts[i])].append({"answer": m.group(1) if m else "", "source_analysis": (m.group(2) if m else body)[:3000]})
    return out

END = "。！？；：」』）)!?;:"
def tidy(s):
    """PDF 每行约 40~50 字硬换行：上一行够长且不以句末标点结尾就接回去；段落/编号行保留换行"""
    lines = [l.rstrip() for l in s.split("\n")]; out = []
    for l in lines:
        if out and len(out[-1]) >= 25 and out[-1][-1:] not in END and not re.match(r"^\s*([①-⑩]|\(?\d+\)|[一二三四五六七八九十]、)", l):
            out[-1] += ("" if re.search(r"[\u4e00-\u9fff，、]$", out[-1]) or re.match(r"^[\u4e00-\u9fff，。、]", l) else " ") + l.strip()
        else: out.append(l)
    return re.sub(r"\n\s*([。．，、；：！？])", r"\1", "\n".join(out)).strip()  # 单独折到下一行的句末标点接回去

qs, mats = parse_student(STU)
for q in qs:
    q["stem"] = tidy(q["stem"])
for m_ in mats: m_["text"] = tidy(m_["text"])
ans = parse_answers(ANS)
seen = collections.Counter()
for q in qs:
    lst = ans.get(q["no"], []); idx = seen[q["no"]]; seen[q["no"]] += 1
    if idx < len(lst): q.update(lst[idx])
    q["source"] = {"paper": SOURCE, "no": q["no"]}
problems = []
for q in qs:
    if not q.get("answer"): problems.append((q["no"], "缺答案"))
    elif q["options"] and any(a not in q["options"] for a in q["answer"]): problems.append((q["no"], "答案不在选项里"))
    if len(q["options"]) < 2 and not q.get("figs"): problems.append((q["no"], "选项缺失"))
json.dump({"source": SOURCE, "materials": mats, "questions": qs, "problems": problems}, open(os.path.join(OUT, "paper.json"), "w"), ensure_ascii=False, indent=1)
print("题数", len(qs), "答案", sum(1 for q in qs if q.get("answer")), "材料组", len(mats), "带图", sum(1 for q in qs if q.get("figs")), "问题", len(problems))
print(collections.Counter(q["section"] for q in qs)); print(problems[:15])
