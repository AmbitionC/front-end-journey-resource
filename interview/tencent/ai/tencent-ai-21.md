公司：腾讯；来源标明营销方向、后端一面，未明确面试年份。本文按原编号记录25个问组与人工打码位置，个人信息不补写，末尾非面试内容不纳入。原记录没有给宿主实现、压缩指标或代码，以下答案、方案与算例均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实背景、项目责任和验证准备，原帖未披露现场答案。

<details data-binding-status="pending_semantic_verification">
<summary>（2）人工打码（原题未披露）。</summary>
<p>关联知识点待核实。</p>
</details>

原帖明确人工打码，无法核验题目与关键字，不恢复或绑定。

<details data-binding-status="pending_semantic_verification">
<summary>（3）你是哪里人？</summary>
<p>关联知识点待核实。</p>
</details>

个人事项不替原作者补充，回答以本人实际情况与隐私选择为准。

<details data-binding-status="pending_semantic_verification">
<summary>（4）毕业后打算读研还是直接就业？</summary>
<p>关联知识点待核实。</p>
</details>

按真实毕业计划和岗位时间安排回答，不替作者表态。

<details data-binding-status="pending_semantic_verification">
<summary>（5）选一段实习项目详细介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用真实需求、职责、技术难点与验证说明价值；原帖无具体介绍内容。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Agent 基础设施是广告团队做的吗，也面向其他业务方吗？</summary>
<p>关联知识点待核实。</p>
</details>

以实际组织、服务范围、权限和调用方证据为准，不能从问句推断覆盖范围。

<details data-knowledge-key="agent-skill-design">
<summary>（7）Skill 如何发现并按需加载？</summary>
</details>

先让 Agent 看到名称、用途和触发边界等少量元信息，选中后再读取对应版本的正文，引用的资料或脚本继续按需取用。发现、读取说明与执行脚本是不同动作；能够发现一个 Skill，不代表它已经执行，也不代表获得了额外工具权限。

[Agent Skills 规范](https://agentskills.io/specification)以 SKILL.md 的元信息、正文和可选资源组织能力；渐进式披露让正文不必全部常驻上下文。教学例子：一个“按仓库规范审查改动”的 Skill，描述说明适用任务；命中后读检查步骤，需要某种语言规则时再读对应参考文件，不在目录扫描时执行所有脚本。

工程实现还应记录选中的版本与内容指纹，区分“没检索到”“选错”“正文步骤没遵循”和“工具执行失败”。可以用适用任务与近似但不适用的反例分别检查触发和执行质量，不能只以 Skill 数量说明系统有效。

加载正文用哪种消息角色、后续请求是否继续携带、何时压缩，属于宿主和协议的实际设计。原帖没有披露这些实现；本题只讲可复用的发现与按需读取机制，不把某个产品的消息布局当统一标准。

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）加载的 Skill 正文放在模型上下文哪里？</summary>
<p>关联知识点待核实。</p>
</details>

由宿主实现决定，可以拼装为稳定规则后的任务上下文或工具返回等结构；需区分系统指令与不可信内容，原帖未提供实际位置，不能宣称所有宿主同样。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Skill 用完何时卸载，下一轮还带上吗？</summary>
<p>关联知识点待核实。</p>
</details>

按任务生命周期、相关性、权限和 token 预算决定，可能本轮结束后移除正文，仅保留必要状态/来源；下轮重新按需读取。原话未给宿主具体策略。

<details data-binding-status="pending_semantic_verification">
<summary>（10）下一轮不带 Skill 正文会影响 Prefix Cache 吗？</summary>
<p>关联知识点待核实。</p>
</details>

前缀缓存通常只复用完全匹配的 token 前缀。移除或改变位于前缀中间的正文会使其后不再匹配；若文本仅在已稳定前缀之后变化，已有前缀仍可命中。实际缓存规则依服务版本、布局与TTL。

<details data-knowledge-key="prompt-context-compression">
<summary>（11）上下文压缩机制怎么做？</summary>
</details>

完整原文保存在受访问控制的证据记录中，工作上下文只保留继续任务所需的精确字段、摘要和可定位引用。压缩前保护否定、金额单位、时间顺序、未完成动作与授权状态，压缩后逐项核验；需要原话或证据不够时按引用回读，不能靠摘要猜回丢失内容。

例如工具返回很多订单，只问其中某笔的退款状态：可在上下文保存订单 ID、状态、金额单位、来源版本和结果引用，其余记录按需查询。若只剩“订单处理成功”，就会把“查询成功”和“退款已完成”混为一谈；机器需要的状态和操作 ID 应独立保存，不能交给自由摘要改写。

[Anthropic 的上下文工程文章](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)讨论用轻量标识在运行时取回内容，也提醒过度压缩会丢失后来才显得重要的细节。这里的证据记录、版本和保真门是教学设计，不保证任一产品默认如此实现。

历史摘要应标明覆盖范围与来源，用户更正后的值要使旧值失效；后续消息仍保留在未压缩尾部。验证时比较压缩前后继续完成同一任务的事实、约束和引用，而不只计算短了多少。摘要生成与失败重试也消耗资源；没有真实用量和质量对比时，不给节省百分比。

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="prompt-context-compression">
<summary>（12）很长的 Tool Result 怎么压缩？</summary>
</details>

工具结果由外部存储保留原件，按任务选结构字段、摘要及限制；本轮输入保留源引用/版本、否定和错误，避免把不可信工具文本提升成指令。超过预算时先裁剪或分段查询，不假无损。

<details data-knowledge-key="prompt-context-compression">
<summary>（13）历史信息压缩后 Agent 怎样按需找回原始内容？</summary>
</details>

摘要带原事件ID、位置、版本及权限，检索索引返回候选后按需读取原件、验证来源和访问权；不要让摘要替代需逐字证实的原件。

<details data-binding-status="pending_semantic_verification">
<summary>（14）历史信息索引分几层、关系是什么？</summary>
<p>关联知识点待核实。</p>
</details>

可按任务/会话摘要、事件/片段索引和原文记录分层，索引用于路由与定位，原件保留权威证据；层数不是统一标准，原帖未披露实现。

<details data-binding-status="pending_semantic_verification">
<summary>（15）内部 SDK 与开源某框架是否同一东西？</summary>
<p>关联知识点待核实。</p>
</details>

按实际版本、接口和组件关系核对，原帖框架未公开，不替作者识别或披露内部实现。

<details data-binding-status="pending_semantic_verification">
<summary>（16）实习中自己完成哪些工作？</summary>
<p>关联知识点待核实。</p>
</details>

只列本人贡献、代码和真实验收，不把团队成果归给个人。

<details data-binding-status="pending_semantic_verification">
<summary>（17）从需求提出到上线，AI 怎样参与整个开发过程？</summary>
<p>关联知识点待核实。</p>
</details>

可辅助需求澄清、方案候选、代码和测试、差异审查及文档，但需求、权限、高风险发布与验收由人/受控系统明确检查，不只依模型声明。

<details data-binding-status="pending_semantic_verification">
<summary>（18）需求、设计、编码一轮对话完成，还是用 Skill、子 Agent？</summary>
<p>关联知识点待核实。</p>
</details>

按任务复杂度、依赖和上下文隔离选择；简单确定任务可一次流程，跨模块用计划、原子步骤、明确子任务输入输出与验收。Skill 提供可复用规则，不等于必须多 Agent。

<details data-binding-status="pending_semantic_verification">
<summary>（19）Agent 怎样理解本地项目之外、其他仓库代码？</summary>
<p>关联知识点待核实。</p>
</details>

先有明确授权和版本，按任务检索相关仓库源码、依赖与契约、构建测试；只读所需范围，不用未授权仓库或内部数据。

<details data-binding-status="pending_semantic_verification">
<summary>（20）业务知识库和可复用 SOP 如何沉淀供 Agent 使用？</summary>
<p>关联知识点待核实。</p>
</details>

明确知识来源、所有者、版本和权限。SOP写触发、输入、步骤、例外与实际验收，知识按需检索；维护变更、失效、反馈与回滚，不把历史错误固化为规则。

<details data-binding-status="pending_semantic_verification">
<summary>（21）测试、发布、验收哪些由 AI，哪些需人？</summary>
<p>关联知识点待核实。</p>
</details>

可让 AI 生成测试/运行合成回归和准备发布证据；真实业务验收、权限、敏感外部变更及不可逆动作按合同审批。CI 绿与真实用户成功要分别核验。

<details data-knowledge-key="algorithm-heap">
<summary>（22）N 个长度 M 的升序数组，怎样合并成升序数组？</summary>
</details>

用最小堆只保存每一路尚未输出的第一个元素及其路编号、位置。弹出最小头后，只补入同一路的下一项；所有路的后续值都不小于各自当前头，因此下一项必在这些头中。N≥2、M≥1 时通常为 O(NM log N) 时间、O(N) 辅助堆空间；完整输出另占 O(NM)。

若把 L=NM 个元素全放进堆再取出，要做 O(L log L) 的工作并保存 O(L) 个候选，没有利用每路有序。多路归并先收集非空路首项，再线性 heapify；之后堆大小至多为路数，每个元素只引起一次所属路的推进。

教学例子：输入 [1,4] 和 [1,3]，两个 1 都要输出；取出第一路的 1 后补 4，另一条 1 仍在堆里，结果为 [1,1,3,4]。堆条目应保存路与位置，不能只按值去重。[Python 3.13 的 heapq.merge](https://docs.python.org/3.13/library/heapq.html#heapq.merge)也要求各输入已排序并惰性输出；这里讲的是同一归并原理，不要求原题使用 Python。

更完整的复杂度可按初始非空路数 C 写成 O(N+L log(C+1))，另计结果存储；只有一路时仍要花 O(L) 输出，不能把 log 1=0 当成零成本。原帖未规定空输入、稳定顺序或返回形式，这些须在实际接口中明确，不补成原题约束。

延伸阅读：[堆、优先队列与 Top-K](../../../knowledge/cs/algorithm/algorithm-heap.md)。

<details data-knowledge-key="algorithm-heap">
<summary>（23）所有元素放进堆，时间复杂度多少？</summary>
</details>

共有 NM 元素。逐个入堆并逐个出堆为 O(NM log(NM))；批量 heapify 可 O(NM) 建堆，所有出堆仍 O(NM log(NM))。额外堆 O(NM)。

<details data-knowledge-key="algorithm-heap">
<summary>（24）能否利用数组有序进一步优化？</summary>
</details>

最小堆仅存每个非空数组当前首元素及数组/下标；取最小后推进该数组并加入下一元素，直到全部输出。

<details data-knowledge-key="algorithm-heap">
<summary>（25）优化后时间复杂度是多少？</summary>
</details>

至多 N 个候选，NM 次取出与最多同数插入，N≥2 时 O(NM log N)，N=1 直接 O(M)。额外堆 O(N)，不含输出；可按实际非空数组数量 k 分析。



## 延伸阅读（非原题主绑定）

- [Agent Skills 规范](https://agentskills.io/specification)
- [Anthropic：上下文工程、按需取回与压缩](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Python 3.13：heapq.merge](https://docs.python.org/3.13/library/heapq.html#heapq.merge)
- [CPython v3.13.9：heapq.merge 实现](https://raw.githubusercontent.com/python/cpython/v3.13.9/Lib/heapq.py)
