Java NIO 的 Selector 通知的是“某个连接可以尝试 I/O”，不是“完整业务消息已经到达”。Reactor 把这些就绪事件交给事件循环处理，配合非阻塞读写、连接状态和业务工作线程，才能在较少线程下管理许多连接。

## 为什么不为每个等待都占一条线程

很多连接大部分时间等网络数据，逐连接阻塞线程会增加栈与调度成本。Selector 让一个线程等待多个已注册 Channel 的就绪状态；Java API 并未要求所有平台使用同一种底层系统调用。[Java 21 Selector](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html)定义了注册、键集合和 selection 操作。

![Reactor 模型：多个连接的 Channel 注册到 Selector，事件循环线程 select 出就绪的连接后非阻塞读写并维护连接状态；耗时业务交给工作线程池，结果放回任务队列，由原事件循环在下一轮写回](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-nio-reactor-loop-v1.dark.png)
*图：上排是事件循环自己做的事，下排是交出去的耗时业务；结果经任务队列回到原来那个循环写回。*

## 一次循环做什么

为非阻塞 Channel 注册兴趣操作，例如接受连接、读取或写入；等待 select 返回；遍历就绪键，移除已处理的 selected key，再按操作维护连接。连接还保存读缓冲、写队列和协议解析状态，关闭时取消键并释放资源。

就绪集合与兴趣集合不是同一份状态。普通 `select()` 更新 selected-key set，处理者须按合同移除；另有 Consumer 形式的选择 API，集合语义不同，不能把两种示例混用。[Selector 的 Selection 说明](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html#selection)是此处 API 边界。

## 部分读写决定缓冲区设计

非阻塞 `read` 可以返回零、部分字节或流结束，业务包可能跨多次读取；`write` 也可能只写一部分。SocketChannel 本身不提供“一个调用等于一条业务消息”的合同。[SocketChannel API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/SocketChannel.html)描述读写与关闭语义。

因此解析器要保存剩余字节，按长度前缀、分隔符或明确协议分帧。写不完时保存剩余缓冲，待可写后继续；无待写数据时取消写兴趣，避免持续可写导致事件循环空转。必须限制单连接缓冲，慢客户端不能无限积压数据。

## 事件循环与工作线程的职责

事件循环应尽快完成 I/O 与轻量解析，不在其中执行慢数据库调用或大计算。耗时业务可提交有界执行器，完成后通过队列把结果送回所属循环，由它维护该连接的写队列与键状态。其他线程可用 `wakeup()` 让阻塞的选择操作尽快返回；这不是自动执行业务回调。[Selector wakeup](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html#wakeup())定义了唤醒效果。

下面是未编译的算法伪代码，不是可直接部署的 Java 服务器：

```text
循环：
  select 等待就绪或唤醒
  取出并应用其他线程投递的连接命令
  遍历 selected keys，并从集合移除已处理键
  检查键仍有效，再进行非阻塞读写
  完整消息提交给有界业务执行器
  按剩余输出调整写兴趣；关闭时清理连接
```

执行器满时需明确拒绝或暂停读取，不能把压力转成无界队列。取消或关闭发生后，迟到的业务结果也要按连接版本与状态丢弃。

## Netty 如何把 Reactor 变成可用的网络框架

下面按 **Netty 4.1 API** 解释，不把某个项目的线程数、底层 transport 或 handler 配置当成默认事实。前面的图已经给出连接、事件循环与业务卸载的关系，Netty 在此基础上管理连接生命周期、缓冲与处理链。

| Netty 抽象 | 对应职责 |
|---|---|
| `Channel` | 表达网络 I/O 通道及其状态，包含关联的 EventLoop 和 Pipeline；不只代表已接受的 TCP 连接，也可表示监听通道等 |
| `EventLoop` / `EventLoopGroup` | Channel 注册后，由所属 EventLoop 处理 I/O；一个 EventLoop 通常服务多个 Channel，Group 组织多个循环 |
| `ChannelPipeline` / `ChannelHandler` | 每个 Channel 有自己的处理链，handler 负责解码、编码、业务与事件处理 |
| `ChannelFuture` | 异步操作的完成通知，可观察成功、失败或取消；方法返回不等于写入已经完成 |

这些对应来自 [Channel](https://netty.io/4.1/api/io/netty/channel/Channel.html)、[EventLoop](https://netty.io/4.1/api/io/netty/channel/EventLoop.html) 与 [ChannelPipeline](https://netty.io/4.1/api/io/netty/channel/ChannelPipeline.html) 的公开合同。常见 NIO 服务端用接收连接的一组循环与处理已接收连接的另一组循环，官方示例称为 boss/worker；它不是“每条连接一条线程”，也不意味着 worker 自动成为耗时业务池。[Netty 4.x 用户指南](https://netty.io/wiki/user-guide-for-4.x.html)

沿一次请求看：transport 接收字节，入站 handler 按链的顺序解码、校验并交给业务；响应再经过出站 handler 编码并写出。入站向链尾传播，出站向链头传播，并跳过不处理该方向的 handler；从 `Channel` 发起与从某个 `ChannelHandlerContext` 发起操作的起点不同，不能只背“全部 handler 倒序”。收到一段 ByteBuf 也不保证完整消息，解码器仍需按协议处理半包、粘包与长度上限。[Pipeline 事件传播规则](https://netty.io/4.1/api/io/netty/channel/ChannelPipeline.html)

默认 I/O 路径上的 handler 不能阻塞事件循环。可为耗时 handler 指定单独的 `EventExecutorGroup`，或按前文把任务交给有界业务执行器；线程切换后还要维护结果顺序、关闭与取消。`write` 先进入缓冲，`flush` 请求冲刷，`writeAndFlush` 合并两步；成功的写完成通知仍不是对端业务已处理的证明。应观察返回的 Future 失败，并在 `exceptionCaught` 中按协议记录、传播或关闭；引用计数 ByteBuf 则按消费或转交责任释放，不能吞异常后泄漏缓冲。[用户指南的缓冲与异常示例](https://netty.io/wiki/user-guide-for-4.x.html)

写缓冲超过高水位时，`Channel.isWritable()` 可变为 false，下降到低水位以下后再恢复；这是压力信号，**不是拒绝继续 write 的硬容量上限**。应用需结合 `channelWritabilityChanged` 减慢生产、限制输出队列，必要时控制读取和入口接纳。信号不被消费，内存仍可能持续增长；水位估算还受消息大小估算器影响。[WriteBufferWaterMark](https://netty.io/4.1/api/io/netty/channel/WriteBufferWaterMark.html)、[Channel.isWritable](https://netty.io/4.1/api/io/netty/channel/Channel.html#isWritable())

最后分清 API 与 transport：NIO transport 使用 Java NIO；Linux epoll、macOS/BSD kqueue 等原生 transport 有各自依赖、平台与 Channel/EventLoop 配置，不能把所有 Netty 部署都描述成直接调用 epoll。[官方 native transports 说明](https://netty.io/wiki/native-transports.html)支持这种区分；具体版本、CPU 架构与可用性须按实际部署核对。

## Reactor 与异步完成通知

Reactor 围绕就绪事件，应用仍调用读写并处理返回；异步完成模型则报告已提交操作的结果。两者都可能使用事件循环，但不能因为没有阻塞线程就称它们完全相同。

验证应覆盖一条消息分多次读、一次读多条、部分写、慢读者、断开、任务队列饱和和迟到结果。只测试本机一次收发，容易隐藏缓冲与生命周期问题。

## 一个服务到底有多少进程和线程

“服务”是逻辑职责，不是固定的操作系统进程数。一次普通 Java 启动通常对应一个 JVM 进程；多个副本、独立网关、sidecar 或额外 worker 会增加进程数。线程则包括启动线程、GC/JIT 等 JVM 内部线程，以及框架的监听或 I/O 事件循环、业务池、调度池等；数量由运行时、配置和负载决定，不能从“Spring Boot 服务”推导出某个常数。虚拟线程还要区分 Java 任务线程与承载它们的操作系统线程。

实际排查先确认部署副本和 PID，再检查线程名、调用栈与池配置。JDK 提供的 [`jcmd <pid> Thread.print`](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)可打印线程栈；命令有采集成本，应结合运行版本、权限和线上诊断流程使用，不能只拿线程总数判断是否健康。

网络与业务的通信一般是任务交接：I/O 线程完成协议解析后，把业务任务放进有界队列或提交执行器；业务完成后，把结果交回原连接的事件循环，由其修改连接状态和执行非阻塞写。必要时调用 `wakeup()` 使阻塞在选择操作的循环及时处理任务。不是两个线程同时直接操作同一连接的所有缓冲区。

自己实现框架时，先守住三个边界：I/O 循环不执行阻塞数据库或下游调用；业务队列必须有容量、超时和拒绝策略；结果回写保持连接状态的单线程归属及顺序。CPU 密集任务受核心数约束，阻塞任务还受下游并发预算约束，均应以压测和尾延迟调整池大小，不能靠无限加线程解决。

## 练一练

### 高频考点题 1：读就绪意味着什么

Selector 报告某个 Channel 可读，说明了什么？

- A. 一条完整的业务消息已经到达
- B. 可以尝试读，但可能只读到部分字节
- C. 对方已经关闭了连接
- D. 这次 read 必定一次读满整个缓冲区

**答案：B。** 就绪只代表可以尝试 I/O；一条消息可能跨多次读取，解析器要保存剩余字节并按协议分帧。

### 高频考点题 2：持续可写

一个连接已经没有待写数据，却一直保留写兴趣，会出现什么问题？

- A. 数据会被重复发送给对端
- B. 连接会被操作系统直接关闭
- C. 事件循环不断收到可写事件而空转
- D. 读事件将不再被 Selector 报告

**答案：C。** 写完后应取消写兴趣，有新数据再注册；写不完时保存剩余缓冲，等可写后继续。

### 高频考点题 3：耗时业务放哪

Reactor 事件循环里遇到慢数据库查询，合理做法是？

- A. 直接在事件循环线程里同步查询
- B. 交给有界执行器，结果送回循环写出
- C. 给每个连接单独开一个线程去查
- D. 提交到无界队列，保证任务永远不会被拒绝执行

**答案：B。** 事件循环只做 I/O 和轻量解析；执行器满时要明确拒绝或暂停读取，不能把压力转成无界队列。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节音视频一面：一致性哈希、并发与 MySQL](../../../interview/bytedance/base/bytedance-base-89.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
<!-- interview-source-history:end -->

## 参考资料

核验于 2026-10-04；API 采用 Java 21。线程分工、队列和背压是本文设计说明，不声称已经运行服务器。

- [Java 21：Selector](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/Selector.html)
- [Java 21：SocketChannel](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/SocketChannel.html)
- [Java 21：SelectableChannel](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/channels/SelectableChannel.html)

- [Netty 4.1：Channel、异步 I/O 与可写状态](https://netty.io/4.1/api/io/netty/channel/Channel.html)
- [Netty 4.1：EventLoop 的注册与处理职责](https://netty.io/4.1/api/io/netty/channel/EventLoop.html)
- [Netty 4.1：ChannelPipeline 事件方向与业务卸载](https://netty.io/4.1/api/io/netty/channel/ChannelPipeline.html)
- [Netty 4.1：WriteBufferWaterMark](https://netty.io/4.1/api/io/netty/channel/WriteBufferWaterMark.html)
- [Netty：4.x 用户指南](https://netty.io/wiki/user-guide-for-4.x.html)
- [Netty：Native transports](https://netty.io/wiki/native-transports.html)
- [JDK 21 jcmd：Thread.print](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html)
