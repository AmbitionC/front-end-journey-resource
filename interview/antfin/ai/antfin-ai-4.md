## 面试记录与题序

蚂蚁财富技术部，27 届秋招一面，电话面试约一个半小时。原记录有 29 项。第 20 项的进阶题单列为页面第 21 题，所以原第 21 至 29 项依次对应页面第 22 至 30 题。短答是编辑整理的练习思路，三项实习产出均未给出具体实现。

## 三项实习产出

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先讲自己的方向，再选一段和这次面试相关的实习，说明做了什么、哪件事由我负责。接下来重点讲一个能用真实记录说明的技术取舍。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）挑一个有代表性的实习产出介绍一下。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一件能讲清改动前后差异的事。先说谁遇到了什么问题，再沿一条请求讲我改了哪一步，最后用同口径的结果说明有没有改善，还有什么没解决。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（3）这里的记忆为什么用 Markdown，不用 RAG？</summary>
</details>
<p>Markdown 是记法，RAG 是需要时检索资料再生成回答的方式，两者可以一起用。几条稳定、每次都要遵守的约定，直接读版本化文件更简单。资料多到每次只用一小部分，再给这些文件建索引，按权限取回相关段落。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（4）记忆更新策略里的语义匹配，怎么保证可靠？</summary>
</details>
<p>相似度只用来找候选。比如“这次用英文”和“以后用英文”很像，适用时间却不同，合并前还要核对主体、范围、出处和版本。碰到冲突先保留旧记录，拿标过的重复、冲突和过期样本分别测误合并和漏合并。</p>

延伸阅读：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)、[Agent 记忆](../../../knowledge/llm/agent/agent-memory.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）简单介绍第二项实习产出。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说这项工作要交付什么，再讲自己接手时已经有什么、后来负责了哪段。涉及多人配合，就用一次具体交接说明我提供了什么、对方怎么验收。</p>

<details data-knowledge-key="multi-agent">
<summary>（6）第二项产出里为什么用 Agent Teams？Workflow 看起来也能做，为什么不用？</summary>
</details>
<p>我会先把能写死的流程画出来。每次都按同样的步骤查资料、汇总，工作流就够了。只有不同角色要根据新证据独立决定下一步、互相调整方案时，才值得用团队协作，并且要在同等预算下验证收益。</p>

<details data-knowledge-key="multi-agent">
<summary>（7）为什么选 Agent Teams，而不用主 Agent 加 Sub-Agent 的形式？</summary>
</details>
<p>得先说明项目里谁能给谁分派任务。主 Agent 能把问题拆清、子任务只需回传结果时，集中汇总最省事。如果不同角色必须来回核对证据，允许它们直接协商能减少中转，但仍要指定谁做最终决定。</p>

延伸阅读：[多智能体协作边界](../../../knowledge/llm/agent/multi-agent.md)。

<details data-knowledge-key="multi-agent">
<summary>（8）和 Workflow 相比，Agent Teams 有什么缺点？</summary>
</details>
<p>工作流的分支事先明确，比较容易复现。多个 Agent 自己决定下一步，可能重复查资料、互相等待，花费和耗时更难控制。我会限制消息轮数和总预算，标明状态归谁写，避免两个结果互相覆盖。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）简单介绍第三项实习产出。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从交付物讲起，拿一个实际样例说明它经过哪些步骤、最后谁决定能不能用。把已经自动化的部分和仍需人工判断的部分分开，方便解释风险在哪里。</p>

<details data-knowledge-key="agent-quality-gates">
<summary>（10）现在最后主要靠人把关。如果线上一定要全自动交付，不依赖人工决策，怎么保证可靠？</summary>
</details>
<p>先把验收标准写成流水线能独立执行的测试和策略，待测程序不能改这些规则。对同一版本检查功能、权限、回归结果，缺证据或关键项失败就自动拦住。通过后小流量放量，指标异常自动停，能安全回退的版本才回退。流水线还应在隔离环境、最小权限及固定依赖下执行，使待测程序无法污染验收或触及未授权资源。</p>

延伸阅读：[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。

## 数据库、缓存和流量控制

<details data-knowledge-key="db-transaction-lock">
<summary>（11）事务的 ACID 特性分别是什么？</summary>
</details>
<p>以转账为例，原子性要求扣款和入账一起成功或一起撤销，一致性要求事务前后都满足余额等业务约束。隔离性规定并发事务能看到什么，持久性要求已提交的结果在约定故障范围内能恢复。业务约束还得靠正确的逻辑和数据库约束实现。</p>

延伸阅读：[数据库事务与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-knowledge-key="mysql-index">
<summary>（12）MySQL 为什么用 B+ 树做索引？</summary>
</details>
<p>以 InnoDB 常见索引为例，内部节点主要放键和子页指针，一页能指向很多子页，树就比较矮。叶子页按键有序并相互连接，查到范围起点后能顺着往后扫。二级索引没覆盖所需列时，还要算回表成本。</p>

延伸阅读：[MySQL 索引与执行计划](../../../knowledge/backend/database/mysql-index.md)。

<details data-knowledge-key="db-transaction-lock">
<summary>（13）MVCC 是怎么做的？</summary>
</details>
<p>在 InnoDB 里，普通一致性读用 Read View 判断行版本是否可见。当前版本不可见时，就沿 undo 记录找更早的可见版本。读已提交通常每次一致性读建立新视图，可重复读通常复用首次一致性读的视图，锁定读另看当前版本和锁。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（14）介绍一下 MySQL 三种日志各有什么用。</summary>
</details>
<p>按常见的 InnoDB 面试语境，redo 用来在崩溃后重做修改，undo 支持回滚和重建旧版本。服务层的 binlog 记录变更事件，能用于复制，也能配合备份做时间点恢复。三者用途不同，提交能抗什么故障还取决于刷盘设置。</p>

<details data-knowledge-key="redis-cache">
<summary>（15）Redis 缓存击穿、穿透、雪崩有什么区别？</summary>
</details>
<p>击穿是一个热点键失效，很多请求同时回源，可以合并重建。穿透是反复查不存在的数据，可以短暂缓存空结果，或用覆盖完整的布隆过滤器挡一部分。雪崩是大批键一起失效或缓存整体不可用，需要错开过期时间、限制回源并准备降级。</p>

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）消息队列怎么保证发送可靠？怎么避免重复消费？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果写库和发消息要一致，可以在业务事务里存一条待发事件，后台投递，收到队列确认后再标记。确认丢了仍可能重投，消费端要按业务键去重，把去重和业务修改一起提交再确认。外部操作还得靠对方幂等或查询结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）用过分布式缓存吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把实际用过的缓存方式说清楚，比如多台应用是否共用一组缓存、键怎么分布、更新后谁负责失效。只做过单机实验，就说明验证到了哪一步，不把故障切换说成亲手处理过的事。</p>

<details data-knowledge-key="rate-limit-circuit">
<summary>（18）限流、熔断和降级分别是什么？</summary>
</details>
<p>限流控制单位时间能放进来多少请求。熔断是依赖持续出错时先暂停调用，过一段时间再放少量请求试探。降级是资源不够时保住主要功能，比如推荐服务出问题，商品页先只显示基础信息。</p>

延伸阅读：[限流、熔断与降级](../../../knowledge/backend/auth/rate-limit-circuit.md)。

<details data-knowledge-key="rate-limit-circuit">
<summary>（19）限流算法有哪些？各有什么优缺点？</summary>
</details>
<p>固定窗口只需计数，但窗口交界处容易突发。滑动日志能精确限制最近一段时间的请求量，代价是保存时间戳。令牌桶允许积攒额度后短时突发，按固定速率排队出流的漏桶更平滑，但会增加等待，队满还得拒绝。</p>

## 会议安排（口述思路）

<details data-knowledge-key="algorithm-interval-scheduling">
<summary>（20）有 n 个会议，每场会议的时间不同，怎么判断一个人能不能全部参加？只需口述思路。</summary>
</details>
<p>先确认一场结束时能否立刻参加下一场。若每场都有正时长，端点相接允许衔接，就按开始时间排序，发现下一场开始早于上一场结束就有冲突。没有冲突就能参加全部会议，时间复杂度是 O(n log n)。</p>

延伸阅读：[区间调度与会议室问题](../../../knowledge/cs/algorithm/algorithm-interval-scheduling.md)。

<details data-knowledge-key="algorithm-interval-scheduling">
<summary>（21）进阶题中，时间不冲突的会议可以共用一个会议室。安排完所有会议最少需要几间？</summary>
</details>
<p>还是按开始时间排，用小顶堆存正在开会的结束时间。若端点相接能复用，每来一场就弹出所有已经结束的，再放入这一场的结束时间。堆大小的峰值就是最少房间数，因为那一刻必须同时容纳这么多场，空出的房间又都能复用。</p>

## 模型、记忆和执行环境

<details data-knowledge-key="agent-architecture">
<summary>（22）模型是怎么调用工具的？</summary>
</details>
<p>应用先把可用工具和参数格式告诉模型，模型返回工具名和参数。执行器核对权限、参数和调用预算后才真正执行，再把结果按调用编号交回模型。涉及写入时，还要独立核对业务状态是否真的改变。</p>

延伸阅读：[Agent 工具契约](../../../knowledge/llm/agent/agent-tool-design.md)。

<details data-knowledge-key="agent-memory-architecture">
<summary>（23）Agent 的长期记忆和短期记忆分别是什么，怎么实现？</summary>
</details>
<p>短期记忆服务当前任务，比如最近几轮对话、待办和工具结果，可以用会话状态和检查点保存。长期记忆是以后还需要的事实或偏好，写入前要核对来源、范围和授权。下次用到时按需检索，过期或撤回的内容不能继续用。</p>

延伸阅读：[Agent 记忆架构](../../../knowledge/llm/agent/agent-memory-architecture.md)、[记忆投毒防护](../../../knowledge/llm/production/agent-memory-poisoning.md)。

<details data-knowledge-key="mcp-protocol">
<summary>（24）MCP 是什么，解决什么问题？</summary>
</details>
<p>MCP 是模型上下文协议，给应用和外部服务约定了发现工具、读取资源、发起调用的方式。这样不同应用接同一套服务时，可以少写重复的适配代码。工具能被发现，仍不代表当前用户有权执行。</p>

延伸阅读：[MCP / A2A 协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（25）Temperature、Top-k、Top-p 分别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>正的温度参数会缩放模型给下一个词元的分数，温度低时概率更集中。Top-k 只留概率最高的 k 个候选，Top-p 按概率从高到低累加，达到阈值就截断。后者留下的个数会随分布变化。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）为什么 Temperature 调成 0，模型输出还是可能不完全一致？</summary>
<p>关联知识点待核实。</p>
</details>
<p>即使服务把零温度处理成每步选最高分，也得保证输入、模型版本和工具结果完全相同。前两名分数很接近时，不同并行计算顺序造成的舍入差异就可能换掉第一名，后面的生成也会跟着变。</p>

<details data-knowledge-key="prompt-injection-defense">
<summary>（27）什么是 Prompt 注入？怎么防，有没有比较确定性的方法？</summary>
</details>
<p>不可信内容里可能夹着要求模型改变任务或越权操作的指令。我会把外部内容按数据处理，再由服务端独立核对身份、资源范围和工具参数，超出授权就拒绝。这样能确定地挡住策略禁止的动作，但不保证模型永远不会被误导。</p>

延伸阅读：[Prompt 注入防护](../../../knowledge/llm/production/prompt-injection-defense.md)、[Agent 安全威胁模型](../../../knowledge/llm/production/agent-security-threat-model.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（28）Skill 的懒加载怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>启动时先给模型看技能名称、适用条件和简短说明。选中后才读完整步骤，用到模板或参考材料时再加载对应文件。这样能省上下文，但还要测漏选和误选，加载说明也不能代替执行授权。</p>

<details data-knowledge-key="agent-architecture">
<summary>（29）Agent 由什么组成？</summary>
</details>
<p>以大模型驱动的 Agent 为例，要有目标和约束、保存当前进度的状态、决定下一步的模型，以及能执行动作的工具。每轮把执行结果带回来判断目标是否完成，运行时负责权限、预算和停止条件。</p>

延伸阅读：[Agent 架构与 Loop](../../../knowledge/llm/agent/agent-architecture.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（30）Harness 包括哪些东西？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果说的是模型外面的运行环境，我会按一次任务来讲。开始前准备上下文和工具权限，执行时做调度、隔离、超时和状态保存，结束后核对结果并留下可追踪的记录。不同系统划给 Harness 的职责范围会有差别。</p>

## 面试结束时的反问

记录者最后询问了自己的表现。按原记录，面试官给了正面反馈，提到能看出实际实习经历。没有记录后续结果。

## 补充阅读（按页面题号）

- 第 28 题的补充阅读：[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)。
