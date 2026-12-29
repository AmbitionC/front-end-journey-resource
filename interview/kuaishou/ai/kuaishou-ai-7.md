### 快手 AI 应用服务端日常实习一面：协作、上下文与评测

公司：快手；岗位：AI 应用服务端开发实习生；招聘场景：日常实习；轮次：一面。面试日期未给；原文提到二面邀约后主动拒绝，不算实际二面。

根据候选人公开自述选录技术问题，经历未获外部认证。原帖未提供完整现场答案；下方短答与例子均为编辑补充，不代表作者实际作答、项目实现或企业标准答案。按原帖分组记录19个面试官提问；候选人反问另记。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）开场｜请自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

围绕真实岗位相关经历、职责及验证结果，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（2）开场｜从零到一负责的风控Agent解决什么核心问题？</summary>
<p>关联知识点待核实。</p>
</details>

以实际业务原流程、风险判断/证据、本人能力边界与真实验收说明，不据题目推断项目已上线或决策权。

<details data-binding-status="pending_semantic_verification">
<summary>（3）开场｜归因场景有多 Agent 编排吗，拓扑是什么？</summary>
<p>关联知识点待核实。</p>
</details>

根据真实依赖说明串行、并行、监督者或动态分支，解释为何高于单Agent基线，权限和结果需验证；原帖未披露拓扑。

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（4）Agent架构｜多个Agent之间传递上下文与执行结果？</summary>
</details>

把目标、输入、约束、必要事实和期望输出写成明确的任务合同，再传递结果及可追溯引用。共享状态要有所有者和版本，子Agent不应任意覆盖全局事实。图内调用可以显式映射状态字段；跨进程时再增加序列化、认证、消息关联和去重，不能把转发整段聊天当作状态同步。

教学例子：B依赖A输出的风险事件列表，编排层先检查列表格式、数据版本和来源，再作为B的输入；若A失败或只返回一段泛泛总结，B不应继续假定结果有效。

知识阅读：[多智能体消息、协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)。

<details data-knowledge-key="prompt-context-compression">
<summary>（5）Agent架构｜长链路的上下文膨胀？</summary>
</details>

先为任务约束、当前问题和输出预留预算，再按相关性读取证据。把历史维护为带来源的结构化任务状态，冗长工具输出保存在外部、按需取片段；必要时删除重复内容、抽取或摘要。保留否定条件、数字、版本和未完成事项，压缩后验证关键信息及任务结果，不能只看长度变短。

教学例子：几十次工具调用产生大量日志，窗口里保留定位问题所需的错误、结论、文件位置与未决项，完整日志用引用回查；若摘要丢掉“不可修改线上数据”，应回读并修正，而不是继续执行。

知识阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="agent-memory-architecture">
<summary>（6）Agent架构｜Memory如何设计？</summary>
</details>

先按用途区分当前任务状态和需要跨任务保存的记忆，再确定写入、检索、更新、过期及删除规则。短期状态要满足恢复需求；长期事实保留来源、时间和适用对象，只有授权且经过必要校验的信息才写入。查询先按用户、租户、权限和时效过滤，再选结构化或语义检索，向量库并非必选。

教学例子：用户纠正了某项偏好，系统把旧值标为失效，检索只返回当前可用事实；不能把新旧两句同时当成有效偏好，也不能跨用户召回相似但无权访问的内容。

知识阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

知识导航：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)。

<details data-knowledge-key="agent-eval-framework">
<summary>（7）Agent架构｜最终如何评测？</summary>
</details>

先把用例的输入、初始环境、允许动作和成功判据固定下来，再同时检查实际结果与执行轨迹。确定性要求用程序或测试验收，开放质量可用经过人工校准的评分；越权等硬约束单列，不用平均文案分掩盖。比较版本时保持环境和预算可比，报告失败切片、重复运行表现、延迟及每个成功任务成本。

教学例子：任务要求生成只读分析报告，验收要读取实际报告、核对数据与引用，并检查轨迹中没有写业务数据；回复里出现“已完成”或工具HTTP返回成功都不能单独作为通过。

知识阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）Agent架构｜上线后业务指标、Token、耗时、调度等优化？</summary>
<p>关联知识点待核实。</p>
</details>

固定业务定义和任务集，比较业务成功、合规风险、实际端到端延迟/token成本与排队，定位瓶颈后逐项改并用留出样本回归；原帖无数字。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Agent架构｜是否用RAG，切片和Embedding了解多少？</summary>
<p>关联知识点待核实。</p>
</details>

按结构/语义切片，保标题、来源和位置；Embedding以模型度量做召回，召回/重排和答案分别评测；说明真实用法，未做的明确。

<details data-binding-status="pending_semantic_verification">
<summary>（10）Agent架构｜做过模型训练相关工作？</summary>
<p>关联知识点待核实。</p>
</details>

根据实际参与的SFT、偏好/奖励、数据处理或评估环节回答，不把Prompt配置说成训练。

<details data-binding-status="pending_semantic_verification">
<summary>（11）后端｜风控管理平台与处罚中心属于后端项目吗？</summary>
<p>关联知识点待核实。</p>
</details>

说明实际接口、数据状态、用户流程、本人模块和协作，不能只凭名字判定。

<details data-binding-status="pending_semantic_verification">
<summary>（12）后端｜已有系统还是新建系统？</summary>
<p>关联知识点待核实。</p>
</details>

区分已存在基础、复用组件及本人新增，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（13）后端｜独立开发吗，承担什么角色？</summary>
<p>关联知识点待核实。</p>
</details>

明确个人职责、团队复用和实际贡献，未公开不猜。

<details data-binding-status="pending_semantic_verification">
<summary>（14）后端｜挑战以及学到了哪些新内容？</summary>
<p>关联知识点待核实。</p>
</details>

用实际技术问题、约束、选择、验证结果讲清。

<details data-binding-status="pending_semantic_verification">
<summary>（15）Redis｜数据倾斜原因，节点QPS或负载不均？</summary>
<p>关联知识点待核实。</p>
</details>

键空间/大小分布、分片策略与热点访问造成负载不均；看节点/槽位/键的QPS、大小、延迟与连接，按具体数据调分片或缓存策略。

<details data-binding-status="pending_semantic_verification">
<summary>（16）Redis｜大 Key 和热点 Key 的影响与处理？</summary>
<p>关联知识点待核实。</p>
</details>

大键导致操作和迁移/删除阻塞、内存网络开销；热点键集中QPS。用拆分、非阻塞删除（适用版本）、限流/本地缓存或副本读等具体方案，评估一致性和权限。

<details data-binding-status="pending_semantic_verification">
<summary>（17）RocketMQ｜重复消费如何处理？</summary>
<p>关联知识点待核实。</p>
</details>

消费端用稳定业务ID、数据库唯一约束/事务实现幂等，写业务结果与去重状态原子协调；ACK丢失可重投，不依赖消息ID保证业务只做一次。

<details data-binding-status="pending_semantic_verification">
<summary>（18）RocketMQ｜消息堆积怎样快速处理？</summary>
<p>关联知识点待核实。</p>
</details>

看入口与消费速率、积压龄、分区/队列、失败重试与依赖延迟。先止血限流并修慢/坏消息，再按业务允许并发扩容、回放和对账，不直接删除消息。

<details data-binding-status="pending_semantic_verification">
<summary>（19）算法｜两数之和。</summary>
<p>关联知识点待核实。</p>
</details>

原题只记题名；以返回两下标、恰有一解为常规教学约定，单次遍历查哈希中 target-x，再记录x及下标，可O(n)期望、O(n)空间，先查后存避免同元素重复。

## 其他环节

候选人询问团队具体业务与工作 Base；自述收到二面邀约后拒绝，不能算二面已面。

