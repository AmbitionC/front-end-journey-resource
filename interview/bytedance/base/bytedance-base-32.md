## 面试记录与题序

字节跳动全栈开发，二面约 45 分钟，三面约 50 分钟。两场是同一次应聘的后续轮次。记录发表于 2026 年 8 月，没写具体面试日期。以下按记录中的顺序编排，短答由编辑整理，供面试练习。

## 二面 · 两个项目与后端基础

<details data-knowledge-key="agent-resume-interview">
<summary>（1）介绍两个项目的背景，分别遇到了什么难点，怎么解决的？</summary>
</details>
<p>我会把两个项目分开讲。每个都先说谁遇到了什么问题、我接手时已经有什么，再选一个具体难点，解释为什么原做法行不通、我改了哪一步。最后拿一个改动前后都能复现的例子，说明问题解决到了什么程度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）数据库的表是怎么设计的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说一行代表什么、哪些字段必须唯一，以及表之间是一对多还是多对多。比如一个用户能给多篇文章点赞，一篇文章也有很多用户点赞，就可以单独建关系表。如果每人每篇只能点一次，还可以加联合唯一约束。索引设计还要考虑实际过滤与排序、写入开销和存储成本，以代表性负载和执行计划验证。</p>

<details data-knowledge-key="api-idempotency">
<summary>（3）幂等键怎么设置？</summary>
</details>
<p>同一次业务操作的重试要沿用同一个键，用户重新发起的操作才换键。服务端按用户和操作划定范围，先原子地登记处理权。同键不同内容要拒绝，同键同内容就返回已完成的结果或处理中状态。下游超时了先查执行结果，避免重复写。去重登记可用唯一约束，若和业务写在同库则通过事务实现原子性，键本身并不保证幂等。</p>

延伸阅读：[AWS Builders Library：幂等请求与安全重试](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)。

<details data-knowledge-key="rag-pipeline">
<summary>（4）RAG 存的是什么，怎么召回？</summary>
</details>
<p>我会保存文档片段、原文位置、版本和访问权限，再建倒排索引或向量索引。查询时只在允许访问的范围内找候选，按需要合并、重排，取出能回答问题的原文。最后要能从回答追到依据。索引命中不等于事实可靠，还要使文档的更新、版本与删除同步到检索索引。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）说说你对栈和堆的理解。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认是在问内存还是数据结构。按运行时内存来讲，调用栈保存函数的执行现场，函数返回时相应的栈帧退出。堆里分配的对象可以被多个地方引用，创建它的函数返回后仍可能存在。具体分配还取决于语言和编译优化。同进程的不同线程通常各自有栈，但可能共享堆；具体位置仍取决于运行时实现。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（6）Redis 常用哪些数据结构？实际项目里一般怎么用？</summary>
</details>
<p>我会先说自己实际用过的场景，再按需要的操作选结构。比如缓存一整段内容用字符串，按字段改资料用哈希，按顺序取元素用列表，去重用集合，按分数查排名用有序集合。还要交代单个键会长到多大，什么时候过期。</p>

<details data-knowledge-key="garbage-collection">
<summary>（7）简单说说垃圾回收机制。</summary>
</details>
<p>拿追踪式垃圾回收来说，运行时先从栈里的引用、全局变量等根出发，标记还能到达的对象，再回收不可达的内存。两个对象互相引用，只要从根都走不到，也能被回收。对象还挂在全局缓存里，即使业务已经不用，也可能一直占着内存。实际 GC 可能结合分代、增量或并发处理；回收对象内存不等于关闭文件和连接。</p>

延伸阅读：[V8：从可达对象理解垃圾回收](https://v8.dev/blog/trash-talk)。

<details data-knowledge-key="mysql-index">
<summary>（8）SQL 里给出 a 大于 10、b 等于 1，索引怎么建？</summary>
</details>
<p>如果这两个条件要同时满足，我会先试按 b、a 排列的联合索引。先定位 b 等于 1 的那一段，再从 a 大于 10 的位置往后扫。还要看命中行数、回表代价、其他查询和执行计划，光凭这两个条件定不了最优索引。</p>

延伸阅读：[MySQL：多列索引与最左前缀](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）回文串匹配（具体匹配目标待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清是判断整个字符串是否回文，还是要在里面找回文片段。如果只判断整串，且可以按下标取字符，就从两端逐对比较，遇到不同就返回否。走到中间都相同就成立，用线性时间和常数额外空间。找最长回文片段还要另选方法。</p>

## 三面 · 实习、项目展示与算法

<details data-binding-status="pending_semantic_verification">
<summary>（10）大三有课吗？能正常实习吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按实际课表说清哪些时段必须到校、每周能到岗几天，再说明能稳定实习到什么时候。还没排定的课程或考试单独说明，避免把不确定的时间算进去。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（11）共享屏幕，展示一下项目。</summary>
</details>
<p>我会用获准展示的样例，先说明用户要完成什么，再从输入走到最终结果。演示时指出自己实现了哪一段，换一个边界输入，看看结果会怎么变。屏幕上要避开密钥、真实用户数据和内部资料。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（12）项目还有别的有趣的地方吗？</summary>
</details>
<p>我会挑一个刚才没展示、结果又出乎意料的例子。比如看上去正确的引用，换个适用条件就不能支持结论。演示时把原输入、出错原因和修改后的验证放在一起，让对方看到这里难在哪里。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）这个项目有多少人参与开发？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按实际负责开发的人数回答，再说明自己负责哪一块、和谁对接。若有人只做评审或提供指导，我会单独说明他的角色，这样人数和分工都能说清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）对 reAct 有哪些了解？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认指的是哪个概念。如果问的是智能体里的 ReAct，关键是根据当前信息选动作，把执行结果作为下一次判断的依据。如果问的是前端 React，我会从组件怎样根据属性和状态渲染界面讲起。</p>

<details data-knowledge-key="algorithm-loop">
<summary>（15）怎么判断带 ? 和 * 的字符串能不能匹配？</summary>
</details>
<p>先确认是整串通配，问号匹配一个字符，星号匹配零个或多个字符。按这个约定，用输入前缀做行、模式前缀做列，空串和空模式匹配，空串还能匹配全是星号的模式。字符相等或遇到问号就看左上格，星号取左格或上格，分别表示不消耗字符或再消耗一个。其他情况不匹配，最终看右下格。若输入和模式长分别为 n、m，二维 DP 时间和空间均为 O(nm)，处理好空串和连续星号。</p>

## 后续记录

记录者说，三面的匹配题讲了思路，没能写完。周一、周三、周四分别进行了一面、二面和三面，周五约了下一周周一的 HR 面。记录到这里为止。

## 参考资料

- [AWS Builders Library：幂等请求与安全重试](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)（设计原理）
- [V8：从可达对象理解垃圾回收](https://v8.dev/blog/trash-talk)（2019 年机制说明）
- [MySQL：多列索引与最左前缀](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html)（MySQL 8.4）
