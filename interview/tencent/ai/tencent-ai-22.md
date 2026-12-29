公司：腾讯；来源标明 PCG、暑期一面，正式岗位和面试日期未披露。本文按原帖可见问组顺序整理；原三个专业详答及条件限制保留。原记录未给实现代码或实际指标，下文的状态设计、例子和答案均为编辑教学补充，不代表原项目已经采用。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）简要自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实项目职责和可核验经历介绍，原帖未公开现场回答。

<details data-binding-status="pending_semantic_verification">
<summary>（2）详细介绍上段实习系统、个人贡献与可量化产出。</summary>
<p>关联知识点待核实。</p>
</details>

区分团队成果与本人实现，报告真实指标口径和测量条件；未量化则说清验证范围。原帖无具体数据。

<details data-binding-status="pending_semantic_verification">
<summary>（3）BGE 已有稠密检索，为何引入 BM25，两路如何协作？</summary>
<p>关联知识点待核实。</p>
</details>

稠密模型擅长语义近义，BM25词法相关性对专名、编号、精确关键词有帮助；同权限范围各自召回后去重并融合、按需重排。对同一标注查询比较单路/联合收益与延迟，不能宣称必提升。

<details data-binding-status="pending_semantic_verification">
<summary>（4）词典静态还是动态，新词更新是否要发版，仅词表还是算法？</summary>
<p>关联知识点待核实。</p>
</details>

将词表数据与分词逻辑分离，版本化并原子切换，是否需重新索引取决于索引/查询分析器一致性。改算法需兼容与回归；已索引旧分词不能被查询词表更新自动修正。原帖未披露具体机制。

<details data-binding-status="pending_semantic_verification">
<summary>（5）多路结果最终怎样融合排序？</summary>
<p>关联知识点待核实。</p>
</details>

不同分值尺度不可盲相加；可用 RRF 按名次融合或在共同标定集校准后加权，再按需重排。去重与缺一路候选处理应明确，固定候选与K验证。

<details data-binding-status="pending_semantic_verification">
<summary>（6）精排模块是团队其他人负责吗？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际职责与合作边界说明模型/集成/评测，原帖未披露分工。

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么业务选 RAG，考虑过其局限性吗？</summary>
<p>关联知识点待核实。</p>
</details>

动态、私有及可追溯知识适合检索，但解析、召回、权限、时效和上下文能力限制质量；对固定任务可比较结构化查询、简单上下文或微调。原帖未披露实际决策和数据。

<details data-binding-status="pending_semantic_verification">
<summary>（8）RAG 知识库规模、哪些知识未纳入索引？</summary>
<p>关联知识点待核实。</p>
</details>

分文档/块/向量数量、索引体积与版本，按授权、敏感性、质量及任务范围决定纳入；原帖无具体规模和排除列表。

<details data-binding-status="pending_semantic_verification">
<summary>（9）有没有度量医生实际反馈采纳率？</summary>
<p>关联知识点待核实。</p>
</details>

若业务需要该指标，先定义合格曝光与明确采纳事件及时间窗口，排除重复与无反馈，按场景分层；采纳不等同准确或专业判断，须与安全和人工复核指标分开。原帖无数据。

<details data-binding-status="pending_semantic_verification">
<summary>（10）检索延迟达到怎样水平？</summary>
<p>关联知识点待核实。</p>
</details>

明确计时区间、语料/硬件、并发、缓存、候选数量与延迟分位，拆 embedding、召回、融合和重排。原帖没有实际数值。

<details data-binding-status="pending_semantic_verification">
<summary>（11）复杂含表格文档切分后，检索如何保证完整连贯的上下文？</summary>
<p>关联知识点待核实。</p>
</details>

保表头、行列关系、单位、标题路径和来源；块召回后按父块、邻域或表ID回读必要上下文，保证同版本及权限。用包含跨行条件的标注查询评价完整性，不能只提高 overlap。

<details data-binding-status="pending_semantic_verification">
<summary>（12）效果好很多，有无可验证评测及幅度？</summary>
<p>关联知识点待核实。</p>
</details>

预先固定任务、标注、基线及切分，分别比较证据召回、答案准确/忠实、拒答、延迟与成本，保留错误样例和置信范围；不代填增幅。

<details data-binding-status="pending_semantic_verification">
<summary>（13）MongoDB 和 Milvus 在系统中的职责划分？</summary>
<p>关联知识点待核实。</p>
</details>

可以由文档存储记录权威文档/元数据、向量库承担相似检索索引，双方用稳定文档/块ID与版本对应；真实设计以项目为准。

<details data-knowledge-key="vector-database-internals">
<summary>（14）向量写成功、文档写失败，怎样保证一致性？</summary>
</details>

把文档事实与派生向量索引的版本和就绪状态显式关联，只有权威文档存在、版本有效且当前用户可访问的结果才进入回答。部分写成功先保留可恢复状态，幂等补写缺失阶段或清理孤立产物；不能把两个独立写调用的成功拼成跨系统原子事务。

一种教学方案是把文档库定义为权威源：在同一文档事务中保存来源版本和待索引事件，由后台按稳定来源 ID、版本和操作写向量，再核对产物与就绪标记。若向量先可搜而文档写入失败，查询层仍拒绝使用未就绪结果，并记录缺失阶段以补写或清理；不能把缺文档当空内容交给模型补全。

[MongoDB 的事务说明](https://github.com/mongodb/docs/blob/main/content/manual/manual/source/core/transactions.txt)讨论其事务内变更的原子性；[Milvus 的一致性说明](https://github.com/milvus-io/milvus-docs/blob/v3.0.x/site/en/reference/tune_consistency.md)讨论查询可见时间点。由这些各自的边界不能推出两套系统的写入自动共同提交，单独调高搜索一致性级别也不会补上缺失文档。原帖没给两者版本或事务配置。

读路径应核对 sourceVersion、删除状态与权限；异步补写要能处理重复、乱序和旧任务迟到。可以演练向量成功后文档失败、确认丢失、重复事件和删除传播，检查不返回幽灵证据、重试不制造重复块。具体写入顺序与恢复策略取决于事实源和允许的陈旧窗口，以上是方案示例。

延伸阅读：[向量数据库索引、过滤与一致性](../../../knowledge/data/storage/vector-database-internals.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）整体是否基于 Agent 架构，顶层设计？</summary>
<p>关联知识点待核实。</p>
</details>

说明真实目标/状态、模型、工具、权限、执行图或循环、结果验收和终止条件。固定RAG链和动态Agent不同，不能由接入框架认定具备自治。

<details data-binding-status="pending_semantic_verification">
<summary>（16）前端意图识别处于整体流程何处？</summary>
<p>关联知识点待核实。</p>
</details>

前端可以收集意图或引导交互，服务端仍根据认证身份、授权和实际请求校验路由，前端判断不赋予权限；原帖未披露实际链路。

<details data-binding-status="pending_semantic_verification">
<summary>（17）其他熟悉的存储系统，例如 Redis，有实用经验吗？</summary>
<p>关联知识点待核实。</p>
</details>

按实际使用说明数据模型、持久化、查询、部署及故障；不替作者填组件经验。

<details data-binding-status="pending_semantic_verification">
<summary>（18）全栈挑战赛背景、项目目标、承担具体工作？</summary>
<p>关联知识点待核实。</p>
</details>

按实际题目与个人贡献、实现结果和验证证据说明，无原帖细节就不补。

<details data-binding-status="pending_semantic_verification">
<summary>（19）个人参赛还是团队合作？</summary>
<p>关联知识点待核实。</p>
</details>

如实回答分工，原帖没有给实际答案。

<details data-binding-status="pending_semantic_verification">
<summary>（20）AI 辅助编程频率、工具/模型、国产国外、个人还是企业资源？</summary>
<p>关联知识点待核实。</p>
</details>

按真实使用频率和口径、工具版本及合法账号资源说明；不代补工具列表、归属或比例。

<details data-binding-status="pending_semantic_verification">
<summary>（21）用 AI 独立开发陌生 iOS 客户端任务，怎样规划执行？</summary>
<p>关联知识点待核实。</p>
</details>

先确认用户场景、平台版本与验收，读官方文档/最小示例，建立能跑的最小项目，再按可测模块增量实现；用真实模拟器/设备、错误和边界验证，AI 建议需人工复查。

<details data-knowledge-key="multi-agent">
<summary>（22）子 Agent 能力不足，需要其他 Agent 怎样触发和协调？</summary>
</details>

先为子任务定义目标、输入、权限、预算和带证据的输出，再按依赖关系解锁执行：真正独立的分支才能并行。子 Agent 能力不足时返回缺口与已验证进展，由协调者补信息、换能力或停止；不能让各节点无限互相委托，也不能把返回一段文字当任务已完成。

教学解释搜索与比价场景时，先看比价是否依赖搜索得到的商品 ID；若依赖，就先搜索并校验候选，再查同规格、同时间和同价格口径的报价。可独立准备的分支可以有界并行，但“意图需要两种能力”并不自动说明两者无依赖。

[Anthropic 的多 Agent 研究系统经验](https://www.anthropic.com/engineering/multi-agent-research-system)解释了专项执行者独立探索、主执行者协调汇总的作用；这种研究产品经验不是所有任务的收益保证。任务若只是固定调用和合并，用确定性流程也可能足够，不必增加一个会循环决策的 Agent。

子任务返回任务 ID、输入版本、证据、未完成项与状态。父运行时检查口径和来源，旧结果不能覆盖新计划；重复回报应去重。能力不足也要区分缺权限、缺数据、工具故障和推理未收敛，再采取对应恢复，不能通过“再加一层 Agent”掩盖同一个缺口。

延伸阅读：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)。

<details data-knowledge-key="multi-agent">
<summary>（23）Supervisor 同时识别搜索和比价，怎样分解并调度？</summary>
</details>

先确认比价需哪些商品与字段；独立搜索可并行，有数据依赖的比价需等待可验证候选，传任务ID、结构化输入、权限及预算。汇总需要去重、价格时间和失败处理。原帖为情景题。

<details data-knowledge-key="multi-agent">
<summary>（24）单请求 Agent 链路固定还是动态，可否并行？</summary>
</details>

按依赖、共享状态与安全作用域决定；确定性图更易验收，动态路由按运行时观察有界调整，互不依赖可并行；共享写操作需版本或事务，不能并行后就宣称可靠。

<details data-knowledge-key="agent-tool-timeout">
<summary>（25）Agent/组件卡死，有无超时、重试、降级防止重启系统？</summary>
</details>

用全局截止时间约束各次等待、重试和验证，并把本地超时与远端实际执行状态分开。可恢复且重复安全的操作才有限退避重试；已提交的取回结果，结果未知的先查询或对账，必要时转人工；不能因界面不动就无条件重启整条链。

教学例子：只读报价查询可在其合同允许、剩余时间足够时重试；创建订单的响应超时则可能已在远端成功。先用稳定操作 ID 查询状态，确认已提交就读取原结果，无法判断时保留 unknown，而不是换一个 Agent 再创建一次。

[RFC 9110 对幂等方法的说明](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)限制不知道重复是否安全时自动重试非幂等请求；[AWS 的退避指南](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)也强调暂时错误、幂等与重试放大。权限拒绝、参数错误和永久业务失败通常不会因等一会儿恢复。

每次尝试记录阶段、耗时、错误、取消请求与操作状态。降级可能是返回已验证的部分结果、缩小任务或等待人工；须说明缺口，不能把预算耗尽标成成功。取消只表达停止意图，仍需核对已提交和迟到结果。原文没有故障轨迹，不能替作者给出一次卡死的根因。

延伸阅读：[工具超时、取消与重试](../../../knowledge/llm/agent/agent-tool-timeout.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（26）用户视角卡顿/无响应，如何定位解决？</summary>
<p>关联知识点待核实。</p>
</details>

分段观察请求、队列、模型首 token、工具执行和前端渲染，结合 runId/Trace 定位实际卡点；展示当前进度，超时标记未完成，恢复需服务端权威状态，不只前端加转圈。

<details data-binding-status="pending_semantic_verification">
<summary>（27）AI Coding：用 Spec-Driven 完成类似 Git Diff/Merge 的文档版本对比合并。</summary>
<p>关联知识点待核实。</p>
</details>

原题只给目标，无完整规则。先确认版本输入、差异单位、三路共同祖先、冲突/删除/顺序、输出格式与边界；独立计划最小 diff，三路合并对双方相同改动自动合并、冲突显式标记，固定样例与回归验证，不猜现场完整题面。



## 延伸阅读（非原题主绑定）

- [MongoDB：事务原子性](https://github.com/mongodb/docs/blob/main/content/manual/manual/source/core/transactions.txt)
- [Milvus：查询一致性与可见时间点](https://github.com/milvus-io/milvus-docs/blob/v3.0.x/site/en/reference/tune_consistency.md)
- [Anthropic：多Agent研究系统](https://www.anthropic.com/engineering/multi-agent-research-system)
- [RFC 9110：幂等方法与自动重试](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
- [AWS：Retry with backoff](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)
- [Anthropic：构建有效Agent](https://www.anthropic.com/engineering/building-effective-agents)
