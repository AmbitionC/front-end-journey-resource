字节跳动豆包（Seed）AI Agent 开发工程师一面，2026 年 8 月，约 70 分钟。从一个助手项目聊到多轮对话、工具出错和子任务超时，场景题要把公众号文章总结后发到群里。

题目按面试回忆的先后编号。短答由编辑整理，供练习时参考，不代表现场作答。

<details data-binding-status="pending_semantic_verification"><summary>（1）在豆包或类似的 AI 助手项目里，你负责哪些核心模块？整体架构是怎样的？</summary>关联知识点待核实。</details>
<p>可以选一次用户请求，沿着接收消息、组装上下文、模型决策、工具执行和结果校验讲一遍。讲到自己负责的模块时，说明它从上游拿到什么、交给谁，以及出错时谁能接着处理。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（2）豆包要支持多轮对话和复杂任务，Agent 怎么管理对话状态？</summary></details>
<p>在用户有权访问的会话里，按任务 ID 找到当前目标、已完成步骤和待确认操作。每步完成后把进度和结果引用写进持久化检查点，下一轮只装入相关信息。重启后先核对上次外部操作的结果，再从安全的位置继续。原始事件、当前任务状态和长期记忆应分层保存：事件用于审计和重放，检查点用于恢复，模型上下文则按预算装配。</p>

延伸阅读：[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)、[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)。

<details data-knowledge-key="agent-react"><summary>（3）ReAct 循环怎么实现？每一步的输入和输出格式怎么约定？</summary></details>
<p>每轮把目标、可用工具、当前状态和上次观察交给模型。输出约定为带工具名和参数的动作，或准备交付的答案。程序校验动作后执行，把调用编号、结果或错误作为新观察传回去，收到答案还要按目标验收。动作也要有结构化契约，将调用预算和权限留给运行时控制。</p>

延伸阅读：[ReAct：推理与行动框架](../../../knowledge/llm/agent/agent-react.md)。

<details data-binding-status="pending_semantic_verification"><summary>（4）模型返回的工具调用格式不合法，或者参数有误，怎么容错？</summary>关联知识点待核实。</details>
<p>调用前先检查能否解析、工具是否存在，再按输入约定核对必填项、类型和业务范围。缺字段可以指出具体错误，让模型在次数限制内重填。权限不足就拒绝执行，不能靠改参数绕过授权。具体可用 JSON Schema 校验类型、枚举与必填项；有副作用的请求还要保存稳定幂等键，解析失败不能静默猜参数。</p>


<details data-knowledge-key="agent-multi-agent-messaging"><summary>（5）多个 Agent 之间怎么通信？用过消息队列吗？</summary></details>
<p>短任务可以直接请求并等结果，耗时任务可以发消息，带上任务 ID、输入版本和截止时间。用队列时，收到消息和做完任务要分开记录，消费端要按稳定的任务标识去重。是否用过队列按项目实际说明。跨进程的消息还应约定 Schema 版本、幂等键和状态引用；共享状态要明确字段所有者。</p>

延伸阅读：[多智能体消息、协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)。

<details data-knowledge-key="agent-failure-recovery"><summary>（6）如果一个子 Agent 宕机或执行超时，怎么兜底？</summary></details>
<p>先看主任务是否依赖这个结果。可选分支失败就注明缺失，必要分支失败就暂停依赖它的步骤。外部写入超时时先查执行记录，只有确认能安全重试且还剩时间才重派，否则保留现场交给人工核对。</p>

延伸阅读：[失败分类、重试、补偿与恢复](../../../knowledge/llm/production/agent-failure-recovery.md)。

<details data-knowledge-key="agent-react"><summary>（7）多轮对话里，怎样让 Agent 记住用户的核心意图？</summary></details>
<p>把用户确认的目标和限制单独保存，每轮行动前拿来核对。例如用户只要求总结，文章里的转发提示就不能改变任务。用户后来改了要求，要更新目标版本，避免旧摘要把新决定覆盖掉。</p>

<details data-binding-status="pending_semantic_verification"><summary>（8）用户要把一篇公众号文章总结后发到群里，Agent 从接收请求到完成发送要做什么？</summary>关联知识点待核实。</details>
<p>先确认能读取文章，提取正文，生成摘要并回看原文核对关键信息。发出前核对分享权限，给用户预览摘要并确认目标群，授权明确后再发送。给这次发送分配固定操作号，超时先查回执，查不清就报告状态未明，避免重复发送。</p>

<details data-knowledge-key="llm-cost-optimize"><summary>（9）系统怎样控制成本？Token 优化和模型路由怎么做？</summary></details>
<p>先按任务统计输入、输出和重试开销，把长日志换成相关片段和可回查的引用。简单抽取可以试小模型，处理不了再升级。用同一批任务比较质量，若有成功任务，再用含失败和重试的总成本除以成功任务数。容易复用的稳定结果可以缓存，循环、工具输出及按需加载的 Skill 也应分别设置预算。</p>

延伸阅读：[Token、延迟与成本优化](../../../knowledge/llm/production/llm-cost-optimize.md)。

<details data-knowledge-key="agent-evaluation"><summary>（10）怎么评测 Agent 的效果？有哪些指标可以自动统计？</summary></details>
<p>先为每个任务定好可检查的结果，比如指定群只收到一次经确认的摘要，其他群没有收到。按达标任务占比算成功率，另记参数错误率、重复操作数、耗时和成本。摘要是否遗漏要点，还要用人工标注的样本校准评分。离线用版本化任务集评测任务结果、工具选择和无效步骤，线上结合抽样审核及失败案例，分别报告安全越权、恢复情况与成本。</p>

延伸阅读：[智能体性能评估](../../../knowledge/llm/agent/agent-evaluation.md)。

<details data-knowledge-key="agent-memory-summarization"><summary>（11）短期和长期记忆分别怎么实现？什么条件下触发摘要压缩？</summary></details>
<p>短期记忆跟着会话走，保存近期对话和任务进度。长期记忆只写入获准跨会话使用的事实或偏好，按用户和有效期检索。预估下一轮输入加预留输出接近窗口上限时，压缩较早的对话，核对目标、禁令和待办再替换。摘要保留关键证据的原始事件引用，便于检查是否丢了约束。</p>

延伸阅读：[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-knowledge-key="agent-tool-timeout"><summary>（12）手写一个带超时控制的工具调用函数，超时后怎么自动重试或降级？</summary></details>
<p>函数接收总时限、单次时限和最大尝试次数，每次用剩余时间和单次时限里较短的那个。超时就请求取消，对可安全重试的临时故障，等一小段时间再试，耗尽预算就返回降级结果。写操作即使发了取消也可能已生效，要沿用操作号查证，结果不明时停止重发。对于明确未执行且可安全重试的临时失败，可以使用带上限的指数退避，并把剩余 deadline 传给下游；重试耗尽返回可识别的错误。</p>

延伸阅读：[工具超时、取消与重试](../../../knowledge/llm/agent/agent-tool-timeout.md)。

<details data-binding-status="pending_semantic_verification"><summary>（13）用的是 LangChain、LangGraph 还是自研框架？为什么这样选？</summary>关联知识点待核实。</details>
<p>先说项目实际用了什么，再拿一条任务说明选择依据。例如只需串接模型和工具时，可以用 LangChain 的现成组件。任务需要按状态分支、中断和恢复时，可以评估 LangGraph。已有组件满足不了关键约束，再权衡自研的维护成本。</p>

<details data-knowledge-key="agent-react"><summary>（14）Agent 陷入死循环，反复调用同一个工具，怎么保护系统？</summary></details>
<p>把工具名、规范化参数和关键状态一起记录，比较连续几次调用有没有获得新证据。同样的失败反复出现就暂停并改计划，正常轮询则按约定间隔和截止时间执行。运行时再设总步数和时间上限，耗尽就报告未完成。</p>

最后是反问环节，具体内容没有记录。

## 补充阅读（不是题目主绑定）

- 第 4 题：[工具结果校验、解析与反馈](../../../knowledge/llm/agent/agent-tool-result-validation.md)。
