支付工具超时了。可能请求根本没到，也可能钱已经扣了，只是响应没回来。Agent 看到的都是“超时”，再发一次的后果却不同。恢复前既要查调用为什么超时，也要查业务动作到底执行到了哪一步。

## 失败信封

下面是 TypeScript 的失败记录类型。用 `operationId` 串起同一笔业务，`attempt` 记录第几次尝试。类型本身不会决定是否重试。

```ts
type AgentFailure = {
  category: 'transient' | 'rate_limit' | 'validation' | 'permission' |
    'partial_effect' | 'unknown' | 'permanent';
  retryable: boolean;
  operationId: string;
  attempt: number;
  stateVersion: number;
  sideEffectState: 'none' | 'not_started' | 'committed' | 'unknown';
  retryAfterMs?: number;
  evidence: string[];
};
```

工具适配器根据服务契约分类，保留错误码等证据。仍以这笔支付为例，网络故障可能是暂时的，但如果既不能确认提交，也不能确认未执行，`sideEffectState` 应记为 `unknown`。此时不能只看 `category` 或模型猜出的 `retryable` 就再扣一次。

![先给错误分类：可安全重试的瞬态失败就有上限地退避重试，参数或计划无效就修参或重新规划，未知或部分副作用先对账、必要时补偿，策略拒绝或永久错误直接停止或升级；前三类连同持久检查点进入继续处理，再由独立验收判断，通过才是已验证结果，失败或证据不足就成为未解决终态，按策略终止或升级](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-failure-recovery-classify-verify-anim-v2.dark.png)
*图：先看“未知 / 部分副作用”一行。写请求超时且结果不明，就走对账分支。只有可以安全重复的瞬态失败才走退避重试。最右侧验收看外部结果。*

图中的“继续处理”要以对账和可信状态为依据：已提交的动作读取既有结果，不再重发；只对仍有必要、获准且可安全执行的步骤继续操作。修参后重新执行、补偿失败或恢复后缺证据，都可能无法通过验收；保留未解决状态，再按策略终止或升级，不能把异常被捕获、输入被修正或补偿已发起当成任务完成。

## Retry 只处理瞬态失败

只读查询遇到短暂网络故障、[429 限流](https://www.rfc-editor.org/rfc/rfc6585.html#section-4)或部分 5xx 时，可按服务约定重试。写操作还要确认重复执行安全。AWS 的[限控重试建议](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel_mitigate_interaction_failure_limit_retries.html)（[REL05-BP03](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05-bp03.html)）要求限制尝试总数或总耗时，逐次拉长等待时间，并加随机抖动（jitter），避免所有请求同时重试。

假设一次查询总共允许 3 秒，收到响应时已用 800 毫秒，还要留 300 毫秒收尾。响应头 [`Retry-After`](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3) 可以是日期或等待秒数。若值为 `2`，最早也得等 2000 毫秒，`3000 − 800 − 2000 − 300 = −100`，本轮不能再发。只把值改成 `1`，还剩 900 毫秒。若次数允许且没有额外排队或退避，下一次调用的超时上限才是 900 毫秒。实际发出前要按[原截止时间](https://grpc.io/docs/guides/deadlines/)重算。

同一次依赖调用选一层负责重试，计入 SDK 已经做的尝试。假设 SDK、适配器、Agent、工作流四层各自都允许首次调用后再试 3 次，每次都失败且没有总预算截断，最终发到下游服务的请求最多有 `4 × 4 × 4 × 4 = 256` 次。如果每层是含首次在内共 3 次，上限则是 81 次。

## 非幂等操作与未知状态

[RFC 9110 的幂等方法章节](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)规定，多次相同请求的预期服务端效果与一次相同的方法才是幂等；客户端不应自动重试非幂等请求，除非知道其语义幂等或能确认原请求未应用。

第一次发出支付请求前就保存操作 ID、业务幂等键和关键参数。同一笔支付的多次尝试要沿用原键，执行服务也要[识别这个键并核对参数](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)。换了金额就不能当作原请求重放。

- 查到同一笔支付已经提交，核对订单、金额和终态后复用结果。
- 确认原请求未生效且不会再提交，或服务明确保证当前范围和有效期内同键重试安全，才考虑在授权和预算内重试。
- 只查到“暂无记录”，原请求可能还在路上。没有上述保证就保留 `unknown`，继续对账或转人工，不发起第二笔支付。

## Circuit Breaker 与背压

依赖连续失败或高延迟时，[AWS Circuit Breaker pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/circuit-breaker.html)建议打开断路器，快速失败，等待冷却后少量探测。断路器按依赖/操作维度，不要一次 API 故障让整个 Agent 服务停摆。

同时限制队列、并发和重试优先级。原始用户请求通常比后台重试优先；系统过载时 load shedding 或降级，不能把所有失败转成更多工作。

## Compensation 不是 rollback

分布式副作用通常不能原子回滚。工作流创建资源 A 后，步骤 B 确定失败，若业务要求撤销 A，可以发起取消预订、撤销草稿等补偿动作。补偿也可能失败，需要幂等与审计。把问题转给人工并没有自动抵消 A。

执行前记录补偿所需的信息。[补偿顺序](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)取决于业务依赖。换个前提，A、B 都完成后才出错，且 B 依赖 A，这时可能要先撤 B 再撤 A。两个独立预订可以先取消即将超过免费取消期限的那一个。退款不等于原支付从未发生，通知也无法从收件人记忆中撤回。最终状态标记 `compensated`、`partially_compensated` 或 `manual_intervention`。

## Durable Execution 与检查点

[Temporal 文档](https://docs.temporal.io/)描述持久执行在进程、网络或基础设施故障后从记录状态继续。持久化解决“控制流不丢”，不自动使外部活动幂等。[Workflow 重放](https://docs.temporal.io/workflow-execution)要让决策与事件历史一致。[Activity](https://docs.temporal.io/activity-definition)封装外部动作，可能被再次执行，要配置超时和重试并落实业务幂等。

自己保存检查点（checkpoint）时，记下计划和状态版本、操作 ID、尝试次数、原截止时间、审批范围、结果引用和摘要值。状态转换与检查点要一致。即使本地记录一致，外部提交也可能早于这次记录。

例如支付成功后进程崩溃，检查点仍停在“支付中”。重启后按原操作 ID 查到已支付，就补记结果，不再扣款。继续发货前，执行器仍要检查当前订单、计划版本、权限和剩余预算。若发货授权已撤销，保留已支付的事实，暂停发货，交给有权限的人处理。

## 子图“跑偏”时先修订语义，再决定重跑

工具超时是执行失败，子图依据错误目标得出结论则是语义失败，不能都用退避重试处理。先保存失败输入、输出、证据和检查点，确认是缺少上下文、工具结果错误、路由错误还是验收不满足；修订任务契约、补证据或重新规划后，从最近仍可信的边界创建新 attempt，旧结果和依赖它的下游产物标记失效。重复执行同一错误计划不算恢复。

以本次核验的 [LangGraph Time Travel 文档](https://docs.langchain.com/oss/python/langgraph/use-time-travel)为例，从旧检查点回放会重新执行其后的节点，包括模型和 API 调用；默认子图由父图作为一个整体检查点边界处理，若要在子图内部恢复，需要相应的独立检查点历史。不能从“有 checkpoint”推断任意节点内语句都能继续，也不能推断外部副作用只执行一次。恢复前仍要对账、检查幂等和剩余预算；这是框架机制示例，其他引擎按自身恢复合同实现。

## 降级、升级和终止

备用数据源、缓存结果、只读模式或减少功能可作为显式降级。输出标注新鲜度和缺失，不把降级冒充完整成功。策略拒绝不重试；参数错误修正后作为新 attempt；权限缺失请求用户/管理员；永久业务错误进入 terminal。

无进展 loop guard 检测同一调用/错误重复、证据不增长和计划来回切换。停止时返回已完成、未知状态、补偿情况、阻塞和建议，不只说“失败”。

## 测试与观测

故障注入覆盖 timeout 前/后提交、429、间歇 5xx、慢依赖、进程崩溃、checkpoint 损坏、重复消息、补偿失败和权限撤销。断言重试次数/间隔、断路器状态、没有重复副作用、恢复后继续正确步骤、terminal 错误不重试。

Trace 记录 operation ID、attempt、错误类别、sideEffectState、backoff、circuit state、checkpoint、对账与补偿。指标包括恢复成功率、重试放大系数、unknown 时长、断路器打开、补偿成功、人工介入和用户可见失败。报警基于症状和预算，不为每次预期重试制造噪声。

## 小结

回到最初的超时。先用操作 ID 查业务结果，再决定还有什么动作需要执行。每次继续前都核对当前权限、剩余时间与尝试次数。对账仍缺证据时，把已知和未知的部分分别交代清楚，不能把“异常已处理”写成“业务已完成”。

## 练一练

### 高频考点题 1：支付超时

一次支付工具调用超时了，结果未知。下一步应该？

- A. 立刻重试支付
- B. 直接标记为成功，继续执行后续的发货步骤
- C. 直接标记为失败，告诉用户重新下单支付
- D. 先按幂等键查真实状态

**答案：D。** 支付、发送、创建等非幂等操作超时后处于 unknown，先对账再决定。

### 高频考点题 2：多层重试

SDK、工具适配器、Agent 和工作流各自重试 3 次，会怎样？

- A. 可靠性提高到原来的 4 倍
- B. 只有最外层的重试会生效
- C. 没有影响，重试是免费的，多试几次总能成功
- D. 一次调用会被成倍放大成很多次

**答案：D。** 同一调用链尽量由一层承担重试，各层实际尝试（含 SDK 内置重试）的放大次数要计入端到端总预算，并受总截止期限限制。只有可安全重试的瞬态失败才重试。

### 高频考点题 3：compensation

工作流已经创建了资源 A，步骤 B 失败。compensation 是什么？

- A. 数据库事务回滚，恢复到完全相同的状态
- B. 用业务操作撤销或抵消已完成的步骤
- C. 把整个工作流从头再跑一遍
- D. 忽略已创建的资源，等人工清理

**答案：B。** 分布式副作用通常不能原子回滚。执行前要记录补偿所需信息，按业务依赖安排补偿，例如 B 依赖 A，应先解除 B 的依赖再撤销 A；互不依赖的步骤可并行或按期限安排。

## 出现于（热度来源）

来源归属说明（同一面经页，不另计次）：

- [百度部分（小红书与百度合并记录）：LangGraph、Skill 与工程校验](../../../interview/redbook/ai/redbook-ai-2.md)；对应合并页中已明确标出的百度部分。

<!-- interview-source-history:start -->
- [美团后端 AI 一面：工具恢复、中断与代码上下文](../../../interview/meituan/ai/meituan-ai-7.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [快手 AI 应用服务端秋招三面：分布式 Agent、通信与 Lua](../../../interview/kuaishou/ai/kuaishou-ai-6.md)
- [字节 Agent 应用开发：工具调用、记忆与评测](../../../interview/bytedance/base/bytedance-base-91.md)
- [小红书与百度 Agent 面试合并记录：LangGraph 子图、Skill 与工程校验](../../../interview/redbook/ai/redbook-ai-2.md)
- [字节豆包 Seed Agent 开发一面：状态、容错与效果评测（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-20.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [腾讯微信支付后台开发日常实习一面](../../../interview/tencent/ai/tencent-ai-5.md)
- [字节 AML / 火山方舟 AI Infra 一面：Agent Runtime、OS 与网络（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-17.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
<!-- interview-source-history:end -->

## 补充学习阅读（不重复计次）

- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)（补充阅读入口；同一来源在上方已有记录，本节重复列出不再增加频次。）

## 参考资料

- [AWS — Control and limit retry calls](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel_mitigate_interaction_failure_limit_retries.html)
- [RFC 9110 — Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
- [AWS — Circuit breaker pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/circuit-breaker.html)
- [LangGraph — Time travel](https://docs.langchain.com/oss/python/langgraph/use-time-travel)
- [Temporal — Documentation](https://docs.temporal.io/)
