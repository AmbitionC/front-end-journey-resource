### 京东零售后端一面：RAG 分块、证据与工具调用

候选人自述为京东零售后端开发一面；正文写明 3 月 13 日，未给出面试年份。

面试经历、岗位与轮次来自候选人自述，未独立认证。以下短答与教学例子由编辑补充，不是候选人的现场答案或企业标准答案。

按电商项目9问、Agent项目5问、其他3实问及交流记录。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）电商1｜为什么引入Redis+Lua？</summary>
<p>关联知识点待核实。</p>
</details>

把多条相关命令在Redis服务端作为不交错的操作执行，减少往返并保护同实例/键约束；不能跨DB或MQ原子。

<details data-binding-status="pending_semantic_verification">
<summary>（2）电商2｜为什么不能光Redis？</summary>
<p>关联知识点待核实。</p>
</details>

Redis单条命令本身通常原子，但多命令读取-判断-写可被其他客户端交错，可Lua或事务/条件操作组合；需比较具体业务。

<details data-binding-status="pending_semantic_verification">
<summary>（3）电商3｜拦截逻辑及Lua处理哪些参数？</summary>
<p>关联知识点待核实。</p>
</details>

根据实际业务参数、身份、配额/资源与状态做服务器端校验，Lua可以原子比较与更新同Redis状态，真正授权不能仅靠前端参数；原帖未公开实际字段。

<details data-binding-status="pending_semantic_verification">
<summary>（4）电商4｜Lua怎样结合Redis使用？</summary>
<p>关联知识点待核实。</p>
</details>

EVAL/EVALSHA或客户端脚本API按实际版本提供keys/args，脚本内调用允许的Redis命令，服务端原子执行；运行错误不自动回滚既有写，集群键槽规则需核。

<details data-binding-status="pending_semantic_verification">
<summary>（5）电商5｜理解RabbitMQ。</summary>
<p>关联知识点待核实。</p>
</details>

producer、exchange、binding、queue、consumer，routing与ACK语义；发布确认、消息持久化、重投递与消费幂等不同层次，配置影响可靠性。

<details data-binding-status="pending_semantic_verification">
<summary>（6）电商6｜消息积压怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

看生产/消费速率、积压龄、慢依赖、失败/重试与消费者资源；限流/修复瓶颈，按业务顺序和幂等条件扩并发，避免直接清队列。

<details data-binding-status="pending_semantic_verification">
<summary>（7）电商7｜RabbitMQ使用中遇到什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

按实际失败例讲确认、重复投递、路由错误、积压或容量；原帖没有实际故障记录，不编。

<details data-binding-status="pending_semantic_verification">
<summary>（8）电商8｜怎样评估接口性能？</summary>
<p>关联知识点待核实。</p>
</details>

同数据/环境和请求分布，测实际成功吞吐、平均及尾延迟、错误率、资源和业务不变量；作者提到JMeter，不代表已提供实测数字。

<details data-binding-status="pending_semantic_verification">
<summary>（9）电商9｜JMeter是真正的并发吗？</summary>
<p>关联知识点待核实。</p>
</details>

常规线程组并发发出请求，但发压端线程数、到达率、连接复用、ramp-up等影响真实同时请求数；用发压与服务端观测确认负载，不等同操作系统每时刻同时执行。

<details data-knowledge-key="rag-chunking">
<summary>（10）Agent1｜RAG分片怎么做？</summary>
</details>

<p>先按标题、段落、表格或代码等结构保留相对完整的语义单元，超长单元再按目标模型的 token 上限细分。块中保留来源、版本、位置和权限等元数据；大小与重叠量通过真实查询评测取舍。块太小会漏掉限定条件，太大则可能带入噪声；没有脱离语料与任务的通用最佳参数。</p>

<p>教学例子（非原项目实现）：操作步骤与“仅适用于管理员”的条件要保持可共同检索，不能切开后只把步骤送进上下文。</p>

技术核对：[Microsoft：分块方法与取舍](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)。

知识导航：[文本分块策略（Chunking）](../../../knowledge/llm/rag/rag-chunking.md)。

<details data-knowledge-key="rag-citation-grounding">
<summary>（11）Agent2｜RAG幻觉如何处理？</summary>
</details>

<p>先定位是证据缺失、召回错误，还是生成超出了证据。修复数据与检索后，让事实声明回到当前有效且有权访问的证据片段，并检查引用是否真正支持邻近结论；证据不足或冲突无法解决时缩小回答或拒答。RAG、提示词和自动检查都不能保证消除幻觉，仍需在真实任务上评测并复核关键事实。</p>

<p>教学例子（非原项目实现）：资料只支持“部分客户可开启”，回答就不能扩成“所有客户默认开启”；附上同主题链接也不能补足这条证据。</p>

技术核对：[Anthropic：以证据与不确定性降低幻觉](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)、[RAGAS 原论文：分开评估检索与生成](https://aclanthology.org/2024.eacl-demo.16/)。

知识导航：[引用溯源、Grounding 与事实一致性](../../../knowledge/llm/rag/rag-citation-grounding.md)。

<details data-knowledge-key="function-calling">
<summary>（12）Agent3｜Function Calling做什么？</summary>
</details>

<p>在应用定义函数型工具的场景中，应用把工具用途和参数结构提供给模型，模型提出结构化调用；运行时完成参数、业务与权限校验后执行，再把结果按调用标识交回模型。提出调用不等于执行成功或获得授权，还要定义超时、重复执行与循环终止边界。具体字段和消息协议随提供方而异。</p>

<p>教学例子（非原项目实现）：模型建议查询某个订单时，服务端先根据可信登录态核对订单归属，再执行查询；模型填入的用户身份不能替代鉴权。</p>

技术核对：[Anthropic：应用定义工具的调用闭环](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview#how-tool-use-works)。

知识导航：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）Agent4｜Function Calling和Skills区别与理解？</summary>
<p>关联知识点待核实。</p>
</details>

Function Calling为模型提出结构化工具调用，Skill封装任务指导和所需资源，宿主负责加载与授权；Skill可以引导使用Tool，不替代工具合同。

<details data-binding-status="pending_semantic_verification">
<summary>（14）Agent5｜了解模型如何选取？</summary>
<p>关联知识点待核实。</p>
</details>

按固定真实任务比准确性、证据支持、工具/结构能力、资源和成本及失败例，依已有数据选择，不编实际型号。

<details data-binding-status="pending_semantic_verification">
<summary>（15）其他1｜Agent开发技术理解与不同模型参考？</summary>
<p>关联知识点待核实。</p>
</details>

说明模型选择、工具、状态、上下文、权限、评测与恢复，按能力及成本组合，真实模型版本和结果须据实。

<details data-binding-status="pending_semantic_verification">
<summary>（16）其他2｜平时模型选型优缺点？</summary>
<p>关联知识点待核实。</p>
</details>

以同输入、工具、测试条件对比成功、错误、副作用、时延及合格任务成本；版本和供应情况随时间变化，原帖无实际选型。

<details data-binding-status="pending_semantic_verification">
<summary>（17）其他3｜平时AI占比和什么时候使用？</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实任务说明AI辅助探索、实现、测试等范围和人工责任，不编使用比例。

## 其他环节

候选人自述无手撕，反问业务/部门，未报告面试结果。

