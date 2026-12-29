### 美团大模型应用算法一面：融合检索、重排与评测

来源自述为美团大模型应用算法日常实习一面，面试日期与部门未披露。按原帖17个编号问记录；下列答案与例子为编辑教学补充，不代表候选人现场回答或原项目实测。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖无具体追问，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（2）第一个项目目标、主要工作？</summary>
<p>关联知识点待核实。</p>
</details>

据本人实际需求、角色、实现和测试结果说明，不编。

<details data-knowledge-key="rag-hybrid-search">
<summary>（3）为什么RRF混合检索而非简单加权？</summary>
</details>

<p>不同检索器的原始分数通常不在同一尺度，直接相加会让数值范围较大的一路主导结果。RRF按各路名次累加倒数贡献，不要求先把原始分数校准到同一量纲，适合建立可解释的融合基线；代价是忽略分数间距。加权融合也可以成立，但要有明确的校准和权重依据。应在固定查询、候选范围和标注上比较单路、RRF及校准加权的排序、答案质量与成本，不能预设RRF一定更好。</p>

<p>教学例子（非原项目分数）：关键词路给某文档12分、向量路给另一文档0.8分，不能据数值大小断言前者更相关；先看评分定义，再选择排名融合或经过验证的分数校准。</p>

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）HyDE原理及为什么可能提高语义匹配？</summary>
<p>关联知识点待核实。</p>
</details>

由查询生成假设文档/答案，再用其Embedding检索真实文档，减少短查询与文档表述差距；生成文本不是证据，误导查询可能降低召回，固定样本比较原始查询及组合。

<details data-binding-status="pending_semantic_verification">
<summary>（5）结构感知切分如何确定边界，换格式会怎样？</summary>
<p>关联知识点待核实。</p>
</details>

按标题/段落、表格/代码及语义单元切，保来源和层级；不同PDF、HTML、扫描件需适配解析和结构质量验证，失败回退保守切片，不强行套格式。

<details data-knowledge-key="rag-reranking">
<summary>（6）Reranker与Embedding原理区别？</summary>
</details>

<p>以常见的双塔召回与Cross-Encoder重排为例：双塔分别编码查询和文档，文档向量可预计算，再通过向量比较快速取候选；Cross-Encoder把查询与候选一起输入模型，利用两者的细粒度交互输出相关性信号。重排通常只处理较小候选池，以控制计算和延迟；它不能补回漏召回的证据，也不保证业务效果更好。并非所有重排器都是Cross-Encoder，仍要核对具体模型的训练目标、输入限制和评分含义。</p>

<p>教学例子（非原项目或模型测量）：用户问v2是否支持离线运行，两个候选分别讲v1支持、v2仅联网。联合输入给重排模型机会比较版本与条件，但是否识别正确仍须验证，不能只凭同主题或分数高就采信。</p>

知识导航：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)。

<details data-knowledge-key="rag-testing">
<summary>（7）高质量Golden Dataset构建、忠实度及评测稳定性？</summary>
</details>

<p>用授权的真实任务、专家题和困难边界构建样本，保存问题、相关证据及版本、允许范围和评分量表，并让调优数据与最终留出数据隔离近重复。忠实度检查回答中的事实能否由给定证据支持，不能只看措辞相似或用它代替外部事实正确性。固定数据、模型、提示词和Judge版本，重要样本重复评分并由人工抽样校准，查看差异和关键切片，而不是只报一次总分。</p>

<p>教学例子（非原项目评测）：证据只说“试用账号可申请延期”，回答改成“所有账号自动延期”，即使主题相似也缺少支持。把适用对象与是否需申请写进量表，再检查不同评分轮次是否遵守同一依据。</p>

知识导航：[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）为什么Qwen2.5-7B大小？</summary>
<p>关联知识点待核实。</p>
</details>

原帖给模型名，不公开实际选择指标。固定样本比质量、工具/输出合同、显存/延迟和吞吐，7B参数与训练/部署精度、KV占用共同影响，不称已实测最好。

<details data-binding-status="pending_semantic_verification">
<summary>（9）第二项目小组人数、个人职责及做了什么？</summary>
<p>关联知识点待核实。</p>
</details>

只据本人实际团队和贡献说明，原文无人数。

<details data-binding-status="pending_semantic_verification">
<summary>（10）边缘Fallback降级，云模型不可用怎样保持基本功能？</summary>
<p>关联知识点待核实。</p>
</details>

先定义边缘可独立执行、低风险的核心能力，准备已验证模型/规则/缓存，故障探测和预算隔离；不保证云全部能力等价，设备动作按安全规则和人工停止，降级状态清楚可恢复。

<details data-binding-status="pending_semantic_verification">
<summary>（11）语义识别准确率如何评？</summary>
<p>关联知识点待核实。</p>
</details>

给明确标签、实体/意图及歧义规则，用固定样本计算正确率或macro/micro P/R/F1，分边缘噪声与复杂样本，人工复核和真实分母。

<details data-binding-status="pending_semantic_verification">
<summary>（12）深度相机2D图像转3D坐标如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

以已标定针孔相机及有效深度Z为教学假设，X=(u-cx)Z/fx，Y=(v-cy)Z/fy，Z为深度；要校验畸变、单位、深度对齐及坐标系，外参转换到目标坐标。真实项目设备/标定参数未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（13）三维坐标到机械臂动作映射采用解析还是数值解，机械臂自由度？</summary>
<p>关联知识点待核实。</p>
</details>

工业机械臂示例需先明确末端目标位姿、坐标系和实际运动学模型，解析逆运动学适合某些结构，数值法更通用但受初值、奇异点/约束影响；速度/关节和碰撞保护单独验证。原题未披露自由度与实际解法，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（14）硬件成本计算，是否考虑人工、算力？</summary>
<p>关联知识点待核实。</p>
</details>

分别列一次性设备、运维/能源、模型推理及网络、人力与维护；用统一周期与业务量算总拥有成本，区分真实成本及估计，原文无数字。

<details data-binding-status="pending_semantic_verification">
<summary>（15）LangChain框架和Agent设计理念差异、何时用？</summary>
<p>关联知识点待核实。</p>
</details>

LangChain提供模型、工具与组件编排工具箱；Agent是可根据环境观察决策的运行系统。不必二选一，可用框架开发Agent或确定性工作流，按依赖、维护和验证决定。

<details data-binding-status="pending_semantic_verification">
<summary>（16）FAISS优点、和其他向量库怎么选？</summary>
<p>关联知识点待核实。</p>
</details>

FAISS是高性能相似检索库，支持内存索引及不同ANN/压缩方案，非完整多租户存储服务；其它向量DB可提供持久、过滤、分布式等能力，需求、成本和实际recall决定。

<details data-binding-status="pending_semantic_verification">
<summary>（17）RAG与微调如何取舍？</summary>
<p>关联知识点待核实。</p>
</details>

RAG适合动态、私有、可溯源事实，微调适合稳定任务行为/风格/工具能力；二者可组合，按失败类型、数据权限、更新成本及评测决定，不用微调背全部实时信息。

