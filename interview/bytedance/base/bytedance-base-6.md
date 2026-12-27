## 面试记录与题序

字节跳动后端开发秋招二面，8 月 21 日。原记从 0 开始，第 2 条和第 4 条补充都包含追问。页面题号按问答顺序连续编排，短答为编辑整理。

## 项目和 Redis 集群 · 原记 0、1

<details data-binding-status="pending_semantic_verification">
<summary>（1）讲讲之前的项目。提到三级缓存后，底层 Redis 有多大量级？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先画清各层缓存服务什么请求，再分别说集群数据量、峰值请求量和命中率的统计窗口。只掌握应用侧数据，就说明能看到哪一层，不能把应用并发直接当成 Redis 的吞吐量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）说说 Redis 分布式集群？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis Cluster 把键映射到 16384 个哈希槽，主节点分担槽位，副本可在满足条件时接替故障主节点。多键操作通常要保证同槽。哨兵主要负责监控和主从故障转移，本身不把数据分片。业务层还要检查客户端按 slot 路由、热点或大 key、扩缩容迁移和故障切换期间的一致性。</p>

## Redis 用法和锁 · 原记 2 至 4

页面第 3、4 题来自原记 2，第 5、6 题分别来自原记 3、4。

<details data-binding-status="pending_semantic_verification">
<summary>（3）实际用过 Redis 的哪些能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个有真实读写过程的例子。比如用它做缓存，要能讲清键如何设计、没命中时怎么回源、更新后怎样失效，以及缓存不可用时如何保护数据库。其它常见能力包括 ZSet 排行、Streams 的消费确认，以及 Bitmap/HyperLogLog；是否用过应按实际业务举证。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（4）这些分布式锁具体用在什么场景？</summary>
</details>
<p>比如热点键失效，多个实例同时回源时，可以按资源加短租约。拿到锁先再查一次缓存，没拿到的请求限时等待或降级。涉及扣款等不可重复的操作，还要由业务端做幂等校验。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（5）使用分布式锁有哪些情况要特别注意？</summary>
</details>
<p>锁键要对应真正互斥的资源。用带 NX 和过期时间的单条 SET 写入本次持有者的唯一标识，释放时原子比较标识再删除。异步复制遇到故障切换仍可能丢锁，不能单靠它保证关键写入互斥。</p>

延伸阅读：[Redis 分布式锁：租约、续期与故障边界](../../../knowledge/backend/database/redis-distributed-lock.md)。

<details data-knowledge-key="redis-distributed-lock">
<summary>（6）分布式锁的时间设置要注意什么？</summary>
</details>
<p>根据任务耗时分布和故障恢复要求设租期，续约时要原子核对持有者并限制总时长。进程暂停可能让租约先到期，旧任务醒来仍能写。关键资源可以用单调递增的令牌，在写入端原子拒绝落后于已接受版本的写入。仅拒绝低于已接受版本的写入还不够，新执行者接手时资源端应先登记当前令牌，提交时同时核对令牌、租期与业务版本，避免旧执行者迟到覆盖。</p>

## CR Agent · 原记 4 补充

<details data-binding-status="pending_semantic_verification">
<summary>（7）能详细讲讲你的 CR Agent 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿一次代码审查讲，先确定要看的变更和版本，再取必要上下文，让模型给出问题位置和理由。说明哪些建议经过了测试或人工确认，以及自己负责其中哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）这个项目里你觉得最难的地方是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从审查质量或故障恢复里挑一个真实难点。比如审查完成、发消息却超时，可以把结果和待发事件放在同一数据库事务里，再由后台重发。消费者还要按事件标识去重，避免同一条评论反复出现。运行层另存可信 checkpoint，并用 trace 关联 run、step、tool call 与待发事件；锁只保护必要短临界区，不能替代唯一约束和事务。</p>

## 原记 5 和 6 · 算法与反问

原记 5 只提到一道算法题，没有题面或约束。原记 6 是候选人反问后端能力的改进方向和反馈时间。
