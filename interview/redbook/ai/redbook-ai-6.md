### 小红书产品工程师一面：一致性、知识来源与多模态评估

以下短答与教学示例由编辑补充，不代表原作者的现场回答、实际架构或实测结果。

公司为小红书，标题注明商业平台技术、Product Engineer 产品工程师实习一面。正文写 6 月 28 日笔试、7 月 1 日一面，均未给年份；自述面试约一小时。发布日期只表示发布记录的时间。

按原帖10个编号组记录，项目配置及测评成绩未知。

## 原始提问

<details data-knowledge-key="db-transaction-lock">
<summary>（1）项目数据一致性、高并发具体场景与处理？</summary>
</details>

先说明业务不变量、谁保存权威状态、哪些操作会并发，以及允许多长的旧值窗口，再解释事务、条件更新、幂等与缓存的各自职责。吞吐优化必须保留业务约束；只列出 Redis、锁或消息队列，不能证明一致性。

教学例子：同一资源只能成功占用一次，先在权威数据库用带条件的更新或唯一约束决定胜者，再处理缓存与通知。前端看到稍旧列表和服务端允许重复占用是两种问题，应分别验收。这个资源示例不是原项目模型。

技术核对：[Azure：Cache-Aside 的一致性边界](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)。

知识导航：[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（2）Agent知识库来源？</summary>
</details>

说明资料由谁维护、是否获准使用、版本与更新方式，以及原文怎样解析、切块和进入索引。检索到的片段保留文档与位置，权限变化和过期内容要能失效；模型生成的摘要只作为派生内容，不能替代原始证据。

教学例子：内部产品手册更新后，旧版本 chunk 应失效或明确标出版本，答案引用能回到获准访问的原段落。仅说“从网上抓取后向量化”不能说明资料可信或允许使用。

技术核对：[RAG 原始论文：参数与外部记忆结合](https://arxiv.org/abs/2005.11401)。

知识导航：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-knowledge-key="llm-multimodal-basics">
<summary>（3）多模态融合是否有现成组件可处理？</summary>
</details>

现成模型和组件可以提供编码、识别或跨模态表示，但应用仍要解决文件格式、坐标或时间对齐、权限、模态冲突及结果验收。先说明任务是检索、理解还是生成，再判断组件覆盖到哪一步；接入一个组件并不自动形成可靠的完整链路。

教学例子：图表问答同时保留原图、OCR 文本与区域位置。OCR 把数字识别错时，即使文本检索命中了相关段落，也应回到原图核验，不能把派生描述当作原始事实。

技术核对：[CLIP：图文表示对齐的具体研究实例](https://arxiv.org/abs/2103.00020)。

知识导航：[多模态模型基础：文本 / 图像 / 音频](../../../knowledge/llm/basics/llm-multimodal-basics.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）实现多模态Agent的难点？</summary>
<p>关联知识点待核实。</p>
</details>

不同模态切片/对齐、图表结构与文本抽取、模型输入限制和索引召回、时序与权限、结果证据验证。组件可缓解但不能替代数据质量、评测和业务边界。

<details data-knowledge-key="agent-eval-framework">
<summary>（5）做过测评吗？</summary>
</details>

先如实区分做过的测评与计划，再给出任务样本、数据与系统版本、成功判据、评分方式和失败切片。可确定的格式与状态用程序验收，开放质量用量表和经校准的人工或模型判断；报告延迟、成本与安全约束，不能只给一个总分。

教学例子：一个图文问答用例应同时检查回答是否正确、引用区域是否支持结论；“生成了回答”只证明流程结束。若原项目没有评测，就说明尚缺哪些证据，不能把本文的方案说成已经做过。

技术核对：[τ-bench：任务结果与重复执行可靠性](https://arxiv.org/abs/2406.12045)。

知识导航：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Redis优缺点？</summary>
<p>关联知识点待核实。</p>
</details>

内存数据结构、低延迟与丰富原子命令适合缓存与协调；容量、持久恢复、热点和故障一致性有边界，集群操作依键槽和版本。不能用缓存当所有权威存储。

<details data-binding-status="pending_semantic_verification">
<summary>（7）缓存雪崩、击穿、穿透？</summary>
<p>关联知识点待核实。</p>
</details>

大量失效或不可用、热点失效、持续查询不存在数据分别需抖动/降级、合并回源、校验与短TTL空值/布隆；结合业务陈旧和数据库保护。

<details data-binding-status="pending_semantic_verification">
<summary>（8）用过哪些消息队列？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实使用及确认、重试、消息持久化和失败处理说明，未披露具体经历不填。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Kafka、RabbitMQ、RocketMQ异同？</summary>
<p>关联知识点待核实。</p>
</details>

Kafka分区日志与offset/回放，RabbitMQ exchange/queue及灵活路由，RocketMQ主题/队列及典型事务消息等；确认、顺序、持久化、重复和资源模型依配置/版本，按需求选。

<details data-binding-status="pending_semantic_verification">
<summary>（10）手撕｜反转字符串中的单词。</summary>
<p>关联知识点待核实。</p>
</details>

常规：去首尾空格、按空白分词、反转单词序并空格连接，O(n)时间与输出/分词空间；若要求保空格位置或原地修改，按实际题面处理。

