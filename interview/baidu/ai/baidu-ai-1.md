## 面试记录与题序

百度大模型研发工程师，27 届秋招，MEG 广告投放部门一面。面试时间是 8 月 18 日，约 80 分钟，未注明年份。原记录没有连续题号，下面按一面顺序编排。短答是编辑整理的练习思路。

## AI 提效和上下文

<details data-binding-status="pending_semantic_verification">
<summary>（1）平时怎么用 AI 提效？结合一个实际场景举例。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一个亲手做过、能比较前后过程的任务。比如给旧接口补测试，可以先让 AI 从接口约定里找边界输入，再由自己写清哪些请求应该失败。把检查和返工时间也算进去，才能说清省了哪一步。</p>

<details data-knowledge-key="context-engineering">
<summary>（2）怎么理解从 Prompt Engineering 到 Context Engineering 再到 Harness Engineering 的演进？三者有什么区别？</summary>
</details>
<p>拿修一个 Bug 来说，提示工程先把要修什么、怎么算修好写清楚。上下文工程负责挑出相关代码、报错和项目约束，在需要时交给模型。Harness 还要管工具执行、权限、失败恢复和最终验收，前面两项仍然用得上。</p>

延伸阅读：[上下文工程（Context Engineering）](../../../knowledge/llm/agent/context-engineering.md)。

<details data-knowledge-key="prompt-context-compression">
<summary>（3）Agent 的上下文越来越长，快超过窗口上限时一般怎么处理？</summary>
</details>
<p>先给固定指令、当前问题和输出留出空间，再看哪一部分最占预算。重复日志可以只留关键行和可回查的位置，较早对话再考虑做摘要。最新要求、禁止事项和还没完成的动作要优先保留。原始事件仍要按权限可回读，尤其要完整保留工具请求与其结果的配对关系。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（4）如果让你设计上下文压缩，会怎么设计？</summary>
</details>
<p>我会保留最近几轮原话，把更早的历史整理成目标、已确认决定、待办和证据位置。摘要写回前核对版本和关键原句，比如别把“暂时不要发”压成“要发”。压缩前后用同一任务复测，既看节省了多少 Token，也看会不会漏掉条件。</p>

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)、[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Claude Code 是怎么做上下文压缩的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>长会话常见的做法是把早期对话压成摘要，近期交互继续保留。接着改代码前，我会重新读关键文件和测试结果，免得压缩时漏掉细节。至于 Claude Code 当时在哪一步触发、保留了哪些消息，还得核对所用版本和会话记录。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）了解 Claude Code 的“三层压缩”吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先问这个说法来自哪个版本或哪份说明。比如减少一次工具返回的内容，跟把多轮对话合成摘要，影响的范围就不同。要确认究竟分几层、各自何时触发，还得对照同一版本的依据。</p>

## 团队知识问答

<details data-knowledge-key="rag-pipeline">
<summary>（7）从零搭建团队内部的知识问答 RAG，完整流程是什么？主要分哪些步骤？</summary>
</details>
<p>先确认谁能查哪些文档，挑一批真实问题标出答案依据。入库时解析、切块，保留出处、权限和版本，再建索引。问答时先按权限检索候选，重排后把相关原文交给模型，核对引用，找不到就说明缺什么。文档更新或撤权后，要检查索引和缓存是否同步失效。更新文档时可用版本化的增量索引与切换回滚；线上还记录无答案和经脱敏的命中证据，补入下一批真实评测用例。</p>

延伸阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

## Agent 学习体系与 Coding Agent

<details data-binding-status="pending_semantic_verification">
<summary>（8）自己设计一套 Agent 教程或学习体系，会怎么划分章节？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先让读者做出一次完整的工具调用，能看见输入、结果和错误。再把单步扩展成可停止的循环，加入状态、检索和失败恢复，最后才讨论多角色协作。权限检查和测试从第一章就跟着做。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）什么样的 Agent 教程算好教程？</summary>
<p>关联知识点待核实。</p>
</details>
<p>读完以后，换一个条件，读者还能解释程序接下来会做什么。比如把工具成功改成超时，他能判断是否可以重试、怎么查动作有没有执行，还能自己写个测试验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）教程的内容来源怎么组织？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把接口行为对到具体版本的官方文档和代码，方法原理回到论文，再用能复现的小实验展示现象。每个结论旁边标清依据和适用范围，自己做的取舍单独讲。遇到不同版本说法不一致，就把差异和验证环境列出来。</p>

<details data-knowledge-key="agent-coding">
<summary>（11）Claude Code 这类 Coding Agent 应该重点研究什么？</summary>
</details>
<p>我会跟一次改代码的任务，看它怎么找调用方、选文件、生成改动和读取测试结果。再故意留一个失败用例，看它能不能根据报错修正。最后检查它能写哪些目录、能跑哪些命令，以及谁来判断任务真的完成了。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

## 数据库

<details data-knowledge-key="mysql-index">
<summary>（12）了解数据库索引吗？</summary>
</details>
<p>索引让数据库有机会少读很多行。比如 InnoDB 的普通有序索引按键组织成 B+ 树，查一段时间的数据可以先找到起点，再顺着叶页读。如果一次要取表里大部分数据，走索引未必划算。索引本身也占空间，写入时还要维护。</p>

<details data-knowledge-key="mysql-index">
<summary>（13）实际项目里怎么使用索引？</summary>
</details>
<p>我会拿一条高频查询讲。比如按用户查最近几笔订单，可以试按用户编号、下单时间建联合索引。再看执行计划、实际扫描行数和排序开销，跟改之前比较，同时检查写入变慢了多少。完整索引覆盖、回表和是否仍需排序也要从相应执行计划确认，而不只看列名或索引是否存在。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（14）如果设计一张存储 K 线数据的表，会怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一行存一根 K 线，记开盘、最高、最低、收盘价和成交量。统一时区、复权口径和价格精度后，可以把市场、标的、周期和起始时刻作为唯一键。若同表保留多种复权口径，键里也得区分。未收盘时按数据版本更新，避免旧行情覆盖新值。</p>

## 前端与手写算法

<details data-binding-status="pending_semantic_verification">
<summary>（15）你有哪些前端开发经验？平时主要用什么前端框架？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会说清实际使用的框架和自己负责的页面，再拿一次用户操作讲状态怎么变化、请求失败怎么提示。只做过组件开发或接口联调，就把职责说到那里。</p>

<details data-knowledge-key="algorithm-tree">
<summary>（16）手写二叉树的前序遍历。</summary>
</details>
<p>前序的顺序是根、左、右。空树直接返回空结果，非空就把根压栈。每次弹出一个节点并访问它，有右孩子就先压右孩子，有左孩子再压左孩子，这样下次先访问左边。时间 O(n)，辅助栈最多随树高增长。</p>

延伸阅读：[树、图与遍历](../../../knowledge/data-structure/algorithm/algorithm-tree.md)。

<details data-knowledge-key="algorithm-tree">
<summary>（17）再手写二叉树的层序遍历。</summary>
</details>
<p>把非空根节点放进队列，每次从队首取节点，按先左后右把非空孩子放到队尾。要按层返回，就在每轮开始记下当前队列长度，只取这么多个节点。空树直接返回空结果，时间 O(n)，队列空间跟最大层宽同阶。</p>

## 二面记录

记录者另提到二面继续讨论 Agent 应用、Claude Code、工具调用和面向消费者的 Agent 架构。没有留下二面的具体问句和顺序。
