## 自我介绍与实习

2026 年 9 月，字节音视频技术 AI Agent 方向秋招一面。原文按 8 组记录，几次要在画板上讲架构、写接口或画索引。短答是编辑整理的练习思路，原文提到的现场讨论单独注明。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己的技术方向，挑一段最相关的实习或开源工作，讲清承担的任务和能验证的结果。可以准备一个当时有分歧的技术选择，方便展开细节。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一段实习经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先讲用户要完成什么事，再沿着一次请求说说自己改了哪一段。讲到性能优化，最好交代优化前的瓶颈、判断依据，以及改完怎么用同样的负载和指标复测。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）这里的缓存保存的是全量数据吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先界定全量指所有用户，还是一个用户的全部字段。可以比较同一时点的数据源和缓存，核对哪些键会写入、哪些按需加载、哪些可能过期或被淘汰。命中率高也不能证明已经存全了。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）会给周活跃用户预热缓存吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看预热名单实际怎么选。如果用上周活跃用户预测本周访问，可以先估容量，分批限速加载。再看这些键有多少真的被读到，预热时有没有把数据源压垮。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）周活跃用户有多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先交代统计的是自然周还是滚动七天，哪些行为算活跃，再按统一的用户标识去重计数。数值要能对应那段时间的报表，不能把七天的日活直接相加。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）实习时遇到过什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个真实问题，先说当时看到什么异常、怎么排除了其他原因。比如怀疑缓存预热引起高峰，就对齐预热批次、回源量和延迟曲线，再看调整批次后能不能复现。</p>

## 两段开源经历与画板任务

<details data-binding-status="pending_semantic_verification">
<summary>（7）讲讲开源经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一条实际参与的需求或问题单讲起，说明怎么复现、改了哪些代码、补了什么测试。提交过、正在评审和已经合并要分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）在飞书画板上画一下架构。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先画系统边界、入口和核心模块，在线上标出请求方向和传递的数据。再选一次调用走完整张图，指出状态存在哪里、哪一步失败会影响谁、自己负责哪一块。</p>

<details data-knowledge-key="consistent-hashing">
<summary>（9）一致性哈希怎么实现？</summary>
</details>
<p>把键和节点的多个位置映射到同一条哈希环上。查找时从键的位置顺时针找第一个节点位置，走到末尾就回到开头。新增一个位置时，原来落在它和前一个位置之间的那段键改归它管。</p>

<details data-knowledge-key="consistent-hashing">
<summary>（10）节点的权重怎么配置？</summary>
</details>
<p>记录里提到了加权随机和虚拟节点。按一致性哈希来做，可以给容量大的机器多分一些分散的虚拟节点，让各台机器实际分到的范围更接近预期比例。每次请求都重新加权抽签就不保证同一个键总落在同一台机器上，单个热点键还得另想办法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）再讲一个开源需求。</summary>
<p>关联知识点待核实。</p>
</details>
<p>换一个真实需求，先说原来的行为为什么不满足使用者，再指出这次改变了什么。可以拿修改前后同一个输入的结果作对照，再说明兼容性怎么验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）用画板画出这个需求的调用链路。</summary>
<p>关联知识点待核实。</p>
</details>
<p>从触发动作画起，用箭头依次标出谁调谁、传了哪些参数、结果怎么返回。如果中间有异步消息，再画出发出和消费的位置，指出失败后由谁重试。</p>

<details data-knowledge-key="grpc-basics">
<summary>（13）HTTP、HTTPS、gRPC 有什么区别？</summary>
</details>
<p>HTTP 规定请求方法、状态码等通信语义。HTTPS 给 HTTP 通信加上加密、完整性保护和身份验证。gRPC 提供远程调用接口，通常用服务定义生成客户端和服务端代码，消息常用 Protobuf 编码，也可以启用 TLS。</p>

<details data-knowledge-key="grpc-basics">
<summary>（14）gRPC 底层用的是 HTTP/2 吗？</summary>
</details>
<p>常见的原生 gRPC 用 HTTP/2 承载调用，一条连接可以并发跑多个流。客户端还得理解 gRPC 的消息分帧和调用状态，所以普通的 HTTP/2 客户端不会自动变成 gRPC 客户端。</p>

<details data-knowledge-key="java-nio-reactor">
<summary>（15）Netty 的实现原理是什么？</summary>
</details>
<p>以 Netty 4.1 的 NIO 模式为例，Channel 表示通道，注册到 EventLoop 后由它处理读写事件，事件再经过 Pipeline 里的处理器解码和处理。一个循环通常要管多个连接，所以耗时业务要交给有容量限制的线程池，避免拖慢其他连接。读写是非阻塞的，单次读可能只有部分消息，需要通过缓冲和协议解码处理，慢连接还要有限的发送队列和背压。</p>

## Java、Go 和 C++ 并发

<details data-knowledge-key="os-thread-sync">
<summary>（16）Java 的并发模型是什么？</summary>
</details>
<p>Java 可以让多个线程同时执行任务。线程共享对象时，得按 Java 内存模型建立可见性和顺序保证。比如一个线程释放锁后，后来拿到同一把锁的线程能看到之前的写入。只把计数器声明成 volatile，多个线程做自增仍可能丢更新。释放同一把锁再获得锁形成 happens-before；线程池只管理任务执行和容量，不自动保护共享业务数据。</p>

<details data-knowledge-key="os-process-thread">
<summary>（17）Go、Java 和 C++ 在并发上有哪些共性和差异？</summary>
</details>
<p>三者都要处理任务调度、共享数据和同步。Go 运行时把许多 goroutine 调度到一组系统线程上。Java 有平台线程，新版本也支持由运行时调度的虚拟线程。C++ 可以用标准线程，C++20 的协程提供挂起和恢复机制，具体在哪执行还得看调度安排。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）平时怎么用 Go 并发？举一个工作中的场景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果做过多个独立查询的汇总，可以讲怎么用 goroutine 并行查，再把结果交给一个地方合并。重点是同时最多跑几个、超时后怎么让查询退出，以及部分失败时还能不能返回结果。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（19）Go 有哪些锁？API 怎么用？在画板上写一下。</summary>
</details>
<p>先在共享对象里定义一把 sync.Mutex，记作 mu。函数里先调用 mu.Lock()，下一行写 defer mu.Unlock()。换成 sync.RWMutex，写入仍用这两个方法，读取则用 RLock() 和 RUnlock()。锁用过以后不要复制，也别拿着读锁直接申请写锁。</p>

## MySQL 与索引

<details data-knowledge-key="db-transaction-lock">
<summary>（20）简历上写熟悉 MySQL，具体熟悉哪几方面？</summary>
</details>
<p>记录里提到了 ACID、事务和索引。可以拿转账举例，解释怎样让扣款和入账一起提交或撤销，两个请求同时改余额时又怎么避免冲突。再挑一条熟悉的查询，说说索引怎么帮它缩小查找范围。</p>

<details data-knowledge-key="mysql-index">
<summary>（21）MySQL 索引有几种？</summary>
</details>
<p>先说按什么来分。以有主键的 InnoDB 表为例，按数据组织可以讲聚簇的主键索引和二级索引。按约束分唯一和非唯一，按列数分单列和联合，这几个维度可以重叠。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）用索引时遇到过什么问题吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一条实际排查过的慢查询，先说原本希望走哪个索引，再对着执行计划看用了哪些列、扫了多少行。改完要用相近的数据量和参数复测，还得看多维护一个索引增加了多少写入成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）现场给了表定义，有一个主键索引和一个联合索引。它们的结构是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>表定义没留下来。如果是 InnoDB，主键索引的叶子保存行记录。另一个联合二级索引按索引列的先后顺序排列，叶子还带有定位行用的主键值。要画出确切的键顺序，还得知道字段和索引定义。</p>

<details data-knowledge-key="mysql-index">
<summary>（24）画一下主键索引的数据结构。</summary>
</details>
<p>以 InnoDB 为例，先画 B+ 树的根页，标出用于选路的键和子页指针，再往下画到叶子页。叶子按主键顺序保存行记录，相邻叶子页用指针连起来。拿一个主键从根走到叶，就能说明怎么定位一行。</p>

<details data-knowledge-key="mysql-index">
<summary>（25）B 树和 B+ 树有什么区别？</summary>
</details>
<p>常见的 B 树模型在内部节点也能找到记录。B+ 树的内部节点主要用来指路，查完整记录要走到叶子。做范围查询时，可以从起点沿相邻叶子往后扫。同样大小的一页只存导航项，往往能指向更多子页。</p>

<details data-knowledge-key="mysql-index">
<summary>（26）三层 B+ 树最多能存多少数据？怎么算？</summary>
</details>
<p>假设根、中间页、叶子各算一层。用内部页可用空间和每个导航项的大小估算扇出 f，再用叶页可用空间和每条记录的大小估算每页条数 r。两层导航最多连到约 f² 个叶页，满页模型下约有 f² × r 条记录。没给页大小和记录宽度，就算不出固定行数。实际页还要扣掉页头、槽位及记录变长等开销，并考虑填充率，所以理想满页数不是实际表容量。</p>

## 数组中位数与快速排序

<details data-knowledge-key="algorithm-sorting">
<summary>（27）给一个数组，求中位数。</summary>
</details>
<p>先确认空数组怎么处理、偶数个元素时取哪个值。假设偶数时取均值，可以先按升序排列，奇数个取正中间，偶数个取中间两项的平均值。计算平均值时要避免整型相加溢出和整数除法截断。</p>

<details data-knowledge-key="algorithm-sorting">
<summary>（28）用快排怎么做？时间复杂度是多少？</summary>
</details>
<p>选一个基准值，把小的和大的分到两边，分别递归排好，再取中间位置。完整快排在随机选基准、分区能妥善处理相等值时，期望时间是 O(n log n)，连续分得很偏时最坏是 O(n²)。只求中位数还可以用快速选择，按目标位置只继续找相关的那一边。随机枢轴等条件下，快速选择平均 O(n)、最坏 O(n²)，与完整排序的复杂度不同。</p>

<details data-knowledge-key="algorithm-sorting">
<summary>（29）快排有什么缺点？大量重复元素为什么可能拖慢它？</summary>
</details>
<p>常见原地快排不稳定，分区太偏时递归也会很深。如果每次把等于基准的数都放在一边，全相等时一轮只排定一个数，工作量就会累积到平方级。三路划分把相等的一段一次放好，只递归处理小于和大于的部分。</p>

## 反问

原文最后记了反问，没写具体问答。
