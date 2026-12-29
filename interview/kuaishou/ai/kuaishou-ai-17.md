公司：快手；岗位：后端（AI方向）日常实习；轮次：一面。候选人自述约55分钟，部门和实际面试日期未披露。按原帖四项目问、三场景问、Java与手撕记录。

根据候选人公开自述整理，经历未经外部认证。以下短答和例子均为编辑教学补充，不代表现场答案、原项目实现或企业标准方案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目｜专化Agent和通用Agent区别？</summary>
<p>关联知识点待核实。</p>
</details>

专用Agent限制能力、数据和流程，有利于针对性验证；通用Agent覆盖更广但工具选择/权限/失败治理复杂。按目标、环境和评测比较，不是模型大小之分。

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目｜平时怎么用大模型？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实任务、限制授权、结果验证和失败例说明。

<details data-knowledge-key="agent-architecture">
<summary>（3）项目｜Agent是什么？</summary>
</details>

<p>Agent 是围绕目标从环境获得观察、根据状态选择行动、读取行动结果并调整下一步的系统。LLM 可以承担决策，但不是 Agent 的全部；还需要工具合同、状态、权限、预算和停止条件。稳定且路径明确的任务可以采用确定性工作流；是否需要动态 Agent，应由任务变化、可验证收益及成本风险决定。</p>

**教学例子（非原项目实现）：** 知识助手读到证据后决定继续检索、澄清或回答，形成反馈闭环；固定的“接收表单、校验、入库”链路则通常可直接用代码工作流实现。

[深入阅读：智能体定义、类型、PEAS 与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)

---

<details data-knowledge-key="llm-capability-boundaries">
<summary>（4）项目｜如何降低LLM幻觉？</summary>
</details>

<p>先定位失败层：是缺少证据、检索到错误或过期内容，还是生成误读了正确材料。限定任务与来源范围，按权限提供相关上下文，对引用、数字和工具结果做外部校验，材料不足时允许澄清或拒答。用固定任务集与失败样本评估事实性、证据支持及拒答是否合适，再针对对应环节优化。Prompt、RAG 或微调都不能保证零幻觉，模型自报信心也不能替代事实核验。</p>

**教学例子（非原项目实现）：** 文档没有写生效日期，就保留未知；即使引用格式正确，也要回读原段落，确认它支持回答中的具体结论。

[深入阅读：大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）场景｜视频问答Agent助手设计。</summary>
<p>关联知识点待核实。</p>
</details>

按授权视频提取音轨转录、画面/时间片及元数据，带时间定位和索引，按问题检索相关帧/片段与音频，答案引用证据并对视觉/听觉不一致或无证据标未知，评时效、准确和资源。

<details data-binding-status="pending_semantic_verification">
<summary>（6）场景｜百万QPS怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

先澄清读写比例、请求开销、可接受延迟与峰值，按分层缓存、水平扩展、负载均衡、分片、异步处理/背压和限流设计；实测每实例容量与瓶颈，不能只用理论算机器数。

<details data-binding-status="pending_semantic_verification">
<summary>（7）场景｜长链转短链接。</summary>
<p>关联知识点待核实。</p>
</details>

短码用唯一ID+Base62或高熵随机+唯一约束，持久映射、有效期/防开放跳转、热点缓存、限流；授权资源仍需访问校验，重定向用实际业务要求选择状态码。

<details data-binding-status="pending_semantic_verification">
<summary>（8）对Java有什么了解？</summary>
<p>关联知识点待核实。</p>
</details>

原文作者说明没了解，按真实学习程度答，不编技术实践。

<details data-binding-status="pending_semantic_verification">
<summary>（9）手撕｜大数加法。</summary>
<p>关联知识点待核实。</p>
</details>

按非负十进制字符串常规约定从末位到首位带进位相加并反转结果，O(max(m,n))，符号/前导零按题约定处理。

## 其他环节

候选人自述时长约55分钟，当晚官网显示未通过。

