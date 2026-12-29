客户端在发送 POST 后连接断开，无法知道服务端是“没收到”“执行中”还是“已经提交但响应丢失”。如果直接重试创建、扣款或发信，可能产生重复副作用。幂等键的作用，是把多次同一逻辑请求原子绑定到一个执行所有者和一个可重放结果，而不是简单给响应加缓存。

[RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)定义 PUT、DELETE 等方法的幂等语义，POST 默认不具备。应用可以用 client-generated key 让某个具体 POST 操作具备重试安全性，但必须定义作用域、请求一致性、并发和保留期。

![请求带着 Idempotency-Key 和请求指纹进入原子账本。账本里同一作用域的一个 key 只有一行：没有记录时，第一个请求用唯一约束插入成功，成为 owner，状态进入 IN_PROGRESS，执行一次业务副作用；完成后保存响应，状态变为 COMPLETED，结果不可变。之后再来的请求分三种：同 key 同指纹，重放已保存的响应；同 key 但指纹不同，返回稳定的 409 冲突，不覆盖也不重放；并发到达的相同请求遇到 IN_PROGRESS，在有限时间内等待，或返回 409、202 加状态地址。TTL 至少覆盖客户端最长重试、队列延迟和对账窗口；跨系统的副作用还需要下游幂等和对账。前提是账本和业务变更在同一数据库事务里原子提交](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/api-idempotency-request-ledger-v2.dark.png)
*图：同一作用域里一个 key 只占一行，第一个插入成功的请求才执行；之后按指纹决定是重放、冲突还是等待。跨系统的副作用仍要靠下游幂等和对账。*

## 契约

客户端为一次逻辑操作生成高熵 key，并在所有网络重试中复用。新用户意图使用新 key。服务端作用域通常是 tenant + principal/client + endpoint + key，避免不同租户碰撞。

请求指纹由方法、规范路径、内容类型、规范 body 和影响语义的 Header 计算。忽略 traceId、Date 等瞬时字段，但不能忽略金额、资源 ID 或策略相关字段。key 不包含敏感信息。

~~~text
scope = tenant_id + client_id + operation
fingerprint = SHA-256(canonical_request)
ledger primary key = scope + idempotency_key
~~~

## 原子获取所有权

账本记录：

~~~json
{
  "key": "idem_...",
  "scope": "tenant:t1:create-payment",
  "fingerprint": "sha256:...",
  "state": "in_progress",
  "ownerToken": "fence_42",
  "createdAt": "...",
  "leaseUntil": "...",
  "status": null,
  "responseRef": null,
  "effectRef": null,
  "expiresAt": "..."
}
~~~

首个请求用唯一约束或 compare-and-set 插入并成为 owner。并发请求仍须核当前身份、资源访问权限与作用域；读取已有记录后，指纹不同立即 409，指纹相同且 completed 可在当前授权范围内重放；in_progress 则短暂等待、返回 409/202 或提供同样需要授权的状态 URL。具体选择写入 API 契约。

“先 SELECT 再 INSERT”没有锁或唯一约束会竞态。若 ownerToken 为 fencing token，必须由实际提交端在原子写入中校验并拒绝陈旧版本；仅换 owner 或租约过期不能阻止旧执行者发起外部副作用。

## 副作用与账本的一致性

若副作用和账本在同一数据库，把业务写入与 completed 响应放一个事务最简单。外部支付或消息系统通常不能自动加入这个本地事务，应先核对下游提供的原子性与重试契约，再选择 operationId、下游幂等键或 outbox：

1. 原子成为 owner；
2. 给下游发送稳定 operationId；
3. 保存下游确认与业务状态；
4. 保存可重放响应并转 completed；
5. 返回客户端。

如果第 2 步后 timeout，状态为 unknown，恢复器先向下游查询 operationId。不能把账本删除后重试，因为下游可能已经提交。

## 重放什么响应

[Stripe API v1 的 Idempotent Requests](https://docs.stripe.com/api/idempotent_requests)是成熟生产设计示例：服务保存某个 key 的首次结果，并对相同重试返回同一结果，同时检测参数不一致。具体状态码、保存哪些错误和保留时间属于提供方契约，不能把示例当通用标准。

通常保存 HTTP status、允许列表 Header、响应 body 或对象引用，以及完成时间和 Schema 版本。不要重放 Set-Cookie、Date、traceId 等逐请求字段；新响应生成新的 requestId，同时可标记 replayed=true 并引用 originalRequestId。

输入校验在取得执行所有权前失败时，是否占用 key需明确。常见选择是不保存纯语法错误，让修正后的请求可继续使用新 key；一旦业务执行开始，包括失败结果也保存，防止重试再次副作用。

## 相同 key 不同请求

指纹不一致必须返回稳定冲突，说明 key 已绑定另一请求，不能默默把旧响应给新参数，也不能覆盖。错误不回显完整原请求，只给 key、operation 和安全的 mismatch code。

客户端收到冲突后应检查自身重试逻辑：同一 key 只能代表一个用户意图。自动生成 key 但每次重试都刷新，会完全失去保护。

## IN PROGRESS、租约与崩溃恢复

请求可能在 in_progress 后崩溃。租约到期不代表副作用未执行；接管者读取 effectRef 和操作阶段，查询下游或恢复 outbox。只有能证明 not_started 才重新执行。

等待策略有界，不能让大量并发连接阻塞。同步短操作可以在几秒内轮询账本；长任务返回 202 和 jobId，同 key 后续请求返回同一 Job。

## TTL 与保留

TTL 至少覆盖客户端最大重试、队列延迟和对账窗口。过短会在迟到重试时再次执行；无限保留又会增加成本和个人数据风险。completed 响应可将大 body 移到对象存储，账本保留摘要与引用。

删除需要考虑业务资源仍存在时的语义。高价值操作可长期保留轻量 operationId 去重墓碑，即使完整响应已删除。TTL 到期后客户端是否允许复用 key，应写进文档。

### 释放 Redis 锁，不等于删除幂等结果

先区分两个生命周期：锁的租约限制谁现在可以执行；业务幂等记录说明这个事件以前是否已经产生效果。假设事件 `e17` 已完成扣减，消费者随后释放 Redis 锁；迟到的同一事件又取得锁，仍可能再扣一次。把解锁改成“比较 owner 后删除”只能防止误删别人的锁，不能吸收这种串行重复。[Redis 的锁实现说明](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/#correct-implementation-with-a-single-instance)明确区分了锁有效期与安全释放。

| 需要回答的问题 | 应保留的依据 |
|---|---|
| 当前执行者还能否提交？ | 有限租约、所有者，以及提交端实际校验的版本或 fencing token |
| 同一个事件是否已处理？ | 在业务事务内原子保存的事件身份、处理状态和结果，或等价的下游幂等合同 |

因此不能只给 `SET NX` 选一个很大的 TTL，就宣称消息消费具备业务幂等。锁过期时旧执行者可能仍在运行；处理完成后清掉唯一的去重标记，又会重新开放重放窗口。把执行租约与结果保留期分别建模：前者用于有界接管，后者覆盖约定的迟到、重投与对账范围；超过范围的请求也要有明确处理规则。将幂等标识和业务变更放进一致的原子边界，以及按资源生命周期考虑迟到请求，是 [AWS 幂等 API 设计](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)讨论的核心约束；跨系统时仍需对账，不能由 Redis 解锁成功推断业务只执行一次。

## Header 标准状态

IETF 的 [Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)在 2026-07-17 的调研截止点仍是 Internet-Draft，而非 RFC。可以采用该字段名和草案思想，但应注明工作进展并固定本系统契约，不能声称已经是最终互联网标准。

## 测试与观测

并发压测让数十个相同 key 同时到达，断言只有一个 owner 和一个副作用；测试同 key 不同 body、完成后响应丢失、下游提交后 timeout、owner 崩溃、租约接管、TTL 边界和多租户同 key。

指标包括 created、replay、conflict、inProgressWait、unknownEffect、recovery 和 expiredReuse。日志记录 key 的不可逆摘要、scope、fingerprint 摘要、ownerToken、state 和 effectRef，不记录完整敏感请求。

## 小结

API 幂等需要一个原子账本，而不只是 Header。key 在明确作用域内绑定请求指纹，首个请求独占执行，完成结果可重放，并发相同请求等待或复用，不同请求冲突；崩溃恢复先对账未知副作用。TTL 和响应保存策略补齐生命周期后，POST 才真正具备可预测的重试安全性。

## 练一练

### 高频考点题 1：客户端怎么用幂等键

客户端发 POST 后连接断开，准备重试。幂等键应该怎样用？

- A. 每次重试都生成一个新的 key
- B. 只在第一次请求时带 key
- C. 同一次逻辑操作的所有重试都复用同一个 key
- D. 用当前时间戳做 key，精确到毫秒，保证唯一

**答案：C。** key 由客户端为一次逻辑操作生成，服务端还要比对请求指纹，同 key 不同内容要拒绝。

### 高频考点题 2：并发同 key 请求

两个带相同作用域和幂等键的请求几乎同时到达。服务端怎样原子地限定一个初始执行所有者？

- A. 先 SELECT 查一下，不存在再 INSERT
- B. 让后到的请求 sleep 一秒再处理
- C. 两个都执行，事后再比较结果，把重复的那一条删掉
- D. 唯一约束或 CAS 插入，抢到者为 owner

**答案：D。** 先查再写没有锁或唯一约束会竞态；没抢到的请求返回进行中或等待结果；具体业务效果仍需要与账本同事务提交或遵守下游幂等与对账合同。

### 高频考点题 3：下游超时

服务端已经调用下游、但下游超时了。恢复时应该？

- A. 立刻用新的 operationId 再调一次
- B. 先按原 operationId 向下游查询
- C. 直接返回失败给客户端，让用户自己决定
- D. 当作成功，返回缓存里的旧响应

**答案：B。** 状态是 unknown，查清下游是否已执行再决定，下游也要用稳定的 operationId 去重。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [字节后端实习一面：Agent 取舍、线程池与索引](../../../interview/bytedance/base/bytedance-base-78.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [字节生活服务 AI 全栈二面：AI 作业、接口幂等与树题](../../../interview/bytedance/base/bytedance-base-64.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [米哈游服务端线下直通面：合成、跨服交易与远程 Coding](../../../interview/mihoyo/base/mihoyo-base-1.md)
- [快手 Agent 岗一面：CSS 能力边界与插入幂等](../../../interview/kuaishou/ai/kuaishou-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [RFC 9110：HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Stripe Docs：Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
- [IETF Internet-Draft：The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/)
- [Redis：单实例锁的有效期与安全释放](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/#correct-implementation-with-a-single-instance)
- [AWS Builders' Library：Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
