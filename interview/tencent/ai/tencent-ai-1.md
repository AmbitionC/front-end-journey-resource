### 腾讯一面：RAG、安全与后端工程

原帖只明确腾讯一面，未披露正式岗位名和具体面试日期；原帖发布于 2026 年 5 月。本文按原帖顺序记录可见问题；岗位介绍单独保留为环节记录。以下答案为教学整理，不代表候选人现场回答或客户项目的真实规模、配置和交付记录。

原帖自述由多位面试官连续追问，覆盖 RAG、Redis/Kafka、Agent 安全、大表变更和 Coding Agent 工作流。下面为原帖可见问题组。

#### （1）项目的背景是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目的背景是什么？</summary>
<p>关联知识点待核实。</p>
</details>

原题涉及个人经历，先交代真实需求、用户和本人职责，再说明上线/实验验证；原帖未披露具体项目背景。

#### （2）说一下 RAG 原理，以及构建知识库的难点

<details data-binding-status="pending_semantic_verification">
<summary>（2）说一下 RAG 原理，以及构建知识库的难点</summary>
<p>关联知识点待核实。</p>
</details>

RAG 先把文档解析、分块并建立向量/关键词索引；查询时改写或路由请求，召回、过滤和重排证据，再把有限且可追溯的上下文交给模型。难点通常不是调用向量库，而是文档解析质量、chunk 边界、权限过滤、版本更新、重复内容和无答案问题。

#### （3）RAG 知识库规模、除准确率外还有哪些指标，并发有多高？

<details data-binding-status="pending_semantic_verification">
<summary>（3）RAG 知识库规模、除准确率外还有哪些指标，并发有多高？</summary>
<p>关联知识点待核实。</p>
</details>

检索侧看 Recall@K、MRR/nDCG、上下文精确率；生成侧看答案正确性、忠实度、引用覆盖；系统侧看 P95/P99 延迟、吞吐、错误率和单次成本。并发量必须说明测试模型、索引规模、硬件和缓存条件，否则一个 QPS 数字没有可比性。

延伸阅读：RAG 评估与优化。

把文档量、切块数、索引体积、更新频率和并发测试条件分开说明；逐个解释 Redis 与 Kafka 在真实链路中的职责、为何需要及失效后的处理方式。再交代由谁搭建维护、实际版本、配置管理、客户环境与升级回滚方式。原帖没有给出这些项目答案，本文不编造规模、版本号、本人职责或交付结果。

#### （4）客户有没有反馈过这个项目？

<details data-binding-status="pending_semantic_verification">
<summary>（4）客户有没有反馈过这个项目？</summary>
<p>关联知识点待核实。</p>
</details>

仅根据本人真实反馈说明渠道、样本、具体问题和迭代结果；原帖没有披露任何实际客户反馈。

#### （5）Redis 在项目中的作用是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（5）Redis 在项目中的作用是什么？</summary>
<p>关联知识点待核实。</p>
</details>

解释实际缓存、会话或任务状态等职责和失效路径，不为原作者补角色；不能把 Redis 当作所有业务数据的唯一事实来源。

#### （6）项目组件由自己搭建维护吗，Redis 版本是多少，如何交付客户？

<details data-binding-status="pending_semantic_verification">
<summary>（6）项目组件由自己搭建维护吗，Redis 版本是多少，如何交付客户？</summary>
<p>关联知识点待核实。</p>
</details>

按真实组件版本和责任范围区分自建与托管，说明配置、可重复部署、权限、升级和回滚；原帖具体版本、责任和交付结果未披露。

#### （7）Redis 的数据容灾和高可用机制是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（7）Redis 的数据容灾和高可用机制是什么？</summary>
<p>关联知识点待核实。</p>
</details>

主从复制提供副本，Sentinel 负责故障发现与切换，Cluster 同时提供分片能力。RDB 是周期快照，恢复通常较快但可能丢失最近窗口；AOF 记录写命令，数据窗口可更小但文件和重放成本更高。生产环境常结合使用，并实际演练故障恢复，而不是把持久化等同于备份。

#### （8）RDB 和 AOF 原理及使用场景是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（8）RDB 和 AOF 原理及使用场景是什么？</summary>
<p>关联知识点待核实。</p>
</details>

RDB 保存时间点快照；AOF 记录写入操作，按 fsync 策略提供不同持久性窗口。恢复速度、文件体积和丢写风险随数据量与配置改变，可配合使用，但仍要独立备份和恢复演练。

#### （9）Kafka 在项目里主要充当什么作用？

<details data-binding-status="pending_semantic_verification">
<summary>（9）Kafka 在项目里主要充当什么作用？</summary>
<p>关联知识点待核实。</p>
</details>

按实际事件生产、消费和业务持久化说明具体角色，区别削峰、异步解耦和可靠传递；原帖没有披露实际业务主题或数据流。

#### （10）Kafka 怎么保证数据不重复消费和不丢消息？

<details data-binding-status="pending_semantic_verification">
<summary>（10）Kafka 怎么保证数据不重复消费和不丢消息？</summary>
<p>关联知识点待核实。</p>
</details>

生产者开启幂等并正确配置确认；Broker 保证足够副本；消费者只在业务处理成功后提交 offset。Kafka 的 exactly-once 能覆盖特定 Kafka 读写事务，写外部数据库仍需要幂等键、唯一约束、Outbox/Inbox 等方案。面试时要逐段说明失败窗口。

#### （11）学安全和学软件工程有什么区别？

<details data-binding-status="pending_semantic_verification">
<summary>（11）学安全和学软件工程有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

两者均需要编程与系统基础；安全侧重威胁模型、攻击面和防护验证，软件工程侧重需求、全生命周期、质量和维护。个人方向以自己实际课程、实验和项目为依据。

#### （12）有没有参与过高并发项目？

<details data-binding-status="pending_semantic_verification">
<summary>（12）有没有参与过高并发项目？</summary>
<p>关联知识点待核实。</p>
</details>

仅说明实际经验、并发模型、压测口径和 P95/P99、吞吐与错误率；没有相关经历就明确边界，不把部门规模冒充本人实测。

#### （13）Agent 开发存在哪些安全问题？

<details data-binding-status="pending_semantic_verification">
<summary>（13）Agent 开发存在哪些安全问题？</summary>
<p>关联知识点待核实。</p>
</details>

主要包括直接/间接 Prompt Injection、越权工具调用、敏感数据泄漏、恶意工具或依赖、记忆污染和不受控代码执行。防护应从“模型能否识别坏指令”升级为系统边界：不可信内容与系统指令分离，工具最小权限，参数服务端校验，高风险动作人工确认，网络/文件沙箱，以及全链路审计。

延伸阅读：Prompt Injection 与间接注入防御。

#### （14）提示词注入怎么避免和解决？

<details data-binding-status="pending_semantic_verification">
<summary>（14）提示词注入怎么避免和解决？</summary>
<p>关联知识点待核实。</p>
</details>

仅靠提示词无法保证防注入；不可信网页、文档和工具回复按数据处理，工具权限、参数、数据访问由服务端校验，高风险动作独立确认；拒绝或失败保留审计并能撤权。

#### （15）怎么看待转语言这个问题？

<details data-binding-status="pending_semantic_verification">
<summary>（15）怎么看待转语言这个问题？</summary>
<p>关联知识点待核实。</p>
</details>

先说明岗位任务、已有能力、目标语言差异与学习计划，展示可运行代码与真实经验；不替原作者表态。

#### （16）MySQL 的使用技巧有没有了解过？

<details data-binding-status="pending_semantic_verification">
<summary>（16）MySQL 的使用技巧有没有了解过？</summary>
<p>关联知识点待核实。</p>
</details>

选择本人真实处理过的查询或写入场景，说明问题、数据与查询规模、执行计划、索引或事务方案，以及改动前后的验证。可讨论批量写入、分页和慢查询排查，但需要具体条件，不能把通用技巧当成候选人的实际经验；原帖未记录这道开放问题的现场答案。

#### （17）在一亿行数据表添加字段要注意什么，怎么添加？

<details data-binding-status="pending_semantic_verification">
<summary>（17）在一亿行数据表添加字段要注意什么，怎么添加？</summary>
<p>关联知识点待核实。</p>
</details>

先确认数据库版本是否支持 instant/in-place DDL、字段默认值与锁行为；在影子环境验证时长、redo/binlog、复制延迟和磁盘空间。不能原地安全完成时，可使用在线 schema 变更工具或新表双写/回填，分批校验后切换。必须准备回滚和限流，不在业务高峰直接试。

#### （18）添加字段的原理是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（18）添加字段的原理是什么？</summary>
<p>关联知识点待核实。</p>
</details>

取决于引擎、版本、数据类型与DDL算法；支持 INSTANT 的操作只改元数据而不立即重写旧行；INPLACE 不必然无重建或无锁，COPY 通常需复制表。先用明确 ALGORITHM 限定实际方案，预演元数据锁、复制延迟和失败恢复。

#### （19）现在使用 Coding Agent 时，开发工作流是什么？

<details data-binding-status="pending_semantic_verification">
<summary>（19）现在使用 Coding Agent 时，开发工作流是什么？</summary>
<p>关联知识点待核实。</p>
</details>

从明确验收标准开始，让 Agent 先检索仓库规则和相关代码，再做小步修改，运行格式化、静态检查、单元/集成测试并审阅 diff。涉及凭据、部署或大范围删除时设置人工门禁。最终提交应附变更说明与验证证据，不能把“模型说完成了”当通过。

## 其他环节

原帖末尾记录面试岗位介绍，并明确无手撕、无 AI coding。

## 延伸阅读（非原题主绑定）

- [RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)
- [Prompt Injection 与间接注入防御](../../../knowledge/llm/production/prompt-injection-defense.md)
