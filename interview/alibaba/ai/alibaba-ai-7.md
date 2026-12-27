## 面试记录与题序

8 月 25 日，阿里云可观测存储 AI Agent 工程岗秋招一面。原记录没有连续题号，开场的自我介绍和实习内容合在第 1 题，两道手写题排在第 7、8 题，最后单列反问。题下短答是编辑整理的参考思路，记录者的补充另列。

## 实习与存储性能

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍，讲讲在蚂蚁实习时做了什么。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会用实习中一件能讲清来龙去脉的事介绍自己的方向。比如讲查询优化，就从谁在等这次查询、慢在哪里说起，再交代我负责的改动和验证方式，存储团队负责的部分单独讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）听说你对存储感兴趣，访问一次 SSD 和一次机械硬盘各要多久？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按小块随机读、低队列深度、缓存未命中来估，常见 SSD 是几十到几百微秒。机械盘还要寻道、等盘片转到位置，常见是几到十几毫秒。换成顺序读，或算上排队和网络，耗时就得另测。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（3）蚂蚁实习时，Agent 的存储查询是怎么优化的？</summary>
</details>
<p>先把慢请求和 Agent 生成的查询对上，分清时间花在生成、执行还是取结果。以 SQL 为例，执行计划如果显示扫描范围过大，可以试着让生成规则带上合适的过滤条件，再核对索引。最后用同一批请求验结果、比扫描量和尾延迟。</p>

延伸阅读：[SQL 索引优化](../../../knowledge/data/sql/sql-index-optimize.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么没有深入到底层存储，做机器级的性能分析？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看当时的测量把瓶颈指向哪一层。同样负载下，只改查询就能少扫很多行并稳定降低延迟，先改查询就有依据。要是扫描量降了，慢请求还在，我会把请求时间和磁盘排队、读写延迟、CPU 占用对齐再查。例如返回比例很高时，索引产生的大量随机回表可能比顺序扫描更慢，要用实测负载确认。</p>

## 方向选择与读写过程

<details data-binding-status="pending_semantic_verification">
<summary>（5）没做过存储，为什么选择来面试存储方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从自己确实碰过的性能问题讲起，比如一次慢查询让我想弄清数据到底从哪里读、为什么要等。再说清已经能处理哪些查询问题，哪些引擎或设备层的工作还需要学习。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）你觉得一次存储的过程中发生了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里说的是读还是写？以本地文件的普通缓冲 I/O 为例，读时先查页缓存，没命中再由文件系统定位数据块，交给设备读回。写时通常先改缓存里的页，要保证断电后还能保留数据，就得按系统的持久化约定同步并检查错误。更具体地说，缓冲读经过系统调用、VFS 和文件系统；页缓存未命中后经过块层、I/O 调度、驱动和设备控制器，再由 DMA 将结果传回内存。数据库还可能在此之上维护自己的 Buffer Pool。</p>

## 两道手写题

<details data-binding-status="pending_semantic_verification">
<summary>（7）手写题一是进阶二分查找（具体题面待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先得确认要找哪条边界。拿升序数组里第一个不小于目标的位置做练习，起点是零，右端是数组长度，区间左闭右开。中点值偏小就把左端移到中点后一位，否则把右端收在中点。两端相遇时返回下标，等于数组长度就不能再取值。中点可用 left + (right - left) / 2 计算，取整数下界，避免下标相加溢出。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）手写题二是实现一个 int 转 string 的库函数。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认进制和返回形式。以 32 位整数转十进制为例，零直接返回“0”，负数先转成 64 位有符号整数再取绝对值，避免最小负数溢出。反复取个位、整除十，负数在末尾补负号，再把字符整体反转。一般进制 b 可按余数映射到数字或字母，时间和输出空间均与位数成正比，对非零数是 O(log_b |n|)。</p>

## 记录中的补充

记录者提到，自己调研过底层原理，用来指导 AI 生成查询语句。记录没给出性能对比数据。进阶二分题的反馈涉及边界处理，没有留下具体输入输出。

## 候选人反问

最后问了团队做什么业务，以及为什么邀请自己参加这次面试。记录没有给出对方的回答。

## 补充阅读（按页面题号）

- 第 7 题的延伸阅读：[数组与下标](../../../knowledge/data-structure/algorithm/algorithm-array.md)、[算法复杂度分析](../../../knowledge/cs/algorithm/algorithm-complexity.md)。
