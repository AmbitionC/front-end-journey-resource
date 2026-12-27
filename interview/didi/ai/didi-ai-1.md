## 自我介绍和项目经历

滴滴后端开发秋招二面，标题写了 9 月 1 日，没注明年份。原文有 5 组，CR 没有展开全称，Spec 也只记了话题。下面把两段经历和两项讨论分别列出，短答是编辑整理的练习思路。

<details data-knowledge-key="agent-resume-interview">
<summary>（1）自我介绍</summary>
</details>
<p>先用一句话说自己在做什么，再选一段和后端开发相关的经历，讲清自己负责的功能、遇到的限制和验证结果。最后说说这段经历为什么让你想继续做这个方向。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）讲讲 CR Agent 项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先解释项目里的 CR 指什么，为什么这一步需要 Agent。再顺着一次实际任务，讲清交给它什么、它能做哪些决定、结果由谁验收。拿一次失败说明什么时候要转给人处理。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（3）讲讲那段后端开发经历，主要做了哪些工作？</summary>
</details>
<p>可以从一个亲手改过的接口讲起，说清谁调用它、数据从哪里来、改动影响了谁。团队定的方案和自己做的取舍分开讲，再说怎么验证兼容性。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（4）另一段经历里的两个需求分别是什么？</summary>
</details>
<p>把两个需求分开，各自讲用户原来遇到什么问题、自己改了哪一处、怎样算完成。最后比较它们最难的地方有什么不同，哪些结果已经验证，哪些还没拿到。</p>

## CR、Spec 与现场任务

<details data-binding-status="pending_semantic_verification">
<summary>（5）CR 放在测试前还是测试后？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认这里的 CR 负责检查什么。如果指代码审查，接口设计或权限范围这类问题可以在跑耗时测试前先看。测试结果出来后再对着改动看边界有没有漏，审查后代码又变了，就要重跑受影响的测试。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）聊聊 Spec。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认讨论的是哪一类规格。如果是功能规格，可以把输入、期望输出、限制和异常处理写清楚，再各挑一个正常场景和一个边界场景，检查开发和测试对结果的理解是否一致。</p>

<details data-knowledge-key="agent-coding">
<summary>（7）给一个和滴滴出行有关的场景，写一段 AI Coding 提示词。具体场景未记下。</summary>
</details>
<p>“请先复述给定的业务目标和输入输出，列出还缺的规则，等我确认后再动手。只改约定范围内的代码，为正常、边界和失败场景补测试。交付时列出改动、实际跑过的检查和没验证的部分。”</p>

## 后续安排

当事人提到申请调整三面时间，写下这份记录时，新的时间还没定。
