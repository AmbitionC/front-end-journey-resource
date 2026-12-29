公司：百度；方向：后端；来源自述为二面，标题给出 8 月 13 日但未明确年份，部门未明示。本文按14组原面试问题记录，反问另列。以下实现步骤、故障时序与数据库版本均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

围绕真实岗位、本人项目职责和已验证结果，不替作者编造。

<details data-knowledge-key="agent-guardrails">
<summary>（2）Agent 风险闭环和判断用户意图怎么做？</summary>
</details>

先把用户目标、对象、约束与授权范围变成可检查的任务信息；不确定时澄清，危险动作进入独立策略与必要的人工审批。输入检查、工具参数检查和最终输出检查分别放在对应边界，执行后记录结果与误拦、漏拦案例，再更新规则和评测。意图分类分数高不等于获得授权。

例如用户说“把这些订单处理掉”，不能直接推断为取消订单。先确认对象和所需操作，再由身份与资源策略判断是否可执行；若业务要求审批，审批应绑定具体订单和操作参数。来自检索或工具的数据也只是证据，不能当成新的控制指令。

[OpenAI 的 Guardrails 与人工审核文档](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)区分输入、输出、工具检查和敏感动作审批，并说明阻塞检查与并行检查的取舍：必须在动作前成立的条件，不能只靠动作已开始后的异步判断。输入护栏也不会自然覆盖所有后续工具边界。

风险闭环还包括真实结果：关联任务、工具调用、策略决定与失败原因，针对越权、提示注入、模糊意图和误拒绝建立回归用例。阈值应依据业务损失和标注样本校准，不能给所有意图套一个固定分数；原帖没有这些数据，以上不是其系统的已验证实现。

延伸阅读：[输入、输出与工具 Guardrails](../../../knowledge/llm/production/agent-guardrails.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Redis 与 MySQL 在 Agent 项目里的用途？</summary>
<p>关联知识点待核实。</p>
</details>

MySQL 常作为事务与权威数据，Redis 用于短期状态/热点缓存及有限协调，具体键、持久化和实际用途应据项目说明。

<details data-binding-status="pending_semantic_verification">
<summary>（4）实习项目：知识树查询一致性与性能优化。</summary>
<p>关联知识点待核实。</p>
</details>

确定权威树版本、节点权限与父子关系不变量；查询按路径/索引/分页，缓存用版本失效，测不同树深和更新并发下正确性、尾延迟和成本。原帖无真实方案细节。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Redis 和 MySQL 本质区别？</summary>
<p>关联知识点待核实。</p>
</details>

Redis 以内存数据结构访问为主且有持久化选项，MySQL关系模型与事务持久存储为主；一致性、查询和故障恢复合同不同，不能只说谁快。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Redis 基本数据结构？</summary>
<p>关联知识点待核实。</p>
</details>

String、List、Hash、Set、Sorted Set、Stream等，按访问模式、内存、命令复杂度选择。

<details data-knowledge-key="redis-cache">
<summary>（7）Redis 大量 key 同时过期怎么办？</summary>
</details>

把过期时刻分散，并合并同一热点的并发回源，再给数据库回源设置并发、超时和降级边界。旁路缓存可先提交数据库再失效缓存，删除失败需要可恢复的重试；TTL、互斥重建或延迟双删都不能单独证明缓存与数据库强一致，关键业务动作仍在权威事务中校验。

大量 key 使用相同 TTL 会让回源在同一时间集中。受控的 TTL 抖动可分散计划过期；同 key 的请求可以合并重建，其他请求有界等待或按允许的旧值窗口返回。数据库已经饱和时，应限制回源而不是让所有缓存 miss 无条件直达数据库。抖动范围和允许旧值时间要由实际业务与负载决定，没有通用秒数。

[Redis 的 cache-aside 说明](https://redis.io/docs/latest/develop/use-cases/cache-aside/)介绍了主存储变更后失效缓存、下次读取再填充的模式。它仍有并发窗口：请求 A 先读到旧数据库值但迟迟未回填，请求 B 提交新值并删缓存，A 随后却把旧值写回。可结合数据版本、受控回填、可靠失效和 TTL 缩小窗口，不能只说“先写库再删缓存就完全一致”。

教学上还应区分两件事：缓存过期造成的压力问题，以及读到旧数据的一致性问题。前者看 miss、回源并发、等待和数据库饱和；后者看数据版本、失效失败与旧值寿命。付款、权限等强约束动作应回到权威存储确认，不依赖一份允许过期的缓存视图。

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）缓存和数据库双写一致性怎么保证？</summary>
<p>关联知识点待核实。</p>
</details>

Cache-aside 在权威事务提交后失效缓存，需可靠失效/补偿、版本校验与晚回填竞态治理；严格一致读取走权威或更强协议，TTL和双删不保证原子一致。

<details data-knowledge-key="mysql-index">
<summary>（9）聚簇索引和非聚簇索引？</summary>
</details>

以 MySQL 8.4 InnoDB 为例，聚簇索引叶子保存行，二级索引保存索引列和主键。沿二级索引找到主键后，取缺失列通常要再访问聚簇记录，这就是回表；列被覆盖可减少这类访问，但 MVCC 可见性检查仍可能需要聚簇记录，不能承诺覆盖索引必然零回表。

教学表 users(id, email, bio) 以 id 为主键、email 建二级索引。按 email 查 bio 时，先在 email 索引找到 id，再到聚簇索引取 bio；若只需要已在索引中的 email 和 id，列覆盖可以减少为取额外字段进行的访问。这里的表与查询不是原题输入。

[MySQL 8.4 的聚簇与二级索引说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-index-types.html)还给出聚簇键的选择顺序：优先主键；没有主键则使用第一个全部列非空的唯一索引；再没有才生成隐藏行标识。二级记录携带主键，较宽的主键也会增加其空间。

不要把“按键组织”解释成所有磁盘块永远物理连续，也不要把其他数据库的非聚簇结构直接套进 InnoDB。实际查询成本还取决于扫描范围、行数、缓存和版本可见性，需要结合执行计划和真实负载判断；原帖未给这些条件。

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）MySQL 行锁、临界锁、间隙锁？</summary>
<p>关联知识点待核实。</p>
</details>

原帖称临界锁，是否指临键锁需澄清。InnoDB record lock锁索引记录，gap lock锁索引间隙，next-key为记录加前间隙；实际锁取决于隔离级别、语句和索引范围，不把所有行锁都当记录锁。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Redis 持久化方式？</summary>
<p>关联知识点待核实。</p>
</details>

RDB 快照与 AOF追加命令日志，支持组合；恢复点与丢失窗口由快照/fsync、复制、故障及版本决定，持久化不等于所有成功写绝不丢。

<details data-binding-status="pending_semantic_verification">
<summary>（12）设计秒杀系统，Redis/MySQL如何配合（限流、一致性、雪崩）？</summary>
<p>关联知识点待核实。</p>
</details>

入口限流、请求幂等；缓存/Redis可做受控预占与热点挡流，MySQL权威订单事务用库存条件更新或唯一约束保障不超卖；处理预占超时、投递重复和未知结果，账本对账及降级保护。

<details data-binding-status="pending_semantic_verification">
<summary>（13）Redis 内存满怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

先看 maxmemory、eviction policy、热点大键、碎片和写增长；按可淘汰语义选择策略、容量/TTL、删除无用键或分片，noeviction下部分写失败；不能无计划清库。

<details data-binding-status="pending_semantic_verification">
<summary>（14）现在 AI coding 让AI做什么，你做什么？</summary>
<p>关联知识点待核实。</p>
</details>

说明本人实际范围：AI辅助检索、草拟或修改，自己负责需求/边界、代码审阅、可运行验收和失败诊断。原帖未给比例。

## 其他环节

原帖明确无手撕，反问业务。



## 延伸阅读（非原题主绑定）

- [OpenAI：Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
- [Redis：Cache-aside invalidation](https://redis.io/docs/latest/develop/use-cases/cache-aside/)
- [MySQL 8.4：Clustered and secondary indexes](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-index-types.html)
