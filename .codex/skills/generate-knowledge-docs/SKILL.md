---
name: generate-knowledge-docs
description: Research knowledge topics from supplied titles and create, audit, or batch-update progressively structured Markdown learning documents with sourced explanations and editable technical diagrams. Use when Codex is asked to write,整理,讲解,调研,批量生成,补齐,更新, or治理 knowledge-point articles, tutorials, technical concept documents, learning notes, or course chapters, especially the knowledge module in AmbitionC/front-end-journey-resource.
---

# Generate Knowledge Documents

Turn one or many titles into accurate, teachable Markdown documents. Research before drafting, build concepts in dependency order, and use editable diagrams only where a visual materially improves understanding. For Agent Journey, every new or redrawn diagram uses the `aj-diagrams` kit (`.claude/skills/aj-diagrams/SKILL.md`): one `.aj.mjs` source, dark + light PNG matching the site theme. Do not produce new Archify or Excalidraw static images (owner decision 2026-11-19, reaffirmed 2026-12-01 after new articles kept shipping old-style images).


## 历史文章审查优先

先逐篇判 KEEP / MINIMAL_FIX / RESTRUCTURE；原文准确可理解即原SHA通过，不因治理改字节、旧正确图、热度或 updatedAt。只有有证据的事实、推导、限制、教学及交互缺口才最小修；局部不足再重构。保留术语、机制、公式、复杂度、反例、可运行代码与原始来源，例子帮助理解但不替代原理。逐段比对原稿及保留专业信息；原样通过与修订候选/真实上线分别登记，KEEP 不进入内容PR，不改变自然采集/原热度流程。


历史审查时，KEEP 只进入独立逐篇审证清单，不进入下文的 create/update 写稿 manifest、知识更新历史或发布后海报流程；表述、计数和文件保持不变，先前已上线的修订也必须回对历史原稿重新审查。

**站内面经数以目录为准。** 正文、速读和关联短答不写随采集变化的累计场次、热度或排名。核查时按同一版本的 `interviewCount` 和 `interviewCountBasis` 解释来源篇数，缺值记未知，不能用热度或反链条数推算。明确时间范围和出处的历史统计可保留。遇到过期数字，只改受影响的句子，保留原题与技术内容。

## Inputs

Accept one title, a list of titles or keys, a subtree, or an update criterion as input. Use any audience, depth, length, language, source, or style constraints the user supplies.

When constraints are absent:

- Write in the user's language.
- Target an interested beginner progressing toward practical competence.
- Explain prerequisites briefly instead of assuming them.
- Prefer enough depth to make the topic usable; do not pad to a fixed length.
- Use current authoritative sources when the subject may have changed.

Ask a question only when different interpretations of the title would produce materially different documents. Otherwise state a narrow interpretation and proceed.

## FrontEnd Journey project mode

When the request concerns FrontEnd Journey knowledge content, read and follow [references/fe-journey-integration.md](references/fe-journey-integration.md). Treat `AmbitionC/front-end-journey-resource` as the content source of truth. Inspect the repository's current default branch before changing anything; do not rely on remembered paths or schemas when the repository differs.

**去重与热度**：创建或更新知识点前，先做语义去重（同一考点只留一条，哪怕表述不同），并维护叶子的 `heat`/`currRank`（复现越多越靠前）与 `updatedAt`（新增/实质更新设为当天，驱动站点「NEW」标记）——规则见 [`../curate-interview-posts/references/dedup-and-heat.md`](../curate-interview-posts/references/dedup-and-heat.md)。宁可给既有知识点加权 / 补内容，也不要造语义重复的新条目。

**面经加工集成**：在原文采集完成后的加工阶段实际执行本 skill，复用既有知识也需完成语义检索与教学质量审查。按 [知识加工证据契约](../curate-interview-posts/references/interview-knowledge-processing.md) 的批次顺序，共享唯一主题的真实研究与转录，逐题保留关联、执行绑定和独立质量结论。先完成正文/图解/目录/草稿热度，再核验最终输出、绑定真实回执并冻结独审；仓外 `--out` 准备包仅返回 `needs_execution`，不能替代技能执行。新面经知识显式 `interviewBaseHeat: 0`；计数按去重证据 cluster，规范 URL/完整正文别名只算一次，保存存量基线并按 heat 稳定重排受影响分类。不在浏览器采集阶段自动生成，也不因缺审查而发布。

Prefer a local checkout when creating or modifying batches. A writable GitHub integration is also acceptable when it can create a branch and apply the complete article/image change atomically. Do not publish unless the user asks. In this project, “发布” means branch → pull request → merge into `master`; the configured resource-repository Action performs the actual synchronization.

For an explicitly authorized Data Collector end-to-end `publish` batch, follow the current Data Collector and resource release-review contracts, retaining the exact `batchId` and PR/merge scope. Do not bypass the review flow, mark history `published`, report online completion, or remove its local inbox evidence until the required synchronization succeeds.

Routine knowledge publication must change only `AmbitionC/front-end-journey-resource`. Do not edit or redeploy `fe-journey-faas`, `front-end-journey`, `front-end-journey-manager`, or investment services merely to publish an article. Escalate into infrastructure only when the resource Action fails with evidence and the user authorizes that separate fix.

For project batches:

1. Resolve this skill's directory and run its bundled `scripts/knowledge-inventory.mjs <resource-repo>` to flatten `knowledge/_tree.json` and identify missing, existing, and orphaned articles.
2. Read `.codex/knowledge-update-history.json` when it exists. Exclude records with `status: "published"` or `status: "pending"` from directory-order or missing-work selection unless the user explicitly requests an audit, refresh, or exact key/title. Pending means selected/in flight, not published; resume its existing batch instead of creating a duplicate article.
3. Resolve scope by explicit keys, exact titles, a subtree key, missing files, or an update audit. Never interpret "batch" as permission to rewrite the entire knowledge base without a bounded scope.
4. Create a manifest of intended actions with `key`, `label`, `filePath`, output path, action (`create` or `update`), and reason.
5. Process in reviewable batches of 5–10 articles unless the user specifies a different size.
6. Validate every batch before starting the next one. Stop if systemic errors appear.

When the user asks to publish a completed batch:

1. Put the Markdown, any `_tree.json` change, every referenced image/source, and the applicable history ledger in one resource-repository branch. Image-only migration updates `.codex/diagram-migration-history.json` while preserving article-processing history; creation or substantive prose updates also update `.codex/knowledge-update-history.json`.
2. Run the repository validation and review the scoped diff.
3. Open a pull request and merge it into `master` after checks pass.
4. Treat the configured resource Action as the publication authority. Wait for its result and report it.
5. After a successful Action, do not open the production site or perform an additional browser smoke test unless the user explicitly requests it. This does not waive content, image-semantic, manifest, or diff validation before merge.

For article creation or substantive prose processing, record each completed article by stable `key` with `label`, `filePath`, `action`, batch/date, and `status` in `.codex/knowledge-update-history.json`. During publication, write those intended records with `status: "pending"`; after the resource Action succeeds, update them to `status: "published"` in the next content batch or a dedicated record-only change. An image-only replacement updates `.codex/diagram-migration-history.json` instead and preserves the existing article-processing record. Never treat either history as proof that an article exists: cross-check the tree and expected Markdown path.

### Overall progress reporting

After every FrontEnd Journey batch, report the overall knowledge-update progress, even when the user does not ask again:

1. Read the current `master` versions of `knowledge/_tree.json` and `.codex/knowledge-update-history.json` after the batch merge.
2. Count total knowledge points as unique tree nodes with `isLeaf: true`. Do not count category nodes, and do not include a separate interview tree unless the user explicitly expands the scope.
3. Count updated knowledge points as unique history keys present in that tree whose status is `published`, plus `pending` records whose complete article/image batch is already merged into `master`. Exclude merely selected or failed work that is not merged.
4. Calculate `percentage = updated / total * 100`, normally rounded to two decimal places.
5. End the batch report with the fixed form `整体进度：x/xx（yy.yy%）` and optionally include the remaining count. If the tree changes, always recompute the denominator rather than reusing an earlier total.

For a status-only request, also report the `published` and merged-`pending` breakdown so the counting basis is explicit.

When updating an existing article, preserve correct and useful explanations. Rewrite only what improves accuracy, pedagogy, currency, structure, citations, or illustration quality. Never replace a strong article merely to make its wording uniform.

## Workflow

### 1. Define the learning target

Parse the title into:

- the central question the document must answer;
- prerequisite concepts;
- the mechanism or mental model;
- practical application;
- common confusions, limitations, and tradeoffs.

Form a one-sentence learning outcome. Use it to exclude interesting but irrelevant material.

For a batch, do this once for the shared subject area and once per title for topic-specific boundaries. Detect overlap between neighboring titles so the articles reference prerequisites instead of duplicating large sections.

### 2. Research before outlining

Search broadly enough to discover the topic, then verify important claims with authoritative sources.

Prefer sources in this order:

1. specifications, standards, official documentation, and original research;
2. maintainers' documentation and reputable institutional material;
3. high-quality secondary explanations for pedagogy and contrasting interpretations.

For technical questions, rely on primary sources for factual claims. Check version numbers, dates, terminology, defaults, and deprecations. Cross-check consequential or disputed claims. Distinguish sourced facts from inference. Never fabricate citations, URLs, benchmarks, or quotations.

Keep a compact evidence map while researching: claim, supporting source, confidence, and whether it is time-sensitive. If authoritative sources disagree, explain the disagreement instead of silently choosing one.

Reuse a source only when it directly supports the current article. Do not copy a generic reference list across a batch.

### 3. Build a dependency-first outline

Arrange sections so each concept uses only ideas already introduced. Prefer this progression:

1. what it is and what problem it solves;
2. prerequisites and vocabulary;
3. core mental model;
4. step-by-step operating principle;
5. concrete example or walkthrough;
6. architecture, interactions, or implementation details;
7. tradeoffs, failure modes, and common misconceptions;
8. practical checklist or next steps;
9. concise recap.

Adapt the structure to the subject. Do not force empty sections.

### 4. Plan illustrations

Identify concepts where prose alone imposes high cognitive load. Create an illustration when at least one applies:

- three or more components interact;
- order, causality, state change, or data flow matters;
- the topic has layers, boundaries, ownership, or hierarchy;
- an invisible runtime mechanism needs a spatial mental model;
- readers must compare paths, states, or architectures.

Do not add decorative images, generic hero art, screenshots that add no teaching value, or a picture for every section. Usually use one to three high-value illustrations per document.

For each illustration, write a specification containing:

- teaching purpose;
- elements and relationships that must be visible;
- reading direction and layout;
- exact labels, limited to essential terms;
- diagram type and chosen renderer, editable source filename, visual style, aspect ratio, and accessibility alt text;
- factual constraints the image must not violate.

Follow [references/diagram-integration.md](references/diagram-integration.md) for tool selection, editable source, rendering, and publication. For Agent Journey, **all** diagrams (process, sequence, state, data flow, architecture, boundaries, data structures, charts) use **aj-diagrams**: write `images/diagram-sources/<key>-<concept>-v<N>.aj.mjs`, run `npm run diagram -- <source> --preview <png>`, look at the preview, and reference `<name>.dark.png` in the article. Archify/Excalidraw are only for maintaining existing interactive embeds. Split a mixed view when one diagram would obscure either meaning. Do not use image2, image2.5, or another raster image model as a diagram fallback. If the selected renderer is unavailable, keep a clearly marked `DIAGRAM_PENDING` draft and report the exact missing capability.

### 5. Draft progressively

Define the reader question each major section answers; the visible section title defaults to a concise, descriptive statement, not a templated question. Natural questions belong in explanatory prose and genuine exercises. Introduce one conceptual jump at a time:

- define a term before using it;
- explain why before how when motivation is not obvious;
- move from a small concrete example to the general rule;
- connect each new idea to the previous one;
- make assumptions and boundaries explicit;
- use code, equations, tables, or analogies only when they improve understanding.

Use lists for genuine sequences or parallel points, not as a substitute for explanation. After an important list, explain how the items work together.

Place each image immediately after the paragraph that creates the need for it. Introduce what the reader should notice, then add the image with meaningful alt text and, when useful, a short caption.

### 读者能不能学会：最终验收（知识正文）

Agent Journey 的知识文章是给求职者看的教材，首先是把事讲清楚，而不是展示作者懂了多少。标题、正文、图、速读和练习服务不同阅读时刻；不能把技术答案拼成一篇“完整综述”，也不能以几道题或测试通过代替读者理解。

**从读者此刻的问题开始。** 起笔优先交代一个具体问题、一个反直觉结果或一个读者实际见到的现象，让人知道继续读能解决什么。紧接着给必要定义；复杂主题不要一开始列满术语、指标或框架。用一个足够小的例子追下来：输入/已有状态 → 哪个动作发生 → 状态为何改变 → 能看到什么结果 → 只改一个条件结果如何变化。先写读者能看见的事实，再解释背后的机制。例子是教学设定、真实案例、测量数据或伪代码，应明确各自身份。不要虚构业务事故、收益、个人经历，不把演示说成生产效果。

**按认知障碍选择写法，不按固定目录填空。**

- 简单定义/参考查阅：直接解释是什么、常见混淆和适用范围；一行反例足够时收住。读者若只想查某个字段或含义，不强塞故事、代码、图或一整套练习。
- 顺序、状态或并发机制：让读者先预测一个可见结果，再用同一组队列、变量、版本或时刻逐步说明。术语第一次使用时用一句话解释。必要时用图或表追状态，每个箭头应有读法、每个状态有含义。条件改了以后算一次，不能背原答案。
- 抽象原理、算法或评估：先选最少数据，使差别肉眼可见。展示一轮计算、分子分母和单位，再引入公式及一般规则；若缺少必要数据，先说明为何不能算。复杂概念可以分小节逐步加条件，解释不能压扁成一个类比。
- 架构、技术选择、失败排查与工程边界：把操作或请求一路带到结果，比较明确的替代路径；先定位哪一步失败，指出哪些证据能证实/推翻推断；成本、权限、版本、失败恢复及权衡在确实影响决策时讲清。技术深度来自因果链和可验证的取舍，不来自堆名词。

小节标题默认用自然、准确的陈述式短语说清楚内容，如“迟到摘要覆盖新决定的原因”“检索结果的相关性计分示例”。正文可自然提问推进推演，原本就是读者要回答的练习题或真实面试题保留问句；不机械转换原有标题与锚点。一个新名词引入下一节时用过渡句说明关系；已有扎实定义、正确例子及图解照样保留。比喻必须能对应实际机制，不可替代机制；无关故事和装饰性图不加。

**图和代码只解决阅读困难。** 图放在读者已经知道对象、需要看关系的地方；讲清要看哪一条线、哪一处状态变化。按当前正式项目的图形契约选择渲染器，维持原图、两端产物和锚点；本写作规范不修改图形工具策略。代码示例先给目标、环境/前提、输入与可观察输出，再解释一两处决定性操作。最小不等于退化：例子的关键量要能区分两种机制或解释（如不同分母或一个竞争任务）；需要比较因果时固定其他条件，避免同时改变 K、排序和命中集却宣称单因素结论。实际运行最小正例及一个失败/变式；伪代码、抽象模型、无法运行的外部依赖明确标注，不声称验证完整生产系统。复杂机制在开头先用可读小例子抓住，之后再给完整实现；完整实现有实际教学作用才保留，不为篇幅而简化技术事实。

**检查读者是否真懂。** 对有机制、计算或应用难点的内容，以原文之外的一道变式让首次读者预测输出、解释原因并指出边界。可改变时间、权限、分母、事件入队次序、版本或失败条件，一次通常只动一个变量；答案给出理由，不只是结果。先检查变式能否真的排除错误理解；两个不同机制若得到相同输出，追加一个必要的可辨别量。协议的编码、压缩、分帧与权限、状态的适用范围分别交代，短答案同样保留决定性例外，不能用更短的词掩盖条件。读者只认得定义、照抄术语、不能解释为什么原例成立或新例失效，就退回修改导致断点的段落。纯查阅内容只需确认读者能正确识别含义、知道何时不能套用；无需为每篇新增独立练习。原有练习、题签、锚点及答案不为新形式随便替换。

**修旧稿先找读者第一次需要猜的地方。** 选一句旧结论，遮住解释，从它前面的例子重算。缺了哪条事实就补在哪一步，保留原来能用的图、题和锚点。查阅条目无推理缺口时跳过。

- **Bad**　第二页又出现了 7，说明分页参数错了。
- **Good**　按唯一编号降序，每页两条。初始列表为 9、7、5、3，第一页读到 9、7。此时插入 10，第二次查询看到新列表，跳过前两条得到 7、5。偏移量按 0、2 正常递增，7 仍会重复。要定位这次重复，还要核对实际偏移量和两次查询之间的写入。
- **门禁**　换一组输入，请独立读者指出哪一步使旧判断失效、仍缺哪条证据。若只能复述结论，回改那一步，再核对速读和原题入口有无漏掉同一条件。站点交付见[集成参考](references/fe-journey-integration.md)。

**不同入口独立可读。** 正文详讲，站内速读按现有字段与版式独立呈现，不能塞满同义段落。面试关联短答保留逐题的真实绑定，一段自然、可说出口的话（通常两至四句），直接回答问的是什么、关键依据和必要边界；遇到技术细节把推导、图、代码和追问留在正文/原有入口，不把全文压缩成名词串，不强制无面试目的的纯查阅页新增面试话术。不得将教学推断写成原始面试回答。

作者独立速读使用首个二级标题前的 `> **30 秒答法**：...` 规范引用段；实际验收知识主阅读（PC/手机）与关联知识弹框均只显示一次作者答法（目录速读仅作缺失或失败回退），保留兼容历史格式的正确原文、正文与练习。

**完成前记录四项证据。** ①读者读前要解决的问题，首段实际是否回答；②从一个例子能否沿正文还原至少一个结果及原因（简单查阅记录准确识别与边界）；③独立读者/模型用原文未出现的变式答题，列其原答和证据所在段落，不在题目泄露答案；④对应代码/计算/资料与图文一致性证据。独审若未实际读取成品、未通过或未真实运行，写清状态，不得记通过。对于适用站点，核验从目录/速读/面经入口阅读时不会丢失原题或定位；校验正式发布契约意义上的完成，否则只算离线候选。真实人工反馈仍优先于代理读者结果，禁止把模型答对说成学生转化提升。文章不因结构完整即可通过，读得明白、能自己推演才是最终内容验收。

### 6. Cite and verify

Place source links near the claims they support. Add a final `## 参考资料` section containing only sources actually used. Prefer descriptive Markdown links over bare URLs.

Before delivery, verify:

- the title, learning outcome, outline, and conclusion agree;
- terminology is consistent and version-sensitive claims are current;
- every important factual claim is supported;
- examples actually demonstrate the stated rule;
- images match the surrounding explanation and contain no invented relationships;
- every image URL exists and every image has useful alt text;
- the document is valid, self-contained Markdown with no process notes.

For a batch, also verify:

- every selected manifest leaf has exactly one expected Markdown file;
- no unrelated article or `_tree.json` node changed;
- article keys and `filePath` values are unchanged during updates;
- diagram source and exported image filenames are unique; every referenced image exists and matches its reviewed source;
- the repository's `npm run validate:tree` succeeds;
- a diff review shows no truncated articles, duplicated boilerplate, fake citations, or leaked credentials.

Produce a compact batch report with created, updated, skipped, failed, and pending-image counts. Keep failure reasons per key so a later run can resume safely. For FrontEnd Journey batches, always include the overall `x/xx（percentage）` progress line defined above.

## Output contract

Return one Markdown document using this baseline shape when appropriate:

```markdown
# 标题

> 用一两句话说明学习目标和适合读者。

## 为什么需要它

## 前置知识

## 核心概念

## 运行原理

![准确描述图片教学内容的替代文本](uploaded-image-url)
*图：读图重点。*

## 示例与实践

## 常见误区与边界

## 小结

## 参考资料

- [来源名称](https://example.com)
```

When the selected diagram renderer or publication path is unavailable, keep this temporary form in a private draft:

```markdown
<!-- DIAGRAM_PENDING
purpose: 这张图要帮助读者理解什么
diagram_type: workflow | sequence | architecture
renderer: aj-diagrams
source_path: 已保存或计划保存的可编辑源文件
alt: 无障碍替代文本
blocked_on: 缺失的渲染能力或发布配置
-->
```

Remove all `DIAGRAM_PENDING` and legacy `IMAGE2_PENDING` blocks before publication. A planned or locally rendered diagram does not count as an online replacement. Track image migration separately from the existing article-update history; a historically updated article may still contain a legacy generated image.

In FrontEnd Journey project mode, follow the repository's body-only convention: the article title comes from `_tree.json`, so normally start the Markdown file with a concise introduction followed by `##` sections rather than duplicating the title as `#`. Use GitHub-flavored Markdown, fenced code, KaTeX-compatible math, and ordinary image syntax supported by the site renderer.
