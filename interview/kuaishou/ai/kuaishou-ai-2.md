## 自我介绍、实习与项目

快手 AI 应用开发秋招一面，约 50 分钟。原记录没写面试日期，问题按当时的顺序列出。下面的短答是编辑整理的练习思路，实习内容和项目数据要按自己的真实经历来讲。

<details data-binding-status="pending_semantic_verification">
<summary>（1）用约 3 分钟做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用几句话说清自己的方向，留出大部分时间讲一段和岗位有关的经历。挑一个亲手做过的功能，说清它解决了什么问题、自己负责哪一步、怎么知道它能用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）聊聊实习情况。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿着一次真实交付来讲，从接到什么需求说到怎么验收。团队已经有的能力、自己写的部分和需要别人配合的地方分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）选一个你最熟悉的项目介绍一下。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从用户的一次操作讲起，顺着请求走过的模块，解释数据怎么进来、结果怎么回去。再停在自己最熟悉的一段，讲清当时做过哪项选择，换一种做法会有什么代价。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么需要做这个功能？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说没有它的时候用户得怎么做，最费时间或最容易出错的是哪一步。再讲新功能具体改变了什么，最后拿同一种任务对比前后的操作步骤或出错情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）这个功能的难点有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个能复现的现象，交代为什么常规做法解决不了。比如请求一多就变慢，可以沿着排队时间、执行时间和下游耗时找出瓶颈，再看改动后同样负载下哪一段缩短了。</p>

## 线程池和内存

记录提到围绕这个功能问了七八个问题，具体追问没有全部写下。

<details data-binding-status="pending_semantic_verification">
<summary>（6）只从技术层面讲，线程池怎么配置？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 Java 的 ThreadPoolExecutor 为例，先定核心线程数、最大线程数和队列容量。通常先补到核心数，再尝试排队，队列放不下才继续增加线程，到上限还接不下就走拒绝策略。还要设好空闲回收时间，用线程工厂统一创建和命名线程。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）使用这些线程池要注意什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先限制排队长度，否则任务和它们引用的数据会一直占着内存。再检查任务超时、被拒绝或抛异常时，调用方能不能拿到结果。还要防止工作线程都在等同一个池里排队的子任务，导致谁也跑不下去。还要监控活跃线程数、队列深度、等待时长和拒绝计数，必要时隔离不同任务并传播取消信号。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）为什么不用现成的线程池？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看现成实现的默认行为。比如 Java 的 newFixedThreadPool 用近乎无界的队列，任务长期积压就可能耗尽内存。遇到这种情况，我会先给标准执行器配有界队列和拒绝策略，只有调度或隔离要求仍然满足不了时才考虑自己实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）自定义线程池时，参考过这些现成实现吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际看过的代码回答。比如参考过 ThreadPoolExecutor，就可以选一个细节讲，任务刚排进队列时线程池可能已被关闭，所以还得复查状态，必要时把任务移出并拒绝。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）你的线程池里，线程是怎么设置的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先交代线程数量、命名和空闲回收规则。做计算的任务从可用核数附近试起，等待多的任务可以逐步增加并发，但要看下游连接上限。压测时一起看吞吐、排队时间和上下文切换，再决定取值。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）什么情况下会导致 OOM？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如任务一直进队却来不及执行，堆里的对象就可能越积越多。也可能是直接内存、元空间不足，或者新线程需要的本地资源不够。先看报错指向哪类资源，再对照对象保留情况、线程数和进程内存排查。堆问题可结合 GC 日志、Heap Dump 和分配速率定位；若怀疑本地内存，结合线程栈及支持的 Native Memory Tracking 检查。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）讲一下 Java 内存模型。</summary>
<p>关联知识点待核实。</p>
</details>
<p>Java 内存模型用 happens-before 等规则约束线程之间的可见性和操作顺序。比如一个线程释放锁前的写入，对随后拿到同一把锁的线程可见。volatile 能保证相应的可见性和顺序，但多个线程同时做自增仍可能丢更新。JMM 讨论跨线程读写的可见性、原子性和有序性，与 JVM 堆、栈等内存区域划分不是一回事。</p>

## 区间计数

<details data-binding-status="pending_semantic_verification">
<summary>（13）给出多个区间，计算不重叠区间的个数。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清是最多能选多少个互不重叠的区间，还是数出与其他区间都不相交的区间。求最多就按结束时间从早到晚选，每次挑能接在上一个后面的区间。求完全孤立就逐对检查，标出有交集的区间，最后数没标过的。两种做法都要先约定端点相接算不算重叠。</p>

## 反问

这里留了两句反问，没记下对方的回答。下面给出可以怎么问。

<details data-binding-status="pending_semantic_verification">
<summary>（14）今天的面试表现怎么样？还有哪些不足？</summary>
<p>关联知识点待核实。</p>
</details>
<p>今天从项目聊到线程池，您觉得哪一段我讲得还不够清楚？如果只选一个最值得改进的地方，您会建议我先补哪部分？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）校招生应该具备什么能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>您带校招生的时候，最看重新人能独立完成哪些事？比如接到第一个开发任务，做到什么程度才算达到了团队的要求？</p>
