### 腾讯后端一面：Embedding、召回指标与融合排序

公司：腾讯；方向：后端开发。原帖具体展开第4次一面的提问，面试日期与部门未披露。本文记录第4次一面可见问题；前三次未披露完整题面，不补写；下列答案和例子是编辑教学补充，不代表候选人现场回答或原项目实际实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍（个人背景、专业、自学技术栈及项目）。</summary>
<p>关联知识点待核实。</p>
</details>

说明真实学习、技术栈、项目职责和验证；不补原作者个人信息。

<details data-binding-status="pending_semantic_verification">
<summary>（2）阿里云、腾讯云等云服务使用经验。</summary>
<p>关联知识点待核实。</p>
</details>

按真实所用计算、对象存储、数据库、网络服务及部署/权限/观测证据说明，不把了解算实际使用。

<details data-binding-status="pending_semantic_verification">
<summary>（3）转正后是否接受出差及东南亚海外出差？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实意愿、频次、持续时间与生活安排回答；原帖未披露最终选择。

<details data-binding-status="pending_semantic_verification">
<summary>（4）转后端开发原因、自学时长及为什么选 Java？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明动机、学习时间、项目和技术选型，不为面试修改实际经历。

<details data-binding-status="pending_semantic_verification">
<summary>（5）练手项目选择依据（高并发点评、RAG 项目）。</summary>
<p>关联知识点待核实。</p>
</details>

从目标能力、难点和可复现输出说明选择，而非项目名称或代码量；原帖没有额外实现证据。

<details data-binding-status="pending_semantic_verification">
<summary>（6）非科班学习渠道来源。</summary>
<p>关联知识点待核实。</p>
</details>

说明真实课程、文档和实践，给出可运行示例与反思，不编学习渠道。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Java 的特点、优势与劣势。</summary>
<p>关联知识点待核实。</p>
</details>

静态类型、JVM 跨平台、GC、多线程及成熟框架生态有工程收益；启动、内存、延迟波动与运行时调优有代价，具体任务和实现决定适用性。

<details data-binding-status="pending_semantic_verification">
<summary>（8）手敲代码与 AI 开发比例。</summary>
<p>关联知识点待核实。</p>
</details>

真实说明统计口径、自己负责决策/审阅/测试，不能随意报比例；原帖未披露比例。

<details data-binding-status="pending_semantic_verification">
<summary>（9）为什么企业 Java 岗位多？</summary>
<p>关联知识点待核实。</p>
</details>

成熟服务端生态、既有系统和人才供给是常见因素；实际岗位数量需限定地区、时间和岗位统计，不能推成所有公司都偏 Java。

<details data-binding-status="pending_semantic_verification">
<summary>（10）RAG 项目从零开发还是开源修改、开发语言？</summary>
<p>关联知识点待核实。</p>
</details>

准确区分复用框架、开源改造与本人实现，给出源码、提交或演示证据；原帖没有完整实现。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Java 与 Go 模块如何分工？</summary>
<p>关联知识点待核实。</p>
</details>

按实际调用契约、数据所有权、性能和团队边界说明分工，不凭两种语言猜项目架构。

<details data-knowledge-key="embedding-basics">
<summary>（12）更换 Embedding 模型、分块策略相关原理，何时换模型及维度差异？</summary>
</details>

<p>Embedding改变查询与文档在兼容向量空间中的表示，只有新模型更匹配语言、领域和检索任务时，才可能改善召回。先排除解析、切块和过滤等问题，再固定查询、相关性标注及检索口径比较候选配置。维度更高通常增加向量存储和距离计算开销，效果不必然更好。更换配置时应按各自的query/document编码约定验证兼容性；若空间改变，建立新版本索引、重算相应向量并评测，不能仅凭维度相同混用。</p>

<p>教学例子（非原项目测量）：100万条float32向量，从384维改为768维，裸向量字节数翻倍；这里不计索引和元数据，也不代表召回率翻倍。是否值得采用，要在同一批业务查询上比较质量与资源开销。</p>

知识导航：[Embedding 原理与向量相似度](../../../knowledge/llm/rag/embedding-basics.md)。

<details data-knowledge-key="rag-evaluation">
<summary>（13）项目召回率等量化指标如何实施？</summary>
</details>

<p>先约定文档或片段等计数单位，为查询标注允许范围内的相关证据，固定评测集、索引和检索配置，再记录每次Top K结果。采用相关证据覆盖率口径时，Recall@K等于前K项中的相关证据数除以该查询全部相关证据数；还要说明去重与汇总方式，无相关证据的样本单列处理。检索召回、排序、生成正确性及延迟成本分别评估，不能用一个召回数值代替整体回答质量。</p>

<p>教学例子（非原项目数据）：某问题标注了A、B、C三份相关文档，Top 5只找到A，则覆盖率Recall@5为1/3，Precision@5为1/5；若只记录是否至少命中一份，得到的是另一种口径，不能把它冒充覆盖了全部相关证据。</p>

知识导航：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（14）RAG 问答模型与编排框架是什么？</summary>
<p>关联知识点待核实。</p>
</details>

仅给本人实际型号、版本、职责及效果证据；原帖无明确名单。

<details data-binding-status="pending_semantic_verification">
<summary>（15）RAG 系统整体流程：文档上传与用户提问。</summary>
<p>关联知识点待核实。</p>
</details>

导入链鉴权、解析切块、带来源权限的索引和版本；查询链鉴权、改写、召回、过滤重排、证据装配与引用生成。增量更新完成前继续读一致旧版本。

<details data-knowledge-key="rag-hybrid-search">
<summary>（16）多路召回 Top K 评分获取与调优。</summary>
</details>

<p>从各检索器取得候选ID、排名与原始评分，例如词法路的BM25分数、向量路按模型约定计算的相似度；实际采用哪些路以系统配置为准。不同检索器的原始分数通常不能直接相加，可用经标注数据验证的分数校准与加权，或用RRF按名次融合，再按需要重排；排序分数不是事实正确概率。各路候选K、融合参数和最终上下文数量要分别调，用固定评测集比较召回、nDCG、答案质量、延迟与成本。正确证据若没进入候选池，重排不能把它补回来。</p>

<p>教学例子（非原项目方案）：两路排名分别是[A,C]和[B,C]，用RRF且平滑常数c=60时，C得2/62，A与B各得1/61，C排在前面。这说明共同靠前的结果如何累加排名信号，不表示C有某个事实正确概率，也不是腾讯采用RRF的证据。</p>

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（17）具体文档分块策略是什么？</summary>
<p>关联知识点待核实。</p>
</details>

按文档结构与任务边界说明实际切块、overlap、元数据和评估；固定标注集比较召回、上下文长度和成本，不声称某个 token 数通用。

<details data-binding-status="pending_semantic_verification">
<summary>（18）近期是否关注 AI 前沿项目、小龙虾、Harness？</summary>
<p>关联知识点待核实。</p>
</details>

按合法公开资料与本人真实试用说明 Gateway/工具/状态/权限，不把产品宣传当实现证据。

<details data-binding-status="pending_semantic_verification">
<summary>（19）用过哪些 AI coding IDE，有什么使用感受？</summary>
<p>关联知识点待核实。</p>
</details>

如实列工具、任务、成功/失败例、人工验证；不补国内外工具名与使用历史。

<details data-binding-status="pending_semantic_verification">
<summary>（20）AI coding 环节：完成一份需求。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露需求内容或验收条件，不能恢复题目。

<details data-binding-status="pending_semantic_verification">
<summary>（21）算法题：开放性场景题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露完整题面，仅表示未解决，不凭题型猜具体算法。

