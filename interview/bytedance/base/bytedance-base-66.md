### 字节 TikTok Shop 质量方向一面：LLM Judge 与测试集覆盖

标题注明字节 TikTok Shop、AI Agent 开发工程师质量方向、一面；作者自述时长 40 多分钟。面试日期未给出，不能用发帖日代替。反问关于团队未来计划的回答只视为该次交流，不作为业务现状的外部认证。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

按作者可见的原题组记录，补全原 data structure、数据库和手写题；未公开具体题干的部分标注待核，作者可能后续补充，本页不猜题。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍、本科绩点排名与学业情况</summary>
<p>关联知识点待核实。</p>
</details>

<p>说明与岗位相关的真实学业和项目，成绩与排名如实表达，不替候选人填补未公开数字。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习做了什么内容？</summary>
<p>关联知识点待核实。</p>
</details>

<p>从真实工作目标、本人负责的任务、测试方法和可验证结果说明，不把团队整体产出当个人贡献。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（3）LLM Judge 的数据与输入怎样组织？</summary>
</details>

<p>先定义要评什么，再向评审器提供任务、候选产物、必要的可信证据和明确评分准则。数据应有授权、脱敏和版本记录，参考答案是否存在及其来源也要说明。输出包含分项判断和证据位置，并与人工或确定性判据校准；Judge 的分数本身不是真实正确性的证明。</p>
<p>教学例子：评估带引用的回答时同时给原问题、候选回答和获准证据，检查结论是否被证据支持；只给一段流畅回答让模型打总分，会漏掉事实错误。原项目具体输入格式没有公开。</p>

知识导航：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-knowledge-key="agent-benchmark">
<summary>（4）测试集为什么选这些数据，怎样说明覆盖范围？</summary>
</details>

<p>从目标任务分布抽样，同时保留关键失败、高影响与稀有边界切片，记录样本来源、去重、标注和版本。开发集与留出集分开，逐场景报告结果；任何有限测试集都不能保证覆盖所有未来情况。上线后用新失败补充回归，但保留未用于调优的评估数据。</p>
<p>教学例子：测试集只有正常中文请求，即使平均分高，也不能说明它覆盖缺字段、多语言或依赖失败；应先声明这些缺口，再为关键场景补独立样本。</p>

知识导航：[Agent Benchmark 的设计与解读](../../../knowledge/llm/production/agent-benchmark.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）实习最大的收获是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>用一件实际遇到的技术或协作难点说明变化，例如定位了哪类错误、怎样完善验证，不虚构具体结果。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（6）实习碰到了什么困难？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按问题、排查证据、方案取舍和验证讲述，也说明仍未解决的限制。原文未公开真实案例。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（7）本科学了哪些专业课？</summary>
<p>关联知识点待核实。</p>
</details>

<p>结合真实课程和项目说明已掌握的基础，不虚构成绩和课程。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（8）讲讲栈和队列、区别、应用场景。</summary>
<p>关联知识点待核实。</p>
</details>

<p>栈后进先出，用于撤销和深度优先搜索；队列先进先出，用于任务排队和BFS。两者是抽象数据类型，具体复杂度取决于实现。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（9）如何用两个栈模拟队列，进队出队时间复杂度？</summary>
<p>关联知识点待核实。</p>
</details>

<p>入队压入 in 栈；出队时若 out 空，将 in 逐个弹入 out，再弹出 out 的顶部。每元素最多移动一次，入队O(1)、出队最坏O(n)、均摊O(1)。空队列应明确异常或返回约定。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（10）树的遍历方式有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

<p>二叉树深度优先有前序根左右、中序左根右、后序左右根；广度优先按层使用队列。访问 n 个节点时间O(n)，递归栈O(h)，BFS队列最坏O(n)。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（11）什么是二叉树、平衡二叉树、完全二叉树、排序二叉树？</summary>
<p>关联知识点待核实。</p>
</details>

<p>二叉树每个节点最多两个子节点；平衡二叉树需先约定定义，如AVL每节点左右子树高度差不超过1；完全二叉树除最后一层外填满且末层左对齐；BST 的左右子树满足其排序键不变量，重复键规则需明确。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（12）知道哪两个遍历序列能还原一颗二叉树？</summary>
<p>关联知识点待核实。</p>
</details>

<p>节点可区分时，前序+中序或后序+中序可唯一重建；前序+后序一般不唯一，只有附加结构约束时才可能唯一。若值重复且无唯一节点ID，也不保证唯一。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（13）有没有接触过分布式？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实说明具体系统与本人职责；能解释一致性、网络故障、幂等和观测等实际问题比只列框架更有价值。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（14）数据库索引是什么、作用？</summary>
<p>关联知识点待核实。</p>
</details>

<p>索引用额外的数据结构帮助定位或按序扫描记录，减少不必要的访问。InnoDB 常用 B+ 树，也要承担维护空间及写放大；实际使用看执行计划与成本。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（15）哪些情况适合引入索引、哪些不合适？</summary>
<p>关联知识点待核实。</p>
</details>

<p>常见高频过滤、连接、排序或覆盖的查询可考虑索引；低选择性并不必然不适合，但收益不足、频繁写或很小表时可能不值得。依据实际执行计划、扫描量和写入成本判断。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（16）手撕：接雨水（原文没有完整题面或题号）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>若指一维高度数组，双指针维护左右最高边界，从较低的一侧推进并累积其差值，时间O(n)、额外O(1)。原文没有题号或输入维度，若是二维接雨水则需另用最低边界堆等方法，不能当成确定原题。</p>

候选人反问：当前组内业务有哪些 Agent 场景？质量方向岗位的测试工作体现在哪？原文记录未来可能推进智能化和 AI 代码质量评估，仅是该场交流信息，不当作已上线业务或招聘承诺。
