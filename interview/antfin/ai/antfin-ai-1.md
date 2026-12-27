## 面试记录与题序

蚂蚁 Agent 开发一面。记录中的 19 个编号依次对应页面第 1 至 19 题，同一编号内的追问合在一起。以下短答为编辑整理，会议场景中的角色划分只作示例，实际人数、工具和个人经历需要按真实情况回答。

## 实习项目和多 Agent 协作

<details data-binding-status="pending_semantic_verification">
<summary>（1）介绍一下 Agent 实习项目的架构。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一个实际请求，从入口讲到最终结果，说明谁拆任务、谁调用工具、状态存在哪儿。再沿一次失败走一遍，看看哪一步能重试、哪一步需要人确认，最后说清自己负责的模块。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）刚才提到用多 Agent 协调订会议，一共用了几个 Agent？各自负责什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先分清哪些是能独立接任务、做决定的 Agent，哪些只是日历查询之类的工具。举个分工的例子，一个角色找共同空档，另一个在确认后发邀请，交接时得带上时间、人员和确认状态。实际数量要按项目里的角色来数。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）什么情况下用单 Agent，什么情况下用多 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果几个步骤强依赖、共用同一份状态，我会先用单 Agent。任务能独立并行，或者查日历和发邀请需要分开授权时，再考虑拆。拆完还要看节省的时间和减少的错误能不能抵消交接成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）多个 Agent 之间一般怎么传数据、做通信？</summary>
<p>关联知识点待核实。</p>
</details>
<p>短任务可以直接调用，长任务可以发消息，带上任务号、输入版本和预期返回格式。大文件只传有权限校验的引用。接收方按消息标识去重，再按任务版本判断结果还能不能用。还应随任务传递截止时间及 Schema 版本，明确取消传播和共享字段的写入责任。</p>

<details data-knowledge-key="agent-concurrency">
<summary>（5）多个 Agent 之间存在并发时，一般怎么处理？</summary>
</details>
<p>没有前后依赖的任务可以并行，但还得看它们会不会抢同一份资源。模型请求和数据库连接分别设并发上限，队列满了就限时等待或拒绝。需要合并时，先约定哪些结果缺了就不能继续。</p>

<details data-knowledge-key="agent-concurrency">
<summary>（6）多个 Agent 同时操作数据库或文件，怎么处理并发？</summary>
</details>
<p>同一资源最好只有一个写入者。数据库可以带版本号做条件更新，没更新到就重读再判断。文件可以先在同一文件系统写临时文件，再原子替换，但替换本身挡不住旧版本覆盖新内容，仍要串行提交或校验版本。</p>

延伸阅读：[并发控制、资源隔离与公平调度](../../../knowledge/llm/production/agent-concurrency.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）如果这些 Agent 是异步执行的，会怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>异步执行得给每个子任务记下编号、状态和截止时间。收到回调先查任务还在不在等、结果是否重复，超时后到的结果不能把已取消的任务改成成功。涉及写操作，还要核对外部动作有没有真正发生。任务状态和必要检查点要持久化，进程重启后才能继续；不可恢复的任务按错误类型进入人工处理或死信队列。</p>

## 检索与工具调用

<details data-knowledge-key="rag-hybrid-search">
<summary>（8）RAG 混合检索机制怎么实现？</summary>
</details>
<p>关键词检索抓编号和专有名词，向量检索补同义表达，两路的权限和版本过滤要一致。每路按同一套 ID 去重，分别排出名次。以等权 RRF 为例，名次从 1 开始，每路贡献 1 /（60 + 名次），没上榜记零，同一个 ID 的两路贡献相加后排序。融合后仍可由精排模型比较查询与片段的关系，再用同一批标注问题检查各路命中贡献与最终答案是否改善。</p>

延伸阅读：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）项目里有没有遇到幻觉？怎么减少或规避？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先找一个能复现的回答，沿着检索结果、实际送进模型的内容、最终回答三处逐步核对。能核实的数字交给工具校验，缺证据就明确说无法确认。个人项目里是否遇到过，要看有没有这样的运行记录。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）你之前开发过哪些工具或 function？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把自己实现的工具和只调用过的服务分开，挑一个讲清输入、返回值和失败条件。比如查空档只读日历，发邀请会改变外部状态，后一种还得检查授权并防止重复发送。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）刚才提到 Self-Refine，你做过哪些自我修正策略？</summary>
<p>关联知识点待核实。</p>
</details>
<p>自我修正要先拿到具体的错误信号。比如输出没通过格式校验，就把错误字段和约束交回模型，只让它改有问题的部分，再用同一规则复查。连续没有改善或达到次数上限就停止，缺事实依据时改查证据。修正应由独立检查器和预先固定的评分规则判断，不让修订方自行修改验收标准。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）如果 API 返回时缺字段或有冗余内容，你也会用自我修正吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先按接口约定检查。多余字段可以在适配层裁掉，缺可选字段就按约定处理，关键字段缺了要回源查询或明确报错。模型可以整理格式，不能猜出缺失的业务值。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）你对 MCP 了解多少？有没有自己写过相关的 MCP？</summary>
<p>关联知识点待核实。</p>
</details>
<p>MCP 约定了应用怎么发现和使用外部能力。以工具为例，客户端先查有哪些工具和参数约束，再发起调用，服务端负责校验参数和权限。谈自己的经历时，我会区分接入现有服务、写客户端和实现服务端。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）假设 Agent 调用工具失败，一般怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我先分清是参数错误、权限不足还是临时故障。前两种要改参数或补授权，临时故障只在操作可安全重试时做有限退避。像发邀请后超时，得先查原请求是否已经成功，避免重复发送。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）之前开发 Agent 时，怎么管理它的上下文？</summary>
<p>关联知识点待核实。</p>
</details>
<p>上下文里优先放当前目标、约束、已确认的决定和下一步要用的证据。长工具结果只放相关片段和可追溯的引用，其余按需取回。内容重载时重新检查权限，还要给模型输出留出空间。外部检索或工具里的文字只能当数据，不能覆盖系统约束；工具请求和结果还要完整配对。</p>

## AI Coding 和上线质量

<details data-binding-status="pending_semantic_verification">
<summary>（16）你自己一般怎么用 AI Coding？有什么方法论？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用 AI 写代码时，可以先把需求写成能验收的例子，让工具找出需要改的文件，再一次只改一小块。每步都看代码差异、跑对应测试，失败时先缩小复现范围，避免带着错误假设继续改。</p>

<details data-knowledge-key="agent-quality-gates">
<summary>（17）上线前主要怎么保证质量？只靠 Code Review 吗？</summary>
</details>
<p>单靠评审看不出所有运行时问题。我会对同一份待发布版本跑静态检查、单元和集成测试，再回放典型任务与历史故障。越权、重复写入这类用例一旦失败就阻断发布，不能拿平均分抵消。</p>

延伸阅读：[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（18）除了简历上的内容，你还用 AI Coding 做过哪些项目？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一个确实做过、能展示结果的小项目，说清要解决的问题、工具写了哪部分、自己怎样验收。如果只有零散实验，就说明实验做到哪一步，还有什么没跑通。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）刚才提到的 omo / openspec，是自己的项目实践，还是从别处学来的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把最初从哪里了解到、亲手验证了什么、有没有放进项目这三件事分开讲。看过资料和独立跑通过的部分分别说明，有实际改动就拿出一个前后对比。</p>
