把 Agent Demo 变成线上服务，差距主要不在再写一个 prompt，而在身份、秘密、持久状态、可观测、容量、发布与事故责任。Agent 还把模型、检索、工具和策略组合成动态执行系统，因此发布与回滚的单位必须是完整兼容 bundle。

![Agent 项目上线的生产就绪检查。发布 bundle 把应用 commit、模型和参数、system prompt、检索索引、工具 schema、policy 一起固定，一起回滚。上线前检查六项：身份与秘密，用户身份贯穿检索和工具，不共用管理员 key；持久状态，Run、Event、Approval 分开存，用 lease 和幂等防重复；可观测，用 traceId 串起整条链，看任务成功率和首 token 延迟；容量与背压，总 deadline 向子调用递减，队列有上限；降级，切备用模型要重新评估能力和安全，工具失败不假装已执行；事故归属，有 on-call、运行手册和事后复盘。发布流程：先内部试用，再小比例 Canary，对比成功率、延迟和安全指标，没问题再逐步全量；异常就回滚到上一个 bundle 和兼容的状态](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-project-deployment-production-readiness-v2.dark.png)
*图：release bundle 同时固定模型、Prompt、索引、工具与 Policy；Canary 指标异常时回到兼容版本和状态。*

## 先让另一个人能复现部署环境

部署说明先交代操作系统、CPU/内存或容器限额、语言运行时与依赖版本、数据库/队列等外部服务、构建产物及启动方式。配置项给名称、用途和来源，秘密留在受控配置系统；不要把真实 token、账号或生产地址贴进操作示例。Linux 基础也应落到需要验证的进程、端口、文件权限、资源和日志，而非只罗列命令名。

说明启动成功的证据：进程存在与端口监听只是其中一层，还要区分存活、就绪、依赖可用与一次有权限的业务请求。保存版本、关键日志与检查结果，并给停止、回滚和恢复入口。没有实际环境或故障信息时，只能给检查方法，不能替项目补造已经执行的 Docker、Kubernetes 或 Linux 操作。


## 定义发布 Bundle


bundle 包含应用 commit、模型/provider/参数、system prompt、retrieval corpus/index、embedding model、tool schema/implementation、policy 和 feature flags。生成不可变 releaseId，写入 run、trace、评测与产物。

只回滚代码可能让旧应用读取新 tool result 或新 checkpoint 失败。每次发布声明前后兼容矩阵、状态迁移和最早可回滚版本。Prompt 和知识库也是生产制品，经过 review、评测和签名。

## 身份、权限与秘密

用户身份贯穿检索和工具，服务间用工作负载身份，禁止所有 run 共用管理员 key。授权在服务端按 user/tenant/resource/action 检查，模型提出 tool call 不是权限。

秘密由 secret manager 短期交付，日志、Trace、prompt 和工具结果统一脱敏。开发、预发布和生产隔离账号与数据。每个工具设置 scope、网络 egress、超时、配额和审批策略，sandbox 不等于授权。

## 持久状态与幂等

Thread、Run、Event、Checkpoint、Approval 和 Tool Operation 分开持久化。worker 使用 lease/fencing，重试通过 eventId/operationId 去重。外部副作用写幂等账本，结果未知时先对账。

数据库迁移采用 expand–migrate–contract，旧新实例重叠时都能读写。队列消息与 checkpoint schema 版本化。灾备演练不仅恢复聊天文本，还验证待审批、在途 run 和外部 operation 状态。

## 可观测与 SLO

从用户 request 到 run、model call、retrieval、tool call 和 artifact 关联 traceId/runId。Metrics 包括任务成功、首 token、端到端 p95、tool error、队列年龄、取消传播、模型 token、成本和安全拒绝。日志不保存无必要原文。

SLO 面向用户：例如“99% 合格交互在 30 秒内获得可用草稿”，而不是模型 API 200。告警附 releaseId、影响范围和 runbook。采样 Trace 不能替代持久审计与状态。

## 容量、超时与背压

按并发 run、上下文长度、模型 rate limit、工具连接和队列估算容量。每请求有总 deadline/预算，并向子调用递减；模型、检索和工具分别超时。队列有界，过载时 admission control 或降级，不无限积压。

流式连接占用资源；仅与本次连接绑定的计算在断开时传播取消，允许脱离连接继续运行的持久任务按其生命周期管理，重连查询状态而非重复执行。热点租户有配额和公平调度，避免单用户耗尽全局模型额度。压测包含长上下文、慢工具、重试和 provider 限流，不只测短 prompt QPS。

## Production Readiness Review

[Google SRE evolving engagement model](https://sre.google/sre-book/evolving-sre-engagement-model/)讨论 Production Readiness Review 等标准化参与方式。上线前明确 owner/on-call、架构依赖、SLO、容量、备份、监控、运行手册、安全/隐私、降级和事故通信。

高风险工具还要 threat model 与 abuse case。检查数据保留、用户删除、供应商条款、模型变更通知和退出策略。没有 owner 的告警、没有演练的回滚、无法解密或验证恢复的加密备份都不算就绪。

## Canary 与回滚

[Google SRE Canarying Releases](https://sre.google/workbook/canarying-releases/)通过限制暴露人群、比较行为降低坏发布成本。先内部试用或将 shadow 流量隔离为只读或无真实副作用的演练，再按 tenant 或百分比 canary；保持 control，比较任务成功、严重错误、SLO、成本和安全指标，而非只看 5xx。

自动停止条件事先定义。回滚切回完整 bundle，并确保进行中的 run 由原版本完成、迁移或安全取消。工具 schema 破坏性变化需双版本窗口。回滚后保留失败 run 与事件用于调查，不覆盖证据。

## 降级与依赖故障

模型 provider 失败可切备用模型，但须重新评估能力/安全；检索失败可仅在低风险场景提供无来源草稿；工具失败回到人工，不伪装成功。每种降级有 UI 标识、指标和关闭开关。

第三方状态页不能替代自己的 synthetic probe。对 DNS、证书、配额、区域和 SDK 错误分别演练。Chaos 重点验证不会重复副作用、不会越权 fail-open。

## 事故与持续运营

事故按用户结果分级，支持快速禁用某模型、工具、索引或租户。runbook 给查询、止血、回滚和数据修复步骤。事后回顾 detection、blast radius、状态一致性和用户沟通，修复进入测试与门禁。

生产化完成的标准，是团队能在凌晨回答：哪个 bundle 出问题、影响哪些 run、如何停止新伤害、外部动作是否重复、怎样恢复服务与数据，以及谁负责决定恢复流量。

## 练一练

### 高频考点题 1：回滚什么

Agent 项目出问题要回滚，只回滚应用代码有什么风险？

- A. 没有风险，代码就是全部行为
- B. 回滚太快，用户会感觉不到变化
- C. 旧代码可能读不了新的检查点
- D. 只会让日志里多出几条回滚记录，影响不大

**答案：C。** 发布单元是 bundle：代码、模型和参数、Prompt、检索索引、工具 Schema 和策略一起版本化。

### 高频考点题 2：数据库迁移

新旧实例会同时运行一段时间，数据库迁移推荐怎么做？

- A. 一次性改好表结构，旧实例报错了就直接重启
- B. 不做迁移，新功能都写进新的表里
- C. 先停掉全部服务，迁移完再统一启动
- D. 先扩展、再迁移、最后收缩

**答案：D。** 先扩展兼容新旧结构，再迁移数据，最后收缩掉旧结构。

### 高频考点题 3：SLO 面向谁

部署 Agent 项目时，SLO 应该怎样写？

- A. 服务进程存活率 99.99%
- B. 99% 的交互 30 秒内拿到可用草稿
- C. 模型 API 平均延迟小于 1 秒
- D. 服务器 CPU 利用率保持在 50% 左右

**答案：B。** 进程存活和端口监听只是启动成功的一层证据，用户关心的是任务结果。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云 SRE 运维开发一面：部署、网络与最大拼接数](../../interview/alibaba/ai/alibaba-ai-20.md)
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../interview/tencent/ai/tencent-ai-35.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../interview/bytedance/base/bytedance-base-76.md)
- [实在智能 Agent 运维实习一面：项目落地、RAG 与编排](../../interview/shizai/ai/shizai-ai-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [Google SRE Workbook：Canarying Releases](https://sre.google/workbook/canarying-releases/)
- [Google SRE：The Evolving SRE Engagement Model](https://sre.google/sre-book/evolving-sre-engagement-model/)
