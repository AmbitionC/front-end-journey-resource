Redis 分布式锁不是“跨进程版 mutex”，而是一份有期限的独占租约：客户端在租约有效期内拥有进入临界区的资格。可靠实现必须同时回答如何原子获取、如何证明所有权、租约到期怎么办，以及旧持有者恢复后还能不能写入。

## 先明确它解决什么

当多个进程可能同时处理同一订单、任务或资源，且业务无法通过单写者队列、数据库事务或唯一约束直接收敛并发时，分布式锁可缩小临界区。但它不保证业务操作自动幂等，也不能把 Redis 与数据库变成一个事务。

使用前先问：

1. 能否用数据库唯一约束或条件更新解决？
2. 能否按资源 key 分区到单消费者串行处理？
3. 冲突时重试是否安全？
4. 锁失效后，资源侧如何拒绝旧持有者？

## 互斥租约与乐观 CAS 怎样区分

先取得互斥资格、再进入临界区的租约方案，通常按悲观协调理解，但排他仍受租约有效期与故障假设限制。CAS 则把“当前值或版本等于期望值时才更新”作为原子条件；失败后重新读取并核对，不能无界忙重试。高竞争会增加重试，单位置的 CAS 也不自动维护多个资源之间的不变量。

只比较值时，状态从 A 变 B 又回 A，CAS 可能看不出期间发生过变化，这就是 ABA 风险。把值与每次更新都推进的版本一起原子比较可帮助识别这种变化；[Java 的 AtomicStampedReference](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicStampedReference.html)提供引用与 stamp 的联合比较更新，应用仍须管理版本推进与复用边界。资源端版本、锁租约与业务幂等解决不同问题，不能仅凭一次 CAS 成功推断整项业务恰好执行一次。

## 单机为什么仍可能需要 Redis 锁

“单机”说的是机器数量，不一定是互斥域。一个主机上可以运行多个 Worker 进程、容器或独立服务；滚动更新时新旧实例也可能短时并存。进程内 mutex 只约束共享那把锁的参与者，不能自动挡住另一进程。若这些参与者都要修改同一资源，可能仍需跨进程协调。

例如两个本机 Worker 同时收到同一任务，各自的内存锁都显示空闲，却会同时进入数据库写入。若唯一约束或条件更新已能完整表达正确性，就优先用它；只有需要在统一共享键上协调临界区，且所有参与者遵守协议时，才考虑 Redis 租约。只有一个执行进程、没有外部竞争者时，Redis 的网络与故障依赖可能没有必要。“部署在一台机器”既不是必须加 Redis 锁，也不是可以省略并发控制的证明。这是对下述客户端与共享锁模型的工程应用，不是作者项目的真实部署事实。

## 单 Redis 实例的基本正确做法

假设两个 Worker 都要更新同一条短链。用同一个资源键，每次尝试生成新的随机值。把下面两个占位符换成实际值，向单个 Redis 实例发一条 `SET`。收到 `OK` 且租约仍有效才能进入临界区。条件不满足时不进入，响应超时也不能假定已拿到锁。

```text
SET lock:resource:<id> <random-token> NX PX 30000
```

- `NX`：只有 key 不存在时才写入；
- `PX`：同时设置毫秒级租约，避免持有者崩溃后永久占锁；
- `random-token`：每次获取生成唯一所有权标识。

释放锁不能直接 `DEL`。假设 A 暂停超过 30 秒，B 已经拿到同一个键。A 醒来时要把锁键作为 `KEYS[1]`、自己当初的随机值作为 `ARGV[1]`，让 Redis [在同一个 Lua 脚本里](https://redis.io/docs/latest/develop/programmability/eval-intro/)比较并删除。

```lua
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0
```

如果键里还是 A 的值，删除成功返回 1。如果键已过期或值已经换成 B 的，返回 0，B 的锁不会被误删。Redis 8.4 起也可用 [`DELEX key IFEQ value`](https://redis.io/docs/latest/commands/delex/) 做条件删除。两种做法都管不到已经发往数据库的写请求。

## TTL 与续期怎样选

固定 TTL 必须覆盖正常执行时间和合理抖动。TTL 太短，任务未完成锁就失效；太长，持有者崩溃后的恢复窗口过大。

自己实现续期时，也要在 Redis 内原子地核对所有权再延长 TTL，否则 A 可能替 B 续了租。Redisson 的锁在未指定固定租期时可由 Watchdog 自动续期。显式设置正的 `leaseTime` 时，锁按指定租期到期释放。任务还要有总时长上限、续期失败监控和取消路径。

Watchdog 不是安全证明。长时间 Stop-the-World、进程暂停、网络隔离或 Redis 故障都可能让租约在业务仍运行时过期。

## 过期持有者与 Fencing Token

假设 A 获得锁后暂停，租约过期；B 获得新锁并写入；随后 A 恢复。如果下游只相信“我曾经拿到过锁”，A 仍可能覆盖 B 的新结果。

前面那个随机值只能判断“这是不是我的锁”，不能比较谁后拿到锁。要让下游识别旧写入，需要由可靠的发号机制按同一资源的授锁顺序给出严格递增的 fencing token。资源端把比较序号、记录已接受的最大序号和业务写入作为一个原子操作。以下假设每个持有者只写一次。

```text
A: token=41（暂停）
B: token=42 → 下游接受并记录 42
A: 恢复后携带 41 → 下游拒绝
```

**只换一下两次写入到达的顺序。** B 已拿到 42，但它的写入还在路上。资源端只记到 40，A 的 41 先到，单凭最大序号就拦不住它。等资源端接受 42 后，才会拒绝迟到的 41。若业务要求租约一过期就拒写，提交时还要能原子地验证当前持有资格。

本例每个持有者只写一次；若资源允许同一租约多次写，可接受相等序号，但须另有操作顺序和幂等规则。若要求严格大于已见最大序号，同号重放也会被拒。资源版本的条件更新（CAS）能拦截基于过期版本的写入。唯一约束和幂等键只能消除它们定义的重复操作，旧持有者换一个 operationId 的晚写仍可能生效。

## 故障切换与一致性边界

即使是单实例，未可靠持久化的锁和发号状态在重启后也可能丢失或回退。fencing 序号须由不回退、不复用的可靠持久机制按授锁顺序产生。Redis 主从复制通常是异步的。主节点写入锁后、复制到从节点前宕机，从节点提升为主节点时，另一个客户端可能再次获得同一锁，互斥性被破坏。能否接受这个窗口取决于业务风险。

对“偶发双执行可由幂等消解”的任务，Redis 锁可能足够；对资金、库存真相或不可逆外部动作，应把最终约束放在权威存储，并评估专用一致性协调系统或数据库锁。不要把某个客户端库的 API 当成端到端 exactly-once 保证。

## Redlock改变了什么假设

[Redis的Redlock说明](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)使用多个相互独立的 Redis 主实例。客户端用同一个随机值争取多数，扣除获取耗时与时钟漂移余量后，还须有剩余有效期。若未成功，向所有尝试过的实例按本次随机值请求释放，包括没有及时回包的实例。一个主从组里的副本不算独立主实例，这套协议也不等同于共识日志复制。

多数获取依然有时间与故障假设：本地时钟推进、长暂停、消息延迟、重启丢锁与网络分区都会影响能否在有效期内完成工作。没有有效租期时应停止新操作；已发出的旧写仍须由资源端版本或fencing检查防护。拿到多数租约不能自动给任意下游生成一个可验证的单调fencing序号，更不能取消业务事务与幂等边界。选型需说明业务容许的故障窗口，而不是回答“用了Redlock就没有问题”。

## 锁 Key 与粒度：先找实际冲突的资源

若同一租户下两次操作会修改同一条短链，可用类似 `lock:short-link:{tenantId}:{linkId}` 的规范化资源键；若操作竞争的是整个分组的配额，则应保护分组配额本身，而不只是其中一条链。租户 ID 来自可信身份，资源 ID 使用稳定标识；键拼接还要避免分隔歧义。要锁住的是业务不变量涉及的资源范围，不是随意拿请求 ID 作锁 Key。

粒度太粗会使互不冲突的操作排队，太细则可能漏掉跨资源约束。先问数据库的唯一约束、条件更新或单事务能否完成目标：创建短码可直接依赖唯一约束；“仅在版本仍为 v 时修改”可用 CAS；同库的一组行修改可用数据库事务。不是所有写操作都要先拿分布式锁。跨多个资源时还应统一取锁顺序、限制等待时间，避免死锁和长时间占用。

## 方案的一致性与作用范围

| 方案 | 擅长保护什么 | 主要边界 |
| --- | --- | --- |
| 数据库事务与行锁 | 同一数据库内参与事务的记录和约束 | 锁范围受访问路径影响；长事务与跨库副作用另行处理 |
| Redis 租约 | 多实例短期协调、重复执行成本可控的任务 | 到期、暂停和异步故障切换可能产生重叠持有者，需要资源端保护 |
| etcd 等协调系统的租约锁 | 需要协调状态与事务校验结合的场景 | 共识服务有额外延迟与运维成本；租约过期不能停止已发出的外部操作 |

[etcd v3.6 锁 API](https://etcd.io/docs/v3.6/dev-guide/api_concurrency_reference_v3/)说明锁随关联 lease 过期或撤销而释放，并返回可用于 etcd 事务校验所有权的键。这能保护在 etcd 事务内检查的更新；若真正写的是外部数据库、文件或第三方接口，拒绝陈旧写入仍需由资源端校验 fencing token 或版本条件，同一业务操作的重复则另用幂等键等机制处理。协调系统内部的顺序保证，不会自动传递到任意外部副作用。

## 生产检查清单

- 锁 key 包含稳定资源 ID，临界区尽量短；
- 获取带唯一 token 和 TTL，释放原子校验所有权；
- 明确等待超时、获取失败、业务超时和取消语义；
- 监控持锁时长、续期失败、竞争率和过期后继续执行；
- 业务写入仍有幂等键、唯一约束或版本检查；
- 压测进程崩溃、长暂停、网络隔离、主从切换和重复消息；
- 不能说明故障边界时，不把锁用于高风险不可逆动作。

## 面试回答模板

先给结论：“我把 Redis 锁当有期限的租约，不当 exactly-once。”然后依次讲 `SET NX PX`、唯一 token、Lua 安全释放、TTL/Watchdog、过期持有者与 fencing token，最后落到项目的数据库约束和故障演练。这个顺序能同时回答实现、选型和生产风险。

## 改变条件再检查

下面是教学追问：**单机服务从一个进程改为两个 Worker，原内存锁还有用吗？** 每个进程有自己的内存状态；先确认锁对象是否真正共享，再决定数据库约束、单消费者或共享租约。**A 的租约到期后才完成外部写入，安全释放脚本能阻止这次写入吗？** 不能；脚本只避免误删 B 的锁。资源端版本/CAS 或真正的 fencing 才能拒绝陈旧写入；业务幂等键只处理同一业务操作的重复，不能独自阻止旧持有者以另一个操作 ID 写入。

本文命令与 Lua 为协议教学示意，本次未连接 Redis 或外部资源执行；不提供故障切换、客户端续期或业务幂等的实测结论。Redis 与 Redisson 官方滚动文档核验于 2026-10-15，部署时仍须固定服务器与客户端版本。

## 练一练

### 高频考点题 1：先问什么

准备用 Redis 分布式锁之前，应该先问哪个问题？

- A. 能否用数据库唯一约束或条件更新解决
- B. Redis 集群用几台机器
- C. 锁的 key 起什么名字更好看
- D. 锁的超时时间设成一天还是一周比较保险

**答案：A。** 很多场景用唯一约束、条件更新或按 key 串行消费就能解决，不需要分布式锁。

### 高频考点题 2：释放锁

单 Redis 实例上，持有者完成业务后要主动提前释放锁，正确的做法是？

- A. 直接 DEL 这个 key
- B. 把 key 的值改成空字符串，让别人知道锁空了
- C. 等它自然过期，不主动释放
- D. 比对 token 后原子删除

**答案：D。** 直接 DEL 可能删掉别人已经重新获取的锁。

### 高频考点题 3：锁过期后

旧持有者的锁已过期，资源端已接受新持有者更大的 fencing 序号。现在旧持有者仍在写，怎样让资源侧拒绝旧写？

- A. 不用管，锁过期后旧持有者会自己停下来
- B. 递增 fencing token，资源拒旧值
- C. 把锁的过期时间设得更长一些，确保旧持有者能写完
- D. 让新持有者等旧持有者写完再开始

**答案：B。** 进程暂停、GC 或网络延迟都可能让旧持有者过期后继续写。资源端要原子检查并更新已接受的最大 fencing 序号与业务数据；只过期、资源端还未见到更大序号时，不保证拒绝旧写。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [飞书后端一面：锁粒度与混合检索](../../../interview/bytedance/base/bytedance-base-72.md)
- [快手 AI 全栈一面：分布式锁、线程池与 AI 编码](../../../interview/kuaishou/ai/kuaishou-ai-20.md)
- [百度北京后端秋招一面：Agent 安全、检索与存储](../../../interview/baidu/ai/baidu-ai-3.md)
- [字节一面：线程池、分布式锁与数字构造](../../../interview/bytedance/base/bytedance-base-58.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [字节后端一面：导购 Agent、RRF 与并发控制](../../../interview/bytedance/base/bytedance-base-93.md)
- [字节后端开发秋招二面（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-6.md)
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [字节 Agent 实习：生成质量、多智能体与缓存](../../../interview/bytedance/base/bytedance-base-52.md)
- [网易后端开发秋招一面：缓存一致性、死锁与分布式锁](../../../interview/netease/base/netease-base-1.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [美团服务零售二面：RAG 评测、短链与学习复盘](../../../interview/meituan/base/meituan-base-3.md)
- [小红书 AI 研发一面：观测回放、多智能体与数据库](../../../interview/redbook/ai/redbook-ai-21.md)
- [字节后端与 Agent 开发一面：Java、数据库治理与系统设计](../../../interview/bytedance/base/bytedance-base-82.md)
- [蚂蚁后端 AI 开发一面：Agent、Redis 与短链系统](../../../interview/antfin/ai/antfin-ai-3.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [快手商业化 Java 实习一二面：缓存、JVM 与 AI Coding](../../../interview/kuaishou/ai/kuaishou-ai-25.md)
<!-- interview-source-history:end -->

## 参考资料

- [Redis 官方文档：Distributed Locks with Redis](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)
- [Redis 官方文档：SET](https://redis.io/docs/latest/commands/set/)
- [Redisson Reference Guide：Locks and synchronizers](https://redisson.pro/docs/data-and-services/locks-and-synchronizers/)
- [Java SE 25：AtomicStampedReference](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicStampedReference.html)
- [etcd v3.6：并发锁 API 与 lease](https://etcd.io/docs/v3.6/dev-guide/api_concurrency_reference_v3/)
