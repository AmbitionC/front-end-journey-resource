## 面试记录与题序

字节跳动 Agent 开发暑期实习一面，7 月 15 日，约一小时。页面第 1 至 25 题依次对应原题 1 至 25。原记 26 是建议，27 是反问。提问按记录转述，短答供练习，未复述现场作答。

## 从项目讲到第十一轮对话

<details data-binding-status="pending_semantic_verification">
<summary>（1）简单讲讲你的 Agent 项目？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 ReAct 式的多步检索为例。模型先选检索动作，程序执行后把证据交回模型，再决定补查还是结束。长任务可以把已核实的结论和未完成的步骤分开存，下一轮从当前进度继续。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（2）短期记忆具体怎么实现？</summary>
</details>
<p>会话里保留当前目标、最近几轮消息和较早内容的摘要。组装请求时，还要带上有效指令和未完成的工具调用，不能截掉请求只留下返回值。</p>

延伸阅读：[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-knowledge-key="llm-token-context">
<summary>（3）怎么判断快到上限了？对话是怎么逐步叠加的？</summary>
</details>
<p>每轮都会增加用户消息、模型回复，有时还有工具调用和返回。发下一次请求前，把实际要带的历史、指令和工具定义一起计数，再预留输出和安全余量，检查总窗口和接口的单独限制。最好按目标模型的 tokenizer 实际计数，并为可能继续返回的工具结果留出预算。</p>

延伸阅读：[Token、Context Window 与 KV Cache](../../../knowledge/llm/basics/llm-token-context.md)。

<details data-knowledge-key="agent-memory-summarization">
<summary>（4）对话轮次太多，怎么优化？</summary>
</details>
<p>保留当前指令、最近两三轮和仍然有效的约束，把早期对话压成决定、依据和未完成事项。大段工具结果可以只放定位信息，需要时按权限回读。最近留几轮也得看实际长度。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（5）什么时候触发总结？</summary>
</details>
<p>下一次请求预计要超过可用输入预算时，就先压缩已经结束的那段对话。压缩后重新计数，仍放不下就拆任务或缩短工具返回，别等接口拒绝才处理。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（6）每一轮都要总结吗？</summary>
</details>
<p>不用。短对话直接保留原文更省调用，也避免反复改写丢掉限定条件。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（7）前十轮已经总结，第十一轮怎么处理？要重算前十一轮吗？</summary>
</details>
<p>第十一轮开始时，先把覆盖前十轮的摘要和本轮的新消息放在一起。等下次需要压缩，再把旧摘要和新结束的那部分合并，记下覆盖到哪条消息。发现摘要漏了约束时，回读原文重建。若后台异步生成摘要，要冻结覆盖范围，并在同一原子提交中校验摘要基线版本；发现已被更新就放弃或重算，不能用迟到的摘要覆盖新的消息或限制。</p>

延伸阅读：[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-knowledge-key="agent-state-storage">
<summary>（8）前十轮都变成了摘要，还需要原始上下文吗？</summary>
</details>
<p>可以不把原文每轮都发给模型。需要追溯或纠正摘要时，在允许保存的范围内保留原始消息和对应版本，按权限回读，并执行到期删除。</p>

延伸阅读：[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)。

## 长期记忆、工具和检索

<details data-knowledge-key="agent-memory">
<summary>（9）长期记忆在什么情况下需要检索？</summary>
</details>
<p>当前任务依赖会话之外的偏好、决定或历史进度时才查。比如用户说按上次的格式交付，就查当前用户有权访问的那次记录，再确认有没有更新。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

<details data-knowledge-key="agent-memory-architecture">
<summary>（10）每轮都要注入记忆吗？长短期记忆要同时放进去吗？</summary>
</details>
<p>这一轮能用当前信息解决，就不必再取长期记忆。需要两者时，先留当前任务状态，再选相关且有效的历史片段，发现冲突先核对最新指令和来源。</p>

延伸阅读：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)。

<details data-knowledge-key="agent-tool-selection">
<summary>（11）工具太多，怎么减少 Token 消耗？</summary>
</details>
<p>先按用户权限筛掉不可用的工具，再用意图和简短描述选出少量候选，只给这些工具加载完整参数说明。候选不够时可以扩大搜索，真正执行前还要重新授权。候选缩小会影响必要工具的召回率，需用同一任务集比较成功率、额外检索次数和总成本。</p>

延伸阅读：[工具发现、选择与路由](../../../knowledge/llm/agent/agent-tool-selection.md)、[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（12）你的 RAG 用什么技术实现？</summary>
</details>
<p>可以沿一条查询说明。离线把文档切块，带上版本和访问范围建索引。在线从有权读的内容里检索、重排，把能回答问题的片段交给模型，并核对引用。具体组件按项目实际选型讲。</p>

延伸阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-knowledge-key="embedding-basics">
<summary>（13）怎么判断向量的相似度？</summary>
</details>
<p>先确认查询和文档的编码方式兼容。对两个非零向量，可以把点积除以两个长度的乘积得到余弦相似度，值越大方向越接近。</p>

延伸阅读：[Embedding 原理与向量相似度](../../../knowledge/llm/rag/embedding-basics.md)。

<details data-knowledge-key="embedding-basics">
<summary>（14）除了余弦，还知道哪些度量方法？</summary>
</details>
<p>还可以算欧氏距离，把对应坐标的差分别平方、求和再开方。它衡量两个点相距多远，越小越近。</p>

<details data-knowledge-key="embedding-basics">
<summary>（15）能用大白话解释一下吗？</summary>
</details>
<p>把向量看成从原点出发的箭头。两支箭同向，一支的长度是另一支的十倍，余弦仍是 1，但两个箭头的尖端可能离得很远。</p>

<details data-knowledge-key="embedding-basics">
<summary>（16）余弦相似度和欧氏距离在工程应用上有什么区别？</summary>
</details>
<p>都归一化为单位向量时，欧氏距离的平方等于 2 减去 2 倍余弦值，按近到远和按余弦从大到小排，精确排序一致。没归一化时，长度会影响距离，近邻可能换位。建索引要遵循模型的度量约定，阈值也要重新校准。</p>

延伸阅读：[Embedding 模型评估与选型](../../../knowledge/data/vector/embedding-models.md)。

## 模型分工与回答核验

<details data-binding-status="pending_semantic_verification">
<summary>（17）项目一共用了几个模型？分别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先列清向量编码、路由、生成和重排分别由什么实现，再按实际模型和版本去重。一个模型可以承担多项任务，路由也可能靠规则，光看四个职责推不出模型总数。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（18）怎么控制模型的幻觉？</summary>
</details>
<p>以检索问答为例，先确认有权使用的证据是否召回，再看关键句有没有送进模型，最后逐条核对结论。证据不够就说明缺口或追问。把漏召回和有证据仍答错分开统计，才能知道该改哪一步。</p>

延伸阅读：[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)、[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（19）怎么观察模型召回了哪些块？</summary>
</details>
<p>用同一个请求标识串起初召回、重排和最终送入模型的片段。每步记录块 ID、文档版本、排名和被过滤的原因，才能查出正确片段在哪一步丢了。日志脱敏，需要看原文时再按权限回查。</p>

延伸阅读：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)、[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

## 其他项目、链表和现场调试

<details data-binding-status="pending_semantic_verification">
<summary>（20）简历上的其他项目，你主要做了哪些工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一项亲自完成的改动，先说原来的问题，再讲自己改了哪段代码、怎样验证。团队共同交付的部分单独说明，数字要能说清比较基准。</p>

<details data-knowledge-key="algorithm-linked-list">
<summary>（21）现场重排链表（LeetCode 143），还要自己写节点、构造和输入输出，怎么做？</summary>
</details>
<p>按约定格式读值建链，快慢指针找到前半段末尾，断开后用迭代方式反转后半段。每次先保存两边的后继，再交替接回原节点，最后从头遍历输出。重排本身耗时 O(n)，额外空间 O(1)，空表和单节点直接返回。</p>

延伸阅读：[链表、指针与 LRU](../../../knowledge/cs/algorithm/algorithm-linked-list.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（22）平时怎么调试代码？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把失败缩到最小输入，写出预期顺序，再在断链、反转和交叉连接后检查指针。定位到第一处偏差后用断点看赋值前后，修完重跑奇数和偶数长度的用例。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）能不能直接打印一下，看看刚才的代码错在哪儿？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以在每次改指针前后打印节点编号和后继编号。值相同的节点也要分得清，遍历打印时限制步数，免得链表成环后一直输出。</p>

## 近期关注的 AI 技术

<details data-binding-status="pending_semantic_verification">
<summary>（24）最近了解了哪些 AI 方面的内容？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一个亲自试过的功能，说明它接收什么输入、实际做了什么，以及在哪个例子上没达到预期。只读过介绍的部分就说到可核对的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）讲一下 Claude Code 的架构？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从可观察的编码流程看，模型根据任务和仓库上下文提出读文件、改代码或运行测试的动作。运行环境按配置检查权限，把结果交回模型继续处理，最后核对差异和测试结果。内部模块怎么划分，要有对应版本的实现依据。</p>

## 面试收尾

原记 26 是补学 Harness 的建议，27 是候选人反问业务方向。

## 编辑练习（非面试原题）

- 第 7 题的变式。后台任务读到摘要版本 7，准备合入消息 21 到 40，但另一个任务已经提交版本 8，覆盖到 42。提交时要原子核对基准版本，旧任务不能覆盖版本 8。如果只压到 40，后两条仍要留在原文尾部，尤其不能丢掉新加的操作限制。
- 第 8、10 题的变式。摘要里的日期格式正确，用户后来却改了日期。按来源回读最新决定，把过期信息排除在外。全量塞回长期记忆既浪费预算，也可能带回撤销过的信息。

## 按页面题号查阅的补充材料

- 第 23 题的延伸阅读：[日志、指标、Tracing 与告警](../../../knowledge/backend/devops/logging-monitoring.md)。
- 第 25 题的延伸阅读：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)。

## 参考资料

- [LangGraph Memory：消息摘要及删除](https://docs.langchain.com/oss/python/langgraph/add-memory)
- [LangGraph Persistence：checkpoint与store](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Anthropic Agent evals：轨迹与终态分开](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
