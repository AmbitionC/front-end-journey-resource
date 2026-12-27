## MySQL 与事务

快手 Agent 开发日常实习一面。记录列了 15 项，先问数据库和消息队列，再聊知识库、长期记忆和职业选择。面试日期和现场作答没有记录，以下短答是编辑练习。

<details data-knowledge-key="mysql-index">
<summary>（1）讲讲 MySQL 的索引。</summary>
</details>
<p>索引让数据库能沿着排好序的键缩小查找范围。以 InnoDB 常见的 B+ 树为例，聚簇索引的叶子保存行记录，二级索引的叶子带有定位行的聚簇键。要的列不在二级索引里时，通常还要回到聚簇索引取数据。是否值得使用哪个索引，还要结合查询条件、排序和覆盖列，检查执行计划及实际数据分布。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（2）事务有哪些特性？</summary>
</details>
<p>用转账举例，扣款和入账要一起提交或撤销，这是原子性。隔离性约束并发事务之间能看到什么，持久性要求已提交的结果能在约定的故障范围内恢复。一致性要求事务前后都满足约束，像金额守恒这样的业务规则还得正确实现。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（3）MySQL 有哪些事务隔离级别？</summary>
</details>
<p>读未提交可能看到别人没提交的修改。对 InnoDB 的普通一致性读，读已提交通常每条语句取新快照，可重复读通常沿用本事务第一次一致性读时的快照。串行化的约束更强，冲突时可能需要等待或重试。脏读是读到未提交数据，不可重复读是同一行前后读值不同，幻读是同一条件前后出现新增或消失的行；实际行为还要看引擎和读方式。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（4）MVCC 是怎么实现的？</summary>
</details>
<p>以 InnoDB 为例，记录里有修改它的事务信息和指向旧版本的线索。一致性读用 ReadView 判断这个版本能不能看，不能看就沿着 undo 记录还原更早的版本继续判断。这样读快照时通常不用等写事务结束，更新时仍要处理锁冲突。</p>

## Kafka、缓存与秒杀

<details data-knowledge-key="kafka-core">
<summary>（5）Kafka 是怎么运行的？</summary>
</details>
<p>生产者把消息写入主题的某个分区，分区日志里的记录有各自的位置。普通消费组把分区分给消费者，消费者拉取消息，处理后提交下一次从哪里读。消息被读过还可以在保留范围内重放。</p>

<details data-knowledge-key="kafka-core">
<summary>（6）Kafka 分区有什么好处？</summary>
</details>
<p>分区可以把数据和读写压力分到多台机器，也让同一消费组的多个消费者并行处理。比如只有两个分区，普通消费组里加到三个消费者，也不会有三个消费者同时各领一个分区。顺序要在分区内看，有热点时还会分得不均。</p>

<details data-knowledge-key="kafka-core">
<summary>（7）Kafka 怎么保证可靠性？</summary>
</details>
<p>生产端可以开启幂等并配合 acks=all 重试，服务端要配置足够的副本和最小同步副本数，避免只剩单副本还继续接收写入。消费端先完成业务再提交进度。如果业务写完、进度还没提交就宕机，消息可能重放，外部写入仍要能去重。Kafka 内部事务可将消费进度和生产的新记录一起提交；这不意味着数据库等外部副作用也能自动做到恰好一次。</p>

<details data-knowledge-key="redis-cache">
<summary>（8）缓存穿透怎么解决？</summary>
</details>
<p>反复查询不存在的键会让请求穿过缓存打到数据库。可以先校验输入，确认数据不存在时短暂缓存空值，数据新建后及时失效。也可以用布隆过滤器，前提是新增数据已同步，判定不存在才拦截，判定可能存在还得继续查。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）描述一下秒杀场景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>典型情况是少量商品在同一时刻开放购买，很多人同时争同一份库存。要先分清请求已收到、库存已经占住和订单已成功这几个状态。如果接着讨论设计，还得确认重复请求和超时未支付时库存怎么处理。</p>

## 知识库、长期记忆和向量模型

<details data-knowledge-key="rag-chunking">
<summary>（10）RAG 知识库怎么做递归切分？有什么好处？</summary>
</details>
<p>先按标题或章节分，太长的再按段落、句子往下拆，最后检查每块有没有超过模型能接收的长度。这样能尽量让一条规则和它的条件待在一起。要验证效果，可以拿同一批问题和同样的上下文预算，看找回的片段能不能给全证据。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（11）长期记忆怎么设计？</summary>
</details>
<p>先分清哪些信息只对当前任务有效，哪些经过同意能留到下次。长期记录要带用户范围、来源和版本。检索到一条记忆后，再查它有没有被更正或删除，避免把过期偏好当成当前要求。</p>

<details data-knowledge-key="embedding-basics">
<summary>（12）怎么选择向量嵌入模型？</summary>
</details>
<p>拿实际查询和标过相关性的文档做一组对照，固定切分、候选数和过滤条件，比较各模型找回多少相关片段，再看延迟和成本。换模型时要核对查询端和文档端是否兼容。即使维度一样，也可能要重新给文档编码建索引。还要统一分词/预处理、归一化和距离度量的约定，比较排序效果与换模型重建索引的代价。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（13）RAG 是什么？基本流程是什么？</summary>
</details>
<p>RAG 就是检索增强生成，回答前先找能支撑结论的材料。离线把文档解析、切块并建索引，在线按提问和访问权限取回候选，必要时重排，再把证据交给模型。最后还要核对回答有没有依据，证据不够就说明缺口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）RAG 场景题，具体场景未记录。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清用户要解决什么问题、能查哪些资料、怎样才算答对。拿到一条实际样例后，再逐步查需要的证据有没有入库、有没有被检索出来、最后有没有用于回答。</p>

## 职业选择

<details data-knowledge-key="agent-role-landscape">
<summary>（15）AI 的发展给你带来了什么挑战和机会？</summary>
</details>
<p>以 Agent 应用开发为例，机会是能把原来要人逐步查资料、调接口的事串起来，挑战是模型一旦判断错，可能触发错误操作。可以挑自己试过的一项任务，讲清哪些步骤节省了时间，哪些地方仍要加检查或保留人工确认。</p>
