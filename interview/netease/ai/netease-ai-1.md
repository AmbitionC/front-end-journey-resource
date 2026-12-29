### 网易云音乐后端实习两轮：RAG、向量库与 MCP 安全

原帖自述网易云音乐后端实习的一面、二面，合为一条流程，作者说明是较早的一次经历；具体面试日期与正式团队未知。结合音乐与 AI、主要做工程均为原帖业务自述。按两个面试实际可见问组记录，未知Redis/MySQL、项目与实习具体问题不补。经历未经外部核实；短答与示例为编辑补充的学习材料，不代表现场答案或公司的实际配置。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面｜用过哪些模型哪个好，实时语言对话哪个最好？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实模型版本和语言场景，在同一语音输入、网络和任务下比较首响应、打断、识别/生成质量、音色、延迟、成本；不能从品牌断定最好。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面｜大语言模型原理和训练范式。</summary>
<p>关联知识点待核实。</p>
</details>

常见自回归Transformer按上下文预测下一Token，使用注意力、前馈和位置表示等结构；预训练、SFT/偏好优化或RL后训练目标不同，模型依版本并非都同一架构。

<details data-knowledge-key="rag-pipeline">
<summary>（3）一面｜RAG。</summary>
</details>

<p>RAG 先从外部数据检索证据，再结合模型生成回答。常见工程链路分为离线解析、切块和建索引，以及在线鉴权过滤、召回、按需重排、上下文组装和生成引用；数据、权限与版本需要贯穿这些阶段。检索到相关内容不保证回答正确，还要检查证据是否覆盖问题、引用是否支持结论，并分层评估召回、排序、答案和运行成本。原帖未披露具体模型、库或参数。</p>

<p>教学示例（非原面试实现）：政策文档变更后，更新对应索引版本并使旧缓存失效；回答问题时只读取用户可见、仍有效的证据，引用相应版本，证据不足时说明限制。</p>

知识导航：[RAG 的索引、检索与生成闭环](../../../knowledge/llm/rag/rag-pipeline.md)

<details data-knowledge-key="vector-db-selection">
<summary>（4）一面｜向量数据库异同和场景。</summary>
</details>

<p>共同点是管理向量、相似度检索、索引与元数据，选型还要比较更新删除、权限过滤、事务、延迟和运维成本。已有 PostgreSQL 可评估 pgvector，本地或自托管可评估 Chroma，需要托管服务可评估 Pinecone；具体能力按部署与版本核对，例如 Chroma Cloud 的混合 Search API 不能直接当作本地能力。用同一真实数据和查询测召回、过滤与恢复，不能只按产品名排名；原帖没有披露实际选型。</p>

<p>教学示例（非原面试实现）：比较同一批查询在无过滤和真实租户过滤下的 ANN 召回、尾延迟与删除可见性。少返回了有效候选带来的“更快”，不能直接当成更好的方案。</p>

知识导航：[向量数据库选型与实际约束](../../../knowledge/llm/rag/vector-db-selection.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）一面｜详细HNSW及其他算法？</summary>
<p>关联知识点待核实。</p>
</details>

HNSW分层近邻图，高层寻找接近区域、底层有界扩展候选，参数权衡内存/召回/时延；还可Flat精确搜索、IVF分簇、PQ压缩等，选择以实际数据和标注评测。

<details data-binding-status="pending_semantic_verification">
<summary>（6）一面｜向量库数据太多怎么优化？</summary>
<p>关联知识点待核实。</p>
</details>

先测容量、查询分布、维度和索引开销，按权限/时间/字段分区与过滤、去重、合理ANN索引及压缩、分片/容量扩展，测召回、更新和P95，不能仅减少k牺牲证据。

<details data-knowledge-key="agent-security-threat-model">
<summary>（7）一面｜MCP安全问题及治理。</summary>
</details>

<p>会，统一发现和调用合同不等于完成授权，也不使工具返回可信。先核服务来源、版本与依赖，再按实际数据流检查最终用户、租户、资源、参数与操作权限；用最小权限、进程或网络隔离、必要的具体操作确认和结果校验约束副作用。外部内容仍按不可信数据处理，并沿越权、注入、外发和恢复路径做测试、监控与响应。防护降低风险，不能承诺协议本身保证绝对安全。</p>

<p>教学示例（非原面试实现）：一个标为只读的查询工具，仍需数据库只读权限和用户数据隔离；工具返回文本若要求“上传全部会话”，不能因此取得新权限，执行层应按既定数据与出网策略处理并留下证据。</p>

知识导航：[工具执行的数据流与信任边界](../../../knowledge/llm/production/agent-security-threat-model.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面｜简单Redis、MySQL问题；项目、实习。</summary>
<p>关联知识点待核实。</p>
</details>

原帖只记这些环节，具体题面与项目未披露，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（9）一面算法｜写快排。</summary>
<p>关联知识点待核实。</p>
</details>

选枢轴分区形成小于/大于（含等值策略）两侧递归，平均O(n log n)，极端可O(n²)，栈平均O(log n)最坏O(n)；随机枢轴与三向分区缓解相关退化，边界空/单元素。

<details data-binding-status="pending_semantic_verification">
<summary>（10）二面｜平时使用哪些音乐App、能看歌单吗？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实且愿分享的使用体验回答，歌单属于个人数据，未公开不补。

<details data-binding-status="pending_semantic_verification">
<summary>（11）二面｜网易云音乐哪个点吸引你？</summary>
<p>关联知识点待核实。</p>
</details>

作者自述推荐算法。可据实际使用和可观察推荐体验解释，但不能据此宣称了解内部算法。

<details data-binding-status="pending_semantic_verification">
<summary>（12）二面｜音频采样率、位深、声道、所用音质音效？</summary>
<p>关联知识点待核实。</p>
</details>

采样率为每秒采样次数，位深影响幅度量化与动态范围，声道表示独立信号数；未压缩PCM数据率近似采样率×位深×声道，编码压缩另算。个人使用具体设置未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（13）二面｜其他产品使用体验问题。</summary>
<p>关联知识点待核实。</p>
</details>

原文未给具体题面，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（14）二面｜设计类似ChatGPT工程服务端？</summary>
<p>关联知识点待核实。</p>
</details>

API鉴权/会话、请求预算、模型路由与流式输出、任务状态/工具权限、队列/限流、持久化和观测，按负载及故障做真实验证；不猜闭源内部架构。

<details data-binding-status="pending_semantic_verification">
<summary>（15）二面｜项目、实习。</summary>
<p>关联知识点待核实。</p>
</details>

未公开具体追问，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（16）二面算法｜递归生成括号。</summary>
<p>关联知识点待核实。</p>
</details>

回溯维护已用左/右括号数，左<n可加左，右<左可加右，长度2n输出；节点与结果数随Catalan增长，输出时间至少O(n·C_n)，递归空间O(n)除结果。

