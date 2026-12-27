## 面试记录与题序

据记录者自述，这场百度北京后端开发秋招一面在 8 月 10 日，约 43 分钟，年份未注明。前 9 题按原来的 7 个编号整理，最后两题是候选人的反问。短答是编辑整理的练习思路。

## 实习、Agent 项目与检索

<details data-binding-status="pending_semantic_verification">
<summary>（1）介绍一下你的实习经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按自己负责的任务来讲，先说接手时有什么问题，再挑一次具体改动，说明我做了哪一步、怎么检查结果。涉及别的同事时，把我的工作跟团队已有的成果分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）讲讲你的 Agent 项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿一条真实请求来讲。用户想完成什么，模型在哪一步做决定，需要调用什么工具，最后怎么知道任务成功了。再选一次失败说明自己改了哪一段，别只报框架名。</p>

<details data-knowledge-key="agent-security-threat-model">
<summary>（3）Agent 项目的安全是怎么做的？</summary>
</details>
<p>我会先列出它能读哪些数据、能对外执行哪些动作。比如外部文档里出现要求导出数据的文字，也只能当成文档内容。调用工具前，服务端要按当前用户、租户、资源和操作重新检查权限，敏感动作再加确认，并保留脱敏的审计记录。还要把外部内容与凭据、文件及网络权限隔离，用注入、越权和数据泄漏的对抗用例回归，避免只靠 Prompt。</p>

延伸阅读：[Agent 安全威胁建模](../../../knowledge/llm/production/agent-security-threat-model.md)、[最小权限与工具确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-knowledge-key="rag-hybrid-search">
<summary>（4）BM25 怎么做检索排序？</summary>
</details>
<p>先用倒排索引找出包含查询词的候选文档，再把各个查询词的贡献加起来。通常越少见的词区分度越高，同一个词在文档里反复出现，新增的分数会越来越小。还要按文档长度做校正，避免长文只靠重复次数占优。BM25 分数反映关键词相关性，不是事实正确的概率，分词和参数设置会影响实际排序。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（5）为什么要做混合检索？</summary>
</details>
<p>比如搜一条报错，关键词能准确抓住错误码，向量检索能补回措辞不同的故障说明。两路漏掉的内容有差异，合起来才可能更全。我会在同一批查询、同一权限范围和返回条数下比较命中率和延迟，看收益值不值得。</p>

延伸阅读：[混合检索与 RRF 融合](../../../knowledge/llm/rag/rag-hybrid-search.md)。

## Redis 与 MySQL

<details data-knowledge-key="redis-distributed-lock">
<summary>（6）为什么单机节点还要用 Redis 锁？</summary>
</details>
<p>同一台机器上也可能跑几个独立进程，各自的内存锁管不到别人。它们要互斥地改同一资源时，可以用共享的 Redis 租约协调。若数据库唯一约束已经能解决重复写，就未必需要额外加锁，租约过期后的旧写入还得靠资源端拦住。</p>

延伸阅读：[分布式锁与租约](../../../knowledge/backend/database/redis-distributed-lock.md)。

<details data-knowledge-key="redis-data-structure">
<summary>（7）Redis 的 ZSet 是什么结构？</summary>
</details>
<p>成员唯一，按分数排序，同分时再按成员的字节顺序排。以 Redis 8.4 为例，满足紧凑编码条件的小集合可以用 listpack。非紧凑编码用字典按成员查分数，用跳表维护顺序，改分后要保证两个视图一致。</p>

延伸阅读：[Redis 数据结构](../../../knowledge/backend/database/redis-data-structure.md)。

<details data-knowledge-key="redis-data-structure">
<summary>（8）为什么 Redis 不用 B+ 树？</summary>
</details>
<p>接着上一题，我会先确认指的是 ZSet。要在内存里按分数找一段成员，跳表可以先定位起点，再沿底层顺着读，插入时调整相关层的连接。B+ 树也能做范围查询，但按页组织、分裂和合并的维护方式不同，具体快慢得看数据和负载。</p>

<details data-knowledge-key="mysql-index">
<summary>（9）为什么 MySQL 不用跳表？</summary>
</details>
<p>以 InnoDB 常见的有序索引为例，数据库按页读写。B+ 树一个内部页能指向很多子页，层数少，范围查询还能沿相邻叶页扫描。普通跳表沿指针走时，节点可能分散在许多页上，所以要比较读了多少页，不能只比查找复杂度。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

## 候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（10）部门主要做什么业务？是增量业务吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会请面试官结合一个近期需求，讲讲团队服务谁、负责哪个环节，再了解新增业务和既有系统迭代各占多大比重。这样能判断入职后主要面对哪一类任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）部门的 AI 覆盖率怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先对齐覆盖率的口径，是看多少同事在用 AI 工具，还是看多少业务流程接入了 AI。再请对方举一个已经在用的场景，了解做到了哪一步。记录里没有部门给出的数字。</p>
