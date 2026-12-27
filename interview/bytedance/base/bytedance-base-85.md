## 双 Agent 项目与实习

字节跳动 TikTok 后端开发一面，标题写了 9 月 2 日，没注明年份。原文有 6 组问题，下面把第 4 组的两种锁分开讲。短答是编辑整理的练习思路，项目分工和面试结果没有确切记录。

<details data-binding-status="pending_semantic_verification">
<summary>（1）为什么把项目设计成双 Agent？怎么优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明单个 Agent 在哪一步做不好。比如两个子任务需要隔离上下文，可以各自处理，再按统一标准核对结果。优化时先看交接有没有丢信息、两边是否重复查资料，再和单 Agent 用同一组任务比正确率、耗时与成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）平时学了哪些新东西？具体学到了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一个最近真正解决过的问题，先讲原来怎么理解、什么现象让你发现理解有偏差。再用一次小实验说明改了哪个条件，结果为什么会变。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）聊聊实习，你是怎么做 AI 开发的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先讲实际任务，说明是用 AI 辅助写代码，还是在产品里接入模型。前者可以讲怎么审查改动、补测试，后者可以讲输入从哪里来、怎么验收输出、出错时怎么处理。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（4）了解 MySQL 的锁吗？</summary>
</details>
<p>以 InnoDB 为例，更新和锁定读通常沿索引给记录加锁。在可重复读下，范围查询加锁时还可能锁住相邻间隙，限制插入。普通一致性读靠多版本机制读快照，所以判断锁范围得看语句、隔离级别和访问路径。细分时，同一索引记录上 S/S 可以兼容，X 与其他事务的 S/X 互斥；表级 IS/IX 用来协调行锁与表锁。Next-Key 锁是记录锁加前方间隙锁，纯间隙锁彼此可共存并抑制相关范围的插入。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（5）互斥锁底层怎么实现？</summary>
</details>
<p>以线程互斥锁为例，可以用原子操作把状态从空闲改成占用，成功的线程才能进临界区。竞争失败的线程可能短暂自旋，也可能排队睡眠。解锁要让后续拿到同一把锁的线程看见之前的写入，必要时还要唤醒等待者。被唤醒的线程仍须实际取得锁才能进入临界区；自旋、公平及是否进入内核由具体实现决定。</p>

<details data-knowledge-key="redis-cache">
<summary>（6）MySQL 和 Redis 有什么区别？</summary>
</details>
<p>MySQL 用表和 SQL 表达关系，像订单、明细一起提交，可以用 InnoDB 事务。Redis 按键操作不同类型的数据，适合计数或缓存，也能持久化。两者的事务语义不同，例如 Redis 事务执行中某条命令报错，其他已执行命令不会自动回滚。Redis 可通过 RDB/AOF 持久化，MySQL 也使用内存缓冲；订单权威数据和缓存之间仍需处理失效失败与旧值回填。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）手写密码解码。数字 0 到 25 分别代表英文字母，给一串数字，能解出多少种字母组合？</summary>
<p>关联知识点待核实。</p>
</details>
<p>假设 01 不能当成一个编码，空前缀算一种拆法。末位单独读时，连 0 也有效，所以先取去掉末位后的方案数。如果末两位在 10 到 25 之间，再加上去掉这两位后的方案数。比如 20 既能拆成 2 和 0，也能整体解。</p>
