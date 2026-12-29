公司：蚂蚁；方向：大模型应用；来源自述为秋招一面，未明确面试年份与部门。按原帖1–11面试提问，12–14候选人反问另列。原记录未提供系统实现、数据库版本或实际指标，以下解答与例子均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用真实岗位相关背景、职责、代表项目和成果介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习产出及业务简介。</summary>
<p>关联知识点待核实。</p>
</details>

说明真实业务目标、本人负责模块、产出和实际验证，不能代编。

<details data-binding-status="pending_semantic_verification">
<summary>（3）相近业务深入方案实现、选型、服务性能指标与高可用。</summary>
<p>关联知识点待核实。</p>
</details>

据真实负载和系统目标说明方案备选与取舍，吞吐/尾延迟/错误率与可用性区分；容量、故障隔离和回滚按实际链路验证，原帖无指标。

<details data-binding-status="pending_semantic_verification">
<summary>（4）实习期间做的AI相关工作。</summary>
<p>关联知识点待核实。</p>
</details>

按真实任务、本人职责、工具/模型和验收事实讲，不填实际模型。

<details data-knowledge-key="agent-memory">
<summary>（5）个人AI项目：记忆、上下文工程、评测。</summary>
</details>

把当前任务状态与跨任务保留的信息分开：前者保存最近消息、计划和未完成动作，后者保存有来源、有效期与允许用途的事实。回答时按用户范围和任务检索少量有效记忆，再连同来源放入上下文；存进向量库并不代表模型每轮都会正确使用。

例如用户说“这次用英文回答”，可以作为当前线程约束；不能直接扩写成永久偏好。需要长期保留的事实应带主体、来源、时间、版本和状态，写入前检查是否允许保存，召回时再检查当前权限与有效期。向量相似度只产生候选，精确订单号、时间范围或已撤回的事实还要靠结构化字段判断。

[LangGraph 的持久化文档](https://docs.langchain.com/oss/python/langgraph/persistence)区分线程内状态的 checkpointer 与跨线程应用数据的 store，这是一种职责划分，不是所有 Agent 必须采用的存储组合，也不自动提供用户授权。

测试不能只看“有没有记住”：应安排不该跨用户召回、临时指令不该永久化、旧事实被替代和原始证据不可访问等用例，再检查后续回答是否遵守当前事实。原帖未给实现或成绩，不能代填数据库选型、召回率或 token 节省比例。

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

上下文按目标、约束、可信工具证据及已提交状态组织，评测用固定任务、证据与结果验收及失败切片，并测延迟成本；原帖无实现和数据。

<details data-knowledge-key="db-transaction-lock">
<summary>（6）MySQL三种日志用途。</summary>
</details>

undo 保存撤销修改和构造旧版本所需的信息，redo 支撑 InnoDB 崩溃恢复，binlog 记录用于复制与时间点恢复的变更事件。它们分别解决不同问题；事务是否能回滚、读到什么版本以及提交后能否恢复，还要结合隔离、约束、持久化配置与存储保证判断。

这里按 MySQL 8.4 / InnoDB 教学，原记录没有给版本。官方的 [Undo Logs](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-undo-logs.html)说明 undo 可供回滚与一致性读使用；[Redo Log](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-redo-log.html)说明未完成写入数据文件的修改如何在恢复时重放；[Binary Log](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/binary-log.html)则解释复制及备份后的增量恢复。binlog 不是记录所有 SELECT 的查询日志。

教学例子：转账的扣款与入账放在同一个有效事务中，失败时撤销；并发可见性由隔离机制决定，应用仍须表达余额非负等不变量。提交成功后能否抵御掉电，还受日志写入与刷盘设置、操作系统和存储语义影响，不能只凭“有 redo”就承诺任何配置下零丢失。

同样，数据库提交协调不会把外部 HTTP 或消息发送自动纳入一个原子事务。回答三类日志时，应把回滚、快照可见性、崩溃恢复和复制恢复依次对应，避免用一个“保证 ACID”盖过它们的不同边界。

延伸阅读：[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）MySQL事务。</summary>
<p>关联知识点待核实。</p>
</details>

ACID：原子性、一致性（维护定义的不变量）、隔离性和持久性。InnoDB undo/redo、锁/MVCC等配合，隔离级别影响并发行为，持久性还受配置和故障模型。

<details data-knowledge-key="async-job-queue">
<summary>（8）MQ如何高可用、高可靠？</summary>
</details>

分开确认生产者到 Broker 的投递与消费者的业务提交，持久处理完成后再确认消息，并让重复投递不重复改变业务。积压时同时看进入速率、有效完成速率和最老消息年龄，定位慢依赖、失败重试或消费容量；下游已饱和时，盲目加消费者会放大故障。

以 RabbitMQ 作为教学例子，[确认与可靠性文档](https://www.rabbitmq.com/docs/confirms)将 publisher confirm 和 consumer acknowledgement 分开。业务提交成功、ACK 送达前断线，消息仍可能重投；可以用稳定事件 ID，让同一数据库内的去重记录与业务修改共同提交。外部支付、邮件等副作用仍需各自的幂等、查询或补偿合同，不能用 Broker 的成功响应证明业务只发生一次。

教学算例：每秒进入 120 条、有效完成 100 条，忽略其他变化时每秒净增 20 条。先区分消息等在队列、消费者本地，还是依赖调用中；若是坏消息不断重试，应隔离并保存原因，不能无限倒回原队列。若是可并行计算不足，再在分区、顺序和下游容量允许的范围扩容。

[RabbitMQ 对预取的说明](https://www.rabbitmq.com/docs/queues)指出，过多未确认交付会增加消费者和 Broker 的资源压力。预取与并发应有界，配合准入、退避和告警；还要跟踪队列年龄与任务成功，不能只看队列条数下降就认定恢复。原帖未给 Broker、拓扑或实测，以上不是作者实际部署。

延伸阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）MQ如何避免积压？</summary>
<p>关联知识点待核实。</p>
</details>

监控生产/消费速率、lag和最老消息年龄，修复慢依赖、失败重试及毒消息，有界扩消费、入口背压和隔离，业务幂等与顺序不能因扩容失效。

<details data-binding-status="pending_semantic_verification">
<summary>（10）AI八股：MCP、Skill机制等。</summary>
<p>关联知识点待核实。</p>
</details>

MCP规范客户端/服务端工具与资源交互；Skill封装可复用说明及资源/脚本，选中才加载；授权、执行和验证由宿主，原帖没给其他具体问题。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Hot100算法题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖只记题库名称，题面未公开，不指定题。

## 其他环节

候选人反问部门业务、校招生培养及入职业务；个人感受为自述，不认证部门计划。



## 延伸阅读（非原题主绑定）

- [LangGraph：Checkpointer 与 Store](https://docs.langchain.com/oss/python/langgraph/persistence)
- [MySQL 8.4：Undo Logs](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-undo-logs.html)
- [MySQL 8.4：Redo Log](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-redo-log.html)
- [MySQL 8.4：Binary Log](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/binary-log.html)
- [RabbitMQ：确认、可靠性与预取](https://www.rabbitmq.com/docs/confirms)
