公司：百度；方向：Java 实习与智能客服；来源自述记录了一、二面，出现 7 月 17 日但未明确年份，也未说明该日期是否涵盖两轮。智能客服仅作为方向，部门未明示。本文按一面两个项目（11题、40题）及二面（28题）原序记录79题，以下解答与例子均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面项目一｜优惠券秒杀中，为什么使用 Redis Lua 脚本进行校验和库存预扣？</summary>
<p>关联知识点待核实。</p>
</details>

Lua在Redis服务端原子执行校验、预扣和标识写入，减少并发交错及往返。它不是跨Redis、Kafka、DB事务，库存权威约束仍必须在业务系统保证。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面项目一｜你所说的 Lua 脚本“回退”是指什么？什么情况下需要回退？</summary>
<p>关联知识点待核实。</p>
</details>

Lua错误不会自动回滚之前成功命令；业务“回退”应是有条件的补偿，例如预占未转订单且状态允许时恢复库存，须采用唯一预占ID及原子状态判断，重复补偿不重复加库存。

<details data-binding-status="pending_semantic_verification">
<summary>（3）一面项目一｜如果 Lua 脚本已经执行成功，但后续订单消息发送到 Kafka 失败，应该怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

预扣与消息发送不是原子事务。持久记录预占状态与唯一业务请求，发送失败进入可重试待发送/对账；只有确认未转订单且仍可恢复时做幂等补偿，网络未知先查询状态，避免重复下单。

<details data-binding-status="pending_semantic_verification">
<summary>（4）一面项目一｜只依靠 Lua 脚本和消息队列，就能保证库存不超卖和一人一单吗？</summary>
<p>关联知识点待核实。</p>
</details>

不能。Redis校验只保护经过同入口且状态一致的请求，MQ可能重送；数据库使用条件库存更新和唯一用户/活动订单约束、事务、幂等消费及对账。

<details data-binding-status="pending_semantic_verification">
<summary>（5）一面项目一｜如果绕过 Redis 入口，直接在数据库中更新库存，数据库层面如何防止超卖？</summary>
<p>关联知识点待核实。</p>
</details>

数据库事务中使用 UPDATE … SET stock=stock-1 WHERE id=? AND stock>0，检查影响行数及同事务唯一约束，失败不创建有效订单。不能先读库存后无保护写入。

<details data-binding-status="pending_semantic_verification">
<summary>（6）一面项目一｜你简历中提到 Cache Aside，能介绍一下它的完整执行流程吗？</summary>
<p>关联知识点待核实。</p>
</details>

读先查缓存、miss从数据库取可靠数据并填缓存；写先提交权威DB再失效缓存，处理并发旧值回填、失效失败/重试及TTL。Cache Aside本身不保证强一致。

<details data-binding-status="pending_semantic_verification">
<summary>（7）一面项目一｜缓存未命中后，谁负责查询数据库并重新写入缓存？</summary>
<p>关联知识点待核实。</p>
</details>

通常应用服务的旁路缓存逻辑负责回源和填充，不是Redis自动查DB；多并发miss可单飞、锁或有界回源。

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面项目一｜为什么采用“更新数据库，然后删除缓存”，而不是“更新数据库，然后直接更新缓存”？</summary>
<p>关联知识点待核实。</p>
</details>

直接写缓存可能发生并发写顺序反转、未常用数据更新浪费；提交后失效下次读再填充，但仍有旧值晚回填和失效失败窗口，需可靠失效与版本。

<details data-binding-status="pending_semantic_verification">
<summary>（9）一面项目一｜并发更新缓存时，可能出现什么数据一致性问题？</summary>
<p>关联知识点待核实。</p>
</details>

例如A先读旧DB并延迟填缓存，B先提交新值再删除缓存，A随后写旧值。用版本/缓存受控填充和可靠失效等缩小窗口；严格业务查权威。

<details data-binding-status="pending_semantic_verification">
<summary>（10）一面项目一｜为什么使用 ThreadLocal 存储用户信息？</summary>
<p>关联知识点待核实。</p>
</details>

ThreadLocal 让调用链内同线程取得当前用户上下文、减少显式参数，但不天然跨异步线程、协程或线程池任务传播；真实认证主体来自可信入口。

<details data-binding-status="pending_semantic_verification">
<summary>（11）一面项目一｜请求结束后，ThreadLocal 中的数据会自动移除吗？你是怎么清理的？</summary>
<p>关联知识点待核实。</p>
</details>

不会因HTTP请求结束自动清除长生命周期线程；在请求边界 finally remove，并按异步任务实际机制传递/清理，防跨用户残留。

<details data-binding-status="pending_semantic_verification">
<summary>（12）一面项目二｜你的系统整体是不是由 Agent 中控和知识库两部分组成？</summary>
<p>关联知识点待核实。</p>
</details>

由实际项目图确认。常见有任务编排/状态、知识检索、模型及工具执行边界、权限和审计，但不能从题干断定原系统仅两部分。

<details data-binding-status="pending_semantic_verification">
<summary>（13）一面项目二｜能简单介绍一下 ReAct 的推理与行动机制吗？</summary>
<p>关联知识点待核实。</p>
</details>

ReAct把当前目标和观察交给模型提出动作，执行工具后产生观察，再决定继续或停止；宿主约束预算、权限、终态，范式不保证收敛。

<details data-binding-status="pending_semantic_verification">
<summary>（14）一面项目二｜模型在推理过程中，怎么知道应该使用哪个工具？</summary>
<p>关联知识点待核实。</p>
</details>

模型依据工具描述、输入Schema与当前任务提出调用候选，宿主负责相关工具发现、授权与参数校验；名字和模型自信不证明选对。

<details data-binding-status="pending_semantic_verification">
<summary>（15）一面项目二｜你这个 Agent 中一共有多少个工具？</summary>
<p>关联知识点待核实。</p>
</details>

原文没有数量。根据本人实际注册表描述总数、当前可发现/获准工具数及动态加载机制，不能猜。

<details data-binding-status="pending_semantic_verification">
<summary>（16）一面项目二｜当 Agent 中包含很多工具和 Skill 时，模型选择工具还会准确吗？</summary>
<p>关联知识点待核实。</p>
</details>

工具过多可能导致候选相似、上下文成本和误选升高，准确率由模型、合同质量和任务分布决定；用代表意图集评估。

<details data-binding-status="pending_semantic_verification">
<summary>（17）一面项目二｜企业级场景中，一个用户可能拥有 200 多个工具和 Skill，怎么保证工具选择效果？</summary>
<p>关联知识点待核实。</p>
</details>

先按身份/任务权限过滤，再检索排序、加载选中工具完整Schema；同义工具去歧义，低置信澄清或扩大有权候选；测召回、误选、成本和副作用。

<details data-binding-status="pending_semantic_verification">
<summary>（18）一面项目二｜有没有了解过，模型在面对多少个工具或 Skill 时，选择效果是最优的？</summary>
<p>关联知识点待核实。</p>
</details>

没有通用最优数量。固定模型、工具描述和任务集，分候选规模评估所需工具 Recall、误选及端到端成功/成本。

<details data-binding-status="pending_semantic_verification">
<summary>（19）一面项目二｜通过业务分类减少候选工具时，如果用户问题比较模糊，是否可能选错类别？</summary>
<p>关联知识点待核实。</p>
</details>

会；问题模糊、跨类时硬分类可漏正确候选。使用多标签、Top-k分类和低置信澄清/备用召回。

<details data-binding-status="pending_semantic_verification">
<summary>（20）一面项目二｜如果第一层类别选择错误，导致后面无法找到正确工具，应该怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

从有权范围检索多个可能类别、回溯原始问题或澄清；记录分类与候选集证据，不能直接绕过权限以扩大范围。

<details data-binding-status="pending_semantic_verification">
<summary>（21）一面项目二｜工具很难严格划分到单一业务类别时，分类方案还是否可行？</summary>
<p>关联知识点待核实。</p>
</details>

允许多标签与多个索引入口，稳定工具ID去重、关联能力标签；分类仅用于召回不当权限边界，多类重叠需评估成本。

<details data-binding-status="pending_semantic_verification">
<summary>（22）一面项目二｜模型已经思考完成，也选择好了工具，接下来它是怎么真正调用工具的？</summary>
<p>关联知识点待核实。</p>
</details>

模型返回结构化工具调用提议；宿主依据调用ID查可信注册表，验证Schema、业务权限和幂等、调用实际工具，将可信结果按ID回交模型。

<details data-knowledge-key="function-calling">
<summary>（23）一面项目二｜流式输出时，工具名称和参数 JSON 是分片返回的，平台怎么判断已经获得一个完整的工具调用？</summary>
</details>

先按所用 API 的事件协议解析数据，为每个调用身份维护独立缓冲；参数分片只追加，不执行。收到该调用的完成信号并确认工具名、关联身份与完整参数后，再做 JSON 解析、Schema、业务与权限校验。截断、取消或异常结束时保留未完成状态，不能靠数花括号猜调用已结束。

以 Responses API 的教学流程为例，[官方流式调用文档](https://developers.openai.com/api/docs/guides/function-calling#streaming)用 output_item.added 登记函数调用，用 function_call_arguments.delta 累积参数，再以完成事件提供完整参数。应用在同一 response 内按 output_index/item_id 区分分片，保留 call_id 关联之后的工具结果；不能把并行两次调用的参数混成一段字符串，也不能把数组位置当作跨轮的业务身份。

例如一个字段可能先到 {"city":"，后到 北京，再到 "}。中间文本不是有效参数；字符串内部也可能合法包含大括号或转义符，因此“看到右大括号”不是协议完成判据。等待完整调用后仍要检查工具是否允许、字段是否合规、当前身份能否操作该对象；重放与网络重试还需独立的幂等合同。

模型的参数增量与 MCP 的消息分帧属于不同层次。[MCP 架构文档](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)区分 JSON-RPC 数据层和传输层；应由相应协议适配器得到完整请求，不能把模型输出的一段文字直接作为 MCP 命令执行。以上不绑定来源所用平台，也未运行 SDK 示例。

延伸阅读：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（24）一面项目二｜流式场景下，怎么识别完整的 MCP 命令或者 Tool Call 参数？</summary>
<p>关联知识点待核实。</p>
</details>

MCP JSON-RPC消息与模型Tool Call流不同层；按实际传输分帧解析完整协议消息、关联请求ID，对工具参数按提供方完成事件与Schema校验，不凭大括号猜。

<details data-binding-status="pending_semantic_verification">
<summary>（25）一面项目二｜ReAct 是一个不断思考、行动、观察的循环，它有没有可能一直循环下去，无法停止？</summary>
<p>关联知识点待核实。</p>
</details>

可能，模型重复动作或无法确认目标。需步数/时间/成本预算、状态进展判定、重复工具参数/错误检查、明确停止和必要转人工。

<details data-binding-status="pending_semantic_verification">
<summary>（26）一面项目二｜你在项目中是否遇到过 Agent 无限循环的问题？你是怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>

原帖无实际故障记录。若本人遇过，应复现轨迹、确定没有业务进展的重复动作、设置终止/异常策略并回归，不能把循环计数增加当进展。

<details data-binding-status="pending_semantic_verification">
<summary>（27）一面项目二｜为什么在 ReAct 前面增加 Plan-and-Execute？</summary>
<p>关联知识点待核实。</p>
</details>

先规划显式依赖、阶段目标、工具需求和验收，ReAct处理局部动态决策；按实际任务评估计划成本与收益，不是每个简单任务都先出大计划。

<details data-binding-status="pending_semantic_verification">
<summary>（28）一面项目二｜加入规划机制后，如果模型在执行过程中仍然出现幻觉，应该怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

规划只是候选。执行前/后由可信代码验证依赖、参数、权限、工具结果和业务状态，必要时局部重规划或停止，保留未知副作用。

<details data-binding-status="pending_semantic_verification">
<summary>（29）一面项目二｜某个问题按照流程必须先调用工具，但模型没有调用工具，直接给出答案，应该怎么解决？ 例如用户查询实时天气，模型没有调用天气工具，直接回答“今天是晴天”，怎么防止这种情况？</summary>
<p>关联知识点待核实。</p>
</details>

把实时/动态信息的先取证要求做成执行阶段硬前置：无成功且当前合法证据则阻止事实答案，尝试授权工具或表示未知；不是只提示模型“必须调用”。

<details data-binding-status="pending_semantic_verification">
<summary>（30）一面项目二｜如何判断模型的答案是正确、错误还是幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

先定义可核验声明、权威证据和范围，逐项分类正确、有证据反驳、无支持/未知。忠实于工具不等于工具本身正确，人工标注与反例校准。

<details data-knowledge-key="rag-citation-grounding">
<summary>（31）一面项目二｜工具已经正常调用，真实数据也拿到了，但模型最终回答与工具数据不一致，怎么预防或缓解？</summary>
</details>

把已验证的工具结果保存为带调用身份和版本的证据，再让答案中的可核验声明逐条对应这些证据。数值、主体、时间、否定和适用范围要单独核对；不受支持的声明应删去、收窄或说明未知。工具调用成功和参数合法，都不能保证之后生成的自然语言忠实。

教学例子中，工具只返回“商品 A 可用库存 12 件”，答案可以报告这项库存，不能顺手补成“明天一定送到”。把库存数与送达承诺拆成两个声明，就能发现第二个没有依据。精确数值可由应用从结构化字段渲染或重新计算，随后检查措辞没有改变单位、主体与时间范围。

[Ragas 的 Faithfulness 定义](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness)按答案声明能否由给定上下文支持进行评估。这个思路同样可用于工具证据：检查每个声明与该调用的结果是否一致，保留可回溯位置；它衡量对所给证据的忠实，不等于证明证据在现实中必然正确。自动裁判仍需人工标注样本校准，不能用一个模型分数保证零幻觉。

工具返回后的结构、权限和新鲜度检查应先完成，但本题的问题发生在生成最终答案时，因此还要有声明支持检查与失败出口。只要求“严格使用工具结果”或加一次反思不够；应在回归集中包含数值改写、否定翻转、跨对象拼接和证据缺失的例子，分别统计不受支持声明与有用信息的保留情况。

延伸阅读：[引用溯源、Grounding 与事实一致性](../../../knowledge/llm/rag/rag-citation-grounding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（32）一面项目二｜在 Agent 整个执行流程中，哪些环节可能导致模型出现幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

意图/实体理解、工具选择与参数、数据源质量与权限、摘要压缩、跨结果合并和自然语言生成都可能引入错误；按阶段冻结证据定位最早偏差。

<details data-binding-status="pending_semantic_verification">
<summary>（33）一面项目二｜除了 Prompt 和 Reflection，还有哪些方法能够降低幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

可靠工具证据、业务结构/约束校验、确定性计算及模板渲染、拒答/澄清、真实评测及检索质量治理；不承诺零幻觉。

<details data-binding-status="pending_semantic_verification">
<summary>（34）一面项目二｜如何保证最终回答忠实于工具结果，而不是使用模型自身知识进行补充？</summary>
<p>关联知识点待核实。</p>
</details>

逐声明绑定具身份、时间、单位的结果；精确字段可由程序直接渲染，无支持补充删或标为一般说明/未知，实际证据不足不伪造。

<details data-binding-status="pending_semantic_verification">
<summary>（35）一面项目二｜你的 RAG 使用了向量检索和 BM25 混合召回，为什么要同时使用这两种检索方式？</summary>
<p>关联知识点待核实。</p>
</details>

BM25词法精确匹配稀有术语等，向量召回语义近义；两路线补漏，去重、RRF/分数校准、重排和权限筛选，再用真实标注比较。

<details data-binding-status="pending_semantic_verification">
<summary>（36）一面项目二｜向量检索和 BM25 分别解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

BM25关注词频、IDF、长度归一化；向量依Embedding模型和向量距离捕捉语义相似性。两者都有误召回，并非分别识别所有术语/语义。

<details data-binding-status="pending_semantic_verification">
<summary>（37）一面项目二｜为什么仅使用向量检索可能无法很好地召回专业术语、类名和关键词？</summary>
<p>关联知识点待核实。</p>
</details>

精确类名、代码符号和罕见术语可能被分词或Embedding语义泛化稀释，词法索引保字面匹配；具体召回取决于训练、度量和语料。

<details data-binding-status="pending_semantic_verification">
<summary>（38）一面项目二｜你的向量检索使用的是什么算法？</summary>
<p>关联知识点待核实。</p>
</details>

原文未披露具体索引。可按真实使用的 Flat、HNSW、IVF等解释，并说明度量、参数和召回评测。

<details data-binding-status="pending_semantic_verification">
<summary>（39）一面项目二｜是否了解 HNSW 的检索原理？</summary>
<p>关联知识点待核实。</p>
</details>

HNSW构建多层近邻图；查询从高层入口贪心向更近节点、逐层下降，在底层有界图搜索取候选；不是全库精确扫描。

<details data-binding-status="pending_semantic_verification">
<summary>（40）一面项目二｜HNSW 的层级结构是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>

底层通常包含全部元素，上层是随机层级抽样的较稀疏节点与长程连接，进入低层再扩大局部探索，具体构建与连接参数依实现。

<details data-binding-status="pending_semantic_verification">
<summary>（41）一面项目二｜HNSW 有哪些局限性？</summary>
<p>关联知识点待核实。</p>
</details>

近似搜索有漏召回，图构建、内存、增删更新及过滤可能昂贵；参数、数据分布和距离度量影响召回/延迟，无通用最优。

<details data-binding-status="pending_semantic_verification">
<summary>（42）一面项目二｜为什么 HNSW 的检索性能比较高？</summary>
<p>关联知识点待核实。</p>
</details>

高层长程连接帮助快速靠近可疑区域，低层邻接扩展避免全量比较；性能取决于图质量、数据分布及 efSearch 等参数。

<details data-binding-status="pending_semantic_verification">
<summary>（43）一面项目二｜HNSW 是否可能出现漏召回？</summary>
<p>关联知识点待核实。</p>
</details>

可能。有限搜索路径与候选预算不能保证访问真实近邻；需用精确搜索基线定义Recall@k。

<details data-binding-status="pending_semantic_verification">
<summary>（44）一面项目二｜如果正确结果没有进入 HNSW 的候选集，应该怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

后级重排不能恢复完全未入候选的文档。可适当扩大搜索范围/候选数量、重访其他入口或小规模精确检索，并评估真实召回与耗时。

<details data-binding-status="pending_semantic_verification">
<summary>（45）一面项目二｜只考虑 HNSW 或 ANN 检索本身，不考虑 Embedding、切分等环节，如何缓解漏召回？</summary>
<p>关联知识点待核实。</p>
</details>

在同向量与数据下调整 efSearch、候选k，重建合理M/efConstruction图参数、检查过滤和分片/入口影响，条件允许精确核对；需测实际Recall/延迟，不能称保证全召回。

<details data-binding-status="pending_semantic_verification">
<summary>（46）一面项目二｜Query Rewrite 用在 RAG 流程中的哪个位置？</summary>
<p>关联知识点待核实。</p>
</details>

Query Rewrite在实际检索前，将原始问题改成更适于索引的查询；保留主体、否定、时间和权限约束，并核改写未增错误事实。

<details data-binding-status="pending_semantic_verification">
<summary>（47）一面项目二｜检索时，是原始 Query 和改写 Query 一起检索，还是只检索改写后的 Query？</summary>
<p>关联知识点待核实。</p>
</details>

按任务采用双路以保护原问题字面和改写语义；可只用改写但需证明收益且不漏原约束，两路汇合要去重与预算治理。

<details data-binding-status="pending_semantic_verification">
<summary>（48）一面项目二｜除了原始 Query 和改写 Query 双路检索，还有什么方法能够提高召回效果？</summary>
<p>关联知识点待核实。</p>
</details>

混合词法/向量、多检索入口、字段或标题索引、分层/邻近块扩展、Query拆分和候选扩大；按实际缺失类型选择，后级不能找回未召回。

<details data-binding-status="pending_semantic_verification">
<summary>（49）一面项目二｜是否了解 HyDE？</summary>
<p>关联知识点待核实。</p>
</details>

HyDE根据问题生成假设答案文档并编码后检索相似真实文档；生成文档只是查询表示，不是证据，需评估误导与额外成本。

<details data-binding-status="pending_semantic_verification">
<summary>（50）一面项目二｜除了 HyDE 和多角度改写，还有哪些召回策略？</summary>
<p>关联知识点待核实。</p>
</details>

可用BM25与向量混合、结构化字段查询、实体/关键词召回、标题/章节或父子块、图关系等；每路需证实覆盖及权限。

<details data-binding-status="pending_semantic_verification">
<summary>（51）一面项目二｜为什么企业级 RAG 通常使用多路召回，而不是只依赖 Query Rewrite？</summary>
<p>关联知识点待核实。</p>
</details>

单改写有语义漂移、精确术语遗漏或基础模型误解；多路提供互补候选，融合与重排仍受时间、成本及候选预算，不是越多必然越好。

<details data-binding-status="pending_semantic_verification">
<summary>（52）二面｜你平时使用 Claude 或 Codex 做编程吗？有什么心得或者技巧？</summary>
<p>关联知识点待核实。</p>
</details>

据本人实际仓库任务说明怎么给目标/约束、让工具读取和修改、跑测试、审差异与回退，不编工具版本或收益。

<details data-binding-status="pending_semantic_verification">
<summary>（53）二面｜你在里面用了哪些 Skill？</summary>
<p>关联知识点待核实。</p>
</details>

只说实际安装/使用的Skill、触发条件和验收例，没有披露具体Skill名称不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（54）二面｜你如何理解 Harness Engineering？</summary>
<p>关联知识点待核实。</p>
</details>

Harness指围绕模型提供工具、上下文、状态/检查点、权限、执行循环及验证反馈的工程系统，让能力可控可复现；不是单提示词或新模型。

<details data-binding-status="pending_semantic_verification">
<summary>（55）二面｜你如何理解 OpenClaw？</summary>
<p>关联知识点待核实。</p>
</details>

OpenClaw的具体功能及当前版本需查官方实际项目；回答可从自己确实研究的运行循环、工具/消息入口、权限和状态边界讲，不能从名字猜全部实现。

<details data-binding-status="pending_semantic_verification">
<summary>（56）二面｜Claude或者 OpenClaw 具体应该怎么实现？你有去看过吗？</summary>
<p>关联知识点待核实。</p>
</details>

问题没有给Claude/OpenClaw源码版本或实现；可说明通用最小代理宿主（模型、工具注册、受控运行、会话状态、停止与验证），真实内部实现仅据公开代码证据。

<details data-binding-status="pending_semantic_verification">
<summary>（57）二面｜你怎么理解 Loop Agent 或者 Loop Engineering？</summary>
<p>关联知识点待核实。</p>
</details>

Loop Agent依当前状态和观察不断提议动作、验证与更新，Loop Engineering关注终止、预算、失败恢复、幂等和可观测性，不等于无限递归。

<details data-binding-status="pending_semantic_verification">
<summary>（58）二面｜最简单的 Loop Agent 应该怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

最小循环：读取目标和状态→提出有限动作→验证授权/参数→执行→记录可信结果→判断完成或继续，含总步数/时间/成本限制、异常处理和停止。

<details data-binding-status="pending_semantic_verification">
<summary>（59）二面｜你做了两路混合召回之后，又引入了二阶段 Rerank。Rerank 起什么作用？</summary>
<p>关联知识点待核实。</p>
</details>

从一阶段召回候选中用更细粒度相关模型/打分重排，改善进入最终上下文的顺序，不负责找回第一阶段完全未召回的内容。

<details data-binding-status="pending_semantic_verification">
<summary>（60）二面｜如果不使用二阶段 Rerank，会有什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

高召回的稀疏/稠密分数未必匹配精确相关性， Top-k 证据可能夹杂噪声；但简单任务若基线够好可无需昂贵重排，需评估净收益。

<details data-binding-status="pending_semantic_verification">
<summary>（61）二面｜Rerank 为什么能够提升检索效果？</summary>
<p>关联知识点待核实。</p>
</details>

如交叉编码器联合观察query/document并非独立向量相似，能建模更细交互；训练域、标注、候选范围/成本决定是否真的提高。

<details data-binding-status="pending_semantic_verification">
<summary>（62）二面｜既然已经有 BM25 和向量检索，为什么还需要引入 Rerank？</summary>
<p>关联知识点待核实。</p>
</details>

一阶段强调从大规模库快速找候选，二阶段对较小候选集合用更丰富特征估相对相关性，互补而非替代。

<details data-binding-status="pending_semantic_verification">
<summary>（63）二面｜为什么不把 Rerank 作为第三路召回，与 BM25、向量检索一起执行？</summary>
<p>关联知识点待核实。</p>
</details>

交叉编码器通常需要对每个query-document对做联合前向，全库第三路召回成本高；若模型可索引/检索或候选库很小，可以作为一路，非绝对禁止。

<details data-binding-status="pending_semantic_verification">
<summary>（64）二面｜三路召回后再进行加权融合，为什么不行？</summary>
<p>关联知识点待核实。</p>
</details>

可以在真实可用且有独立候选的三路打分间做融合；但对第三路若只接前两路候选，就属于重排，不能冒充独立召回。分数尺度、跨路缺失与成本要校准。

<details data-binding-status="pending_semantic_verification">
<summary>（65）二面｜先用向量检索召回1000条，再用 BM25 缩小到100条，最后用 Rerank 缩小到10条，这样行不行？</summary>
<p>关联知识点待核实。</p>
</details>

可以，但先用向量1000会排除仅BM25能找出的结果，BM25再100也可能丢语义证据。用同一标注比较级联与平行混合召回及预算，而非断言不可行。

<details data-binding-status="pending_semantic_verification">
<summary>（66）二面｜第一阶段使用向量模型 A 和 BM25 召回100条，第二阶段不用 Rerank，改用向量模型 B 重排，行不行？</summary>
<p>关联知识点待核实。</p>
</details>

可以用模型B对候选再编码/计算相关度作为二阶段；根据B的 query/document合同计算相似，不能把A的查询向量与B的文档向量直接混比；效果实测。

<details data-binding-status="pending_semantic_verification">
<summary>（67）二面｜如果向量模型 A 和向量模型 B 的网络结构、训练数据都不同，是否可以利用模型 B 对候选文档重新排序？</summary>
<p>关联知识点待核实。</p>
</details>

可以，网络/训练不同不阻碍用B独立编码查询及候选文档，只要B内部表示兼容；需留意分布、计算和无法恢复第一阶段遗漏。

<details data-binding-status="pending_semantic_verification">
<summary>（68）二面｜你的长期记忆是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>

按真实记忆对象区分原事件、结构事实、用户偏好及向量索引，来源/主体/授权/版本/有效期明确，错误修正与删除传播，避免把摘要当权威。

<details data-binding-status="pending_semantic_verification">
<summary>（69）二面｜长期记忆是怎么召回的？</summary>
<p>关联知识点待核实。</p>
</details>

先按用户和用途授权过滤，再按实体、时间、相关性或向量候选召回，校验当前版本/冲突/有效期和来源再组装输入。

<details data-knowledge-key="agent-memory-forgetting">
<summary>（70）二面｜用户一个月前说喜欢吃辣，一周前又说不能吃辣，现在应该怎么判断他能不能吃辣？</summary>
</details>

把偏好与当前限制分别存成带来源、时间、作用范围和状态的记录，先判断它们是否真的针对同一时段。当前推荐应尊重尚未解除的“不能吃辣”限制，不能只凭相似度召回旧偏好；确认是纠正时让新记录替代旧版本，无法判断有效期时澄清，不把最后写入自动当作永远正确。

“喜欢吃辣”描述偏好，“不能吃辣”可能描述当前约束，两者不必互相覆盖成一个永久布尔值。可以保留原始表述及其时间，形成当前可用视图；未明确解除限制时，不因旧偏好分数更高而推荐辣味。源没有给出原因或持续期限，不能推断其身体情况或何时恢复。

向量检索只找到候选记忆。召回后还要查主体、授权、有效期、active/superseded 状态与版本；需要纠正时，在权威记录中写新版本并让派生向量、缓存和摘要同步失效。检索层落后时，再回主记录核验，避免旧向量继续进入上下文。

[LangGraph Store 文档](https://docs.langchain.com/oss/python/langgraph/stores)提供命名空间、写入、覆盖、检索和删除等机制；何时替代、保留冲突或向用户确认仍是应用策略。测试应覆盖跨用户召回、旧向量迟到、并发纠错和限制已被明确解除等情形，不把一次写库成功当作所有后续回答都已更新。

延伸阅读：[遗忘策略、冲突处理与记忆更新](../../../knowledge/llm/agent/agent-memory-forgetting.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（71）二面｜你的长期记忆具体是怎么存储的？</summary>
<p>关联知识点待核实。</p>
</details>

通常权威记录存稳定ID、来源、主体、内容、版本/时间和有效状态，派生向量/全文索引供检索；实际项目的存储方式据源码和设计证据。

<details data-binding-status="pending_semantic_verification">
<summary>（72）二面｜既然记忆存储在向量数据库里，你是怎么对已有记忆进行更新的？</summary>
<p>关联知识点待核实。</p>
</details>

更新权威条目的版本与状态并生成匹配新文本和模型的向量，用稳定ID/version更新或停用旧索引、缓存和摘要；异步迟到不覆盖新决定，检索回查权威。

<details data-binding-status="pending_semantic_verification">
<summary>（73）二面｜你的上下文压缩是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>

固定当前目标、约束、关键事实及未完成操作，选择原文/结构抽取/摘要并保出处；压缩前后核关键字段、后续任务质量与预算。

<details data-binding-status="pending_semantic_verification">
<summary>（74）二面｜上下文压缩有没有可能把关键信息压缩丢失？</summary>
<p>关联知识点待核实。</p>
</details>

可能。自由摘要会漏金额、否定、实体和前提；对重要结构事实保留原值/来源，摘要验证失败保持原证据并回退。

<details data-binding-status="pending_semantic_verification">
<summary>（75）二面｜如果用户购买某个商品花了500元，压缩后把“500元”丢失了怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

500元应作为带币种、金额、对象、来源及事件ID的确定性结构字段，压缩后校验缺失即拒绝摘要或回查原订单证据，不用模型猜。

<details data-binding-status="pending_semantic_verification">
<summary>（76）二面｜你如何定义哪些内容属于重要信息？</summary>
<p>关联知识点待核实。</p>
</details>

以当前任务目标、后续操作依赖、已验证数值/约束、来源及不变量定义，而不是按长度/词频或模型自信。

<details data-binding-status="pending_semantic_verification">
<summary>（77）二面｜面对开放式对话，系统如何判断某条信息必须保留？</summary>
<p>关联知识点待核实。</p>
</details>

不能事先完美判断开放对话的未来需要；保原始可访问事件、在授权范围内按需检索，并用用户明确要求、重要实体/限制和真实失败样本形成策略。

<details data-binding-status="pending_semantic_verification">
<summary>（78）二面｜如何设计上下文压缩，尽可能避免金额、订单信息等关键数据丢失？</summary>
<p>关联知识点待核实。</p>
</details>

对金额、订单ID等做schema化提取和来源偏移，生成摘要后确定性比较字段/单位/主体，丢失则回退原文或停止；版本化保留已提交操作，禁止压缩授权和待确认状态。

<details data-binding-status="pending_semantic_verification">
<summary>（79）二面｜你加入 Query Rewrite 是为了解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

减少查询与知识库表达差异、补足明确上下文及子问题，提高候选召回；同时防语义漂移，保原Query双路或澄清，实际评估。



## 延伸阅读（非原题主绑定）

- [OpenAI：Streaming function calls](https://developers.openai.com/api/docs/guides/function-calling#streaming)
- [MCP：数据层与传输层](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)
- [Ragas：Faithfulness 与事实支持](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness)
- [LangGraph：Store 命名空间与更新](https://docs.langchain.com/oss/python/langgraph/stores)
