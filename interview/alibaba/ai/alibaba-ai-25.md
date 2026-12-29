以下问题依据候选人公开自述整理，经历与项目效果未经独立确认。短答是编辑教学思路，不代表当事人的现场回答。原帖未提供面试日期，不从发布时间推断年份；未公开的项目实现与结果不补写。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未给项目追问的具体题面；按真实职责、关键实现、难点与验证准备，不猜具体经历。

<details data-knowledge-key="algorithm-hash">
<summary>（2）Java HashMap 底层结构，JDK8做了哪些优化？</summary>
</details>

<p>先限定 JDK 8：HashMap 用桶数组保存映射，桶内通常是链表，满足条件时可树化为红黑树。说明 hash 扰动、2 的幂容量与扩容时按旧容量对应哈希位拆分桶，并同时解释链长和最小表容量条件；不能背成“第八个节点必然树化”。这些变化不提供线程安全，共享结构修改仍需合适的同步。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（3）JVM 的运行时内存区域及作用？</summary>
</details>

<p>先说明这里按题目中的“区域”解释为 JVM 运行时数据区，再区分线程私有的程序计数器、JVM 栈与实现按需提供的本地方法栈，以及共享的堆和方法区。按当前指令位置、调用帧、对象与数组、类结构和运行时常量池说明用途，并区分规范概念与 HotSpot 元空间等实现。Java 内存模型讨论线程间可见性和有序性，不能拿它代替这套区域划分。</p>

<details data-knowledge-key="agent-coding">
<summary>（4）项目手搓还是借助 AI Coding？</summary>
</details>

<p>如实区分自己负责的设计与代码、AI 提供的建议，以及最终由谁检查和验收。用一个真实任务说明工具与版本、提供了哪些上下文、出现什么错误、怎样通过测试和 Diff 发现并修正；没有使用经验就明确说明。工具名称或生成代码量不能代替正确性和个人贡献的证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）平时用什么 AI Coding 工具？</summary>
<p>关联知识点待核实。</p>
</details>

只列本人实际使用的工具、版本、任务和人工复核过程，不将了解过的产品写成使用经历。原帖未披露名单。

<details data-knowledge-key="async-job-queue">
<summary>（6）RabbitMQ 的项目消费流程、怎样保证消息可靠不丢？</summary>
</details>

<p>沿业务提交与消息发布、交换机路由到队列、消费者处理、业务结果持久化和 ACK 讲清责任转移。生产端检查发布确认与不可路由结果，队列和消息采用与故障目标匹配的持久及复制策略；消费端持久提交后再确认，并用稳定事件 ID 让重投安全。确认丢失和连接中断仍可能造成结果未知或重复，不能把 ACK 或持久队列说成端到端恰好一次。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（7）项目中 Redis 用在哪些方面，怎么使用？</summary>
</details>

<p>先结合真实访问路径说明 Redis 承担哪种职责，再解释为何选择对应类型与命令，以及容量、过期和更新方式。缓存、状态、计数和队列只是可比较的教学场景，不能写成原作者实际采用的架构。还应说明权威数据在哪里，实例故障、并发更新和重试分别如何处理。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（8）ZSet 的底层数据结构是什么？</summary>
</details>

<p>先区分对外的有序集合语义与内部编码，并核对实际 Redis 版本和配置。小集合可使用紧凑编码；已核验的非紧凑实现用字典支持按 member 查分数，用跳表支持按 score 和 member 排序、范围与排名。跳表复杂度是期望量级，不能说所有 ZSet 都固定是跳表或一定优于其他有序结构。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（9）RAG 整体流程什么样？</summary>
</details>

<p>先分成离线索引和在线回答：前者获取获准数据、解析清洗、分块、生成向量并建索引，后者理解查询、按权限召回、重排和组装证据，再生成答案。每条证据保留来源、版本与必要上下文，回答后核验引用是否支持结论。检索不是训练，也不保证答案天然正确，需用分层评测持续验证。</p>

<details data-knowledge-key="rag-failure-debugging">
<summary>（10）RAG检索质量很低，原因与解决方法？</summary>
</details>

<p>先固定失败查询、权限、来源与索引版本，判断所需事实是否存在、解析分块是否保留条件，以及正确片段是否进入候选。再检查查询改写、编码器与距离函数、关键词/向量召回、过滤和重排截断；用人工确认的证据或候选一次替换一个阶段来定位。修复后在相同的查询—证据集上回归召回、排序与答案质量，不能只看向量分数或不断调 Prompt。</p>

<details data-knowledge-key="ai-rate-limiting">
<summary>（11）突然大量请求同时处理，哪些瓶颈和措施？</summary>
</details>

<p>先沿入口、连接/线程池、检索与数据库、模型配额和推理资源检查排队、饱和、超时与错误，而非直接增加并发。分别限制请求或 Token 速率、在途任务和有界队列，按租户分配份额，并让下游拥塞向上游背压。根据业务允许等待、显式降级或拒绝，重试受次数和总期限约束，最后用成功吞吐及尾延迟验证容量。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（12）重新做这个系统还有哪些可以优化？</summary>
</details>

<p>先复盘当前目标与基线，按错误切片、端到端延迟、可靠性、成本和维护负担找出最值得改的问题。为候选改动说明预期收益、代价和验证方式，在同一任务集或受控灰度中与原方案比较，并检查关键场景是否回归。具体方案和优先级应由真实瓶颈决定；原帖没有提供的实现、实验或收益不补写。</p>

<details data-knowledge-key="algorithm-interval-scheduling">
<summary>（13）手撕：合并重叠区间。</summary>
</details>

<p>先确认端点是否相交即合并；若采用闭区间约定，把区间按起点排序，再扫描维护结果末段。下一段起点不超过末段终点时扩展右端点，否则新开一段；解释该不变量如何保持并集完整。排序占 O(n log n)，扫描占 O(n)，并检查空输入、包含、重复和端点相接等边界。</p>

