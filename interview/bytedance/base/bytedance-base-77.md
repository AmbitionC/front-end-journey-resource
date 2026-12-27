## 自我介绍与项目深挖

这份字节跳动后端 Agent 二面记录发表于 2026 年 11 月 4 日，未注明面试日期。原文分 7 组提问和 3 组反问，缓存手写题写了代码，现场没有运行。文中注明“记录”的部分来自当事人转述，其余是编辑整理的练习思路。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍（只记了这个环节）</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用一段实际经历开场，先交代要处理什么任务，再点明自己负责的模块。挑一个真正做过的取舍，说明当时依据什么作决定，方便接下来展开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目解决了什么问题？方案是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先讲原来的做法在哪一步卡住了，再用一条真实输入说明新方案怎样得到输出。最后交代用什么结果判断问题解决了，哪些情况还做不到。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目用什么框架做的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里说没用框架，用 Python 写。讲实现时可以接着说清谁管理调用顺序、谁保存状态，哪些地方用了现成依赖。没用 Agent 框架也可以调用第三方库。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）工作流里的 Agent 节点具体做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以围绕节点能决定什么来讲。比如工作流给定任务和允许的工具，节点选择下一步并返回参数，外层检查权限和参数后再执行。哪些步骤固定、哪些交给模型，要对照实际代码说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）Agent 有哪些工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里列了检索和聚类。检索按查询找候选材料，聚类按相似性把材料分组。要讲清它们怎样配合，还得说明各自接收什么、返回什么，以及谁决定何时调用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）文本聚类怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里的做法是先把文本编码成向量，再运行聚类算法。具体实现要让向量表示和距离度量相匹配，再按算法选择簇数或阈值。最后回看每组的代表文本和边界样本，检查分在一起的内容是否真属同一类。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么不把检索结果直接作为上下文给模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录只提到当时能用的模型有限制，没说具体受限在哪里。要解释这个选择，可以让同一个模型分别读全部候选和分组后挑出的材料，对比关键信息有没有丢、答案是否更准，以及多花了多少时间。</p>

## 带过期时间的缓存

<details data-binding-status="pending_semantic_verification">
<summary>（8）手写带 TTL 的 LRU（LC 146 变体），先讲思路、写伪代码，再写真代码。</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录提到哈希表、链表和过期时间。假设写入时定期限、读不续期，就用哈希表定位节点，到期先删，命中才移到双链表头。写入时先清过期项，插入后仍超容量再淘汰链尾。最近用过的也可能先过期，只查尾节点会漏。</p>

## 候选人反问与面试官反馈

<details data-binding-status="pending_semantic_verification">
<summary>（9）入职后主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>据记录，对方提到了图片和视频生成的基础设施，也提到用这些能力开发营销、短剧等上层应用。两类工作的具体分工没有展开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）岗位写的是后端 Agent，实际偏传统后端还是偏 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>据记录，两类工作都会涉及。营销任务里会用到 Agent，有些环节也会用工作流直接调用模型，怎么选取决于业务场景。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）这次面试有哪些地方可以改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>据记录，反馈集中在做决定前有没有认真分析备选方案。遇到没有成熟做法可照搬的任务，对方看重调研和通过实验验证判断的能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）面试官回问，项目里有没有认真比较过两种方案的优劣再做决定？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选同一批任务，保持模型和评判标准不变，对比两种方案的正确率、延迟和成本。再挑一个两边结果不同的任务解释原因。如果当时只做过调研，就讲已有依据和还没验证的判断。</p>

## 按题号查阅的补充资料

第 3 题　<a href="../../../knowledge/llm/agent/build-agent-framework.md">延伸阅读</a>

第 4 题　<a href="../../../knowledge/llm/agent/agent-deterministic-workflow.md">延伸阅读</a> · [Anthropic：Workflow、Agent 与框架选择的基本区别](https://www.anthropic.com/engineering/building-effective-agents)

第 5 题　<a href="../../../knowledge/llm/agent/agent-tool-selection.md">延伸阅读</a>

第 6 题　<a href="../../../knowledge/llm/rag/embedding-basics.md">延伸阅读</a> · [Sentence-Transformers：文本向量聚类的不同路径](https://www.sbert.net/examples/sentence_transformer/applications/clustering/README.html)

第 8 题　<a href="../../../knowledge/cs/algorithm/algorithm-linked-list.md">延伸阅读</a>

第 10 题　[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)
