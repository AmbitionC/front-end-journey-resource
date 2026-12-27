## 自我介绍与 Spark Session 复用

字节后端秋招一面，标题写了 8 月 19 日，没注明年份。原文按 8 段记述，下面把能看清的追问分开编号。短答是编辑整理的练习思路，文中另标了当时的回答和反馈。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己的方向和最近负责的模块，再选一个能讲清来龙去脉的改动。比如讲资源复用，就交代原来哪里慢、自己动了哪一层、怎么确认改完没影响其他任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）在项目里，为什么要复用 Spark Session？怎么做，有什么好处、实际收益和难点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把作业启动时间拆开看，确认慢在启动应用还是初始化会话。如果同一应用里反复建会话开销大，可以按用户和配置隔离复用，归还前清理临时状态。收益看相同负载下的启动耗时和内存占用，难点是并发串用和空闲回收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）Spark 底层有哪些东西可以复用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿 SparkSession 的 newSession 来说，新旧会话共用 SparkContext 和表缓存，可以少建一套执行环境。SQL 配置、会话级临时视图和注册的临时函数各自独立。全局临时视图仍然可以共享，租户隔离还得另外做。</p>

## Redis 扩容与资源扣减

当事人提到，回答扩展方式时讲了主从、哨兵和 Redis Cluster，谈到 JVM 时提到了 CAS 和 synchronized。以下是对这些思路的展开。

<details data-binding-status="pending_semantic_verification">
<summary>（4）这里用了 Redis。它怎么做水平扩展，有哪些方式？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先分清缺的是读吞吐量，还是写吞吐量和容量。能容忍短暂旧值的读请求可以分给副本。要把写入和数据也摊开，可以在客户端按键分片，或者用 Redis Cluster 把槽分给多个主节点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）主从、哨兵和 Redis Cluster 各有什么优缺点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>主从复制能分担读流量，但副本可能落后，单靠复制还得另行处理主节点故障。哨兵能监控并自动选主，写入仍集中在一个主节点。Cluster 可以分片写入，代价是客户端要处理路由变化，多键操作还得看是否同槽。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）给 Redis 增加机器时，怎么安排扩容，让新机器接管相应的槽？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis Cluster 对键或有效的哈希标签算 CRC16，再对 16384 取模得到槽号。加机器时槽号不变，按负载分批迁键，再把相应的槽交给新主节点。收到 ASK 就去目标节点先发 ASKING 再重试这一次，收到 MOVED 则更新槽路由。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）项目里用 Lua 防止 vCore 超卖。Redis 里还有什么能完全替代它？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果只要求余量足够才扣减，可以先 WATCH 余量键，读到足够就用 MULTI 和 EXEC 提交扣减。期间键被改过，事务会放弃，得重读再判断。这样能实现这一步条件更新，不能等价替代任意 Lua 脚本，超时后重试还要防止同一申请扣两次。Lua 能让同一 Redis 执行上下文中的多条命令连续原子执行，但不会自动提供跨分片或外部数据库的全局事务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）JVM 里有类似的做法吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果余量只在一个 JVM 里共享，可以用原子整数读出旧值，够用才用 CAS 尝试扣减，失败就重读。要同时更新余量和申请记录，可以让相关线程都用 synchronized 锁住同一个对象，保护整个操作。多个进程各有一把锁，就挡不住彼此。高竞争下 CAS 可能反复重试并需考虑 ABA，涉及多个变量的不变量可考虑互斥锁；跨进程锁还需要明确租约和持有者标识，不能用 JVM 内锁替代。</p>

## 做题与 CR Agent

原文只记了开始做题，没有留下题面。接下来问的是 CR Agent。记录没展开 CR 的含义，下面以代码审查为例练习。

<details data-binding-status="pending_semantic_verification">
<summary>（9）你的 CR Agent 是怎么设计的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果做代码审查，可以从一条审查意见往回讲。先锁定提交版本，读改动和相关调用点，再用静态检查或测试验证怀疑的地方。最终的意见要能指到具体代码，讲出触发条件和影响，证据不足的先交给人确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）出现问题后，怎么让 CR Agent 收敛？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果问题是反复报同一条，就按代码位置、触发条件和根因合并，再看下一轮有没有新证据。如果系统还会自动修复，就重跑能复现问题的测试和相关回归。测试通过可以结束，反复失败或预算耗尽就停下来交给人。可给同一位置和根因生成稳定指纹，限制修复轮数，并以无新增高严重度问题、全部门禁通过或转人工等明确条件判断结束。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）怎么保证中断以后能接着跑？</summary>
<p>关联知识点待核实。</p>
</details>
<p>每做完一步就保存提交版本、步骤、输入摘要和结果。恢复时先比对代码有没有变，变过就重跑受影响的步骤。像发评论这样会留下外部记录的操作，要先记操作标识，超时后按标识查结果，避免重发。还需恢复原输入与依赖版本；记录工具结果和副作用操作号，以免旧检查点被用于不同代码或配置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）介绍一下你在 CR Agent 里用的 MetaHarness。</summary>
<p>关联知识点待核实。</p>
</details>
<p>从一条真实任务讲起，说明它接收什么、控制哪几步、拿什么结果决定继续或停止。比如它若负责重试，就讲清一次测试失败后，谁决定改方案、哪些信息会带到下一轮。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）DeepSeek Harness 和你的 MetaHarness 分别做什么？哪一个更容易收敛？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认具体版本，分别说清谁在调工具、谁在校验结果、谁能叫停。要比较，可以给两边同样的代码、任务、权限和预算，统计多少次能通过验收、用了几轮、有没有引入新问题。只看谁先停，可能把提前放弃也算成成功。</p>

## 补充交流与反问

面试进行约一小时，准备反问时，面试官又聊了一会儿 CR Agent。记录里没有这段追问的具体内容。

<details data-binding-status="pending_semantic_verification">
<summary>（14）之前几次都没过字节一面，这次有哪些地方还需要改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按当事人转述，面试官认为整体回答符合预期，Agent 部分先不评价，分布式这块讲得少了一点。复习时可以拿资源扣减这道题，分开解释单次操作的原子性、并发冲突和超时后重复扣减的风险。</p>

## 面后记录

当事人说，第二天上午收到了二面通知。

## 按题号查阅的补充资料

第 8 题　[Redis 分布式锁：租约、续期与故障边界](../../../knowledge/backend/database/redis-distributed-lock.md)

第 11 题　[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)
