公司：快手；方向：Data Agent（原帖标题）；轮次：一面。部门和实际面试日期未披露。按原帖1–12记录，其中Java八股未实际提问、未披露第二算法题不补。

根据候选人公开自述整理，经历未经外部认证。以下短答和例子均为编辑教学补充，不代表现场答案、原项目实现或企业标准方案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）做 miniclaude 项目的想法？</summary>
<p>关联知识点待核实。</p>
</details>

真实痛点、目标、范围、与既有工具差别及本人验证，没有公开项目细节不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍Context Engineering、Prompt Engineering、Harness Engineering。</summary>
<p>关联知识点待核实。</p>
</details>

Prompt设计当前任务指令，Context组织和更新模型可见事实/状态/工具信息，Harness提供执行循环、权限、工具与可验证反馈；三者互补。

<details data-binding-status="pending_semantic_verification">
<summary>（3）介绍Tool。</summary>
<p>关联知识点待核实。</p>
</details>

工具合同定义用途、参数、输出、权限及错误；模型仅提出请求，宿主验证、执行并按调用ID返结果，副作用需幂等/审批。

<details data-knowledge-key="agent-memory">
<summary>（4）Memory怎么设计，详细长短期记忆？</summary>
</details>

<p>先按用途和生命周期区分：短期记忆维护当前会话的消息、任务状态与工具结果，需要故障恢复时使用持久检查点；长期记忆保存经授权可跨任务复用的事实或经验，保留来源、版本与有效期。召回时检查租户、权限、时效和冲突；相似度只产生候选，不保证事实正确，也不要求所有记忆都使用向量库。</p>

**教学例子（非原项目实现）：** 本轮订单查询的进度属于短期状态；用户明确允许保存的语言偏好可以进入长期记忆。换会话后取回偏好，仍需确认所属用户与当前有效性。

[深入阅读：短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)

---

<details data-binding-status="pending_semantic_verification">
<summary>（5）Agent出现过幻觉吗，怎样解决？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未给实际案例；按真实错误轨迹查意图、证据、工具和最终生成，验证每阶段，缺证据收窄或拒答，不能用另个模型分数保证。

<details data-binding-status="pending_semantic_verification">
<summary>（6）了解react范式吗？</summary>
<p>关联知识点待核实。</p>
</details>

若指ReAct，观察驱动模型提出动作，宿主执行工具返回结果再迭代，预算/权限/终止要明确；不是React前端框架。

<details data-knowledge-key="agent-run-loop">
<summary>（7）如何防止死循环？</summary>
</details>

<p>把完成条件、调用次数、token、费用和全局期限纳入运行状态，在决策与工具执行前校验。用未完成目标、状态版本、动作参数和新证据判断进展；分页或轮询须区分游标推进与重复空转。无进展时换方法、澄清或退出，重试也消耗原任务预算。完成、超限、失败、取消和人工介入应明确分流，模型说“完成”不能代替产物验证。</p>

**教学例子（非原项目实现）：** 连续以相同查询拿到相同证据，不能只改提示措辞就无限继续；若分页游标确实推进，同一工具重复调用仍可能是有效进展。停止时返回已完成项、剩余问题与原因。

[深入阅读：Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)

---

<details data-binding-status="pending_semantic_verification">
<summary>（8）权限与失败重试怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

最小授权、作用域及工具参数验证；瞬时只读失败有界重试带退避，写操作超时先查原状态，权限拒绝/无效参数不盲重试。

<details data-binding-status="pending_semantic_verification">
<summary>（9）认为最重要的几部分？</summary>
<p>关联知识点待核实。</p>
</details>

按真实产品失败代价说明工具契约、状态/证据、权限、预算、恢复与验证如何优先，不把通用模块列表当实际排序。

<details data-knowledge-key="agent-subagents">
<summary>（10）Subagent适合哪些场景？</summary>
</details>

<p>适合边界明确、可独立取证，或需要不同工具与上下文的子任务。主 Agent 传入目标、必要材料、约束、允许工具、预算和完成标准；子 Agent 在隔离上下文中执行，以证据与状态返回，由主 Agent 验证归并。独立任务才适合并行，共享写入需要所有者或版本检查。委派不扩大权限，也不自动提高质量；任务很小或依赖很强时，单一执行链可能更合适。</p>

**教学例子（非原项目实现）：** 把两份独立规范的核对交给两个只读子任务，各自返回段落引用，主 Agent 验证后归并。若后一项依赖前一项产物，应先完成依赖，而非让两路猜测或覆盖同一文件。

[深入阅读：Subagent 子智能体设计](../../../knowledge/llm/agent/agent-subagents.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）准备问Java八股。</summary>
<p>关联知识点待核实。</p>
</details>

作者说未准备，因此未实际提问，不能补Java题。

<details data-binding-status="pending_semantic_verification">
<summary>（12）算法题：股票买入与卖出。</summary>
<p>关联知识点待核实。</p>
</details>

原文未明确交易次数/限制。若常规一次买一次卖，单遍历维护此前最小价及最大差O(n)/O(1)，若允许多次、冷冻期、手续费则不同；原文另述换题，但未披露第二题。

## 其他环节

作者自述反问与面试官聊天约半小时。

