多智能体系统中的消息既要承载业务内容，也要表达身份、因果、版本与交付状态。最危险的误解是把“消息已收到”当成“任务已完成”，或把重复消息当成新的指令再次执行副作用。

## 事件、命令与结果

先区分三类语义：命令请求某个 Agent 做事；事件陈述已经发生的事实；结果回应某次任务。它们可以经过同一队列，但重试、权限和完成语义不同。`SendEmail` 命令的重复可能有副作用，`EmailSent` 事件应是不可变事实，结果则要关联原命令。

[CloudEvents 规范](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/spec.md)把 event 与承载它的 message 分开，并定义 `id`、`source`、`specversion`、`type` 等上下文属性；`source + id` 可用于识别重复事件。Agent 协议可借用这种 envelope，而不是把路由信息混入自然语言正文。

![Planner 经消息中间件向 Researcher 发出 task.requested，信封带 messageId、correlationId、causationId、type 和 planVersion；Researcher 回 received 只表示收到；中间件重投同一条消息，Researcher 按 messageId 去重丢弃；随后回报 running；Planner 改计划到版本 6 后，按版本 5 生成的结果迟到，只记录不覆盖新计划](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-multi-agent-messaging-dedup-late-anim.dark.png)
*图：received 只确认收到，running 是进度，result 才是结果；重投靠 messageId 去重，迟到结果按 planVersion 对账。*

## 一个可审计的消息信封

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

`messageId` 标识这一次消息；`correlationId` 把请求、进度和结果归为同一任务；`causationId` 形成因果链；`schemaVersion` 支持演进；`planVersion` 防止迟到结果污染新计划。正文 `data` 仍要按 schema 校验并视为不可信输入。

[CloudEvents Primer](https://github.com/cloudevents/spec/blob/ce@stable/cloudevents/primer.md)解释了 context attributes、事件唯一性与传输绑定。敏感数据不应为了路由方便出现在可广泛索引的 context 字段中；只放最小标识，详细内容使用受控引用。

## 请求/响应与通知

[JSON-RPC 2.0](https://www.jsonrpc.org/specification)用请求 `id` 关联响应；notification 没有 `id`，接收方不返回响应。这个规则揭示了一个通用选择：如果发送方需要知道任务结果，就必须保留可关联标识；fire-and-forget 不能事后假装拥有完成保证。

对长任务，推荐分离：

1. `task.requested`：命令被接受或拒绝；
2. `task.status.changed`：pending/running/blocked/done；
3. `task.result.published`：结构化结果与证据；
4. `task.cancel.requested` / `task.cancelled`：请求取消与确认取消。

ACK 只说明 broker 或 Agent 接收了消息。AWS 的[异步通信指导](https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-integrating-microservices/asynchronous.html)也强调 callback、claim check、重试、死信和幂等处理等独立问题；消息系统不能替业务状态机决定成功。

## 交付语义与去重

实际系统多为 at-least-once：消息可能重复，但不轻易丢。消费者用 `source + messageId` 去重，并为有副作用命令使用业务幂等键。去重表要有保留周期；超过窗口的迟到重复仍可能重新出现，因此业务对象还需要唯一约束或操作账本。

“exactly once”通常只是某一边界内的效果承诺，不代表网络只传一次。Agent 应把传输 ACK、消费提交和业务副作用三件事分别记录。

## 顺序、并发与状态同步

全局顺序昂贵且通常不必要。按 `conversationId` 或资源 ID 分区，只保证相关消息的局部顺序；不同任务可并行。每次状态更新带 `expectedVersion`，接收方使用 compare-and-set：版本不匹配时拒绝覆盖并进入 reconcile。

多 Agent 不应通过互相转发完整聊天历史同步状态。共享权威账本保存任务状态，消息只携带变化和引用。若采用事件溯源，current view 是事件折叠结果；修正通过新事件而不是改写旧事件。

## 同一图内的子图怎样传递状态

跨进程的消息信封与同一运行时的子图状态传递是两个层次。以当前 [LangGraph 子图文档](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)为例，父子图共享状态键时，可把编译后的子图作为节点，让它读写声明的状态通道；状态 Schema 不同时，用包装节点显式把父状态映射为子图输入，再把子图输出映射回父状态。不能仅因有三个子图，就推断需要三套消息队列或复制完整聊天历史。

并行更新同一状态键时，要定义符合业务语义的 reducer 或先隔离结果再统一合并；简单拼接只适合确实允许追加的字段，不能解决同一事实互相矛盾。若 B 依赖 A 的输出，编排层应在 A 的结果通过结构、版本与业务校验后才解锁 B。只有跨进程、持久队列或外部 Agent 通信时，再增加前文的序列化、认证、去重与交付协议；图内状态更新本身不自动提供外部副作用幂等。

## 越过中间 Agent 时，什么必须继续传递

调用层级变了，任务契约不能随之变薄。Root 直接调用原本属于 Main 的子 Agent 时，应由运行时把受信任的目标、租户/权限范围、任务 ID、截止时间、输入版本和必要证据映射为该子 Agent 的输入，并把结果关联回当前计划。中间层原先负责的校验、预算与合并责任也要明确交给谁；“少一层”不意味着这些职责消失。

前面的 [LangGraph 子图通信方式](https://docs.langchain.com/oss/python/langgraph/use-subgraphs#define-subgraph-communication)提供了一个具体参照：状态键不同时显式做输入/输出映射。JSON 只是载荷格式，共用 OS 线程或网络连接只是执行/传输选择，都不能证明子 Agent 已收到完整上下文。要检查实际输入快照与必填字段，不默认复制完整历史，也不把模型返回的权限字段当成授权来源。

## 兼容性与安全

schema 演进遵循向后兼容：新增可选字段，旧消费者忽略未知字段；破坏性变更使用新 type 或 major version。消费者根据 schemaVersion 解析，不能让模型猜字段含义。

消息必须认证来源并授权目标；数字签名能证明完整性，却不能证明内容安全。来自外部 Agent 的文本、URL、工具结果仍可能提示注入。执行前重新做权限、参数和策略校验。消息日志按数据分类脱敏，避免把令牌和用户内容复制到每个队列与 trace。

## 故障与测试

测试重复、乱序、迟到、丢 ACK、消费者崩溃、同 key 不同参数、旧 schema、取消与结果交叉、死信重放。关键断言：ACK 不推进 done；重复命令只有一个业务效果；旧 planVersion 不覆盖新状态；无法解析的版本进入隔离队列；重放不绕过当前权限。

监控队列深度、消息年龄、重复率、死信率、状态停留时间、迟到结果、版本冲突和 correlation 缺失。分布式 trace 使用 messageId/correlationId 关联，但避免把完整正文放进 span 属性。

## 小结

多智能体通信是一套协议与状态机：类型化信封表达身份、因果和版本；ACK、任务状态与结果相互分离；at-least-once 通过去重和幂等吸收；局部顺序和版本检查保护共享状态；安全校验在消费边界重新执行。这样消息才是可追踪协作，而不是互相发送自然语言的黑箱。

## 练一练

### 高频考点题 1：ACK 的含义

Agent B 对一条任务消息返回了 ACK。这能说明什么？

- A. 任务已经完成
- B. 任务结果已经正确
- C. 只说明消息已被接收，进度和结果要看另外的消息
- D. 说明任务已进入执行阶段，可以把任务标记为 running 并等待超时

**答案：C。** ACK、任务状态和结果是三件事。把「收到」当成「完成」是多 Agent 通信最危险的误解之一。

### 高频考点题 2：重复消息

系统是 at-least-once 投递，同一条「发送邮件」命令被投递了两次。怎么保证只发一封？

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
