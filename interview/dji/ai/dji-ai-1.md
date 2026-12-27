## 个人背景与开发工具

大疆创新 AI Agent 开发面试。原文写的是 8 月 11 日，没有注明年份。前半场聊 Agent，后半场转到后端基础和算法。写下这份记录时还没收到结果。以下按原顺序整理，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）简单介绍一下自己的背景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从目前在做什么说起，再选一段与岗位相关的学习或开发经历。讲清自己负责哪一步，做出过什么能展示的东西。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）为什么选择 AI Agent 方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从自己碰到的一件事说起，讲清按固定步骤做会卡在哪里，哪一步需要根据中间结果再做决定。再说自己对其中哪一部分最感兴趣，以及为此试过什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）平时开发主要用哪些 AI 辅助工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按平常的开发顺序讲会比较清楚。比如读代码、写改动和补测试时分别用了什么工具，各自帮了什么忙，没用过的就略过。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）比如 Claude Code 这样的工具，实际使用中有什么经验？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿修一个缺陷来说，可以先让工具定位调用路径，写一个能复现问题的测试。再限定改动范围，逐处审查代码差异，确认原来失败的用例能过，相关功能也没被改坏。</p>

## Agent 系统与故障恢复

<details data-knowledge-key="agent-architecture">
<summary>（5）从零搭建 Agent 系统，核心部分有哪些？</summary>
</details>
<p>先把目标、能用的工具和完成条件说清楚。运行时保存当前进度，模型根据进度和新信息选下一步，执行器检查参数和权限后调用工具，再把结果交回去。每轮都要判断任务是否完成，连续失败或预算用完就停下来。生产运行还需持久化检查点、关联 Trace 与审计记录，使任务中断后能根据已完成的操作和证据安全恢复。</p>

延伸阅读：[Agent 系统架构](../../../knowledge/llm/agent/agent-architecture.md)

<details data-binding-status="pending_semantic_verification">
<summary>（6）Agent 的记忆机制怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会分开处理写入和读取。写入时记录事实来自哪里、属于谁、何时确认，读取时先按用户和权限筛选，再取和当前任务相关的内容。新旧信息冲突时回查原文，必要时请用户确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）短期记忆和长期记忆各适合什么场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>短期记忆适合接着做当前任务，比如上一步查到了哪些候选项、现在选中了哪一项。长期记忆适合跨任务复用的信息，比如用户确认过且允许保存的格式偏好，过期或撤回后要停止使用。</p>

<details data-knowledge-key="agent-tool-timeout">
<summary>（8）Agent 调用外部工具或 API 时遇到异常、超时，怎么容错和恢复？</summary>
</details>
<p>先分清是参数错误、临时故障，还是调用结果未知。超时只说明这边没及时收到结果，涉及写入时先用操作编号查状态，已成功就接着走。只有确定重试安全的临时故障才在预算内退避重试，结果查不清就保留进度交给人核对。也要分类未授权、限流和业务拒绝，不能把这些错误都重试；持续故障可用熔断和隔离限制对下游的影响。</p>

延伸阅读：[工具超时与取消](../../../knowledge/llm/agent/agent-tool-timeout.md) · [Agent 失败恢复](../../../knowledge/llm/production/agent-failure-recovery.md)

<details data-binding-status="pending_semantic_verification">
<summary>（9）考虑过让大模型参与异常检测、问题分析和自动修复吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先用指标和告警定位异常时段，再让模型从脱敏日志里归纳异常模式，提出可能的原因和修复办法。先在隔离环境复现并验证改动，自动执行只开放给事先允许、能回退而且验证通过的操作。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）让模型参与异常处理有什么优缺点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>好处是能把分散在日志和代码里的线索放在一起看，帮人缩小排查范围。风险是它可能把同时发生的两件事当成因果，还会增加延迟和成本。涉及重要数据时，要有人复核证据和修复范围。</p>

## 幻觉、提示词与上下文

<details data-knowledge-key="llm-capability-boundaries">
<summary>（11）模型回答出现幻觉时，常见的优化方式有哪些？</summary>
</details>
<p>先拿出错的回答对照当时给模型的材料，看看是没找到依据，还是有依据却读错了。前者可以改检索和排序，后者可以要求逐条列出根据，检查材料是否真的支持结论。遇到证据不足的情况，允许模型说不知道。</p>

延伸阅读：[大模型能力边界](../../../knowledge/llm/basics/llm-capability-boundaries.md)

<details data-knowledge-key="llm-capability-boundaries">
<summary>（12）怎样降低幻觉造成的影响？</summary>
</details>
<p>把容易核验的内容交给程序检查，比如重新计算金额、核对引用的原文。重要结论没核实就先标明存疑，涉及实际操作的还要单独检查权限并取得必要确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）设计 Prompt 时有哪些优化方法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先写清任务要交付什么，把指令和待处理的材料分开，再给出输出格式。拿一组固定样本试跑，按漏项、误读、格式错误分别记录，每次只改一处看效果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）除了增加规则限制，还能从哪些方向提升效果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先看输入里有没有干扰信息，把和任务无关的段落删掉。容易混淆的情况给一对正反例，展示判断的分界，再用没放进示例的样本检查能不能推广。</p>

<details data-knowledge-key="llm-token-budget">
<summary>（15）Agent 运行时 Token 消耗增长过快，怎么定位和优化？</summary>
</details>
<p>按任务统计调用次数和每次的输入输出量，再把输入拆成历史、检索内容和工具回执，看哪一项涨得最快。回执太长就只取需要的字段，同一步反复执行就查退出条件和重试次数。最后用同样的任务比较总用量和完成率。还可按模型统计缓存命中和每个子 Agent 重复加载的上下文，区分费用变化来自真实新调用还是前缀复用。</p>

延伸阅读：[LLM Token 预算](../../../knowledge/llm/dev/llm-token-budget.md)

<details data-knowledge-key="prompt-context-compression">
<summary>（16）为什么需要压缩上下文？</summary>
</details>
<p>模型能同时处理的内容有限，历史消息和工具结果一直累积，会挤掉本轮任务或回答需要的空间。把重复的过程缩短，可以留出位置给当前目标、最新决定和关键证据。</p>

延伸阅读：[上下文压缩](../../../knowledge/llm/prompt/prompt-context-compression.md)

<details data-knowledge-key="prompt-context-compression">
<summary>（17）压缩导致关键信息丢失，应该怎么办？</summary>
</details>
<p>先回到原消息或工具记录，把漏掉的信息补回来，找不到就请用户重新确认。之后把关键数字、否定条件和未完成事项单独保存，摘要里带上原文位置，每次更新后逐项对照。</p>

## Skill、Spec Coding 与 Harness

<details data-binding-status="pending_semantic_verification">
<summary>（18）设计或开发过 Agent Skill 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际参与程度回答，先说是用过现成的、改过配置，还是自己写过流程和脚本。如果亲手做过，可以挑一次从触发到交付的运行，说明自己完成了哪部分。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（19）一个 Skill 从设计、实现到效果评估，要考虑哪些因素？</summary>
</details>
<p>设计时先写清哪些请求该触发、哪些容易误触发。实现时约定输入、步骤、允许调用的工具和失败时怎么停。评估时既看该用时有没有选中、不该用时有没有误选，也看最终交付是否合格、耗时多少。冻结测试集并记录 Skill 及依赖版本，用新旧版本对照边界和失败场景，之后按真实效果灰度、保留回滚。</p>

延伸阅读：[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)

<details data-binding-status="pending_semantic_verification">
<summary>（20）怎么理解 Spec Coding 和 Harness？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按软件开发场景来理解，Spec Coding 是先把预期行为、约束和验收例子写成规格，再据此实现。Harness 是让 Agent 能读到相关代码、调用工具、运行测试并拿到反馈的那套环境和控制程序。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）为什么 Harness 可能让 Agent 更好地完成复杂任务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>任务越长，前面犯的小错越容易带到后面。比如每完成一步就跑对应测试，把失败用例和差异交回去，Agent 就能在继续之前纠正错误。验收标准得独立维护，否则改掉测试也可能看起来像成功。</p>

## AI 项目追问

<details data-binding-status="pending_semantic_verification">
<summary>（22）介绍一下之前参与过的 AI 项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一个自己能讲清全流程的项目，先说谁在什么场景下使用。再沿着一次请求讲，输入是什么、模型处理哪一步、结果最后怎么被使用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）这个项目是完全自主开发，还是基于已有开源方案做的二次开发？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按模块说明起点，哪些功能本来就有，哪些是团队改过的，哪些是自己新写的。如果用过开源方案，讲一个默认行为满足不了需求的地方，再说明具体改了哪一层。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）项目里遇到过什么比较有挑战的问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个能说出具体现象的问题，先讲它影响了谁、在什么条件下出现。再讲排除了哪些可能，最后哪条证据让自己决定换一种做法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）你主要负责哪些内容？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从自己交付的模块说起，讲清要接收什么输入、保证什么输出。遇到多人协作的部分，说明哪项判断由自己做，哪些改动需要同伴配合。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）最后的效果怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有数据就说明对比基线、样本范围和验收指标，举一个改动后仍然会失败的例子。如果只完成了原型，就交代哪些用例已经跑通，哪些效果还没有验证。</p>

## 线程池、JVM 与 MySQL

<details data-binding-status="pending_semantic_verification">
<summary>（27）Java 线程池有哪些重要参数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿 ThreadPoolExecutor 来说，核心线程数和最大线程数控制并发规模，工作队列决定任务怎么等待。空闲存活时间和时间单位决定符合条件的线程多久回收，线程工厂负责创建线程，拒绝策略决定接不下任务时怎么办。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）任务提交后，线程池内部怎么执行？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿 ThreadPoolExecutor 来说，线程少于核心数就先尝试建线程，否则在运行状态下尝试入队。入队后要复查状态，若池已关闭且能取回任务就拒绝，没有工作线程则尝试补一个。队列放不下时再按最大线程数尝试建线程，仍接不下就拒绝。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）如果重新设计一个线程池，重点考虑什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看任务主要在计算还是等 I/O，再结合下游能接受的并发量定线程上限。用有界队列限制积压，满了就按业务要求限流或明确拒绝。还得能取消任务、看到异常，并在关闭时交代队列里剩下的任务怎么处理。无界队列通常使最大线程数难以发挥预期作用，也可能掩盖过载直到内存耗尽。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）JVM 加载 class 文件的完整流程有哪些阶段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先加载字节并创建对应的 Class 对象。链接包括验证、准备和解析，分别检查字节码、给静态字段分配空间并设默认值、把符号引用转成直接引用。首次主动使用类时通常会触发初始化，执行相应的静态赋值和静态代码块。解析可以按需进行。默认类加载器通常先检查已加载，再向父加载器委派，找不到才自行加载；插件隔离等场景可能采用不同策略。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）MySQL 的 undo log、redo log 和 binlog 各有什么用，区别在哪？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在 InnoDB 里，undo 记录的是如何撤销修改，用于回滚和构造旧版本。redo 记录数据页相关的变更，崩溃后能用它重做尚未写回数据文件的修改。binlog 在 MySQL 服务层记录变更事件，主要用于复制，也能配合备份恢复到指定时间点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）MySQL 为什么需要两阶段提交，主要解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>开启 binlog 时，InnoDB 和 binlog 对事务是否提交得一致。先让引擎做好提交准备，服务层写完 binlog 再通知引擎提交。崩溃恢复时，对还在准备状态的事务，有完整的 binlog 事务记录就提交，否则回滚，持久性还要看刷盘设置。</p>

## 算法题

<details data-binding-status="pending_semantic_verification">
<summary>（33）实现两个有序数组的合并。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认排序方向和可用空间。假设两个数组都按升序排，允许返回新数组，就各用一个指针指向开头，每次取较小值，相等时先取左边，取完再接上另一边剩下的元素。这样两个数组各扫一遍。如果第一个数组尾部留足了空间，也可以从后往前放较大值，避免覆盖未读元素。时间 O(m+n)；输出新数组需要 O(m+n) 额外空间，使用有足够尾部空间的目标数组从后往前合并只需 O(1) 额外空间。</p>

## 反问

最后是反问环节，原文没有记下具体问答。

## 按题号查阅的补充资料

第 13 题　[Prompt 基础](../../../knowledge/llm/prompt/prompt-basics.md)
