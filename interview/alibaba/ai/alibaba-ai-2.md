## 面试记录与题序

阿里 Agent 开发暑期实习一面，8 月 2 日。原文列了 14 个编号。页面第 1 至 4 题沿用原序，第 5 至 12 题对应原题 6 至 13。两处缺少题面的环节按原位置说明，短答为编辑整理。

## 项目架构、流程和优化

<details data-binding-status="pending_semantic_verification">
<summary>（1）介绍一下你的项目。整体架构和技术栈是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户交给系统什么任务、最后拿到什么结果，再沿一次请求介绍入口、编排、工具和存储各自的职责。技术栈要和实际限制对应，比如哪一步需要保存状态，为什么需要它。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目中 Agent 的完整流程是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从接收目标和核对权限开始，读取状态，给模型准备必要信息。模型提出动作后，程序校验并执行，再把结果交回去。满足验收条件就返回，遇到缺参或超限就暂停并说明。关键节点把检查点写入持久存储，运行时限制时间和步数；高风险外部动作须确认授权，带副作用的调用使用幂等操作号。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目过程中针对 Agent 做过哪些优化？具体怎么调优？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一条真实失败记录讲起。比如答案漏了关键条款，先追踪是没搜到还是组装请求时被截掉。固定一批样本，只改相关环节，再比较答案正确率、耗时和成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）Agent 优化有哪些常见手段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先分清问题发生在哪一步。选错工具就检查工具描述和候选范围，遗漏证据就调检索和上下文，重复调用就加进度检查和停止条件。改完要用同一套用例检查其他场景有没有退化。</p>

## 项目场景与检索

原题 5 要求结合项目解决一个场景问题，但记录没有交代场景或约束。以下从原题 6 继续。

<details data-knowledge-key="embedding-basics">
<summary>（5）语义检索是如何实现的？</summary>
</details>
<p>离线把文档切块，用文档编码器生成向量并建索引。查询时用与它匹配的查询编码器，把问题投到同一向量空间，按约定的相似度取候选，再核对原文是否真的支持答案。近邻搜索常用余弦相似度或内积，具体取决于向量归一化方式与模型约定。</p>

延伸阅读：[Embedding 与语义向量](../../../knowledge/llm/rag/embedding-basics.md)。

<details data-knowledge-key="vector-db-selection">
<summary>（6）向量数据库在项目里具体承担什么作用？</summary>
</details>
<p>它存向量、块标识和过滤需要的元数据，并按相似度找出候选。先在允许的访问范围和版本中搜索，再取回内容复核权限；不能先全库取回内容后才做授权。近似搜索可能漏掉近邻，要用样本量化延迟和召回的取舍。近似近邻（ANN）索引只提供候选，还可结合关键词召回、重排和版本化索引，并离线评测。</p>

延伸阅读：[向量数据库选型](../../../knowledge/llm/rag/vector-db-selection.md)。

## 框架选型和输出规则 · 原题 8、9

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么选 LangChain、LangGraph 这些框架？了解底层流程吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>需要快速接模型和工具时，可以用 LangChain 的现成组件。流程有条件分支、暂停或恢复需求时，可以用 LangGraph，让节点读状态、返回更新，再按边调度后续节点。流程很短时也要衡量维护图的成本。图式编排的节点读取并更新 State，Edge 决定后续节点；在步骤边界保存检查点才有可验证的恢复能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎么控制模型输出，让结果符合规则？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把必填项、类型和可选值写成结构约束，生成后由程序重新解析校验。金额、权限和状态变化还要对照业务数据判断。格式错误可以限次修复，越权请求直接拒绝，不能让模型自己批准。可用 JSON Schema 或类型模型约定输出，跨字段约束仍由服务端确定性检查；只修复可恢复的格式或参数错误。</p>

## 记忆、异常和上下文 · 原题 10 至 13

<details data-knowledge-key="agent-memory">
<summary>（9）记忆模块怎么设计？</summary>
</details>
<p>把当前任务的消息、进度和跨会话复用的事实分开。长期条目要记录归属、来源、时间和有效范围，允许更新和撤销。读取时先过权限和时效检查，再选相关内容。长期条目可设置有效期，重复信息去重、冲突信息保留版本或请求确认；结构化数据库记录事实，向量索引只承担检索入口。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

<details data-knowledge-key="agent-memory">
<summary>（10）多轮、多会话场景下怎样处理记忆？</summary>
</details>
<p>同一会话按身份和会话标识恢复状态，并用版本检查防止并发覆盖。换会话时只取允许共享的长期记录，不能直接拼接上一个会话的完整消息。用户改过偏好或撤回授权后，旧摘要也要重新核对。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）系统出现异常时，整体容错和异常处理机制怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先区分暂时不可用、输入错误和执行结果未知。临时读失败可以限次退避重试，参数问题先补正，写入超时则先查业务结果。确需重发时沿用幂等标识，还是无法确认就转人工并保留进度。对持续不可用的下游可以用断路器、备用模型或确定性降级，检查点和关联 run/tool call 的 Trace 帮助诊断和恢复；不得把不确定的副作用直接重做。</p>

<details data-knowledge-key="context-engineering">
<summary>（12）遇到上下文处理问题，怎么优化 context 管理？</summary>
</details>
<p>先量出指令、历史、工具定义和检索片段各占多少，给输出留足空间。保留当前约束和未完成的调用，压缩旧消息，按需取回长材料。用同一任务检查重要条件有没有丢，再比较耗时和用量。把长历史、证据和工具结果按区间预算，压缩后回归检查关键事实、禁令及目标是否漂移。</p>

延伸阅读：[上下文工程](../../../knowledge/llm/agent/context-engineering.md)。

## 手写算法 · 原题 14

记录只说明与贪心有关，缺少目标、输入和约束，无法确定具体题目。

编辑复习提示（不代表原题）：先识别局部选择，尝试交换论证或保持领先法，证明不损害全局最优；若无法证明，考虑动态规划，再结合反例验证排序条件和边界。

## 按页面题号查阅的补充材料

- 第 7 题的延伸阅读：[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)。
- 第 8 题的延伸阅读：[工具结果校验、解析与反馈](../../../knowledge/llm/agent/agent-tool-result-validation.md)。
