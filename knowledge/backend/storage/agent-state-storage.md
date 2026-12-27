负责执行支付任务的进程（Worker） 刚发出请求就掉线。接手的 Worker 看见聊天记录里写着“正在付款”，能再付一次吗？先停下来。它得从保存的执行进度找回这笔操作的编号，再向收款方查证。查到已扣款就取回原结果，查不清就先对账。

[LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence) 用 Thread 串起多次执行，配置[检查点存储](https://docs.langchain.com/oss/python/langgraph/checkpointers)后，在图的每个同步步骤边界保存快照。下图再加上应用自己的操作账本。沿图先看谁有权接着写，再看谁能证明钱已扣。

![Worker 宕机迁移恢复（可逐步播放）：旧 Worker 执行时持续把检查点快照、事件和幂等账本写到容器外；执行到 step 18 时崩溃，容器里的东西全丢；新 Worker 抢到 lease 42，写端登记 42 并逐次核验，拒绝旧 token 41；随后载入快照 v19、从事件 184 往后重放、查询 op_8 的真实状态并取回已提交的结果，验收通过后从 step 19 继续](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-state-worker-migration-recovery-anim-v2.dark.png)
*图：假设旧容器的本地数据都不可用。新 Worker 拿到第 42 号写入令牌，存储端拒绝旧的 41 号。账本里的 `op_8` 还只记着“已发出”，直到查回外部结果才确认提交。*

## 聚合与标识

下面是一种应用内的归属关系。长期记忆可以跨会话使用，另按主体和用途划分。表怎么拆由存储需求决定。

~~~text
tenant_id
  thread_id
    run_id
      checkpoint_id / checkpoint_version
      event_seq
      artifact_id
  memory_id
~~~

Thread 表达一个长期交互或业务上下文，Run 是一次有开始和终态的执行。相同 Thread 可以顺序或按明确分支创建多个 Run；系统要定义是否允许并发写同一 Thread。Checkpoint 属于 Run 的某个版本，不能只用“latest”作为不可变引用。

会话 ID 应唯一且难猜，但它只负责定位记录。比如同一租户的甲、乙各有私有会话，乙拿到甲的 `thread_id`，即使租户条件匹配也无权读取。服务端从已验证的身份取得租户和主体，每次读写、恢复、下载制品时都[核对当前权限](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request)。客户端给的 ID、旧授权或缓存命中都不能替代这一步。 状态表、对象路径和审计记录用同一组逻辑 ID 关联，恢复时不用猜是哪条消息。

## Thread 与 Run

Thread 保存稳定元数据：所有者、标题、当前分支、策略、默认记忆作用域和最近活动时间。不要把完整消息数组每次整体覆盖；消息或事件单独追加，Thread 只引用 head version。

Run 保存输入引用、发布版本、状态、截止时间、预算、当前步骤、终态、错误和父 Run。更新时由 Worker 带上次读到的版本，存储端通过 compare-and-set（CAS，比较并交换）检查它是否仍然有效。取消、审批和租约（限时执行权）也要持久化，才能在换 Worker 后继续生效。

### Session、Transcript、Summary 与 Checkpoint

这四类数据不应混为一个“聊天历史”。`SessionMessage` 是当前模型可见的工作集，可随 token 预算裁剪；`Transcript` 是可追溯的原始事件或消息流；`Summary` 是带来源范围和版本的派生压缩；`Checkpoint` 是包含执行状态、待办和已提交副作用的恢复边界。恢复时先读取可信 Checkpoint，再按事件序号补齐 Transcript，并重新生成受预算约束的 SessionMessage，不能把全部原始消息直接塞回模型。

“始终保留最近 N 条”只能作为软策略：单条工具结果就可能超过窗口，因此还要设置 token、字节和内容类型预算。多 Pod 部署中的粘性会话或一致性哈希可以降低缓存迁移，但不能承担正确性；扩缩容、故障切换后仍应从外部状态存储恢复同一个 Run。

## Checkpoint

看一个已收到付款确认的快照示例。`run_7` 的第 19 版快照已经包含第 184 号事件，接下来要生成答复。这里的 `op_payment_8` 已确认提交，和图中仍待查询的 `op_8` 是两个示例操作。对象地址和时间是占位值。

~~~json
{
  "checkpointId": "chk_19",
  "runId": "run_7",
  "version": 19,
  "step": "after_tool_result",
  "stateRef": "obj://state/sha256/...",
  "eventSeq": 184,
  "releaseId": "rel_42",
  "pending": ["compose_answer"],
  "committedEffects": ["op_payment_8"],
  "createdAt": "..."
}
~~~

快照先写不可变对象并校验摘要，再以事务更新 checkpoint 索引和 Run head。若只先写 head，进程崩溃会指向不存在的对象。定期快照配合追加事件，避免每步复制巨大状态，也避免恢复时重放数百万事件。

这里 `eventSeq` 表示最后一条已应用事件。若收到 184、185、185、186，跳过 184，同一事件 185 只应用一次，再应用 186。若本例约定序号连续，却先看到 186，要补查 185，不能直接把进度推进到 186。

## 追加事件

事件记录状态为什么改变：RunStarted、ModelCompleted、ToolRequested、ApprovalGranted、EffectCommitted、CheckpointCreated、Cancelled。每个 Run 使用递增 eventSeq 和唯一 eventId，至少一次写入按 eventId 去重。事件载荷版本化，旧读者对未知可选字段宽容。

事件日志适合审计与重建，但不是所有原始内容都要写入。Prompt、文件和大工具结果存加密对象，事件保存摘要、分类和引用。秘密永不进入通用事件。

## Artifact 与派生数据

Artifact 是文档、图片、代码、报告等可交付对象，记录 content hash、MIME、size、sourceRun、producerVersion、classification 和 retention。不可变版本便于审计；“当前文件”是指针。

区分 durable facts 与 reconstructible outputs。审批、外部确认和用户修改是事实；嵌入、缩略图、渲染和缓存通常可重建。灾备优先保护事实，派生物保留生成配方和来源版本。

## Long-term Memory

长期记忆跨 Run 使用，必须独立于事件历史。每条 memory 有 subject、scope、contentRef、sourceEvidence、confidence、createdBy、validFrom、expiresAt、status 和 version。写入经过权限、去重、冲突和隐私检查，不能把模型一句猜测直接提升为永久事实。

删除 Thread 时，长期记忆是否删除取决于来源和作用域；必须有引用和数据血缘。用户可查看、纠正和撤销可影响其行为的记忆。检索时按 tenant、主体、用途和当前授权过滤。

## Resume 与 Replay

Resume 从可信快照继续原任务。Replay 从历史快照重新执行后续步骤。若还要改动历史状态，另开分支并记录分支身份。[LangGraph Time Travel](https://docs.langchain.com/oss/python/langgraph/use-time-travel)说明，从 checkpoint 重放时，checkpoint 之前的步骤可视为已记录，之后的模型和工具会重新执行。具体行为属于框架，但提醒了关键风险：重放可能再次产生非确定输出和副作用。

外部写入要能按 `operationId` 查账。已提交就取回原结果，状态未知先对账。本地还没记录，可能只是回执没到。即便外部当前显示 `not_started`，也要排除旧请求仍可能生效的风险，或由下游可靠去重，再检查当前授权和业务意图。历史重放默认使用模拟工具。

账本与外部写入若不在同一原子边界，仍可能出现外部已经提交而本地尚未记账的窗口。跨重试复用下游认可的幂等键，并核对同键参数；无法确认的结果保留为 unknown，先查询、对账或人工处理。Checkpoint、租约或本地去重记录本身都不能证明远端效果恰好一次。[AWS 的幂等 API 设计](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)说明，幂等标识记录与相关变更需要原子边界及明确的重复请求合同。

### 本地 Agent、云 Agent 与容器迁移

本地 Agent 可以把线程、事件和 Artifact 放在用户设备，但仍要用稳定目录、原子写入、文件锁、版本与校验和；进程内消息数组只适合缓存。云 Agent 的 Worker/容器是临时执行资源，权威状态应写入独立数据库、对象存储和幂等账本，不能依赖容器磁盘或内存。

容器迁移或重启的恢复顺序是：

1. 调度器为 `run_id` 获取新租约和递增的写入令牌（fencing token），权威存储登记新令牌并在每次写入时核对；
2. 校验 release bundle 和 checkpoint checksum，恢复最近可信快照；
3. 只补快照尚未包含的事件，本例从 185 开始，重建派生状态和待执行节点；
4. 对每个外部 operation 查询 `committed / not_started / unknown`，未知状态先对账；
5. 重新建立 Trace 和流式连接，向客户端发送带序号的恢复事件；
6. 通过不变量和验收器确认恢复结果，再继续模型决策。

[LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)将状态快照按 thread 与 checkpoint 组织，并支持读取历史与从旧 checkpoint 重放。具体框架可以替换，但“临时 Worker + 持久状态 + 明确恢复语义”的边界不应改变。

多 Agent 并行时，状态至少按 `tenant / thread / run / agent` 分区；共享字段通过 reducer、事务或 owner 规则合并。不要让多个 Agent 直接覆盖同一 JSON，也不要把状态隔离误解为把所有上下文复制一份——大 Artifact 应用不可变引用共享，权限与可写字段则保持隔离。

## 一致性与并发

图中两个 Worker 的写入令牌先后是 41、42。假设交接只更新租约，Run 的业务数据版本仍是 31。旧 Worker 拿着 31 来写，光比版本会放行。存储端还得在同一次条件更新里核对租约是否有效、令牌是否仍为当前的 42。只发新令牌却无人检查，挡不住迟到的写入。见 [Hazelcast FencedLock 的例子](https://docs.hazelcast.com/hazelcast/5.5/data-structures/fencedlock)。

反过来，同一个 Worker的两次更新都带 42，都按 `expectedVersion = 31` 提交。第一笔把版本推进到 32，第二笔就匹配不到记录了。更新 0 行时停下重读，核实权限和版本后再决定。这里的 [Run 版本检查](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/BestPractices_OptimisticLocking.html)防止覆盖新数据，快照版本 19 只定位恢复点。Thread 的分支合并也不能按最后写入（last-write-wins）覆盖审批或用户消息。

如果 Run 更新和待发通知在同一个数据库里，可以用一个事务同时写入新版本和[待发事件表（outbox）](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)，提交后再投递，接收方仍需去重。回滚能撤掉这两条本地变更，却撤不回收款方已经完成的扣款。

读模型可以最终一致，用事件异步构建搜索和大盘；执行恢复读取权威 Run、checkpoint 和账本。缓存命中不能绕过 tenant 与授权。

## Trace 关联

[W3C Trace Context](https://www.w3.org/TR/trace-context/)提供跨服务的 traceparent 和 tracestate。Run 可以跨多个 Trace，恢复后通常创建新 Trace；因此状态存储保存 runId 与当前/历史 traceId 关联。Trace context 不是状态存储，不能指望采样或过期的 Trace 恢复业务。

日志和 Span 记录 tenant、thread、run、checkpointVersion、eventSeq 和 releaseId 的低敏引用，便于从告警找到状态。不要把 Prompt 或 memory 内容塞进 tracestate。

## 保留、加密与删除

按类型制定保留：运行事件与审计可能较长，调试内容较短，临时 Artifact 更短，长期记忆有业务目的与过期。加密密钥按租户或数据分类隔离，密钥版本进入对象元数据。备份、索引和导出都必须执行删除策略。

Legal hold 与普通保留分开；删除操作生成审计，但审计不保存被删敏感原文。压缩事件前生成可验证快照与摘要，确保恢复和调查仍可解释。

## 验证

测试并发 Worker、旧 fencing token、对象写后索引前崩溃、重复事件、checkpoint 损坏、恢复跨版本、Replay 副作用、Thread 删除与 memory 血缘、密钥轮换和备份恢复。断言状态版本单调，旧 owner 不能写，外部效果不重复，跨租户查询为空。

## 小结

Agent 状态存储通过明确边界获得可恢复性：Thread 组织上下文，Run 表示一次执行，Checkpoint 保存恢复快照，Event 解释变化，Artifact 承载产物，Long-term Memory 独立治理。再用版本、fencing、幂等账本、保留和加密把它们连接起来，系统才可以安全暂停、恢复、重放和删除。

## 练一练

### 高频考点题 1：Thread 与 Run

Agent 状态存储里，Thread 和 Run 的区别是？

- A. 两者是同一概念，只是叫法不同
- B. Thread 是长期上下文，Run 是一次有终态的执行
- C. Run 包含多个 Thread
- D. Thread 只存最近 N 条消息，Run 存全部消息

**答案：B。** 同一个 Thread 可以先后创建多个 Run；Run 保存输入引用、状态、预算和终态，用版本号更新防止两个 Worker 互相覆盖。

### 高频考点题 2：ID 与授权

Thread ID 用了不可猜测的全局唯一值，查询时还需要带 tenant 条件吗？

- A. 不需要，ID 不可猜测就够安全了
- B. 需要，ID 不是授权凭据
- C. 只有管理后台的查询需要带
- D. 不需要，只要全站 HTTPS 加密了就足够安全

**答案：B。** 不可猜测只降低被枚举的概率，访问控制仍要靠租户条件和权限检查。

### 高频考点题 3：保留最近 N 条

上下文管理只用"始终保留最近 N 条消息"这一条规则，有什么问题？

- A. 没有问题，N 设得够大就行
- B. 单条工具结果就可能撑爆窗口
- C. 会导致 Thread ID 重复
- D. 会让 Checkpoint 因为消息太多而无法保存

**答案：B。** 还要设置 token、字节和内容类型预算；当前工作集、原始记录、摘要和检查点也应分开存，不要混成一个"聊天历史"。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [哔哩哔哩一面：端到端 AI Coding 与生产治理](../../../interview/bilibili/ai/bilibili-ai-2.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../../interview/bytedance/base/bytedance-base-43.md)
- [阿里控股 Agent 开发一面：项目设计、Harness 与会话状态](../../../interview/alibaba/ai/alibaba-ai-34.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [快手 Agent 开发二面关联题单：Hooks、锁与设计模式](../../../interview/kuaishou/ai/kuaishou-ai-22.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../../interview/vivo/ai/vivo-ai-1.md)
- [京东后端一面：会话存储与 RAG 评测](../../../interview/jd/ai/jd-ai-2.md)
- [百度后端 Go / Agent 一面：会话恢复、记忆冲突与评测](../../../interview/baidu/ai/baidu-ai-2.md)
- [字节抖音电商 Agent 一面：分层、上下文与 GRPO](../../../interview/bytedance/base/bytedance-base-21.md)
<!-- interview-source-history:end -->

## 参考资料

- [LangGraph：Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [LangGraph：Use time travel](https://docs.langchain.com/oss/python/langgraph/use-time-travel)
- [W3C：Trace Context](https://www.w3.org/TR/trace-context/)

- [AWS：Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
