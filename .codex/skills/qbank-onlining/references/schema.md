# 数据格式

## 1. 转换结果（不进仓库，含原解析）
`<转换根>/<company>/paper.json`（pdf2bank.py 输出）
```
{source, materials:[{from,to,text,figs:[png]}],
 questions:[{no, section, stem, options:{A..}, answer, source_analysis, figs:[png], material:<materials 下标>|null, source:{paper,no}}],
 problems:[[no, 原因]]}
```
`<转换根>/<company>/img/<md5前12位>.png`：已去水印的配图 / 图表（160 dpi）。

## 2. 批次（不进仓库）
- `<名>.in.json`：make_batches.py 生成，名字 `<slug>-NN`，约 50 题，一组资料不拆开。
- `<名>.out.json`：Codex 写，格式见 codex-rewrite-prompt.md。
- `<名>.check.json` / `<名>.review.md`：review_batch.py 写。
- `<名>.verdict.json`：Claude 复核后写，`{"reviewer":"claude","rejected":{id:原因},"fixed":{id:{字段:新值}}}`。

## 3. 发布文件（进 resource 仓）
`qbank/<track>/<slug>.json`
```
{slug, track, company, short, title:"南方航空笔试题", sourceLabel:"来源：汇编卷", count, updatedAt,
 materials:{<slug>-m<k>: {text, figs:[images/qbank/<slug>/x.png]}},
 questions:[{id:"<slug>-<三位题号>", no, module, type, point, difficulty, stem, options, answer, analysis, figs:[...], material:<key>|null}]}
```
`qbank/<track>/_stats.json`：stats.py 生成的考点分布。
`qbank/<track>/_index.json`：stats.py 生成的卷子清单，**服务端（faas `/qbank/*`）只按它找卷子**，每次合入后都要重跑 stats.py。线上读 GitHub master，最多 15 分钟生效；急的话管理员调 `POST /qbank/admin/refresh`。
图片走既有 images/ 同步到 OSS；qbank/*.json 不进 OSS 同步，由 faas 直接从 GitHub 读并缓存（答案不公开可取）。
`references/papers.json`：卷子清单（company/short/slug/track/collection），新增卷子在这里登记 slug，slug 一经发布不再改（题目 id、做题记录都挂在上面）。

**永远不进仓库的**：source_analysis、学生版/答案版 PDF、批次文件。

## 4. 非单选题型（2026-12-09 owner 定）
- **判断题**（南方电网 Q71–80、国投 Q91–100 这类「（   ）」结尾、无选项、原解析以「T。/F。」开头或答案为 T/F 的）：
  按单选收，`options:{"A":"正确","B":"错误"}`，`answer` T→A、F→B，`type:"判断题"`。解析照常重写。
- **主观题**（申论、议论文、公文、英语写作、翻译）：owner 选「按通用评分标准打分」——DeepSeek 按该文体通用阅卷维度打分，
  **不写每题的 AI 参考答案**。收法：
  ```
  {id, no, kind:"open", module, type, point, difficulty, stem, options:{}, answer:"", analysis:"",
   genre:"申论"|"议论文"|"公文"|"英语写作"|"翻译", limit:<题干写的字数，没写为 null>, figs, material,
   reference:{text:<标准答案或范文原文>, source:<出处标题 + 链接>} | null}
  ```
  owner 12/09 补充：**优先找标准答案**（汇编卷答案版、机构解析、网上公开范文，都要能标出处），
  找到就填 `reference`；找不到填 null，由 faas 打分接口按通用维度打分并按需生成「AI 推荐答案」（缓存在后端，不写进这里）。
  不要在转换阶段自己写推荐答案。
  `analysis` 只在原卷有解析时按原解析重写，没有就留空，不编。给定资料挂 `material`（同一套资料的几段要合成一个 material，
  别像早期转换那样把资料段落切成几道「题」——中储粮、华能、国机、兵器集团、三峡的资料分析段都有这个问题）。
  不带 `kind` 的题一律当单选/多选处理（faas `validPaper` / `pick` 按 kind=open 放宽）。
- 选项是图片的图形推理 / 折纸题（工行、邮储、农行、建行、交行、华夏、人保、兵器集团约 22 道）仍是单选：
  整块选项图裁成一张挂在 `figs`，`options` 写 `{"A":"A","B":"B","C":"C","D":"D"}`。
