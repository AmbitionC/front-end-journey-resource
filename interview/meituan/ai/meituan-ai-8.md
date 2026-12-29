### 美团 AI 应用开发实习一面：多路检索、半开熔断与记忆

这份自述记录了美团 AI 应用开发实习一面的题目，部门和面试日期未披露，不能从发布信息或校招届别补出年份。按18个原编号问题记录；原帖未记清的 MCP 问法和概括为“缓存相关”的内容保留缺失，不恢复题干。经历未经外部核实；短答与示例是编辑补充的学习材料，不代表现场回答、项目配置或公司技术栈。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露具体问，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一个值得展开的项目。</summary>
<p>关联知识点待核实。</p>
</details>

讲真实需求、职责、实现、挑战和验收证据。

<details data-binding-status="pending_semantic_verification">
<summary>（3）MCP相关问题（忘记具体问题）。</summary>
<p>关联知识点待核实。</p>
</details>

原作者明确忘了，不恢复具体题面。

<details data-binding-status="pending_semantic_verification">
<summary>（4）知识库如何构建？</summary>
<p>关联知识点待核实。</p>
</details>

按有权限的真实源解析切块，来源/版本/ACL，Embedding和索引，增量更新失效，评测召回与答案。

<details data-knowledge-key="rag-hybrid-search">
<summary>（5）多路检索怎么做？</summary>
</details>

<p>先明确“多路”指不同检索器、查询变体还是索引，原帖没有披露具体路由。常见方案是在统一的权限、实体、版本等约束下分别召回，保留各路排名，去重后用 RRF 等方法融合，再按需要重排并控制上下文预算。不同来源的原始分数不能直接相加，多路是否有收益要同时检查漏召回、前排相关性、最终答案、时延与成本。</p>

<p>教学示例（非原面试实现）：带精确错误码的查询可同时走词法与语义通道；两路命中同一片段时按稳定标识合并，保留来源与版本。若另生成查询变体，还要检查它是否删掉了原问题中的否定或时间限制。</p>

知识导航：[Hybrid Search 与多路融合](../../../knowledge/llm/rag/rag-hybrid-search.md)

<details data-binding-status="pending_semantic_verification">
<summary>（6）向量检索原理？</summary>
<p>关联知识点待核实。</p>
</details>

文本/图像按Embedding模型编码，与匹配距离计算相似度，Flat精确或HNSW/IVF等ANN索引权衡召回/时延；相似度不是正确证据。

<details data-binding-status="pending_semantic_verification">
<summary>（7）公平排队限流怎样做？</summary>
<p>关联知识点待核实。</p>
</details>

按租户/任务分配配额，采用有界队列、轮询/加权公平排队及背压，监控等待、拒绝和饥饿，防单用户/热点独占；具体公平定义和SLO需业务约束。

<details data-binding-status="pending_semantic_verification">
<summary>（8）如何保证限流不超过要求阈值？</summary>
<p>关联知识点待核实。</p>
</details>

先明确时间窗口和限制对象。固定窗口边界可能短时双突发，滑窗或令牌桶按合同；多实例以原子共享计数/令牌或可证明的配额分配，时钟和失败策略明确，不能将每实例限额当全局。

<details data-knowledge-key="rate-limit-circuit">
<summary>（9）三态熔断半开如何判断放行/拒绝？</summary>
</details>

<p>半开用于有限恢复探测，应按预设的探测许可决定准入，而不是把冷却结束当成全部恢复。并发请求以线程安全方式取得有限名额，取得许可的请求调用依赖，其他请求快速失败或走已验证的降级路径；再按具体实现配置的探测结果和门槛回到关闭或打开状态。探测要避免高风险副作用，不能把某个库的默认数量当通用答案。</p>

<p>教学示例（非原面试实现）：假设教学策略一轮只允许两个探测请求，第三个请求不能因“已经半开”就一起压向依赖。两个探测的超时、失败及恢复判据都要预先约定，而不是只看到一次成功就假定所有流量都能恢复。</p>

知识导航：[限流、熔断与降级](../../../knowledge/backend/auth/rate-limit-circuit.md)

<details data-knowledge-key="agent-memory-architecture">
<summary>（10）会话记忆如何做？</summary>
</details>

<p>先区分本次会话的上下文与可恢复状态，以及跨会话保留的长期事实。运行时按可信的用户、租户和会话标识保存状态或检查点，组装上下文时再读取相关历史、摘要或获准检索的记忆；模型不会自动看到磁盘里的全部记录。写入与召回都要检查来源、权限、时效和版本，摘要也不能覆盖用户后来纠正的事实。</p>

<p>教学示例（非原面试实现）：用户在本轮纠正了产品版本，应更新会话状态并处理旧摘要，避免下一轮又召回旧版本。若要跨会话保存偏好，还需明确保留用途、更新与删除机制。</p>

知识导航：[Agent 记忆系统架构](../../../knowledge/llm/agent/agent-memory-architecture.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）其他AI工具OpenClaw等记忆了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

按实际公开版本说明会话上下文、持久状态与项目/用户规则，区分跨会话记忆、授权与摘要；未核具体产品实现不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（12）布隆在项目作用？</summary>
<p>关联知识点待核实。</p>
</details>

通常用于快速判断可能存在，避免无效回源；实际布隆数据集、容量/误报及更新机制未公开，布隆阳性仍需权威查证。

<details data-binding-status="pending_semantic_verification">
<summary>（13）布隆原理？</summary>
<p>关联知识点待核实。</p>
</details>

将元素k次hash设bit，查询任一对应0则确定不在已插入集合（状态完整条件下），全1可能误报；普通布隆不能直接删除。

<details data-binding-status="pending_semantic_verification">
<summary>（14）双重判定锁原理与作用？</summary>
<p>关联知识点待核实。</p>
</details>

先无锁检查，再加锁后复查避免多个线程重复初始化；Java双检单例需要volatile安全发布，其他语言内存模型依实现；缓存重建也需复查权威状态且处理多实例。

<details data-binding-status="pending_semantic_verification">
<summary>（15）缓存相关一大堆。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开具体问法，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（16）不用布隆，缓存穿透怎样处理？</summary>
<p>关联知识点待核实。</p>
</details>

请求合法性/ID范围校验、短TTL空值缓存且防污染、按用户/key限流、合并相同miss与回源保护，权限/删除更新后及时失效。

<details data-binding-status="pending_semantic_verification">
<summary>（17）分库分表怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

明确高频访问键、数据均衡、唯一ID、跨片查询/事务和迁移；选hash/range等路由，支持扩容与权威路由版本，压测热点而非只看总量。

<details data-binding-status="pending_semantic_verification">
<summary>（18）订单表既按订单ID又按用户ID查，怎样选分片键？</summary>
<p>关联知识点待核实。</p>
</details>

以主要访问和事务边界选主分片键；例如用户ID主分片可本地列用户订单，另维护订单ID→分片的全局路由索引或编码允许路由。若主用订单ID则用户列表需要二级索引/冗余及同步，处理一致性和故障，不把两个键任意hash混用。

