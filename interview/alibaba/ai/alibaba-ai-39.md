阿里 AI 开发一面，作者自述约一小时，主要讨论项目细节、长期记忆与评测，并有一次 AI Coding 任务。未披露具体部门及明确面试年份。下文保留原帖文件名和含糊用词，短答是编辑整理的备考思路；个人工具使用比例与编程任务条件没有记录，明确待补。

<details data-binding-status="pending_semantic_verification"><summary>（1）“下文结构”是怎么组织的，有没有进行长度约束？</summary><p>关联知识点待核实。</p></details>
<p>原帖使用“下文结构”，没有交代所指对象。保留原词和长度约束追问，待补具体语义后再关联知识，不擅自改成某一种上下文工程问题。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（2）Agent.md 和 memory.md 的职责如何区分？</summary></details>
<p>先依据该项目的读取逻辑、写入权限和生命周期解释职责，文件名本身不构成统一协议。通用设计可把持久指令与可检索的历史事实分开，并说明何时加载、何时更新和如何处理冲突；原帖没有提供这两个文件的具体实现。</p>

<details data-knowledge-key="agent-skill-design"><summary>（3）skills.md 的结构和内容有什么？</summary></details>
<p>原帖未给出 skills.md 的实际格式，不能据文件名断言它遵循某个标准。讨论项目内能力说明时，可沿用途与触发条件、输入输出、执行步骤、所需资源和权限边界组织内容，具体字段仍以项目契约和加载器为准。</p>

<details data-knowledge-key="agent-memory-summarization"><summary>（4）生成长期记忆时，Prompt 怎么组织？</summary></details>
<p>明确要提取的事实、偏好或可复用经验，给出来源、时间和主体，并要求区分已确认信息与推断，避免把临时指令或未经核实的内容永久保存。输出采用可校验结构，先验证提炼质量再决定写入与更新；这只是编辑整理的设计思路，不是作者实际使用的 Prompt。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（5）如何衡量效果并设计评测？</summary></details>
<p>先写清任务目标、基线和失败口径，用代表性样本评价结果质量、关键链路行为及成本延迟，再把离线回归与线上反馈连起来。原帖未说明具体指标、评测集或实验结果，不能替作者补出收益数字。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）如何评价和排序 AI 工具，日常用哪些，项目使用比例是多少？</summary><p>关联知识点待核实。</p></details>
<p>这是作者个人的工具使用情况。原帖没有列出排名、工具清单或使用比例，保留问题待补，不替作者编造经验或给出无依据的数字。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）AI Coding：实现一个“提取目标人群的引擎”（任务条件待补）。</summary><p>关联知识点待核实。</p></details>
<p>原帖只记录任务名和完成感受，缺少输入输出、人群定义、筛选规则、数据权限与验收条件。无法据此还原一道确定的编程题，暂不补代码或关联算法热度。</p>
