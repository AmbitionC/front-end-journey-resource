订单 `o17` 已改成新版 `v2`，删除缓存的命令也正常返回了。下一位读者却看到了旧版 `v1`。先别急着查数据库副本有没有延迟，**只用一个数据库和一个 Redis，也能发生这件事**。

这里用[旁路缓存（Cache-Aside）](https://redis.io/docs/latest/develop/use-cases/cache-aside/)。应用先查 Redis，没找到就读数据库，再把结果写回缓存，这一步叫**回填**。改订单时先提交数据库，再删除缓存。看图时留意，读请求 A 拿到的那份 `v1`，在写请求 B 删除缓存时究竟在哪里？

![Cache-aside 时序：读路径先查 Redis，未命中再读数据库并带 TTL 回填；写路径先更新数据库，提交后删除缓存。右侧说明慢读请求在删除之后回填旧值造成的不一致窗口，以及并发 miss 用 single-flight 合并成一次查库](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/redis-cache-aside-consistency-window-anim.dark.png)
*图：动图第 5 步，B 删除时 v1 还在 A 手里。第 6 步，A 才回填，300 秒从这里算。看静态图时，左边是分开的读写流程，右上角才是这次交错的顺序，先 DEL，后 SET。*

沿用图中的 `o17`。下表按秒推演这一次交错。所有请求都读同一个主库，新查询能看到已经提交的版本。先只看 Redis 这一层缓存。

| 秒 | 应用做的事 | 主库 | 缓存 |
|---|---|---|---|
| 0 | 旧缓存刚过期，A 未命中 | v1 | 空 |
| 1 | A 读到 v1，回填前暂停 | v1 | 空 |
| 2 | B 提交修改 | v2 | 空 |
| 3 | B 执行 `DEL o17`，返回 0 | v2 | 空 |
| 8 | A 执行 `SET o17 v1 EX 300` | v2 | v1 |
| 9 | C 命中缓存，返回 v1 | v2 | v1 |

[`DEL` 返回实际删除的键数](https://redis.io/docs/latest/commands/del/)。第 3 秒键本来就不存在，返回 0 是正常结果。第 8 秒才写进去的 v1 仍能被读到。按 [`SET EX`](https://redis.io/docs/latest/commands/set/) 的规则，若没有再次写入、续期、淘汰或删除，这份副本在第 `8 + 300 = 308` 秒到期。不能从第 2 秒提交时开始倒数。

**只把 A 的回填提前到第 2.5 秒，C 会读到什么？** 第 3 秒 B 就能删掉 v1，返回 1。第 9 秒 C 未命中，回主库拿到 v2。在 C 查询之前，原例中最后改动缓存的是 A，变式中则是 B。若 C 恰好在第 2.5 秒之后、第 3 秒之前查，仍会命中 v1。排查时把同一键的读库版本、提交时间、删除结果、回填版本和命中层放在一起看。

若 Redis 里还是空的，C 却能直接返回 v1，还要查进程内的一级缓存（L1）。下文先说明库与缓存各自保存什么，再给这笔订单加上 L1。表中的秒数是教学设定，读写流程是伪代码。

## 先比较 MySQL 与 Redis：数据职责决定能否替代

比较时先区分产品、引擎与使用方式。下面把 **MySQL 8.4 / InnoDB** 与 Redis 的常见键值命令模式作教学比较；不假定面试项目采用这些版本，也不把 Redis 限定成只能做缓存。Redis 可承载需要恢复的数据，前提是其持久化、复制与丢失窗口满足业务合同。

| 维度 | MySQL 8.4 / InnoDB | Redis 常见命令模式 |
|---|---|---|
| 模型与访问 | 表、行、列与 SQL；用约束、连接和聚合表达业务关系 | 按 key 访问 String、Hash、Set、ZSet 等类型，按命令选择操作语义 |
| 数据与恢复 | 持久页、索引与缓冲配合；事务日志支撑提交、回滚与崩溃恢复 | 以内存数据集服务访问，可选 RDB、AOF 或关闭持久化；恢复与丢失窗口依配置而定 |
| 并发与事务 | InnoDB 事务有提交/回滚及隔离级别，锁与 MVCC 协调并发 | 单条命令的原子操作不等于任意业务流程原子；MULTI/EXEC 中的命令顺序执行且不被其他客户端插入，但运行期命令错误不触发整组回滚 |
| 常见职责 | 需要关系查询、完整性约束和事务边界的业务事实 | 可重建缓存、计数、排行榜、会话等，容量、过期与故障恢复另行定义 |

MySQL 的关系模型与 InnoDB 的事务、磁盘索引由[MySQL 8.4 产品说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/what-is-mysql.html)和[InnoDB 简介](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-introduction.html)说明；Redis 的[数据类型](https://redis.io/docs/latest/develop/data-types/)、[事务边界](https://redis.io/docs/latest/develop/using-commands/transactions/)与[持久化选项](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)应分别核对。这里的职责是按这些能力作出的工程选择，不是固定性能排名；MySQL 也利用内存，Redis 也可以持久化，不能简化成“一个只用磁盘、一个不会落盘”。

例如订单与明细需要共同提交、按用户关联查询，可把它们放在 InnoDB 的事务与约束边界内；热门商品页可以用 Redis 保存可重建读视图。付款校验仍回到权威事务。若决定让 Redis 承载权威状态，应先独立证明允许的丢失窗口、恢复与约束，而不是因为有 AOF 就视为等价替换。两套系统各自支持原子操作，也不会自动使“写 MySQL + 写 Redis”成为一次原子提交。

口述时可按“数据模型 → 查询与约束 → 事务语义 → 持久化与恢复 → 业务职责”展开，避免只回答“Redis 更快”。延迟取决于命令、SQL、索引、数据量、网络与部署，本文没有运行两者的性能对照实验。下文进一步讨论两者协作时的缓存一致性窗口。

## Buffer Pool 已经在内存中，Redis 为什么仍可能更快

Buffer Pool 是 **InnoDB 缓存数据页与索引页的内存区域**，不是另一个独立数据库。热页命中时可以直接从内存访问；未命中则可能需要读入页。因此不能用“MySQL 每次读磁盘，Redis 每次读内存”解释两者的差距。[MySQL 8.4 Buffer Pool](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-buffer-pool.html)明确说明了缓存对象与页管理方式。

即使都命中内存，比较的工作也可能不同：Redis 的简单 `GET` 按 key 获取已准备好的值；一条 SQL 仍须完成对应的语句执行、索引访问、可见性判断及必要的关联或聚合。把聚合结果提前算好放到 Redis，省掉的是重复计算，并非证明 Redis 的所有操作都比 InnoDB 快。反过来，大值传输、复杂命令、排队或跨地域访问，也可能使 Redis 请求很慢。这里是依据访问路径作出的工程分析，没有运行性能对照实验。

写入也不能只看“改了内存”：InnoDB 修改过的页需要按刷页机制写回，事务耐久性还涉及日志与实际提交配置；Redis 的确认与恢复同样取决于持久化和复制合同。Buffer Pool 命中不表示一次业务读写完全没有其他 I/O。[InnoDB 刷页](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-buffer-pool-flushing.html)。

面试中应先对齐同一业务结果、新鲜度与耐久要求，再比较 SQL/命令、索引、值大小、冷热工作集、网络和并发下的延迟分位数。没有这些条件，不能回答“Redis 必然快很多”；若问整体瓶颈如何定位，再读[数据库性能诊断](database-performance-diagnosis.md)。

## 贯穿案例：Redis 删除了，为什么 L1 还会读旧值

换一种起点。租户 A 的订单 `o17` 在数据库（DB）、Redis（二级缓存 L2）和两个进程的 L1 中都是 v1。这次没有人晚回填。写请求提交 DB v2，删除 Redis 中的 v1，返回 1。若进程 2 先查自己的 L1 并命中，它连 Redis 都不会访问，依旧能返回 v1。

因此，同样是“读到 v1”，开头的 C 有一次 Redis 命中，这次却只有 L1 命中。即使事后查到 Redis 为空，也要用**请求当时**的命中记录判断。

Redis client-side tracking 能让服务端记住客户端读取的 key，并在对应键修改、过期或淘汰时发送失效通知。客户端收到通知后删除本地副本，再读 Redis/DB。这里的 DB 更新仍需先按应用合同使 Redis 失效；tracking 不是 DB 变更订阅。连接断开、重连或无法确认通知连续性时，应清理相关 L1，并结合 TTL/版本避免持续使用旧值。通知抵达前仍有传播窗口。

若数据回复和失效通知走不同连接，失效通知可能先到，旧的读取结果反而后到。**先在 L1 为这次读取放一个唯一标记，再发 GET。** 收到失效就移除该键。回复到达时，只有原标记还在才用结果替换它。检查和替换要一起做，不能让失效操作插在中间。若先发 GET 再放标记，通知恰好在两步之间到达，就会删个空，挡不住迟到的旧回复。

[Redis 客户端缓存文档](https://redis.io/docs/latest/develop/reference/client-side-caching/#avoiding-race-conditions)讨论的是这一层的竞态。这个办法不能阻止开头从 DB 到 Redis 的旧值回填。列表展示可以约定能容忍多久的旧值，并跟踪每层的数据版本与失效延迟。付款或授权仍应在权威事务内校验。

## 缓存读写策略

### 三种策略对比

| 策略 | 读流程 | 写流程 | 优点 | 缺点 | 适用场景 |
|------|--------|--------|------|------|----------|
| **Cache-Aside**（旁路缓存） | 应用先查缓存，未命中再查 DB 并回填 | 应用先写 DB，再删缓存 | 实现简单，可精细控制 | 首次请求有延迟；存在短暂不一致窗口 | 以数据库为权威源的通用读缓存 |
| **Write-Through**（同步直写） | 同上 | 应用写缓存层，缓存层同步写 DB | 写入路径集中，成功返回的语义可明确约定 | 写延迟高；跨系统原子提交与并发读仍需另行设计 | 写频率低、读一致性要求高 |
| **Write-Behind**（异步回写） | 同上 | 应用只写缓存，缓存层异步批量写 DB | 可缓冲写入、合并批次 | 未持久/未提交的异步写可能丢失；实现复杂 | 日志聚合、计数器等可容忍丢失的场景 |

### Cache-Aside（旁路缓存）

应用层自己管理缓存读写，数据库是权威数据源（Source of Truth）。

```text
readUser(id):
  cached = cacheRead(id)             # 缓存miss与负缓存标记是不同状态
  if cached == NULL_MARKER: return null
  if cached != MISS: return decode(cached)
  user = databaseRead(id)
  cacheWrite(id, encode(user)或NULL_MARKER, ttlFor(user))
  return user

updateUser(id, changes):
  databaseCommit(id, changes)
  cacheDelete(id)                   # 失败失效写入可重试记录
```

**为什么写时删缓存而不是更新缓存？**  
并发场景下，两个写请求先后更新 DB，但回填缓存的顺序可能相反，导致旧值覆盖新值。删除减少了写入缓存的竞争，却不能消除“旧读请求晚回填”的窗口；删除失败还要有重试与 TTL 兜底。同步直写也不自动获得跨 DB 与缓存的原子性。

### Cache-Aside 读写流程

```mermaid
flowchart TD
    A[客户端请求] --> B{Redis 命中?}
    B -- 是 --> C[返回缓存数据]
    B -- 否 --> D[查询数据库]
    D --> E{DB 有数据?}
    E -- 是 --> F[写入 Redis + 设 TTL]
    F --> G[返回数据]
    E -- 否 --> H[缓存空值 TTL=60s]
    H --> I[返回 null]

    J[写请求] --> K[更新数据库]
    K --> L[删除 Redis 对应 key]
```

---

## 缓存穿透（Cache Penetration）

**定义**：请求的 key 在缓存和数据库中都不存在，每次都穿透缓存直接打到数据库，常见于恶意爬虫或业务逻辑 bug。

### 方案一：缓存空值

对查询为空的 key 也写入缓存，TTL 设短（如 60 秒）：

```text
数据库查无结果 → 缓存独立NULL_MARKER，示例TTL=60秒 → 返回null
下一次读取先识别该标记，不对它作JSON解析
```

缺点：对于每次使用不同随机 ID 的恶意攻击无效，会用大量 `NULL` 值撑爆内存。

### 方案二：布隆过滤器（Bloom Filter）

在缓存前置一层布隆过滤器，存储所有合法 key 的哈希指纹。只有完整装载了合法集合并正确维护新增事件时，未命中才可作为不存在的依据。装载延迟或新增漏同步会误拒绝真实数据，此时必须回源或暂时绕过过滤器。

**核心特性**：
- 对已加入且未错误清除的元素，标准结构不产生假阴性；业务集合同步不完整时不具备这个保证
- 判断"存在"时有一定误判率（False Positive），可接受
- 标准布隆过滤器不支持删除（需 Counting Bloom Filter）

下面是接口中立伪代码，所有位操作须由实际部署的已连接客户端实现并处理错误；不绑定node-redis版本，也没有执行：

```text
装载：对每个合法key，计算k个位置并把位设为1
查询：读取同样k个位置；任一为0且完整装载/新增同步可信时，判不存在
否则进入普通缓存读取：
  miss → 读DB → 将结果或明确负缓存标记按TTL保存
  标记NULL → 返回null；其他缓存值 → 按约定格式解析
```

标准结构的概率性质不替代集合同步；重启、故障装载或同步落后时回源，避免误拒绝真实用户。位操作返回类型和批处理失败语义由所选客户端维护者合同决定。

**关键参数怎样一起选？** 先估计要加入的元素数 $n$ 与目标假阳性率 $p$，再选择位数组长度 $m$ 和哈希数量 $k$。在常用均匀散列近似下，$m \approx -n\ln(p)/(\ln 2)^2$、$k \approx (m/n)\ln 2$；要求更低误判率通常需要更多位和哈希计算，不能只把 $k$ 调大。固定容量下不断超量加入会提高误判率，需重建或按实现扩容。[Redis 的 BF.RESERVE](https://redis.io/docs/latest/commands/bf.reserve/)以 `capacity` 与 `error_rate` 接收这组目标，并说明哈希数量取整及扩容子过滤器的额外成本；不要把通用位图伪代码当作已经配置好该功能。容量与误判率还不负责同步新增、删除及真实数据版本。

---

## 大 key 与热 key：先分清单次成本和访问集中

**大 key** 关注值的字节数、聚合成员数以及一次命令要处理多少内容；**热 key** 关注某个时间窗口里访问是否集中到少数 key。两者可以同时出现，也可以独立出现：一个很小的商品状态值可能被频繁读取，一个很大的历史列表可能几乎无人访问。没有跨业务通用的大小或 QPS 阈值，要结合实例容量、命令与延迟预算判断。

大值全量读取会增加序列化、网络传输和客户端处理成本，大型聚合上的全量命令或同步释放还可能拖长服务端执行；热 key 则可能让某个节点的 CPU、网络或请求队列先饱和。Cluster 把一个 key 分配到一个 slot，不会自动把同一个 key 的工作拆到多个主节点；因此增加分片未必能缓解单 key 热点。[Cluster 规范](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)说明按 key 计算 slot 的路由方式。数据类型、命令成本与大对象拆分另见 [Redis 数据结构与使用场景](redis-data-structure.md)。

### 怎样定位，而不是只看实例总 QPS

先把延迟异常对齐到实例、命令、时间窗口与业务 key，再区分高频、小值、大值和慢命令。下面各项是互补证据，不能把一种计数当成所有问题的答案。

| 要确认的问题 | 可用证据 | 判断边界 |
|---|---|---|
| 哪些 key 被密集访问 | 应用或代理在固定窗口按 key 采样聚合次数、读写比例和返回字节 | 多实例汇总与采样率要明确；高基数标签需限制，避免观测本身失控 |
| 服务端哪些对象频率较高 | 在已有 LFU 策略适用时，用 `redis-cli --hotkeys` / `OBJECT FREQ` 辅助定位 | 返回近似对数频率，既非精确访问次数，也非当前窗口 QPS；不要只为巡检贸然改变淘汰策略 |
| key 是否很大 | `--bigkeys` 查看类型相关大小或成员数，`--memkeys` / `MEMORY USAGE` 查看内存 | 成员数和内存字节不是同一指标；聚合类型的内存统计还受采样影响 |
| 是否有昂贵命令 | `SLOWLOG GET` 结合命令、参数与时间分析 | 慢日志主要记录服务端命令执行时间，不包含客户端通信等 I/O；高频但很快的 GET 可以没有慢日志 |

[redis-cli 文档](https://redis.io/docs/latest/develop/tools/cli/)区分这些扫描模式，并说明 `--hotkeys` 要求 LFU 策略；[OBJECT FREQ](https://redis.io/docs/latest/commands/object-freq/)、[MEMORY USAGE](https://redis.io/docs/latest/commands/memory-usage/)和 [SLOWLOG GET](https://redis.io/docs/latest/commands/slowlog-get/)分别给出上述统计边界。扫描仍要控制批量与速率，Cluster 应覆盖相关主节点；`SCAN` 是增量遍历，不是某一时刻的完整快照。[SCAN 文档](https://redis.io/docs/latest/commands/scan/)

### 发现热 key 后，按瓶颈选择缓解手段

对允许短时旧值的读热点，可以评估进程内 L1 或客户端缓存，把重复读取挡在 Redis 之前；失效通知、断线清理、容量和 TTL 仍按前文的多级缓存合同处理。允许副本旧值时，也可分担读流量，但不能把复制延迟忽略。若缓存失效引起集中重建，再用下节的 single-flight、互斥重建或逻辑过期限制回源，避免把 Redis 压力转给数据库。

对大 key，应限制全量读取，按访问模式分桶、拆 key 或有界读取；拆分后重新评估原子性、过期、跨 slot 操作和客户端合并成本。删除可重建大对象时，可评估 `UNLINK` 将内存回收移到后台，但后台资源仍会消耗，不能由此声称容量立即释放。[UNLINK 文档](https://redis.io/docs/latest/commands/unlink/)

对写热点，L1 不能分担权威写。可在业务允许时拆分可合并计数、批量写入或限制入口并发；若每次操作都必须针对同一个权威状态串行校验，就不能仅通过复制多个 key 绕开不变量。应根据 CPU、网络、命令成本与队列等待选择措施，并在改动后核对同一窗口的尾延迟、错误率和后端负载。以上是工程设计建议，本文未运行压测，也没有通用提速倍数。

## 缓存击穿（Cache Breakdown）

**定义**：某个**热点 key** 在缓存过期的瞬间，大量并发请求同时穿透到数据库，造成数据库瞬时压力激增。

### 方案一：互斥锁（Mutex Lock）

缓存失效时只允许一个请求重建缓存，其他请求等待或降级返回：

下面用协议级伪代码说明单实例互斥重建，未在完整服务运行：

```text
缓存 miss 后再次检查缓存
owner = 每次获取生成的不可预测唯一值
SET lock:key owner NX EX lease_seconds
若获取失败：有截止时间地等待、读取已回填值或降级；不无限递归
若获取成功：读取 DB → 校验版本/剩余租约 → 回填缓存
finally：原子比较 lock:key 的值，仅仍等于 owner 时删除
```

唯一 owner 与原子比较删除防止请求 A 租约到期后误删请求 B 的锁。租约不保证 A 一定在到期前完成，A 失去租约仍写旧缓存也会造成竞争；必要时对回填版本做条件校验或停止旧工作。数据库关键写还需要其自身版本或 fencing 合同。Redis 主从异步复制的故障切换也有锁丢失边界，不能把此缓存优化当作通用强一致分布式锁。[Redis 分布式锁文档](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)说明唯一值、有限租约与安全释放。

### 方案二：逻辑过期（Logical Expiration）

在 value 中附加逻辑过期时间，Redis 层可另设容量与保留期。到期时允许读请求返回约定范围内的旧值。下面只演示逻辑过期读法，刷新还须合并并发、捕获异常、限制旧值最长寿命，不能每个过期请求都启动一个任务：

```text
读取 {data, expireAt, dataVersion}
未逻辑过期 → 返回data
过期且仍在允许旧值窗口 → 合并同key刷新，返回旧data
刷新任务 → 有界读DB，处理错误并条件写入新版本和过期时间
超过最大旧值期限/冷启动/被淘汰 → 按合同回源、等待或降级
```

---

## 缓存雪崩（Cache Avalanche）

**定义**：大量 key **同时过期**，或 Redis 实例宕机，导致所有请求涌入数据库，引发数据库崩溃的连锁反应。

### 解决方案

**1. TTL 随机抖动（Jitter）**

```text
ttl = 基础TTL + 受控随机偏移       # 数字由旧值窗口与负载决定
cacheWrite(key, value, ttl)
```

**2. 多级缓存（Multi-Level Cache）**

```
请求 → L1: 进程内缓存（lru-cache / node-cache）→ L2: Redis → L3: 数据库
```

L1 能减少网络查询，但实际命中率与延迟取决于负载。Redis 宕机时只能按业务允许的旧值窗口兜底；权限、余额等需要权威校验的数据不能无条件从旧缓存返回。

**3. 熔断与降级（Circuit Breaker）**

Redis 不可用时，熔断直接降级（返回默认数据或 503），不将压力传导到数据库。用有界并发、超时及按业务定义的降级实现，所选库需另外核验版本。

---

## 缓存一致性：延迟双删策略

回到开头的原例。B 在第 3 秒删过一次，又在第 5 秒补删，A 第 8 秒才回填，C 仍会命中 v1。只把补删改到第 8.5 秒，这次就能删掉 v1。可要是还有一个读请求也在第 2 秒提交前读到了 v1，一直拖到第 307 秒才执行 `SET o17 v1 EX 300` 呢？这份旧值要到第 607 秒才过期。只要没限制旧请求最晚何时能回填，固定延迟的补删就可能早到。

这里讨论的是**先提交、再删、稍后补删**。另一种做法是先删、再写库、再删。它还给了读请求在提交前查到旧数据的机会。对照这两种策略，先画出每次读库和回填的位置再判断。

```text
databaseCommit(id, changes)
cacheDelete(key)                   # 第一次失效
durableRetryQueue.enqueue(delete_key=key, not_before=稍后)  # 第二次失效
```

删除失败要能重试，补删任务要能在进程崩溃后恢复。上面的伪代码只表示顺序，提交后、入队前崩溃仍会漏掉任务。可参考[事务发件箱模式](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)，在业务事务内同时记录待失效的键，再由后台投递和重试，处理方还要能应对重复投递。即使两次删除都成功，也挡不住更晚的回填。

要拒绝旧回填，仅比较缓存里现有值的版本还不够，第 3 秒的空键没有版本可比。若采用版本校验，必须保留能识别旧值的依据，并让校验和写入不可被其他写入插队。使用锁或订阅 Binlog 同样要考虑失效延迟、故障和所有写入路径。

---

## Redis 持久化：RDB vs AOF

| 对比维度 | RDB（快照） | AOF（追加日志） | 同时启用RDB与AOF |
|---------|------------|----------------|--------------------|
| **持久化方式** | 按时间间隔全量快照 | 记录每条写命令 | 两者结合 |
| **重启恢复** | 加载快照 | 加载并重放日志；受重写与格式影响 | 同时启用时优先从 AOF 恢复；AOF 可包含 RDB 前导 |
| **数据丢失风险** | 可能丢失最近快照后的修改 | `everysec` 通常约有一秒的未同步窗口；异常存储情况还需考虑 | 取决于实际 AOF 同步、备份与恢复配置 |
| **文件体积** | 受数据量与压缩影响 | 受写量、重写和格式影响 | 没有固定大小排序 |
| **适用场景** | 可接受丢失快照后数据 | 按可容忍丢失窗口选择同步策略 | 结合恢复演练选择；不等于金融账本事务保证 |

```bash
# redis.conf 启用 RDB + AOF 混合持久化（配置示意，须核对部署版本）
appendonly yes
appendfsync everysec       # 每秒 fsync，兼顾性能与安全
aof-use-rdb-preamble yes   # AOF 文件头嵌入 RDB，加速重启
```

---

### fork 会让内存立刻翻倍吗

后台 RDB 保存和 AOF 重写会创建子进程；父进程继续处理请求，子进程写出对应持久化结果。操作系统采用写时复制（COW）：初始共享已有内存页，之后父进程修改相关页时才产生额外副本。因此不能把父、子进程各自的 RSS 直接相加，推断物理内存已完整翻倍。

额外内存仍可能很大：子进程存活越久、期间被修改的页越多，COW 开销越高；还要计入页表、缓冲和其他内存。高写入、慢盘、大数据集下，峰值可以接近再复制大量数据，不能据“有 COW”就不给内存余量。`fork` 本身需要复制页表等工作，也可能暂停主线程一段时间，应观察实际持久化耗时、fork 延迟、COW 峰值及容器内存限制。

[Redis 官方持久化说明](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)还区分了版本：Redis 7.0 起的多部分 AOF 在重写期间生成新 base 文件，并把新写入记录在增量 AOF 中，最后通过 manifest 切换文件集合。不要把“追加命令”“fsync 同步”和“后台重写”当成同一个动作；恢复与丢失窗口仍取决于实际配置和故障条件。

## Redis 高可用：主从 → 哨兵 → 集群

```mermaid
flowchart LR
    subgraph 主从复制
        M1[Master] -->|异步复制| S1[Slave 1]
        M1 -->|异步复制| S2[Slave 2]
    end

    subgraph Sentinel 哨兵
        Sen1[Sentinel 1] & Sen2[Sentinel 2] & Sen3[Sentinel 3]
        Sen1 -- 监控/故障转移 --> M1
    end

    subgraph Cluster 集群
        N1[Node1\nSlot 0-5460] <--> N2[Node2\nSlot 5461-10922]
        N2 <--> N3[Node3\nSlot 10923-16383]
    end
```

### 主从复制（Replication）

- Master 处理写请求，Slave 异步同步数据，Slave 可分担读压力
- 异步复制存在复制延迟，Slave 读取可能获得旧数据
- Master 宕机需手动切换，无自动故障转移

### Sentinel（哨兵模式）

- [官方建议至少3个独立Sentinel](https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/)，以便多数派授权具有冗余；具体quorum仍须配置
- Master 失效时，获得故障转移授权的 Sentinel 选择合适副本晋升，并重配其他副本（Failover）
- 适合数据量不超过单机内存的场景，提供高可用但不提供水平扩容

### Cluster（集群模式）

- 数据按Hash Slot（共16384个）分布在多个Master节点，见[Cluster规范](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)
- 每个 Master 可配置 Slave 副本，兼顾高可用与水平扩容
- 客户端需支持实际部署的Cluster协议与重定向合同
- 跨 slot 的 multi-key 操作受限（需使用 Hash Tag `{tag}` 保证同 slot）

### 部署差异与单节点故障，先说明节点角色

Sentinel 在一组主从 Redis 外运行监控与故障转移进程，数据仍由这一组主从保存；客户端通过 Sentinel 发现当前主节点，Sentinel 本身不代理普通数据请求。它适合数据和写负载仍能由单个主节点承担、但需要自动切换的场景。即使监控多个独立主从组，也不会自动把它们组成一个分片键空间。[Sentinel 文档](https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/)

Cluster 则由多个数据主节点分担 16384 个 slot，各主节点可有副本；节点通过集群协议传播状态，客户端处理 slot 路由和重定向，通常不再另靠 Sentinel 完成集群的故障转移。容量与不同 key 的写工作可以分散，但同一 key、跨 slot 多 key 操作和客户端兼容性仍是边界。[Cluster 规范](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)

| 故障对象 | Sentinel 部署 | Cluster 部署 |
|---|---|---|
| 一个副本 | 主节点通常继续服务，但冗余减少；恢复副本并检查复制追赶 | 相关主节点通常继续服务，但其故障接管余量减少 |
| 一个数据主节点 | Sentinel 按故障判定与选举条件，提升合适副本，重配其他副本；客户端重新发现并连接新主 | 对应主节点的合适副本在满足选举条件后晋升，接管该主的 slot；客户端刷新路由或处理重定向 |
| 一个 Sentinel 进程 | 数据节点未必受影响；是否仍能自动切换取决于剩余 Sentinel 与配置 | Cluster 数据节点使用自身的故障检测与选举，不能把 Sentinel 数量套作其票数 |

Sentinel 的 `quorum` 用于对主节点不可达形成客观故障判断，实际发起故障转移还要获得 Sentinel 多数派授权；“达到 quorum”不等于切换必定成功。Cluster 的副本接管也需要足够主节点参与投票及合适副本；没有可接管副本或失去主节点多数派时，不能承诺自动恢复。某些 slot 不可用时的服务范围还受集群配置影响，回答“挂一节点”前必须交代主从角色、拓扑与故障条件。[Sentinel 的 quorum 与多数派](https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/#configuring-sentinel)、[Cluster 的可用性与故障转移](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)

两种方案都使用异步复制，切换可能丢掉尚未复制的已确认写；旧主恢复后应按新的拓扑重新同步，不能把旧主直接当成另一份可合并的权威数据。客户端遇到超时也不能据此断定写入没发生，重试写操作仍需业务幂等。高可用解决部分节点故障，不等于零中断或零丢失。

---

## Agent 后端意义：Semantic Cache 减少 LLM 调用成本

对于 AI Agent 后端，LLM API 调用（如 GPT-4、Claude）是最大的成本来源之一。**Semantic Cache（语义缓存）**通过将用户 Prompt 向量化，匹配相似历史问答来复用结果，而不是等待精确字符串匹配。

例如租户 A 问“上周已付款订单总额”，向量检索找到相似问题后，仍需核对租户、权限、时间窗口、数据版本、模型/提示版本及工具合同。只有这些条件符合复用政策才返回旧答案；否则重新计算。相似度不能区分“包含退款”和“不含退款”，也不能证明订单数据没有更新。

语义缓存是工程取舍，需在同一业务数据集上测错误复用率、合格任务成本和命中率。原文没有真实实验，因此这里不给命中率或节省倍率；精确缓存与语义缓存都要避免跨租户泄漏。向量距离到相似度的换算还取决于所选度量，不能任意写 `1-score`。

---

## 常见误区

**误区一：认为缓存与数据库可以强一致**  
本文不协调跨DB写入与缓存失效的简单Cache-Aside协议存在旧值窗口，不能凭TTL或双删声称强一致。付款等强约束动作在权威事务内验证；缓存是否划算依据读写负载与旧值合同，而非只能读多写少。

**误区二：缓存不设 TTL，依赖手动删除**  
手动删除逻辑有遗漏风险，Redis 内存会持续增长直到触发 OOM 或 `maxmemory-policy` 强制淘汰。对可失效业务缓存，TTL 是兜底的一种方式；固定规模、明确删除与容量策略的缓存可使用其他生命周期合同。重点是容量、旧值窗口和恢复均有边界，不能以“永不过期”替代管理。（参见 [Redis key eviction](https://redis.io/docs/latest/develop/reference/eviction/)）

**误区三：Write-Behind 适合所有高写场景**  
没有持久日志或尚未提交的异步写，在宕机时可能丢失；可靠日志可改变恢复合同，但缓存受理仍不等于业务DB提交。订单/付款按业务事实、恢复和对账要求设计。

**误区四：布隆过滤器可以替代缓存空值**  
布隆过滤器适合拦截"从未存在"的 key（如随机 ID 攻击），但无法处理"曾经存在、后被删除"的 key——被删除的数据无法从布隆过滤器中移除（标准实现），可能误判为"存在"。两种方案可结合使用。

---

## 面试常问要点

- **Cache-Aside 写时为何删缓存不更新？**  
  并发写场景下更新缓存可能导致旧值覆盖新值（Race Condition），删除是更安全的幂等操作，下次读时自然触发缓存重建。

- **先删缓存还是先更新 DB？**  
  推荐先更新 DB 再删缓存。先删缓存期间若有读请求，会将旧 DB 数据回填缓存，产生脏数据；且 DB 写失败时缓存已被清空，需额外处理。延迟双删可进一步收窄不一致窗口。

- **布隆过滤器能删除元素吗？**  
  标准 Bloom Filter 不支持删除（位无法撤销）；Counting Bloom Filter 用计数位替代单位，支持删除但内存占用更大。

- **逻辑过期和 TTL 过期的核心区别？**  
  TTL 过期会产生 Cache Miss，触发 DB 查询；逻辑过期允许在约定窗口返回旧值并刷新；冷启动、淘汰或刷新失败时仍可能没有可用缓存，并非始终命中。

- **Redis Sentinel 和 Cluster 如何选型？**  
  数据量在单机范围内、需要高可用自动故障转移 → Sentinel；数据量超出单机内存或需水平扩容写能力 → Cluster。

- **RDB 和 AOF 如何选型？**  
  按RPO、RTO、数据是否可重建选择RDB、AOF或同时启用，并实际做恢复演练；开启两种持久化与AOF采用RDB前导是不同配置维度。`everysec` 不构成强一致或零丢失保证，重要业务事实仍按权威数据库的事务和恢复合同保存。

- **什么是 Semantic Cache？适合 Agent 的哪类场景？**  
  语义缓存用向量相似度代替精确字符串匹配，适合 FAQ 问答、知识检索、代码解释等问题集中、答案可重复利用的 LLM 调用场景，收益须测量，错误复用率和权限隔离必须一起验收。

## 面试口述与教学补充

“我用 DB 保存事实，Redis 与 L1 提供允许过期的读视图。写 DB 后删除 Redis，并让各进程按失效通知或版本清理 L1，但仍检查晚回填、通知断线和删除失败的窗口。持久化解决重启恢复，主从和 Cluster 解决部分可用性或容量问题，都不会自然保证缓存与 DB 原子一致。关键业务动作回到权威事务校验。”

以下为教学模拟追问，不是来源面经原题：

- **锁租约到期后旧请求释放锁，会发生什么？** 无条件 DEL 会删除新 owner 的锁；原子比较 owner 再删，且另行约束旧持有者继续回填。
- **L1 的通知连接断开，但缓存还没过期，继续返回吗？** 按一致性合同清理或降级，不能假设断线期间没有变更。
- **开启 AOF everysec，能把 Redis 当付款事实源吗？** 要看丢失窗口、故障切换、事务和对账要求；配置名称本身不给零丢失或跨 DB 一致保证。

## 过期删除与内存淘汰是两套机制

TTL 决定一个 key 到何时不再有效；物理清理不意味着为每个 key 配一只到点必然执行的定时器。[Redis `EXPIRE` 的官方说明](https://redis.io/docs/latest/commands/expire/#how-redis-expires-keys)区分被动过期与主动过期：客户端访问已超时的 key 时识别并删除；对带过期时间的键，服务端还会周期性抽样检查并清理，避免从不再被访问的过期键一直残留。清理工作和资源预算有关，不能把设置 TTL 理解为每个 key 的内存都在某一毫秒准时释放。

内存淘汰则是在配置的容量压力与 `maxmemory-policy` 下选择牺牲对象，可能处理尚未到 TTL 的 key；它不等同于过期扫描。排查时分别看逻辑有效期、实际访问与过期清理、内存水位和淘汰策略。业务优惠券截止时间等权威规则仍应在使用时校验，不能用 Redis 清理事件代替业务到期判断。

## 内存不够时：候选集合与淘汰算法分开回答

先确认 `maxmemory`、当前内存与是否允许丢掉缓存，再选择候选键集合。`allkeys-*` 从全部键选；`volatile-*` 只从设置了过期时间的键选，若没有这样的候选，会表现得像 `noeviction`。`noeviction` 不主动牺牲键，无法接纳需要更多内存的写入时返回错误，读现有数据仍可继续；它不是自动扩容。[Redis key eviction](https://redis.io/docs/latest/develop/reference/eviction/)

| 策略族 | 用什么判断牺牲对象 | 适用边界 |
|---|---|---|
| `allkeys-lru` / `volatile-lru` | 近似最近最少使用 | 能适应近期热点，但顺序扫描可能挤掉常用键 |
| `allkeys-lfu` / `volatile-lfu` | 近似访问频率，结合衰减 | 热点稳定时可评估；旧热点若不衰减会长期占位 |
| `allkeys-random` / `volatile-random` | 随机候选 | 不维护精细热度，命中效果取决于负载 |
| `volatile-ttl` | 候选中剩余 TTL | TTL 表达业务可牺牲顺序时才有意义 |
| `noeviction` | 不淘汰，容量不足时拒绝相应写入 | 调用方必须处理错误和容量告警 |

这是便于解释常见策略的分组，并非所有 Redis 版本的完整枚举。下文实现固定为 **Redis 7.2.7**；滚动文档中的后来新增策略不代表原面试环境。

### LRU、LFU 都有预测失误和维护成本

精确 LRU 要维护访问顺序；Redis 用抽样与候选池近似选择，增大 `maxmemory-samples` 会增加选样工作，是否改善命中需测量。纯 LFU 只积累历史次数会让过去的热点难以下降，还会遇到计数溢出、维护成本与新键冷启动；Redis 因此采用有上限的概率分值、时间衰减与候选采样。LRU 看“最近”，LFU 更关注“近期频率”，两者都不能预知未来请求，也没有所有负载通用的最优策略。

### Redis LFU 的分值为什么不能当精确业务计数

在 [Redis 7.2.7 的 `evict.c`](https://raw.githubusercontent.com/redis/redis/7.2.7/src/evict.c) 中，对象原有的 24 位 `lru` 元数据在 LFU 模式复用为 **16 位时间信息 + 8 位频率分值**。新对象的初始分值常量是 5；计数到 255 饱和。`LFULogIncr` 使用概率递增，设当前分值为 $c$、配置 `lfu-log-factor` 为 $f$，未饱和时的递增概率为：

$$
p = \frac{1}{\max(c-5,0)\,f+1}
$$

例如 $c=10,f=10$ 时，下一次可计数访问触发加一的概率是 $1/51$，不是每次都增加一。这是依据源码公式的教学计算，未运行随机实验，不能从分值 10 反推出真实访问总数。

![Redis 7.2.7 LFU复用24位元数据，按时间衰减频率分值，再概率递增；淘汰时在抽样候选中比较估计分值，而非精确访问次数](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/redis-cache-lfu-estimate-v1.dark.png)
*图：访问历史被压缩成有限分值；衰减、概率递增和候选采样分别控制旧热点、计数尺度和搜索成本。*

`LFUDecrAndReturn` 按已过去的衰减周期数减少分值，最低为 0；`lfu-decay-time=0` 时关闭衰减。核对这一固定版本要读函数体：附近旧注释仍有“减半”描述，但实际代码是按周期数做饱和减法，不能把注释当现行实现。元数据更新时间与分值发生在实现规定的访问路径，候选评估也会计算衰减，不是为每个 key 创建独立定时器。[同版本 `server.h` 的对象字段与初始常量](https://raw.githubusercontent.com/redis/redis/7.2.7/src/server.h)

增大 `lfu-log-factor` 会降低高分时继续递增的概率，延后饱和，同时降低低访问量间的区分度；缩短衰减周期能更快忘掉旧热点，也可能损失对间歇热点的保护。调参要同时观察命中率、`evicted_keys`、拒绝写入、CPU和尾延迟，按真实工作负载比较，不能保证命中或性能固定提升。LFU 的目标是低成本估计淘汰价值，并不保证精确次数；审计、计费等精确统计应采用另行设计的计数与持久化合同，不能读取 LFU 分值替代。

## 布隆过滤器重建：覆盖未确认时，阴性结果也不能拒绝

[Redis 的布隆过滤器说明](https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/)解释了近似成员判断与容量、误判率的关系。这里的假阳性率以**实际不在集合中的查询**为分母，不能理解成“所有肯定回答中错误的比例”。标准布隆过滤器无假阴性的性质还依赖：本应存在的元素确实已按同一规则加入当前过滤器。

重建时可以保留旧版本服务读取，从权威数据的已知快照与水位构造新版本，同时记录并追上构建期间的新增变化；验证覆盖范围与增量水位后，再按明确版本规则切换。具体用双写还是日志追赶，要依据已有的一致性合同设计，不能只把两个数组交换一下就声称数据完整。

若新过滤器漏同步了已存在元素，其阴性结果就不能用来直接拒绝请求，应回查权威来源或使用保守路径。普通布隆过滤器不能直接删除某一元素的共享位；旧元素残留可能增加假阳性，但误删共享位会破坏正确性。哈希函数、种子、容量与编码都要随版本保持一致，原项目未公开的哈希名称和数量不能由面试记录推断。

## 练一练

### 高频考点题 1：写时删缓存

Cache-Aside 模式下，更新数据库后为什么一般删除缓存而不是更新缓存？

- A. 删除比更新快
- B. Redis 不支持对已有的 key 做更新操作
- C. 并发回填可能留下旧值
- D. 删除可以节省内存

**答案：C。** 两个写请求先后更新 DB，但回填缓存的顺序可能相反，删除让下次读重新加载。

### 高频考点题 2：缓存穿透

请求的 key 在缓存和数据库里都不存在，每次都打到数据库。这叫什么？

- A. 缓存雪崩
- B. 缓存穿透
- C. 缓存击穿
- D. 缓存预热

**答案：B。** 可以缓存空值（短 TTL）或用布隆过滤器拦截。

### 高频考点题 3：L1 读到旧值

Redis 里的 key 已删除，进程内 L1 缓存却还是旧值。原因可能是？

- A. Redis 删除失败了
- B. 数据库那边的更新其实没有成功提交
- C. 失效没送达，或旧值被回填
- D. 网络带宽不足

**答案：C。** 多级缓存要处理失效通知和回填竞争，比如用版本号拒绝旧值回填。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../../interview/bytedance/base/bytedance-base-36.md)
- [百度网盘后端二面：图生图工作流、任务管理与缓存一致性](../../../interview/baidu/ai/baidu-ai-5.md)
- [蚂蚁后端一面：多级缓存、库存容灾与消息选型](../../../interview/antfin/base/antfin-base-1.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [腾讯 WXG 一面：跨语言 RAG、消息幂等与算法](../../../interview/tencent/base/tencent-base-3.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [快手商业化效果营销一面：多 Agent 协作、Netty 与限流](../../../interview/kuaishou/ai/kuaishou-ai-4.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [快手 AI 应用实习面试：模型服务、RAG 与分类评估](../../../interview/kuaishou/ai/kuaishou-ai-15.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../../interview/tencent/ai/tencent-ai-35.md)
- [拼多多提前批一面：Agent 超时、消息可靠性与线上排障](../../../interview/pinduoduo/ai/pinduoduo-ai-2.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [美团本地核心一面：缓存一致性、库存故障与 Agent 记忆](../../../interview/meituan/ai/meituan-ai-4.md)
- [百度后端二面：Agent 风险、缓存与索引](../../../interview/baidu/ai/baidu-ai-9.md)
- [快手二面：事务快照、缓存与 Agent 项目复盘](../../../interview/kuaishou/ai/kuaishou-ai-23.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [字节 Agent 实习：生成质量、多智能体与缓存](../../../interview/bytedance/base/bytedance-base-52.md)
- [快手主站 SRE 一二三面：Agent Skill、性能排障与数据链路](../../../interview/kuaishou/ai/kuaishou-ai-5.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../../interview/alibaba/ai/alibaba-ai-36.md)
- [蚂蚁暑期面经：线程池、数据来源与多 Agent 评测](../../../interview/antfin/ai/antfin-ai-14.md)
- [字节 TikTok 后端一面：双 Agent 追问、MySQL 与互斥锁](../../../interview/bytedance/base/bytedance-base-85.md)
- [腾讯混元后台开发二面：推理调度、队列与缓存故障](../../../interview/tencent/ai/tencent-ai-30.md)
- [网易后端开发秋招一面：缓存一致性、死锁与分布式锁](../../../interview/netease/base/netease-base-1.md)
- [快手效果营销实习一面：意图路由、模型容错与业务校验](../../../interview/kuaishou/ai/kuaishou-ai-18.md)
- [字节抖音研发一面：Agent 执行范式与缓存恢复](../../../interview/bytedance/base/bytedance-base-69.md)
- [字节后端与 Agent 开发一面：Java、数据库治理与系统设计](../../../interview/bytedance/base/bytedance-base-82.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [蚂蚁后端 AI 开发一面：Agent、Redis 与短链系统](../../../interview/antfin/ai/antfin-ai-3.md)
- [腾讯后端多轮复盘：热 Key、缓存一致性与库存](../../../interview/tencent/base/tencent-base-2.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
- [快手商业化 Java 实习一二面：缓存、JVM 与 AI Coding](../../../interview/kuaishou/ai/kuaishou-ai-25.md)
<!-- interview-source-history:end -->

## 参考资料

Redis 滚动文档原核验于 2026-10-02，本次在 2026-12-27 复核旁路缓存、SET、DEL 和客户端失效通知。本文配置、客户端片段与协议伪代码未在完整 Redis/DB 服务运行，无性能实验结论。

- [MySQL 8.4：关系模型与 SQL](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/what-is-mysql.html)（MySQL/Redis 比较段核验于 2026-11-29）
- [MySQL 8.4：InnoDB 事务、约束与持久页](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-introduction.html)（2026-11-29 核验）
- [MySQL 8.4：Buffer Pool 缓存数据与索引页](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-buffer-pool.html)（2026-12-02 核验）
- [MySQL 8.4：Buffer Pool 刷页](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-buffer-pool-flushing.html)（2026-12-02 核验）
- [Redis：数据类型与访问语义](https://redis.io/docs/latest/develop/data-types/)（比较段核验于 2026-11-29）
- [Redis：MULTI/EXEC 与无运行期回滚边界](https://redis.io/docs/latest/develop/using-commands/transactions/)（2026-11-29 核验）
- [Redis：旁路缓存与写后失效](https://redis.io/docs/latest/develop/use-cases/cache-aside/)
- [Redis：DEL 返回值](https://redis.io/docs/latest/commands/del/)
- [Redis client-side caching](https://redis.io/docs/latest/develop/reference/client-side-caching/)
- [Redis key eviction](https://redis.io/docs/latest/develop/reference/eviction/)

- [Redis：Persistence（RDB/AOF与恢复）](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
- [Redis：SET（NX与过期）](https://redis.io/docs/latest/commands/set/)
- [Redis：Distributed locks（有限租约与安全释放）](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)
- [Redis：Replication（异步复制边界）](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/)
- [Redis：BF.RESERVE（容量、误判率与哈希数量）](https://redis.io/docs/latest/commands/bf.reserve/)

- [Redis 7.2.7：LFU 函数与候选选择](https://raw.githubusercontent.com/redis/redis/7.2.7/src/evict.c)
- [Redis 7.2.7：对象元数据与 LFU 初值](https://raw.githubusercontent.com/redis/redis/7.2.7/src/server.h)

- [Redis：CLI 扫描模式与 LFU 热 key 条件](https://redis.io/docs/latest/develop/tools/cli/)（2026-12-13 核验）
- [Redis：OBJECT FREQ 的近似频率](https://redis.io/docs/latest/commands/object-freq/)
- [Redis：MEMORY USAGE 的字节与采样](https://redis.io/docs/latest/commands/memory-usage/)
- [Redis：SLOWLOG GET 的执行时间边界](https://redis.io/docs/latest/commands/slowlog-get/)
- [Redis：SCAN 增量遍历](https://redis.io/docs/latest/commands/scan/)
- [Redis：UNLINK 后台内存回收](https://redis.io/docs/latest/commands/unlink/)
- [Redis：Sentinel 部署、quorum 与故障转移](https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/)（2026-12-13 核验）
- [Redis：Cluster 分片、选举与异步复制边界](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)（2026-12-13 核验）
- [Redis 官方持久化：RDB、AOF 与重写机制](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
