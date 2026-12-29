长任务会跨越模型轮次、进程重启、人工审批和外部副作用。只把“当前步骤”放在内存里，崩溃后只能从头再来；只在副作用前 checkpoint，又可能重放付款或发信。可靠工作流要区分事件、派生状态与外部事实，用意图日志和幂等键在副作用两侧建立恢复边界。

## State 与 Event 分开

Event 是不可变发生记录，State 是事件归约后的当前视图：

```ts
type WorkflowEvent = {
  runId: string;
  stepId: string;
  seq: number;
  type: string;
  payloadRef: string;
  occurredAt: string;
  schemaVersion: number;
};
```

状态可以重建，事件不可静默改写。runId 标识一次工作流，stepId 标识逻辑步骤，attemptId 区分重试。对话消息只是状态的一部分，不应承担所有业务进度。

[Temporal Workflow Execution](https://docs.temporal.io/workflow-execution)将工作流描述为持久、可靠的函数执行；失败后根据持久 Event History 重演工作流决策；已完成 Activity 的记录结果由历史提供，而不是恢复进程内存或重新执行外部效果。这揭示核心：恢复依赖确定事件，而不是恢复某个进程内存快照。

![一个带副作用的工作流步骤按五步推进：先写意图，记录操作、参数 hash、授权和目标；再生成 runId、stepId 加逻辑操作的幂等键；然后执行付款、发信等外部效果；接着把结果提交到 operation 表；最后 checkpoint 下一节点、版本和事件序号。最危险的崩溃点在效果已发生、结果还没提交之间。恢复时先按幂等键查外部系统或 operation 表：已存在就复用结果，确定未执行才重试，状态未知转人工或补偿；同一个 run 用带 fencing token 的 lease 保证只有一个 worker 推进，过期 worker 不能覆盖。Retry 是重新执行某个失败操作，Resume 是从持久状态继续未完成流程，Replay 是按事件历史重建状态，不重做真实副作用](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-workflow-side-effect-checkpoint-anim.dark.png)
*图：上排是一个副作用步骤的五步顺序，红色虚线是最危险的崩溃点；恢复时先按幂等键查结果，再决定复用、重试还是转人工，lease 保证同一个 run 只有一个 worker 推进。*

## Checkpoint 保存可继续的边界

Checkpoint 包含当前 state、下一节点、已完成 task、等待条件、版本和关联 event seq。不要保存不可序列化连接、临时文件描述符或未提交数据库事务。

当前 [LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)用 checkpointer 在 graph super-step 保存 state，并按 thread 组织 checkpoint，支持 memory、time travel、human-in-the-loop 与 fault tolerance。具体 saver 与 API 属于当前实现；通用要求是持久化后能用稳定 thread/run ID 恢复。

## 副作用的安全序列

```text
write intent → derive idempotency key → execute effect
             → commit result → checkpoint next state
```

Intent 记录操作、参数 hash、授权与目标；幂等键例如 `runId:stepId:logicalOperation`。外部系统支持约定的幂等键时直接使用；不支持时，本地 operation table 与唯一约束只协调本地状态，无法独自防止外部执行后回执丢失造成的重复，仍需权威对账或人工确认。

崩溃可能发生在效果成功但结果未提交之间。恢复先用 idempotency key 查询权威外部状态或 operation table 中已确认的结果：已证实提交才复用结果，仅存在 intent/pending 记录不证明成功或失败；确认未执行且当前授权与幂等条件仍满足才重试，状态未知则进入对账或人工/补偿流程。

[Temporal Python error handling](https://docs.temporal.io/develop/python/best-practices/error-handling)说明 Activity 采用 at-least-once 执行，建议保持幂等，并用 workflow run ID 与 activity ID 组成幂等键。这比声称“exactly once”更诚实：系统通过可重试执行与幂等副作用获得等效结果。

## Lease 防止并发恢复

两个 worker 同时恢复同一 run 会重复推进。获取带过期时间的 lease，包含 owner 与 fencing token；每次提交验证 token。过期 worker 即使重新上线也不能覆盖新 owner 的结果。

长步骤发送 heartbeat 延长 lease，但 heartbeat 不等于业务完成。外部调用使用独立 timeout；worker 丢失后按幂等序列恢复。

## Resume、Retry 与 Replay

- Retry：重新执行某个失败操作；
- Resume：从持久状态继续未完成流程；
- Replay：按历史事件重建决策/状态，通常不重复真实副作用。

工作流代码必须对 replay 确定：时间、随机数、网络响应和模型输出作为事件记录，replay 读取旧结果；不能重新调用模型得到不同计划。新运行可选择重新评估，但那是 fork，不是复现。

## Compensation 不是回滚时间

外部世界没有通用事务。已发邮件不能“未发送”，付款可能只能退款。每个副作用定义 compensating action、可逆窗口、审批和失败处理。Saga 按相反顺序补偿已提交步骤，但补偿也可能失败，也要幂等与可观测。

不可逆动作在执行前审批和预览；取消工作流只停止未来步骤，不自动撤销已完成效果。

## Schema Migration 与代码升级

长期 run 可能跨版本。事件与 checkpoint 标 schemaVersion；读取时做显式 upcaster，保留旧字段语义。工作流图变化要兼容历史节点：完成步骤不重跑，新必需步骤如何插入由迁移策略决定。

上线前用历史 Event History replay 新代码，检测非确定变更。无法迁移的 run 保持旧 worker 或进入受控人工流程，不能丢弃状态。

## 人工审批与等待

等待审批是持久状态：记录请求、审批范围、过期、允许角色与当前数据版本。恢复后不会重复发送审批；输入带审批 ID 和版本，防止用户批准的是旧计划、执行的是新参数。

等待期间 ACL 或资源状态可能改变，执行前重新授权。审批允许动作，不冻结外部世界。

## 面试中怎样回答 LangGraph State 保存什么

LangGraph 的 State 不是框架预设的一组业务字段，而是开发者定义的共享 schema。回答项目题时，应先列出真正驱动后续节点的字段，例如 `messages`、用户目标、计划、当前步骤、工具结果、重试计数、审批状态和错误；再说明每个节点只返回需要更新的字段，框架按对应 reducer 合并更新。

要把三类数据分开：业务 State 保存可序列化的流程数据；`thread_id`、checkpoint ID 和 step 等属于运行配置或检查点元数据；跨 thread 的长期用户记忆应进入 Store，而不是无限堆进单次工作流 State。大文件、数据库连接和临时句柄只保存引用，避免 checkpoint 无法序列化或无限膨胀。

当前 LangGraph `StateSnapshot` 还包含 `values`、`next`、`config`、`metadata`、`created_at`、`parent_config` 和 `tasks` 等检查点视图字段。它们描述某次快照，不等同于项目自定义 State schema。面试中明确这个区别，能避免把业务状态、运行上下文与持久化快照混为一谈。

## 观测与测试

Trace 保存 run/step/attempt、checkpoint seq、lease、intent、effect ID、result 与补偿。指标：运行/等待/失败、checkpoint lag、恢复次数、重复被幂等拦截、未知副作用、lease 冲突和迁移失败。

故障注入覆盖副作用前、成功后提交前、提交后 checkpoint 前、worker 丢失、重复事件、乱序输入和补偿失败。断言最终效果最多一个、状态可恢复、trace 可解释。

## 小结

Agent 工作流可靠性来自事件驱动状态和副作用协议：run/step ID 标识进度，checkpoint 保存可继续边界，write intent 与幂等键包围外部操作，commit result 后再推进。Lease、补偿、schema migration 和 replay 让任务跨崩溃与升级继续，而不把重试误当 exactly-once。

## 练一练

### 高频考点题 1：副作用前后的恢复边界

工作流在「付款请求已成功、结果还没写回状态」时崩溃。恢复时应该怎么做？

- A. 从头重新执行付款
- B. 用幂等键查询操作状态，再决定复用或重试
- C. 默认这次付款失败，通知用户重新发起一次付款
- D. 跳过付款步骤继续往下走

**答案：B。** 崩溃可能发生在效果成功、结果未提交之间。执行前先记录 intent 和幂等键（如 `runId:stepId:logicalOperation`），恢复时据此查询，而不是重放付款。

### 高频考点题 2：Retry、Resume、Replay

关于 Replay，下面说法正确的是？

- A. Replay 会按历史输入重新调用模型，生成一份新的计划
- B. Replay 和 Retry 是一回事
- C. 按历史事件重建状态，通常不重复真实副作用
- D. Replay 会重新发送所有外部请求

**答案：C。** 工作流代码要对 replay 确定。重新调用模型得到不同计划，那是 fork，不是复现。Retry 是重新执行某个失败操作，Resume 是从持久状态继续未完成流程。

### 高频考点题 3：两个 worker 同时恢复

两个 worker 同时去恢复同一个 run，怎样防止重复推进？

- A. 用带 fencing token 的 lease，每次提交都校验 token
- B. 靠 heartbeat 判断哪个 worker 还活着，活着的就算完成
- C. 让两个 worker 都执行，最后结果取后到的
- D. 不用处理，概率很低

**答案：A。** 过期的 worker 即使重新上线，fencing token 也会让它无法覆盖新 owner 的结果。heartbeat 只延长 lease，不等于业务完成。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [快手测开二面：Agent 交接、轨迹评测与业务测试](../../../interview/kuaishou/ai/kuaishou-ai-24.md)
- [字节 Agent 开发日常实习一面（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-5.md)
- [MiniMax 平台研发二面：可观测性、节点权限与训练排障](../../../interview/minimax/ai/minimax-ai-2.md)
- [阿里 Agent 实习一面：图文检索、评估与微调实践](../../../interview/alibaba/ai/alibaba-ai-10.md)
- [字节后端开发秋招二面（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-6.md)
<!-- interview-source-history:end -->

## 相关机制阅读（不计专题频次）

本区提供阅读导航；链接不表示原帖问过整个专题，也不计入本专题面经频次。

- [阿里 Agent 开发暑期实习一面](../../../interview/alibaba/ai/alibaba-ai-2.md)：原题8/10/11的框架状态、thread/checkpoint、跨thread Store；不声称持久工作流 replay/Saga专项。
- [字节抖音电商 Agent 一面：分层、上下文与 GRPO](../../../interview/bytedance/base/bytedance-base-21.md)：thread寻址及业务State/运行配置区分；标识不等于租户授权或完整多Agent隔离。

## 参考资料

- [Temporal — Workflow Execution](https://docs.temporal.io/workflow-execution)
- [Temporal — Python error handling](https://docs.temporal.io/develop/python/best-practices/error-handling)
- [LangGraph — Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [LangGraph — Graph API overview](https://docs.langchain.com/oss/python/langgraph/graph-api)
