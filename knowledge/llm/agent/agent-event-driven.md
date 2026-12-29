事件驱动 Agent 把长任务拆成可持久化、可重放、可由不同 worker 处理的状态变化。它适合审批等待、后台研究、外部回调、并行工具和跨服务编排；代价是必须明确消息意图、交付语义、去重、顺序与关联方式。

## 命令、事件与查询不要混用

命令表达“请某个能力做事”，可能被接受或拒绝；事件表达“某件事已经发生”，不应命名一个必须执行它的接收者；查询请求当前信息，不应偷偷产生副作用。三者可以使用同一 broker，却需要不同命名、权限和重试策略。

例如 `GenerateReport` 是命令，`ReportGenerated` 是事件，`GetReportStatus` 是查询。把命令伪装成事件会让多个消费者误执行；把事件当任务队列又会失去事实广播与独立投影能力。

## 事件信封先于业务数据

[CloudEvents 规范](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/spec.md)提供统一事件上下文，要求 `id`、`source`、`specversion` 和 `type` 等属性，并说明相同 `source + id` 可被视作重复。业务 payload 放在 `data`，schema 版本、时间和内容类型放在明确字段。

```json
{
  "specversion": "1.0",
  "id": "evt_01J...",
  "source": "/agents/research/run_42",
  "type": "com.example.agent.tool.completed.v1",
  "subject": "call_17",
  "time": "2026-07-16T03:00:00Z",
  "datacontenttype": "application/json",
  "data": { "resultRef": "obj_abc", "runVersion": 8 }
}
```

event ID 标识这一个事实；correlation ID 关联同一业务流程；causation ID 指向导致当前事件的上一个消息。三者不能合并：同一流程包含许多唯一事件，重放时又要保留因果链。

![生产者发出带标准信封的事件：event id 标识这一个事实，correlation id 关联同一业务流程，causation id 指向上一条消息；事件进入持久队列，按至少一次交付，可能重复、乱序或迟到；消费者在同一事务里按 source 加 id 去重并用唯一约束挡竞态，比对 expectedVersion 不让迟到的旧版本覆盖，再写投影并标记已处理，结果成为已验证的 observation，由调度器决定是否开启下一轮，而不是直接触发模型；处理失败先分类，暂时性错误退避加 jitter 后重试，永久错误和毒消息进入死信队列，修好根因后核对处理与外部副作用；同一原事件安全重投保留 source/id，新纠正事件另发新 ID 并关联原事件与原业务操作键](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-event-driven-envelope-consumer-dlq-anim-v2.dark.png)
*图：交付按至少一次设计，消费者依靠幂等效果与去重表抵御重复，而不是假设 exactly once。*

## 至少一次与幂等消费者

生产者写入成功但没收到确认、broker 重新投递、消费者处理成功后确认丢失，都可能产生重复。系统应公开声明 delivery contract。常见的“至少一次”意味着消息不会轻易丢，但消费者可能多次看到同一事件。

消费者在同一事务中检查 `(source, id)` 去重记录、验证 state version、写业务变化和标记已处理。单纯先查再写存在竞态，需要唯一约束或条件更新。外部副作用还要使用稳定 operation/idempotency key；本地去重表无法阻止远端已执行却回执丢失。

[CloudEvents Primer](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/primer.md)解释了 source、id 与重复处理等设计背景。规范统一事件格式，但不承诺 broker 的 exactly-once 交付；传输和应用语义仍需系统自己定义。

## 顺序、版本与状态投影

全局顺序昂贵且通常没有必要。可按 run ID 或 aggregate ID 分区，保证同一实体内相对顺序；跨实体流程使用显式依赖和 join。每个状态事件携带 `expectedVersion`，投影仅在当前版本匹配时应用。较旧事件进入 stale/duplicate 路径，缺口则等待、补拉或触发修复。

事件存储是事实流，projection 是便于读取的派生状态。消费者升级后可从历史重建新投影，但必须固定 schema 与变换版本。事件一旦发布不原地修改；需要纠错就发布补偿/更正事件。

## 异步消息与 Agent 状态

审批、外部 webhook 和工具结果到达时间不可预测。[Temporal 的 Workflow message passing 文档](https://docs.temporal.io/encyclopedia/workflow-message-passing)讨论 Signal、Update 和 Query 等向长运行 workflow 传递消息的方式。无论使用 workflow 引擎还是 broker，处理器都应先验证 run/tenant/call ID、当前状态和消息版本，再迁移状态。

“工具完成”事件不应直接触发模型。它先进入持久收件箱，完成 schema、来源、重复、权限和状态检查，然后写入已验证 observation，再由调度器决定是否开启下一轮。这样突发回调不会造成并发模型调用互相覆盖。

## N个跨系统子任务怎样持久Join

先冻结本次运行必须完成的子任务ID集合及planVersion，再持久保存每个childId的状态与结果引用。成功、失败、取消和超时分别建模；“所有已收到回执都成功”不等于“所有必需子任务已成功”，不能只累加一个完成数。

回执携带runId、planVersion、childId、attempt与唯一事件ID。验证来源与租户后，所有会改变该运行完成条件的处理器按一致顺序先锁定同一父runId/planVersion行，再检查版本并幂等更新子任务。以READ COMMITTED等能让后续检查看到前一持锁事务已提交结果的明确协议进行“全部完成”判定；采用其他隔离方案时，需等价的串行化与冲突重试保证。仅把子状态更新与父CAS放进各自事务，仍可能发生最后两个回执互相看不到而漏唤醒。重复成功回执不重复计数，过期尝试不覆盖新终态。当本版本所有必需子任务满足成功条件时，以条件更新将父状态从WAITING改为READY，并在同一事务写唯一后续命令的outbox。独立派发器投递后续命令，消费者仍按稳定操作ID幂等处理；“发一次消息”本身不等于端到端只执行一次。

例如三个child中两个成功、一个永久失败，按合同让父任务失败、转人工或接受明确的部分结果，不把它算作三次成功；期限内没回执则查询对账或进入超时策略。计划变化应产生新版本，旧回执留作审计。测试重复、乱序、并发最后两个回执、父状态提交后派发前崩溃及子任务成功但回执丢失。这里是建立在事件身份、状态与幂等基础上的应用设计，不是CloudEvents或Temporal自动承诺的Join实现。

## Retry、DLQ 与重放

错误分为暂时性、永久性和毒消息。暂时性错误按指数退避与 jitter 重试；schema 不兼容、权限拒绝或业务不变量失败通常直接进入隔离队列。达到最大尝试次数后进入 DLQ，保留原事件、错误分类、消费者版本和尝试历史。

DLQ 不是垃圾桶。运维者先修复根因，查清原事件是否已提交处理及外部副作用。若原处理未提交、重投安全，同一原事件保留 `source + id`，成功处理过的重复会被去重；不要靠换 ID 绕开去重。若业务需要产生新的纠正或显式重处理事件，应分配新的事件身份，保留 original ID/correlation 和同一逻辑外部操作的幂等键，重新校验当前权限与状态。不原地修改原事件，未知副作用先对账。

## 事件契约与演进

事件 type 包含稳定业务含义，schema 使用兼容演进：新增可选字段、保持旧字段语义、不改变单位和枚举含义。破坏性变化发布新 type/version，并在迁移期让消费者明确订阅版本。生产者契约测试与消费者契约测试都要进入 CI。

payload 只携带必要数据。大文档使用不可变对象引用、hash、权限范围和过期时间；消费者读取时重新授权。不要把密码、token、整段提示或用户隐私复制到每个事件和日志。

## 测试与观测

测试重复、乱序、延迟、丢确认、消费者崩溃、分区再平衡、schema 升级、DLQ 重放和跨租户伪造。断言最终投影一致、一个副作用最多生效一次或可对账，并且任何未知状态都不会被当成成功。

指标包括生产/消费 lag、重复率、stale 事件、重试放大、DLQ 深度、投影版本缺口和端到端 correlation 延迟。trace 通过 event/correlation/causation ID 连接生产者、broker、消费者、状态迁移和后续结果事件。

## 常见误区

- 用一个 `messageId` 同时承担事件身份与业务关联；
- 假设 broker 提供 exactly once，所以消费者不做幂等；
- 所有消息都命名为 `AgentTask`，无法判断事实还是命令；
- 出错无限立即重试，造成队列风暴；
- DLQ 修复后原样重放非幂等命令；
- 让迟到事件覆盖更高版本状态；
- 在事件里散播凭证和大段敏感正文。

## 小结

事件驱动编排把等待和跨服务协作变成持久事实流。标准信封提供身份与类型，correlation 建立业务链，至少一次交付要求去重和幂等，版本化投影抵御乱序，Retry/DLQ 支持可审计恢复。只有明确这些契约，异步 Agent 才不会把“最终到达”变成“重复执行”。

## 练一练

### 高频考点题 1：命令、事件和查询

下面哪个名字表示「事件」？

- A. `GenerateReport`
- B. `ReportGenerated`
- C. `GetReportStatus`
- D. `AgentTask`

**答案：B。** 事件陈述已经发生的事实；`GenerateReport` 是命令，请某个能力做事；`GetReportStatus` 是查询，不应产生副作用。把所有消息都叫 `AgentTask`，就分不清是事实还是命令。

### 高频考点题 2：三个 ID

关于 event ID、correlation ID 和 causation ID，下面说法正确的是？

- A. 三者可以合并成一个 messageId
- B. correlation ID 用来对同一事件去重，event ID 用来串联流程
- C. event ID 标识事实，correlation 关联流程，causation 指向原因
- D. causation ID 和 event ID 永远相同

**答案：C。** 同一流程里有很多唯一事件，重放时还要保留因果链，所以三个 ID 各管一件事。去重靠的是 source + event ID。

### 高频考点题 3：DLQ 重放

死信中原命令的处理事务未提交，根因已修复并已确认重投安全。应该怎样重新投递？

- A. 保留同一原事件的 source + id 与业务操作幂等键，重新投递
- B. 无论是否处理成功，都换一个新事件 ID 来绕过原去重记录
- C. 直接修改原事件内容后重放
- D. DLQ 里的消息直接删掉

**答案：A。** 失败事务没有提交已处理记录，保留原身份可让它正常重新消费；已提交的重复会被去重。只有新的纠正或显式重处理事件才使用新身份，仍需关联原事件和稳定逻辑操作键，不能绕过幂等保护。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [网易云全栈一面：评估闭环、异步任务与数据查询](../../../interview/netease/fullstack/netease-fullstack-1.md)
- [阿里 Token Foundry AI 应用研发一面：Critic、上下文与幂等](../../../interview/alibaba/ai/alibaba-ai-17.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-37.md)
<!-- interview-source-history:end -->

## 参考资料

- [CloudEvents — Specification](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/spec.md)
- [CloudEvents — Primer](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/primer.md)
- [Temporal — Workflow message passing](https://docs.temporal.io/encyclopedia/workflow-message-passing)
