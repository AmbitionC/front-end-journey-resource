### 蚂蚁 AI 应用暑期一面：工具超时与 RAG Top-K

公司为蚂蚁，标题注明 AI 应用暑期一面。原文围绕个人 Agent 项目的节点、日志查询、RAG 参数与训练经历连续追问；具体岗位全名、部门、日期、时长和现场答案未给出。按有边界的面试自述使用，不认证其实际项目或训练成果。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

保留实习未知环节、16编号追问及手撕，未披露项目、实验和数组取值不补。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习相关问题。</summary>
<p>关联知识点待核实。</p>
</details>

具体题目未公开。

<details data-binding-status="pending_semantic_verification">
<summary>（2）Agent为什么选LangGraph或LangChain？考虑哪些优点？</summary>
<p>关联知识点待核实。</p>
</details>

根据实际框架版本需求比较LangChain的模型/工具组合与LangGraph显式图状态、条件路由和检查点；选择取决于控制流、恢复、生态及团队维护，不是所有任务都需要图。

<details data-binding-status="pending_semantic_verification">
<summary>（3）工具链具体哪些节点？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实链路说明意图/规划、取证/工具、参数权限校验、执行和回报、终止/异常；原文无真实节点图。

<details data-knowledge-key="agent-tool-timeout">
<summary>（4）工具响应慢怎么处理？</summary>
</details>

<p>在总Deadline内给工具分配单次时限，区分慢、超时、限流、权限拒绝和结果未知。仅对安全且有收益的情况有限重试，并传播取消、限制并发；写操作超时先核对是否已执行，不能直接重发。返回明确的部分结果、失败或待确认状态，不把客户端停止等待当远端已经停止。</p>
<p>教学例子：只读查询超时可在剩余预算内重试；创建记录请求超时则先按操作标识查询实际状态。原文没有具体工具或超时值，不给统一秒数。</p>

知识导航：[工具超时、取消与重试](../../../knowledge/llm/agent/agent-tool-timeout.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）日志查询时间跨度大或关键词未包含怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

按权限范围分段/限制时间窗口，按请求ID、字段、同义词及指标筛选，保来源；分页、采样和预算，查无结果标缺口而不是猜根因。

<details data-knowledge-key="rag-reranking">
<summary>（6）RAG TOPK什么设置，为什么？</summary>
</details>

<p>先区分初始召回数量、重排候选和最终进入上下文的片段数，它们解决不同问题。固定查询、相关证据、模型和Token预算，比较正确证据覆盖、上下文噪声、最终答案质量、延迟和成本。更多块可能补证据，也可能引入干扰；K应由真实任务和切片评估决定，没有普遍最优的3或5。</p>
<p>教学例子：需要两段证据的查询，Top-3已经覆盖时多加两块未必有益；若漏掉关键段落，则沿召回和排序定位，不能只凭最终回答长短决定K。</p>

知识导航：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）TOP3和TOP5效果哪个更好？</summary>
<p>关联知识点待核实。</p>
</details>

没有通用结论；同一标注任务与候选池，比较证据Recall@k、排序、答案准确/忠实和上下文成本，Top5增加候选也可能引入噪声。

<details data-binding-status="pending_semantic_verification">
<summary>（8）检索优化或方案比较？</summary>
<p>关联知识点待核实。</p>
</details>

按失败阶段做解析切片、混合召回、查询改写、重排、权限过滤及去重对照实验，固定样本和预算，后级不能弥补未入候选。

<details data-binding-status="pending_semantic_verification">
<summary>（9）混合检索有哪些模式，排序和占比？</summary>
<p>关联知识点待核实。</p>
</details>

BM25及向量互补，融合采用RRF或分数校准、加权及去重；权重用独立标注数据定，原帖未给实际值。

<details data-binding-status="pending_semantic_verification">
<summary>（10）评测有哪些维度，除了语料相关性？</summary>
<p>关联知识点待核实。</p>
</details>

证据覆盖/排序、可验证答案正确与忠实、拒答、权限及副作用、延迟/成本，给分母和人工校准，分错因而非只报总分。

<details data-binding-status="pending_semantic_verification">
<summary>（11）语料大小、文档或格式？</summary>
<p>关联知识点待核实。</p>
</details>

按实际文档数、token/chunk数、版本、格式与权限覆盖说明，原帖未给值或文件类型。

<details data-binding-status="pending_semantic_verification">
<summary>（12）再做企业级类似项目要多久？</summary>
<p>关联知识点待核实。</p>
</details>

拆需求、数据/权限、评测、关键链路、可用性与上线验收估时，注明团队/范围及未知约束，不给无依据固定工期。

<details data-binding-status="pending_semantic_verification">
<summary>（13）模型训练项目主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>

据真实训练阶段、数据、目标函数、模型和本人职责说明，原帖无实际细节。

<details data-binding-status="pending_semantic_verification">
<summary>（14）奖励模型在哪训练阶段用？</summary>
<p>关联知识点待核实。</p>
</details>

经典RLHF流程一般在SFT之后用偏好对训练奖励模型，再用其评分指导策略优化；在线RL也可用可验证奖励，DPO不要求显式奖励模型。

<details data-binding-status="pending_semantic_verification">
<summary>（15）PPO和GRPO用在哪阶段？</summary>
<p>关联知识点待核实。</p>
</details>

常用于后训练的策略/强化学习阶段，PPO通过裁剪目标及价值估计，GRPO用组相对奖励形成优势、通常不用独立价值Critic；具体方法/版本应以实际训练为准。

<details data-binding-status="pending_semantic_verification">
<summary>（16）几个训练阶段各有何提升，指标是什么？</summary>
<p>关联知识点待核实。</p>
</details>

SFT、偏好或奖励优化目标不同，在固定留出集测任务正确、约束匹配、鲁棒性与安全/资源，比较同样口径，训练loss下降不等于真实泛化。原文无实测结果。

<details data-binding-status="pending_semantic_verification">
<summary>（17）GQA/KV cache了解，训练中用到吗？</summary>
<p>关联知识点待核实。</p>
</details>

GQA多个query头共享一组KV头，MHA与MQA是常见端点；KV cache通常自回归推理保存先前K/V免重复计算，常规训练全序列并行不靠推理KV缓存；是否用于工程训练流程依实际实现。

<details data-binding-status="pending_semantic_verification">
<summary>（18）手撕｜总和≥target的最短连续子数组长度。</summary>
<p>关联知识点待核实。</p>
</details>

原题没说元素范围。若非负数组且target>0，滑动窗口单遍历收缩，O(n)；允许负数时不能直接缩窗，可用前缀和与单调双端队列求前缀差≥target最短，O(n)。没有解及空窗规则按题面。

