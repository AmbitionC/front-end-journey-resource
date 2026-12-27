## 自我介绍与 Java 基础

这场字节跳动秋招后端与 Agent 开发一面约 55 分钟，包含线上交流和在线编程。面试官先介绍团队，随后从开发语言问到数据库治理和直播间设计。以下按现场叙述整理，末尾清单里另外列出的追问单独放在最后。仅按可见文字整理，短答供练习，记录中的回答和澄清另有注明。

<details data-binding-status="pending_semantic_verification">
<summary>（1）用 1 到 2 分钟做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用一句话说清主要方向，再挑一段最相关的项目或实习讲。时间有限，重点放在自己负责的部分、做过的一次取舍和一项能验证的结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）主要使用哪门开发语言？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录中的回答是 Java。展开时可以再用一个自己写过的模块，说明这门语言用在了哪一步，以及出了问题时怎么排查。</p>

<details data-knowledge-key="java-value-semantics">
<summary>（3）简单介绍一下单例模式。</summary>
</details>
<p>单例让一个明确范围内的调用方共用一个实例，并限制外部随意创建。Java 可以把实例放在静态内部类里，利用类初始化来安全发布。不同类加载器可能各有一份实例，初始化安全也管不到后续的并发修改。</p>

<details data-knowledge-key="java-value-semantics">
<summary>（4）什么场景适合用单例模式？</summary>
</details>
<p>当一组调用方确实要共享同一个生命周期时，可以考虑单例，比如统一管理连接上限和关闭时机的连接池。用户、订单这类随请求变化的数据要放在各自的请求里，混在共享实例里容易串数据。</p>

<details data-knowledge-key="java-value-semantics">
<summary>（5）long 和 Long 用 == 与 equals() 比较，结果一样吗？</summary>
</details>
<p>两个 long 用 == 比数值，基本类型不能直接调 equals。两个 Long 用 == 比引用，用 equals 则要求对方也是同值的 Long。long 和 Long 用 == 会拆箱，如果包装值是 null 就会抛异常。</p>

## 消息、缓存与事务

<details data-knowledge-key="async-job-queue">
<summary>（6）RabbitMQ 怎么避免消息丢失？</summary>
</details>
<p>发布端等确认，也要处理路由失败，比如开启 mandatory 后接住退回的消息。需要跨重启保留时，要配持久队列和持久消息，再按故障范围考虑副本。消费端处理完再确认，重发和重投都要能去重。</p>

<details data-knowledge-key="async-job-queue">
<summary>（7）消费者应该什么时候发 ACK？</summary>
</details>
<p>手动确认时，先把业务结果和去重记录可靠地提交，再发 ACK。先确认再处理，中间崩溃就可能漏掉任务。提交后如果 ACK 丢了，消息可能重投，这时要能识别已经做完的操作。</p>

<details data-knowledge-key="redis-cache">
<summary>（8）怎么解决缓存穿透？</summary>
</details>
<p>先拦明显无效的请求。对反复查询却确实不存在的键，可以短时缓存空结果，新数据写入时及时失效。若用布隆过滤器挡住大量随机查询，要先确认合法集合装载完整、新增数据也已同步，否则可能挡住真实请求。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（9）MySQL 的行锁和表锁有什么区别？分别在什么情况下触发？</summary>
</details>
<p>InnoDB 更新或锁定读时，按访问路径锁索引记录，间隙是否加锁还看查询条件和隔离级别。显式请求整表写锁会限制其他会话访问。行锁前的表级意向锁只表明意图，锁住大量记录也不等于自动升级成表锁。普通一致性读与锁定读的规则不同，也不能把所有 SELECT 都当作加行锁。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（10）怎样理解和实现分布式事务？</summary>
</details>
<p>如果多个支持 XA 的资源要一起提交或回滚，可以用两阶段提交。协调者先让各分支准备，全部同意后记下提交决定，再通知各方提交。准备好的分支如果收不到决定，可能要等待恢复，不能光凭超时自行提交。协调故障需依赖持久化决议恢复；若采用消息或业务补偿方案，同样要说明可补偿边界、幂等和对账，并非跨系统普通本地事务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）从事务谈到 Redis 分布式锁，追问涉及执行状态、Lua 和 SET NX EX（只记了关键词）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认“执行状态”指哪个操作。SET 带上 NX 和 EX，能在键不存在时写入持有者标识并设置秒级有效期。释放时用 Lua 一次完成比对标识和删除，中间不会插入其他客户端的操作，但脚本报错不会自动回滚。</p>

## 共享数据库的性能问题

<details data-knowledge-key="database-performance-diagnosis">
<summary>（12）如果你是数据库负责人，整个库性能比较差，你会怎么优化？</summary>
</details>
<p>我会先看哪些业务在什么时间开始变慢，把请求量、尾延迟和错误率对到同一条时间线上。再看那段时间的语句量、锁等待、磁盘和各团队变更，先找能解释现象的原因。每次只改一个关键条件，用相同负载复测，提前定好回退条件。</p>

延伸阅读：[数据库整体性能诊断与共享实例治理](../../../knowledge/backend/database/database-performance-diagnosis.md)

<details data-knowledge-key="database-performance-diagnosis">
<summary>（13）除了慢 SQL 和机器问题，还能再扩展至少六个优化方向吗？</summary>
</details>
<p>我会看锁等待、连接池排队、网络往返次数、返回数据量、冷热数据分布和各团队的批任务排期。比如报表启动时在线请求变慢，就先对齐两边的负载曲线，再限速报表，观察在线延迟有没有恢复。</p>

<details data-knowledge-key="db-sharding">
<summary>（14）归档和分区都在治理大表，除此之外还有什么办法？</summary>
</details>
<p>先看压力是每行太宽，还是记录太多、写入集中。冷门大字段可以单独拆出去，单机写入撑不住再考虑按业务键把行分到不同节点。分片前要检查热点、跨片查询和迁移成本。</p>

<details data-knowledge-key="db-sharding">
<summary>（15）数据库设计、表设计方面有哪些优化思路？</summary>
</details>
<p>先看哪些列经常一起读，哪些大列很少用。宽表可以试着拆出冷字段，频繁关联才能取到的小字段也可以适当冗余。拆表可能增加回查，冗余则要保证多处更新一致，得按实际读写负担取舍。</p>

<details data-knowledge-key="database-performance-diagnosis">
<summary>（16）先放下表设计，换一个方向，还能怎么优化？</summary>
</details>
<p>可以从调用方看起。一个页面如果先拿一批编号，再逐条查详情，就会产生很多网络往返。先统计每次请求触发了多少查询，再试有上限的批量读取，对比响应时间、返回字节数和数据库压力。若读成为主要瓶颈，还可评估只读副本、按负载隔离读写，需核对复制延迟、写后读一致性与容量代价。</p>

## 直播间点赞与 AI

<details data-binding-status="pending_semantic_verification">
<summary>（17）给直播 App 的每个直播间加点赞功能，点击后在左上角展示点赞总数。从前端到后端怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认能不能连续点。若允许累加，前端为每次点击生成事件编号，重试沿用原编号。后端校验身份和频率，在同一事务里去重并更新计数。按房间推送带版本的总数，前端只用新版本刷新左上角，重连时拉取最新值。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）候选人先确认，同一个用户能连续点赞吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录没有给出对方的答复。如果每人只能点一次，就按房间和用户去重。如果每次点击都计数，就要区别新的点击和同一次点击的重试，否则会漏算或多算。</p>

<details data-knowledge-key="llm-long-context">
<summary>（19）大模型的上下文窗口越大越好吗？为什么？</summary>
</details>
<p>窗口变大能装下更多材料，但关键信息放在不同位置，模型未必都能用好。实际送进去的内容越长，通常预填充越慢，推理缓存占用也越大。可以固定问题和证据，改变证据位置和干扰材料的数量，比较答对率与等待时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）一种知识组织方式与 Ontology 分别怎么理解，适合什么场景？（第一种名称待确认）</summary>
<p>关联知识点待核实。</p>
</details>
<p>Ontology 可以明确领域里的对象、关系和概念含义，适合多个系统需要统一理解同一业务对象的场景。另一种方式的名称要先确认，再按需要表达什么关系、怎样查询和怎样更新来比较。</p>

## 在线编程与候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（21）原地删除重复元素（记录不确定是否每个值最多留两次）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认输入是否有序、最多保留几次、要返回什么。假设有序且最多留两次，写入不足两个时直接保留，之后只在当前值和写入位置前两格的值不同时写入。这样一遍就能得到有效长度，无序时这条判断就不可靠。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）团队具体负责什么业务？需要重点补哪些能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>据记录，交流中提到了后端、AI 和数据处理，尤其是多种数据存储方式与批处理能力。可以顺着一项任务了解数据从哪里来、为什么要用不同存储、新人负责哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）这场面试表现如何，有什么改进建议？</summary>
<p>关联知识点待核实。</p>
</details>
<p>想请您挑一个我讲得还不够清楚的地方。比如前面的数据库题，如果再答一次，您觉得我最需要补哪一步分析？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）这个岗位的工作地点是在上海吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想确认一下，这个岗位日常办公的地点是否在上海？如果团队有多个办公地点，也想了解新人实际会在哪边工作。</p>

## 面试官收尾确认

<details data-binding-status="pending_semantic_verification">
<summary>（25）四月份参加过字节面试吗？当时走到了哪一步，为什么没有继续？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认有没有参加过，再按当时收到的通知说明流程进度。如果是自己选择暂停，就讲真实原因。如果只是没有后续消息，就把最后确认的节点说清楚，不猜招聘方的判断。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）目前还在那家公司实习吗？现在在哪个城市？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按面试当时的实际状态回答。若实习地点和目前所在城市不同，就分开说，已经结束的实习也不用按现在进行时介绍。</p>

## 汇总清单补记的追问

<details data-knowledge-key="redis-distributed-lock">
<summary>（27）为什么抢锁和设置过期时间不能简单分两条命令执行？</summary>
</details>
<p>如果第一条命令成功后进程崩溃，第二条还没设置过期时间，锁就可能一直占着。用一条 SET 同时带 NX 和 EX，拿到锁时有效期就设好了。租约过期后旧持有者仍可能继续写，关键资源还要检查版本。换主时关键资源写入端要原子登记并核对当前授权令牌或新的资源版本，连同租期拒绝旧持有者；只判断自己是否曾拿过锁不够。</p>

<details data-knowledge-key="database-performance-diagnosis">
<summary>（28）多个团队共用数据库时，怎么治理长事务和上线操作？</summary>
</details>
<p>先找出长事务的负责人、持锁情况和阻塞链，把等外部服务的时间移出事务。批处理只有在允许分段提交时才拆批。上线前检查 DDL 会不会等元数据锁，约好窗口、限速和停止条件，备好恢复方案。在线 DDL 也可能受到元数据锁影响，回退不一定没有代价，必须核验实际引擎和变更方式。</p>
