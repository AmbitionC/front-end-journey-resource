---
name: qbank-onlining
description: 把 owner 买到的国企汇编卷、考公千题册等 PDF 题目线上化成央国企校招/考公题库时必须用：PDF 转结构化题目、去水印裁图、按模块→题型→考点分类、分批交 Codex 重写解析、机检加 Claude 复核、合入 qbank/ 并出考点统计。新增卷子、重跑某批、修问题题、改分类树都走这里。
---

# 题目线上化（qbank）

owner 决定（2026-12-09）：
- 题目**只来自 owner 已买到的资料**，不让 AI 编题。题干、选项、答案原样搬运，有迹可循。
- 对外叫「XX 笔试题 · 来源：汇编卷」，**不叫真题**。
- **解析参照原材料重写**。原解析不进仓库，也不上线。
- 改写由 owner Mac 上的 **Codex CLI** 分批做（每批约 50 题），**Claude 逐批复核**，以节省 Claude token。
- 题目按 **模块 → 题型 → 考点** 树管理，并基于它做考点分布统计。

## 流水线

```
PDF(学生版+答案版) ─pdf2bank─▶ paper.json + img/   （本机工作目录，不进仓库）
                     └ problems 列表 ─▶ 人工修（第 5 步）
paper.json ─make_batches─▶ <slug>-NN.in.json        （约 50 题/批，资料组不拆）
.in.json ─Codex(run_codex_batches.sh)─▶ .out.json   （只写解析 + 分类 + 难度 + flags）
.out.json ─review_batch─▶ .check.json + .review.md  （机检；硬错误打回 Codex）
.review.md ─Claude 复核─▶ .verdict.json             （打回 / 就地修正）
─merge_batch─▶ resource 仓 qbank/<track>/<slug>.json + images/qbank/<slug>/
─stats─▶ qbank/<track>/_stats.json                  （考点分布）
```

脚本都在 `scripts/`，用 `python3 -I` 运行（依赖：`pip install pymupdf`）。数据格式见 [references/schema.md](references/schema.md)。

### 1. 转换
```bash
python3 -I scripts/pdf2bank.py 学生版.pdf 答案版.pdf <公司全称> <转换根>/<公司全称>
```
- 输出题数、答案数、材料组、带图题、问题题。**题数要和卷面最后一题题号对上**；对不上先查是不是题号被误判（「53.1%」这类）、某一部分整段漏了（看 section 计数）。
- 水印：同一张图在 ≥3 页出现即判为水印（如「高顿教育 国企招聘」）并删除。配图按图片框或矢量绘图簇裁出，图下多留 18pt 带上 A/B/C/D 标签。
- 新卷子先在 `references/papers.json` 登记 `slug`（英文简称，发布后不改）。
- 只有答案版、没有学生版的卷（如烟草/石油/运营商 18 套）：题干在答案版里，需要另写解析器，不要硬套。扫描件（无文本层）暂不做。

**表格版式（考公千题册）**：四栏「序号 | 年份 | 题目 | 解析」的册子 `pdf2bank.py` 转不出来，用：
```bash
python3 -I scripts/table2bank.py 答案版.pdf 题目版.pdf <书名> <转换根>/<书名>
```
- 输出同样是 `paper.json`，多了 `duplicates`（重复题，只留第一份）、`repairs`（自动补的残缺）、`dup_conflicts`（同题答案不一致，必须人工看）。分批及以后各步不变。
- 一本册子分几部分、每部分题号从 1 重排（判断推理千题册）时加 `--parts 图形推理=-,定义判断=1000,逻辑判断=2000,类比推理=3000`：按表头出现的次序给「题型=题号起点」，`-` 表示跳过；发布题号 = 起点 + 原题号。4000 段留给图形推理。
- 解析格里有「争议题」「可能为错题」「出得不好」这类原卷自注的题，直接列进 problems 不发布。
- 题干是图片但内容是纯文字 / 表格 / 符号的，看原卷手工补录；含折线图、关系图的先搁置。
- 目前只适配纯文字单选（逻辑填空、定义判断、逻辑判断、类比推理）。资料分析的题干或解析是图片，要另加裁图 / OCR，不要硬套。
- **图形推理**（2026-12-11 已上线，`pdtl-4001` 起，脚本在 owner Mac `~/code/_qbank-work/civil/tx/`，见该目录 README）：题目本每题一张图，直接取嵌入图；图里印的题干录成文字后裁掉；六图分组题的选项录成文字，其余写 A/B/C/D。改写时把题图附给 Codex（每批 12 题，`codex exec -i`），不能只给原解析。审读要先独立看图盲答，再对图核解析；有两种同样自然的规律就剔除。
- 原卷的年份地区只留在 `source.exam`，**仅内部使用，不发布、不展示**；对外标「来源：千题册」，不叫真题。
- `papers.json` 里用 `title` 指定卷名，不写则默认「XX笔试题」。

### 2. 分批
```bash
python3 -I scripts/make_batches.py references/papers.json <转换根> <批次目录> --size 50 [--only csair]
```
problems 里的题不进批次。已存在的 `.in.json` 不覆盖。

### 3. Codex 改写（owner 的 Mac）
```bash
QB_MODEL=<模型名> scripts/run_codex_batches.sh <批次目录> [前缀] [最多几批]
```
- 模型名以 Codex 里 `/model` 显示的为准（owner 口述「GPT 六点一」）。
- 提示词是 [references/codex-rewrite-prompt.md](references/codex-rewrite-prompt.md)，由 `codex_prompt.py` 渲染，分类树取自 `taxonomy.py`，**改树只改 taxonomy.py**。
- 脚本跑完一批立刻机检，不过就带着错误重跑一次，仍不过留给复核时处理。
- 从云端驱动时，经 Remote Control 让 Mac 会话执行；批次目录放在 Mac 仓库外，例如 `~/code/_qbank-work/`。

### 4. 复核（Claude，每批必做）
```bash
python3 -I scripts/review_batch.py <批次目录> <批次名>
```
- **机检硬错误**：改了题干/选项/答案、分类不在树上、结论字母≠答案、与原解析 8 字连续重合 >35%、出现机构名或「真题」、缺题。
- 读 `.review.md` 逐题判断：解析推理对不对、讲没讲清、考点归得准不准。清单收录了全部计算题（数量/资料）、带图题、被标记的题，其余随机抽 30%。
- 计算题要亲自验算，必要时用 Python 算。
- 写 `.verdict.json`：小问题直接在 `fixed` 里改（解析措辞、考点）；推理错或空洞的放进 `rejected`，下批让 Codex 重做。
- **答案存疑**（Codex flags 或你验算不符）：不要改答案，把题列进 problems 汇报给 owner，暂不合入。
- 一批里 rejected 超过 20%：说明提示词或分类有系统问题，先改提示词再继续，不要硬推。

### 5. 问题题（problems）
缺答案、答案不在选项里、选项缺失、题号缺失的卷（如航空工业 59/80）。用 `pymupdf` 把对应页渲染成图看原卷，手工补到 paper.json 后再分批；修不了的列清单给 owner。

### 6. 合入与发布
```bash
python3 -I scripts/merge_batch.py references/papers.json <转换根> <批次目录> <批次名> <resource 仓根>
python3 -I scripts/stats.py <resource 仓根> soe
```
- 一张卷的全部批次复核完再开 PR（分支 → PR → 合 master），PR 里附上该卷的批次数、打回数和考点分布。
- 遵守 resource 仓「一次只合一个 PR，等同步完再合下一个」。

## 分类树
见 `scripts/taxonomy.py` 的 `TREE`，共 8 个模块：言语理解、判断推理、数量关系、资料分析、常识判断、英语、专业知识、企业文化。
- `classify()` 只做关键词粗分，作为给 Codex 的 hint，**最终分类以 Codex 输出 + Claude 复核为准**。
- 新增考点时：先改 TREE，再在 `stats.py` 的结果里确认旧数据没有因此出现孤儿考点。

## 交互与对外文案
前端实现和验收对照 [references/interaction.md](references/interaction.md)，包括资料题双栏、配图放大、每日 10 题免费、考点树入口、错题本和埋点口径。
