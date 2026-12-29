美团容器平台JAVA开发一二面自述，月日为9.2与9.7，年份未明示。一面前15分钟未录到，二面AI Coding没有题面，均不补写。

经历和岗位来自候选人自述，未独立认证；以下短答、详解与例子为编辑补充，不是候选人的现场答案或企业标准答案。未披露条件先澄清，教学假设会单独说明。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）数据库突然变慢的时候，你是怎么排查的？具体过程是什么？</summary>
<p>关联知识点待核实。</p>
</details>

确认影响、版本、时间窗口和负载变化，按慢SQL/执行计划、连接池/锁/事务、CPU/IO、索引/数据分布及依赖分段定位；必要先受控限流止损，固定对照复测，不直接盲重启。

<details data-binding-status="pending_semantic_verification">
<summary>（2）了解 MVCC 吗？MVCC 是怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB利用记录版本/undo log和ReadView决定一致性读的可见历史版本，使普通读写并发；当前读/写和锁另有语义，具体隔离级别决定快照行为。

<details data-binding-status="pending_semantic_verification">
<summary>（3）MySQL 常用的事务隔离级别有哪些？默认是哪一个？</summary>
<p>关联知识点待核实。</p>
</details>

四种READ UNCOMMITTED、READ COMMITTED、REPEATABLE READ、SERIALIZABLE，InnoDB通常默认RR但可配置；实际锁、快照、幻读需按读类型与索引范围。

<details data-binding-status="pending_semantic_verification">
<summary>（4）MySQL 一般什么情况下会发生死锁？</summary>
<p>关联知识点待核实。</p>
</details>

多个事务以不同顺序持有并等待相互资源，例如A锁行1后等2，B锁2后等1；缩短事务、一致加锁顺序、合适索引并处理死锁回滚重试，不保证绝不发生。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Redis 的 Big Key 是什么？有什么问题，怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

Big Key元素过多/值过大，复制、序列化、迁移、过期/删除导致资源和延迟压力。扫描统计、拆分、限增长、按版本安全异步删除，不能直接大键同步全量读取。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Redis 的 Hot Key 是什么？有什么问题，怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

Hot Key访问高度集中，造成单节点CPU/带宽/连接与回源压力；热点检测、本地缓存或副本读（允许陈旧时）、复制/拆分与限流，写一致性和权益要单独处理。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Bitmap 用过吗？一般有哪些应用场景？</summary>
<p>关联知识点待核实。</p>
</details>

Bitmap按位映射适于稠密整数ID集合的标记、签到或计数，按BITCOUNT等命令；稀疏大偏移可能内存膨胀，不等于任意数据结构压缩。

<details data-binding-status="pending_semantic_verification">
<summary>（8）消息队列的主要作用有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

异步解耦、削峰、事件传播和可靠重试；增加队列滞后、重复、顺序及故障治理成本，ACK不是业务成功。

<details data-knowledge-key="async-job-queue">
<summary>（9）假如数据库事务已经提交，但是 MQ 消息发送失败了，怎么处理？</summary>
</details>

短答：事务内同时写业务与待发布事件，发布器可恢复投递；消费者用稳定业务事件键把去重和业务写入放在同一事务，提交后确认。重复交付是需要处理的正常情形。

详解：生产者确认只覆盖发布方与broker，消费确认覆盖消费端交付责任，二者不互相证明。发布成功而进度未保存可重复发，业务提交后ACK丢失可重复收。外部支付、发信等效果不属于这个本地事务，还需对端幂等、状态查询与对账，不能声称端到端恰好一次。

知识导航：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）如果下游消费者重复收到同一条消息，怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>

用稳定业务ID幂等去重，业务更新与去重状态可同权威事务，ACK丢失再次投递时读既有结果。只记录消息ID不能覆盖同业务新消息，外部副作用要协同。

<details data-binding-status="pending_semantic_verification">
<summary>（11）了解 CAP 吗？一致性、可用性和分区容错性之间是什么关系？</summary>
<p>关联知识点待核实。</p>
</details>

网络分区实际发生时，分布式系统不能同时保证线性一致性C和CAP意义下所有非故障节点请求有限时间成功A；分区容错不是平时任意“三选二”，正常情况也存在延迟取舍。

<details data-binding-status="pending_semantic_verification">
<summary>（12）了解服务注册与发现吗？用过哪些注册中心？</summary>
<p>关联知识点待核实。</p>
</details>

服务注册保存实例地址、健康及元数据，客户端/网关通过发现和负载策略选实例，处理过期和下线，注册中心不是每请求强保证健康。实际使用按本人版本说明。

<details data-binding-status="pending_semantic_verification">
<summary>（13）ZooKeeper 了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

ZooKeeper为分布式协调提供层次命名空间、临时节点、watch与版本/一致性原语等，常用于注册、选举等；watch语义和会话失效须按真实版本，不能替代业务事务。

<details data-binding-status="pending_semantic_verification">
<summary>（14）平常主要使用哪些 AI 工具？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实用过的工具、版本、任务与验证说明，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（15）你认为 MCP 主要解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

MCP规范宿主与服务工具/资源等发现和调用合同，便于互操作。工具执行/业务规则仍由服务，接入协议不是自动获得授权。

<details data-binding-status="pending_semantic_verification">
<summary>（16）MCP 能不能解决权限问题？</summary>
<p>关联知识点待核实。</p>
</details>

MCP可承载授权流程及身份上下文，但实际对象级、租户级和操作权限必须由可信服务策略及工具执行层校验，协议存在不等于自动安全。

<details data-knowledge-key="agent-permission-model">
<summary>（17）如果 Skill 既有读操作又有写操作，并且不同用户、不同部门只能操作自己有权限的资源，权限应该怎么设计？</summary>
</details>

短答：从受信任身份解析用户/部门/租户，按资源和读写操作做授权。工具服务执行点必须强制校验；MCP可承载这个服务边界，但协议名本身不等于完整权限系统。

详解：可见工具清单先裁剪，真正读取或写入前仍重新检查当前权限、对象归属、状态和必要确认。独立策略服务与Server内模块是部署取舍，关键是调用路径不能绕过，属性不能由模型自报，委派也不能扩大权限。记录决策和实际效果，处理撤销、过期与参数变化；有权不代表重复执行安全。

知识导航：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（18）权限校验逻辑应该放在哪一层？</summary>
<p>关联知识点待核实。</p>
</details>

身份和授权由服务端可信入口及工具执行前校验，后端数据层也保护租户/对象约束；模型/Prompt和前端按钮不是权限边界。高风险需具体确认。

<details data-binding-status="pending_semantic_verification">
<summary>（19）这个权限模块应该设计成独立服务、接口，还是放在 MCP Server 内部？</summary>
<p>关联知识点待核实。</p>
</details>

可将共享政策服务集中定义，MCP Server/执行API执行每调用校验，靠接口合同和版本复核；小系统也可本地政策模块，避免单点/延迟且fail closed。

<details data-binding-status="pending_semantic_verification">
<summary>（20）如果在 MCP 层做权限校验，那 MCP 实际上是不是也承担了一部分权限职责？</summary>
<p>关联知识点待核实。</p>
</details>

MCP层作为可信运行时可承担发现范围与调用授权的一部分，但必须检查具体资源和实际业务权限，不声称协议自动替代所有授权系统。

<details data-binding-status="pending_semantic_verification">
<summary>（21）直接调用 Skill 和通过 MCP 调用 Tool，有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

Skill组织可复用任务做法与文件，直接调用工具可能是原生宿主；MCP Tool提供标准发现/调用，Skill可描述如何使用，两者并不互斥。

<details data-binding-status="pending_semantic_verification">
<summary>（22）平常有使用过 Tool Calling 吗？</summary>
<p>关联知识点待核实。</p>
</details>

按真实使用的provider和版本说明模型提议Tool Call、宿主完整校验并执行、按调用ID返回可信结果，未用过不包装。

<details data-binding-status="pending_semantic_verification">
<summary>（23）MCP 的 Session 和 Agent 对话的 Session 是一回事吗？</summary>
<p>关联知识点待核实。</p>
</details>

MCP协议会话服务于连接/请求/资源等运行交互；Agent对话session是用户认知/任务历史和状态，生命周期及标识不同，映射需显式，不把网络会话当授权用户ID。

<details data-binding-status="pending_semantic_verification">
<summary>（24）了解 RAG 吗？简单介绍一下 RAG 的流程和作用。</summary>
<p>关联知识点待核实。</p>
</details>

RAG解析/切块并带来源建索引，查询按权限召回、重排、上下文组装生成，引文与事实验证并评测，知识库动态更新需版本与失效。

<details data-knowledge-key="rag-production-ingestion">
<summary>（25）如果 RAG 知识库中同一个文档存在多个版本，应该怎么处理？</summary>
</details>

短答：先区分业务内容版本和索引构建版本，并明确查询当前规则还是某个历史时点。检索只选符合发布、有效期、权限与删除规则的版本，引用保留版本和块位置。

详解：新上传不等于已生效，向量更相似也不能越过版本规则。词法和向量使用同一版本条件，缓存也携带版本口径。新构建在旁路校验完整性与质量后再切换，并检查逐动作错误和最终指向；删除/撤权应先阻断当前查询，回滚旧索引也不能恢复撤权。原文未给生效语义，以上为教学合同。

知识导航：[生产级文档解析、索引与增量更新](../../../knowledge/llm/rag/rag-production-ingestion.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（26）给了一段 AI 生成的 Spring Controller 代码，让找代码中的问题并说明怎么修改。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未提供Controller代码，只能给审核原则：接口合同/校验、权限、共享可变状态、异常/并发及容量；需实际diff、可复现请求与测试确定具体问题。

<details data-knowledge-key="algorithm-hash">
<summary>（27）Controller 默认是单例，如果里面定义了一个普通 HashMap，多请求并发访问会有什么问题？</summary>
</details>

短答：先辨认Map保存请求临时数据还是共享状态。默认单例Controller的实例字段可能被多请求共用，普通HashMap不提供并发安全；换并发容器也不自动解决复合业务动作和无限增长。

详解：临时数据可放请求局部状态；确需共享时，所有相关读写使用一致的并发合同，跨实例事实回到外部存储。单例是每容器每bean定义，不是所有进程唯一。缓存另定容量、过期、失效和隔离，监控条目与内存。原代码没有给出，本文只提供审查方向，不断言具体漏洞或虚构已测试补丁。

知识导航：[哈希表、缓存与去重](../../../knowledge/data-structure/algorithm/algorithm-hash.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（28）如果这个 Map 一直往里面写数据，会有什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

单例普通Map不断写且无容量/淘汰可能内存增长、GC压力及跨请求残留，换ConcurrentHashMap不自动解决容量或租户隔离。选择有界缓存、TTL/清理或外部权威状态并测试。

<details data-binding-status="pending_semantic_verification">
<summary>（29）线上服务只看到一条异常信息时，你会给 AI 提供哪些上下文，让它帮你排查问题？</summary>
<p>关联知识点待核实。</p>
</details>

提供脱敏stack、版本与改动、请求/trace ID、时间范围、输入/实际输出、环境/依赖指标及复现步骤，不把秘密或全部用户数据送模型。先验证建议而非盲执行。

<details data-binding-status="pending_semantic_verification">
<summary>（30）了解 K8s 吗？</summary>
<p>关联知识点待核实。</p>
</details>

Kubernetes编排容器，以Pod为调度单位、Deployment管理副本和滚动更新、Service发现、配置/Secret、健康探针及资源调度；实际使用版本与职责据本人说明。

<details data-binding-status="pending_semantic_verification">
<summary>（31）可以实习多长时间？平常周一到周五是否需要回学校？</summary>
<p>关联知识点待核实。</p>
</details>

根据真实学校安排、可到岗时间和持续周期回答，不代填。

## 其他环节

原帖自述二面偏聊天，比赛问题未公开，AI Coding未完成仅口述想法。



## 延伸阅读（非原题主绑定）

- [RabbitMQ：发布与消费确认](https://www.rabbitmq.com/docs/confirms)
- [NIST：ABAC定义](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
- [MCP：工具校验与访问控制](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- [Elastic：别名逐动作结果](https://www.elastic.co/docs/manage-data/data-store/aliases#multiple-action-results)
- [Qdrant：过滤条件](https://qdrant.tech/documentation/search/filtering/)
- [Spring7.0.5：bean作用域](https://github.com/spring-projects/spring-framework/blob/v7.0.5/framework-docs/modules/ROOT/pages/core/beans/factory-scopes.adoc)
- [JDK25：HashMap](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html)
