### 字节 AI 全栈实习一面：多 Agent 编排与海量 URL Top-K

公司为字节，AI 全栈开发实习一面；作者标注中国交易与广告部门、约 40 分钟。标题只给 10 月 14 日，未注明面试年份。

根据公开面试自述整理，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

## 第一个项目的输入与使用方式

面试官先请候选人介绍第一个项目。记录没有给出项目名、实际输入或接口样例。

<details data-knowledge-key="multi-agent">
<summary>（1）第一个项目的输入是什么？多 Agent 怎样组织输入和编排？</summary>
</details>

<p>先定义任务目标、输入、依赖与完成条件，再判断哪些分支需要独立上下文和多轮探索。固定步骤用确定性编排，独立分支可并行，后续依赖要等前置结果验证后再推进。子任务合同保存对象、约束、权限、版本与结果格式，汇总时核对证据和口径，不能只拼接自然语言。</p>
<p>教学例子：两个分支分别分析流量与支付，只有它们使用相同时间窗口与数据口径时才能合并结论。这个例子并非原帖项目的已披露业务。</p>

知识导航：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（2）这个项目面向内部同事还是直接面向用户？大家是通过 Skill 来使用它的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看谁能发起任务、谁拿到结果。比如只有员工能代客户发起查询，客户是受益人，直接操作系统的仍是员工。若做成 Skill，还得说清什么时候调用、要传哪些参数、需要什么权限、失败时返回什么。记录没有说明实际使用者和交付形式。</p>

## 第二个项目的价值与数据存储

接着，面试官请候选人介绍第二个项目。记录没有展开项目细节，留下了关于项目必要性和 Redis 用途的追问。

<details data-binding-status="pending_semantic_verification">
<summary>（3）现成的大模型和智能体似乎已经能完成这件事，为什么还有必要专门做第二个项目？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先拿一批真实任务试现成工具，看看哪一步做不稳。比如模型能读懂申请，但提交前要核验权限，超时重试还得保证只生成一张单。若多个团队反复做这件事，就值得考虑把校验和提交接入业务系统，做成可复用的流程。再对比两种做法的任务成功率、人工接手率和每次成功的成本，看收益能否覆盖维护开销。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）你用的是什么数据库？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录没写实际用的数据库，后面问到 MySQL 也不能据此认定项目用了它。回答时可以挑一条业务记录，讲它存在哪个库、最常按什么条件查。比如任务状态和执行明细必须一起写成功，就要说清所选数据库怎么保证这两次写入一起提交或回滚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）Redis 在第二个项目里具体做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以顺着一个 Redis 键讲清谁写、谁读、丢了怎么办。如果存的是查询结果，没命中就回源，原数据变更后要让旧缓存失效。如果存的是待执行任务，就得说明谁来领取、怎么确认完成、处理到一半退出后谁来接手。记录没有给出项目里的实际用法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）自己做小项目时，可以用 Redis 做消息队列和任务队列，那 Redis 主要用来做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis 常用来快速读写内存里的数据，比如用字符串缓存热点结果、做计数，用有序集合维护排行榜。Pub/Sub 是至多一次投递，订阅者断线时错过的消息不会补发。做任务队列可以用 Streams 消费者组，处理成功再用 XACK 确认，接管超时未确认的任务时要防止重复执行。宕机后能恢复多少数据，还取决于 RDB 快照或 AOF 刷盘策略。</p>

## MySQL 索引与事务

<details data-binding-status="pending_semantic_verification">
<summary>（7）MySQL 有哪些索引类型？底层用什么结构？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按约束看，主键要求唯一且非空，可空列上的唯一索引允许多个 NULL，普通索引不限制重复。按列数又分单列和联合索引，所以联合索引也可以是唯一的。InnoDB 通常按主键建聚簇索引，叶子页存行记录，普通二级索引的叶子也带着聚簇键。常见的有序索引用 B+ 树，全文索引则用倒排结构。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）能介绍一下 B+ 树吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>B+ 树是一棵平衡的多路搜索树。以 InnoDB 为例，内部页用分隔键和子页指针指路，索引记录按键顺序放在叶子页。一个内部页能指向很多子页，树通常较矮，查找时经过的页就少，命中缓冲池还能省下磁盘读取。范围查询先定位起点，再顺着相连的叶子页往后扫到边界。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）什么是回表？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如 InnoDB 用户表以 id 为主键，另有一个只建在邮箱上的二级索引。按邮箱查昵称时，先从二级索引拿到 id，再用它去聚簇索引取昵称，第二步就是回表。如果只查 id，二级索引就覆盖了所需的列，通常能省掉这一步，但有时仍要去聚簇索引核对版本可见性。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）你了解 MVCC 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>MVCC 是多版本并发控制，InnoDB 做一致性读时用读视图判断行版本是否可见。若最新版本不可见，可以沿回滚指针用 undo 日志还原旧版本，没有可见版本就读不到这行。可重复读（RR）下，同一事务通常复用首次一致性读建立的视图，读已提交（RC）下每次一致性读都取新视图。SELECT ... FOR UPDATE 这样的锁定读和更新操作要看当前版本，还涉及加锁。</p>

## 海量 URL、Linux 与区间合并

<details data-knowledge-key="algorithm-heap">
<summary>（11）十亿条 URL，只有 1GB 内存，怎样找出 Top 100？如果按出现频次排，该怎么做？</summary>
</details>

<p>先确认 Top 100 按什么排，若按出现频次，再问是否要求精确、是否允许用外存，以及第 100 名同频时按什么规则截断。下面按需要精确计数且磁盘空间足够来讲。可按完整 URL 的稳定哈希分区到磁盘，同一 URL 落入同一分区，逐分区精确统计，再用容量为 100 的最小堆维护全局候选；分区过大时继续分区或采用外部排序。不能直接把每个不同 URL 都塞进内存，也不能把近似结构的结果冒充精确 Top-K。</p>
<p>教学例子：每个分区统计完成后把 URL 与精确次数送入同一个候选堆；哈希碰撞只使不同 URL 同桶，计数仍按完整 URL 区分。原题没有给出磁盘许可，所以应先确认这个条件。</p>

知识导航：[堆、优先队列与 Top-K](../../../knowledge/cs/algorithm/algorithm-heap.md)。

<p>同一个 URL 重复很多次会让分区文件变大，流式计数时它只占一个计数项，再按同一规则分桶也拆不开它。若一个桶里不同的 URL 太多或太长，换分区规则仍放不下，就可以改用外部排序。若不许用外存又只能扫一遍，面对大量不同的 URL，不能保证用 1GB 内存算出精确结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）Linux 常用哪些命令？怎么看 CPU 和内存？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在 Linux 的 procps-ng 环境里，top 看刷新间隔内的 CPU 使用率，ps -eo pid,pcpu,rss 看各进程启动以来的平均 CPU 占比和当前常驻内存（KiB）。用 free -h 看 available 估算可用内存，用 vmstat 1 3 看后两行的 si、so 判断换入换出。平均负载统计可运行和不可中断等待的任务，不能当成 CPU 百分比。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）手写“合并重复区间”，你会怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清“重复”指完全相同还是有重叠，端点是否包含，非法输入怎么处理。如果只去掉完全相同的区间，就按两端的值和开闭标记去重。若要合并重叠的合法闭区间，先按起点排序，下一段起点不超过当前终点就取两个终点的较大值，否则输出当前段并另起一段，最后记得输出末段。排序合并耗时 O(n log n)，输出最坏占 O(n) 空间，扫描只用常数个变量，若用常规数组归并排序还需 O(n) 辅助空间。</p>

<p>举个例子，按闭区间重叠合并，[1,3]、[2,4]、[4,5]、[7,8] 会得到 [1,5] 和 [7,8]。如果只去掉完全相同的区间，四段都会留下。换成开区间，(1,4) 和 (4,5) 都不含 4，不能因为端点相等就合并。</p>
