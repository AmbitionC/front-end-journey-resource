以下问题依据候选人公开自述整理，经历与项目效果未经独立确认。短答是编辑教学思路，不代表当事人的现场回答。原帖未提供面试日期，不从发布时间推断年份；未公开的项目实现与结果不补写。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习最早何时到岗、持续多久？</summary>
<p>关联知识点待核实。</p>
</details>

按真实课程、交接与实际到岗计划回答，未确定的时间不承诺，原帖未披露答案。

<details data-binding-status="pending_semantic_verification">
<summary>（2）简单问了实习（约5分钟）。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露这组具体问题，不补猜。

<details data-knowledge-key="agent-project-requirements">
<summary>（3）项目遇到核心挑战有哪些，怎么解决？</summary>
</details>

<p>先用真实用户、使用场景、输入输出与成功标准说明项目目标，再选一个确实遇到的核心挑战，交代约束、备选方案和解决过程。说明自己负责哪些部分、怎样验证处理结果，以及仍存哪些限制，让挑战与项目目标形成对应。原帖没有公开项目实现或效果，这里只给组织回答的方法，不替作者指定架构或补造数值。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（4）核心目标与具体场景是什么？</summary>
</details>

用真实用户问题、任务假设、成功指标和限制说明目标，不用框架名或通用Demo替代真实需求。

<details data-knowledge-key="rag-pipeline">
<summary>（5）RAG 引擎具体做什么？</summary>
</details>

<p>把 RAG 引擎说明为把获准外部资料转成可检索证据，并在回答时检索、筛选和装配证据供模型使用的系统。区分离线入库与在线问答职责，说明来源、权限和引用如何贯穿链路。它提供的是有证据的回答条件，不能保证自动消除幻觉，也不等于把知识写进模型参数。</p>

<details data-knowledge-key="rag-production-ingestion">
<summary>（6）RAG 数据从哪里来？</summary>
</details>

<p>应按真实项目说明资料由谁产生、通过什么获准入口获取，覆盖什么业务与时间范围。给来源稳定身份、版本、权限和更新删除规则，能从检索片段追回原件与处理过程。原帖没有公开具体数据集，不能把公开文档、内部工单或合成资料的教学举例写成作者已经使用的数据。</p>

<details data-knowledge-key="rag-testing">
<summary>（7）自己构建知识库做对比实验评估效果吗？</summary>
</details>

<p>先如实说明是否做过，再固定同一语料快照、查询集、相关证据标注与验收口径，建立可比较的基线。可分别比较不检索与检索，或一次只改变分块、Embedding、召回或重排中的一个因素，其他条件保持一致。调参与最终验收样本分开，记录关键切片和失败案例，不能用几个顺利演示证明有效。</p>

<details data-knowledge-key="rag-production-ingestion">
<summary>（8）使用哪些知识，怎样评估质量？</summary>
</details>

<p>先说明资料的业务范围、权威来源、适用版本和权限，再检查覆盖、重复、冲突、过期、空文本和解析是否丢失关键条件。把原件、片段与处理版本连起来，抽样复核，并用代表性查询确认这些材料能支持真实答案。来源可信与检索分数高都不能单独证明每条知识正确；不合格或冲突材料应隔离或明确限制。</p>

<details data-knowledge-key="embedding-basics">
<summary>（9）RAG 向量化怎么做？</summary>
</details>

<p>离线将解析分块后的材料送入文档编码器，保存向量以及来源、位置、权限和版本；在线按约定编码查询，再在授权范围内做相似搜索。文档与查询必须使用经验证兼容的编码器组合、维度、预处理与距离函数，不能仅凭维度相同就混用模型。向量相似不代表事实正确，模型升级还需评测空间兼容性及必要的重建迁移。</p>

<details data-knowledge-key="rag-evaluation">
<summary>（10）怎样评测 RAG 引擎效果？</summary>
</details>

<p>将评测拆成证据是否召回且排序合理、答案是否正确并忠于证据，以及用户任务是否完成。用固定的相关证据和答案量表分别看 Recall@K、排序、引用支持、无答案拒答等，再同时记录延迟、成本和错误。自动评分器要经人工样本校准，并检查不同类型查询的退化，不能只报告一个准确率。</p>

<details data-knowledge-key="rag-latency-cost">
<summary>（11）生成一次回答反馈多久？</summary>
</details>

<p>先用同一 Trace 分开排队、网络、查询向量化、检索、重排、上下文装配、首字与完整生成时间，给出实测分位数和负载条件。串行阶段相加，并行分支按关键路径计算；仅测单次向量搜索不能代表整段检索或用户等待。原帖没有耗时记录，估算只能明确写成待实测的预算，再按瓶颈比较缓存、并行或减少必要工作对质量的影响。</p>

<details data-knowledge-key="rag-latency-cost">
<summary>（12）检索为什么耗时，各步骤预计多少？</summary>
</details>

按统一 Trace 分 embedding、候选查询、过滤重排、网络、队列和生成，固定输入/并发统计P50/P95/P99及超时；原帖无测量，不能补预计毫秒为事实。

<details data-knowledge-key="llm-alignment">
<summary>（13）微调训练集怎样构造？</summary>
</details>

<p>先定义要改变的任务行为，再说明获准数据来源、输入—目标输出或对话格式、标注与去重、困难样本覆盖，以及按同源任务或时间隔离训练、验证和测试。固定基座、解码条件与保留任务，比较微调前后的任务成功、格式、事实或工具行为，并检查基础能力和过度拒答回归。训练损失下降不等于业务效果提升，原帖没有给出训练集规模、方法或结果，不能补造。</p>

<details data-knowledge-key="llm-alignment">
<summary>（14）微调后效果和评测方式？</summary>
</details>

固定训练前基线和独立留出集，覆盖实际任务、格式、事实正确性和失败切片；防模板/近重复污染，区分微调后训练损失与真实任务收益，原帖未披露数值。

<details data-knowledge-key="agent-learning-roadmap">
<summary>（15）读过 Java 生态经典框架或工具源码吗？</summary>
</details>

<p>先如实说明读过哪些框架或工具、具体版本和关注的模块，没有系统读过时也应直接说明。若有阅读经历，可围绕一个明确问题，从入口追踪调用、数据与状态变化，结合对应测试或最小示例解释设计及边界。本文提供的是组织回答的方法；原帖没有记录具体框架、阅读过程或结果，不能代替候选人的真实经历。</p>

<details data-knowledge-key="agent-learning-roadmap">
<summary>（16）平时怎样学习大模型和AI？</summary>
</details>

<p>先按目标任务识别缺口，把编程与系统基础、模型机制、检索和工具调用、评测与工程化按依赖安排。对当前问题查对应官方文档、固定版本代码或原始论文，再通过最小实现、失败案例和对照实验检查理解，并记录尚未解决的问题。说明自己实际采用的资料与实践节奏；原帖没有给出学习经历，不能把这套教学路线写成作者的日常做法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）AI Coding 掌握程度？</summary>
<p>关联知识点待核实。</p>
</details>

按真实工具、任务、独立决策和验证能力说明，原帖没有实际工具与水平证据。

<details data-knowledge-key="agent-coding">
<summary>（18）实现类似 Copilot 代码生成工具，思路及如何提高准确率？</summary>
</details>

<p>先如实说明已有经验，再区分编辑器内补全与可执行多步任务的 Coding Agent，明确输入、候选和应用方式。一个类似工具可组合光标前后文、语言和相关仓库证据生成候选，并校验文档版本、取消过期请求，让用户检查后采纳。准确度用未泄漏的任务集、解析/类型检查、测试和人工修订共同评估；接受率只是使用信号，编译通过也不保证业务正确。</p>

