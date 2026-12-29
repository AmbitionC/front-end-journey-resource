### 百度 AI 应用实习：回答评测、重排与 Bad Case 定位

原帖自述为百度 AI 应用开发实习面试经历，具体部门、轮次与面试日期未披露。按原始13组面试问序记录；项目与部署条件未知不补写。

面试经历为个人自述，未经独立核实；下列短答和示例为编辑教学整理，不代表当事人的现场回答、项目实现或实测效果。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露具体实习追问，保留环节。

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目遇到什么问题，如何解决？</summary>
<p>关联知识点待核实。</p>
</details>

讲真实现象、影响与复现，提出假设、验证、修复和回归，同一指标前后对照。

<details data-binding-status="pending_semantic_verification">
<summary>（3）如何做意图识别？</summary>
<p>关联知识点待核实。</p>
</details>

根据目标、实体、约束和风险判断；规则/分类器或模型候选需按代表样本衡量误选与漏选，模糊时先澄清，意图不能代替授权。

<details data-binding-status="pending_semantic_verification">
<summary>（4）基模如何选型，有何考虑？</summary>
<p>关联知识点待核实。</p>
</details>

按固定真实任务比准确性、工具/结构输出、上下文、延迟、成本、部署与合规，用失败切片和留出集，而非品牌排名。

<details data-binding-status="pending_semantic_verification">
<summary>（5）为什么用 FAISS，是否用过其他数据库？</summary>
<p>关联知识点待核实。</p>
</details>

FAISS 是向量相似检索库而非完整数据库；可在本地/服务内实现索引，元数据ACL、持久化、并发更新、分布式运维需自行或选具备这些的数据库。

<details data-binding-status="pending_semantic_verification">
<summary>（6）简述 FAISS 核心原理？</summary>
<p>关联知识点待核实。</p>
</details>

输入向量与距离度量，Flat精确搜索，IVF先分簇缩小扫描，PQ压缩向量近似距离等不同索引按速度/内存/召回权衡，不能把所有 FAISS 等同某算法。

<details data-knowledge-key="rag-evaluation">
<summary>（7）系统回答效果怎么评估？</summary>
</details>

<p>先按业务定义正确答案、证据充分性、拒答边界与失败代价，用独立、可复现的样本比较。若系统包含检索，应分别评召回和排序，再评答案是否忠实于证据、是否回答问题，并记录延迟与成本。自动指标或模型裁判需要抽样人工校准，不能只看一个总分。</p>

<p>教学示例（非原面试实现）：一条退款问题即使回答通顺，引用过期政策仍可能判为证据失败；应把这类时效问题单独列为评测切片，避免总体平均分掩盖错误。</p>

知识导航：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）四张卡分布式部署如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

先明确模型尺寸、设备显存、通信和推理目标，可选数据并行增吞吐、张量/流水线并行拆模型、连续批处理；实测显存、互联、TTFT/TPOT和吞吐，原帖没给实际方案。

<details data-binding-status="pending_semantic_verification">
<summary>（9）讲讲 page attention。</summary>
<p>关联知识点待核实。</p>
</details>

原文写 page attention，可能指 PagedAttention，需明确名词；通常用分页/块管理 KV cache，逻辑位置映射物理块减少外碎片、方便复用与动态分配，不改变模型 Attention 基本语义。

<details data-knowledge-key="rag-reranking">
<summary>（10）Rerank 怎么考虑、是否实测提升？</summary>
</details>

<p>原帖没有披露实测结果。重排在初步召回的候选中，按查询与候选的相关性重新排序，不能找回漏召回的证据。评估时冻结查询、候选池和权限、时效条件，对比排序指标及最终回答质量，再看新增时延、成本和上下文预算；收益不足时保留简单基线。</p>

<p>教学示例（非原面试实现）：正确政策已在候选第八位、却进不了最终上下文时，可比较重排前后它的名次；若它根本没进入候选池，应先检查召回，不能把换重排器当作修复。</p>

知识导航：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）模型压测怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

固定模型/版本、输入输出长度分布、并发/到达速率与硬件，区分TTFT、TPOT、token吞吐、尾延迟、OOM/错误及质量；负载增到饱和并复测。

<details data-knowledge-key="rag-failure-debugging">
<summary>（12）问答出现 Bad Case 如何定位？</summary>
</details>

<p>保留可回放的问题、权限、数据与索引版本、候选、重排结果、最终上下文及模型配置。先确认正确证据在哪一层丢失，再分别检验解析、召回、排序、装配和生成，一次替换一个条件。缺少正确数据时补数据或拒答，不能靠改 Prompt 猜答案。</p>

<p>教学示例（非原面试实现）：固定模型与 Prompt，把确认有效且有权限的正确证据放入评测上下文。若答案恢复，继续检查上游取证与装配；这只是缩小范围，不能直接证明唯一根因。</p>

知识导航：[RAG 失败诊断：数据、召回、排序与生成](../../../knowledge/llm/rag/rag-failure-debugging.md)

<details data-binding-status="pending_semantic_verification">
<summary>（13）手撕｜删除链表倒数第 N 个节点。</summary>
<p>关联知识点待核实。</p>
</details>

假设单链表且1≤N≤长度，用dummy、fast先走N步，之后slow/fast共同走至fast尾节点，slow.next即目标，链接后继。O(n)、O(1)；无效N按题合同处理。

