商品审核助手给出计划“转人工复核”，提交复核单时却超时了。服务端可能还没收到请求，也可能已经建了单，只是回执没传回来。进程重启后，能直接再建一张吗？

确定性工作流负责可恢复的控制流，Agent 则适合在信息不足时做受限语义判断、返回结构化选择和证据。模型能建议转人工。工作流（Workflow）要记录哪些步骤已完成、哪次提交还没有结论，并决定下一步该查单、重试还是停下来等人处理。计划里写着“转人工”，证明不了队列里已经有这张单。

## 为什么工作流需要确定性

长流程可能因部署或故障中断。以 Temporal 为例，引擎可以用已记录的历史重放工作流代码，重建当前状态。如果重放时发出的命令与已有历史不兼容，就不能按原来的进度安全恢复。

[Temporal Workflow Definition](https://docs.temporal.io/workflow-definition)说明 Workflow Definition 需要满足确定性约束，并解释历史重放与代码变更相关的要求。墙钟时间、随机数、直接网络 I/O、迭代顺序变化或未经版本控制的分支，都可能让旧历史与新代码产生不同决定。

这里的确定性约束作用在编排上。已完成并记入历史的模型调用可以直接复用结果。外部调用由工作流调度的 Activity 执行，它若没能回报结果，外部系统到底做了什么还要另查。

## 固定骨架，有限决策

先用确定步骤表达业务不变量：

```text
validate input
-> fetch evidence activity
-> bounded agent decision
-> validate structured choice
-> approval if required
-> commit activity
-> verify outcome
```

在这个设计里，Agent 返回 `choiceId`（选项编号）、参数、证据引用、理由摘要与置信度。工作流校验后才能推进。只给模型提出建议的入口，审批、提交和结果核对分别由受控步骤执行。

[LangGraph 的 workflows and agents 文档](https://docs.langchain.com/oss/python/langgraph/workflows-agents)区分预先确定路径的 workflow 与动态决定过程的 agent，并展示 routing、parallelization、orchestrator-worker 等模式。具体库接口会演进，但“确定控制边界、在边界内使用模型判断”是可移植设计。

![示例比较三种编排拓扑：Workflow 的步骤由代码确定，Supervisor 由主 Agent 派发，Agent Teams 的多个 Agent 可互相协作；它们都需要结合任务实际校验输出与副作用，更多交接可能增加协调和评测成本，但总成本与结果须实测。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-orchestration-choice-v2.dark.png)
*图：沿实线看哪些步骤由代码固定，沿虚线看哪些分支由模型决定。多一次交接，就要检查谁保管状态、谁负责核对结果。实际开销要在同一任务上比较。*

## Workflow、Supervisor/Subagents 与 Agent Teams 怎样选

[Anthropic 的 Agent 架构实践](https://www.anthropic.com/engineering/building-effective-agents)区分预定义代码路径的 Workflow 与由模型动态控制过程的 Agent，并建议只在结果可测地改善时增加复杂度。工程选型可以继续细分为三种拓扑：

| 方案 | 控制权 | 适合任务 | 主要代价 |
|---|---|---|---|
| 确定性 Workflow | 代码固定步骤与分支 | 规则稳定、依赖明确、高风险流程 | 长尾语义分支需要持续补规则 |
| Supervisor + Subagents | 中心 Agent 分解、委派和汇总 | 子任务可独立、需要上下文隔离与单一责任人 | Supervisor 成为瓶颈，汇总可能丢证据 |
| Agent Teams | 多个角色共享目标并动态交接 | 信息分散、需要对等协商或互相质疑 | 通信放大、重复劳动、状态冲突、难以归因 |

“Agent Teams 比 Workflow 强”不是成立的结论。先画任务依赖：固定、可验证的主链路留在 Workflow；专业子任务由 Supervisor 按合同委派；只有当角色需要根据新证据相互协商、计划难以预先枚举时，才考虑 Teams。三者都必须把权限、预算、幂等、质量门禁和终止条件放在模型之外。

主 Agent + Subagent 强调树状责任和结果回收，Agent Teams 强调成员之间能直接协作；如果实际通信仍全部经过一个主节点，它在拓扑上仍更接近 Supervisor。面试回答应结合共享状态、失败归属、并发资源和评测方式，而不是只比较框架名称。

面试也常把“固定流程（Workflow）、ReAct、多 Agent”三者放在一起问。最简单的区分方式是看**谁决定下一步**：固定流程由代码决定；[ReAct](agent-react.md) 是单个模型在一个循环里交替思考和调用工具，根据上一步的观察结果决定下一步；[多 Agent](multi-agent.md) 是多个这样的循环分工协作，各自持有独立上下文。ReAct 灵活，但步数、耗时和成本事先不可预知，必须有步数上限、预算和终止条件；多 Agent 能隔离上下文、并行探索，代价是通信和汇总会丢信息、出错时难以归因。常见做法是外层用固定流程保证主链路可控，把需要探索的节点交给单个 ReAct Agent，只有子任务确实可以独立并行时才拆成多个 Agent。

## 商品审核：先固定阶段，再选择低代码或代码编排

标题、图片、SKU 审核通常有已知阶段，可以先建立“输入校验→独立审核节点→汇总规则→人工复核或提交→结果核对”的固定骨架。互不依赖的标题、图片节点可并行；SKU 若依赖图片识别结果，就按依赖串联。模型节点返回审核项、命中规则、证据和不确定状态，最终通过/拒绝/转人工由版本化策略判定。这个设计应用了预定路径与模型决策分工，并非某个框架自带的业务保证。[Anthropic：Workflow 与 Agent 的区别](https://www.anthropic.com/engineering/building-effective-agents)。

快速上线可以先做最小节点集，把可调整部分写成受 schema 校验的配置：节点类型、依赖、规则版本、模型版本、阈值、超时、重试与失败出口。配置引用已注册实现，不接受任意脚本；发布前检查缺依赖、环和不兼容字段，发布后固定版本。新增一个审核项应主要增加节点和测试样例，而不是让模型临时改写整个审核链。提交动作使用幂等键，状态不明先核对，避免一次审核重试造成重复写入。

| 判断维度 | 低代码工作流较合适 | 代码编排较合适 |
|---|---|---|
| 节点与分支 | 标准节点足够，业务人员需频繁调整规则 | 自定义状态、复杂依赖或细粒度失败恢复较多 |
| 接入与治理 | 平台已提供所需接口、权限、版本、日志和回退 | 需要自行控制测试、代码审查、部署与审计集成 |
| 运行约束 | 平台实测满足吞吐、延迟、数据边界与预算 | 平台限制无法满足，且团队能承担运维成本 |

这是一组选型标准，不是“低代码不可靠、代码一定可靠”的产品结论。用同一小批真实审核样例验证误判、漏判、人工复核率、失败恢复和耗时；平台缺少哪项能力就明确补齐或换方案。也可用低代码组合标准节点，把复杂算法和授权封装为受控服务，两端仍共享输入输出契约及版本。

## Side Effect 放到 Activity

数据库写入、HTTP 请求、发送邮件、模型调用以及直接读取系统墙钟时间，都涉及外部副作用或非确定性，不应直接混入需要重放的工作流决策代码。外部 I/O 放在 activity/task 中；时间与随机数可使用引擎明确提供的确定性 API，例如 Temporal Python 的 `workflow.now()`，不能替换成普通系统时钟。工作流代码调度 activity，并把结果记录在历史；activity 自身可能因 worker 崩溃或确认丢失而重试，所以仍要幂等。

[Temporal Python workflow basics 源文档](https://github.com/temporalio/documentation/blob/main/docs/develop/python/workflows/basics.mdx)给出了 workflow 代码约束与安全 API 的当前说明。不要把普通网络 SDK 偷偷放进 workflow helper；代码看起来只是函数调用，重放时却可能重复访问外部系统。

回到复核单。假设流程把审核对象固定为商品 A 的第 3 版，已批准转入人工队列。在调度 Activity 前，把业务操作号 `R17` 和提交参数固定为流程记录的一部分，不能在每次重试时再生成新号。复核服务支持按号查询，并在约定的重试期内原子核对操作号、参数和重复提交，保证相同操作号和参数只建一张单。这是本例的接口约定，[Temporal 的幂等说明](https://docs.temporal.io/activity-definition)解释了为什么 Activity 仍可能重复执行。

上面的“提交超时”指 Worker 已开始执行或外部提交后没有可靠回执。若只是 [Schedule-To-Start Timeout](https://docs.temporal.io/encyclopedia/detecting-activity-failures#schedule-to-start-timeout)，说明本次 Activity Task 没有被 Worker 领取；不能据此断定更早的尝试也未建单。对未知结果，恢复后先在获准范围内查 `R17`。接下来分三种情况。

| 查到什么 | 工作流下一步 |
| --- | --- |
| 已建单，商品版本和队列都匹配 | 保存单号与回执，核对结果，不再创建 |
| 服务端确认未执行且没有在途请求 | 重查商品版本、审批和当前权限。条件仍满足且未超重试预算时，沿用 `R17` 和原参数重试 |
| 查不到可靠结果，或同号对应的参数不同 | 保持待核对，等可用的业务记录或转人工处理，不能换个操作号再建一张 |

再看第二种情况。等待期间提交权限被撤销了，即使旧审批和模型建议都还在，也要停在提交前。若权限可能在检查后变化，还要由提交服务核对当前授权或批准的版本；单纯“先查再写”存在时间差。另一种情况是权限没变，商品却更新为第 4 版。此时要重新审核新内容，不能拿第 3 版的审批提交新参数。

## Agent 输出是候选，不是命令

一个实用响应结构：

```json
{
  "choiceId": "route_manual_review",
  "arguments": { "queue": "risk_ops" },
  "evidenceRefs": ["doc:policy:12", "case:784"],
  "confidence": 0.74,
  "limitations": ["customer identity not independently verified"]
}
```

确定性节点验证 choice 是否在 allowlist、参数是否符合 schema、证据是否来自当前 run、策略是否允许、置信阈值是否满足。不通过时返回结构化 diagnostics，可在预算内再次调用 Agent，或转人工；绝不能把无法解析的文本当默认批准。

把模型版本、提示词版本、决策编号和输入证据一起记录。恢复时读取已写入历史的决定。若业务要求重新判断，另建决策编号并注明原因。保存过决策只能证明当时选了什么，建单结果仍要看业务回执。

## Retry 与版本升级

Activity retry 针对 activity 的暂时失败，Agent repair 针对结构或决策问题，两者不要混为一个无限循环；整个 Workflow Execution 的重试又是另一层策略，参见 [Temporal Retry Policies](https://docs.temporal.io/encyclopedia/retry-policies)。每类错误有独立最大次数、退避和终止路径，所有子预算受全局 deadline 约束。

部署新代码时，不能让新逻辑改变正在运行实例的已记录命令顺序。通过 workflow version marker、兼容分支或 worker versioning，让旧历史继续走旧路径，新实例使用新路径。Prompt 变化也要版本化；虽然模型调用在 activity 中不影响 replay，但会影响重新决策与审计可比性。

## 等待、审批和补偿

使用 Temporal 等支持持久化等待的工作流时，保存流程进度后可让执行实例挂起，不必为等待占用一个常驻业务线程。收到审批或 webhook 后先核对关联 ID、状态版本与权限。批准要绑定具体选项和参数，实际提交时再校验一次。过期或状态变化就回到验证步骤。

假设 `R17` 已经建单，后来商品撤回，业务规则要求取消尚未受理的复核单。这时才需要[补偿操作](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)。先查是否仍可取消、是否有权操作，再用单独的操作号请求取消并核对结果。取消是一次新的业务操作，不能抹去已经建单的事实。补偿本身也可能失败，应记录进度，必要时交给人工处理。若最初是否建单还不清楚，先查明结果，不能靠取消来猜。

## 什么时候不该加入 Agent

若规则可以完整枚举、错误成本高且输入结构稳定，普通条件分支更便宜、可测、可解释。Agent 适合语义分类、开放文本归纳、候选方案比较和缺失信息识别，而不适合计算税率、验证权限、执行资金变更或决定是否跳过法规步骤。

先问“模型的不确定性为流程增加了什么价值”。若回答只是“代码更少”，通常还不足以承担新的非确定性、成本和测试面。

## 测试与可观测性

Workflow replay test 用历史 fixture 跑新代码，确认命令序列兼容。Activity 测试覆盖幂等、超时、重复回执与状态未知。Agent contract test 固定输入，验证只返回允许 choice、证据引用存在、低置信度进入 abstain，而不是要求措辞完全相同。

trace 将 workflow/run、decision、activity、approval 和 operation ID 关联。指标区分 workflow task replay 失败、activity retry、Agent repair、人工审批等待和补偿失败。这样才能判断问题来自编排、外部依赖还是模型选择。

## 常见误区

- 在 workflow 代码里直接调用模型或网络；
- 让 Agent 动态改写整个流程并跳过固定门禁；
- 把 Agent 文本解析失败当成默认选项；
- 认为 activity 重试不会重复副作用；
- 修改运行中分支但不做版本兼容；
- 把补偿称为原子回滚；
- 重新播放历史时再次执行已经完成的模型决策。

## 小结

确定性 Workflow 提供可重放的骨架，activity 隔离真实世界副作用，Agent 在受限节点内提供语义选择。结构化响应必须重新验证，审批和提交由工作流掌控，重试、版本与补偿各有清晰语义。这种分工让模型能力进入生产流程，却不接管流程的不变量。

## 练一练

### 高频考点题 1：副作用放在哪里

在 Temporal 这类确定性工作流引擎里，调用大模型、写数据库、发邮件应该放在哪里？

- A. 直接写在 workflow 决策代码里，保证每次重放都能拿到最新结果
- B. 放在前端
- C. 放进 activity，workflow 只负责编排
- D. 放在哪里都一样

**答案：C。** 工作流引擎通过重放历史事件重建状态，决策代码必须满足引擎的确定性约束。模型调用、网络请求和普通系统时钟不能直接混入决策代码；时间需使用引擎提供的确定性 API，外部调用放在 activity 中。

### 高频考点题 2：Agent 输出怎么用

工作流中的 Agent 节点返回 `{"choiceId": "route_manual_review", "confidence": 0.74}`。下一步应该怎么做？

- A. 直接执行它选的分支
- B. 解析失败时默认走第一个选项
- C. 置信度低于 0.9 时随机选一个分支，避免流程卡住
- D. 交给确定性节点校验选项、参数、证据、策略和阈值，通过后再执行

**答案：D。** Agent 输出是候选，不是命令。解析失败要走明确的失败出口，不能默认成某个选项。

### 高频考点题 3：补偿不是回滚

工作流已经给用户扣了款，后面的步骤失败了。下面哪种说法正确？

- A. 依靠数据库事务回滚，把扣款和后续步骤一起撤销
- B. 用幂等的业务补偿 activity 处理，比如退款
- C. 重试整个工作流就好
- D. 让 Agent 决定要不要退款

**答案：B。** 补偿是新的业务动作，不是原子回滚。写 activity 要带 operation ID，重复 attempt 复用同一个 key，避免重复扣款或重复退款。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [携程数据工程面试：Agent ETL、数据口径与 Skill](../../../interview/ctrip/ai/ctrip-ai-2.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [阿里云 Agent 一面：Workflow、通信与配置热更新](../../../interview/alibaba/ai/alibaba-ai-9.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../../interview/bytedance/base/bytedance-base-80.md)
- [美团后端 Agent 暑期一面：约束、工作流与 AI 开发验证](../../../interview/meituan/ai/meituan-ai-16.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../../interview/vivo/ai/vivo-ai-1.md)
- [阿里淘工厂暑期二面：数据迁移、Workflow 与工具授权](../../../interview/alibaba/base/alibaba-base-1.md)
- [字节后端实习一面：Agent 取舍、线程池与索引](../../../interview/bytedance/base/bytedance-base-78.md)
- [理想汽车 IT 全栈交付培养生一面：Skill、测试与工作流](../../../interview/liauto/fullstack/liauto-fullstack-1.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-37.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [腾讯企业微信测开实习一面：工作流取舍与离线评测](../../../interview/tencent/ai/tencent-ai-26.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../../interview/huawei/ai/huawei-ai-5.md)
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
- [淘天 Agent 优化实习二面：意图识别项目深挖与购物 Agent 设计](../../../interview/alibaba/ai/alibaba-ai-38.md)
- [实在智能 Agent 运维实习一面：项目落地、RAG 与编排](../../../interview/shizai/ai/shizai-ai-1.md)
- [美团 Keeta Agent 一面：客服流程、偏好数据与链表](../../../interview/meituan/ai/meituan-ai-1.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../../interview/bytedance/base/bytedance-base-88.md)
- [58同城 Agent 开发一面：MCP、数据查询与后端基础](../../../interview/58tongcheng/ai/58tongcheng-ai-1.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [Temporal — Workflow Definition](https://docs.temporal.io/workflow-definition)
- [Temporal Documentation — Python workflow basics](https://github.com/temporalio/documentation/blob/main/docs/develop/python/workflows/basics.mdx)
- [Temporal — Retry Policies](https://docs.temporal.io/encyclopedia/retry-policies)
- [LangGraph — Workflows and agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents)
- [Anthropic — Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
