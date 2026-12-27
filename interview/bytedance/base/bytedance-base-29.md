## 面试记录与题序

据原帖自述，这是字节跳动 Agent 秋招一面。原帖说当天下午已约二面，未记录后续结果。以下按叙述顺序连续编号，末段分清双方的提问。短答由编辑整理，供面试练习，项目配置和产品使用经历要按自己的情况回答。

## 实习项目与技术选型

<details data-knowledge-key="agent-memory-summarization">
<summary>（1）企业 AI 助手里，怎么用滑动窗口和摘要压缩实现会话记忆？</summary>
</details>
<p>我会保留最近几轮完整对话，把更早的内容合进一份摘要，记下已确认的事实、被改过的要求和待办。摘要标明覆盖到哪条消息，下一轮只拼摘要和后续原文，关键细节可以按消息号回查。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（2）窗口大小怎么定，大概留几轮？</summary>
</details>
<p>先从上下文上限里扣掉指令、当前问题和输出预留。举个例子，历史还剩 6000 个 token，一轮含工具输出约 1000 个，就先试 6 轮，再按实际长度截取完整轮次，用回放看有没有漏掉约束。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（3）哪些场景适合滑动窗口，哪些更适合直接压缩成摘要？</summary>
</details>
<p>刚改过的代码或上一轮的精确措辞还要用，我会留原文。长任务反复讨论同一件事，早期过程可以压成结论和未决项。金额、否定条件和授权范围要保留出处，执行前再核对。</p>

<details data-knowledge-key="api-idempotency">
<summary>（4）文档在线自动更新时，怎么保证幂等，避免并发任务互相覆盖？</summary>
</details>
<p>重试沿用同一个操作号，用唯一约束去重，核对请求内容后复用已完成的结果。不同操作再按文档版本做条件更新，版本不对就重读再合并或报冲突。结果记录和文档在同一库时放进同一个事务。</p>

延伸阅读：[AWS Builders Library：幂等请求与安全重试](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）RocketMQ 在文档自动更新链路的哪个位置？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种接法是先把文档变更和待发事件一起落库，再由投递程序把文档 ID 和版本发到 RocketMQ。消费者按版本拉取内容，更新下游索引，成功后再确认消息。重复投递按文档与事件身份去重，并在写索引时核对当前版本，防止迟到事件覆盖较新版本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）文档更新为什么考虑用 MQ，不直接放在定时任务里处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>定时任务可以负责发现变更，把耗时的处理交给队列后的消费者，遇到突发流量能限速，单条失败也能重试。代价是有积压、延迟和重复投递。量小、一次能处理完，定时任务直接做更简单。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（7）对业界其他 Agent 和 Agent Harness 有哪些了解？</summary>
</details>
<p>拿编码助手来说，模型提出要查文件或跑测试，Harness 负责校验权限、执行工具，把结果交回模型继续判断。我会看它怎样保存进度、从失败处恢复，以及达到什么条件就停。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）展开讲讲你了解的 DeepSeek Harness 和 Pi Agent。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先对齐这两个名字各自指的项目和版本，再拿同一个改代码任务比较。比如改错文件时，谁拦下写入、工具报错后谁把结果交回模型、重启后能从哪一步继续。只说自己能从代码或运行记录里证实的部分。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（9）这些 Harness 怎么和实习里的 Agent 项目结合，有必要替换现有方案吗？</summary>
</details>
<p>我会先找现有实现经常失败的任务，比如工具中断后进度丢了。把新方案接在相同的工具接口上，固定模型和任务，对比恢复成功率、耗时和权限检查。只补恢复模块就能解决的话，没必要整套迁移。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）除了开源 Agent，还调研或用过哪些厂商的 Agent 产品？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用过就选一个自己做过的任务，讲给了什么输入、产品调用了哪些工具、最后怎么验收。只看过资料就说清调研范围，把还没亲手验证的功能留出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）你了解的 Claude Code 上下文压缩机制是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>长会话接近上下文上限时，它可以把较早的对话压成摘要，用摘要和保留的近期信息继续工作。压缩可能漏掉具体的报错和指令，所以我会让它重读关键文件、重跑相关测试。具体触发条件要看所用版本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）你怎么理解 Computer Use？</summary>
<p>关联知识点待核实。</p>
</details>
<p>它让模型通过界面完成任务。模型先看屏幕状态，再提出点击、输入之类的动作，由执行程序操作，之后重新看页面有没有到预期状态。比如点了保存，还要核对内容是否真的保存了。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）Computer Use 操作本地电脑的大致机制是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>本机程序在授权范围内截取目标窗口，把画面交给模型，再把返回的位置换算成当前窗口的坐标。执行前得确认焦点和目标还在，窗口变了就重新观察，碰到付款或删除要停下来确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）操作本地电脑和操作云端电脑这两种方案有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>本地能直接用已打开的应用，也容易碰到个人文件或干扰用户。云端可以给任务单独开一个桌面，按需提供文件和权限，结束后清理。两边都得管住凭据、网络访问和敏感操作。</p>

<details data-knowledge-key="agent-coding">
<summary>（15）平时用 AI Coding 工具开发，遇到过哪些问题？</summary>
</details>
<p>可以从一次真实的失败讲起。比如长对话里模型忘了接口约束，改完当前文件能编译，调用方却报错。我会先复现，再让它对照接口和调用处补回归测试，把错误改动缩到最小。</p>

<details data-knowledge-key="agent-coding">
<summary>（16）你平时用 AI Coding 工具的完整开发流程是什么？</summary>
</details>
<p>我会先写清功能和验收条件，让工具找入口、调用方和现成测试。一起确认改动范围后，分小步改，每步运行相关检查。交付前我自己读一遍差异，确认哪些路径验过、还有什么风险。</p>

## 数据库基础

<details data-knowledge-key="database-models">
<summary>（17）常见数据库有哪些类型，它们的区别是什么？</summary>
</details>
<p>关系型数据库把数据放在表里，适合约束和跨表查询。键值库擅长按键取值，文档库方便整体读写嵌套对象，图库适合沿关系找路径。选的时候还要看事务范围和主要查询方式，一套产品也能支持多种模型。搜索索引侧重词项检索，向量索引面向相似度查询；两者都不能自动替代权威记录与跨系统权限一致性。</p>

<details data-knowledge-key="mysql-index">
<summary>（18）MySQL 底层索引用什么数据结构？</summary>
</details>
<p>常用的 InnoDB 主键索引和普通二级索引一般是 B+ 树。聚簇索引叶子存行数据，二级索引叶子带着主键，要读索引里没有的列可能得再查一次聚簇索引。其他引擎或特殊索引要另看。</p>

<details data-knowledge-key="mysql-index">
<summary>（19）为什么 MySQL 索引常用 B+ 树，和其他树相比有什么优势？</summary>
</details>
<p>按页读数据时，B+ 树的内部页主要放导航键和子页指针，一页通常能放下很多分支。相同数据量下，往往比平衡二叉树少走几层。范围查询定位到第一个键后，还能沿有序叶页往后扫。索引实际收益仍取决于条件选择性、联合索引列顺序、回表代价和执行计划，并非所有查询都会更快。</p>

延伸阅读：[MySQL：多列索引与最左前缀](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html)。

## 算法与追问

<details data-knowledge-key="algorithm-tree">
<summary>（20）判断二叉树 B 是否为 A 的子结构，先描述思路，再写代码实现。</summary>
</details>
<p>我会写两个递归函数。外层遍历 A，把每个节点当起点，内层从这个起点对齐两棵树，B 这支走完就成功，A 先空或值不同就失败，否则左右两边都得匹配。入口处整棵 B 为空怎么算，要先和面试官确认。</p>

<details data-knowledge-key="algorithm-array">
<summary>（21）怎么求两个有序 List 的相同元素？</summary>
</details>
<p>假设都是升序，各用一个指针从头扫。谁小就移谁，因为它不可能再和另一边后面的值相等。相等就输出并同时前进，这样重复次数取两边的较小值。如果要求去重，命中后就跳过两边这一整段相同值。</p>

<details data-knowledge-key="algorithm-array">
<summary>（22）刚才这个实现的时间复杂度是多少？</summary>
</details>
<p>两边长度分别是 n 和 m，每次比较至少有一边前进，指针都不回退，所以最坏时间是 O(n+m)。用能常数时间前进的迭代器，除了结果只要 O(1) 额外空间。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（23）如果两个 List 变成没法整体排序的无限序列，怎么处理？</summary>
</details>
<p>如果要持续输出去重交集，我会记住两边见过的值，新值到达时查另一边，首次两边都出现就输出。流没有终点，不能宣告交集已经算完。值域和历史都无界时，精确处理可能需要不断增加存储。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（24）用 Bitmap 时，元素值的范围非常大会有什么问题？</summary>
</details>
<p>普通位图按值找位置，能取 U 个连续整数就要准备 U 位，值很稀疏也可能占很大空间。可以按实际出现的值建哈希表，或者按块压缩位图。单个位只能表示有没有，要保留重复次数还得记计数。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（25）可以把两个无限序列拆开，局部分批处理吗？</summary>
</details>
<p>可以分批读，但只比较同一批会漏掉跨批相同的值。比如左边第一批来了 7，右边到第三批才有 7。可以按值分区，把每个分区的历史存下来继续匹配，若题目允许只看一段时间，就按约定的窗口淘汰过期值。</p>

## 候选人反问

<details data-knowledge-key="agent-role-landscape">
<summary>（26）团队的 Agent 目前主要负责什么垂类业务？</summary>
</details>
<p>我想了解主要用户是谁，他们经常把哪一步工作交给 Agent，以及团队怎么判断这一步做得好不好。这样能看出岗位更靠近具体业务还是通用能力建设。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）团队内部鼓励使用 AI Coding 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把使用范围也问清楚，比如写测试、修改业务代码分别能用哪些工具，哪些资料不能交给工具，生成的改动由谁审核。</p>

## 反问后面试官的追问

<details data-knowledge-key="agent-coding">
<summary>（28）你现在用 AI Coding 的工作流是怎么样的？</summary>
</details>
<p>这次我会挑一个最近做过的改动讲清分工。比如修缺陷时，我负责确认复现条件和预期结果，工具负责找调用链、写出会失败的测试再改代码，我最后对照差异和测试结果验收。</p>

<details data-knowledge-key="agent-coding">
<summary>（29）有没有更 AI Native 的做法？</summary>
</details>
<p>可以把目标、限制和可执行的验收用例一起交给工具，让它在隔离环境中自己查代码、做修改、跑测试，再根据失败信息继续修。限定重试次数和可写范围，遇到需求冲突就停下来问人，合并前仍由人审改动。</p>

## 补充阅读（按页面题号）

- 第 11 题的补充阅读：[Claude Code：上下文与自动压缩](https://code.claude.com/docs/en/how-claude-code-works)。

## 参考资料

- [AWS Builders Library：幂等请求与安全重试](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)（设计原理）
- [Claude Code：上下文与自动压缩](https://code.claude.com/docs/en/how-claude-code-works)（滚动文档）
- [MySQL：多列索引与最左前缀](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html)（MySQL 8.4）
