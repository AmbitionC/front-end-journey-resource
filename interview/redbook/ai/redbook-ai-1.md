## 实习项目与技术选型

这场小红书 Agent 开发一面在 8 月 9 日，记录里没写年份。面试官先追问实习项目，接着聊 Agent 的执行和协作，后面还有后端基础与广告投放场景题。下面的短答是口述练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）简单介绍一下自己的经历，以及之前参与过的 AI Agent 工作。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从自己最熟悉的一个任务切入，说清原来谁在做、Agent 接手了哪一段。再挑一个亲手改过的环节，说说自己怎样判断改动有没有用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习中主要关注哪些业务指标？它们怎么影响产品或技术优化方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说业务希望用户完成什么，再挑能反映结果的指标。比如工单响应更快了，重复求助却增加，就得回看哪些问题没有真正解决，再决定先改检索还是转人工的条件。业务效果还可看转化率、任务成功率，系统质量要看人工接管率、P95 延迟和单位任务成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）介绍实习项目的业务背景、上下游流程和你负责的部分。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿着一条真实请求讲。上游为什么发来这个请求，自己的模块拿到什么、交给下游什么，处理失败由谁接手。最后点明自己能独立决定的部分和需要别人配合的部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）项目里的 Agent 主要用在哪些场景？为什么选 Agent，不用传统流程？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个下一步取决于中间结果的场景来讲。比如排查数据异常时，要看第一轮查询发现了什么，再决定查哪个维度。假如每次都按固定顺序查同样的表，写成普通流程更好验证，成本也容易控制。生产上也可用显式工作流约束主路径与权限，只让 Agent 负责语义判断节点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）开发 Agent 用过哪些技术框架？整体代码架构怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先报实际用过的框架和版本，再从一条请求讲它负责哪些工作。比如编排层维护任务状态，模型适配层处理请求和响应，工具层检查参数与权限。哪部分是框架提供的、哪部分自己写的，要分开讲。对照状态模型、规划循环、工具协议、记忆、沙箱、恢复和可观测接口，而不只数支持的工具。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）OpenManus 采用什么框架实现？你怎么理解它的整体设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>具体框架要对照所用版本的依赖和入口代码确认，记录里没给版本。我会从入口跟一次任务，看谁维护状态、谁选工具、结果怎么回到下一轮，再据此说明任务循环和工具适配各由谁实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）怎么理解 Harness？它为什么能提高 Agent 做复杂任务的能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Harness 可以理解成模型外面负责组织执行的那层程序。它给模型准备当前步骤需要的材料，限制能用哪些工具，再用测试或规则检查结果。长任务如果还保存了可靠的进度，中断后就能接着做，不必从头猜上次做到了哪儿。</p>

## 协作、记忆和执行

<details data-knowledge-key="multi-agent">
<summary>（8）多 Agent 协同有哪些性能瓶颈？资源竞争和调用效率怎么解决？</summary>
</details>
<p>我会先把各分支的等待、执行和汇总时间分开看。大家争用同一个模型配额或连接池时，再加 Agent 可能只是排更久的队。可以合并重复查询，只并行没有依赖的分支，按下游容量限制在途调用。共享状态锁、重复上下文和串行汇总也可能是瓶颈；共享写要有幂等键与冲突策略，重试要有预算、退避和熔断。</p>

延伸阅读：[多智能体系统](../../../knowledge/llm/agent/multi-agent.md)

<details data-binding-status="pending_semantic_verification">
<summary>（9）实际怎么控制 Agent 的并发数量？有哪些限流或调度策略？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会用信号量限制同时执行的任务，用令牌桶控制单位时间内能进来多少请求。任务排队也设上限，再按租户分配配额，避免一个大任务挤占全部资源。队列满了就明确拒绝或降级。</p>

<details data-knowledge-key="agent-memory">
<summary>（10）短期和长期记忆分别怎么实现？底层存储和调用机制有什么区别？</summary>
</details>
<p>短期记忆围绕当前任务，最近消息和步骤状态可以按会话 ID 读写，必要时存检查点。长期记忆把已确认事实持久化，带主体、来源、时间、有效期、置信度和权限，写入去重与版本化。新任务按权限筛选，综合相关性、时效、重要性检索，冲突核对来源。两者都能落盘，区别在用途和复用范围。</p>

延伸阅读：[Agent Memory](../../../knowledge/llm/agent/agent-memory.md)

<details data-knowledge-key="agent-react">
<summary>（11）ReAct 的核心思想是什么？具体怎么执行？</summary>
</details>
<p>ReAct 让推理与行动交替进行。模型根据目标和已有观察选择下一步，程序检查权限、执行工具，再把结果作为新的观察交回去。目标满足就结束，反复没进展时要暂停或换方案。</p>

延伸阅读：[ReAct 推理行动循环](../../../knowledge/llm/agent/agent-react.md)

<details data-binding-status="pending_semantic_verification">
<summary>（12）Planner、Executor、Critic 各做什么？三者怎样配合？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Planner 把目标拆成步骤，写清依赖和完成条件。Executor 执行获准的动作，带回结果和证据。Critic 按条件指出哪些地方还不合格，交回去重做或调整计划。这三个角色可以是同一个系统里的不同模块。外层 Plan–Execute 可分解依赖，节点内部使用 ReAct，仍需最大轮次和预算。</p>

<details data-knowledge-key="agent-react">
<summary>（13）Critic 具体解决什么问题？为什么不直接用 ReAct？</summary>
</details>
<p>ReAct 能根据观察继续行动，但模型觉得完成了，交付物仍可能不合格。Critic 可以拿原始证据、测试或业务规则独立检查，找出缺口。如果结果已经能由程序可靠判定，直接用检查器就行，没必要再让一个模型复述结论。</p>

<details data-knowledge-key="agent-memory">
<summary>（14）Agent 的上下文怎么管理？太长时怎么拆分或压缩？</summary>
</details>
<p>把目标和硬约束固定下来，近期对话保留原话，已完成步骤压成带出处的摘要。独立子任务各取自己的材料，长结果只留引用，合并时核对关键数值和未完成项。被压缩掉的细节需要回读原文。</p>

## 后端基础和广告投放

<details data-binding-status="pending_semantic_verification">
<summary>（15）Redis 常见的数据结构有哪些？底层分别怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>String 能用整数或动态字符串 SDS 表示，List 常用 quicklist 把紧凑的数据块串起来。Hash 和 Set 都能用哈希表，小 Hash 可用 listpack，小的纯整数集合可用 intset。小型 ZSet 可用 listpack，大的常用字典查分数、跳表维持顺序。实际编码还取决于版本、数据和配置。Bitmap、HyperLogLog 和 Stream 分别用于位集合、近似去重计数和事件流。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）Java 的类加载机制是什么？Class 文件从加载到运行经历哪些阶段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>默认的类加载器先看类是否已经加载，再委派给父加载器，父级找不到才自己找。加载把类的二进制表示带进 JVM，链接时做验证、给静态字段分配空间并设默认值，符号引用的解析可以推迟。第一次主动使用类时通常会触发初始化，执行相应的静态初始化代码。双亲委派通常避免重复定义核心类，插件隔离等场景也可能采用不同的加载策略。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）让 Agent 分析广告投放效果、自主判断最佳方案并迭代投放策略，整体怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先约定在预算和风险限制下优化什么，比如降低每笔有效转化的成本。等转化归因窗口成熟，再让 Agent 分析分组表现、提出候选策略，用小流量随机对照验证。服务端限制出价和总花费，达到事先约定的条件才逐步扩大，异常就暂停并回退。只允许白名单策略，执行端检查审批、单日预算、异常熔断，并记录审计日志。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）反问环节，具体问题没有记录。</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录没有写具体问答。练习时可以问新人通常从哪一段工作做起，也可以请对方介绍团队怎么判断一次 Agent 改动值得保留。</p>

## 按题号查阅的补充资料

第 9 题　[Agent 并发控制](../../../knowledge/llm/production/agent-concurrency.md)

第 12 题　[Agent 规划](../../../knowledge/llm/agent/agent-planning.md)
