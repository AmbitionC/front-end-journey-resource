## 手写题

快手 AI 全栈研发秋招一面。先做一道二叉树题，再围绕实习聊分布式锁、异步线程池和 AI 编码。记录没有写面试日期。短答是编辑练习，涉及公司组件和参数的地方只给分析方法。

<details data-binding-status="pending_semantic_verification">
<summary>（1）从先序遍历还原二叉树，原文标为 hard。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看输入有没有深度或空节点标记。只有节点值时，根后面跟一个孩子，它是左孩子还是右孩子都可能，无法唯一还原。如果给了完整的空节点标记，就按先序读，遇空直接返回，否则建节点再依次递归读左右子树。</p>

## 实习里的分布式锁与异步线程池

<details data-knowledge-key="redis-distributed-lock">
<summary>（2）实习里的分布式锁怎么设计？</summary>
</details>
<p>先找出多个请求不能同时修改的资源。如果用 Redis，可以用带过期时间的条件写入抢锁，每次申请带唯一标记，释放时原子地核对标记再删除。任务可能跑过租期，所以实际写入还得能识别过期的持有者。</p>

延伸阅读：[Redis 分布式锁](../../../knowledge/backend/database/redis-distributed-lock.md)

<details data-knowledge-key="java-thread-pool">
<summary>（3）异步线程池怎么设计？</summary>
</details>
<p>先把耗时差异很大的任务分开，分别限制工作线程数和等待队列的大小。要提前约定队列满了怎么办、失败时怎么通知调用方。提交成功的任务可能还在排队，调用方需要能查询状态或拿到完成通知。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（4）分布式锁的 Key 和 TTL 怎么设计？</summary>
</details>
<p>Key 要让争同一份资源的人拿到同一把锁，比如按租户和资源编号组合。TTL 要兼顾正常处理耗时和进程宕机后能等多久。长任务可以续期，但续期前要确认自己还是持有者。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）锁用的是开源组件，还是公司内部封装的组件？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明应用直接调的是哪一层，再看内部封装是否还依赖开源库。举一个加锁调用，分清超时、续期、释放和监控分别由哪层负责。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）了解公司内部锁组件的底层实现吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以挑一个确认过的行为讲到底，比如加锁和设置过期时间是否一次完成，解锁会不会误删后来者的锁。只看过调用接口时，就把能确认的语义和还没看过的底层实现分开。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（7）如果用 Redisson，业务还没做完锁就过期了，怎么处理？</summary>
</details>
<p>先看获取锁时有没有显式指定固定租期。耗时波动大时，可以选支持看门狗续期的获取方式。进程长暂停或网络中断仍可能让续期失败，丢锁后要停止后续操作，已经发出的写入也要靠资源端版本检查防止覆盖新结果。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（8）不设置过期时间，Redisson 会怎么处理？</summary>
</details>
<p>以启用看门狗的 RLock 为例，不传固定租期时，锁仍然有到期时间。客户端持有锁且能正常续期时，会周期性延长租约。进程退出、续期停止后，锁最终会过期，具体时长看版本和配置。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（9）Redis 主从复制期间宕机丢锁，原主节点重启后降为从节点，怎么办？</summary>
</details>
<p>锁没复制过去就切主，新主可能把它交给另一客户端。旧主重启后要跟新主同步，原持有者不能凭旧锁继续写。为防迟到的写入覆盖结果，可以用可靠的协调服务按授锁顺序发递增序号，资源端原子校验并拒绝落后的序号，结果不明时再对账。还要在权威写入端登记当前授权令牌及有效期，原子拒绝已过期的旧持有者；只比较历史上已见过的序号仍会漏掉新令牌尚未到达时的过期写。</p>

## 线程池、上下文与任务恢复

<details data-knowledge-key="java-thread-pool">
<summary>（10）线程池的工作流程是怎样的？</summary>
</details>
<p>用 ThreadPoolExecutor 举例，正常运行时线程数少于核心数，先尝试建线程。达到核心数后先排队，放不下才尝试扩到最大线程数。还接不下或池已经关闭，就走拒绝策略，入队后也要复查池状态。</p>

延伸阅读：[Java 线程池](../../../knowledge/backend/java/java-thread-pool.md)

<details data-knowledge-key="java-thread-pool">
<summary>（11）异步线程池的参数怎么设计？</summary>
</details>
<p>先量任务到达速度、实际运行时间和阻塞时间，估算同时要处理多少任务。再看 CPU 配额、连接数和允许排队多久，给核心数、上限和队列定一组起始值。逐步加压，看尾延迟和拒绝率在哪个点开始上升。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）业务的 QPS 如何？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说统计的是哪个接口、单实例还是整个服务，再给同一时间窗口内的平均和峰值。线程池还要单独统计每秒提交多少个任务，因为一个请求可能拆出多个任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）属于 I/O 密集型还是 CPU 密集型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把每个任务的 CPU 时间和实际经过的时间放在一起看，再查线程在等什么。大部分时间在等网络或磁盘更偏 I/O 密集，持续占用计算资源更偏 CPU 密集。等锁也会让 CPU 占比低，所以还得看调用栈。</p>

<details data-knowledge-key="java-thread-local">
<summary>（14）线程池怎么透传上下文？</summary>
</details>
<p>提交任务时先取一份必要的上下文，比如请求跟踪号。可以显式当参数传过去，也可以把任务包装起来，开始执行时再绑定到工作线程。普通 ThreadLocal 只跟当前线程走，线程池复用旧线程时不能指望它自动拿到本次请求的数据。InheritableThreadLocal 只在创建子线程等特定时机继承，不保证线程池每次提交时复制当前上下文。</p>

延伸阅读：[ThreadLocal](../../../knowledge/backend/java/java-thread-local.md)

<details data-knowledge-key="java-thread-local">
<summary>（15）透传后要做什么，才能避免上下文串到下个任务？</summary>
</details>
<p>绑定前先记住工作线程原来有没有值。把恢复逻辑放进 finally，原来没有就 remove，有外层值就恢复原值。这样即使任务抛异常，后面复用这条线程的请求也不会沿用这次的身份。</p>

<details data-knowledge-key="async-job-queue">
<summary>（16）异步线程池处理任务期间服务宕机了，任务怎么办？</summary>
</details>
<p>只在内存里排队的任务可能直接丢失。需要恢复时，先把任务和唯一编号持久化，再交给工作线程处理。重启后认领未完成的任务，已经发过外部请求却没拿到回执的先查结果，再决定是否安全重试。业务结果持久提交后才确认该任务完成，避免先确认进度却丢失实际写入。</p>

延伸阅读：[异步任务](../../../knowledge/backend/api/async-job-queue.md)

<details data-binding-status="pending_semantic_verification">
<summary>（17）图片异步转存有哪些状态流转？每种状态怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种做法是先记待处理，领到任务后改成转存中，校验目标文件无误再记成功。临时故障可以限次重试，无法重试或次数用完就标记失败并记下原因。上传超时先标记为结果待确认，按目标标识查文件是否写好，避免重复上传。</p>

## AI 编码

<details data-knowledge-key="agent-coding">
<summary>（18）使用 AI 编码的工作流是怎样的？</summary>
</details>
<p>先明确要改变的行为和不能破坏的功能，让 AI 读相关代码和测试，提出一个小范围方案。确认后再改，跑目标测试和相关回归，最后自己检查代码差异，说明哪些路径还没验证。</p>

延伸阅读：[Coding Agent](../../../knowledge/llm/agent/agent-coding.md)

<details data-knowledge-key="context-engineering">
<summary>（19）AI 编码时，团队怎么沉淀业务背景和改动内容？</summary>
</details>
<p>长期不变的业务术语、接口约定和限制，可以写进随仓库维护的说明。本次为什么改、动了哪些地方、怎么验证，放进对应的变更记录。下次让 AI 按任务读取相关版本，先核对约定是否还有效，再引用到当前改动里。</p>

延伸阅读：[上下文工程](../../../knowledge/llm/agent/context-engineering.md)
