### 蚂蚁 AI 应用一面：响应延迟、幻觉与 AI Coding

原帖自述为蚂蚁 AI 应用方向一面，时长约 40 分钟；具体部门、正式职位名称和面试日期未披露。按原帖实际可见问题顺序记录，项目与当时模型版本未公开不补。

面试经历为个人自述，未经独立核实；下列短答和示例为编辑教学整理，不代表当事人的现场回答、使用经历或项目实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）深挖项目与场景题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖只说环节，具体项目细节/题条件未披露，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（2）线程池配置思路？</summary>
<p>关联知识点待核实。</p>
</details>

明确CPU/I/O、到达率、平均及尾任务耗时、资源与下游容量；core/max、queue、keepAlive、拒绝策略、线程工厂，限制并发与队列并实测，不套固定倍数。

<details data-knowledge-key="agent-metrics">
<summary>（3）大模型响应RT有问题吗？</summary>
</details>

<p>原帖未给具体指标或现场方案。先明确 RT 的起止点，区分首个可见输出时间和最终完成时间，再拆排队、网络、模型与工具等阶段。按任务与负载看 p50、p95 等分布，并用关联 Trace 定位长尾；提速时同时检查答案质量、超时和重试，不能只优化平均值。</p>

<p>教学示例（非原面试实现）：首个字很快出现，后续却长时间停顿，就应分别检查首字时间、工具等待和完成时间；展示流式进度有助于感知等待，仍需测量实际端到端耗时。</p>

知识导航：[成功率、质量、延迟、成本与业务指标](../../../knowledge/llm/production/agent-metrics.md)

<details data-knowledge-key="llm-capability-boundaries">
<summary>（4）怎样解决幻觉，会否导致召回不准？</summary>
</details>

<p>应先核对原问题、检索证据和生成答案，定位失败阶段，再补可信证据、校验引用或工具结果，并允许证据不足时拒答。RAG 或低温度都不保证无幻觉。若模型参与上游查询改写、索引内容生成，编造的实体或事实可能使检索偏离；原帖未披露这类链路，不能直接把生成错误等同于召回不准。</p>

<p>教学示例（非原面试实现）：查询改写丢掉版本限制，可能检索到不适用的旧政策；拿到正确政策后仍编造结论，则需另查生成阶段。两类错误应分别记录和评测。</p>

知识导航：[大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)

<details data-knowledge-key="agent-coding">
<summary>（5）实习中AI Coding是辅助写代码还是完整需求/项目？</summary>
</details>

<p>原帖没有披露当事人的使用经历。复盘时应说明真实负责范围、AI 参与哪些步骤，以及如何验收；从代码辅助走向完整需求，还需明确仓库基线、允许修改的范围和验收标准，经过检查、规划、修改、测试与差异审查。生成了代码不等于完成了需求，也不能用模型自述代替验证。</p>

<p>教学示例（非原面试实现）：实现分页接口时，先约定空页、边界与权限行为，再读调用方、生成小范围变更，运行相关检查并审查 Diff，最后报告实际通过和未验证的部分。</p>

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（6）是否了解前沿大模型，Anthropic当时最新迭代版本？</summary>
<p>关联知识点待核实。</p>
</details>

版本随时间变化，原面试日期和候选人答案未知；据面试当日官方模型目录/发布说明核具体版本，不用现在的型号替换历史答案。

<details data-binding-status="pending_semantic_verification">
<summary>（7）是否装过OpenClaw、有哪些经验？</summary>
<p>关联知识点待核实。</p>
</details>

据本人实际安装与使用情况，说明版本、环境隔离、可用工具及失败例，原帖无真实经历。

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎样调整OpenClaw偏向个人兴趣，纯Prompt吗？</summary>
<p>关联知识点待核实。</p>
</details>

可区分稳定用户偏好、任务指令、经授权记忆/技能、工具范围和反馈评测；实际产品版本与配置需核官方和本人实践，不能假定只改系统Prompt或模型权重。

<details data-binding-status="pending_semantic_verification">
<summary>（9）MySQL性能优化方向？</summary>
<p>关联知识点待核实。</p>
</details>

以慢查询/执行计划、索引选择性、扫描和回表、事务锁等待、连接池及资源为起点；先复现瓶颈，再改查询/索引/配置或架构，固定负载复测。

## 其他环节

反问是否没有手撕及面试官怎么看AI影响。

