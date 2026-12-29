问题选自作者自述的美团 Keeta 智能客服方向 Agent 开发一面记录。页面发表于北京时间2026-04-28，面试绝对日期未披露。以下短答用于备面教学，不代表作者当场作答。按原帖各组公开场景记录；未核实的 LM-VK 简称与 Claude Code 内部机制不复原，面试官关于订单与 Skill 的转述不作为当前公司业务架构的事实。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目深挖｜主Agent循环。</summary>
<p>关联知识点待核实。</p>
</details>

目标、状态与工具观察驱动有界行动循环，权限/参数检查，任务完成依据真实产物与后置状态，超时/预算是非完成停止出口。

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目深挖｜Mem0记忆系统。</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际版本和使用路径讲候选提取、来源、用户作用域、冲突/更新/删除与检索；Mem0具体内部实现以版本官方证据核，不能概括全部部署。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目深挖｜RAG实现细节。</summary>
<p>关联知识点待核实。</p>
</details>

解析切片、Embedding/词法索引、权限过滤、多路召回和重排、证据上下文与引用验证；具体项目配置按本人事实。

<details data-binding-status="pending_semantic_verification">
<summary>（4）项目深挖｜幻觉控制。</summary>
<p>关联知识点待核实。</p>
</details>

输入/证据质量、工具callID与结果、生成逐声明绑定和独立校验，缺证据澄清/收窄/拒答，真实评测分阶段定位，不承诺零幻觉。

<details data-knowledge-key="rag-routing">
<summary>（5）技术视野｜Agentic RAG或LM-VK（原帖称主动式RAG）及与现有方案区别？</summary>
</details>

先画出自己真实流程中谁决定何时检索、查什么和何时停止。Agentic RAG 通常让模型在推理中按需选择检索工具与步骤；预先检索再生成则更容易限定调用次数。动态检索仍需权限、预算、证据检查和终止条件，应比较任务成功率、延迟与成本。原帖没有说明作者现有架构，不能直接断言它就是固定流水线，也不展开未核实的 LM-VK。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（6）智能客服场景｜外卖平台B商户/C用户/D骑手用RAG还是其他方式？</summary>
</details>

一种教学设计是先澄清意图和授权：稳定规则从有版本与来源的知识库取证，订单、券资格或派单状态查受控业务接口；赔付、改地址等写操作由业务规则校验，必要时确认用户，再按幂等标识执行并核对结果。模型可提出路由或结构化方案，不能自行放宽权限或跳过校验。不能仅按“订单/非订单”决定是否用 RAG，也不把此方案说成美团现有实现。

<details data-binding-status="pending_semantic_verification">
<summary>（7）训练项目｜医疗大模型SFT+DPO介绍与训练目标。</summary>
<p>关联知识点待核实。</p>
</details>

按真实模型、数据来源与授权、目标行为和评测回答；医疗内容需来源及明确非临床自动诊断边界，不从训练项目推断真实临床部署。

<details data-knowledge-key="llm-training-overview">
<summary>（8）训练项目｜SFT数据构建。</summary>
</details>

先把目标行为写清，再构造输入与理想输出示范，统一格式和标注准则，核对数据来源、允许用途及敏感信息。覆盖正常、困难和边界样例，去重并按来源或近似内容分组划分训练与保留评价集，避免同一材料的改写跨集合泄漏。记录数据与处理版本，抽样复核。这是通用教学流程；原帖没有披露作者的数据规模、配方或实验结果。

<details data-knowledge-key="llm-rlhf-dpo">
<summary>（9）训练项目｜DPO chosen/reject怎样生成，问题？</summary>
</details>

对同一输入准备可比较的候选回答，依明确指南标出相对更优的 chosen 与较差的 rejected，并保存来源和判断理由；没有可靠偏好时保留待审，不强行排序。抽查事实错误、长度偏好、近重复、标签反转及覆盖不足，避免只让模型学会表面格式。chosen 不等于完美答案，模型评审也需要独立校准；不能据此编造作者的标注方式或改进幅度。

<details data-knowledge-key="llm-training-overview">
<summary>（10）训练项目｜评测方法及局限？</summary>
</details>

先说明目标行为、样本范围和未参与训练的保留集，再用一致条件比较基线与改进模型。把可规则检查的格式或字段、需要事实核验的回答，以及主观偏好分别评价，报告主要失败类型和分组结果。局限可能来自样本不代表真实任务、评分器偏差或数据泄漏；自动高分不能证明真实业务效果。原帖未给出具体指标与实验，不补造分数或医疗有效性结论。

<details data-binding-status="pending_semantic_verification">
<summary>（11）训练项目｜与上面Agent项目关系及为何都做？</summary>
<p>关联知识点待核实。</p>
</details>

模型后训练改善任务行为/偏好，Agent运行时组织证据/工具与授权；衡量各自价值需要同一任务基线及消融，原帖未给实际业务关系。

<details data-binding-status="pending_semantic_verification">
<summary>（12）工具经历｜用Claude Code开发Agent心得及问题？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际工具版本与任务流程，说明提示/工具限制、审查差异、真实测试、失败恢复，不编体验。

<details data-binding-status="pending_semantic_verification">
<summary>（13）工具经历｜Claude Code底层记忆原理了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

原文未给产品版本；应以相应官方资料区分项目/用户规则与上下文管理、持久化记忆及宿主实际加载方式，不猜闭源实现。

<details data-knowledge-key="algorithm-linked-list">
<summary>（14）算法｜删除链表倒数第k节点。</summary>
</details>

先声明教学假设：无环单链表，k 从1开始且1≤k≤链表长度。设置指向头节点的哑节点，快慢指针都从它出发；快指针先走 k+1 步，再让两者同速前进，直到快指针为空。慢指针此时指向待删节点的前驱，绕过该节点并返回哑节点的 next，时间 O(n)、额外空间 O(1)。空表或非法 k 的处理须另行约定；这些条件与完整解法不是原作者已完成代码或通过测试的证明。

## 其他环节

原帖转述面试官将非订单类知识与复杂订单流程区分，非当前官方架构事实；作者自述手撕思路正确未完整写代码。

