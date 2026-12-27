## 面试记录与题序

阿里巴巴 Java 研发工程师一面，9 月 10 日，约 50 分钟。页面第 1 至 18 题对应同号原题。原记 19 只写了实习追问环节。

问题按记录转述，短答为编辑整理，供练习时参考。

## 开场与 Agent

<details data-binding-status="pending_semantic_verification">
<summary>（1）能先做个自我介绍吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先讲当前方向和一项相关实践，选一个自己负责的模块说明问题、改动和验证方式。再说清这段经历和 Java 研发有哪些联系。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）react 和 plan 模式有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认这两个名称在这里指什么。如果说的是边执行边观察的 ReAct 和先制订计划再执行的方式，前者每步根据反馈决定下一步，后者先明确任务依赖，执行中也可以修订计划。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（3）MCP 工具是什么，怎么实现？</summary>
</details>
<p>服务端声明工具名称、用途和输入约束，注册处理函数。宿主通过客户端发现工具，选择后带参数发起调用。服务端校验权限和参数再执行，返回时还要区分调用出错和业务处理失败。</p>

<details data-knowledge-key="agent-memory">
<summary>（4）短期记忆和长期记忆怎么做？</summary>
</details>
<p>会话里保存当前目标、近期消息和配对的工具结果，过长的历史做摘要。跨会话要复用的偏好或事实，确认来源后按用户和权限保存。下次根据任务取回，还要检查有没有过期或撤销。</p>

<details data-knowledge-key="agent-coding">
<summary>（5）多个 Agent 协作时，怎么处理 worktree 冲突？</summary>
</details>
<p>每个任务用独立分支和工作目录，事先划清哪些文件由谁改。合并时对照共同基线看双方意图，逐处整合后跑相关测试。即使文本自动合并成功，也要检查接口和调用方是否仍然匹配。</p>

## Kafka 与 Java

<details data-knowledge-key="kafka-core">
<summary>（6）Kafka 怎么保证消息投递成功？</summary>
</details>
<p>生产者检查发送回执，按故障目标配置 acks=all、最小同步副本数和重试，同时管好副本选主。消费端先持久提交业务结果，再提交消费进度。确认丢失或提交间隙崩溃仍会引起重复，需要幂等处理。</p>

<details data-knowledge-key="kafka-core">
<summary>（7）Kafka 怎么保证消息的幂等性和顺序性？</summary>
</details>
<p>生产者幂等能抑制协议重试导致的重复写入，业务重复请求还要用事件标识去重。让同一实体的事件稳定落到同一分区，按序发送并按序处理和提交业务结果。分区变更和消费者内部并发都可能破坏期望顺序。这种顺序保证限于同一分区，不意味着多个分区之间存在统一总序。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（8）讲讲 Java 的类加载机制？</summary>
</details>
<p>类先加载，再链接和初始化。链接包括验证、准备和解析，解析可以延后。默认加载器先查已加载的类，再委派给父级，找不到才自己找。相同类名由不同加载器分别定义，运行时也可能是不同类型。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（9）线程池有哪些核心参数，分别是什么意思？</summary>
</details>
<p>以 ThreadPoolExecutor 为例，核心线程数和最大线程数决定规模，存活时间及单位控制空闲线程回收。工作队列放等待任务，线程工厂创建线程，拒绝策略处理无法接纳的任务。运行中通常先补到核心数，再排队，队满才尝试扩到上限。无界队列通常使线程数难以超过核心数，已关闭或扩至上限仍不能接纳时要执行拒绝策略。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（10）Java 的 HashMap 底层是什么结构？</summary>
</details>
<p>以 OpenJDK 8 为例，底层是桶数组，用扰动后的哈希值定位桶，再比较键是否相等。冲突时可以用链表，链太长且容量足够才会树化，表太小时优先扩容。这些机制不能保证并发安全。</p>

## Redis 与秒杀

<details data-knowledge-key="redis-cache">
<summary>（11）Redis 的过期删除策略和持久化策略有哪些？</summary>
</details>
<p>过期键可以在访问时被清理，服务端也会主动抽样清理，内存回收未必和过期同时发生。持久化可以用 RDB 保存快照，用 AOF 记录写操作，也可以组合使用。故障时可能丢多少数据，要看快照周期和刷盘设置。TTL 过期删除与内存容量压力下的主动淘汰是两套机制；RDB/AOF 也不能单独保证主从切换不丢数据。</p>

<details data-knowledge-key="lua-host-runtime">
<summary>（12）为什么要用 Lua 脚本？</summary>
</details>
<p>如果指 Redis，可以把检查库存和扣减放在一个短脚本里，减少网络往返，也避免其他命令在这两步之间插入。脚本太长会阻塞其他请求，执行中报错也不会自动回滚此前的写入。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（13）用分布式锁怎么实现一人一单？</summary>
</details>
<p>按活动和用户组成锁键，拿到租约后检查订单并尝试下单，释放时原子核对持有者。数据库还要对非空的活动和用户组合做唯一约束，重复请求返回已有订单。否则锁一释放，同一个人再来仍能下第二单。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（14）Redis 主从切换时分布式锁丢了怎么办？</summary>
</details>
<p>主节点确认加锁后，还没复制就故障，新主节点可能把锁再次授出。订单靠数据库唯一约束防重，扣库存用条件更新，并把两步放在同一事务里。已经发出去的外部操作先查结果再决定是否补偿，续约无法弥补这段复制缺口。若业务写入不能靠唯一约束覆盖，还须在权威资源端登记当前有效的租约或单调递增版本并拒绝过期持有者。</p>

<details data-knowledge-key="async-job-queue">
<summary>（15）怎么设计一个秒杀系统？</summary>
</details>
<p>入口先校验资格、限流，受理后给请求编号，用有界队列削峰。消费者在同一数据库事务里校验订单唯一性并在库存足够时扣减，失败就回滚。用户凭编号查最终状态，消息重发要去重，超时未付按订单状态释放预占。若还使用 Redis 预扣与 MQ 投递，必须处理两者之间崩溃的窗口，用持久记录和对账补偿恢复，不能用预扣或入队代替订单成功。</p>

延伸阅读：[异步受理、消息与库存恢复](../../../knowledge/backend/api/async-job-queue.md)、[入口限流与降级](../../../knowledge/backend/auth/rate-limit-circuit.md)、[跨服务补偿边界](../../../knowledge/backend/storage/distributed-saga-consistency.md)。

## 网络

<details data-knowledge-key="tcp-handshake">
<summary>（16）讲讲 TCP 三次握手？</summary>
</details>
<p>客户端发 SYN，带初始序号 x。服务端回 SYN 加 ACK，带自己的初始序号 y，并确认 x 加 1。客户端再确认 y 加 1，服务端收到后才知道自己的 SYN 已被确认。</p>

<details data-knowledge-key="tcp-udp">
<summary>（17）TCP 怎么保证消息传输可靠？</summary>
</details>
<p>TCP 为字节编号，接收端校验、确认并按序重组，发送端通过超时或丢包反馈重传。它提供有序字节流，应用还得自己区分消息边界。收到确认也不能证明对端业务处理成功。接收窗口用于流量控制，拥塞控制则限制网络中的在途数据量；两者都不同于应用层的请求幂等。</p>

<details data-knowledge-key="http-message">
<summary>（18）HTTP/1.0 和 HTTP/2 有什么区别？</summary>
</details>
<p>HTTP/1.0 使用文本报文，常见做法是请求结束就关连接，也有保持连接的扩展。HTTP/2 用二进制分帧和 HPACK 压缩头部，同一条连接可以并行传多个流。底层 TCP 丢包时，多个流仍可能一起等待。</p>

## 实习追问与手写环节

原记 19 是约十分钟的实习追问，没有留下具体问句。这轮没有手写题。
