## 开场

这场 OPPO IT 开发一面约 40 分钟，双方介绍后，面试官围绕 Agent 项目连续追问，没有手写代码题。下面按提问顺序整理，短答供练习，现场的介绍和作答没有展开。

<details data-binding-status="pending_semantic_verification">
<summary>（1）双方自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从自己负责的一项具体任务讲起，说清用户想解决什么、自己改了哪一步、怎么知道改动有效。团队一起做的部分，交代自己和同事的分工就好。</p>

## Agent 如何根据反馈继续行动

<details data-knowledge-key="agent-architecture">
<summary>（2）Agent 具备哪些特征？</summary>
</details>
<p>Agent 会围绕目标记录任务进展，再根据环境反馈决定下一步。比如查到两个同名地点，它可以先请用户确认，拿到确切位置再规划路线，达到目标就停。</p>

延伸阅读：[Agent 系统架构](../../../knowledge/llm/agent/agent-architecture.md)

<details data-knowledge-key="agent-react">
<summary>（3）怎么理解 ReAct 模式？</summary>
</details>
<p>ReAct 把推理和行动交替起来。模型判断还缺什么信息，选一个动作，拿到工具返回的观察后再调整计划，证据足够时就给出回答。</p>

延伸阅读：[ReAct 范式](../../../knowledge/llm/agent/agent-react.md)

<details data-knowledge-key="agent-run-loop">
<summary>（4）从工程实现看，写一个 ReAct 循环有哪些要点？</summary>
</details>
<p>我会把一次循环拆成决策、执行和验收。模型提出动作，程序检查参数与权限，再调用工具、记录结果并更新状态。模型申请结束时要核对任务是否完成，超时或重复失败也要有退出路径。运行时应设单次与总耗时、最大步数和总成本预算；写操作超时先核对副作用，不能只依据模型意愿继续。</p>

延伸阅读：[Agent Run Loop](../../../knowledge/llm/agent/agent-run-loop.md)

<details data-knowledge-key="agent-architecture">
<summary>（5）除了 Loop 和 Function Calling，再抽象一层，是什么在驱动这套循环？</summary>
</details>
<p>驱动力是当前状态和目标之间还差什么。每次行动都会带回新信息，系统据此判断下一步能否缩小差距，缺了只有用户能提供的条件就先问用户。</p>

<details data-knowledge-key="agent-run-loop">
<summary>（6）循环里，上一轮的结果怎么传给下一轮？</summary>
</details>
<p>我会把工具结果和调用 ID 配对，写回任务状态。下一轮按模型接口带上对应的调用与结果消息，长结果可以传摘要和能回查原件的引用。</p>

<details data-knowledge-key="agent-run-loop">
<summary>（7）整个循环中，哪些东西要单独考虑？</summary>
</details>
<p>目标和权限要单独保存，不能让工具返回的文本改写。执行记录也要和计划分开。尤其是写操作超时，得先查有没有生效，再决定能不能重试。</p>

<details data-knowledge-key="agent-react">
<summary>（8）每轮生成的文字都要塞进上下文吗？</summary>
</details>
<p>不用全塞。我会保留目标、硬约束、还没解决的问题和这一步用得到的证据。大段日志放在外面，摘要里留下关键数值和出处，信息有冲突时再取原文核对。</p>

## MCP 传输与 Skill 加载

<details data-knowledge-key="mcp-protocol">
<summary>（9）MCP 的 stdio 和 Streamable HTTP 有什么区别？</summary>
</details>
<p>用 stdio 时，客户端通常拉起本地子进程，通过标准输入输出交换消息，日志要避开标准输出。Streamable HTTP 通过 HTTP 端点通信，可以返回 JSON，也可以用 SSE 推送事件。做成共享服务后还要管认证和会话隔离。</p>

延伸阅读：[MCP 协议](../../../knowledge/llm/agent/mcp-protocol.md)

<details data-knowledge-key="agent-tool-design">
<summary>（10）如果由你设计高德 MCP，会怎么做？</summary>
</details>
<p>我会把地点搜索和路线规划拆开。搜索返回候选地点、城市和地点 ID，同名时先让用户选定，再用确定的起终点和出行方式规划路线。没搜到、参数有误和服务限流要能区分，后续动作才不会选错。参数合同要标明坐标系、距离单位和数据时间，跨接口传坐标时不能假定坐标标准一致。</p>

延伸阅读：[Agent 工具契约与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)

<details data-knowledge-key="agent-skill-design">
<summary>（11）怎么理解 Skill 的渐进式加载？</summary>
</details>
<p>开始只给模型看能力名称和适用场景，选中某个 Skill 后才读它的操作说明。执行到具体步骤再取模板或示例，没用到的资料就不占上下文。</p>

延伸阅读：[Agent Skill 的设计与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)

<details data-knowledge-key="agent-skill-design">
<summary>（12）具体怎么实现渐进式加载？</summary>
</details>
<p>启动时可以把每个 Skill 的名称、描述和路径建成索引。匹配后按路径读主文件，遇到引用再按需读取允许目录里的资料。如果要运行脚本，还得单独检查执行权限。</p>

## 从 Word 图文问答到智能问数

<details data-knowledge-key="rag-image-retrieval">
<summary>（13）把含文字和图片的 Word 文档交给 Agent，用户发来一句查询，怎样让回答里同时有文字和图片？</summary>
</details>
<p>解析时把图片、图注和相邻段落用同一个位置标识关联起来。查询时检索文字和图片说明，必要时让多模态模型核对原图，再输出带图片 ID 的回答。服务端校验 ID 属于这份文档且用户有权查看，再把对应图片放到相关段落旁。解析 OOXML 时还需保留表格、标题和图像锚点，以及指向原文位置的标识；否则图文脱节会影响后续检索。</p>

延伸阅读：[图像、OCR 与多模态检索](../../../knowledge/llm/rag/rag-image-retrieval.md) · [RAG 文档解析](../../../knowledge/llm/rag/rag-loader-parser.md) · [多模态 API](../../../knowledge/llm/dev/llm-multimodal-api.md)

<details data-knowledge-key="rag-table-retrieval">
<summary>（14）做 Text-to-SQL 时，怎么解决业务里的“黑话”？</summary>
</details>
<p>我会和业务方核对术语指的是哪个指标，把别名、公式、过滤条件和时间口径一起登记。生成 SQL 前先解析出指标 ID，再用对应的表和字段，遇到没收录的说法就先确认。</p>

<details data-knowledge-key="rag-table-retrieval">
<summary>（15）语义相近的说法怎么区分？</summary>
</details>
<p>先召回几个候选指标，再看统计对象、时间和去重规则能不能排除歧义。比如“下单人数”和“支付人数”都像买家数，如果上下文没说清是否要求付款，就把这个差别问清楚。召回可结合关键词、向量与术语词典，并用已知关系和权限过滤候选，而不是按词向量相似度直接决定指标。</p>

<details data-knowledge-key="rag-table-retrieval">
<summary>（16）除了 Text-to-SQL，还有哪些办法能做智能问数？</summary>
</details>
<p>常用报表可以走参数化查询，模型只填日期和筛选条件。指标多时可以让模型选指标、维度和时间粒度，由语义层校验权限并生成查询。底层仍可能执行 SQL，模型不用自由拼语句。</p>

延伸阅读：[表格与结构化数据检索](../../../knowledge/llm/rag/rag-table-retrieval.md)

<details data-binding-status="pending_semantic_verification">
<summary>（17）比如说，你了解本体吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在智能问数里，本体可以把业务对象、关系和约束说清楚。比如先定义客户、订单和支付记录怎么关联，再把问题映射到这些关系上。算支付人数时还要明确成功状态和去重口径，光有关系图算不出可靠的数。</p>

## 编程工具与需求迭代

<details data-knowledge-key="agent-coding">
<summary>（18）平时怎么用 Cursor、Copilot、Codex、cc 这类工具辅助编程？</summary>
</details>
<p>我会先给出需求、允许改动的范围和验收例子，让工具找入口、解释调用关系，再分小步改。每一步都看差异、跑对应测试，尤其要自己复查权限判断和异常路径。</p>

<details data-knowledge-key="agent-coding">
<summary>（19）进入团队后要在陌生仓库里做第一个需求，怎么从零上手？</summary>
</details>
<p>先把项目跑起来，找一个和新需求最像的功能，从页面入口跟到请求和数据更新。再写一个能复现需求缺口的用例，做出最小改动，检查新用例和原来的回归测试能否一起通过。修改前先运行已有基线测试，记录原本已失败的项目，避免误把历史问题当作本次回归。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（20）两个月后，同一需求有了变化，你会怎么迭代？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会拿新旧验收例子逐条对照，分清哪些行为必须保留，哪些预期确实变了。再看这两个月的提交和调用方，有旧数据或旧客户端时先定兼容办法，补好两类回归用例再发布。</p>
