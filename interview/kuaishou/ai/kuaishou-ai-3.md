## 自我介绍和两个项目

快手 AI 应用开发一面，约 35 分钟。题单标题写的是留用实习，原文末尾另有关于转正名额的更新。以下按提问顺序整理，短答是编辑练习，文中没有给出项目的实际指标。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍（记录时长 3 分钟）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>开头简单说自己的方向，接着挑一段和岗位相关的经历。把时间花在一个自己做过的关键决定上，讲清要解决的问题、选择的理由和验证方法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一下第一个项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说谁会用这个项目，原先怎么做，哪里不方便。再沿一个真实操作讲从输入到输出的过程，点出自己负责的部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）第一个项目里有和 AI 相关的地方吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有的话就指出模型处理哪一步，输入是什么，输出怎样被后续程序使用。没有的话直接说明实际实现，开发时用过编程助手也不等于产品本身用了 AI。</p>

<details data-knowledge-key="agent-architecture">
<summary>（4）你的第二个项目算 Agent 吗？</summary>
</details>
<p>我会看系统怎么决定下一步。如果程序把检索、生成和返回都写死了，只能说明它用了模型。要说清 Agent 的部分，就举一次它根据工具结果改变后续动作的例子，再说明权限和停止条件由谁控制。</p>

延伸阅读：[Agent 架构](../../../knowledge/llm/agent/agent-architecture.md) · [Agent 范式](../../../knowledge/llm/agent/agent-paradigms.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）智能体平台是什么形式的？接在即时通信工具（IM）里吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户从哪个入口发起请求，再说明后台怎么收到消息、认出用户和会话、把结果送回去。如果接了 IM，可以再讲群聊和私聊怎么隔离，避免把一个会话的内容发到另一个会话。</p>

## 意图澄清和问答流程

<details data-knowledge-key="agent-intent-clarification">
<summary>（6）什么是澄清反问？</summary>
</details>
<p>用户的话有几种解释，系统先问一句能消除关键歧义的问题，再继续处理。比如用户只说“帮我退一下”，先确认是退货还是取消订单，两种操作后面的流程不同。</p>

延伸阅读：[意图澄清与槽位补全](../../../knowledge/llm/agent/agent-intent-clarification.md)

<details data-knowledge-key="agent-intent-clarification">
<summary>（7）澄清反问怎么做？</summary>
</details>
<p>把可能的意图和还缺的信息列出来，先从当前会话找已经确认过的内容。下一句只问最影响判断的那一项，收到回答后更新对应字段，再检查能否继续。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（8）什么时候会触发澄清反问？</summary>
</details>
<p>关键对象不明确、不同解释会走向不同操作时就该问。上下文已经把目标说清楚了，就不用因为模型分数稍低再问一遍。涉及写入时，弄清意图之后依然要单独核对授权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）说说整个问答链路。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从收到消息讲起，先找回这次会话的上下文，判断用户想做什么、缺不缺信息。需要资料就查有权访问的内容，需要实时状态就调相应工具。最后核对证据，把回答送回原会话，无法确认的地方直接说明。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（10）意图识别树是什么？</summary>
</details>
<p>它按业务含义把意图从粗到细组织起来。比如先分出订单相关请求，再分查订单、改地址和取消订单。分到能决定后续处理的动作就够了，订单号这类参数单独保存。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（11）意图识别具体怎么做？</summary>
</details>
<p>先给每类意图划清边界，准备容易混淆的正反例。明确的表达可以用规则匹配，其余的交给分类模型结合上下文判断。候选难分时再澄清，超出支持范围的请求也要能识别出来。评测标注还要包含同级易混标签的排除条件和必要槽位，而不是只标一个宽泛类别。</p>

## 评测、工具调用和使用规模

<details data-knowledge-key="agent-evaluation">
<summary>（12）意图识别的准确率怎么测？</summary>
</details>
<p>以单标签分类为例，把预测标签和独立标注的正确标签逐条比，命中条数除以全部有效测试条数。先定好拒识和澄清怎么算，不能把分错的请求筛掉。再分意图看召回率和混淆情况，避免高频类别盖住小类错误。</p>

<details data-knowledge-key="agent-evaluation">
<summary>（13）评测集是怎么做的？</summary>
</details>
<p>从获准使用的脱敏请求中按场景抽样，保留判断意图需要的前文。先定标注规则，对有分歧的样本复核，再按会话去重切分。常见请求和低频易错请求可以分别报告，避免把刻意加难的比例当成线上分布。</p>

延伸阅读：[Agent 评测](../../../knowledge/llm/agent/agent-evaluation.md) · [Agent Benchmark 的设计与解读](../../../knowledge/llm/production/agent-benchmark.md)

<details data-binding-status="pending_semantic_verification">
<summary>（14）评测集有多少条？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从本次评测用的固定版本里核对去重后的有效样本数，说明一条是一个请求还是一段会话。训练集、调参集和最终测试集分别统计，别把总数据量报成测试量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）是你自己测的，还是产品和测试同事负责的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把定规则、标注样本、执行评测和复核错误分开讲清楚。比如自己只写了评测脚本，就说脚本读什么、怎么算分，标注和验收由谁负责按实际情况说明。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（16）使用 MCP 工具有哪些注意事项？</summary>
</details>
<p>先确认服务来源和工具用途，再核对输入格式、当前用户权限和允许处理的数据范围。发现了工具不代表可以执行，服务端收到参数后还要再校验。会改变业务状态的调用还得明确确认条件，限制重复执行。工具合同还应明确输出上限、超时、错误类型与幂等语义，外部工具的文字描述不能充当可信授权规则。</p>

延伸阅读：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md) · [Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)

<details data-knowledge-key="agent-tool-timeout">
<summary>（17）调用失败了怎么办？</summary>
</details>
<p>先分清是参数不对、权限不足，还是暂时的网络故障。参数和权限问题要先纠正，临时故障只有在重试安全时才限次退避重试。写入超时先查原操作是否生效，查不清就暂停并保留记录。</p>

延伸阅读：[Agent 超时、重试与取消](../../../knowledge/llm/agent/agent-tool-timeout.md) · [Agent 失败恢复](../../../knowledge/llm/production/agent-failure-recovery.md)

<details data-binding-status="pending_semantic_verification">
<summary>（18）用户数量是多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认问的是累计用户还是某段时间的活跃用户。按约好的用户标识去重，说明统计区间、活跃条件和排除的测试账号，再给出实际能核对的数字。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）每天有多少次会话？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说一次会话怎么划分，是按会话编号，还是按多长时间没互动就另开一次。再按同一时区统计每天新开的会话，日均和高峰日分开看。一个用户一天可能开多次会话。</p>

## 实验室和模型经验

<details data-binding-status="pending_semantic_verification">
<summary>（20）你在实验室做的是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一项自己参与较深的任务，说清研究问题、用什么材料验证、自己交付了什么。如果主要做的是数据处理或工程支持，也可以说明哪些工作让后面的实验能复现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）做过模型训练相关的工作吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>实际训练过就选一次实验，讲清训练数据、优化目标和验证方法。只做过推理或调用接口的话，直接说做到哪一步，别把模型接入算成训练。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）做过图像分类吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有经验就从要区分哪些类别讲起，再说怎样切分数据、检查容易分错的图片。没直接做过时，可以说明自己了解的步骤和还没验证的部分。</p>

## 手写题

<details data-knowledge-key="algorithm-linked-list">
<summary>（23）反转链表。</summary>
</details>
<p>假设是无环单链表，把前一个节点先设为空。每次先保存当前节点的后继，再把当前节点指回前一个节点，再把前一个节点移到当前位置，当前节点移到刚才保存的后继。扫完后前一个节点就是新表头，空链表也会自然返回空。整个链表访问一次，时间 O(n)，只用几个指针，额外空间 O(1)。</p>

延伸阅读：[链表](../../../knowledge/cs/algorithm/algorithm-linked-list.md)

## 学习方法

<details data-binding-status="pending_semantic_verification">
<summary>（24）平时如何用 AI 学习？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先自己给出一个解释，再让 AI 找反例或追问薄弱的地方。遇到技术结论就回到资料或用小实验核对，最后关掉提示做一道变式，看看能不能独立解释结果。</p>

## 后续更新

原文补充，第二天收到二面邀请，得知没有转正名额后，作者谢绝了二面。
