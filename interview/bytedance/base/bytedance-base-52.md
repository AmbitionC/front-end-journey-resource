## 面试记录与题序

字节跳动暑期实习 Agent 后端开发一面，原帖发表于 2026 年 4 月。原文列了 13 组，几处只写了考点。这里按原顺序展开，题后的短答由编辑整理，供练习时参考。

## 实习与生成质量

<details data-knowledge-key="agent-resume-interview">
<summary>（1）实习经历深挖（原帖未列具体追问）</summary>
</details>
<p>我会选一件自己负责的事，讲清接手时的问题、做过的改动和验收方法。比如提到一次优化，就带上能复查的前后对照，分清自己的改动和团队其他人的贡献。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）怎么提升 AI 的生成质量？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先弄清好答案要满足什么条件，再按失败原因改。比如资料没找全就改检索，资料找到了却抄错数字就加原文核对，格式不对就做结构校验。最后用同一批没参与调试的样本看效果和成本。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（3）什么是大模型幻觉？</summary>
</details>
<p>模型会生成看起来合理、实际与事实或给定材料不符的内容。比如资料只说可以退款，模型却给出了不存在的退款期限。语气再肯定，也不能当成有证据。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（4）怎么减少幻觉？</summary>
</details>
<p>需要事实时先找可靠资料，要求关键结论能指回原文。数字、日期和适用条件可以再用规则核对，缺少依据就说明暂时无法确认。把出错案例纳入回归测试，单靠接入检索仍可能答错。</p>

<details data-knowledge-key="rag-reranking">
<summary>（5）详细讲讲 Rerank。</summary>
</details>
<p>一种做法是先用低成本检索拿到候选，再把问题和每个片段配成对，交给交叉编码器打分，选出最能回答问题的几段。重排能把好证据往前提，召回时漏掉的文档却补不回来。我会同时看前几名的相关性和新增延迟。</p>

## 多智能体协作

<details data-knowledge-key="multi-agent">
<summary>（6）多智能体系统的架构怎么设计？</summary>
</details>
<p>先看任务能否拆成边界清楚的子任务。协调者给每个分支分配目标、输入和权限，分支交回结果、证据和没解决的问题，最后核对口径再汇总。如果只要同时查两个接口，一个智能体也能并发调用工具。</p>

<details data-knowledge-key="multi-agent">
<summary>（7）多智能体的上下文怎么管理？</summary>
</details>
<p>协调者保留总目标和进度，每个分支只拿自己的任务说明、必要资料和共同约束。过程日志留在分支里，交接时传结论、证据位置和数据版本，避免把所有对话都塞进下一轮。</p>

<details data-knowledge-key="agent-concurrency">
<summary>（8）怎么保证多个智能体并行工作，避免都读同一个上下文？</summary>
</details>
<p>并行取决于任务有没有依赖、调度器能不能同时运行它们，和是否读取同一份资料是两回事。各分支可以共用只读快照，分别维护会话和写入区，最后按版本合并。实际有没有并行，要看运行时间线和资源占用。</p>

## 数据库与 Redis

<details data-binding-status="pending_semantic_verification">
<summary>（9）MySQL 和 PostgreSQL 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以常见的表为例，InnoDB 的聚簇索引叶子页存整行记录，普通二级索引带上主键值。PostgreSQL 的堆表把行版本放在堆里，普通 B 树索引指向堆中的位置。比较查询成本时，要看所需列能否由索引提供，还要看可见性检查需不需要再读表。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）“暑数据结构”（原词含义待确认）</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先请对方确认这个词，说明要讨论的对象和操作。只知道前面在比较两种数据库，还没法判断这一问涉及哪种结构。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Redis 内存竞争指什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认是多个业务抢内存，还是多个请求争着改同一个值。前者要查内存占用、大键和淘汰情况，后者要看读改写能否用原子命令完成。两类问题的处理办法很不一样。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（12）Redis 分布式锁（原帖只记了考点）</summary>
</details>
<p>在单个 Redis 实例上，可以用 SET 同时指定 NX 和 PX，写入持有者的唯一标识并设置过期时间。释放时原子地比对标识再删除。锁过期后旧进程仍可能继续写，重要资源还要能按递增令牌拒绝过时的写入。续期也要原子核对持有者；主从切换可能让锁丢失。重要写入应由资源端登记当前递增令牌，并在提交时同时核对令牌、有效租期和业务版本，不能只看 Redis 中是否有锁。</p>

<details data-knowledge-key="redis-cache">
<summary>（13）Redis 缓存策略怎么选？</summary>
</details>
<p>读多写少又能接受短暂旧值时，可以先查缓存，没命中就读库再回填。过期时间要看数据允许旧多久，热点键还要合并并发回源。变化频繁又很少重复读取的数据，缓存收益可能很小。如果在写入路径同步更新缓存与持久存储，也就是写穿，还要明确两边失败时如何恢复；是否采用仍取决于一致性需求。</p>

<details data-knowledge-key="redis-cache">
<summary>（14）缓存怎么更新？</summary>
</details>
<p>用旁路缓存时，我通常先提交数据库，再删除对应缓存，下次读时按新值重建。直接写新缓存也可以，但并发通知可能乱序，得有版本检查。两种办法都要处理第二步失败。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（15）为什么用 Stream？</summary>
</details>
<p>如果指 Redis Streams，它能保留消息，消费组还能追踪已分派但未确认的任务。消费者中断后，别的消费者可以主动接管长时间未确认的消息。要避免消息过早被裁剪，业务写入也要能处理重复消费。</p>

<details data-knowledge-key="redis-cache">
<summary>（16）更新策略怎么落地？</summary>
</details>
<p>如果还是问缓存更新，我会把业务数据变更和一条待处理的缓存失效通知写进同一个数据库事务。后台按通知删缓存，失败就重试，积压太久就告警。这样能补偿漏删，但处理通知前仍可能读到旧值。</p>

<details data-knowledge-key="redis-cache">
<summary>（17）Redis 里是旧数据，数据库里是新数据，怎么办？</summary>
</details>
<p>先让必须读到新值的请求查主库，再看是没删掉缓存，还是旧查询晚到又填回去了。前者补删并重试，后者可以在删缓存时另存最新版本号，回填时原子比较，旧版本就不写。只设过期时间仍可能读到旧值。</p>

<details data-knowledge-key="redis-cache">
<summary>（18）缓存击穿、穿透和雪崩分别是什么？</summary>
</details>
<p>击穿是一个热点键失效，大量请求一起回源，可以合并加载。穿透是反复查询根本不存在的数据，可以校验输入或短暂缓存空结果。雪崩是大量键一起失效或缓存服务不可用，要错开过期时间，并用限流和降级保护数据库。</p>

## 现场手写

<details data-knowledge-key="algorithm-sorting">
<summary>（19）手写 LeetCode 768（原帖只给了题号）</summary>
</details>
<p>这题要把数组切成尽量多的连续块，各块分别排序再拼起来仍然整体有序。我用单调栈存每块最大值，新数不小于栈顶就单独成块，否则向前合并所有最大值比它大的块，保留合并后的最大值。最后栈的长度就是答案，时间和额外空间都是 O(n)。此题允许重复值，不能套用只适用于 0 到 n−1 排列的前缀最大值判定。</p>
