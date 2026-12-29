### 华为 AI 训推实习一面：模型评估、Agent 架构与记忆

作者自述参加华为 ICTBG 云软件研发相关实习面试，标题所述方向为 AI Infra、AI 训推系统。原文记5月19日一面后紧接二面，没有注明年份；本页仅选一面的三组技术问题。

以下经历及部门信息未经独立核验。短答与例子由编辑补充，用于学习，不代表作者的现场作答或原项目实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

说真实方向、职责及可验收结果。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面｜微调Qwen训练有什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

按真实失败如数据质量、loss异常、显存、泛化或梯度问题分析；原帖没有实际案例，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（3）一面｜训练参数如何设置及含义？</summary>
<p>关联知识点待核实。</p>
</details>

学习率影响步长、batch/梯度累积影响有效批与显存，序列长度影响任务/资源，epochs/steps和warmup影响训练进程；按模型/数据及实测评估，不能填原实际参数。

<details data-knowledge-key="llm-model-selection">
<summary>（4）一面｜怎样评估模型？</summary>
</details>

<p>先按目标任务定义输入、输出和失败条件，使用未参与训练与调参的评测数据，在可比配置下与基线比较。质量指标应匹配任务，并结合困难与风险切片、人工复核、延迟和成本；记录模型、数据、提示及工具版本。训练损失下降不能单独证明业务效果改善。</p>

<p>教学示例（非原面试实现）：若目标是提取工单字段，可分别检查字段正确性、输出结构和关键事实遗漏；不能只因训练集上的分数提高，就宣称未见工单也获得同样提升。</p>

知识导航：[模型能力评估与选型](../../../knowledge/llm/basics/llm-model-selection.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）一面｜在校论文专利。</summary>
<p>关联知识点待核实。</p>
</details>

据本人实际成果、贡献和证据，缺个人资料不补。

<details data-binding-status="pending_semantic_verification">
<summary>（6）一面｜QLoRA。</summary>
<p>关联知识点待核实。</p>
</details>

冻结低比特量化基座并训练LoRA增量，NF4、双重量化等降低存储，激活/优化器及硬件内核仍影响峰值；无通用节省比例。

<details data-knowledge-key="agent-architecture">
<summary>（7）一面｜Agent架构。</summary>
</details>

<p>模型与指令负责理解和提出决策，显式状态与记忆保存必要信息，受控工具连接外部环境，执行器串起观察、决策、行动和校验。权限、预算、超时与停止条件由应用落实；是否完成还要按业务结果验收，模型自报完成不能替代结果检查。</p>

<p>教学示例（非原面试实现）：查询助手先通过获授权的工具读取记录，再检查结果是否完整、是否属于当前用户；证据不足则澄清或停止，不因模型提出了某个工具名就直接执行。</p>

知识导航：[智能体架构与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面｜ReAct、CoT。</summary>
<p>关联知识点待核实。</p>
</details>

CoT指多步推理表示/引导，ReAct把推理/行动与真实工具观察交替组织，宿主负责权限和停止；不要求公开模型隐藏内部推理。

<details data-knowledge-key="agent-memory-architecture">
<summary>（9）一面｜记忆系统。</summary>
</details>

<p>区分当前模型工作集、可恢复运行状态和跨会话长期事实。长期记录保留主体、来源、有效期与版本；写入检查用途、质量和冲突，检索先做权限与有效期过滤，再按任务相关性选择少量内容。更新与删除要传播到相关索引，向量库只是可选检索组件。</p>

<p>教学示例（非原面试实现）：“本次使用英文”可只作用于当前会话，长期偏好需要另行确认；用户纠正旧事实后，应更新有效版本并避免继续召回已失效的记录。</p>

知识导航：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)

原文另记训练参数、QLoRA、GPU 等话题，并仅列出 ReAct、CoT 等关键词，未披露完整问法与回答，本页不扩写成追问。未说明的训练配置、评测成绩和实际记忆实现均保持未知。

<details data-binding-status="pending_semantic_verification">
<summary>（10）一面｜了解GPU底层计算吗？</summary>
<p>关联知识点待核实。</p>
</details>

解释并行线程块/warp、计算与显存带宽、访存合并、矩阵算子以及调度，实际CUDA/设备优化以本人测试为证，原帖无具体问法。

<details data-binding-status="pending_semantic_verification">
<summary>（11）一面｜第一个没听懂的名词。</summary>
<p>关联知识点待核实。</p>
</details>

原作者明确未记录术语，不能推断题面。

<details data-binding-status="pending_semantic_verification">
<summary>（12）一面｜KV Cache。</summary>
<p>关联知识点待核实。</p>
</details>

保存历史Token各层K/V以复用前缀，增量生成仍需当前Q对已有K/V注意力；缓存容量与层、KV头、序列及并发、精度等相关。

<details data-binding-status="pending_semantic_verification">
<summary>（13）一面｜第二个没听懂的名词，有没有用过。</summary>
<p>关联知识点待核实。</p>
</details>

原词未知，不补实际术语或使用。

<details data-binding-status="pending_semantic_verification">
<summary>（14）一面手撕｜优先级任务调度。</summary>
<p>关联知识点待核实。</p>
</details>

先确认优先级规则、到达时间、是否抢占及同优先级顺序；若仅动态取最高优先级，可以堆保存优先级/到达序号/ID，入出O(log n)，不能猜完整题面。

<details data-binding-status="pending_semantic_verification">
<summary>（15）二面｜共享简历、自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实背景介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（16）二面｜岗位、优势及论文专利。</summary>
<p>关联知识点待核实。</p>
</details>

说真实岗位选择、能力证据、本人贡献，原文无实际答案。

<details data-binding-status="pending_semantic_verification">
<summary>（17）二面｜为何学校转变及美赛经历。</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实经历答，不代填个人原因。

<details data-binding-status="pending_semantic_verification">
<summary>（18）二面｜说说华为价值观。</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实了解和公开官方资料及实例回答，不编具体内部要求。

<details data-binding-status="pending_semantic_verification">
<summary>（19）二面｜实习期待。</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实目标、学习/工作与交付期望说明。

<details data-binding-status="pending_semantic_verification">
<summary>（20）二面｜其他忘记的聊天问题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖明确忘记，不补。

## 其他环节

原自述一二面同日、后对接称审批困难，不据此推断正式录用。

