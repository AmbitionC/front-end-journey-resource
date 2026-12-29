问题选自作者自述的百度 后端开发一面记录。以下短答为备面讲解，不代表作者当场作答。页面发表于北京时间2026-09-23；面试绝对日期未确认。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）AI｜为什么使用 Spring AI Alibaba 或 Spring 框架构建智能体？</summary>
<p>关联知识点待核实。</p>
</details>

现有 Java/Spring 项目可复用 DI、配置、监控及模型/工具适配；选型需比较实际版本、协议支持、团队栈和迁移成本，框架名不保证 Agent 成功。

<details data-knowledge-key="agent-react">
<summary>（2）AI｜ReAct 核心原理，如何避免一直循环？</summary>
</details>

Agent根据当前目标与观察选择行动，执行工具后把结果作为下一步输入，直到满足结束条件。工程上应有明确终止判定、步数和预算上限，并检测重复行动与重复失败；退出时保留当前状态和失败原因。ReAct范式本身不保证一定收敛。

<details data-knowledge-key="agent-planning">
<summary>（3）AI｜ReAct 和 Plan、Execute、RePlan 区别与适用场景？</summary>
</details>

ReAct更强调根据每次观察即时决定下一行动；先规划再执行会显式保存阶段目标和依赖，执行遇到新信息后再调整计划。短且探索性强的任务常适合较紧凑的行动循环，依赖清晰的长任务可能需要显式计划；实际选择要以任务评测为准，二者也可组合。

<details data-binding-status="pending_semantic_verification">
<summary>（4）AI｜查询数据库状态选择哪种模式？</summary>
<p>关联知识点待核实。</p>
</details>

确定参数与业务契约的只读查询优先确定性工具/SQL；意图不明或需多次取证时再用有界探索，不让模型直接越权写库。

<details data-binding-status="pending_semantic_verification">
<summary>（5）AI｜Function Calling 原理及 JSON Schema 作用？</summary>
<p>关联知识点待核实。</p>
</details>

模型提出工具名和参数，宿主解析并按 Schema 校验结构、类型、必要字段，再检查授权与业务条件和调用工具；模型声明工具成功不代表执行成功。

<details data-knowledge-key="llm-sse-streaming">
<summary>（6）AI｜SSE 只返回半段 JSON，要执行吗？</summary>
</details>

不执行。按运行及工具调用标识分别缓存增量，等对应参数流明确完成，再解析完整 JSON、校验 Schema、业务语义和权限后交执行器。如果本执行器尚未发起工具，断流时应记录参数未完成、未执行，不能猜补参数。只有执行请求已经发出却失去回执时，才把执行结果记为未知，并通过结果查询及幂等协调判断能否重试。网络 chunk、完整 SSE 事件和参数完成是不同边界，恢复与完成信号都要按实际提供方协议处理。

<details data-knowledge-key="multi-agent">
<summary>（7）AI｜为何使用多 Agent，单 Agent 加多个工具不行吗？</summary>
</details>

先用单Agent实现基线，再看是否需要隔离职责、权限和上下文，或能并行处理相互独立的子任务。引入多Agent会增加路由、通信和合并失败的机会，只有在同条件任务集上取得可解释收益才值得使用；不能把“更智能”当作架构理由。

<details data-binding-status="pending_semantic_verification">
<summary>（8）AI｜上下文超了怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>

按当前任务和 token 预算裁剪无关历史，外部证据按需检索，摘要保目标/来源/约束/未完成动作；验证摘要并保权威原始状态。

<details data-binding-status="pending_semantic_verification">
<summary>（9）AI｜多个难易子任务怎样派发与协调？</summary>
<p>关联知识点待核实。</p>
</details>

显式依赖、输入输出、权限和预算；先匹配能力并有界并行独立子任务，协调者校验完整性、冲突和迟到结果，失败可局部重规划。

<details data-binding-status="pending_semantic_verification">
<summary>（10）AI｜给子 Agent 哪些信息？</summary>
<p>关联知识点待核实。</p>
</details>

最小必要目标、任务ID、输入证据及版本、输出契约、允许工具/权限、预算和完成条件，不默认转发全部历史。

<details data-binding-status="pending_semantic_verification">
<summary>（11）AI｜工具过多挤占上下文怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>

可信注册表先权限过滤，再按任务召回和排序，加载候选完整 Schema；执行前重新校验，记录漏选/误选及资源开销。

<details data-binding-status="pending_semantic_verification">
<summary>（12）AI｜使用什么模型，有横向对比吗？</summary>
<p>关联知识点待核实。</p>
</details>

固定任务、初始状态和评测，比成功率、证据、延迟、成本及失败分布；原帖没有公开具体模型配置。

<details data-binding-status="pending_semantic_verification">
<summary>（13）RAG｜解决什么问题？有 web search/web fetch 为什么还要 RAG？</summary>
<p>关联知识点待核实。</p>
</details>

搜索/抓取可用于取证，RAG 是生成前/中取回可用证据的体系；私有、权限受控、持续更新、可追溯文档需要索引/召回治理，也可组合网页搜索而非二选一。

<details data-knowledge-key="vector-db-selection">
<summary>（14）RAG｜为什么用向量数据库而不是 MySQL？</summary>
</details>

不一定。应按相似度检索能力、数据规模、过滤与权限、更新频率、延迟和运维成本选存储。普通关系数据库可承担文档元数据、权限和词法查询，也可能通过相应产品能力提供向量检索；不能把某个MySQL版本默认没有的能力泛化成所有关系数据库都不支持。

<details data-binding-status="pending_semantic_verification">
<summary>（15）RAG｜语义查询底层原理？</summary>
<p>关联知识点待核实。</p>
</details>

文本编码为向量，以余弦/点积等模型匹配的相似度排序；近似索引在召回与延迟间取舍，结合关键词、重排和真实标注评估，不保证相似即正确。

<details data-binding-status="pending_semantic_verification">
<summary>（16）电商｜抽奖算法怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>

明确奖项权重/库存与概率口径；一般权重前缀和映射均匀随机值，生产需原子库存扣减、重复请求幂等、审计和真实公平性验证，不假设原项目算法。

<details data-binding-status="pending_semantic_verification">
<summary>（17）电商｜为什么使用 Lua 脚本，有什么作用？</summary>
<p>关联知识点待核实。</p>
</details>

Redis 脚本可将服务端多条命令作为一个不被其他客户端命令交错的执行单元，减少往返；长脚本阻塞，错误不自动回滚已执行写入，集群键槽等条件要核对。

<details data-binding-status="pending_semantic_verification">
<summary>（18）八股｜HashMap 底层、线程安全及不借助已有并发集合怎样改造？</summary>
<p>关联知识点待核实。</p>
</details>

典型JDK8用数组与冲突链/树，非线程安全；可先给所有相关操作共享锁保证可见性与复合约束，再考虑按桶锁、CAS、安全发布、扩容协调，不只锁 put 让 get 无同步。

<details data-binding-status="pending_semantic_verification">
<summary>（19）八股｜Java 垃圾回收机制？</summary>
<p>关联知识点待核实。</p>
</details>

从可达性、GC roots 与对象生命周期讲回收；标记-清扫、复制、压缩等策略及停顿/并发权衡因收集器不同，线程栈和静态引用等可形成根。

<details data-binding-status="pending_semantic_verification">
<summary>（20）八股｜缓存三兄弟？</summary>
<p>关联知识点待核实。</p>
</details>

穿透（无数据）校验/空结果或布隆；击穿（热点失效）单飞或互斥回源；雪崩（大量失效/不可用）抖动、降级、限流和回源保护。

<details data-binding-status="pending_semantic_verification">
<summary>（21）八股｜RabbitMQ 和 Kafka 区别？</summary>
<p>关联知识点待核实。</p>
</details>

RabbitMQ常见路由交换机、队列、ACK和消息调度；Kafka分区追加日志、消费组、offset与保留回放。两者都需考虑持久化、复制、确认、幂等，不能只凭名称判断可靠性和吞吐。

<details data-binding-status="pending_semantic_verification">
<summary>（22）手撕｜矩阵螺旋输出，LeetCode 54 变体，反转方向。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未说明起始角与方向约定；先确立边界，在每轮按反向次序收缩上下左右边界并防止重复；O(mn)，除输出外可O(1)。例如逆时针从左上先下再右、上、左。

