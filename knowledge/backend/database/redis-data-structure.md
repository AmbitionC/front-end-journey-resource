一次会话已用 10 个 token。两个请求又分别用了 2 个和 3 个，为什么最后只记了 13 个？先看图中 String 和 Hash 两行，分清操作的对象是整个值还是其中一个字段。再看会话例子中两个请求各自读到了什么。

![按顺序性、唯一性、典型命令和适合场景比较 Redis 六种类型：String 存单个值，INCR 和 GET 为 O(1)，适合计数和缓存值；Hash 字段唯一，HSET 和 HGET 为 O(1)，适合对象的多个字段；List 保持插入顺序且可重复，单元素 LPUSH 和 RPOP 为 O(1)，适合队列和最近 N 条；Set 无序且成员唯一，SADD 和 SISMEMBER 为 O(1)，适合去重和标签；Sorted Set 按 score 排序且成员唯一，单元素 ZADD 和 ZRANK 为 O(log N)，适合排行榜和优先级队列；Stream 按 ID 追加，用 XADD 和 XREADGROUP，适合消息日志和消费组](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/redis-data-types-order-uniqueness-anim.dark.png)
*图：逐行读：顺序、唯一性和典型命令决定这种类型适合的访问模式；表中复杂度只对所列的单元素命令成立，批量和范围命令另算。*

---

内部编码与配置示例以 Redis 8.4 分支为核验范围（2026-10-15）；默认值不等于部署配置，先用实际版本与 `OBJECT ENCODING` 核对。下列 TypeScript 片段为伪代码，未连接 Redis，也未在固定客户端版本下运行；不提供吞吐或可靠投递保证。下文大写命令按 Redis 客户端交互语法读，`redis.conf` 段落是配置示例，都不能直接当作 Shell 脚本运行。

## Redis 6.0：线程化网络 I/O 不等于并行执行常规命令

解释“Redis 是不是单线程”，先限定版本和工作范围。这里研究固定的 **Redis 6.0.20** 源码，作为原题 Redis 6.0 的一个可核验实现；面经没有给补丁版本或配置，不能声称作者实际运行了 6.0.20。本节不套用后来版本的执行架构，也不说整个 Redis 进程只有一条线程。

![Redis6.0.20通过多路复用获取socket就绪，主线程默认读和解析，启用且条件适用时可用I/O线程读与协议解析；随后主线程执行常规命令，回复写出由主线程或可选I/O线程处理](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/redis-data-structure-redis6-io-command-v1.dark.png)
*图：关注“可选分派”与回到主线程的路径；I/O并行处理没有把常规数据命令变成多个线程同时执行。*

| 环节 | Redis 6.0.20 的边界 |
|---|---|
| 等待连接就绪 | 主事件循环调用多路复用后端，获得可读/可写事件，再调用处理函数；就绪不证明完整请求已到达 |
| socket 读与协议解析 | 默认由主线程处理；启用 I/O 线程并开启读开关，且符合实现适用条件时，可分派给 I/O 线程；主线程也参与处理一部分客户端 |
| 常规命令执行 | 线程读阶段把待执行命令标记并交回，常规数据结构操作与命令逻辑仍在主线程执行，不在每个 I/O 线程上并行运行 |
| 回复写出 | 可由主线程处理，也可在配置与负载条件适用时分派给 I/O 线程；部分写仍须保存未写出的缓冲进度 |

[6.0.20 的示例配置](https://github.com/redis/redis/blob/6.0.20/redis.conf)说明 I/O 线程默认关闭，`io-threads=1` 只使用主线程；启用后默认线程化写，读与协议解析另由 `io-threads-do-reads` 控制。不能看见版本号 6.0 就假定已启用多线程读，也不能把该功能适用于 TLS、复制连接等所有路径。[networking.c](https://github.com/redis/redis/blob/6.0.20/src/networking.c)中的 `postponeClientRead`、`IOThreadMain`、`handleClientsWithPendingReadsUsingThreads` 和 `CLIENT_PENDING_COMMAND` 分支共同说明了分派、等待完成与回到主线程执行的过程。

[同版本 ae.c](https://github.com/redis/redis/blob/6.0.20/src/ae.c)的事件循环先通过后端取得就绪事件，再调用读写回调。多路复用负责“一次等多个连接”，I/O 线程负责在适用配置下分担字节读写或协议解析，两者解决的不是同一层问题。普通命令执行如果耗时很长，仍会拖住主线程；增加 I/O 线程不能自动使它并行。性能取决于请求、网络、命令复杂度和配置，本节只做源码机制分析，没有运行负载实验。

## String（字符串）——最通用的瑞士军刀

[Redis data types](https://redis.io/docs/latest/develop/data-types/) 按 string、hash、list、set、sorted set、stream 等类型定义顺序性、唯一性和访问模式。选型从要做的操作出发，延迟和内存还取决于数据量、编码、命令成本和部署方式。

### 底层实现：SDS（Simple Dynamic String）

Redis String 是对外的类型。可表示为整数的值可能采用整数编码，保存字节串时则可用 SDS（简单动态字符串）。SDS 能直接取长度，多数头部还单独记录分配容量。下面只示意这两个量的用途。

```c
// 概念示意，不是 Redis 8.4 的真实内存布局。
// SDS 有 5/8/16/32/64 型。5 型直接从标志字节取长度，没有独立的容量字段。
struct ConceptualString {
    size_t used;      // 已用字节
    size_t capacity;  // 可分配容量
    char bytes[];
};
```

SDS 相比 C 字符串的优势：
- `O(1)` 获取字符串长度，直接读头部或标志位，不需遍历
- 追加时可预留空间，减少后续重新分配的次数
- 二进制安全（可存任意字节，包括 `\0`）

Redis 8.4 示例配置中的 `proto-max-bulk-len` 默认限制协议中的单个 bulk string 为 512 MB，并可配置；这不是推荐业务值大小。业务上限应按操作成本、网络、内存和延迟预算确定，不存在通用的 1 MB 最佳界线。

### 使用场景

**1. 缓存简单 KV / JSON 对象**

```bash
SET user:1:profile '{"name":"Alice","age":25}' EX 3600
GET user:1:profile
```

**2. 计数器（原子自增）**

```bash
INCR page:home:pv          # 本次自增是原子的；读取、判断再扣减仍不是同一个原子操作
INCRBY order:2024:count 1  # 订单计数
DECR stock:item:42         # 单次减一，不检查库存是否充足。键不存在时结果为 -1
```

**3. 分布式锁**

```bash
# NX：不存在才设置；EX：租约时长，不能阻止过期持有者继续写
SET lock:payment:order_123 "unique_token_per_acquisition" NX EX 30
```

计数器可用于固定时间桶或从首次事件开始计时的限流，但 `INCR` 加 `EXPIRE` 本身不构成滑动窗口；分别发送还可能在计数后、设置过期前失败。按固定窗口合同用事务或脚本原子设置计数与首次过期；若需滑动窗口，另用时间戳集合或明确的滑窗算法，并评估内存与边界突发。

---

## List（列表）——有序序列与流式缓冲

### 底层实现

早期 Redis 使用过 ziplist 与 linkedlist；3.2 引入 quicklist，7.0 的 quicklist 节点改用 listpack。核验的 Redis 8.4 `t_list.c` 同时支持直接 listpack 与 quicklist：小列表可先使用 listpack，增长后按配置与转换条件转为 quicklist，不能把“所有 7.0 以后 List 都只有 quicklist”当成规则。

listpack 用连续内存节省指针开销，内部插删可能移动字节；quicklist 将多个紧凑节点连接起来。实际成本还受节点容量、压缩和元素大小影响。

### 核心命令

```bash
LPUSH queue "taskA"          # 左端插入（生产者）
RPOP  queue                  # 右端弹出（消费者，实现 FIFO）
BRPOP queue 30               # 阻塞弹出，等待最多 30 秒（无任务时挂起，节省 CPU）
LRANGE history:user:1 0 49   # 获取最近 50 条记录
LTRIM history:user:1 0 99    # 只保留最近 100 条，超出自动丢弃
LLEN  queue                  # 队列长度
```

### Agent 后端实战：缓冲 LLM 流式输出 Token

模型接口可通过 SSE 推送增量内容，但网络 chunk、SSE 事件与模型 token 不一一对应。List 可作为允许丢失的单消费缓冲；多个消费者会竞争移除元素，不能直接把同一 List 当作每端均能读取全量内容的广播日志。需要独立消费进度和确认时，应另设消息日志或消费组。

```typescript
// ioredis 示例：生产者将 token 写入 List
import Redis from 'ioredis';
const redis = new Redis();

async function bufferLLMToken(sessionId: string, token: string): Promise<void> {
  const key = `llm:stream:${sessionId}`;
  // 同一事务提交追加与过期，避免两条独立命令之间中断。
  const result = await redis.multi().rpush(key, token).expire(key, 300).exec();
  if (!result || result.some(([error]) => error)) throw new Error("buffer write failed");
}

// Redis 6.2+ 的 LPOP count 在一条命令中移除并返回有界前缀。
async function flushTokenBuffer(sessionId: string): Promise<string[]> {
  const key = `llm:stream:${sessionId}`;
  return (await redis.lpop(key, 256)) ?? [];
}
```

**注意**：256 只是示例批大小，生产按 payload 与延迟预算配置；`MULTI/EXEC` 不会回滚运行期命令错误，须检查结果。弹出后、业务处理前崩溃仍可能丢失；需可靠处理时可设计 processing list 或使用 Redis Streams（`XADD/XREADGROUP`）及确认、接管与业务幂等，专业 MQ 也须核对自身投递合同。

---

## Hash（哈希）——对象存储的最佳实践

### 底层实现

- Redis 8.4 默认 `hash-max-listpack-entries 512`、`hash-max-listpack-value 64`，满足条目数与 field/value 大小等条件的小 Hash 可用 **listpack**；Redis 7.0 前的对应紧凑编码是 ziplist。
- 超出配置条件时转为 **hashtable**；字典查找为平均常数成本，紧凑编码则受条目数影响。字段过期等实现条件也应按实际版本核对，不能只看两个数字。

阈值可通过配置调整：

```bash
hash-max-listpack-entries 512   # Redis 8.4 示例默认值，可配置
hash-max-listpack-value   64    # 普通 Hash 的 field 名和值都要检查字节长度
```

### Hash vs. JSON String 对比

| 维度 | Hash | JSON String |
|---|---|---|
| 读取单个字段 | `HGET key field`，`O(1)` | `GET` 后客户端解析，传输整个对象 |
| 更新单个字段 | `HSET key field value`，`O(1)` | 读-改-写全量覆盖，存在并发风险 |
| 内存占用（小对象） | 满足条件时可用 listpack，仍有条目和编码开销 | 有括号、引号等开销，整体占用要用相同数据实测 |
| 数值原子操作 | `HINCRBY` 直接原子递增整数字段 | 更新 JSON 内的数字可用脚本，或 `WATCH` 后读值再有条件地提交事务 |
| 适合场景 | 字段频繁独立读写的结构化对象 | 对象整体读写，结构复杂或嵌套深 |

### 实战：AI 会话（Session）管理

```typescript
import Redis from 'ioredis';
const redis = new Redis();

interface AgentSession {
  userId: string;
  model: string;
  tokenUsed: number;
  createdAt: string;
}

// 写入会话：各字段独立存储
async function createSession(sessionId: string, data: AgentSession): Promise<void> {
  await redis.hset(`session:${sessionId}`, {
    userId:    data.userId,
    model:     data.model,
    tokenUsed: data.tokenUsed,
    createdAt: data.createdAt,
  });
  await redis.expire(`session:${sessionId}`, 7200); // 2 小时过期
}

// 仅更新 token 消耗，不触碰其他字段
async function incrementTokenUsage(sessionId: string, delta: number): Promise<number> {
  return redis.hincrby(`session:${sessionId}`, 'tokenUsed', delta);
}

// 读取部分字段
async function getSessionModel(sessionId: string): Promise<string | null> {
  return redis.hget(`session:${sessionId}`, 'model');
}
```

回到开头，把计数放在同一个 Hash 的 `tokenUsed` 字段里。两个请求都用 `HGET` 读到 10，各自算出 12 和 13，再依次 `HSET` 写回，最终只剩 13。保持字段不变，改用 `HINCRBY` 分别加 2 和 3。会话一直有效、每条命令都成功执行一次时，`10 → 12 → 15` 和 `10 → 13 → 15` 都得到 15。关键在于把读、加、写交给一条命令。若只存一个整数，用 String 的 `INCRBY` 也能做到。

现在只改一个条件。第二次加 3 前，会话已经过期。[HINCRBY](https://redis.io/docs/latest/commands/hincrby/) 会新建 Hash，从 0 加到 3，原来的用户、模型和过期时间都没了。示例的 `HSET` 与 `EXPIRE` 也分两次发送，中途失败可能留下没有过期时间的新键。若业务禁止恢复过期会话，就要把会话存在性、版本检查和递增放在同一原子操作里，创建时也要一起处理有效期。

---

### 四个分项和一个总数，原子自增够不够

先定义不变量：若总数应始终等于四个分项之和，分别发送五条自增命令会暴露中间状态。单条 `HINCRBY` 原子，不代表多字段更新和分开的读取也成为同一快照。

一种教学选择是只存四个分项，在一个 Hash 上用一条 `HMGET` 读取四项，再在应用侧求和，避免维护冗余总数；缺字段是否为零、整数范围和是否读副本都要事先约定。若必须保存总数，就把相关字段放在同一原子执行边界内，用受限脚本或函数先校验字段、类型、数值范围与本次增量，再同时更新分项和总数，读取时也用一次多字段读取。`HINCRBY` 的范围是有符号64位整数，不能忽略总数溢出，也不能用不精确的浮点计算悄悄改写计数。

这里的原子执行指其他客户端不会插入这段执行，不是失败自动回滚：Redis 事务不回滚运行期命令错误，脚本也不能被当作通用回滚事务；应尽量在写入前排除可预见错误，并定义失败恢复。跨 key 的 Cluster 方案还要核对同槽要求。[Redis 事务](https://redis.io/docs/latest/develop/using-commands/transactions/)、[脚本执行语义](https://redis.io/docs/latest/develop/programmability/)和[HINCRBY 范围](https://redis.io/docs/latest/commands/hincrby/)分别说明这些边界。

最后区分一致性与重复处理：提交成功但客户端超时后重试，仍可能重复加数。需要按稳定事件 ID 去重，并使去重与计数更新共享同一提交合同；复制延迟、持久化丢失窗口和跨系统对账也不由一条脚本消除。上述是设计选择，没有连接 Redis 验证或声称端到端恰好一次。

## Set（集合）——去重与关系运算

### 底层实现

- 全部成员可表示为有符号 64 位整数，且未超 `set-max-intset-entries` 时可用 **intset**；Redis 8.4 默认该阈值为 512。
- Redis 7.2+ 还支持小字符串集合的 **listpack**；8.4 示例默认 `set-max-listpack-entries 128`、`set-max-listpack-value 64`。
- 超出相应条件时转为 **hashtable**；配置与内容决定实际编码。

### 核心命令与场景

```bash
# 用户标签去重
SADD user:1:tags "AI" "backend" "redis"
SISMEMBER user:1:tags "AI"       # 1（存在）
SCARD user:1:tags                # 3（标签数量）

# 社交关系：共同关注
SADD follow:alice "bob" "carol" "dave"
SADD follow:bob   "carol" "dave" "eve"
SINTER follow:alice follow:bob   # 共同关注 carol 和 dave，返回顺序不保证

# 并集：推荐系统扩散
SUNIONSTORE recommend:alice follow:alice follow:bob

# 随机抽奖（不删除）
SRANDMEMBER lucky:pool 3   # 最多取 3 个不同成员，池中只有 2 个就只返回 2 个
# 随机抽奖（删除）
SPOP lucky:pool 1          # 抽走 1 个成员。只要不重新加入，就不会再次抽到该成员
```

对于 AI Agent 平台，Set 可用于**工具集合（Tool Registry）去重**：同一个 Tool 被多个 Agent 引用时，用 Set 存储各 Agent 的可用工具列表，`SINTER` 快速计算两个 Agent 共有的工具。

---

## Sorted Set / ZSet（有序集合）——排行榜与优先级队列

### 底层实现：跳表（Skip List）+ 哈希表

看排行榜时要分清两种查法。查 Alice 的分数要按成员找，查前十名要按分数顺序找。Redis 可以用不同编码来支持它们。

- Redis 8.4 示例默认 `zset-max-listpack-entries 128`、`zset-max-listpack-value 64`，满足对应条件的小集合可用 listpack。
- 超出条件时，核验实现用 **skiplist（跳表）+ hashtable 双索引**；阈值可配置。

```
跳表（按 score 排序，支持范围查询）
hashtable（按 member 查询 score，O(1)）
```

跳表通过随机层高建立稀疏索引；Redis 8.4 的提升概率为 1/4，因此节点层数比例是统计期望。查找、插入和删除的期望复杂度为 `O(log N)`，不是平衡搜索树那样的确定性最坏情况保证；范围输出另加返回数量。

### 核心命令

```bash
ZADD leaderboard 2300 "Bob" 1500 "Alice" 800 "Charlie"

ZREVRANGE  leaderboard 0 2 WITHSCORES     # 降序前3名
ZRANK      leaderboard "Alice"            # 正序排名（0-based）
ZREVRANK   leaderboard "Alice"            # 倒序排名
ZINCRBY    leaderboard 100 "Alice"        # 原子加分
ZRANGEBYSCORE leaderboard 1000 2000       # 按分数范围查询
ZCOUNT     leaderboard 1000 2000          # 分数范围内的成员数
ZREM       leaderboard "Charlie"          # 删除成员
```

### Agent 后端实战：任务优先级队列

ZSet 的 score 充当优先级，实现 Agent 任务调度：

```typescript
import Redis from 'ioredis';
const redis = new Redis();

type TaskPriority = 'critical' | 'high' | 'normal' | 'low';

const PRIORITY_SCORE: Record<TaskPriority, number> = {
  critical: 100,
  high:     70,
  normal:   40,
  low:      10,
};

// 提交 Agent 任务
async function submitAgentTask(
  taskId: string,
  priority: TaskPriority,
  payload: object
): Promise<void> {
  const score = PRIORITY_SCORE[priority];
  // ZPOPMAX 使更大的时间戳先出；本例不声称同优先级 FIFO。
  const finalScore = score * 1e13 + Date.now();
  if (!Number.isSafeInteger(finalScore)) throw new Error("score exceeds integer precision");
  const result = await redis.multi()
    .set(`agent:task:data:${taskId}`, JSON.stringify(payload), 'EX', 3600)
    .zadd('agent:task:queue', finalScore, taskId)
    .exec();
  if (!result || result.some(([error]) => error)) throw new Error("task enqueue failed");
}

// Worker 弹出最高优先级任务
async function popHighestPriorityTask(): Promise<string | null> {
  // ZPOPMAX 弹出 score 最大（优先级最高）的任务
  const result = await redis.zpopmax('agent:task:queue', 1);
  if (!result || result.length === 0) return null;
  const taskId = result[0] as string;
  const data = await redis.get(`agent:task:data:${taskId}`);
  return data;
}
```

两个 `high` 任务的提交时间相差 1 毫秒，后者的分数就高 1，`ZPOPMAX` 先取后者。同一 `taskId` 再入队会更新原成员。若要求同优先级 FIFO，需另定稳定序号和排序规则。上例仅说明排序。payload 可能过期，Worker 弹出后也可能崩溃，生产中还要设计原子认领、处理状态、确认、重投和业务幂等。

ZSet 也可用执行时间戳筛选到期任务，但 `ZRANGEBYSCORE` 只是读取；多个 Worker 还需原子认领，不能读到即视为独占执行。

---

## 时间复杂度对比速查

[Redis commands 参考](https://redis.io/docs/latest/commands/) 为命令记录参数、返回值和复杂度；同一种数据类型里的不同命令也可能有完全不同的成本。

| 命令与操作 | 官方复杂度模型 |
|---|---|
| `GET` / `INCR` | `O(1)`；GET 的网络传输仍与值长度有关 |
| `SET` | 官方标注 `O(1)`；载荷传输和内存处理仍受字节数影响 |
| 单元素 `LPUSH` / `RPOP` | `O(1)`；批量数量另计 |
| `LRANGE` | `O(S + M)`，S 为定位起点的距离，M 为返回数 |
| `HGET` / 单字段 `HSET` | `O(1)`；批量字段数另计 |
| `SISMEMBER` / 单元素 `SADD` | `O(1)`；集合运算按具体命令计算 |
| `SINTER` | 最坏 `O(N × K)`，N 为最小集合大小，K 为集合数 |
| `ZSCORE` | `O(1)`，按 member 查分数 |
| 单元素 `ZADD` / `ZRANK` | `O(log N)`，N 为集合大小 |
| `ZRANGE` | `O(log N + M)`，M 为返回数 |

复杂度描述绑定命令与参数，不能按“增删/集合运算”给整类命令同一个公式；紧凑编码、值大小与返回字节数仍会影响实际延迟。

---

## 内存优化：小对象的 listpack 优化

部分聚合类型在满足配置条件时使用 listpack、intset 等紧凑编码，不能推广到所有 Redis 类型。以 Redis 8.4 中普通小 Hash 的 listpack 为概念示例：

```
listpack 存储（元素少）：
[总字节数:4B][元素数量:2B][field1条目][value1条目]...[结束标记]
每个条目包含编码后的值与用于反向定位的 backlen；没有 ziplist 式尾部偏移字段。
条目连续存放，减少逐项指针开销，插删可能要搬移字节

hashtable 存储（元素多）：
桶数组 → 可能分散的链表节点，访问局部性取决于实际布局和负载
```

比较同一会话存 Hash 和 JSON String 各占多少内存，可以在同一实例用等长键名保存相同字段和值。先用 `OBJECT ENCODING` 记录编码，再看每个键的 [MEMORY USAGE](https://redis.io/docs/latest/commands/memory-usage/) 字节数。对嵌套值默认抽样估算，小样本对照可用 `SAMPLES 0` 取全部嵌套值。改长一个字段再测，就能检查编码和占用有没有变化。下面的配置影响编码选择，调整前还要权衡操作成本。

```bash
# redis.conf
hash-max-listpack-entries 512   # Redis 8.4 示例默认，可配置
hash-max-listpack-value   64
list-max-listpack-size   -2    # 默认按每节点约8KiB控制；正数表示元素数
zset-max-listpack-entries 128
set-max-intset-entries   512
```

多个小对象可按明确分桶键聚合到 Hash，但 field 必须在桶内唯一，不能只截取 UID 后两位而忽略桶键。收益需实测；聚合同时影响过期、热点、权限与迁移，不能承诺通用的数倍节省。

---

## 常见误区

### 1. 大 Key 问题（Big Key）

Big Key 没有跨业务通用的 10 KB 或数千元素界线。先按字节、成员数、命令访问范围与延迟预算判断风险：全量读取/扫描或释放大型聚合对象可能占用较长主线程时间，单元素查询不因跨过某个固定阈值就必然变慢。同步 `DEL` 与按值分配数量和类型相关的释放成本也需区分。

推荐做法：
- 拆分大 Key：将 Hash 按范围拆成多个子 Key
- 删除时按释放成本选择命令。`UNLINK` 先让键从键空间消失，[Redis 8.4 的释放逻辑](https://github.com/redis/redis/blob/8.4/src/lazyfree.c)会根据估算工作量和引用计数决定是否交给后台处理。
- 用 `redis-cli --bigkeys` 看各类型的大键线索，或限速 `SCAN` 配合类型对应的长度命令和 `MEMORY USAGE`。`OBJECT ENCODING` 看编码，`OBJECT IDLETIME` 看空闲时长，两者都不能直接量出字节数。

### 2. List 当消息队列的 ACK 缺失

用 `LPUSH` 入队，`RPOP` 或 `BRPOP` 成功取出就会把元素从 List 移除。消费者随即崩溃时，单靠这个 List 无从知道任务尚未处理，也没有自动重投。

```
生产者               Redis List              消费者
  LPUSH ──────────> [task3][task2][task1]
                                    RPOP ──> 处理中...崩溃！
                                             消息丢失！
```

**认领与确认的教学方案**：延续上面的 `LPUSH` 入队、右端取最旧任务，可用 `LMOVE source processing RIGHT LEFT` 原子地从源列表右端认领任务并放入处理中列表左端，完成后按唯一任务标识确认并用 `LREM` 移除。还需自行设计超时扫描、失败任务重新入队、重试上限与业务幂等；一条 `LMOVE` 不自动提供可靠投递。若改用其他入出队方向，也要重新核对 FIFO 次序。Redis Streams 的 `XREADGROUP`、`XACK` 和待确认条目接管是另一种方案，同样需要消费者恢复与幂等处理。

### 3. ZSet score 精度问题

Redis score 使用 IEEE 754 双精度，可精确表示区间 `[-2^53, 2^53]` 内的整数；JavaScript 的安全整数边界还须按 `Number.isSafeInteger` 检查。2026 年 Unix 毫秒时间戳数量级约 `1.8×10^12`。若再拼接优先级、序号或缩放，必须检查组合值与相邻值是否仍可精确区分。

---

## 面试常问要点

**Q：Redis String 底层为什么不直接用 C 字符串？**
SDS 显式保存长度，能处理包含零字节的数据，并管理追加所需容量；C 的零结尾约定本身不提供这些信息。不要把对外 String 类型等同于所有值都采用同一 SDS 头部。

**Q：Sorted Set 为什么选跳表而非平衡树（红黑树）？**
跳表提供有序遍历与期望对数定位，配合字典满足按 member 查分数。它不是因为“并发修改时锁粒度更小”而在 Redis 中自动获胜；Redis 的命令执行模型也不能等同于一般并发跳表。选择还受内存介质、更新方式与实现复杂度影响，不据此宣称对所有平衡树都有性能优势。

**Q：List 的 quicklist 结构是什么？**
quicklist 用双向链接组织紧凑节点；Redis 8.4 的普通 packed 节点采用 listpack，大元素还可能使用 plain 节点，具体表示受配置与转换规则影响。`list-max-listpack-size` 可按字节档位或元素数控制节点容量。List 还可直接采用 listpack，不能把 quicklist 的节点形态当作所有 List 的唯一表示。

**Q：Hash 与 JSON String 如何选型？**
- 需要**局部更新**或**原子递增**字段 → Hash
- 对象**整体读写**且结构深度嵌套 → JSON String
- 满足实际版本与配置的小 Hash → 可用紧凑编码；Redis 8.4 示例默认普通 Hash 的条目阈值为 512，收益仍须按数据实测

**Q：如何用 Redis 实现 Agent 任务优先级调度？**
ZSet 可用 score 表达优先级，`ZPOPMAX` 原子移除最高分成员；同优先级 FIFO 另需明确规则。延迟任务以时间戳筛选候选后仍要原子认领；载荷、确认、重试与幂等由队列协议补齐，不能只看容器排序。

**Q：什么是 Big Key？如何处理？**
按内存、成员数、访问命令与延迟预算识别 Big Key；不存在通用字节界线。避免无界全量访问，必要时分片或分页，区分同步释放与 `UNLINK` 的后台回收，并按业务负载验证。

## Streams 消费恢复与字典渐进迁移

[Redis XREADGROUP](https://redis.io/docs/latest/commands/xreadgroup/)在消费组中分派消息；通常用 `>` 读取未分派的新消息，未用 `NOACK` 时，已分派但未确认的消息 ID 等信息记在待确认列表（PEL）里。处理成功后 `XACK` 移除 pending 记录，不等于删除 stream 正文。消费者崩溃时消息仍可能 pending；读自身历史或由其他消费者按策略接管，而不是一律重新读新消息。

[XAUTOCLAIM](https://redis.io/docs/latest/commands/xautoclaim/)从 Redis 6.2 起可按空闲时间和游标转移 pending 所有权，适合恢复失联消费者。接管不能证明旧处理没有完成，业务写入仍需幂等，重试次数超限另设隔离与人工处理。PEL、正文裁剪及持久化策略一起影响恢复能力，Streams 不是自动实现端到端恰好一次处理的系统。

字典 rehash 是不同层次的问题。[Redis 7.2 dict.c 源码](https://github.com/redis/redis/blob/7.2/src/dict.c)中的实现保留旧、新哈希表与迁移进度，按步迁移桶；普通访问可推进迁移，查找在需要时考虑两表，完成后释放旧表。迁移一个桶仍可能遇到较长链，渐进不表示每次操作绝对常数或无停顿。具体行为随版本与暂停条件变化，也不能把 List、Stream 等所有类型都当成这个字典实现。

## ZSet 的双索引与 B+ 树怎样比较

先在图中分别追踪 member 查分与 score 顺序路径，再看页内多键、三路导航和叶页范围扫描；两侧成本模型不同，不能只用同为对数复杂度决定替换。

<iframe
  src="https://www.agent-journey.cn/archify/zset-vs-innodb-page-index.html"
  title="Redis ZSet 双索引与 InnoDB 页式索引的结构比较"
></iframe>

*图：Redis 8.4 非紧凑 ZSet 的局部层视图，省略 header、span 等字段；小 ZSet 可整体采用 listpack，这是字典加跳表之外的另一种编码，不能理解成只有 C 成员单独使用 listpack。A、B 为同分 10 的不同教学成员，按 member 字节序排列，C 的分数为 30；字典与各层视图指向同一成员。右侧是 InnoDB 8.4 普通有序索引的独立教学页例：根分隔键 30、50 对应三个子页，范围查询先定位再沿叶页链扫描。图中数字不是原题输入、生产实测或固定性能结论。*

先限定对象：这里比较 Redis 8.4 ZSet 的非紧凑编码，不是说 Redis 的所有类型都用跳表。字典按 member 找 score；跳表按 `(score, member)` 排序，同分值按成员字节序区分。插入时两套视图同步维护；改分后，成员在有序视图中的位置也可能改变。[官方 `t_zset.c` 的 Sorted set API](https://github.com/redis/redis/blob/8.4/src/t_zset.c)直接说明了这两个视图及共享成员字符串的关系。

例如先写入 Alice=10、Bob=20，查 Alice 的分数走 member 视图；查分数 10 到 20 的成员，先在有序视图定位起点，再顺序输出。把 Alice 改成 30 后，按分数的顺序变为 Bob、Alice。仅有字典不能直接提供这条有序路径；仅有跳表又不承担字典的平均常数 member 定位。

B+ 树同样能实现范围查询。“不用 B+ 树”的回答不能是“它不支持范围”或“跳表一定更快”。InnoDB 的索引围绕持久页组织，页内容纳多个索引项，默认页大小为 16 KiB；Redis 这份 ZSet 实现在内存中用节点、层级 forward/span 和反向指针完成定位、排名及顺序遍历。**这是两种已有实现与工作负载的比较**：分页与扇出、内存分配、更新方式和维护复杂度改变了成本模型，不能仅由 `O(log N)` 推出谁在所有场景更优，更不能冒称测过两者的吞吐。[InnoDB 官方物理结构说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-physical-structure.html)提供页组织的事实；这里的选型取舍是基于结构的工程分析。

可以口述为：“小 ZSet 先看紧凑编码条件；非紧凑编码用字典回答 member 到 score，用跳表回答有序、范围与排名。跳表的复杂度是期望值。B+ 树也能查范围，比较时应说清内存节点与持久页的不同约束，不能给出脱离版本与负载的绝对性能结论。”

以下是教学追问，不是原帖新增题目：

- **只有几十个短成员，为什么未必能看到 skiplist 编码？** 先检查本实例的 listpack 阈值与 `OBJECT ENCODING`，对外有序集合语义与内部编码是两层。
- **两个成员分数相同，是否会覆盖？** 成员身份决定唯一性；同分成员可共存，并按 member 字节序继续排序。更新同一 member 的分数才是改值。
- **把全部数据放进内存后，B+ 树就一定更慢吗？** 不能推出；缓存局部性、扇出、键大小、更新分布及实现都会改变结果，需同合同测量。

## 练一练

### 高频考点题 1：SDS 的优势

Redis 的 SDS 相比 C 字符串，下面哪项是它的优势？

- A. 占用的内存一定比 C 字符串更少
- B. O(1) 取长度，且二进制安全
- C. 自带压缩，存进去的数据会自动变小很多
- D. 只能存储 ASCII 字符

**答案：B。** SDS 存了 len，不用遍历；可以存包含 `\0` 的任意字节，追加时还有预分配。

### 高频考点题 2：计数器

用 Redis 做访问计数，最合适的命令是？

- A. GET 读出来，在应用里加一，再 SET 回去
- B. INCR
- C. 每次访问都往 List 里追加一条记录再数长度
- D. KEYS * 统计所有键的数量

**答案：B。** INCR 是原子操作；先读后写在并发下会丢计数。

### 高频考点题 3：String 与编码

关于 Redis String，下面说法正确的是？

- A. 对外是一种类型，内部可能有不同编码
- B. String 只能存文本，不能存数字
- C. String 的长度没有任何上限，可以无限大
- D. String 内部永远只用一种固定编码实现

**答案：A。** 内部编码会根据内容选择（如整数、短字符串），单个值的大小也受配置限制。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [网易云全栈一面：评估闭环、异步任务与数据查询](../../../interview/netease/fullstack/netease-fullstack-1.md)
- [百度北京后端秋招一面：Agent 安全、检索与存储](../../../interview/baidu/ai/baidu-ai-3.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [快手 AI 应用实习面试：模型服务、RAG 与分类评估](../../../interview/kuaishou/ai/kuaishou-ai-15.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [阿里国际 AI 应用研发一面：JDK 8、消息可靠性与 RAG](../../../interview/alibaba/ai/alibaba-ai-25.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [字节 Agent 实习：生成质量、多智能体与缓存](../../../interview/bytedance/base/bytedance-base-52.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
- [美团后端暑期一面：RAG 消融、工具调用与并发一致性](../../../interview/meituan/ai/meituan-ai-2.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
<!-- interview-source-history:end -->

## 参考资料

- [Redis 6.0.20：线程化I/O配置边界](https://github.com/redis/redis/blob/6.0.20/redis.conf)（2026-11-29核验）。
- [Redis 6.0.20：网络读写、协议解析与主线程命令执行](https://github.com/redis/redis/blob/6.0.20/src/networking.c)（2026-11-29核验）。
- [Redis 6.0.20：事件循环与就绪回调](https://github.com/redis/redis/blob/6.0.20/src/ae.c)（2026-11-29核验）。

实现范围：Redis 8.4 分支，核验于 2026-10-15。以下来源用于本次精确修正；代码未连接实际 Redis 执行。

- [Redis 8.4 示例配置](https://github.com/redis/redis/blob/8.4/redis.conf)
- [Redis 8.4 SDS 头部](https://github.com/redis/redis/blob/8.4/src/sds.h)
- [Redis 8.4 List 编码](https://github.com/redis/redis/blob/8.4/src/t_list.c)
- [Redis 8.4 Listpack 实现](https://github.com/redis/redis/blob/8.4/src/listpack.c)
- [Redis 8.4 Sorted Set 实现](https://github.com/redis/redis/blob/8.4/src/t_zset.c)
- [INCR：计数与限流模式](https://redis.io/docs/latest/commands/incr/)
- [LPOP：count 与批量弹出](https://redis.io/docs/latest/commands/lpop/)
- [事务：EXEC 不回滚运行期命令错误](https://redis.io/docs/latest/develop/using-commands/transactions/)
- [Redis data types](https://redis.io/docs/latest/develop/data-types/)
- [Redis commands](https://redis.io/docs/latest/commands/)

- [Redis — HMGET 多字段读取](https://redis.io/docs/latest/commands/hmget/)
- [Redis — HINCRBY 的整数范围](https://redis.io/docs/latest/commands/hincrby/)
- [Redis — Programmability 原子执行](https://redis.io/docs/latest/develop/programmability/)
