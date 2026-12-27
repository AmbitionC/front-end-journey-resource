## 项目与 MySQL

这份字节跳动二面记录发表于 2026 年 4 月，没写具体岗位和面试日期。项目和 MySQL 只记了讨论范围，随后有三组编号题，最后两问由候选人提出。下面的短答供练习，反问部分只示范怎么开口。

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目追问（未记录具体问法）</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以挑一个项目里确实遇到的限制，讲当时怎么处理，再对照成熟方案看哪一步值得改。比如现在只能手动恢复，就说清自动恢复需要记录哪些进度。还没动手的改进要和已经完成的工作分开。</p>

<details data-knowledge-key="mysql-index">
<summary>（2）MySQL 的 B+ 树、索引与 SQL 优化（只记了范围）</summary>
</details>
<p>以 InnoDB 为例，B+ 树用内部页定位范围，再沿有序叶页扫描。二级索引缺了要读的列，还要按主键回表。优化时先看过滤和排序能不能用上索引，再结合执行计划和实际扫描量判断是否划算。索引列顺序和数据分布也会影响范围扫描、回表与排序的代价。</p>

## SQL、连续乘积与推送重连

<details data-binding-status="pending_semantic_verification">
<summary>（3）一道 SQL 题，允许改用 Java 模拟（题面缺失）</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认有哪些表、每行表示什么、结果要返回哪些列。改用 Java 模拟时也得把重复行、空值和排序规则对齐。没有输入和查询目标，就没法确定该写哪条 SQL。</p>

<details data-knowledge-key="algorithm-loop">
<summary>（4）怎样找出乘积最大的连续一段？</summary>
</details>
<p>按非空连续段来算，用首项初始化。每一步要比较三个值，当前数本身、它乘上一步的最大结尾乘积、它乘上一步的最小结尾乘积。负数会让大小翻转，所以这轮最大和最小都要保留。全程记住最大值，若要返回区间就同步记录端点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）什么时候用数组，什么时候用 List？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 Java 为例，长度固定、要频繁按下标读基本类型时，可以直接用数组。数量会变又经常追加时，可以用 ArrayList，偶尔扩容会搬数据。List 是接口，换成 LinkedList，按下标查找一般要沿链走。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）设计一个 SEE 推送重连方案（协议名待确认）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 SEE 是什么协议、消息能否重放。如果服务端有序保留消息，就记录最后连续处理成功的位置，断线后逐步延长重试间隔并加随机抖动。重连后从下一条开始补发，按编号去重。历史过期时先取快照，再从配套位置续接。</p>

## 候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（7）你觉得我有哪些地方需要改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>想请您结合刚才的交流，说说我最应该先改进的地方。比如介绍项目时，哪一步的取舍还需要讲得更清楚？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）字节跳动有哪些 Agent 实践？</summary>
<p>关联知识点待核实。</p>
</details>
<p>想了解团队现在把 Agent 用在哪类任务上。方便的话，能不能用一个可以公开的场景，讲讲哪些步骤交给它做、哪些还需要人工确认？</p>
