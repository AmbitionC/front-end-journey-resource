腾讯实习二面记录，具体部门、岗位和面试年月未注明。原文从 Text2SQL 部分开始，已见的 17 条问题按原顺序保留，不补未见开头。以下短答均为编辑备考思路，不代表原作者现场回答、实际项目实现或企业标准答案。项目事实与 OpenCloud 原词不足处明确待核实，不计对应知识热度。

<details data-knowledge-key="rag-table-retrieval"><summary>（1）不同数据表量级下，Text2SQL 的技术选型有何差异？</summary></details>
<p>先区分表和字段数量、数据行数、取值复杂度，以及权限与延迟约束。少量授权表可直接给精简 Schema；表很多时检索相关 Schema 和关联邻域；行很多则主要靠数据库过滤、索引与执行计划，并按需检索取值，不能用统一行数阈值决定全表向量化。</p>

<details data-knowledge-key="rag-table-retrieval"><summary>（2）为何把数据表的每一行向量化，使用的 Embedding 模型是什么？</summary></details>
<p>行级向量化可把查询中的口语或实体别名对齐到实际字段值，为生成 SQL 提供样例上下文；它是可选手段，精确 ID 和聚合问题通常先比较词典、关键词或 SQL。原文没有给出实际 Embedding 模型，不能替作者补型号；实际答题应说明模型版本、语言与编码合同，以及真实召回和成本评测。</p>

<details data-knowledge-key="rag-table-retrieval"><summary>（3）行级向量化与表元数据（Metadata）检索有何优劣，为何不直接用 Metadata？</summary></details>
<p>Schema 元数据用于选表、选列和理解关联与业务口径，行样例或列去重取值补充真实数据表达；检索的权限 metadata filter 又是另一个职责。行向量能保留跨列样例，但存在重复值、宽行遗漏、更新和隐私成本；当 Schema 与词典已足够时无需全表行向量化，最终聚合仍由数据库执行。</p>

<details data-knowledge-key="rag-table-retrieval"><summary>（4）Text2SQL 常用方案、技术框架与难点有哪些？</summary></details>
<p>可以比较受限表上的直接 Text2SQL、先检索 Schema 再生成查询，以及按需补充行或列取值的路线；LangChain SQL Agent 和 LlamaIndex 的查询引擎是两种官方有文档的实现入口。难点包括业务术语与取值映射、多表 join 与聚合口径、方言、权限和高成本查询，并须用标准执行结果而非仅语法成功验收。这里介绍方案，不表示原项目采用了这些框架。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）Jira Agent Rack 项目解决什么问题，高频查询内容是什么？</summary><p>关联知识点待核实。</p></details>
<p>原文只给出 Jira Agent Rack 这一项目名称，没有说明项目目标、数据与实际高频查询。先补原作者的真实业务问题和可核验查询样例；不能替作者设定场景，也不能把通用 RAG 设计当作其项目事实。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（6）为何采用关键词与向量混合检索，各自适用什么场景？</summary></details>
<p>关键词检索保留错误码、编号和专有名词等精确词，向量检索补同义改写和自然语言意图。两路在相同权限和版本范围内召回、去重，再用 RRF 等方法融合并按需重排；是否值得增加链路，要和单路基线比较召回、答案、延迟与成本。</p>

<details data-knowledge-key="rag-chunking"><summary>（7）结构化数据为何使用固定分块，哪些场景不适合？</summary></details>
<p>要先说明固定的是 token 窗口还是完整记录数；独立、字段稳定且长度接近的记录可按固定行组打包，并附表头、单位和 token 上限，便于实现与增量重建。长评论链、跨行表头、跨记录依赖或长度差异大时，应按结构和父子关系切分，不能因为数据结构化就硬切字符。</p>

<details data-knowledge-key="rag-chunking"><summary>（8）长文档 RAG 如何分块，按标点切分怎样处理语义割裂？</summary></details>
<p>长文档先按标题、段落、列表、表格或代码结构划分，超长节点再按句子及 token 上限递归拆分。仅按标点仍会分离指代和限制条件，可保留标题路径、有限 overlap、父子块与邻域回读，并对召回完整性、重复比例、延迟和答案质量评测。</p>

<details data-knowledge-key="rag-reranking"><summary>（9）RAG 为何加入重排（Rerank），你的项目是否使用？</summary></details>
<p>重排在候选池内联合比较查询和片段，把能满足具体条件的证据放到前面，但找不回未召回的文档。是否采用应固定候选池比较排序和端到端收益；原文没有说明项目是否实际使用，不能代答为已使用。</p>

<details data-knowledge-key="rag-reranking"><summary>（10）加入重排后效果变差，可能有哪些原因？</summary></details>
<p>重排后变差可能来自模型与业务语言或相关性目标不匹配、长块截断、否定或适用条件漏读，也可能是候选 ID 与分数错配或重复块挤占上下文。先冻结同一候选池比较重排前后名次与条件切片，再固定生成预算检查最终答案和引用；正确证据不在池中时应先修召回。</p>

<details data-knowledge-key="rag-query-rewrite"><summary>（11）是否做过 Query 改写，解决什么问题，如何实现？</summary></details>
<p>Query 改写用于让省略、指代、口语或多跳问题更适合检索，可选择规范化、澄清、分解、多查询或 HyDE。应保留原问、实体、数字、否定、时间版本及服务端权限过滤，生成的假设文档只能用于召回，不能充当答案证据；原文未给实际改写实现，需由项目记录补证。</p>

<details data-knowledge-key="rag-pipeline"><summary>（12）RAG 与小模型微调分别适用哪些场景？</summary></details>
<p>RAG 更适合变化快的私有事实、可追溯引用和撤权，微调更适合用高质量示范适配稳定任务与输出行为。小模型微调不能替代最新资料和访问控制，也可与 RAG 组合；先建立提示或检索基线，再在同一留出任务上比较质量、引用、延迟与训练维护总成本。</p>

<details data-knowledge-key="multi-agent"><summary>（13）多 Agent 系统采用什么架构，任务如何编排？</summary></details>
<p>可先用单 Agent 加工具或确定性编排做基线，只有独立多轮探索、上下文隔离或受测工具选择问题等需要时再拆多 Agent。常见模式有中央编排、分层、路由与状态图，任务契约要传目标、权限、快照、依赖和证据，并定义超时、预算、幂等及汇总校验；原文没有给出项目实际架构。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）OpenCloud、Perplexity 等 Agent 系统的核心是什么？</summary><p>关联知识点待核实。</p></details>
<p>原文写作 OpenCloud，具体产品或系统身份未核实；不能擅自改为其他相近名称，也不能据此补出架构。先核实原词与题目指向，再分别讨论可核验的工具执行、检索、规划和证据链；当前保持待核实。</p>

<details data-knowledge-key="agent-memory"><summary>（15）Agent 的短期与长期记忆怎样设计、区分和协作？</summary></details>
<p>短期记忆保存当前会话和任务状态，可通过检查点恢复，并用摘要与预算控制当前上下文。长期记忆保存经授权保留的事实、偏好和历史证据，按任务、权限与有效期召回再装入上下文；写回、纠错和删除要有来源及保留规则，不能把所有聊天原样永久存入。</p>

<details data-knowledge-key="agent-architecture"><summary>（16）Agent 系统相比直接调用大模型有什么优势？</summary></details>
<p>Agent 在模型之外加入状态、工具、观察与校验循环，可以依据中间结果调整行动并完成需要访问外部系统的多步任务。收益依任务而定，同时增加成本、延迟和失败面；固定流程或一次问答已足够时，应保留简单方案，并由运行时强制权限、预算和停止条件。</p>

<details data-knowledge-key="mcp-protocol"><summary>（17）用户如何自定义 Agent 与 MCP，流程是什么？</summary></details>
<p>用户先定义 Agent 的目标、指令、知识范围、工具及完成标准，再在宿主中选择可信 MCP Server 或把业务 API 封装成具有 Schema 的服务。接入要固定协议版本、传输和认证，发现当前授权能力，只暴露所需工具，并验证允许、错误、拒绝与超时样例；具体产品配置字段不由 MCP 统一规定。</p>
