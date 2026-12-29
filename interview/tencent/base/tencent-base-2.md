### 腾讯后端多轮复盘：热 Key、缓存一致性与库存

这是一份发表于 2025 年的多公司面试日记。本页仅选取明确标记为腾讯的一面、三面、复试或加面片段，围绕压测、缓存、运行诊断与库存整理；具体轮次关系、部门和面试日期并不完整，不把其他公司的问题归到腾讯。

面试经历为个人自述，未经企业独立确认。以下短答及示例为编辑教学整理，不代表当事人的现场回答、项目配置或实验结果。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）腾讯QQ三面：项目上线了吗？</summary>
<p>关联知识点待核实。</p>
</details>

原帖自述未上线但做过压测。区分本地/隔离测试与正式上线，不能把压测冒充真实用户验证。

<details data-knowledge-key="logging-monitoring">
<summary>（2）腾讯QQ三面：怎样压测，如果 QPS 提高怎么办？</summary>
</details>

<p>先定义入口负载、数据分布、成功标准和目标分位延迟，在稳定环境下逐步增加压力，同时观察错误率、排队、CPU、内存、GC、连接池及数据库等依赖。用同一时间轴的指标和 Trace 识别饱和点，再通过单项调整验证假设。用户总数、主从或集群名称都不能单独证明容量；原帖没有提供可复现的压测数值。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）腾讯QQ三面：系统瓶颈在哪，为什么主从不如集群？</summary>
<p>关联知识点待核实。</p>
</details>

主从复制主要提供副本和读扩展条件，集群分片可分散不同 Key 的负载，却不能自动消除单 Key 热点。先按实际并发、读写比例、分片和数据库/网络/CPU测量瓶颈，而非由架构名称推断性能。

<details data-binding-status="pending_semantic_verification">
<summary>（4）腾讯QQ三面：分布式高可用。</summary>
<p>关联知识点待核实。</p>
</details>

原文仅有主题，无具体问法；可说明故障检测、副本/主从切换、幂等、恢复与可用性目标，但不生成不存在的追问。

<details data-knowledge-key="redis-cache">
<summary>（5）腾讯复试：实习难点、缓解热 Key 如何解决？</summary>
</details>

<p>先定位是读流量集中、数据过大、写入竞争还是单分片资源饱和。读热点可评估进程内缓存、请求合并、只读副本或受控复制，写热点则要重新审视数据模型与原子更新边界。每种办法都带来一致性、失效或合并成本；增加分片不能自动拆开单个 Key 的工作量，也不能保证把热点彻底消除。</p>

<details data-knowledge-key="redis-cache">
<summary>（6）腾讯复试：已有本地缓存，分布式缓存意义是什么？</summary>
</details>

<p>本地缓存减少单进程内的重复访问，分布式缓存可以在多实例间共享数据并减轻权威存储压力，但它们不是强一致副本。先说明可容忍陈旧时间和数据权威，再设计版本、TTL、失效传播与失败恢复。日志订阅的低延迟不能等同于同步保证，异步更新、旧值回填和节点失联都需要明确处理。</p>

<details data-knowledge-key="redis-cache">
<summary>（7）腾讯复试：如何保证本地和分布式缓存的一致性？</summary>
</details>

权威数据提交后传播版本或失效，结合可接受陈旧窗口、TTL和错误回填防护；Canal/binlog 订阅是异步链路，毫秒级观测不证明绝对一致。进程内缓存需各实例失效或版本验证。

<details data-knowledge-key="redis-cache">
<summary>（8）腾讯复试：先更新DB再删缓存，大量流量达到DB怎么办？</summary>
</details>

<p>可在明确的范围内合并同一 Key 的回源请求，用有界等待、限流、预热或允许的陈旧值降低冲击。进程内锁只能合并本进程的请求；跨实例协调另有租约、失效与持有者身份问题，不能声称一个本地锁解决全局并发。数据库容量仍是硬约束，回填失败、慢请求和重试需要共同的预算与监控。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）腾讯复试：朋友圈获取关注人的帖子并按时间排序。</summary>
<p>关联知识点待核实。</p>
</details>

先澄清关注集合大小、分页与可见权限。可在小规模按作者时间索引查询后多路归并，规模大比较写扩散/读扩散和热点用户混合模式；游标用时间+唯一ID稳定排序，过滤删除和权限变更。

<details data-binding-status="pending_semantic_verification">
<summary>（10）腾讯复试：项目流程介绍。</summary>
<p>关联知识点待核实。</p>
</details>

原帖只记介绍项目，未给具体需求；按本人真实链路、异常和验证描述，不猜项目结构。

<details data-binding-status="pending_semantic_verification">
<summary>（11）腾讯复试：自己的优点是什么？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际特点举真实行动和结果，原帖记回答自律，无具体例子。

<details data-knowledge-key="redis-cache">
<summary>（12）腾讯加面：为何加入本地缓存仍不能缓解热 Key？</summary>
</details>

<p>缓存可能尚未预热、命中率不足、容量过小或同时过期，也可能只是把读热点移成写入与失效热点。分别看每层命中、回源、Key 分布和资源使用，再选择 TTL 扰动、刷新、单飞合并或数据模型调整。过期策略必须与业务允许的陈旧窗口一致，不能以长期保留旧值换取表面命中率。</p>

<details data-knowledge-key="redis-cache">
<summary>（13）腾讯加面：本地缓存过期策略。</summary>
</details>

按权威数据、允许陈旧时长和访问模式选择 after-write/after-access、容量淘汰及主动失效；TTL不是强一致保证。观测命中率、回源、热点、过期批量和旧值回填风险。

<details data-binding-status="pending_semantic_verification">
<summary>（14）腾讯加面：JDK 升级前如何排查？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先保留可复现负载和运行基线，关联接口延迟、CPU、分配速率、堆使用及 GC 日志，区分内存泄漏、分配压力、停顿和其他依赖等待。确认瓶颈后，再在相同条件下比较候选 JDK 与配置的正确性、性能和回退能力。升级版本不是根因分析的替代，原帖也没有给出实际版本或测量结果。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（15）腾讯加面：库存扣减与回滚是否出现 Redis/MySQL 不一致、超卖或少卖？</summary>
</details>

<p>先确定最终库存与订单事实由谁负责，用权威存储中的条件更新或事务保证不变量，并用业务幂等键约束重复扣减和补偿。Redis 预扣只能在明确的协议下参与准入，缓存与数据库不会因为各自操作原子就自动组成一个事务。提交结果不确定时先查证，再重试或补偿；回滚和对账也要记录状态并能幂等恢复。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）腾讯加面：手撕两道题（名称和条件未披露）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文只提到 Hot100 和另一道手撕，没有给出算法名称与题面。这里保留待补，不猜成任何具体算法题，不据此建立知识关联或热度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）腾讯一面：选印象深刻实习、介绍收益、是否上线、为何没衡量。</summary>
<p>关联知识点待核实。</p>
</details>

说明本人真实需求、上线状态、具体收益假设、测量口径和验证证据。没有量化结果诚实说明，不为作者补数字。

<details data-binding-status="pending_semantic_verification">
<summary>（18）腾讯一面：HTTP4 何时出，HTTP3 呢？</summary>
<p>关联知识点待核实。</p>
</details>

区分已发布标准与设想/草案，不能臆测未来版本时间；HTTP/3 在 QUIC 上承载 HTTP 语义，可减少跨流的传输层队头阻塞并改善连接迁移、握手，单流及拥塞仍有约束。

<details data-binding-status="pending_semantic_verification">
<summary>（19）腾讯一面：扣减重复消费。</summary>
<p>关联知识点待核实。</p>
</details>

每笔业务用稳定幂等键、唯一约束或幂等事务，业务写入和去重状态原子保存；成功后确认消息，未知结果先查权威交易，不能靠重试和消息ACK保证外部恰好一次。

<details data-binding-status="pending_semantic_verification">
<summary>（20）腾讯一面：虚拟线程。</summary>
<p>关联知识点待核实。</p>
</details>

JDK 21 正式提供虚拟线程，运行时将其调度到载体线程，适合大量阻塞I/O；不提升CPU密集计算的并行度，需要对数据库连接等稀缺资源保留容量限制，固定版本验证阻塞与锁开销。

<details data-binding-status="pending_semantic_verification">
<summary>（21）腾讯一面：MySQL 死锁。</summary>
<p>关联知识点待核实。</p>
</details>

不同事务以相反顺序持锁并等待可形成环；数据库检测/超时会回滚受害事务，应用需有限重试事务、保持锁顺序和短事务，并用死锁日志/锁等待证据定位。

<details data-binding-status="pending_semantic_verification">
<summary>（22）腾讯一面：主从。</summary>
<p>关联知识点待核实。</p>
</details>

原帖仅写主题，无具体问法；备面可解释复制延迟、读一致性、故障切换与数据丢失窗口，不能猜原面试问题。

<details data-binding-status="pending_semantic_verification">
<summary>（23）腾讯一面：大模型相关提问（具体内容待核）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文仅有零散的大模型提及，以及作者说自己没有介绍相关项目的片段，没有可确认的具体追问。因此本页不据此编写 Agent、RAG 或多模态问答，也不把这些术语计为考点频次。</p>

