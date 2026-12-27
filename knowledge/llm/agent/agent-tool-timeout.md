下单工具在第 4 秒超时了，页面还没拿到订单号。订单可能根本没建，也可能已经建好，只是回执没送到。**先查这笔下单操作的状态。** 如果已经提交，就取回订单号。暂时查不到结果，先标成未知，别急着再下一单。

## Deadline 与 Timeout 的层次

全局截止时间（deadline）限定这次任务最晚何时答复用户。单次超时（attempt timeout）限定一次调用最多等多久。连接、首字节和读取还可以各自设限。先给校验和回复留出时间，再分配这次等待的预算。

```text
remaining = globalDeadline - now
attemptTimeout <= remaining - validationReserve - responseReserve
```

例如全程只有 10 秒，单次最多等 4 秒，预留 0.4 秒核实结果、0.5 秒回复。第 4.3 秒查清第一次尝试已经取消，且确认没有下单。如果允许重试，先等 0.8 秒，第二次最多还能等 `10 − 4.3 − 0.8 − 0.4 − 0.5 = 4` 秒。排队或查询多花的时间也要扣掉，发出前按当前时间重算。

## Abort 是请求，不是事实

[WHATWG DOM 关于 abort ongoing activities 的规范](https://dom.spec.whatwg.org/#aborting-ongoing-activities)定义了 `AbortSignal`、abort reason 和 API 对 abort 的响应机制。它传递的是取消意图；具体 API 可能在不同阶段观察到信号，远端服务也可能已经提交或根本不支持取消。

因此状态至少区分 `timeout_observed`、`cancel_requested`、`cancelled_confirmed`、`committed` 与 `unknown`。例如调用 `controller.abort()` 时不传原因，默认原因是 `AbortError`。用 `AbortSignal.timeout(4000)` 创建的信号到时则是 `TimeoutError`。即使本地 Promise 因此结束，也不能把订单标为“未创建”。看图时比较两次超时之后查到的结果。

![工具超时处理（可逐步播放，全局 deadline 10 秒）：第 1 次尝试带 operationId op-7 调用，4 秒没拿到结果就请求取消并查询状态，确认已取消后过重试闸门，退避 0.8 秒；第 2 次尝试仍用 op-7，又超时，查询发现远端其实已提交，于是取回原结果校验后完成，用时 9.5 秒，没有重复执行](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-tool-timeout-cancel-reconcile-anim-v2.dark.png)
*图：同一笔 `op-7`，第一次尝试确认无副作用，第二次却已提交。第 9.3 秒查到订单，第 9.5 秒校验完成。时间是教学设定。*

## 为副作用建立 Operation ID

把一笔下单意图记为 `operationId = op-7`，两次尝试分别编号。幂等键让服务端认出重复请求。同一笔操作复用下游认可的键，用户另下一单才换键。服务端要在调用者和操作类型的范围内核对键和参数，把去重记录与业务变更原子地提交。同键同参数按约定返回已有状态或结果，同键不同参数拒绝。见 [AWS 的幂等 API 设计](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)。

例如约定 `GET operation/{id}` 可查 `not_started`、`running`、`committed`、`cancelled`、`failed` 或 `unknown`。查不到记录时，旧请求可能仍在路上。高风险写如果没有可靠的查询或去重保障，就暂停并对账，必要时转人工。

## 什么时候可以自动重试

[RFC 9110 的 Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)解释了幂等语义，并限制客户端在不知道重复是否安全时自动重试非幂等请求。幂等说的是重复请求对目标资源的预期效果相同，不能靠把方法名改成 PUT 来实现。即使 POST 带了键，也要确认下游实际去重，且键仍在有效期内。例如 [Stripe 的幂等请求说明](https://docs.stripe.com/api/idempotent_requests)指出，API v1 的旧键被清除后再用，服务会按新请求处理。

只在错误确实可能恢复、业务允许安全重复、当前授权有效、次数和时间都有余量时重试。已提交就取回结果，副作用未知就先查清。授权拒绝、参数错误和业务冲突通常需要重新授权、修参或停止。

还要数清各层会发几次。假设 Agent 最多调用 2 次，每次 SDK 最多尝试 3 次，网关对每次请求又最多尝试 2 次。若每层都用满次数，最下游会收到 `2 × 3 × 2 = 12` 次请求，三个上限都含首次。可以指定一层负责重试，其他层关闭重复重试，或让各层共享剩余次数和截止时间。[AWS 对多层重试的分析](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)解释了这种放大。

## Backoff、Jitter 与 Retry-After

许多客户端同时重试，会给故障中的服务再添一波流量。[AWS Retry with backoff 指南](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)介绍了指数退避。[Full Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) 在本轮上限内随机选等待时间。下面用毫秒计，第一次重试从 `attempt = 0` 算起，若随机数为 0.8，就等 800 毫秒。

```ts
const baseMs = 1000, maxDelayMs = 8000, attempt = 0;
const cap = Math.min(maxDelayMs, baseMs * 2 ** attempt);
const delay = Math.random() * cap;
console.log(delay);
```

只改一个条件。若第 4.3 秒收到可信的 `Retry-After: 5`，按服务提示至少等 5 秒，就只剩 0.7 秒，连预留的 0.9 秒都不够。此时停止本轮重试，不能为了赶截止时间把 5 秒缩成 0.8 秒。[RFC 9110 §10.2.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3)还允许用 HTTP 日期表示等待到何时。

## Cancel 后的三路状态

先看取消的对象。用户撤销了整笔下单意图，就停止新尝试并核清在途结果。图中只取消了超时的那一次尝试，下单意图仍有效。

- **cancelled** 表示已确认该次尝试没有产生效果且不会再提交。只有服务允许同一操作继续尝试、并通过上述检查，才可重试。如果取消已是整笔操作的终态，就停止。
- **committed** 表示已经提交。获取原结果并验证，不重复执行。
- **unknown** 表示尚未查清。隔离任务，持续对账或转人工，不宣称成功或失败。

有些系统只能做到 best-effort cancel。API 应返回 cancellation receipt 或最终 operation state，而不是布尔 `cancelled=true` 掩盖竞态。工具执行到不可取消的提交点后，应明确返回 too-late/committed。

## 迟到结果如何处理

本地停止等待后，旧 attempt 仍可能回调。结果带 operation/call ID、attempt 和 state version，进入 reconcile inbox。若它证明同 operation 已提交，就更新操作账本并阻止重试；若当前 run 已终止，保存审计并按业务决定通知或补偿，不能直接写入旧 Agent 上下文。

迟到结果不是天然无效，也不是天然可信。它仍需完整 schema、来源、策略和新鲜度验证。相同 operation 多个冲突结果触发异常，不能按“最后到达覆盖”。

## 与 Agent 工具层结合

[OpenAI Agents SDK tools 文档](https://openai.github.io/openai-agents-python/tools/)中，Python 的异步 `@function_tool` 可设 `timeout`。默认超时会向模型返回错误信息，设置 `timeout_behavior="raise_exception"` 则抛出 `ToolTimeoutError`。两种路径都要由应用另查远端副作用。

工具可返回 `code`、`retryable`、`operationStatus`、`retryAfterMs`、`operationId`。写入结果未知时，执行层将这笔操作标为 `SIDE_EFFECT_STATUS_UNKNOWN`，拦住重复写，只允许获准的查询与对账。即使模型再次提议下单，也不能绕过这道检查。

## 批量与并行调用

并行工具共享全局 deadline，但每个有独立 attempt budget。取消父任务时向所有 children 发 cancel，随后逐一收集 confirmed/committed/unknown；不能因为主 Promise 结束就认为资源已释放。

批量操作最好为每项分配 child operation ID，并返回 per-item 状态。部分成功时只对明确未开始且可幂等的 item 重试，已提交项进入结果聚合，未知项进入查询。

## 测试与可观测性

故障注入覆盖连接前超时、请求到达后断线、提交后回执丢失、取消与提交竞态、状态查询超时、重复 key、相同 key 不同参数、迟到成功和 retry storm。断言不会因本地 timeout 重复产生副作用。

记录 global deadline、attempt、timeout 阶段、cancel request/receipt、operation state、idempotency key hash、backoff、late result 和 reconcile outcome。指标包含 timeout 率、确认取消、已提交、unknown、重试成功、重试放大、迟到结果、重复副作用和 deadline 违约。

## 常见误区

- 捕获 AbortError 后标记远端失败；
- 每次重试生成新 idempotency key；
- 非幂等写 timeout 后自动换工具重做；
- attempt timeout 独立于全局 deadline；
- 所有错误都指数退避，包括权限和参数错误；
- 忽略迟到结果或直接覆盖当前状态；
- cancel API 返回已接收，就宣称已回滚；
- 并行父任务结束后不清理和对账子任务。

## 小结

到点先停止等待，按操作编号查状态。已提交就取回核验，结果未知就先对账。只有用户仍要下单、服务能防重复、错误可恢复且次数和时间都够，才再试。

## 练一练

### 高频考点题 1：超时意味着什么

创建订单的工具调用超时了，本地捕获到 AbortError。下面说法正确的是？

- A. 订单一定没有创建
- B. 订单一定创建成功了
- C. 本地只是停止等待，远端状态未知，要查询确认
- D. 可以生成一个新的幂等键再发一次，确保订单创建成功

**答案：C。** 超时是观察边界，不是远端事实，Abort 也只是取消意图。每次重试换新幂等键，等于失去去重保护。

### 高频考点题 2：可以自动重试吗

下面哪种错误最适合指数退避后自动重试？

- A. 权限拒绝
- B. 参数 schema 校验失败，等服务恢复后可能就通过了
- C. 业务冲突
- D. 服务暂时不可用，且操作幂等、时间还够

**答案：D。** 授权、schema 和业务冲突不会因为等待而恢复，应修参、重新授权或停止。自动重试要同时满足错误是暂时性的、操作可安全重复、时间预算足够。

### 高频考点题 3：Deadline 和 attempt timeout

每次工具调用固定等 30 秒、可以无限重试。这样设计的主要问题是？

- A. 30 秒太短
- B. 重试总时长会超过全局 deadline
- C. 应该改成每次等 60 秒，减少超时导致的重试次数
- D. 没有问题

**答案：B。** 全局 deadline 约束所有尝试，每轮都要重新计算剩余时间，退避等待和排队时间也要算进去。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [蚂蚁 AI 应用暑期一面：工具超时与 RAG Top-K](../../../interview/antfin/ai/antfin-ai-8.md)
- [字节豆包 Seed Agent 开发一面：状态、容错与效果评测（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-20.md)
- [大疆创新 AI Agent 开发面经：容错、Token 与后端基础](../../../interview/dji/ai/dji-ai-1.md)
- [阿里大模型算法校招：Attention、后训练与 Agent 评测](../../../interview/alibaba/ai/alibaba-ai-24.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [拼多多提前批一面：Agent 超时、消息可靠性与线上排障](../../../interview/pinduoduo/ai/pinduoduo-ai-2.md)
- [腾讯 PCG 暑期一面：检索一致性、多智能体调度与超时恢复](../../../interview/tencent/ai/tencent-ai-22.md)
- [百度后端一面：延迟诊断、工具恢复与滑动窗口](../../../interview/baidu/ai/baidu-ai-10.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [快手 AI 应用开发一面：意图澄清、评测与 MCP 故障处理](../../../interview/kuaishou/ai/kuaishou-ai-3.md)
<!-- interview-source-history:end -->

## 参考资料

- [WHATWG DOM — Aborting ongoing activities](https://dom.spec.whatwg.org/#aborting-ongoing-activities)
- [RFC 9110 — Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
- [AWS Prescriptive Guidance — Retry with backoff](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)
- [OpenAI Agents SDK — Tools](https://openai.github.io/openai-agents-python/tools/)
