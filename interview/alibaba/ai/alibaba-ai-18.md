### 阿里控股 Agent Infra 一面：Agent 选择、记忆纠错与持续改进

标题注明阿里控股、Agent Infra 开发工程秋招一面，8 月 17 日，年份未注明。作者记录开场因麦克风问题耽误时间，随后围绕多 Agent、记忆和实习展开；具体部门、总时长和最终结果未给出。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

按原帖记录13个面试提问组，候选人反问另记；不补未公开参数。

## 原始提问

<details data-knowledge-key="agent-supervisor">
<summary>（1）MAS 的智能体选择如何做？</summary>
</details>

<p>把任务需要的能力、输入输出、权限、预算和依赖与候选执行者的合同匹配，先过滤不允许或不具备能力的候选，再决定是否委派。固定分工可由代码路由，未知分支才评估模型决策；低把握或缺输入时澄清，结果仍须由协调层验证。角色名称本身不能证明适合当前任务。</p>
<p>教学例子：只读分析任务可以交给有相应数据权限的分析角色，不能因为另一个角色历史得分高就让它越权访问。原文没有披露选择算法，这只是设计框架。</p>

知识导航：[Supervisor 监督者模式](../../../knowledge/llm/agent/agent-supervisor.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（2）系统性能怎样？</summary>
<p>关联知识点待核实。</p>
</details>

以相同任务与基线核结果质量、成功率、吞吐、P95/P99、资源和成本；论文指标与实际服务测量分开，原帖没有具体值。

<details data-binding-status="pending_semantic_verification">
<summary>（3）为何维护 Agent 池而不只按角色分类？</summary>
<p>关联知识点待核实。</p>
</details>

角色是能力合同；运行池还可管理实例容量、健康、隔离、版本与调度。不过固定职责不必做动态池，按实际瓶颈比较。

<details data-knowledge-key="agent-memory-forgetting">
<summary>（4）记忆机制及长期记忆 bad case 怎么解决？</summary>
</details>

<p>保留来源、主体、时间、有效期和版本，区分重复、冲突、过期与不可信写入。经证据确认后追加修正并使旧记录失效，更新检索索引和缓存；无法判定的冲突先隔离，不能让模型按相似度覆盖事实。用固定失败样本检查修正是否生效和是否误删有效信息。</p>
<p>教学例子：旧偏好与本次临时要求看似矛盾，应先比较作用域；本次约束不直接覆盖长期偏好。原题只说有bad case，没有披露实际错误类型。</p>

知识导航：[遗忘策略、冲突处理与记忆更新](../../../knowledge/llm/agent/agent-memory-forgetting.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）腾讯经历里的不合理请求是什么？</summary>
<p>关联知识点待核实。</p>
</details>

原帖不披露请求类型；只描述本人真正处理过的约束、请求路径及证据。

<details data-binding-status="pending_semantic_verification">
<summary>（6）优化后大量请求来时表现如何？</summary>
<p>关联知识点待核实。</p>
</details>

同负载、数据和依赖下压测，比较吞吐、尾延迟、排队、超时、错误、饱和及结果质量，不把推测写成真实收益。

<details data-binding-status="pending_semantic_verification">
<summary>（7）多少资源，怎么发布，多机发布怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实实例规格、负载和服务约束估容量；多机用版本化部署、健康检查、灰度流量、共享状态兼容及回退。原帖未公开资源数。

<details data-binding-status="pending_semantic_verification">
<summary>（8）蚂蚁实习主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>

说真实业务目标、本人职责、技术决策和可核验结果，不补造经历。

<details data-knowledge-key="agent-feedback-loop">
<summary>（9）Agent 自进化怎么做？</summary>
</details>

<p>把实际失败、用户反馈和人工修正先变成可复现样本与候选改动，再固定版本、环境和评分规则比较。指标来自任务成功、证据质量、错误副作用、延迟和总成本等明确目标；保留独立留出任务与回退方案。Agent 可以提出优化，不能同时改验收规则来证明自己进步。</p>
<p>教学例子：某条错误轨迹提示工具描述有歧义，先补候选描述，再与旧版比较正常和相近工具误选样本；不能只用刚修好的那条样本宣称整体进化。</p>

知识导航：[线上反馈、评估集与持续改进闭环](../../../knowledge/llm/production/agent-feedback-loop.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）进化指标怎么来的？</summary>
<p>关联知识点待核实。</p>
</details>

从任务目标和真实失败分类定义可核验分母、成功及安全约束，固定基线/留出集、分切片检验，防止只优化代理分数。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Agent 怎么采集的？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未说明采集对象；先明确轨迹、工具结果或用户反馈等对象及权限，再定义事件、关联ID和去标识化要求，不能推断实际管道。

<details data-binding-status="pending_semantic_verification">
<summary>（12）你觉得最有价值的是什么？</summary>
<p>关联知识点待核实。</p>
</details>

选有明确业务价值、本人贡献与可复验证据的真实工作。

<details data-binding-status="pending_semantic_verification">
<summary>（13）实习 DAU 多少，还关注哪些指标？</summary>
<p>关联知识点待核实。</p>
</details>

DAU 先定义去重身份、活跃事件和统计时区；可结合任务完成率、留存、错误及成本等，原帖未给数值。

## 其他环节

候选人反问业务。

