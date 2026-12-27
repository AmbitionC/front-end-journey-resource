Planner 发出任务 `task-42`，Researcher 回了一条 `received`，随后同一份请求又到了。现在能把任务标成完成吗？该再做一遍吗？前一个判断要看任务结果，后一个要查这条消息和它要求的业务动作各自处理到了哪一步。

## 事件、命令与结果

先区分三类语义：命令请求某个 Agent 做事；事件陈述已经发生的事实；结果回应某次任务。它们可以经过同一队列，但重试、权限和完成语义不同。`SendEmail` 命令的重复可能有副作用，`EmailSent` 事件应是不可变事实，结果则要关联原命令。

[CloudEvents 规范](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/spec.md)把 event 与承载它的 message 分开，并定义 `id`、`source`、`specversion`、`type` 等上下文属性。在 [CloudEvents 1.0.2](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md) 中，`source + id` 标识一个事件，重投同一事件可据此判重。下面借用这种思路，把路由和关联信息放在消息信封里。

![Planner 经消息中间件向 Researcher 发出 task.requested，信封带 messageId、correlationId、causationId、type 和 planVersion；Researcher 回 received 只表示收到；中间件重投同一条消息，Researcher 按 messageId 去重丢弃；随后回报 running；Planner 改计划到版本 6 后，按版本 5 生成的结果迟到，只记录不覆盖新计划](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-multi-agent-messaging-dedup-late-anim.dark.png)
*图：沿 `msg-01` 追一次重投，再沿 `task-42` 追一次迟到。图中两次请求来自同一发件方，“已处理”指已登记这份请求。`received`、`running` 和提交结果是三个不同的进度点。*

## 一个可审计的消息信封

这是自定义信封示例。`data` 留空，只展示信封字段。`schemaVersion` 是这个应用的格式版本。

```json
{
  "messageId": "msg-01",
  "conversationId": "conv-7",
  "correlationId": "task-42",
  "causationId": "msg-00",
  "source": "agent://planner",
  "target": "agent://researcher",
  "type": "task.requested",
  "schemaVersion": "1.2",
  "planVersion": 5,
  "sentAt": "2026-07-16T10:00:00Z",
  "expiresAt": "2026-07-16T10:05:00Z",
  "contentType": "application/json",
  "data": {}
}
```

一个 `conversationId` 下可以有多个任务。`messageId` 标识一条消息，重投时沿用原 ID。假设 Researcher 直接回复 `msg-01`，回执用新的 `messageId`（如 `msg-02`），沿用 `correlationId=task-42`，把直接触发它的 `msg-01` 写入 `causationId`。这样既能找出同一个任务的所有消息，又能知道某条回复针对哪次请求。

`schemaVersion` 决定怎样解析，`planVersion` 表示依据哪版计划工作。接收方还要核对计划是否仍有效，按约定的结构校验 `data`，不能因为信封格式正确就信任内容。

[CloudEvents Primer](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/primer.md)解释了 context attributes、事件唯一性与传输绑定。敏感数据不应为了路由方便出现在可广泛索引的 context 字段中；只放最小标识，详细内容使用受控引用。

## 请求/响应与通知

[JSON-RPC 2.0](https://www.jsonrpc.org/specification)用请求 `id` 关联响应；notification 没有 `id`，接收方不返回响应。这个规则揭示了一个通用选择：如果发送方需要知道任务结果，就必须保留可关联标识；fire-and-forget 不能事后假装拥有完成保证。

对长任务，推荐分离：

1. `task.requested`：请求执行，是否受理由接收方另行确认。
2. `task.status.changed`：报告 pending、running、blocked、done 等状态。
3. `task.result.published`：提交结构化结果与证据，交给负责验收的一方。
4. `task.cancel.requested` / `task.cancelled`：请求取消与确认取消。

这里把应用回执 `received` 约定为“已收到”。传输层的 ACK 要看谁在向谁确认。例如 [RabbitMQ](https://www.rabbitmq.com/docs/confirms) 把生产者收到的发布确认和消费者给队列的处理确认分开。不能凭发布确认断言消费者已执行任务，也不能凭一条收件回执推断任务成功。AWS 的[异步通信指导](https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-integrating-microservices/asynchronous.html)也强调 callback、claim check、重试、死信和幂等处理等独立问题。

## 交付语义与去重

以 [SQS 标准队列](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html)为例，至少一次投递（at-least-once）允许重复和乱序。接收方在同一租户内按经过认证的 `source` 和 `messageId` 查收件记录。若 `msg-01` 已可靠入账且工作可恢复，重投不用再建任务。若只把“见过”写入去重表，待办却只放在内存，执行前进程一崩溃，重启后再丢弃重投就会漏做。

再看 `SendEmail`。同一封通知换了 `messageId` 重发，收件记录拦不住。要让实际发送服务按调用方和同一个[业务幂等键](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)识别这次发送。参数一致且已提交就复用结果，同键却换了收件人要拒绝。若外部服务不支持幂等，发送后回执又丢了，本地登记不能证明只发了一封，应先核对发送记录。

“exactly once”通常只是某一边界内的效果承诺，不代表网络只传一次。Agent 应把传输 ACK、消费提交和业务副作用三件事分别记录。去重记录有保留期，超过窗口的请求还得查业务对象或操作账本。

## 顺序、并发与状态同步

按资源 ID 分组能把相关消息送到一起。是否有序还取决于队列和消费方式。例如 [SQS FIFO](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html)按消息组维持入队顺序，不同组之间没有这个保证。若发送时就已乱序，按到达顺序消费仍可能先见结果、后见进度。

图里计划从 5 升到 6，基于 5 的结果只能留作核对。同一版计划内也可能乱序。假设计划仍是 5，任务已经验收为 `done`，随后才收到早先的 `running`。两条消息都写着 5，只比 `planVersion` 就挡不住状态倒退。

除了计划版本，还可以让任务记录有自己的版本号。比如验收时把记录从第 8 版改到第 9 版。旧进度仍要求 `expectedVersion=8`，在写入时做[版本条件检查](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_OptimisticLocking.html)就会失败。即使换成当前版本，也要检查状态是否允许从 `done` 退回 `running`。版本比较和状态限制要在同一次写入中生效，冲突时重读记录再判断。

多 Agent 不应通过互相转发完整聊天历史同步状态。共享权威账本保存任务状态，消息只携带变化和引用。若采用事件溯源，current view 是事件折叠结果；修正通过新事件而不是改写旧事件。

## 同一图内的子图怎样传递状态

跨进程的消息信封与同一运行时的子图状态传递是两个层次。以当前 [LangGraph 子图文档](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)为例，父子图共享状态键时，可把编译后的子图作为节点，让它读写声明的状态通道；状态 Schema 不同时，用包装节点显式把父状态映射为子图输入，再把子图输出映射回父状态。不能仅因有三个子图，就推断需要三套消息队列或复制完整聊天历史。

并行更新同一状态键时，要定义符合业务语义的 reducer 或先隔离结果再统一合并；简单拼接只适合确实允许追加的字段，不能解决同一事实互相矛盾。若 B 依赖 A 的输出，编排层应在 A 的结果通过结构、版本与业务校验后才解锁 B。跨进程或使用持久队列时，还得约定序列化、认证、去重和交付方式。同一进程里的工具调用也要检查权限，图内状态更新本身不保证外部动作幂等。

## 越过中间 Agent 时，什么必须继续传递

调用层级变了，任务契约不能随之变薄。Root 直接调用原本属于 Main 的子 Agent 时，应由运行时把受信任的目标、租户/权限范围、任务 ID、截止时间、输入版本和必要证据映射为该子 Agent 的输入，并把结果关联回当前计划。中间层原先负责的校验、预算与合并责任也要明确交给谁；“少一层”不意味着这些职责消失。

前面的 [LangGraph 子图通信方式](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#define-subgraph-communication)提供了一个具体参照：状态键不同时显式做输入/输出映射。JSON 只是载荷格式，共用 OS 线程或网络连接只是执行/传输选择，都不能证明子 Agent 已收到完整上下文。要检查实际输入快照与必填字段，不默认复制完整历史，也不把模型返回的权限字段当成授权来源。

## 兼容性与安全

新增可选字段之前，先检查旧消费者是否允许未知字段。例如旧消费者的 JSON Schema 设置了 [`additionalProperties: false`](https://json-schema.org/understanding-json-schema/reference/object)，带新字段的消息仍会校验失败。破坏性变更使用新 type 或 major version。消费者根据 `schemaVersion` 解析，不能让模型猜字段含义。

消息要认证来源并授权目标。即使签名有效，外部文本、URL 和工具结果仍可能包含不可信指令。假设 Researcher 收到一份资料的引用，执行时用户的读取权限已经撤销。读取服务要用已认证的身份、租户和[当前权限](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)复核这份资料，拒绝读取，不能根据旧消息里的授权描述放行。只把获准且必要的片段交给子任务，日志和追踪中也不复制令牌或完整聊天记录。

## 故障与测试

测试重复、乱序、迟到、丢 ACK、消费者崩溃、同 key 不同参数、旧 schema、取消与结果交叉、死信重放。关键断言：ACK 不推进 done；重复命令只有一个业务效果；旧 planVersion 不覆盖新状态；无法解析的版本进入隔离队列；重放不绕过当前权限。

监控队列深度、消息年龄、重复率、死信率、状态停留时间、迟到结果、版本冲突和 correlation 缺失。分布式 trace 使用 messageId/correlationId 关联，但避免把完整正文放进 span 属性。

## 小结

沿 `task-42` 查一次处理过程，先用消息 ID 和来源认出重投，用任务 ID 串起进度和结果，再查计划版本、任务状态与验收证据。若还要发邮件，单独查发送服务的操作记录。追踪到一条消息和确认一件事已经办成，需要的证据不同。

## 练一练

### 高频考点题 1：ACK 的含义

按图中的应用回执约定，Agent B 对一条任务消息返回 received（收件 ACK）。这能说明什么？

- A. 任务已经完成
- B. 任务结果已经正确
- C. 只说明消息已被接收，进度和结果要看另外的消息
- D. 说明任务已进入执行阶段，可以把任务标记为 running 并等待超时

**答案：C。** ACK、任务状态和结果是三件事。把「收到」当成「完成」是多 Agent 通信最危险的误解之一。

### 高频考点题 2：重复消息

系统是 at-least-once 投递，同一条「发送邮件」命令被投递了两次。发送服务在本次重试窗口内按业务幂等键原子去重。怎样避免重试造成重复发信？

- A. 依赖消息队列的 exactly once 投递保证，消费者不用额外处理
- B. 按 source + messageId 去重，有副作用的命令再加幂等键
- C. 让模型判断是否已经发过
- D. 不处理，重复发一封问题不大

**答案：B。** 实际系统多为 at-least-once，消息可能重复。去重表有保留周期，超过窗口的迟到重复还会出现，所以业务对象也要有唯一约束或操作账本。

### 高频考点题 3：迟到的结果

计划已经从版本 3 改到版本 4，这时收到一个基于版本 3 的子任务结果。应该怎么处理？

- A. 直接合并进当前状态
- B. 覆盖版本 4 的状态
- C. 让模型对比新旧计划，自己判断这个结果还能不能用
- D. 按 planVersion 对账，旧结果不能覆盖新状态

**答案：D。** 消息信封里的 planVersion 就是为了防止迟到结果污染新计划。状态更新应带期望版本，版本不匹配时拒绝覆盖并进入 reconcile。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [快手 AI 应用服务端日常实习一面：协作、上下文与评测](../../../interview/kuaishou/ai/kuaishou-ai-7.md)
- [快手 AI 应用服务端秋招三面：分布式 Agent、通信与 Lua](../../../interview/kuaishou/ai/kuaishou-ai-6.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [小红书与百度 Agent 面试合并记录：LangGraph 子图、Skill 与工程校验](../../../interview/redbook/ai/redbook-ai-2.md)
- [字节豆包 Seed Agent 开发一面：状态、容错与效果评测（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-20.md)
- [快手商业化效果营销一面：多 Agent 协作、Netty 与限流](../../../interview/kuaishou/ai/kuaishou-ai-4.md)
- [百度后端 Go / Agent 一面：会话恢复、记忆冲突与评测](../../../interview/baidu/ai/baidu-ai-2.md)
- [快手 Agent 面试：多智能体通信与推理模型](../../../interview/kuaishou/ai/kuaishou-ai-11.md)
- [小红书 Agent 算法一面：研究停止、协作与租户](../../../interview/redbook/ai/redbook-ai-15.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../../interview/alibaba/ai/alibaba-ai-36.md)
- [小红书 AI 研发一面：观测回放、多智能体与数据库](../../../interview/redbook/ai/redbook-ai-21.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
<!-- interview-source-history:end -->

## 参考资料

- [LangGraph — Use subgraphs](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)
- [CloudEvents — Specification](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/spec.md)
- [CloudEvents — Primer](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/primer.md)
- [JSON-RPC 2.0 Specification](https://www.jsonrpc.org/specification)
- [AWS — Asynchronous communication](https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-integrating-microservices/asynchronous.html)
