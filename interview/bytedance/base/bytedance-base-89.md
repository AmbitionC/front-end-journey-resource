字节音视频技术方向一面，作者标题自述面试月份为 2026 年 9 月，实际题目以后台工程基础和项目追问为主。现场包含画架构、写 Go 锁 API、分析索引和讨论中位数算法；本文不补写开源项目、周活数字或缺失的表结构。短答是编辑整理的备考思路，不等同于作者现场作答；原帖仅记“反问”，没有具体内容。

<details data-binding-status="pending_semantic_verification"><summary>（1）请做自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原帖没有公开具体履历。保留这一环节，不补学校、个人身份或项目成绩。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）介绍一段实习：缓存是否全量，是否预热周活用户，周活是多少，遇到过哪些问题？</summary><p>关联知识点待核实。</p></details>
<p>需要作者真实项目的缓存覆盖范围、预热规则、周活统计口径和故障经历。原帖没有提供这些事实，也未说明使用哪种缓存产品，本题保持待补，不编技术栈或数字。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）介绍开源经历，并在画板画出架构。</summary><p>关联知识点待核实。</p></details>
<p>原帖没有说明开源仓库、本人贡献和实际架构。准备时应根据自己可核验的提交和系统链路说明，本页不替作者还原项目。</p>

<details data-knowledge-key="consistent-hashing"><summary>（4）一致性哈希如何实现，节点权重怎么配置？</summary></details>
<p>把键和节点 Token 放进固定哈希空间，以约定的后继规则决定归属；可用多个虚拟节点分散一个物理节点承担的区间，并按容量安排 Token 或权重。原帖提到“加权随机”和虚拟节点，二者不能直接等同：每次请求随机选节点与稳定的键归属解决的是不同问题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）再介绍一个开源需求，并在画板画出链路。</summary><p>关联知识点待核实。</p></details>
<p>原帖未记录需求、仓库和链路细节。保留现场画链路要求，不编出具体模块、调用或作者职责。</p>

<details data-knowledge-key="grpc-basics"><summary>（6）HTTP、HTTPS、gRPC 有什么区别，gRPC 的底层是 HTTP/2 吗？</summary></details>
<p>先分清层次：HTTP 定义应用层消息语义，HTTPS 为 HTTP 通信加入 TLS 保护，gRPC 提供基于服务契约的远程调用、编码与状态等机制。常见原生 gRPC 使用 HTTP/2，但不能把 RPC 抽象与承载协议当作互斥选项，也不能由此认为普通 HTTP JSON 客户端直接支持 gRPC。</p>

<details data-knowledge-key="java-nio-reactor"><summary>（7）Netty 的实现原理是什么？</summary></details>
<p>可以从 Reactor 与事件循环讲起：Channel 表达连接，EventLoop 处理所属连接的 I/O 与任务，ChannelPipeline 中的处理器完成协议与业务处理。以非阻塞读写、缓冲与背压处理部分消息，耗时工作应有界地移出 I/O 循环；具体 transport 与线程配置按版本和实现核实。</p>

<details data-knowledge-key="os-thread-sync"><summary>（8）Java 的并发模型是什么？</summary></details>
<p>先说明线程与任务的执行，再用 Java 内存模型解释共享状态的可见性和 happens-before。区分 synchronized、锁与原子操作承担的互斥及同步职责，线程池只负责调度与容量，不能自动保证业务线程安全；若讨论虚拟线程，还要交代目标 JDK 与阻塞场景。</p>

<details data-knowledge-key="os-process-thread"><summary>（9）Go、Java、C++ 在并发层面有哪些共性和不同？</summary></details>
<p>共性是执行单元、共享状态同步与任务生命周期都需要明确。比较时分别说明操作系统线程、Go goroutine 的运行时调度、Java 目标版本的线程机制与 C++ 线程或协程库，不能把语言协程、线程池和调度器视为同一机制，也不能仅凭语法宣称没有竞争。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）平时使用 Go 并发时，能举一个工作场景吗？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有记录作者的实际工作案例。保留问题待补，需要本人说明任务拆分、共享数据、并发上限、取消与验证依据，不替作者补写场景。</p>

<details data-knowledge-key="os-thread-sync"><summary>（11）Go 有哪些锁，对应 API 是什么，请在画板写一下。</summary></details>
<p>常用 sync.Mutex 的 Lock、Unlock 和 sync.RWMutex 的 RLock、RUnlock、Lock、Unlock；按受保护的不变量选择互斥或读写锁，并保证异常与退出路径释放。锁首次使用后不能复制，读锁不能直接升级成写锁；具体代码还需核对对象生命周期与 Go 的同步合同。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（12）简历写熟悉 MySQL，具体熟悉哪几方面？原帖列出 ACID、事务和索引。</summary></details>
<p>可以沿事务原子性、一致性、隔离性和持久性说明保证边界，再结合隔离级别、并发异常和索引解释真实实践。原帖只列出讨论方向，没有给出作者实现细节；备考说明应区分数据库机制与业务约束，不能把 ACID 当作所有并发问题的自动解法。</p>

<details data-knowledge-key="mysql-index"><summary>（13）MySQL 索引有哪些分类？</summary></details>
<p>先限定讨论的存储引擎与分类维度，再区分主键与二级索引、唯一与非唯一索引、单列与联合索引等。以 InnoDB 的聚簇主键与二级索引结构解释查询路径，避免把用途、约束和底层结构混成一张互斥列表。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）使用索引时遇到过什么问题？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有记录作者实际遇到的问题、执行计划或修复结果。保留个人经历问题待补，不把通用优化案例写成作者做过的事。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）给定表结构，分析一个主键索引和一个联合索引的结构（表定义待补）。</summary><p>关联知识点待核实。</p></details>
<p>原帖没有保留现场表定义、字段类型和联合索引列序。无法画出这一题的准确结构，保留主键与联合索引条件待补，不自行编表。</p>

<details data-knowledge-key="mysql-index"><summary>（16）请画出主键索引的数据结构。</summary></details>
<p>若限定 InnoDB，可沿 B+ 树的根、非叶子页与叶子页说明查找路径，叶子记录承载聚簇数据，非叶子页用于导航。实际键值和分裂状态取决于题设；原帖未给具体表，所以这里只提供通用结构思路。</p>

<details data-knowledge-key="mysql-index"><summary>（17）B 树和 B+ 树有什么区别？</summary></details>
<p>从内部节点是否保存数据记录、叶子是否按顺序链接，以及一次查找和范围扫描的路径解释区别。B+ 树把记录集中在叶子层，非叶子层可容纳更多导航项，有利于降低树高与顺序遍历；具体数据库页面布局仍要按实现说明。</p>

<details data-knowledge-key="mysql-index"><summary>（18）三层 B+ 树最多能存多少数据，如何计算？</summary></details>
<p>先确认三层是否包含根和叶子，再由页大小、内部键与指针开销估算扇出 f，由叶子记录开销估算每页记录数 r，理想满页近似为 f²r。原帖没有这些参数，不能给出固定行数；页头、槽位、变长记录和填充率会使实际容量不同。</p>

<details data-knowledge-key="algorithm-sorting"><summary>（19）给定数组求中位数：若采用快速排序，思路与时间复杂度是什么？</summary></details>
<p>先确认空数组与偶数长度的中位数约定。完整快速排序平均 O(n log n)、最坏 O(n²)，排序后按约定取中间位置；如果只求顺序统计量，可比较平均 O(n) 的选择算法，但不能把选择与完整排序的复杂度混为一谈。</p>

<details data-knowledge-key="algorithm-sorting"><summary>（20）快速排序有什么缺点，大量重复元素为什么可能使性能下降？</summary></details>
<p>最坏情况来自分区持续失衡，不只由输入是否有序决定；某些二路分区面对大量等值元素也可能退化。要结合实际分区实现分析，三路分区可把小于、等于和大于枢轴的区间分开，减少对等值区间的重复递归。</p>
