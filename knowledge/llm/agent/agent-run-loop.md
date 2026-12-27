用户让 Agent 建一张工单。创建请求已经发出，等回执时却超时了。直接再建一次，可能出现两张工单。回复「已完成」，又拿不出凭据。在这个例子里，下一步该拿原请求号去查结果。

## 一轮到底包含什么

**Agent Run Loop** 是把上一步的结果带回下一步，根据任务结果和剩余预算决定继续还是停止的循环。下面按应用要做的事拆成六步，实际框架可以把几步放在一起。

1. `observe`：读取当前任务状态、允许工具、上轮结果与剩余预算；
2. `decide`：模型选择输出最终答案、调用工具、请求澄清、转交或放弃；
3. `validate`：校验结构、权限、审批和预算；
4. `act`：执行被允许的动作；
5. `ingest`：把结构化结果写入状态与 trace；
6. `evaluate`：判断目标是否达成、是否取得进展以及能否进入下一轮。

沿着上面的例子走一轮。假设工单服务支持按请求号查询。系统读到请求 `R7` 结果未知，模型提议查 `R7`，系统确认有查询权限和剩余预算后才发出查询。服务若确认 `R7` 已创建工单 `T42`，系统记下回执，核对本次请求和工单内容，才可以报成功。如果返回的是「处理中」，这轮仍有结果可记，任务却还没完成。

[OpenAI Agents SDK 的运行文档](https://openai.github.io/openai-agents-python/running_agents/)列出了最终输出、工具调用、转交和暂停等分支。框架负责调度，应用还得定义怎样才算交付。

## 显式状态优于聊天记录猜测

运行状态至少包含目标、约束、已确认事实、未解决问题、动作历史、资源版本、剩余预算和当前阶段。不要只把整段聊天重新喂给模型，让它从文本中猜“做到了哪里”。结构化状态可做并发控制、恢复、去重与离线评估。

下面是应用自定义的 TypeScript 类型，只列预算上限和结束原因。它们不会自动计数或拦截调用。

```ts
type RunBudget = {
  maxTurns: number;
  maxToolCalls: number;
  maxTokens: number;
  deadlineAt: string;
  maxCost: number;
};

type Terminal = 'complete' | 'abstain' | 'escalate' | 'failed' | 'cancelled';
```

OpenAI Agents Python SDK 的 `max_turns` 按模型调用计轮，一轮可以包含多个工具调用。等待人工审批时可以暂停，单纯等待不会多出一次模型调用。应用还可以单独记调度次数。每次写入都校验并递增状态版本，迟到的旧结果要先对账。看下图的 Validate 出口，只有放行的动作能到 Act。

<iframe
  src="/archify/agent-run-loop.html"
  title="Agent Run Loop 单轮执行与终止交互架构图"
></iframe>

*图：沿“Observe → Decide → Validate → Act → Ingest → Evaluate”阅读一轮，图中 Validate → Act 只画通过校验的路径，待审批时暂停，拒绝时不执行；再查看版本化状态写回、继续回路与明确终态如何分流；也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-run-loop.html)。*

## 多个预算共同约束

仅有 `maxTurns` 不够。某轮可能产生昂贵工具调用或超长上下文；也可能用很少轮次把系统拖到超时。生产系统通常同时限制轮数、模型 token、工具次数、并发度、墙钟时间、费用、下载字节和重试次数。

按 [Agents SDK Run 参考](https://openai.github.io/openai-agents-python/ref/run/)，下一轮将超过 `max_turns` 时，默认抛出 `MaxTurnsExceeded`。应用要在每轮开始和每次外部动作前核算余额。比如任务只剩 2 秒，查询原本允许等 5 秒，这次最多只能给它剩下的 2 秒。超限时保留未完成的原因。

## 终止不只分成功和失败

- `complete`：可验证的成功条件已满足，并有结果证据；
- `abstain`：信息不足或置信度不够，系统主动不猜；
- `escalate`：需要权限、人工判断或超出能力范围；
- `failed`：不可恢复错误或重试预算耗尽；
- `cancelled`：调用方要求停止，本地执行已确认结束。已发出的请求仍要另查结果。

模型写出的工单号只是线索。要是服务确实返回了 `T42`，却显示它属于另一个请求，也不能拿它证明 `R7` 完成。审批仍可恢复时记录暂停，只有把后续责任移交出去，才按这里的约定结束本次运行并记为 `escalate`。

## 进展检测防止空转

给每轮留一份能前后比较的记录，称为**进展指纹**。对 `R7`，只看还有什么没做完、服务确认到了哪一步、有没有新的有效回执。假设已经知道它在处理中，之后又查了两次，仍是「处理中」。日志多了两条，任务没有推进。

再看另一份记录。`attempt` 记尝试次数，`nextEligibleAt` 记何时允许再查，动作名和参数用来识别重复。它们可以解释为什么又查了一次。若每次都把递增的次数或写日志的版本当作进展，重复查询就永远不会触发“无进展”。分页也一样：经协议确认按序推进的游标（包括空页或到达末页）可以是进展，来回跳转、没有完成业务工作的新游标不算。新的报错、时间戳和重复噪声也未必是进展；完成计算、提交已验收的结果则可能在没有新事实时推进任务。

例如，约定按服务规定的间隔查两次，仍无变化就停止自动查询、转人工核对。只把第二次结果换成匹配 `R7` 的创建回执，并通过内容验收，就可以结束为 `complete`。两条路径都查了两次。实际阈值还要结合正常等待时间、同一错误的重试上限和任务总预算来定。

## ReAct 与可审计轨迹

[ReAct 论文](https://arxiv.org/abs/2210.03629)展示了推理与行动交错、再用环境观察推进任务的范式。工程系统可以采用“行动—观察—更新”的外部结构，但不应把私有推理文本当作审计依据。应记录可验证的决定摘要、工具名、参数来源、策略结果、观察和终态理由。

这样既能复盘“为什么调用了这个工具”，又不会依赖不可稳定复现的隐式思维过程。需要解释时，生成面向审计的结构化 rationale，例如选项、证据引用、约束与置信度。

## 错误如何回到循环

错误先分类，再决定是否继续：结构错误可让模型修参；授权拒绝通常不能重试；限流按服务器建议等待；网络瞬断可在幂等前提下退避；副作用状态未知则先查询状态。工具的自由文本错误不能直接控制循环，必须映射为稳定 code 和 retryability。

每次重试都消耗原任务预算，不能创建一个新的无限子预算。若结果晚到，按 call ID 与 state version 对账，禁止把旧结果盲目写进当前轮。

## 测试与可观测性

用预设的工具返回值测试首轮完成、多工具链、参数修复、重复动作、无进展、预算耗尽、审批暂停、转交、取消、迟到结果和恢复。对每条测试轨迹检查预算没有超支、终态后不再发起新动作。若要检验能否在有限时间内停下来，还得给等待和外部调用设限，并覆盖超时分支。

trace 为 run/turn/model/tool 分层，记录状态版本、剩余预算、动作指纹、结果码、progress delta 和终止原因。核心指标包括任务成功率、平均轮数、工具放大倍数、无进展率、重复动作率、预算终止率、p95 时长和每个成功任务成本。

## 常见误区

- 把“模型没有继续调用工具”直接当成功；
- 只设最大轮次，不设时间、费用与工具预算；
- 每轮重放所有原始输出，导致上下文膨胀；
- 工具失败后无分类地再次调用；
- 用措辞变化判断进展；
- 终态后仍接收旧 worker 写入；
- 把隐藏推理文本当作唯一审计记录。

## 小结

Run Loop 是状态机、预算器与证据循环的组合。观察必须来自版本化状态，动作先过确定性门禁，结果再写回，进展由可验证变化衡量。完成、放弃、升级、失败和取消都是正式终态；只有这样循环才会在该停时停，而不是靠轮数碰运气。

## 练一练

### 高频考点题 1：模型不再调用工具，算完成吗

一轮里模型没有再调用任何工具，直接输出了一段「已完成」的回复。运行时应该怎么判断？

- A. 模型没再调工具，就是完成了
- B. 继续循环直到达到最大轮次
- C. 再问模型一次「你确定已经完成了吗」，确认后进入完成状态
- D. 「完成」只是候选信号，还要检查产物、回执和业务不变量

**答案：D。** 把「模型没有继续调用工具」直接当成功是常见误区。终态除了成功和失败，还有主动不猜（abstain）、转人工（escalate）和取消。

### 高频考点题 2：只设 maxTurns 够不够

下面哪种预算设置最稳妥？

- A. 只设最大轮次，因为轮次已经间接限制了 token 和费用
- B. 同时限制轮次、工具调用、token、截止时间和费用
- C. 只设 token 上限
- D. 不设预算，由模型自己控制

**答案：B。** 一轮可能产生昂贵的工具调用，也可能用很少轮次拖到超时。重试不能另开一份无限的子预算。

### 高频考点题 3：怎么发现空转

Agent 连续几轮都在换个说法重复查同一件事。用什么判断它有没有进展最可靠？

- A. 看回复的措辞有没有变化
- B. 只要它还在调用工具、拿到新的返回，就说明有进展
- C. 看用了多少 token
- D. 计算进展指纹，连续没有可验证的业务进展就停止或转人工

**答案：D。** 只改措辞不算进展。尝试次数 attempt 计入重试预算，不算业务进展；确认业务状态推进、完成计算、按协议推进游标或验收结果才可计入，重复日志和无效变化不算。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [快手商业化效果营销一面：多 Agent 协作、Netty 与限流](../../../interview/kuaishou/ai/kuaishou-ai-4.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [快手 AI 应用开发实习二面：循环、记忆与重排](../../../interview/kuaishou/ai/kuaishou-ai-14.md)
- [快手 Data Agent 一面：记忆、循环与 Subagent](../../../interview/kuaishou/ai/kuaishou-ai-16.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../../interview/bytedance/base/bytedance-base-39.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [蚂蚁 Agent 一面：代码验收与运行循环](../../../interview/antfin/ai/antfin-ai-9.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [小红书 Agent 算法一面：研究停止、协作与租户](../../../interview/redbook/ai/redbook-ai-15.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [腾讯元宝风控实习一面：内容安全评测与 RAG 切分](../../../interview/tencent/ai/tencent-ai-33.md)
- [快手 AI 全栈一面：Skill 成本、Agent 链路与开发验收](../../../interview/kuaishou/ai/kuaishou-ai-9.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 相关机制阅读（不计专题频次）

- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)（有限原文交集：询问用了哪个多轮循环框架；名称未知，预算、终态、进展检测不属于已记录追问。不是完整专题被考察的证据，不计专题频次。）

## 参考资料

- [OpenAI Agents SDK — Running agents](https://openai.github.io/openai-agents-python/running_agents/)
- [OpenAI Agents SDK — Run reference](https://openai.github.io/openai-agents-python/ref/run/)
- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)
