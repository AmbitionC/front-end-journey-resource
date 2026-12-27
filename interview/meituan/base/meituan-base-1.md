## 自我介绍与实习

这份小象超市后端一面的记录按实习、项目、算法、闲聊和反问分组。开场和各组问题在这里连续编号。短答供练习，最后三项单独注明记录中的回应。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己的专业和最近投入最多的一项工作，再挑一个亲手实现的功能，讲清它解决了什么问题。介绍控制在对方能接着追问的范围里。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你现在是在腾讯实习吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说明现在是否在实习、实习是否已经结束。能公开的部分可以补一句所在方向和负责的工作，避免把之前的经历说成当前状态。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）将来会怎么选 offer？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先排出自己最在意的两三项条件，比如工作内容、成长机会和城市，再说明这些条件冲突时怎么取舍。还没拿到具体方案，也可以只谈选择标准。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么你这个专业会选择互联网工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一次课程、实习或项目经历讲起，说明自己喜欢解决哪类问题，专业训练里哪些方法用得上。再说为后端工作补过什么，拿一个实际做过的任务来说明。</p>

## 项目与后端基础

<details data-binding-status="pending_semantic_verification">
<summary>（5）CSS 匹配缓存怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认 CSS 在项目里指什么、缓存的是匹配结果还是最终样式。如果指选择器匹配，除了元素的类名和属性，祖先关系、交互状态和规则版本也可能影响命中。只复用依赖没变的结果，跟踪不全就重新匹配。</p>

<details data-knowledge-key="os-virtual-memory">
<summary>（6）什么是 Copy-On-Write？</summary>
</details>
<p>写时复制让多个使用者先共享数据，需要独立修改时才复制。比如进程 fork 后，父子进程的私有内存可以暂时映射到同一个物理页。一方要写时可能触发缺页异常，由内核准备私有可写页，另一方仍看到原内容。写时复制延迟了复制，但并不自动保证多个使用者对可变共享对象的并发修改安全，仍需看具体同步协议。</p>

延伸阅读：[内存、虚拟内存与分页](../../../knowledge/cs/os/os-virtual-memory.md)

<details data-knowledge-key="agent-concurrency">
<summary>（7）AI 项目怎么应对高并发？</summary>
</details>
<p>先测是模型配额、计算资源还是下游连接先用完。按瓶颈限制同时执行的请求数，入口做限流，排队长度和等待时间都设上限。压测时一起看吞吐、尾延迟和拒绝率，过载就及时降级或拒绝。</p>

延伸阅读：[并发控制、资源隔离与公平调度](../../../knowledge/llm/production/agent-concurrency.md)

<details data-knowledge-key="java-thread-pool">
<summary>（8）设计线程池时要注意什么？</summary>
</details>
<p>先看任务主要占用 CPU 还是等待 I/O，再结合下游容量定并发和队列上限。以 Java 的 ThreadPoolExecutor 为例，通常先补核心线程，再尝试入队，队满才继续扩容。到上限后怎么拒绝、关闭时怎么收尾，也要提前设计。</p>

延伸阅读：[Java线程池：容量、排队与拒绝](../../../knowledge/backend/java/java-thread-pool.md)

<details data-knowledge-key="os-thread-sync">
<summary>（9）什么时候用锁，什么时候可以不用？</summary>
</details>
<p>多个线程要一起修改共享状态，而且中间状态不能让别的线程看到时，可以用同一把锁保护整个操作。数据不可变、只归一个线程所有，或者单次原子操作就能满足要求时，可以省掉这把锁。</p>

延伸阅读：[锁、信号量与并发同步](../../../knowledge/cs/os/os-thread-sync.md)

<details data-knowledge-key="os-thread-sync">
<summary>（10）什么是原子变量？</summary>
</details>
<p>它提供不可拆开的操作，比如原子计数器的一次自增。两次单独的原子读写拼起来，仍可能被别的线程插进来。要做“余额足够才扣减”，得用条件更新或锁把判断和修改放在一起。volatile 保证的是相应可见性和有序性，不把 count++ 这种复合操作变成原子的读改写。</p>

<details data-knowledge-key="database-models">
<summary>（11）数据库的表结构怎么设计？</summary>
</details>
<p>先写出业务里要保存的事实和常用查询，再定主键、关联关系、字段类型和唯一约束。比如一张订单有多条明细，就可以分开存订单和明细，用订单 ID 关联。索引要结合实际过滤和排序条件来选。</p>

延伸阅读：[数据库数据模型：查询、约束与选择](../../../knowledge/backend/db/database-models.md)

<details data-knowledge-key="async-job-queue">
<summary>（12）怎么保证消息顺序？</summary>
</details>
<p>先确定是全局有序，还是只要求同一订单有序。后者可以由源头给同一订单的事件编号，按订单 ID 路由到同一分区，串行处理到提交。遇到重投先去重，序号有缺口就先补齐，不能让后面的状态先落库。这种保序一般只限同一分区或同一实体，不意味着多个分区间存在统一全局顺序。</p>

延伸阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)

<details data-knowledge-key="db-sharding">
<summary>（13）数据量大了怎么办？</summary>
</details>
<p>我会先区分存不下、查得慢还是写不动。读慢先看执行计划和索引，历史数据很少查就考虑归档。确认单节点容量或写入已经到上限，再按访问模式选分片键，提前评估热点和跨片查询。</p>

延伸阅读：[分库分表、读写分离与扩展](../../../knowledge/backend/database/db-sharding.md)

<details data-knowledge-key="mysql-index">
<summary>（14）索引什么时候会失效？</summary>
</details>
<p>以普通 B 树索引为例，对列做函数运算，或者用前导通配符查文本，都可能让索引难以直接定位范围。即使能定位，命中大半张表时优化器也可能选择扫表。要结合实际 SQL 和执行计划区分这两种情况。隐式类型转换、联合索引前导列与统计信息也会影响选择，不能把某种语法简单认定为必然全表扫描。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)

<details data-knowledge-key="async-job-queue">
<summary>（15）为什么用 MQ？</summary>
</details>
<p>像通知这类不必让用户等的任务，可以放进队列，让主流程先返回。队列还能缓冲短时突发流量。代价是结果会延后、消息可能重复，如果长期进得比出得快，仍要限流或增加处理能力。</p>

<details data-knowledge-key="async-job-queue">
<summary>（16）怎么防止消息丢失？</summary>
</details>
<p>业务变更和待发送记录可以在同一事务里落库，投递时检查路由和发布确认。队列端按允许的故障范围配置持久化和副本，消费端在业务和去重记录一起提交后再确认。确认丢了可能重投，还得靠幂等和对账补偿。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（17）MVCC 的原理是什么？</summary>
</details>
<p>以 InnoDB 为例，一致性读用 ReadView 判断记录版本是否可见，必要时沿 undo 链找旧版本。读已提交通常每次一致性读都建新视图，可重复读通常沿用首次一致性读的视图。自己的修改可见，加锁读和写另按锁规则处理。</p>

延伸阅读：[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)

## 算法

<details data-binding-status="pending_semantic_verification">
<summary>（18）手写 LeetCode「K 个一组翻转链表」。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 K 是正数，以及末尾不足 K 个节点时怎么处理。若约定尾段保持原样，就先向后找到第 K 个节点，记下下一组的起点，反转当前组再接回前后两段。每个节点只走常数次，总时间 O(n)，迭代做法只需 O(1) 额外空间。</p>

## 闲聊

<details data-binding-status="pending_semantic_verification">
<summary>（19）能接受去北京或上海工作吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以分别说明两个城市是否能接受、有没有优先顺序。如果需要搬迁，就把最早能到岗的时间和还没确定的条件一起说清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）能接受写 Java 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己的意愿，再讲实际用 Java 做过什么。如果主要用别的语言，可以说明哪些后端经验能迁移、哪些框架和工具还要补。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）交流对 AI 焦虑的看法。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己具体担心的变化，再挑一项日常工作去验证。比如让工具生成测试，自己检查它漏了哪些边界，这样比较容易判断接下来该补哪项能力。</p>

## 候选人反问

这里只保留当时记下的回应要点，没有更多部门实现细节。

<details data-binding-status="pending_semantic_verification">
<summary>（22）部门业务上主要有哪些技术挑战？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录中提到两项挑战，一项是高并发，另一项是资金安全。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）有没有着手做 AI 应用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>当时提到的方向有发票识别和小助手，没有说明各自的上线进度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）怎么看 AI 时代的学习路径？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里的建议是不用过分焦虑，跟进技术趋势。</p>
