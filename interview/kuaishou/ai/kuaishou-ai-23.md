## 自我介绍与表设计

快手二面。题单标题标有“9.14”，正文没有说明年份和具体岗位，结尾对结果的判断也只是个人估计。数据库部分以 MySQL 的 InnoDB 为例。以下短答是编辑练习，记录中的个人回答另行标出。

<details data-binding-status="pending_semantic_verification">
<summary>（1）做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己的技术方向，再挑一个确实做过的项目，说明自己负责的模块和解决过的问题。选一个能用真实数据或测试说明的结果，给后面追问留出入口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目里的数据表是怎么设计的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说一条记录代表什么，再说明靠哪个键唯一识别、哪些字段必须有值。接着拿最常见的读写举例，解释为什么这样拆表、哪些查询需要索引。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）这几张表之间是怎么关联的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿一条实际查询从主记录往下讲，说明关联键和一条记录能对应几条明细。举例说，多对多关系可以用中间表记录双方的键，如果同一对关系不能重复，就在组合键上加唯一约束。</p>

<details data-knowledge-key="db-sharding">
<summary>（4）了解分库分表吗？什么场景需要做？</summary>
</details>
<p>可以按业务拆到不同库，也可以把一张表里的记录按分片键分开。先确认慢在扫描太多，还是单机的存储、写入或恢复时间真到了上限。索引优化和归档仍然不够时，再权衡分片能减轻多少压力，以及跨片查询和迁移有多麻烦。</p>

延伸阅读：[数据库分库分表与分片设计](../../../knowledge/backend/database/db-sharding.md)

## 事务、库存与缓存

<details data-knowledge-key="db-transaction-lock">
<summary>（5）事务有哪些隔离级别？</summary>
</details>
<p>读未提交可能读到其他事务还没提交的改动。普通一致性读下，读已提交通常每次读都建新快照，可重复读通常沿用第一次一致性读的快照。串行化限制更严格，遇到冲突可能需要等待或重试。</p>

延伸阅读：[事务隔离、MVCC 与锁](../../../knowledge/backend/database/db-transaction-lock.md)

<details data-knowledge-key="db-transaction-lock">
<summary>（6）快照读和当前读有什么区别？</summary>
</details>
<p>快照读按照可见性规则选版本，如果最新记录不可见，就沿着 undo 信息找能读的旧版本。当前读要处理当前记录，比如加锁查询会尝试取得相应的锁，遇到其他事务还没释放的冲突锁就可能等待。InnoDB 用 ReadView 按事务可见性规则选择版本；普通一致性读和锁定当前读的行为不可混为一谈。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（7）MVCC 怎么解决幻读？</summary>
</details>
<p>在可重复读下，对同一范围做两次普通一致性读，沿用同一快照时，别的事务后来插入的行不会突然出现。读已提交会换快照，结果就可能变。要阻止别人往范围里插入，还得看锁定读走哪个索引、有没有锁住相应间隙。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（8）用了 FOR UPDATE，还允许读吗？它是快照读还是当前读？</summary>
</details>
<p>FOR UPDATE 自己就是加锁的当前读。在读已提交或可重复读下，另一个事务做普通一致性读，通常还能读到对它可见的旧版本。如果也要给同一记录加冲突的锁，就可能等待，具体还要看锁定范围和等待选项。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）项目里扣减库存的逻辑是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说清是下单预占还是支付后实扣。假设同一库存记录由数据库管理，可以把可用量足够这个条件和扣减放在同一次更新里，再检查受影响的行数。重试要按业务单号防止重复扣减，取消时只释放确实预占过的数量。</p>

<details data-knowledge-key="redis-cache">
<summary>（10）为什么用了 Redis 还要 MySQL？</summary>
</details>
<p>比如订单状态以 MySQL 为准，事务负责把订单和库存的变更一起提交，Redis 缓存经常读取的结果。缓存丢了可以重新查库，数据库更新后也要处理缓存失效。不能接受旧值的操作要回到权威数据源核对。</p>

延伸阅读：[Redis 缓存与一致性](../../../knowledge/backend/database/redis-cache.md)

## 项目复盘

<details data-binding-status="pending_semantic_verification">
<summary>（11）这个项目有什么亮点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>没有特别新颖的技术，也可以挑一次有依据的取舍。讲清原来有什么问题，自己改了什么，再用能复查的结果说明收益和仍然存在的局限。</p>

## Agent 的引擎、知识库和记忆

记录中，作者对上一题的回答是觉得项目没什么亮点。接下来问到 Agent 的实现。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Agent 的“三种引擎”为什么这样设计？它们怎么工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先说清项目里这三个名字各指什么，记录里没有给定义。可以沿一次请求讲各自接收什么、产出什么、怎样交给下一步，再说明分开之后解决了什么问题，以及多了哪些协作成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）做了知识库吗？具体怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明实际做到哪一步。如果有可用的知识库，就拿一份材料演示从解析、保留来源和访问范围，到建立索引、按权限查回证据的过程。最后讲材料更新或撤回后怎样防止继续用旧内容。</p>

<details data-knowledge-key="rag-evaluation">
<summary>（14）评估过 RAG 的召回指标吗？</summary>
</details>
<p>先说明有没有做过正式评测。比如按文档算 Recall@K，就给每个问题标出权限范围内的相关文档，数前 K 条里找回了多少份不同的相关文档，再除以全部已标相关文档数。没有相关文档的查询单独看能否正确拒答。</p>

延伸阅读：[RAG 评估：召回、生成与端到端](../../../knowledge/llm/rag/rag-evaluation.md)

<details data-knowledge-key="agent-memory">
<summary>（15）记忆系统是怎么做的？</summary>
</details>
<p>可以把本轮要用的对话状态和下次仍然有用的长期信息分开存。长期记忆只保留获准保存的事实，带上来源和更新时间。取用时先看身份、权限和有效期，用户更正过的内容就不要再按旧值回答。</p>

延伸阅读：[Agent 记忆系统](../../../knowledge/llm/agent/agent-memory.md)

<details data-binding-status="pending_semantic_verification">
<summary>（16）项目有没有遇到什么难点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个能还原过程的问题，说清正常情况下应该发生什么、实际偏差出在哪一步。再讲自己怎么缩小范围、哪条证据排除了其他原因，最后怎样确认问题解决了。</p>

## AI 编程与反问

<details data-binding-status="pending_semantic_verification">
<summary>（17）用 AI 辅助写一个日志排查工具（完整题面未记录）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认日志格式、要查的问题和验收方式。比如要从大文件里按时间和请求编号找错误，可以让 AI 起草逐行解析和筛选逻辑，再用时间边界、损坏行和没有匹配的样本检查输出，还要避免打印敏感字段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）现场还确认了 HR 有没有提前通知准备开发环境。</summary>
<p>关联知识点待核实。</p>
</details>
<p>这种情况可以直接说有没有收到通知、现在有哪些工具能用。如果临时换环境，先和面试官确认能否使用自备工具、哪些材料允许输入，再做最小试跑。</p>

## 反问

原记录说此前没人联系准备环境，最后用了自己的工具。结尾只记了技术栈这一项反问。

<details data-binding-status="pending_semantic_verification">
<summary>（19）反问团队的技术栈。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以直接问“团队日常开发主要用哪些语言和框架，分别负责哪部分工作？”把范围落在实际开发上，方便了解入职后需要用到的技术。</p>
