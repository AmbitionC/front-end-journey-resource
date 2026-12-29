### 京东后端一面：会话存储与 RAG 评测

候选人自述为京东后端开发一面，部门未注明；标题仅给出 10 月 23 日，面试年份未明。

面试经历、岗位与轮次来自候选人自述，未独立认证。以下短答与教学例子由编辑补充，不是候选人的现场答案或企业标准答案。

按原帖15个面试官问题记录；16为反问。具体Recall值原文XX，K及样本未披露。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）技术层面曾解决的难题，分享。</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实问题、约束、定位、方案及验证结果说明，不编项目。

<details data-knowledge-key="agent-state-storage">
<summary>（2）活跃上下文和持久消息怎样区分MySQL/Redis？</summary>
</details>

<p>先按用途、权威版本和故障恢复要求划界。若约定 MySQL 保存持久消息账本，Redis 可缓存热点视图，但要说明写入确认、失效、失败补偿和恢复方式。模型本轮使用的上下文是从可信状态中挑选的工作集；页面展示缓存与模型读取路径须分别说明。不能仅因用了 Redis 就认定它只负责展示，也不能默认等会话结束再回写就可靠。</p>

<p>教学例子（非原项目实现）：消息已在页面出现，不代表它已经完成持久提交；服务崩溃后能否恢复，要由写入协议证明。</p>

技术核对：[Microsoft：Cache-Aside 模式](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)、[Redis：持久化选项](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)。

知识导航：[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Redis是不是缓存，结束同步回MySQL？</summary>
<p>关联知识点待核实。</p>
</details>

若MySQL是权威会话记录，通常在消息生成/确认等节点可靠落库，Redis提供短期视图或缓存，不能仅靠会话结束回写，否则中断会丢；真实项目语义需本人说明。

<details data-binding-status="pending_semantic_verification">
<summary>（4）Redis不供模型读，只用于页面展示缓存？</summary>
<p>关联知识点待核实。</p>
</details>

原问是确认实际职责。界面缓存与模型上下文视图可独立，模型读应由授权服务按状态/版本筛选，不能默认Redis一定只给页面；原帖缺具体实现。

<details data-binding-status="pending_semantic_verification">
<summary>（5）为何评测集Recall只到XX？</summary>
<p>关联知识点待核实。</p>
</details>

数值被遮蔽，不评判高低；先明确Recall@K是相关文档/证据覆盖、标注完整性及K，按解析切块、候选检索/权限及排序定位漏召。

<details data-knowledge-key="rag-evaluation">
<summary>（6）RAG整体指标怎样算好？</summary>
</details>

<p>先固定任务、相关证据标注和 K，再用 Recall@K 检查应有证据进入前 K 个候选的程度，并另外看排序质量。生成端检查事实正确性、对证据的忠实度、关键事实覆盖和引用支持；端到端还要看任务完成、安全、延迟与成本。召回好不代表模型正确使用了证据，一个总分也不能说明失败发生在哪一层。</p>

<p>教学例子（非原项目实测）：相关文档都被召回，但回答把“部分客户可用”改成“所有客户默认可用”，检索召回仍可能合格，生成正确性和证据忠实度却不合格。</p>

技术核对：[RAGAS 原论文：分开评估检索与生成](https://aclanthology.org/2024.eacl-demo.16/)。

知识导航：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-knowledge-key="rag-testing">
<summary>（7）评测题已知像开卷考试，整体回答质量如何评？</summary>
</details>

<p>把已见题用于开发与稳定回归，另保留未参与调优且代表目标任务的留出集；检查来源、时间与近重复，避免相近题跨集合泄漏。固定语料、索引、模型和提示词版本，按可核查事实、证据支持和任务要求评分，再人工抽样复核。已见题得分高只能说明该集合上的表现，不能单独证明对新问题的泛化质量。</p>

<p>教学例子（非原项目评测集）：同一段文档改写出的两道题分别进入调优集和测试集，仍可能泄漏；应先识别共同来源和近重复，再决定分组。</p>

技术核对：[Google：开发、验证与独立测试集](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)。

知识导航：[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）这些与整体评测质量关系？</summary>
<p>关联知识点待核实。</p>
</details>

检索覆盖/排序决定可用证据，生成正确/忠实与拒答测最终结果；工具/权限、真实用户任务及成本也独立，不因检索高分假定全部回答正确。

<details data-binding-status="pending_semantic_verification">
<summary>（9）使用LLM写代码心得？</summary>
<p>关联知识点待核实。</p>
</details>

用真实开发任务明确需求与约束、验证改动、实际测试和审查，不能让模型未经许可执行或代编经验。

<details data-binding-status="pending_semantic_verification">
<summary>（10）Java底层和中间件印象深的点？</summary>
<p>关联知识点待核实。</p>
</details>

选本人实际用过的机制与反例，如线程安全、数据库索引/事务、消息幂等，按真实问题说明，不猜其具体经历。

<details data-binding-status="pending_semantic_verification">
<summary>（11）两个中间件可做同一件事如何取舍？</summary>
<p>关联知识点待核实。</p>
</details>

比较业务合同、一致性和失败语义、资源成本、团队/生态、延迟与实际测试，列迁移与运维成本，不只看吞吐宣传。

<details data-binding-status="pending_semantic_verification">
<summary>（12）最快何时来实习？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实安排。

<details data-binding-status="pending_semantic_verification">
<summary>（13）还面过哪些公司？</summary>
<p>关联知识点待核实。</p>
</details>

只按本人愿分享的真实信息。

<details data-binding-status="pending_semantic_verification">
<summary>（14）怎么看不同新兴行业及大厂？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实职业目标、团队工作和长期学习机会，不把行业标签当绝对判断。

<details data-binding-status="pending_semantic_verification">
<summary>（15）若都有机会如何选？</summary>
<p>关联知识点待核实。</p>
</details>

据个人真实价值优先级、岗位职责、成长与条件比较，不替作者决定。

## 其他环节

候选人自述没有手撕、约30分钟，约1小时收到二面邀请；是否HR面未认证。

