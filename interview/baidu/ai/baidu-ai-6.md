### 百度 Agent 秋招二三面：记忆、工具可靠性与运行循环

两份记录发表于 2026 年 8 月，分别自述百度 Agent 秋招二面与后续三面，标题给出 8 月 7 日和 18 日但未注明面试年份。此处复用同一流程页面，两场原自述分开按序记录，保留执行范式、记忆、并发与三面可确认追问；具体部门、模型和配置未披露。

面试经历为个人自述，未经企业独立确认。以下短答为编辑整理的回答思路，不代表现场回答或实际系统实现。

## 原始提问

<details data-knowledge-key="agent-paradigms">
<summary>（1）二面｜旅游助手Agent以及后续实习后如何优化？</summary>
</details>

<p>先分清纯提示推理与真正执行外部动作。任务结构较稳定时可显式规划再执行；下一步依赖工具观察时可采用 ReAct，或在大计划中嵌入局部循环和受控重规划。先比较同任务的成功率、延迟与成本，并保留权限、状态和停止条件；换范式名称不等于效果提高。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（2）二面｜有没有记忆管理？</summary>
</details>

<p>短期状态保存当前任务和近期对话，长期记忆保存经核验、有用途和作用域的跨会话事实。模型输入只是从这些数据中选择的有限工作视图；压缩保留目标、约束、来源和未完成动作，原始记录可追溯。摘要更短不代表已成为长期事实，也不能覆盖用户的新指令。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）二面｜微信与百度实习所用语言是什么、线程和协程怎么理解？</summary>
<p>关联知识点待核实。</p>
</details>

作者自述C++、Go。进程资源/地址空间隔离，线程共享进程地址空间并由OS调度；协程/goroutine由运行时调度，仍映射到底层线程。Go GMP表示 goroutine、OS线程和调度资源P，运行时可从其他P的队列窃取可运行工作；不能把所有协程抽象等同Go实现。性能差异取决于实际调度、栈、切换和同步。

<details data-binding-status="pending_semantic_verification">
<summary>（4）二面｜怎样保证可见性？</summary>
<p>关联知识点待核实。</p>
</details>

要明确具体语言内存模型。Java volatile的写和后续读有happens-before，不使复合更新原子化；Go用channel、锁及sync/atomic的契约建立同步；C++ volatile本身不是线程间同步机制，应使用原子或锁。原帖只说明作者谈到volatile和高并发，未公开详细代码。

<details data-binding-status="pending_semantic_verification">
<summary>（5）三面｜自我介绍并介绍CR Agent项目。</summary>
<p>关联知识点待核实。</p>
</details>

按真实需求、本人职责、架构与验证说明；原帖说讲了约10分钟且无后续追问，不补私有项目实现。

<details data-knowledge-key="agent-tool-design">
<summary>（6）三面｜怎样提升大模型工具调用准确性？</summary>
</details>

<p>先定义清楚工具职责、参数 Schema、权限和错误语义，再用代表性任务检验选择及参数是否正确。执行前校验、执行后验证真实结果，并区分格式合规与任务完成，不能靠模型自述保证准确。</p>

<details data-knowledge-key="agent-coding">
<summary>（7）三面｜平时使用Claude编程怎么做？</summary>
</details>

<p>用真实任务说明如何提供上下文、拆分改动、限制工具范围并验证结果。保留测试、代码复核和可恢复的版本记录，原帖没有披露具体配置，不能补造个人使用习惯。</p>

<details data-knowledge-key="agent-timeout-budget">
<summary>（8）三面｜Agent Loop响应慢如何优化？</summary>
</details>

<p>先沿运行轨迹分解模型、工具、检索、排队和重复循环的耗时，再优化实际关键路径。比较缩短上下文、独立任务并行及减少无效轮次的收益，同时检查质量、并发上限和尾延迟。</p>

## 其他环节

候选人二面自述约20分钟、三面约25分钟，均有反问结果时间；面试官评价属于作者转述，未获独立认证，不能当最终offer。

