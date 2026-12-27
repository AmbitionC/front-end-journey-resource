## Agentic RAG 项目

美团服务零售二面。记录把问题分成三部分，第一段约 26 分钟，集中在 RAG 评测和 Skill。以下短答供面试练习，技术方案和例子不代表当事人的实现或成绩。

<details data-knowledge-key="rag-evaluation">
<summary>（1）业务目标怎么量化？</summary>
</details>
<p>先说用户最后要办成什么。比如做资料问答，可以统计全部有效请求里，有多少一次就拿到了能核实的正确答案。跟原流程用同一批问题对比，顺便看等待时间、单次成本和错误回答的风险。</p>

<details data-knowledge-key="rag-evaluation">
<summary>（2）召回率、准确率、F1 等指标怎么设计？</summary>
</details>
<p>按文档评估，命中的相关文档数除以全部相关文档数是召回率，除以返回文档数是精确率。F1 取两者的调和平均。分类准确率则把判对的正负例都算上，除以全部标注候选数。分母为零的情况单独约定。</p>

<details data-knowledge-key="rag-chunking">
<summary>（3）Embedding 在什么阶段执行？</summary>
</details>
<p>建库时一般先清洗并切分文档，再给最终入库的片段生成向量。有人提问时，再给查询编码。两边要用配套的编码器和输入格式，才能在同一空间里比较。</p>

<details data-knowledge-key="rag-chunking">
<summary>（4）切分文档需要用大模型吗？</summary>
</details>
<p>不一定。有清晰标题和段落时，可以先按结构切，超长再细分。也能先算句向量辅助找边界，或者让大模型判断主题变化，但要检查多花的时间有没有换来更完整的证据。</p>

<details data-knowledge-key="rag-chunking">
<summary>（5）怎么验证分块策略真的提高了召回率？</summary>
</details>
<p>先在原文上标出每道题必需的证据，避免切法一变连标准答案也跟着变。只换切法重建索引，用相同查询、模型、过滤和排序规则跑一遍。分别固定返回条数和可用的词元预算，按原文位置合并重复片段，比较每题完整找回的证据占比。</p>

<details data-knowledge-key="rag-chunking">
<summary>（6）召回目标值怎么定？</summary>
</details>
<p>先量一下当前方案漏掉了什么，再看漏一次的后果。比如漏掉限制条件会让回答完全相反，就给这类问题单设门槛。还要在延迟和成本允许的范围内，用没参与调参的样本验一次。</p>

<details data-knowledge-key="rag-query-rewrite">
<summary>（7）Query 改写和拆分怎么实现，又怎么评估？</summary>
</details>
<p>我会保留原问，只补能从上下文确认的指代和同义词，时间范围、否定条件都要留下。遇到复合问题，就按依赖拆成子问题，分别检索再合并证据。拿原问直接检索作对照，看有没有漏掉约束、最终回答有没有变准，以及多花了多少时间。</p>

<details data-knowledge-key="rag-testing">
<summary>（8）怎么构建测试集？</summary>
</details>
<p>从获准使用并脱敏的真实问题里按场景抽样，补上歧义、无答案、跨文档和无权访问的例子。给每题标证据和可接受的回答，意见不一致就复核。按来源或时间隔开调参集和测试集，避免近似题泄漏。</p>

<details data-knowledge-key="rag-testing">
<summary>（9）测试集能代表真实用户的场景吗？</summary>
</details>
<p>要拿它和实际流量比。比如高频意图占比差不多，某个新业务的问题却一道都没有，就不能用总分替新业务下结论。我会分场景报告样本量和错误率，用新出现的失败案例定期补测。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（10）Skill 在系统里承担什么职责？</summary>
</details>
<p>它把一类任务的步骤、参考资料和验收条件组织起来，方便需要时再加载。实际读写靠工具，能操作哪些资源由宿主和业务权限决定。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（11）Skill 的优点和缺点是什么？</summary>
</details>
<p>同一套做法能重复用，还能按需加载，减少每次都塞进提示里的内容。代价是描述太宽会误触发，说明和依赖也会过期。更新后要拿应该触发和不该触发的任务各测一遍。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（12）Skill 怎么安装？</summary>
</details>
<p>先按宿主支持的入口或目录安装，检查来源、SKILL.md、引用文件、脚本和依赖，留意同名覆盖。再看宿主能否发现它，给一条匹配任务确认加载的是预期版本。要执行有副作用的操作，仍得单独核对权限。</p>

## SaaS 短链接项目

这一段约 23 分钟，先问选型和读写场景，再问锁、路由和队列。

<details data-binding-status="pending_semantic_verification">
<summary>（13）哪些技术选型是自己深入思考过的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一项确实参与过的决策，先说最难满足的要求是什么，再说比较过哪两种做法。拿实际负载或一次故障解释取舍，最后说清条件怎么变，自己才会换方案。</p>

<details data-knowledge-key="db-sharding">
<summary>（14）分库分表的设计原则是什么？</summary>
</details>
<p>先确认卡在容量、读写吞吐还是热点上，再看最常用的查询能带上什么键。分片键要让常见请求尽量能定位到一片，也要避免某个大客户把单片压满。还得提前想好唯一性由谁保证、扩容时怎么迁数据。</p>

<details data-knowledge-key="db-sharding">
<summary>（15）梳理一下短链读写的不同业务场景。</summary>
</details>
<p>创建时要写入短码和目标地址的映射，公开跳转通常只带域名和短码，要快速查出目标并检查有没有失效。管理端还会按分组列出短链、改地址或撤销。撤销之后旧缓存还能不能跳转，是需要单独确认的条件。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（16）分布式锁的 Key 和粒度怎么定？</summary>
</details>
<p>看哪两次操作会改到同一份东西。改同一条短链，可以按租户和稳定的链 ID 定键。争的是整个分组的剩余配额，就要保护分组这一级，按单条短链加锁仍可能超额。多个资源必须同时加锁时，统一取得锁的顺序并限制等待时间；过细的粒度可能漏掉跨资源约束。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（17）所有写操作都要加锁吗？</summary>
</details>
<p>不用每次都额外拿分布式锁。比如同一库里用唯一约束防止短码冲突，更新时带上原版本，只有版本匹配才写入。受影响行数为零时要查清是记录不存在还是条件已经变化。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（18）不同的分布式锁方案，一致性和适用场景有什么区别？</summary>
</details>
<p>同一数据库内的修改可以用事务和行锁。Redis 租约适合短时协调，持有者暂停太久或主从切换时，可能出现两个执行者都以为自己能写。etcd 可以把锁的归属和它自己的事务条件一起校验。写外部资源时，还要让资源端校验版本，或用递增的令牌拒绝落后的写入。权威资源端需按授权协议登记当前有效的租约令牌及有效期，在同一写入边界拒绝过期持有者；只比较已见过的旧令牌还不够。</p>

<details data-knowledge-key="db-sharding">
<summary>（19）按分组 ID 分片，为什么还要额外的路由表？</summary>
</details>
<p>管理端知道分组 ID，能算出去哪一片。用户点开短链时通常只有域名和短码，推不出分组，逐片查又太慢。可以用域名和短码反查分组或分片，创建和迁移时要确保路由和目标记录对得上。路由反查索引本身也要落实公开键的唯一约束、可用性及发布失败后的修复协议。</p>

<details data-knowledge-key="db-sharding">
<summary>（20）能不能换一种表设计？</summary>
</details>
<p>可以让主表按域名和短码分片，跳转就能直接定位。再按分组维护一张管理列表，代价是更新时要同时照顾这张表。如果异步更新，得约定列表能落后多久、漏更新怎么修。</p>

<details data-knowledge-key="async-job-queue">
<summary>（21）引入消息队列解决什么问题？</summary>
</details>
<p>比如跳转后的访问统计允许稍后完成，就可以把事件交给队列，让统计服务按自己的速度处理。突发流量来了能先缓冲一阵，但持续写入快过消费，积压还是会增长。</p>

<details data-knowledge-key="async-job-queue">
<summary>（22）消息队列同时增加哪些成本和风险？</summary>
</details>
<p>先得区分消息已接收和业务已完成。比如统计已经写入，确认消息前进程却退出了，重投就可能重复计数。可以把事件去重和统计更新放在同一个事务里，还要监控积压、重试和死信，留出存储与恢复成本。</p>

## AI 编程和学习能力

最后约 12 分钟，围绕实际困难、学习方法和工具使用展开。

<details data-binding-status="pending_semantic_verification">
<summary>（23）分享一次 AI 编程中遇到的困难和解决过程。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把问题缩到一条能复现的失败用例。说明自己先检查了哪些改动，怎么判断是需求表达有歧义还是实现写错了，再用原用例和一个相邻场景验证修复。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）从零掌握复杂工具，学习路径、阻力和结果是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个亲手做过的任务，从第一次跑通最小示例讲起。接着挑一个卡住的步骤，说清怎么查文档或做对照实验。最后换一组输入，看自己能否独立完成任务并解释结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）通过哪些渠道学习？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说一条自己真正用过的学习路径。比如从官方示例跑起，遇到版本差异再查变更记录，读到社区的解决办法就回到本地复现，看看适不适用于自己的环境。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）平时关注哪些技术内容？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从最近解决的一个问题讲起。比如关心模型调用成本，就解释自己在看哪些因素，怎样在任务质量相近的前提下比较不同做法的开销。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）怎么评价目前 AI 编程的效果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会分开看写重复代码和改陌生模块这类任务。拿难度相近、验收条件一致的任务比较，把读代码、复查和返工时间都算进去，再看遗漏的缺陷和回归情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）常用的工具和模型有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说清自己常在哪个工具里完成什么任务，哪些模型是主动选择的，哪些由平台自动分配。能确认具体版本再报版本，举一个选择理由比列一串名字更有用。</p>
