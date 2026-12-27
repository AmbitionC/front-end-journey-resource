## 面试记录与题序

6 月 9 日，蚂蚁集团智能体与大模型应用工程实习一面。记录没有题号，开场自我介绍之后就围绕项目提问。第 2 至 13 题谈缓存和订单，第 14 至 25 题谈智能体项目，第 26 题是反问阶段面试官又向候选人提的问题。下面是编辑整理的参考答法，具体配置、用过的框架和实测结果要按个人项目说明。

## 自我介绍

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请做个自我介绍。</summary>
</details>
<p>我会从一段和岗位相关的经历讲起，交代要解决的问题、我负责的模块和能拿出来核对的结果。接下来挑一条真实请求，讲清我的代码接收了什么、处理后改变了什么。</p>

延伸阅读：[AI / Agent 岗位简历与面试](../../../knowledge/career/agent-resume-interview.md)。

## 两级缓存和异步订单

<details data-knowledge-key="redis-cache">
<summary>（2）项目里用了本地缓存和 Redis 两级缓存。哪些链路适合用本地缓存？</summary>
</details>
<p>短时间内反复读同一份数据、更新少、允许短暂读旧的链路更合适，比如查活动规则。本地命中能省一次到 Redis 的网络往返。付款结果或权限刚变更时，关键校验要回到能保证新鲜度的数据源。</p>

延伸阅读：[Redis 客户端缓存：What to cache 与失效处理](https://redis.io/docs/latest/develop/reference/client-side-caching/)、[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-knowledge-key="redis-cache">
<summary>（3）缓存的更新是怎么考虑的？</summary>
</details>
<p>如果数据库是准的，我会先提交更新，再可靠地通知 Redis 和各进程清掉旧值。还要防慢读在删除后把旧值填回来，比如给读取打标记，失效时撤掉标记，回填时原子检查。失效通知断过，就清理或重新校验本地副本。</p>

延伸阅读：[Redis 客户端缓存：Avoiding race conditions 与断线处理](https://redis.io/docs/latest/develop/reference/client-side-caching/)、[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-knowledge-key="redis-cache">
<summary>（4）本地缓存的过期时间大概是多久？</summary>
</details>
<p>具体数字要看项目配置和业务能容忍多久的旧数据。比如本地一秒就过期，但每次都从过期前的旧 Redis 副本回填，旧值可能持续远超一秒。所以要连同二级缓存、失效传播和迟到回填一起验证。</p>

<details data-knowledge-key="redis-cache">
<summary>（5）用户量达到多少、在什么场景下，才值得引入两级缓存？</summary>
</details>
<p>用户总数很难直接换成一个门槛。我会看单个热点键的峰值读量、更新频率和 Redis 往返耗时。用同一批流量比较加本地缓存前后的尾延迟、回源量和失效成本，收益能覆盖多份副本的代价才加。</p>

<details data-knowledge-key="async-job-queue">
<summary>（6）用 MQ 异步处理订单，怎么在自己电脑上测试？</summary>
</details>
<p>可以在本地启动消息队列、消费者和隔离的测试库，发一笔带唯一编号的测试订单。分别在写库前、提交后但确认消息前停掉消费者，重启后看消息有没有重投、订单最终写了几次。要核对数据库结果，不能只看消费日志。再补重复发布、并发消费及消息乱序的测试；生产者收到的发布确认与消费者处理后发出的消费确认，是两件不同的事。</p>

延伸阅读：[RabbitMQ 消费确认与自动重新入队](https://www.rabbitmq.com/docs/confirms)、[Docker Compose 多服务开发环境](../../../knowledge/backend/devops/docker-compose.md)。

<details data-knowledge-key="async-job-queue">
<summary>（7）怎么保证 MQ 消息只被接收一次？</summary>
</details>
<p>普通的消费确认做不到这个保证。消费者刚写完库就断线，队列没收到确认，仍可能重新投递。处理端要能识别同一笔业务，把去重和写入一起提交，提交成功后再确认消息。</p>

延伸阅读：[RabbitMQ 消费确认与自动重新入队](https://www.rabbitmq.com/docs/confirms)、[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

<details data-knowledge-key="api-idempotency">
<summary>（8）哪些场景只应该处理一次？</summary>
</details>
<p>像同一笔履约、同一次扣款，重复执行就会改变业务结果。库内动作可以对租户、订单和动作编号设唯一约束，让去重记录与业务变更同事务提交。外部扣款要有对端幂等键，超时后先查结果再决定是否重试。</p>

延伸阅读：[PostgreSQL 18 唯一约束](https://www.postgresql.org/docs/18/ddl-constraints.html#DDL-CONSTRAINTS-UNIQUE-CONSTRAINTS)、[事务原子性](https://www.postgresql.org/docs/18/tutorial-transactions.html)、[API 幂等键与重复请求处理](../../../knowledge/backend/api/api-idempotency.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）秒杀用的 Redis 集合一直有效吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先得看集合存的是资格、库存还是已参与用户。如果只管本轮活动，可以把活动版本放进键名，设置覆盖活动和重试期的过期时间。若要防止重复下单，就得另有持久的业务约束，不能让集合一过期就失去保护。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）正要删这个 Set 时服务挂了，怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>临时集合创建时就要安排过期，避免只靠退出前的一次删除。活动结束状态要能恢复，服务重启后可以据此补删，重复执行也安全。清理前核对活动版本，防止旧任务误删下一轮的集合。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（11）个人订单数据应该持久化在数据库里，还是放在 Redis 里？</summary>
</details>
<p>如果订单主表和明细必须一起提交，还要按用户查历史、做对账，我会把这些事实放进有事务和约束的关系库。Redis 可以存能重建的订单视图。付款确认这一步要以权威记录为准。</p>

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)、[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-knowledge-key="redis-cache">
<summary>（12）研究过 Redis 的持久化吗？</summary>
</details>
<p>RDB 保存某个时点的快照，恢复时可能少了快照之后的写入。AOF 记录写操作，风险窗口和刷盘策略有关。要判断能恢复到什么程度，还要看实际配置和恢复演练，不能只看有没有打开持久化。</p>

延伸阅读：[Redis 持久化：RDB、AOF 与 fsync](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)。

<details data-knowledge-key="redis-cache">
<summary>（13）为什么说 Redis 一定不能当持久化数据库？</summary>
</details>
<p>这个前提太绝对，Redis 能把数据持久化。关键是故障后允许丢多少、多久能恢复、订单约束能否守住。即使开启 AOF，异步复制时切换到落后的副本也可能丢掉已确认的写入。</p>

延伸阅读：[Redis 持久化：RDB、AOF 与 fsync](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)、[Redis 复制：异步复制与丢失窗口](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/)、[数据库备份、恢复与演练](../../../knowledge/backend/ops/backup-restore.md)。

## Spring AI 与语言选择

<details data-binding-status="pending_semantic_verification">
<summary>（14）智能体项目为什么用 Spring AI，不用 Python 里的框架？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果业务本来就在 Spring 里，复用鉴权、监控和部署流程，能少维护一个跨语言服务。反过来，核心步骤依赖成熟的 Python 库时，把它放在 Python 侧可能更省事。得按实际依赖和维护成本来选。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）比较过用 Java 和其他语言实现同一模块的复杂度吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比较时我会固定输入、输出、异常处理和测试要求，比如都做一次带权限的文档检索。除了代码量，还要算依赖接入、排错、部署和后续修改的成本。没做过同条件实现，就只说预估，不报实测差距。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）和 Python 比，Java 的优势是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在已有 Java 服务的大团队里，静态类型能帮忙提前发现一部分接口变更，重构、监控和故障排查也可以沿用原来的工具。数据探索和模型实验可能更依赖 Python 生态。具体模块谁更快还得测，不能只看语言。</p>

## 检索、对话与模型

<details data-knowledge-key="rag-pipeline">
<summary>（17）项目中的 RAG 是怎么设计的？</summary>
</details>
<p>我会把资料入库和在线问答分开。入库时保留每段内容的出处、版本和访问权限，问答时只在用户能看的范围内检索，再把支持答案的段落交给模型。最后核对回答与引用，找不到依据就说明缺口。</p>

延伸阅读：[Spring AI ETL Pipeline](https://docs.spring.io/spring-ai/reference/api/etl-pipeline.html)、[Elasticsearch 文档级访问控制](https://www.elastic.co/docs/deploy-manage/users-roles/cluster-or-deployment-auth/controlling-access-at-document-field-level)、[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-knowledge-key="rag-hybrid-search">
<summary>（18）知道哪些关键词召回方式？比如 BM25 怎么做？</summary>
</details>
<p>可以先用倒排索引找到包含查询词的文档，再用 BM25 打分。少见而有区分度的词权重更大，词频的增益会趋缓，还会按文档长度调整。像商品编号这种词要先确认分词时有没有被拆散。</p>

延伸阅读：[Elasticsearch BM25 similarity](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity)、[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（19）一般怎么往 RAG 知识库里导入数据？</summary>
</details>
<p>先核对资料的来源和授权，解析、清洗后按语义切块，给每块带上原文位置和权限。需要向量检索时再计算向量，连同元数据写入索引。最后拿已知问题试查，确认能找到正确段落。</p>

延伸阅读：[Spring AI ETL Pipeline](https://docs.spring.io/spring-ai/reference/api/etl-pipeline.html)。

<details data-binding-status="pending_semantic_verification">
<summary>（20）导入数据是在另一个入口做吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以单独做一个管理入口或后台任务，让有权限的人提交资料、查看导入进度。问答接口只读已就绪的索引。小项目也可以在同一个应用里实现，但写入权限和查询权限仍要分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）智能体多轮对话的循环框架用的是哪个？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先区分模型调用库和真正控制循环的组件。看哪段代码保存会话、把工具结果送回下一轮、决定何时结束，就能说明用的是哪套框架或自写逻辑。只知道用了 Spring AI，还确定不了这一点。</p>

<details data-knowledge-key="os-process-thread">
<summary>（22）用 Java 实现时，怎么提高 CPU 利用率？</summary>
</details>
<p>先看线程在算还是在等。大量时间在等模型接口时，可以用有上限的并发把等待重叠起来，虚拟线程适合这种场景。要是解析已经把 CPU 跑满，就该看热点和并行度，最后用吞吐和延迟判断有没有改善。</p>

延伸阅读：[JDK 21 Virtual Threads](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)、[进程、线程与协程](../../../knowledge/cs/os/os-process-thread.md)、[AI 应用限流、配额与背压](../../../knowledge/llm/production/ai-rate-limiting.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（23）再说说 Spring AI 这个选型的优势在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在 Spring 应用里，可以把模型调用接到已有配置和依赖注入体系里，同步回答和流式输出都有相应的接口。要换模型时，工具调用格式、错误处理和响应差异仍需要重新验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）这个项目里调用的是什么模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会对照项目的部署配置和调用记录，报出实际服务、模型标识和版本。若配置用了别名，还得确认当时映射到哪个版本，不能凭接口风格猜模型。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）国内的大模型厂商和大模型有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如阿里的通义千问系列和深度求索的 DeepSeek 系列。介绍时要把厂商、模型系列和具体部署版本分开，同一系列下不同版本的输入限制和工具能力也要分别核对。</p>

## 反问阶段

<details data-knowledge-key="agent-human-in-loop">
<summary>（26）SDD 的哪些步骤需要人工参与？</summary>
</details>
<p>我会先确认这里的 SDD 指什么。以规格驱动开发为例，需求冲突时要由业务方定目标，涉及敏感数据或生产变更时要有人核对具体动作和授权范围，交付时由责任人验收。重复检查可以自动跑，动作超出批准范围就得重新确认。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)、[Human-in-the-loop 审批与人工接管](../../../knowledge/llm/agent/agent-human-in-loop.md)。

## 补充阅读（按页面题号）

- 第 9 题的补充阅读：[Redis 数据结构与使用场景](../../../knowledge/backend/database/redis-data-structure.md)。
- 第 10 题的补充阅读：[Redis 事务：执行与错误边界](https://redis.io/docs/latest/develop/using-commands/transactions/)、[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。
- 第 14 题的补充阅读：[Spring AI ChatClient：同步与流式返回](https://docs.spring.io/spring-ai/reference/api/chatclient.html)、[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)、[自建 Agent 最小框架背景学习（不是 Spring AI/Java 选型原题绑定）](../../../knowledge/llm/agent/build-agent-framework.md)。
- 第 20 题的补充阅读：[Spring AI ETL Pipeline](https://docs.spring.io/spring-ai/reference/api/etl-pipeline.html)、[知识库基础导入与生产摄取扩展（扩展不是已记录追问）](../../../knowledge/llm/rag/rag-production-ingestion.md)。
- 第 21 题的补充阅读：[运行循环机制复习（原文框架名称未知，预算与终态是扩展）](../../../knowledge/llm/agent/agent-run-loop.md)。

## 原页参考文档

- [Redis 客户端缓存](https://redis.io/docs/latest/develop/reference/client-side-caching/)
- [持久化](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
- [复制](https://redis.io/docs/latest/operate/oss_and_stack/management/replication/)
- [事务](https://redis.io/docs/latest/develop/using-commands/transactions/)
- [RabbitMQ 消费确认](https://www.rabbitmq.com/docs/confirms)
- [PostgreSQL 18 唯一约束](https://www.postgresql.org/docs/18/ddl-constraints.html)
- [事务](https://www.postgresql.org/docs/18/tutorial-transactions.html)
- [Spring AI ChatClient](https://docs.spring.io/spring-ai/reference/api/chatclient.html)
- [ETL](https://docs.spring.io/spring-ai/reference/api/etl-pipeline.html)
- [JDK 21 虚拟线程](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)
- [Elasticsearch BM25](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity)
- [文档级访问控制](https://www.elastic.co/docs/deploy-manage/users-roles/cluster-or-deployment-auth/controlling-access-at-document-field-level)
