线程池管理的是有限执行资源和待执行任务。线程数、队列容量与拒绝行为必须一起理解：接收任务不意味着立即运行，线程池创建成功也不证明系统能承受持续过载。本文讨论 JDK 21 的 ThreadPoolExecutor 平台线程池，不把这些策略直接当成虚拟线程执行器的模型。

## 七个参数怎样配合

corePoolSize 是核心线程数，maximumPoolSize 是最大线程数；keepAliveTime 与 unit 决定超出核心数的空闲线程保留多久。workQueue 保存等待任务，threadFactory 创建线程，handler 定义任务无法接纳时的拒绝行为。默认并不是构造时立即启动所有核心线程，核心线程空闲超时也需要另外配置。

这些参数不是独立旋钮。队列越长，突发流量越能暂时排队，但等待、内存和过期任务也越多；最大线程数再高，使用无界队列时也通常不会因为队列积压就扩大超过核心数。[JDK 21 的排队规则](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)明确说明了这个优先顺序。

## 提交任务的三个接纳阶段

在未关闭且正常运行的简化路径中，当前线程数少于核心数时先尝试创建线程；核心数已满足时先尝试入队；队列放不下才尝试在最大数内增加线程。都不能接纳，或者线程池已经关闭，则进入拒绝处理器。实现还会复核并发关闭等状态，所以不能把流程图当成没有竞争的原子步骤。

下图把提交、工作线程、等待队列和拒绝分开。注意 CallerRuns 最后的执行位置仍是提交线程，并没有凭空多出一个工作线程。

![ThreadPoolExecutor 接纳任务的三道判断：线程数小于核心数就新建核心线程；否则队列能放下就入队；队列满且线程数小于最大数才新建非核心线程；都不行或池已关闭进入拒绝处理器，CallerRuns 让提交线程自己执行](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-thread-pool-admission-v1.dark.png)
*图：从上往下三道判断，只有队列放满了才会扩到 max；全都接不住才走拒绝策略。*

教学推演：设 core=1、max=2、队列容量=1，并假设此前接纳的任务一直阻塞、没有线程退出。依次提交 A、B、C、D，A 启动核心线程，B 排队，C 因队列满而由第二个线程执行，D 才触发拒绝。这个条件化例子说明为什么 max=2 不代表前两项必然同时执行；真实完成顺序仍由任务与调度决定。

## 拒绝策略究竟承诺了什么

| 策略 | JDK 21 行为 | 需要明确的业务边界 |
|---|---|---|
| AbortPolicy | 抛 RejectedExecutionException | 调用方必须识别未接纳，决定失败、延后或降级 |
| CallerRunsPolicy | 未关闭时由调用 execute 的线程执行；关闭后丢弃 | 允许提交者同步变慢；不能误放到不应阻塞的事件线程 |
| DiscardPolicy | 静默丢弃 | 仅适用于明确可损失的任务，不能假装成功 |
| DiscardOldestPolicy | 未关闭时丢队首任务，再尝试 execute | 队首不一定是业务最可丢的；需处理被丢任务的等待者 |

CallerRuns 中的 caller 不是固定的 main 线程。如果请求处理线程提交耗时任务，它就同步承担这个耗时；如果事件循环线程提交，可能阻塞整个循环。它能降低生产者提交速度，却不能增加系统的处理能力，也不能保证关闭之后每项任务都完成。

静默丢弃尤其要小心 Future 等待：未运行的任务若也没有取消或失败通知，等待者可能一直等下去。“低优先级”也不等于可以不记失败，应先定义可损失契约。

## execute 与 submit：结果和失败怎样被观察

`execute(Runnable)` 返回 `void`，表达把任务交给执行器；`ExecutorService.submit` 接受 Runnable 或 Callable 并返回 Future，便于等待结果、观察失败和请求取消。`submit(Runnable)` 成功时 `get()` 得到 null，`submit(Runnable, result)` 成功时得到给定 result，`submit(Callable<T>)` 成功时得到 Callable 的返回值。[Java 21 ExecutorService](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html)规定了这三个入口，不是“execute 同步、submit 异步”的区分；执行位置还要看执行器及拒绝策略。

以本文的 ThreadPoolExecutor 为范围，JDK 21 从 AbstractExecutorService 继承的默认 `submit` 先用 `newTaskFor` 包装成 RunnableFuture，再调用 `execute`。默认包装使用 FutureTask；子类可以改写包装点，所以不能把默认实现推广为任意 ExecutorService 的内部结构。[AbstractExecutorService API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/AbstractExecutorService.html)与[OpenJDK 21 GA 源码](https://github.com/openjdk/jdk/blob/jdk-21-ga/src/java.base/share/classes/java/util/concurrent/AbstractExecutorService.java)展示了这条复用路径。

| 情况 | 在本文线程池中如何观察 |
|---|---|
| 普通 Runnable 经 execute 在工作线程中抛未捕获 RuntimeException/Error | 可在 afterExecute 的 Throwable 参数观察；异常逃出工作线程时还走线程的未捕获异常处理路径 |
| submit 的任务体失败 | 默认 FutureTask 保存失败，Future.get 以 ExecutionException 报告原因；不检查 Future 就可能漏报 |
| 提交时已关闭或饱和 | 两个入口都仍受拒绝协议约束，不能因拿到 Future 就推断任务一定运行 |

这里说的 execute 路径假设传入普通 Runnable，并由工作线程执行；若传入的本来就是 FutureTask，或拒绝策略改成 CallerRuns，异常路径须按实际包装与执行线程分析。`submit` 也不会自动把任务异常打印出来。ThreadPoolExecutor 文档特意说明：被 FutureTask 捕获的计算异常不会作为 `afterExecute` 的 Throwable 传入，若要统一记录，需要在任务完成后检查对应 Future，并处理失败、取消和中断。[Java 21 afterExecute](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html#afterExecute(java.lang.Runnable,java.lang.Throwable))

教学推演：`submit(() -> 42)` 的 Future 在成功后可给出 42；`submit` 的任务抛出异常时，调用方要在 `get` 的 ExecutionException 中查看 cause。实际代码还要设置等待期限、定义取消后的副作用边界，并在捕获 InterruptedException 时遵守上层中断合同。Future 的取消请求不是回滚事务的证明。

## 为什么核数加一不是答案

CPU 密集任务通常接近实际可用 CPU 并行度开始测量；“核数+1”最多是试图覆盖偶发等待的经验值，没有 JDK 保证。容器限额、其他线程负载、锁竞争、内存带宽与任务粒度都会改变最优点。I/O 阻塞较多时可以需要更多并发，但仍受连接池与下游容量限制。

固定任务和输入，观察排队、执行、尾延迟、CPU、拒绝与下游错误，再调一个参数。若输入长期快于处理，增加无界队列只把过载推迟；入口限流、有界等待、显式拒绝或容量规划更能说明完成语义。

## 拆分业务池：隔离什么，仍然共享什么

线程池拆分要先回答“哪类任务会互相拖慢”。例如，一类任务执行很短，另一类任务需要等待慢下游；若共用一个等待队列，后者积压可能延长前者的等待。按可解释的业务边界分配执行资源，是一种隔离候选方案。这个例子是教学假设，不表示某个来源项目采用了这些任务类型。

每个池都要定义线程上限、等待队列和拒绝协议，同时核对所有池的总资源预算。多个池仍共享进程 CPU、内存和部分下游连接，拆池不会凭空增加下游容量。应比较相同输入下的排队时间、执行时间、尾延迟、拒绝及下游错误；不能只凭池数量增加判断优化成功。[ThreadPoolExecutor 的容量与排队规则](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)是参数分析的起点，业务隔离效果还需实际测量。

## 分片上传怎样使用异步线程池

先画清数据路径：文件是先到应用服务器，再由 Java 任务上传分片，还是浏览器直接上传到对象存储。如果数据绕过应用服务器，自建 Java 线程池不会直接执行那些网络上传；应按实际 SDK、HTTP 客户端与调用路径解释执行位置。下面只讨论“服务端用阻塞调用上传分片”的教学方案，不代表某个项目已经这样实现。

每个任务处理一个明确的分片，携带上传会话、分片编号与数据范围，返回成功凭据或明确失败。为全服务设置线程和连接总预算，再限制单个文件的在途分片数；用有界队列限制等待。不能一次把整份大文件的所有分片内容都复制到内存、无限提交，随后只靠 maximumPoolSize 控制容量。排队任务也会持有数据或读取资源，内存预算必须连同队列一起估算。线程池的接纳与拒绝行为仍遵守 [ThreadPoolExecutor 合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)，分片数和线程数没有天然的一一对应关系。

可以使用一个有界的提交窗口，按完成结果补充任务。以下是协议伪代码，未在本环境运行 SDK 或上传测试：

```text
协调者在上传任务之外控制提交窗口，最多允许 W 个分片在途
  为窗口内每个分片提交任务，并登记分片编号与 Future
  在剩余总时间预算内收集完成结果，检查异常、取消和上传凭据
  一个分片完成后释放窗口名额，再提交后续分片
  拒绝、失败或超时：记录未完成项，按明确重试/恢复协议处理
只有全部预期分片确认成功，才请求存储服务完成上传并确认结果
```

`submit` 返回 Future 只提供等待与观察结果的入口，并不证明分片已上传成功；任务失败必须被收集，静默丢弃会破坏完成判定。等待者也不要占满同一个池的所有 worker，再等待只能由该池执行的分片任务，否则可能出现线程饥饿等待。[ExecutorService 的 Future 合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html)支持异步任务跟踪；“全部凭据齐备才合并”是这里根据业务完整性推导的协议。

超时或取消 Future 也不等于远端已撤销分片：请求可能已经成功，只是确认未到达。重试要核对对象存储对同一上传会话与分片编号的约定，恢复时以服务端已确认状态对账；具体分片 API、断点恢复与凭据格式应查所用存储产品及 SDK。验证应覆盖窗口上限、队列满、单片失败、重复重试、总期限和合并失败，避免只测试正常并发上传。

## RPC 有回调执行器，为什么仍需判断业务隔离

先分清网络传输线程、框架服务回调和业务任务在哪执行。“用了 RPC”不自动确定线程模型；是否另设业务池，要读具体框架、配置和实际等待关系。以当前 grpc-java `ServerBuilder` 文档为例，`executor(Executor)` 设置默认服务回调执行器，而 `directExecutor()` 直接在传输线程执行应用代码，并明确要求应用不得阻塞。这个例子说明配置会改变执行位置，不表示所有 RPC 都这样，也不表示来源项目使用 grpc-java。[grpc-java ServerBuilder 执行器契约](https://grpc.github.io/grpc-java/javadoc/io/grpc/ServerBuilder.html#executor(java.util.concurrent.Executor))

如果框架回调再提交到业务池，就多了一次调度与可能的排队。工程上需要把排队纳入同一请求的剩余时间预算，定义拒绝、取消和结果回传；不能让入口已经超时，后台任务仍无限积压。若回调同步等待另一个池的结果，还要检查池间依赖，尤其是有限线程都在等待只能由同一资源执行的后续工作。这些是由执行链推导出的设计检查，不是 JDK 或 RPC 自动提供的保证。

## “动态”有两种含义：改参数，或替换池

JDK 21 的 `ThreadPoolExecutor` 可以运行时修改核心数、最大数和空闲保留时间。减少核心数或最大数时，多余线程在随后空闲时退出，不会因设置调用返回就立刻杀掉正在执行的任务。参数仍须满足 `0 <= corePoolSize <= maximumPoolSize` 且最大数为正等约束；例如要把核心数提高到旧最大数以上，必须先扩大最大数。这是参数约束推导出的调整顺序，不是原子的批量配置事务。[JDK 21：setCorePoolSize 与 setMaximumPoolSize](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html#setCorePoolSize(int))

| 动态修改的对象 | 必须单独确认的边界 |
|---|---|
| 核心数、最大数、空闲时间 | 参数相互约束，已有任务继续执行，观察实际线程数 |
| 工作队列 | 标准线程池没有通用的队列容量在线调整接口；能力取决于实际队列实现 |
| 按业务创建或替换池 | 谁拥有池、最多多少个池、新旧路由如何交接、旧任务由谁收尾 |

按业务动态建池时，建议先为路由与提交设计明确的交接协议：准备新池及其预算，再切换新任务的去向，随后阻止继续向旧池提交，最后处理旧池已有任务。并发提交可能已经取得旧引用，单纯替换一个映射不构成完整交接；拒绝后是否重试、在哪个池重试，都要结合接纳结果与业务幂等性定义，不能盲目把同一任务复制到两个池。

## 释放旧池：发起关闭，等待结束，处理剩余任务

`shutdown()` 发起有序关闭：不再接纳新提交，已提交任务继续处理；它本身不等待结束。`awaitTermination` 在关闭请求之后有界等待，返回 `true` 才说明已终止；超时返回 `false`，等待线程也可能被中断。`isShutdown()` 为真不能替代 `isTerminated()`。[JDK 21：关闭与终止等待](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html#shutdown())

![线程池关闭：shutdown 后拒绝新任务、继续处理已接纳任务；shutdownNow 尝试中断运行中任务并返回队列中未开始的任务；两条路都要等任务实际结束，awaitTermination 返回 true 才算已终止](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-thread-pool-shutdown-v1.dark.png)
*图：shutdown 和 shutdownNow 都只是发起关闭，看右边的「已终止」要等任务真正结束。*

业务若决定调用 `shutdownNow()`，它会尝试中断正在执行的任务，并返回从队列移出的、尚未开始执行的任务；它仍不等待正在运行的任务结束。任务不响应中断时可能始终无法终止，因此不能写成“强制杀掉所有线程”。返回的任务、已经开始但结果未知的任务，以及仍在等待的调用方，需要按失败、取消或对账协议分别处理；把任务拿出来重新提交，也不能绕过副作用核验。[JDK 21：shutdownNow 的尽力而为边界](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html#shutdownNow())

最后确认所有权：grpc-java 文档明确，server 不接管调用方传入执行器的所有权，关闭仍由调用方负责；不能因服务停止就推断自建池自动回收。其他框架须查各自契约。线程池终止也只证明这一执行器中的任务已经结束，不证明所有外部副作用已回滚、连接已关闭或业务交接已验收。


## 面试口述与教学追问

可口述：ThreadPoolExecutor 先按核心数接任务，之后优先排队，队列满才尝试扩大到最大线程数；饱和或关闭进入拒绝策略。参数必须一起按工作负载和下游容量验证，CallerRuns 占用的是提交线程，不保证关闭时仍执行。

教学追问：max 很大但线程数不增长，先检查是否使用无界队列；若提交者是网络事件循环，解释 CallerRuns 为什么会放大尾延迟；若 D 被丢弃而调用方等待 Future，说明需要怎样的取消或失败通知。这些是教学条件变化，非新增面试官原题。

## 练一练

### 高频考点题 1：任务接纳顺序

ThreadPoolExecutor 正常运行、尚未关闭且核心线程数已经达到时，新提交的任务会先尝试怎样接纳？

- A. 先尝试放入队列，队列满了才扩线程
- B. 立即创建新线程，直到达到最大线程数
- C. 直接执行拒绝策略
- D. 交给提交任务的线程执行

**答案：A。** 顺序是：不足核心数先建线程，满了先入队，队列放不下才在最大数内加线程，都不行再拒绝。

### 高频考点题 2：无界队列

正常运行的 ThreadPoolExecutor 配置核心线程数为 5、最大线程数 50，使用能持续入队的无界队列，已有 5 个核心工作线程且未退出，过载时怎样接纳后续任务？

- A. 线程数会随着任务增多很快涨到最大值 50
- B. 超过核心数的任务会被直接拒绝
- C. 不因队列积压扩大到 50，接纳的等待任务进入队列
- D. 无界队列会自动限流提交方

**答案：C。** 队列永远放得下，就不会触发扩线程；长期过载时无界队列只是把问题推迟成内存和延迟问题。

### 高频考点题 3：CallerRunsPolicy

线程池尚未关闭，因容量饱和而触发 CallerRunsPolicy 时，被拒绝的任务由谁执行？

- A. 固定由 main 线程执行
- B. 线程池临时新建一个额外的工作线程执行
- C. 调用 execute 的提交线程
- D. 线程池中最空闲的那个线程

**答案：C。** 提交者同步变慢，能起到一定反压作用；但若提交者是事件循环线程，可能阻塞整个循环。线程池已经关闭时，CallerRunsPolicy 会丢弃该任务，不执行。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [美团小象超市后端一面：写时复制、并发与消息](../../../interview/meituan/base/meituan-base-1.md)
- [小红书产品工程师 Agent 一面：线程池与幻觉控制](../../../interview/redbook/ai/redbook-ai-9.md)
- [快手 AI 全栈一面：分布式锁、线程池与 AI 编码](../../../interview/kuaishou/ai/kuaishou-ai-20.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [字节一面：线程池、分布式锁与数字构造](../../../interview/bytedance/base/bytedance-base-58.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [字节后端实习一面：Agent 取舍、线程池与索引](../../../interview/bytedance/base/bytedance-base-78.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [蚂蚁暑期面经：线程池、数据来源与多 Agent 评测](../../../interview/antfin/ai/antfin-ai-14.md)
- [字节全栈：预请求、列表复用与 ThreadLocal](../../../interview/bytedance/base/bytedance-base-44.md)
<!-- interview-source-history:end -->

## 参考资料

- [Java SE 21：ExecutorService 的 submit 与 Future 结果合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html)
- [Java SE 21：AbstractExecutorService 的默认任务包装](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/AbstractExecutorService.html)
- [OpenJDK 21 GA：submit 经 newTaskFor 后调用 execute](https://github.com/openjdk/jdk/blob/jdk-21-ga/src/java.base/share/classes/java/util/concurrent/AbstractExecutorService.java)
- [JDK 21：ThreadPoolExecutor 参数、排队与拒绝](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)（2026-10-03核验，适用JDK 21）
- [grpc-java：服务回调执行器与关闭责任](https://grpc.github.io/grpc-java/javadoc/io/grpc/ServerBuilder.html#executor(java.util.concurrent.Executor))（本节按 2026-11-08 可见文档核验，不假定来源项目采用该框架）
