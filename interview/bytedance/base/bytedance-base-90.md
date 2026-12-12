原帖自述为 2026 年 10 月字节火山引擎后端秋招一面，发布于 12 月。以下短答是依据题目整理的备考思路，不代表当事人的实际回答；未公开的项目实现、开发语言、地点与转正情况不代填。

<details data-binding-status="pending_semantic_verification"><summary>（1）自我介绍</summary><p>关联知识点待核实。</p></details>
<p>原帖没有记录具体自我介绍内容。准备时可按教育经历、相关项目与岗位匹配度组织真实经历，不代写候选人的个人信息。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）还在腾讯吗？base 地有要求吗？有实习转正吗？</summary><p>关联知识点待核实。</p></details>
<p>这是在职状态、工作地点与转正情况的个人沟通环节，应按本人真实情况回答；原帖没有给出回答，不补写。</p>

<details data-knowledge-key="ddd-domain-modeling"><summary>（3）讲讲你对 ddd 的理解？</summary></details>
<p>DDD 从业务语言和规则出发建立模型，用限界上下文说明术语在哪个范围内成立，再由实体、值对象与聚合表达身份和不变量。应用层编排用例，领域层守住规则，基础设施实现存储与外部适配；是否采用复杂领域模型应取决于业务复杂度，不能只换一套类名。</p>

<details data-knowledge-key="ddd-domain-modeling"><summary>（4）具体业务域是怎么划分的，可以举一个例子吗？</summary></details>
<p>先梳理业务活动、共同语言和必须一致的规则，再找模型含义不同或变化节奏不同的边界。例如订单负责下单及价格规则，支付负责收款状态，库存负责占用与释放，边界间通过明确合同协作。这是教学示例；实际划分需结合业务访谈验证，不能声称原项目就是这样设计。</p>

<details data-knowledge-key="ddd-domain-modeling"><summary>（5）架构是怎么样的？关系表应该怎么划分，比如用户订单关系表？</summary></details>
<p>先明确用户与订单在各自上下文中的职责、身份和一致性要求，再设计表及访问方式。订单可通过用户标识建立关联，不能因有关联就把用户和全部订单塞进同一聚合；应用层协调用例，领域层维护规则，存储适配落到表结构。跨边界的更新需要显式一致性方案，原帖未披露的表名和字段不补写。</p>

<details data-knowledge-key="multi-agent"><summary>（6）讲讲多 Agent 框架的设计与协作方式。</summary></details>
<p>多 Agent 将任务交给职责和上下文不同的执行单元，由编排者分发并汇总。先明确输入输出合同、共享状态所有者、权限预算与退出协议；只有分工能提高成功率或并行效率时再拆分，并与单 Agent 基线比较。</p>

<details data-knowledge-key="build-agent-framework"><summary>（7）设计 Agent 时需要注意哪些问题？</summary></details>
<p>先定义任务成功条件和边界，再设计模型与工具循环、参数合同、权限检查、状态恢复、上下文管理及可观察性。设置步数、时间和费用预算，区分完成、失败、取消与耗尽；外部副作用还要考虑幂等和验收。</p>

<details data-knowledge-key="build-agent-framework"><summary>（8）讲讲 Eino 框架。</summary></details>
<p>Eino 是 Go 的大模型应用开发框架，可把它分为能力组件与编排两层：模型、模板、检索、工具等组件提供能力，Chain/Graph 决定连接及执行方式。应用仍需明确权限、状态、预算和成功条件。</p>

<details data-knowledge-key="build-agent-framework"><summary>（9）Eino 有哪些核心组件？</summary></details>
<p>常见组件包括 ChatModel、ChatTemplate、文档 Loader/Transformer、Embedding、Indexer、Retriever、Tool/ToolsNode 和自定义 Lambda；分别承担模型交互、模板、资料处理、检索链路、工具执行和自定义逻辑。组件清单不是固定执行顺序。</p>

<details data-knowledge-key="build-agent-framework"><summary>（10）Eino 的 Chain 与 Graph 有什么区别？项目中如何选用？</summary></details>
<p>Graph 显式组织节点和边，支持分支、并行与循环；Chain 是其便捷封装，也能分支和并行，但不支持环。已知的检索或分支流程可先用 Chain；需要模型与工具反复决策的回路可选 Graph，并设置终止预算。原文没有实际选型答案，不能代填项目用了哪一种。</p>

<details data-knowledge-key="build-agent-framework"><summary>（11）了解 Eino 的哪些回调钩子？</summary></details>
<p>常用回调为 OnStart、OnEnd、OnError、OnStartWithStreamInput 和 OnEndWithStreamOutput，用于追踪调用阶段、结果与错误。输出流返回不代表全部消费成功；流中途错误由读取器报告，回调得到的流副本必须关闭。观测钩子不能代替工具鉴权和业务验收。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）实习 Agent 项目追问</summary><p>关联知识点待核实。</p></details>
<p>原帖只说明追问了实习 Agent 项目，未列具体问题、架构和回答。保留这个环节，待有明确题目后再关联知识，不替原项目补功能或指标。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）对开发语言的了解？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有说明具体语言和追问方向，无法确定要考察类型系统、并发还是运行时。保留原题，具体知识关联待题意补全。</p>

<details data-knowledge-key="algorithm-heap"><summary>（14）算法：找到第 k 大的数？要求堆的实现</summary></details>
<p>先确认重复值是否分别占位、k 的合法范围和输入约束。若按重复值分别计数且 1≤k≤n，可维护至多 k 项的最小堆：未满就入堆，满后只在新数大于堆顶时替换并下沉，最终堆顶是第 k 大。实现需写出数组父子索引、上浮和下沉；k≥2 时扫描为 O(n log k)、空间 O(k)，k=1 可直接线性求最大值。</p>

<details data-knowledge-key="garbage-collection"><summary>（15）讲讲内存泄漏的解决？解决后怎么复测？</summary></details>
<p>先固定复现操作与负载，区分短暂分配峰值、缓存预热和持续保留；结合所用运行时的内存剖析或快照，沿保留路径定位业务已不需要却仍被引用的对象，并检查监听、缓存、连接等生命周期。修复后在相同条件下重复操作，比较稳定阶段的存活量与引用链，同时验证资源关闭及功能回归；一次内存下降不能独立证明泄漏消失。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）反问</summary><p>关联知识点待核实。</p></details>
<p>原帖没有公开反问内容。可围绕岗位职责、团队协作和培养方式提出与自己选择有关的问题，不把这些备考建议当成当事人的实际反问。</p>
