---
name: curate-interview-posts
description: Turn raw collected interview experiences (牛客/nowcoder 面经) from the repository `_inbox/` into a polished interview post under `interview/` and extract reusable knowledge points into `knowledge/`, updating the `_tree.json` manifests. Use when Codex/Claude is asked to 整理面经, 面经入库, 处理面经收件箱, drain the interview inbox, 把牛客面经整理成面经贴, or 从面经提炼知识点 in AmbitionC/front-end-journey-resource. Pairs with the采集器 data-collector, which drops raw entries into `_inbox/nowcoder/`.
---

# Curate Interview Posts

把 `_inbox/` 里采集器投递的原始面经，整理成网站可发布的规范**面经贴**，并从中提炼可复用的**知识点**。本 skill 是「采集 → 加工发布」两层流水线的加工层；采集由 [data-collector](https://github.com/AmbitionC/data-collector) 负责。

**项目模式**：以 `AmbitionC/front-end-journey-resource` 为内容唯一真相源。动手前先看仓库当前状态，不要依赖记忆里的路径/schema。整理发布只改本仓库，**不要**为发布去改 `fe-journey-faas` / `front-end-journey` / `front-end-journey-manager`。详见 [references/fe-journey-integration.md](references/fe-journey-integration.md)。


## 既有面经的逐篇审查

先比真实来源、原题序、原短答和实际阅读器，判断 KEEP / MINIMAL_FIX / RESTRUCTURE；完整准确且自然的旧文保留原SHA。事实/语义绑定错误局部修；原题真实缺失或多问误合组才按原序恢复。拆题保留原有专业术语、机制、工程指标、反例、成立边界、代码复杂度及准确链接，不能把专业问答降成泛泛建议。原文已合格，不新计热度、不改源/权益/更新时间、不进修改PR；原样通过独立登记，候选不算上线。自然采集质量/源绑定/审核发布不变。


## 输入

`_inbox/<source>/<日期-ID-标题>/`（当前 `<source>` 主要是 `nowcoder`），每条含：

- `original.md`：frontmatter（title/author/source/source_url/collected_at/kind）+ 原始面经正文。
- `meta.json`：`url/author/publishTime/suggestedTags/summary/images` 等。
- `assets/`：随文图片。

用户可指定处理范围（某条、某公司、全部）；未指定则处理 `_inbox/` 下全部条目。若调用方提供 Data Collector `batchId`，范围必须严格取自 `curate-fe-journey-inbox/scripts/inspect-batch.mjs`，不得混入其他批次。

## 每条的处理流程

1. **读原文**：读 `original.md` + `meta.json`，理解这是哪家公司、什么岗位/轮次、考了哪些题。
2. **原文去重**：先按 [references/dedup-and-heat.md](references/dedup-and-heat.md) §一 判断这条是否已入库，并先查仓库外的私有来源历史（读取真实正文，以 NFKC 去空白的完整 SHA-256 聚合；同 URL 幂等，跨 URL 同正文复用已有 key，不信任可编辑的 `clusterId` / `contentHash`）。既有已提交历史仅用于迁移核对，不把新原帖 URL、内容指纹或评级提交到公开仓库。已存在则并入来源、不重复建贴，也不重复增加知识热度。
3. **脱敏（强制）**：面经属于公开发布内容，务必去除个人隐私 —— 真实姓名、手机号/微信/邮箱、身份证、具体薪资数字、可定位到个人的细节。保留公司、岗位、轮次、题目与答题思路。
4. **写面经贴** → `interview/<目录>/<key>.md`：
   - **判断归属**：
     - **公司面经**（能对应到某公司某岗某轮）：归到已有公司分组（见 `interview/_tree.json`，如 腾讯/`Tencent`、阿里/`alibaba`、字节/`bytedance`、美团/`meituan` …）；查不到合适公司分组时新建一个顶层公司节点。
     - **专题/题集面经**（无具体公司，如「AI 面试题合集」「手写题合集」这类按主题聚合、常带 `#…题解#` 标签的帖子）：归到一个「综合/专题」顶层分组（如 `common`，label「综合面经」），按主题建子分组；这类帖子往往更适合把重点放在**知识点提炼**（第 5 步），面经贴本身作为题目索引。
   - **问题为主、短答概括思路**：每道题用真实 HTML `details` 的首个 `summary` 显示完整问题（`（1）…？`），保留原题条件和有证据的追问；紧接 `details` 的独立 `<p>` 先写一段能直接说出口的回答，通常两到四句，说明切入点、关键步骤和必要边界。原帖只有问题时，可以补编辑整理的思路，但须与当事人的现场回答区分。题目缺条件或关键词时明确待补，不猜题。
   - 短答之后可以按需展开追问要点、例子、小表格或简短代码（2026-11-24 owner 决定），但不得与关联知识点矛盾；完整推导、长代码、长篇分点详解与图解仍放在关联知识点中，由 `data-knowledge-key` 连接。沿用 `short-qa-v2` 及 [公开结构契约](references/release-review.md)，不把答案塞进 `summary`，不通过样式改变问题可见性。示例：

     ```html
     <details data-knowledge-key="rag-pipeline"><summary>（1）怎样介绍 RAG 的检索与回答链路？</summary></details>
     <p>先沿数据处理、索引、查询召回和证据装配说明链路，再用评测解释每一步的效果。回答时保留权限与出处，区分检索失败和生成失败，最后说明证据不足时的处理方式。</p>
     ```
   - 保留公司、岗位、轮次、面试月份等必要背景，以及面经贴与知识点之间的导航链接；公开正文不得出现 `## 来源` 模块，也不得包含 `nowcoder.com` 原始链接。
   - 在 `interview/_tree.json` 对应分组下 upsert 叶子 `{ label, key, isLeaf: true, filePath, tags }`（`filePath` 为目录，`key` 为文件名去掉 `.md`，全库唯一；`tags` 用考点如 `JavaScript`/`React`/`手写题`/`系统设计`/`Agent`；`updatedAt` 设为当天日期，驱动站点「NEW」标记）。
5. **提炼知识点（去重 + 热度加权）** → `knowledge/<子路径>/<key>.md`：**严格按 [references/dedup-and-heat.md](references/dedup-and-heat.md) 执行**，核心是「同一考点只留一条、越高频越靠前」：
   - 加工开始时实际加载并执行 [`generate-knowledge-docs`](../generate-knowledge-docs/SKILL.md)，覆盖复用审查、实质更新与新建；按 [加工证据契约](references/interview-knowledge-processing.md) 的批次顺序共享唯一主题的真实研究，逐题保留关联、执行绑定和独审。先完成正文/图解/目录及 `--prepare` 草稿热度，再绑定最终回执并冻结独审；使用仓外准备包与简短路径/SHA 交接，保留用户推理档位。采集阶段不执行本步骤；缺技能执行或质量证据不发布。
   - 对每个知识点候选，先用站内检索 / embedding + 读 `knowledge/_tree.json` 找**语义相近**的既有知识点（不只看标题）。
   - **命中近似**（表述不同但内容相近）→ **绝不新建**：把该面经登记进既有知识点的「## 出现于（热度来源）」（按真实证据 cluster/规范 URL/完整原文指纹去重），`heat = interviewBaseHeat + interviewCount`，据分档表重算 `currRank`；有新角度就补进正文（内容加权）。
   - **全新** → 按实际执行的 [`generate-knowledge-docs`](../generate-knowledge-docs/SKILL.md) 生成，显式 `interviewBaseHeat: 0`，首次去重来源同步后 `interviewCount: 1`、`heat: 1`。
   - 每次改动后把受影响父节点下 `knowledge/_tree.json` 兄弟叶子**按 `heat` 降序稳定重排**，使目录树热点→冷门（网站索引默认已按热度排序、无需改前端）。
   - 面经贴↔知识点互链。
6. **记录与出队**：来源、原文和逐题映射只保存在仓库外的私有历史与审核证据中；规范 URL、A/B 证据、实际正文 `normalizedBodySha256`、独立过程 `processUnitId`、公开 key 和知识 key 均需与冻结原文对应。所有草稿变更完成后，独立审核冻结全部公开正文、目录、速读、图片及图片补同步清单，审核回执的 SHA-256 由审核方在私账外交付。执行 `npm run validate:release -- /absolute/private/history.json /absolute/private/review.json <review-sha256>`，不得从账本中的 approved 字段推断通过。详情见 [最终版本发布审核](references/release-review.md)。变更任何冻结输入都须重新审核；正式热度同步须零差异，否则重新冻结独审。未证实关键词的原题组保持明确待补，不猜题、不计热度。同过程不同轮次的独立页面例外须有已审证据；补充既有流程优先复用稳定 key。只有 PR 合并、该最终 SHA 同步与发布端核验成功后才把私有状态记为 `published` 并清理本批成功消费的本地候选，失败与待补项保留。
7. **图片与格式复核**：逐题确认问题突出、下方仅一段回答思路，详细教材留在关联知识点。知识点新图一律用 aj-diagrams（`.claude/skills/aj-diagrams/SKILL.md`），不再出 Archify / Excalidraw 静态图；若知识点确需使用采集到的图，按 [references/fe-journey-integration.md](references/fe-journey-integration.md) 放到 `images/` 由同步流程发布，不外链 `_inbox/assets`。本格式适用于新加工面经，不因 Skill 更新批量改写历史面经。

## 发布

按用户授权的 PR 流程提交公开内容，复核隐私和 diff，运行 `npm run validate:tree` 与上述冻结私有审核。正式同步和直接 PDF 入口都要求 GitHub 真实审查绑定已审 PR head 与公开资源快照，并核对合并 SHA；具体信任边界及操作见 [最终版本发布审核](references/release-review.md)。公开目录检查、本地冻结绑定、可信发布审查、同步结果和网站可见行为各自记录，前一项通过不代表后一项完成。

原先自动 publish 直接推送 master 的方式不能满足新审查门槛；仅推送后校验也不能补上缺失的 PR 回执。未知来源、八篇既有流程补充的最新线上 key 未核对、FaaS 未按 afterSha 固定读取，或生产阅读端未证实消费知识关联时应报告阻断，不记上线成功。无需改权限、增加凭据或外部服务。

旧公开来源账本移到仓外后，从当前公开树删除；这不擦除过去 Git 提交，不得声称历史原帖链接已全部撤回。
