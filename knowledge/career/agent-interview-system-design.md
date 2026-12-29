Agent 系统设计面试考察的不是能否画出“用户—LLM—工具”三格图，而是能否从模糊需求收敛目标，量化 workload 和质量/安全指标，追踪一次请求的状态与故障边界，并解释为什么当前方案比替代方案合适。

![Agent 系统设计面试的答题框架，六步依次推进：前五分钟澄清需求（用户是谁、输出是草稿还是自动发送、用哪些数据和工具、风险等级）；定指标与 SLO（任务成功、引用支持、严重错误、首 token 和端到端延迟）；画端到端架构（网关、run 服务、编排与模型网关、带权限过滤的检索、工具网关与审批、事件流到 UI）；追踪一条请求（幂等创建 run、授权过滤检索、按 token 预算组装 prompt、流式 typed events、工具走策略和审批）；容量与成本估算（用 QPS、token 数、流式连接时长算）；最后讲故障和权衡（每种故障给检测、用户行为、恢复方式；单 Agent 优先，SSE 还是 WebSocket）。状态要拆开存：Thread、Run、Message、Checkpoint、Approval、Tool Operation；事件用 eventId 去重，外部写入用幂等键](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-interview-system-design-requirement-architecture-v2.dark.png)
*图：先定义用户结果与权限，再画控制/数据流；每个组件都连接容量、失败、状态和观测。*

## 前五分钟：收敛问题

假设题目是“设计企业客服 Agent”。先问用户是谁、输入渠道、输出是草稿还是自动发送、知识来源、是否使用客户数据、工具有哪些、风险等级、地区和保留要求。明确第一版只覆盖哪类工单，哪些交给人工。

写出成功：“90% 常见工单在 30 秒内生成带政策引用草稿，严重错误低于 0.2%，不自动退款。”这比“回答准确、低延迟”可设计。再说明规模：日请求、峰值 QPS、平均/最大上下文、并发 stream、工具扇出、数据量和增长。

## 指标与 SLO

[Google SRE：SLO](https://sre.google/sre-book/service-level-objectives/)强调用户中心的 SLI 与目标。Agent 指标分任务成功、引用支持/人工修改、严重错误、安全越权、首 token/端到端延迟、可用性和每成功任务成本。

组件 uptime 只是诊断。模型 API 99.9% 不代表任务成功，工具慢也可能通过降级给草稿。给 SLO 窗口、分位数和错误预算，并说明 canary 自动停止门槛。

## 画出端到端架构

典型控制流：API gateway 鉴权与限流 → conversation/run service 持久化 → orchestrator/model gateway → retrieval service/vector + ACL → tool gateway/policy/approval → event stream → UI。旁路包括 queue、checkpoint、operation ledger、observability 和 eval pipeline。

画箭头时说清数据：requestId/runId、releaseId、user/tenant、event seq、citation provenance、tool operationId。区分权威状态数据库、可重建索引和缓存。不要让聊天 WebSocket 成为唯一 run 状态。

## 追踪一条请求

用户提交带 clientRequestId，服务端幂等创建 run 和事件；检索在授权过滤下返回带 locator 的 evidence；prompt builder 按 token 预算组装；模型流出 typed events；若提出工具，policy 校验并可能进入 awaiting approval；批准绑定 request hash；执行结果写 operation ledger；最终 message/checkpoint 提交并发送 completed。

逐步指出超时、重试和取消。网络断开后客户端用 lastSeq 补事件；模型响应丢失可重试生成，支付结果未知先对账；取消向模型/工具传播但不承诺撤销已提交副作用。

## 一致性与状态

Thread、Run、Message、Checkpoint、Approval、Tool Operation 分开。事件至少一次投递，用 eventId 去重；run 更新带 expectedVersion；worker lease 使用 fencing token，下游必须保存已接受的最大 token 并拒绝旧 worker 写入。外部写入通过稳定业务幂等键和执行端原子去重；outbox 保证本地事务与消息投递记录一致，不自动保证外部操作恰好一次。

向量索引最终一致时，返回 sourceVersion，删除先在权威 ACL 层阻止。Prompt/model/tool schema 组成 release bundle，使一次 run 可复现并可安全回滚。

## RAG 与质量边界

说明 chunk、embedding、hybrid retrieval、rerank、ACL 和 citation，不把 RAG 说成“解决幻觉”。资料冲突、过期、无结果时 UI 明示；高风险回答要求证据或转人工。评测有真实分布集、挑战集和切片，线上持续抽样。

索引规模与 latency 决定 ANN 参数；缓存 key 包含 tenant、当前主体可见权限范围指纹、query normalization、index/policy version，命中后仍按当前 ACL 验证证据，防止同租户不同权限互相读到缓存。内容更新通过版本化索引与原子 alias 切换。

## 工具与安全

Tool schema 描述参数和 effect，gateway 执行最小权限、网络限制、超时与审计。模型输出只是 proposed call；服务端重新验证。读公开数据可自动，外发/删除/付款需具体审批。

[NIST AI RMF Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)提供 Govern、Map、Measure、Manage 风险框架。面试中可按语境与受影响者识别风险，给测量、控制和上线后监控，而不是只说加过滤器。

## 容量与成本估算

用数字：100 QPS × 平均 8k input tokens = 每秒 80 万输入 token，稳态每分钟约 4800 万输入 token（还要算输出、缓存计费口径和工具回合）。若平均每个 stream 持续 20 秒且到达率稳定，Little 定律估算约 2000 个同时在线 stream；核对供应商实际限流和连接上限；工具连接池与队列；索引内存；每任务成本。给缓存、batch、模型路由和 token budget 的收益与质量代价。

过载时有界队列、tenant quota、admission control 和降级，不无限等待。长任务转异步并通知，实时交互有 deadline。多区域设计说明状态归属、数据驻留和故障切换，而不是随口“加 CDN”。

## 故障与可观测

列出模型限流、检索 stale、工具超时、事件流断开、数据库故障、provider 输出漂移和 prompt injection。每个给检测、用户行为、恢复和是否 fail-open。安全边界通常 fail-closed，低风险生成可降级。

Trace 按 run 关联 model/retrieval/tool，metrics 看 SLO、队列、成本和安全，日志低敏。Runbook 支持关闭工具/模型/索引，Canary 对照 control，回滚完整 bundle。

## 讲权衡与演进

单 Agent workflow 比多 Agent 易调试，第一版优先；只有并行专长和隔离上下文带来可测收益才拆分。SSE 适合单向流，WebSocket 用于真正双向实时；SQL + pgvector 可先满足一致性，规模/功能需要时再拆专用向量库。

最后回扣目标：当前设计满足哪些 SLO、最大风险在哪里、下一阶段数据达到什么阈值才扩展。强答案不是组件最多，而是每个选择都从需求、数字和故障语义推导出来。

## 练一练

### 高频考点题 1：前五分钟

Agent 系统设计面试拿到「设计企业客服 Agent」，前五分钟最该做什么？

- A. 马上画出用户、LLM、工具三个框的架构图
- B. 先列出所有可能用到的模型并逐个比较
- C. 先讲自己最熟悉的框架和它的所有特性
- D. 问清用户、渠道、输出和风险，写出成功标准

**答案：D。** 比如「90% 常见工单在 30 秒内生成带政策引用的草稿」，后面的架构和指标都围绕它展开。

### 高频考点题 2：SLO 怎么定

讲指标时，下面哪个最适合作为 Agent 的 SLO？

- A. 模型 API 的可用性达到 99.9%
- B. 所有服务器的 CPU 使用率低于 70%
- C. 合格任务在规定时间内完成的比例
- D. 向量数据库的平均查询延迟低于 10ms

**答案：C。** 组件 uptime 只是诊断信号，模型 API 99.9% 不代表任务成功。

### 高频考点题 3：容量估算

面试中谈容量和成本，比较好的说法是？

- A. 「用云服务，可以自动扩容，不用担心」
- B. 「这个要上线以后才知道，现在估不了」
- C. 「模型很便宜，成本基本可以忽略」
- D. 用数字估算 QPS、token 和限流

**答案：D。** 比如 100 QPS × 8k input tokens，对照 provider 的 rate limit 和预算，面试官看的是量化思维。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../interview/tencent/ai/tencent-ai-35.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../interview/dji/base/dji-base-1.md)
- [淘天 Agent 优化实习二面：意图识别项目深挖与购物 Agent 设计](../../interview/alibaba/ai/alibaba-ai-38.md)
<!-- interview-source-history:end -->

## 参考资料

- [Google SRE：Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)
- [NIST AI RMF：Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)
