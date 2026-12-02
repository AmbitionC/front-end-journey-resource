Lua 脚本包裹很长的业务逻辑，风险取决于实际工作量、数据规模与宿主执行方式。几十行有界计算可能很快，几行无界循环也可能长期占用执行线程。分析时先确认“Lua 在哪里运行”，再讨论它会阻塞谁、怎样限制资源，以及出错后如何恢复。

## 先确认在哪里使用脚本，再谈用途

Lua 是可嵌入的语言。一般接入方式是由宿主创建运行状态、加载并调用脚本，把允许使用的原生能力注册给它，再处理返回值和错误；宿主提供什么 API，脚本才具备什么能力。规则计算、扩展逻辑或服务端条件更新是不同用途，不能仅凭“用了 Lua”就推断项目一定用了 Redis。[Lua 5.4 手册的语言与 C API](https://www.lua.org/manual/5.4/manual.html#1)说明了这一分工；它不是下面 Redis 运行时的版本声明。

**如果宿主确实是 Redis**，可把“读一个值、检查条件、必要时更新”放进一次有界脚本，减少往返并避免其他客户端在检查与更新之间插入。下面用“仅当锁仍属于本次获取者时才删除”的教学例子说明调用，不表示来源项目采用了锁或这份实现：

```sh
redis-cli EVAL 'if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) else return 0 end' 1 lock:demo owner-token
```

`1` 表示紧随其后的一个参数是 key，脚本通过 `KEYS[1]` 访问；`owner-token` 是普通参数，通过 `ARGV[1]` 访问。脚本中用到的 key 应由调用方显式传入，Cluster 下还要核对同槽要求。返回 1 表示这次删除了匹配的键，返回 0 表示未删除；令牌须按每次获取生成，不能在真实系统照抄固定字符串。它只保护释放动作，不阻止租约到期的旧持有者继续做外部写入。

常用调用可先 `SCRIPT LOAD` 取得脚本摘要，再用 `EVALSHA` 加相同的 key/参数调用。脚本缓存可能在重启、故障切换或清理后缺失，客户端须按合同处理 `NOSCRIPT` 并重新加载；请求超时与 `NOSCRIPT` 不同，超时不能证明业务未执行。[Redis 官方脚本入门](https://redis.io/docs/latest/develop/programmability/eval-intro/)说明参数化、原子执行与缓存边界。限流检查、比较更新等场景同样应先限定输入与运行量；原子执行不等于出错自动回滚，细节见下文。

## 先把“长”分成不同成本

代码长度影响阅读、维护与加载，不能直接充当运行时间的指标。教学中可以按下面四类成本定位：

| 成本 | 具体观察 | 可能的处理方向 |
| --- | --- | --- |
| 计算 | 循环次数、嵌套扫描、递归深度、输入上限 | 改算法、限制规模、拆成有界批次 |
| 内存 | 中间表、字符串复制、长期保留的对象 | 减少复制、及时释放引用、测量分配与回收 |
| 宿主调用 | 每条记录调用一次数据库、文件或网络接口 | 合并调用、控制返回量、使用宿主支持的异步接口 |
| 业务耦合 | 一段脚本承担查询、决策、写入和通知 | 明确阶段、提交点与可重试边界 |

例如，对 n 条记录逐对比较的逻辑，工作量会随 n 的平方增长；将同一逻辑格式化成更多或更少的行，不改变这个增长关系。一次原生函数调用也可能很慢，所以仅统计 Lua 循环次数仍不充分。这些是成本分析方法，具体延迟要在目标宿主和数据规模下测量。

## 脚本和宿主分别决定什么

Lua 可嵌入宿主程序，宿主能执行 Lua 代码并注册可调用的原生函数。本文以 [Lua 5.4 参考手册](https://www.lua.org/manual/5.4/manual.html#1)说明语言与 C API；具体产品可能使用其他版本或定制运行时。

如果宿主在服务事件循环所在的线程同步运行脚本，长时间不返回就会拖延该线程处理其他工作；独立 Worker、游戏主循环、数据库服务器的影响范围各不相同。宿主接口也可能通过异步 I/O 让出等待，但必须由其接入方式支持，不能看到一个函数调用就断言它必然同步阻塞，或必然异步。

Lua 协程是协作式调度，运行后持续到返回、出错或显式让出。创建协程不等于创建操作系统线程，也不自动获得 CPU 并行。跨原生调用的让出还受 C API 与宿主适配限制。[协程与 C 侧让出边界](https://www.lua.org/manual/5.4/manual.html#2.6)。

![Lua 脚本运行的三层边界。在可丢弃的 worker 进程里：宿主控制器调用和恢复 Lua VM，在批次之间检查取消标志；Lua VM 执行脚本，可以 yield 让出；脚本调用宿主注册的原生或 I/O 函数时，如果这些函数阻塞，指令 hook 也管不到，因为指令 hook 只观察 Lua 指令。进程外的监督器在超时后终止整个 worker 进程，不依赖脚本配合。但终止执行不会撤销已经提交的外部写入，要靠提交前检查版本和幂等来保证正确。长业务逻辑的做法：先在应用侧算好候选更新，提交前再检查目标版本和业务条件，只执行必要的短更新](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/lua-host-runtime-execution-boundaries-v2.dark.png)
*图：语言执行、宿主接口和外部进程监督是不同边界。终止执行也不会自动撤销已经提交的外部动作。*

## 让出、资源预算与进程隔离怎样配合

对于受控脚本，宿主可在批次间让出并检查取消标志；只有调度器确实安排了其他工作，这种拆分才改善响应性。每批工作仍须有上限，不能把一次巨大的原生调用藏在“一个批次”中。

Lua 5.4 的 `lua_sethook` 可按 Lua 指令计数触发检查；指令数与墙钟时间不同，卡在原生函数内部时也不能依赖该计数 hook 及时中断。`lua_newstate` 支持配置该状态使用的内存分配器，但这不自动限制原生库或宿主全部内存。[hook](https://www.lua.org/manual/5.4/manual.html#lua_sethook)、[分配器](https://www.lua.org/manual/5.4/manual.html#lua_newstate)。

因此，下面是应用应分别建立的合同，而非 Lua 的默认配置：

- 输入条数、迭代与递归有界；
- 宿主计量执行时间、内存及输出大小；
- 每个外部接口有自己的超时、取消与权限策略；
- 不可信或可能失控的执行放进受限 Worker，由外部监督器负责期限、终止确认和清理。

操作系统资源限制仍要区分计量对象。例如 Linux 的 `RLIMIT_CPU` 限制进程 CPU 时间，并不等于一次请求的墙钟期限；`RLIMIT_AS` 约束虚拟地址空间。外部监督、资源额度和最小权限需要配合，不能只设置一个脚本计数器。[Linux 资源限制手册](https://man7.org/linux/man-pages/man2/getrlimit.2.html)。

## 长业务逻辑怎样拆，失败后怎样继续

可以先在应用侧做耗时计算，得到候选更新；提交前再检查目标版本与业务条件，执行必要的短更新。若条件已变，重新计算或拒绝提交，不能用过期候选覆盖当前状态。

拆分后要重新定义一致性：多个批次之间可能插入其他修改，不能继续声称整段逻辑具有原先的原子边界。每个阶段保存输入版本、进度和结果引用；外部写入使用稳定操作标识，超时后先查询实际状态。捕获异常只是改变控制流，不是业务回滚；已发出的通知、已提交的数据仍按对应服务合同对账或补偿。相关机制见[失败恢复](../../llm/production/agent-failure-recovery.md)与[幂等性](../../llm/production/agent-idempotency.md)。

## 条件例子：如果宿主是 Redis

只有题目明确指向 Redis 服务端脚本，才适用以下额外规则；它们不是普通 Lua 语言保证。

Redis 脚本在执行期间阻止其他普通命令穿插，因此长循环、大范围访问会拖延其他客户端。这里的原子执行不等于运行错误后自动回滚：Redis 8.4 的[官方测试](https://github.com/redis/redis/blob/8.4/tests/unit/scripting.tcl)包含先 `INCR`、再调用不存在命令而出错的脚本，随后再次递增仍得到 2，说明先前写入保留。错误处理不能代替提交前校验。[Redis 脚本机制](https://redis.io/docs/latest/develop/programmability/eval-intro/)。

慢脚本阈值默认 5000 ms，超过后会记录日志并对普通命令返回 `BUSY`，不会自动杀掉脚本；它不是可接受延迟预算。尚未执行写命令时可用 `SCRIPT KILL`；执行过写命令后不能这样终止，只能等待自然结束，或按运维预案考虑官方说明中的 `SHUTDOWN NOSAVE`。后者终止服务器且不保存当前数据，不能当成普通请求取消。Redis 8.4 配置中，`lua-time-limit` 是 `busy-reply-threshold` 的旧名别名。[执行阈值](https://redis.io/docs/latest/develop/programmability/#maximum-execution-time)、[SCRIPT KILL](https://redis.io/docs/latest/commands/script-kill/)、[8.4 配置](https://github.com/redis/redis/blob/8.4/redis.conf)。

恢复后还应区分“脚本缓存缺失”和“业务动作状态未知”：`NOSCRIPT` 可按客户端合同重新加载脚本；请求超时却不能据此认定未执行并盲目重放写入。只把有界、必要的原子检查与更新留在 Redis，耗时计算移出；迁移后重新验证版本与一致性边界。

## 检查理解

“脚本很长会怎样”可以依次回答：先确认宿主和输入上限，定位计算、内存及宿主调用成本，再说明调度和受影响范围；随后给出预算、拆分、终止与恢复合同。协程、hook 和独立进程分别解决不同层次的问题，任何一个都不等于自动回滚或任务成功。

## 练一练

### 高频考点题 1：脚本长就慢吗

Lua 脚本代码很长，是否就一定运行很慢？

- A. 是，代码越长运行越慢
- B. 不一定，Lua 永远很快
- C. 是，超过 100 行就一定会超时
- D. 不一定，看实际工作量

**答案：D。** 对 n 条记录两两比较，工作量随 n 的平方增长，和代码行数无关。

### 高频考点题 2：协程能抢占吗

Lua 协程是怎样调度的？

- A. 协作式，需显式让出
- B. 抢占式，运行时会自动打断
- C. 由操作系统的线程调度器统一调度
- D. 每 10 毫秒自动切换一次

**答案：A。** 所以长循环不让出就会一直占住宿主线程。

### 高频考点题 3：怎样限制脚本

宿主要限制 Lua 脚本的运行，比较可靠的做法是？

- A. 相信脚本作者写得足够快
- B. 把脚本放到事件循环线程同步运行
- C. 只限制脚本文件的大小不超过 10KB
- D. 限制规模，配合钩子或隔离

**答案：D。** `lua_sethook` 可按指令数检查；不可信脚本最好放到独立进程，可被强制终止。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [快手 AI 应用服务端秋招三面：分布式 Agent、通信与 Lua](../../../interview/kuaishou/ai/kuaishou-ai-6.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
<!-- interview-source-history:end -->

## 参考资料

- [Lua 5.4 参考手册](https://www.lua.org/manual/5.4/manual.html)：嵌入宿主、协程、C 调用边界、hook 与分配器。
- [Linux getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)：CPU 时间与地址空间等资源额度。
- [Redis Programmability](https://redis.io/docs/latest/develop/programmability/)：原子执行、慢脚本与终止条件。
- [Redis Scripting with Lua](https://redis.io/docs/latest/develop/programmability/eval-intro/)：调用、错误与脚本缓存。
- [Redis SCRIPT KILL](https://redis.io/docs/latest/commands/script-kill/)：写入前后的终止边界。
- [Redis 8.4 redis.conf](https://github.com/redis/redis/blob/8.4/redis.conf)：执行阈值与旧配置别名。
- [Redis 8.4 scripting.tcl](https://github.com/redis/redis/blob/8.4/tests/unit/scripting.tcl)：写入后报错仍保留效果的官方测试。
