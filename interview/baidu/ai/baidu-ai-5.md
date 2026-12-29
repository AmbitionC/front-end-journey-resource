### 百度网盘后端二面：图生图工作流、任务管理与缓存一致性

公司为百度，业务背景为网盘，岗位为后端开发，轮次为二面。正文只给 9 月 11 日面试、9 月 14 日得知结果，未注明年份；具体团队未注明。作者明确说任务管理并非自己负责，本页不补写其项目贡献。

以下问题根据候选人公开自述选录，经历未获外部认证。原帖未提供完整现场答案；短答与例子均为编辑教学补充，不代表候选人实际作答、项目实现或企业标准答案。

保留原帖20组编号题与旋转链表手撕题，未披露或明确未做的内容如实标记。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

据本人目标岗位、核心实习贡献及结果介绍，不替原作者编造经历。

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习多久，主要技术栈是什么？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明时间范围、框架版本、本人使用深度，原帖无具体栈和时长。

<details data-binding-status="pending_semantic_verification">
<summary>（3）讲一下实习做的东西。</summary>
<p>关联知识点待核实。</p>
</details>

讲业务、本人负责部分、真实实现和验证，而非团队全量工作。

<details data-knowledge-key="llm-vision-app">
<summary>（4）图生图多模态模型怎么部署？工作流怎么写？</summary>
</details>

<p>先明确参考图、编辑目标、必须保持的内容和输出验收，再固定模型与管线版本，组织输入校验、前处理、生成、候选检查及结果保存。部署资源要在目标分辨率、精度、批量和并发下实测峰值显存、延迟与吞吐，不能只按参数量断言需要几张卡；原文没有披露具体模型和部署配置。</p>
<p>教学例子：商品换背景任务既要检查新背景，也要验证主体没有被改坏；同一模型在不同尺寸与并发下的资源需求可能不同。这里的商品场景仅为编辑示例，不是作者项目事实。</p>

知识导航：[视觉理解与图像生成应用](../../../knowledge/llm/dev/llm-vision-app.md)。

<details data-knowledge-key="agent-queue-worker">
<summary>（5）平台怎么做、你做了什么、任务管理怎么做？</summary>
</details>

<p>用持久任务记录表达已排队、运行中、完成、失败或取消，提交端返回可查询的任务标识，执行器按受控并发推进并保存阶段结果。重试、超时、取消和重复请求各有明确处理，只有结果与终态确实保存后才宣布完成；这是一种教学设计，不是原平台已实现的方案。</p>
<p>教学例子：生成图片的请求已经被接受但仍在运行，前端应显示任务状态并允许继续查询，不能把受理成功当生成成功。作者未负责的实现细节不据此补齐。</p>

知识导航：[队列、Worker 与长任务执行](../../../knowledge/llm/production/agent-queue-worker.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）用了什么模型，选型为何、优缺点、规模和卡数？</summary>
<p>关联知识点待核实。</p>
</details>

以实际模型、精度、分辨率/批次、峰值显存、并发/质量评测比较；部署卡数还取决于设备、框架和并行策略，原帖未公开型号。

<details data-binding-status="pending_semantic_verification">
<summary>（7）效果怎么样，prompt 改写或英文翻译有没有优化？</summary>
<p>关联知识点待核实。</p>
</details>

原作者说没有；可用固定样本做原prompt、明确约束的改写及不同语言对照，评价主体保留和目标完成度，不能默认英文一定更好。

<details data-binding-status="pending_semantic_verification">
<summary>（8）业务背景、客户要求类问题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开具体客户约束，依据真实输入输出和验收标准回答。

<details data-binding-status="pending_semantic_verification">
<summary>（9）哪些参数需要调，随机参数怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

模型版本、随机种子、采样步数、引导强度、尺寸等按实际管线可用参数；保留种子与版本便于复现，但跨硬件/随机算法不保证逐字节相同。

<details data-binding-status="pending_semantic_verification">
<summary>（10）工作流能否复用子任务降低耗时？</summary>
<p>关联知识点待核实。</p>
</details>

作者说没有做。可对确定性前处理、共享模型特征或稳定中间结果按输入/模型版本缓存，检验质量和资源变化；不能复用含用户私有数据或随机语义不同的结果。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Spring AI Alibaba 是什么，为什么用它做 Agent？</summary>
<p>关联知识点待核实。</p>
</details>

在 Spring/Java 生态提供模型与工具、工作流等支持，具体能力按版本；对比团队栈、实际模型适配、状态和部署，选择不等于证明业务效果。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Redis 数据结构有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

String、Hash、List、Set、Sorted Set、Stream 等常见类型，以及位图/HyperLogLog等能力；内部编码随类型、容量和版本变化。

<details data-binding-status="pending_semantic_verification">
<summary>（13）Redis 主要使用场景？</summary>
<p>关联知识点待核实。</p>
</details>

缓存、计数、排行榜、有限流量控制、会话或消息场景等，需按过期、持久化、故障与一致性选择；不替代所有权威数据库。

<details data-binding-status="pending_semantic_verification">
<summary>（14）如何用 Redis 设计缓存系统？</summary>
<p>关联知识点待核实。</p>
</details>

确定键/版本、TTL、读未命中回源、写后失效、热点保护、容量/淘汰、监控与故障降级，明确允许陈旧时间。

<details data-knowledge-key="redis-cache">
<summary>（15）怎样保证 Redis 和数据库一致性？</summary>
</details>

<p>先说明数据库是权威事实及业务能容忍的陈旧窗口。常见 Cache-Aside 在数据库提交后使缓存失效，并配合 TTL 与失败补偿；仍要处理并发读旧值晚回填、删缓存失败等竞态。需要严格读到最新数据的路径应查权威存储或采用更强协议，不能宣称一次删缓存就实现强一致。</p>
<p>教学例子：读请求在更新前取到旧值，却在缓存失效后才回填，缓存仍会变旧。要对这条时序做验证，再选择版本、修复或绕过缓存等与业务一致性要求匹配的办法。</p>

知识导航：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）key 到期或更新删除后不存在，可能带来什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

缓存 miss 回源、热点并发重建或批量过期放大数据库压力；并发还可能旧值晚回填。用单飞、TTL抖动、限流、版本与可靠失效治理不同风险。

<details data-binding-status="pending_semantic_verification">
<summary>（17）缓存雪崩、击穿、穿透是什么？</summary>
<p>关联知识点待核实。</p>
</details>

雪崩批量失效或服务不可用；击穿热点失效；穿透不断查询无有效数据。分别分散过期/降级、合并回源、参数校验/空值或布隆。

<details data-binding-status="pending_semantic_verification">
<summary>（18）RabbitMQ 有哪些基本概念？</summary>
<p>关联知识点待核实。</p>
</details>

producer、exchange、binding、routing key、queue、consumer 及 ack；发布确认与消费确认不同，持久化、重投递及消费幂等仍需业务处理。

<details data-binding-status="pending_semantic_verification">
<summary>（19）MySQL 聚簇索引是什么？</summary>
<p>关联知识点待核实。</p>
</details>

以 InnoDB 为例，聚簇索引按聚簇键组织且叶子含行记录，二级索引叶子带主键；不是磁盘物理块永远连续。

<details data-binding-status="pending_semantic_verification">
<summary>（20）TCP 如何保证数据传输可靠性？</summary>
<p>关联知识点待核实。</p>
</details>

序列号、ACK、校验、超时/快速重传及有序交付，流量/拥塞控制限制发送；连接断开后应用仍需重试幂等和端到端确认。

<details data-binding-status="pending_semantic_verification">
<summary>（21）手撕｜链表顺时针旋转 k 次。</summary>
<p>关联知识点待核实。</p>
</details>

以单链表右旋为约定，先算长度n，k%=n；若非零连接尾到头成环，走到第 n-k 个节点断开并返回后继。空链、k=0、k为n倍时原样，O(n)与O(1)额外空间。原作者说未写完。

## 其他环节

另问是否有其他offer、毕业时间及业务意向，答复未公开。

