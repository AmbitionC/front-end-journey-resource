### 阿里 Token Foundry AI 应用研发一面：Critic、上下文与幂等

公司：阿里；方向：Token Foundry AI 应用研发；轮次：一面。原文只记面试月日“8.17”，未给年份，不据发帖日补写。

根据候选人公开自述选录技术问题，经历未获外部认证。原帖未提供完整现场答案；下方短答与例子均为编辑补充，不代表作者实际作答、项目实现或企业标准答案。本文保留公开原帖27组提问及原序。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）做一下自我介绍？</summary>
<p>关联知识点待核实。</p>
</details>

围绕岗位方向、本人职责、可验证结果和求职动机组织，不能替当事人补经历。

<details data-binding-status="pending_semantic_verification">
<summary>（2）讲一下你说的这个项目。</summary>
<p>关联知识点待核实。</p>
</details>

讲清需求、核心链路、本人负责的模块和验证结果；原帖没有项目实现细节。

<details data-binding-status="pending_semantic_verification">
<summary>（3）这个项目中你最喜欢的点是什么？</summary>
<p>关联知识点待核实。</p>
</details>

选一个真实的设计取舍，讲清备选方案、约束和实际效果。

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么不用 react？</summary>
<p>关联知识点待核实。</p>
</details>

原文使用小写 react，是否指 Agent ReAct 范式或前端 React 未明确；先澄清，再比较实际工作流或框架选型，不猜具体技术。

<details data-knowledge-key="agent-paradigms">
<summary>（5）Critic 在整个工作流中主要解决什么问题？</summary>
</details>

Critic 根据任务目标、原始证据和验收标准检查候选结果，指出遗漏、矛盾或约束违反，再把可操作反馈交给执行环节修订。可确定的字段、权限与业务规则仍由程序校验；评审模型说“通过”不能独自证明结果正确，修订也要受次数、时间和成本预算限制。 参见[Evaluator-optimizer 说明](https://www.anthropic.com/research/building-effective-agents#workflow-evaluator-optimizer)。

教学例子：资料问答生成一份摘要，Critic 发现“材料齐全”的结论缺少两项材料记录，就要求补查或保留未知；它不能凭另一段模型文字把材料变成已存在。

知识阅读：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）三段经历哪一段最能表现个人能力？</summary>
<p>关联知识点待核实。</p>
</details>

选择能明确本人贡献、设计取舍、困难与可验证结果的真实经历。

<details data-binding-status="pending_semantic_verification">
<summary>（7）____部的业务目标是什么？</summary>
<p>关联知识点待核实。</p>
</details>

原帖保留部门遮蔽，不能填部门或业务目标；回答需依据真实业务合同和评价指标。

<details data-binding-status="pending_semantic_verification">
<summary>（8）你的系统处在整个信审链路的哪个位置？</summary>
<p>关联知识点待核实。</p>
</details>

按实际入口、输入材料、规则或人工审查及输出说明边界，区分建议与授权决策，不代编真实信审架构。

<details data-binding-status="pending_semantic_verification">
<summary>（9）你没有参与风控策略制定吗？</summary>
<p>关联知识点待核实。</p>
</details>

区分本人实现、规则制定及审批责任，未参与如实说明。

<details data-knowledge-key="context-engineering">
<summary>（10）第一次 Agent 调用和第二次 Agent 调用分别需要什么上下文？</summary>
</details>

首次调用需要目标、允许动作、输出约束、当前已知事实和必要的业务资料；后续调用还要加入本轮对应的问题、用户新回复、已验证工具结果、当前任务阶段及未决事项。按本轮任务选取信息，保留来源与状态版本，避免每次复制全部历史。

教学例子：首轮询问一项材料是否上传，用户随后回答“已上传”。下一轮必须知道它回答的是哪项材料、属于哪个任务，并核对可取得的上传记录，不能把这三个字解释成所有资料都已齐全。

知识阅读：[上下文工程（Context Engineering）](../../../knowledge/llm/agent/context-engineering.md)。

<details data-knowledge-key="agent-event-driven">
<summary>（11）客户回答回来后，如何确保它对应正确的问题和信审任务？</summary>
</details>

发问时保存任务标识、问题标识、接收对象和状态版本，回复通过受控入口携带关联标识。服务端检查身份及访问范围、问题是否属于该任务、当前是否仍待回答，再原子记录回复并推进状态。重复、过期或关联不明的回复进入去重、过期或澄清分支；关联标识本身不能替代授权。

教学例子：同一客户同时处理两个任务，各有一道“是否补齐材料”的问题。“是”必须关联具体问题；若旧问题已取消，迟到回复不能推进新任务。

知识阅读：[事件驱动 Agent 与异步编排](../../../knowledge/llm/agent/agent-event-driven.md)。

<details data-knowledge-key="agent-idempotency">
<summary>（12）你的幂等键是怎么设计的？</summary>
</details>

先定义什么算同一次业务动作，再让幂等键在租户、任务与操作范围内稳定标识该意图。重试沿用原键，并绑定规范化参数指纹；用唯一约束或原子占位记录进行中、成功及结果。同键不同参数应拒绝或要求新意图，涉及外部动作还要传递幂等标识、查询结果并处理未知状态。

教学例子：同一待补材料提醒因网络重试两次，应复用同一个提醒操作ID并返回既有状态；不能每次用当前时间生成新键，也不能仅靠一次“先查再写”抵御并发。

知识阅读：[幂等性、重复执行与副作用控制](../../../knowledge/llm/production/agent-idempotency.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）讲一下第二部分的实习。</summary>
<p>关联知识点待核实。</p>
</details>

依真实职责、参与模块、问题、实现与结果展开，不补候选人经历。

<details data-binding-status="pending_semantic_verification">
<summary>（14）为什么普通接口查询不能完全替代 Agent？</summary>
<p>关联知识点待核实。</p>
</details>

固定结构的已知查询应优先接口；需要自然语言意图拆分、动态步骤或跨工具组合时 Agent 可提供灵活性，权限和执行验证仍由服务端保证。

<details data-binding-status="pending_semantic_verification">
<summary>（15）HashMap 什么时候扩容？什么时候将链表转换成红黑树？</summary>
<p>关联知识点待核实。</p>
</details>

以常见 OpenJDK 8 实现为例，size 超过 threshold 时通常扩容，默认负载因子 0.75；桶冲突达到树化阈值（TREEIFY_THRESHOLD=8），而数组容量不足64时会优先扩容。具体触发取决于插入路径和版本。

<details data-binding-status="pending_semantic_verification">
<summary>（16）HashMap 在并发环境下可能出现什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

无外部同步的并发写可能丢更新、读到不一致状态；JDK 7 旧扩容实现还存在历史链表成环问题，不能当成所有版本行为。

<details data-binding-status="pending_semantic_verification">
<summary>（17）ConcurrentHashMap 在 JDK 8 中如何保证线程安全？</summary>
<p>关联知识点待核实。</p>
</details>

空桶插入用 CAS，冲突桶更新通常锁住桶头，扩容用转发节点与协作迁移；读可借助 volatile 可见性与安全发布。并非 JDK 7 的固定 Segment 分段锁。

<details data-binding-status="pending_semantic_verification">
<summary>（18）ConcurrentHashMap 单次操作线程安全，为何仍出现业务并发问题？</summary>
<p>关联知识点待核实。</p>
</details>

分别线程安全的 get 和 put 组合仍可能交错丢更新；单键可用 compute 等原子复合操作，多键业务不变量需要另行同步或事务。

<details data-binding-status="pending_semantic_verification">
<summary>（19）volatile 能保证什么？</summary>
<p>关联知识点待核实。</p>
</details>

volatile 写与后续同变量读形成 happens-before，保证可见性与对应有序性；不能使 i++ 等复合读写原子化。

<details data-binding-status="pending_semantic_verification">
<summary>（20）Java 内存模型中的 happens-before 是什么？</summary>
<p>关联知识点待核实。</p>
</details>

一种可见性与顺序关系，由程序顺序、监视器解锁至后续加锁、volatile 写至后续读等规则及传递性建立，不是物理时钟先后。

<details data-binding-status="pending_semantic_verification">
<summary>（21）synchronized 和 ReentrantLock 有何区别？</summary>
<p>关联知识点待核实。</p>
</details>

两者均可重入；synchronized 由 JVM 管理退出，ReentrantLock 显式 lock/unlock，可支持 interruptible、tryLock、多个 Condition、可选公平性，必须在 finally 释放。

<details data-binding-status="pending_semantic_verification">
<summary>（22）ReentrantReadWriteLock 适合什么场景？</summary>
<p>关联知识点待核实。</p>
</details>

读取远多于写入、读操作成本足以抵消锁开销且需共享读/独占写时可考虑；写者需要保护一致性。

<details data-binding-status="pending_semantic_verification">
<summary>（23）读写锁一定比互斥锁快吗？</summary>
<p>关联知识点待核实。</p>
</details>

不一定，短临界区、写多、竞争或调度开销大时可能更慢；测量真实读写比例、吞吐、尾延迟和饥饿情况。

<details data-binding-status="pending_semantic_verification">
<summary>（24）AQS 的核心思想是什么？</summary>
<p>关联知识点待核实。</p>
</details>

用同步状态 state、CAS 和等待队列构建同步器框架，子类定义独占/共享获取释放策略，失败线程排队并 park，唤醒后重新竞争或判断条件。

<details data-binding-status="pending_semantic_verification">
<summary>（25）ThreadLocal 的底层结构是什么？</summary>
<p>关联知识点待核实。</p>
</details>

每线程持有 ThreadLocalMap，以 ThreadLocal 弱引用为 key、value 为强引用；线程池复用时应在 finally 调用 remove，避免跨任务残留及陈旧条目持有值。

<details data-binding-status="pending_semantic_verification">
<summary>（26）现在大三，有考虑读研吗？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明个人计划和岗位时间安排，不代填候选人的选择。

<details data-binding-status="pending_semantic_verification">
<summary>（27）画一下自己的项目架构图。</summary>
<p>关联知识点待核实。</p>
</details>

按实际入口、核心组件、状态存储、外部依赖和权限边界画数据/控制流，再标异常路径；原帖未公开具体架构。

## 其他环节

原帖另记反问发现业务契合及后续三面挂，自述未获独立认证。

