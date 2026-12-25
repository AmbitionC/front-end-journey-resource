腾讯微信支付存储组件平台架构一面，原文自述面试日期为 2026 年 4 月 21 日、暑期实习，约 125 分钟，涉及短链系统、后端基础、Agentic RAG 与编程。此处保留原文标题的岗位表述，不据项目内容认定为官方 Agent 岗位。下文短答为编辑整理的备考思路，不代表作者现场回答；两道编程任务缺完整题干，保留待补。

<details data-knowledge-key="short-url-system"><summary>（1）如何生成短链，并保证哈希冲突时短码仍然唯一？</summary></details>
<p>编辑整理：先明确公开寻址键，例如域名与短码的组合。可以把已分配的唯一 ID 编码，也可以生成候选短码再插入；哈希或随机生成都可能发生碰撞，最终靠数据库唯一约束裁决，冲突时换码重试或对自定义码返回冲突。不要用先查再写代替约束；创建请求的幂等键还要与目标 URL 是否去重分开设计。</p>

<details data-knowledge-key="redis-cache"><summary>（2）布隆过滤器误判会怎样影响短链系统？</summary></details>
<p>编辑整理：完整覆盖且同步正确的布隆过滤器，阴性可用于排除不存在的键，阳性只表示可能存在。假阳性会让少量不存在的短码继续查缓存或数据库，增加回源成本，不能把它当成存在证明并返回错误目标。若新增数据尚未写入过滤器或重建覆盖不完整，不能直接按阴性拒绝，否则可能误拒真实短链；还要评估同步、重建和容量。</p>

<details data-knowledge-key="redis-cache"><summary>（3）短链系统如何支持高并发，并处理缓存与数据库一致性？</summary></details>
<p>编辑整理：先测热点、命中率和回源并发，使用缓存、热点请求合并和有界回源保护数据库。数据库作为权威时，更新先提交数据库，再使缓存失效并可靠重试；读未命中后回填可能与更新竞争，需按陈旧容忍度选择版本校验、过期时间或更强的协调协议。更新后删缓存不是强一致证明，撤销立即生效的链路尤其要单独设计。</p>

<details data-knowledge-key="short-url-system"><summary>（4）如何防止短链缓存穿透与恶意刷点击，验证码有哪些边界？</summary></details>
<p>编辑整理：不存在的短码可通过短时空值缓存、覆盖完整的布隆过滤器及受控回源降低穿透压力。恶意点击还需要按地址、租户、身份和行为限流、设置配额与并发上限，识别热点并做异常统计。验证码适合可疑的交互式创建流程，会增加用户成本；它不能代替鉴权、容量保护或跳转接口限流，也不宜成为每次普通跳转的必经依赖。</p>

<details data-knowledge-key="db-sharding"><summary>（5）短链容量增长到十亿条时，如何设计分库分表？</summary></details>
<p>编辑整理：先估算记录与索引体积、热点倾斜、恢复时间和真实查询路径，再定分片键及数量。公开跳转只有域名和短码时，应能据此定位分片；若按分组分片，则需要可靠的短码到分片路由索引。按短码分片可简化跳转，但分组管理列表需要二级查询视图。还要设计唯一性范围、路由版本、扩容迁移和超大租户处理，不能由十亿条直接推出固定分片数。</p>

<details data-knowledge-key="rate-limit-circuit"><summary>（6）常见接口限流算法有哪些，各自有什么缺点？</summary></details>
<p>编辑整理：固定窗口实现简单，但窗口交界可能产生突刺；精确滑动窗口更贴近任意时间段的限额，需保存和清理事件，成本较高，近似实现又有误差。令牌桶允许积累额度后受控突发；漏桶强调平滑输出，但排队会增加延迟，满后仍需拒绝。分布式判断与扣减要原子化，并明确限流键、故障策略及业务容量；限流不能替代并发保护和熔断。</p>

<details data-knowledge-key="short-url-system"><summary>（7）短链重定向如何选择 301 或 302，并降低跳转延迟？</summary></details>
<p>编辑整理：301 表示永久迁移，可能被启发式缓存；302 表示临时迁移，也能在明确策略下缓存。目标可修改、可撤销或需要逐次统计的短链通常优先评估 302 并显式约定缓存策略；长期不可变的地址才考虑 301。低延迟依靠就近接入、热点缓存和受控回源，但必须同时校验状态与到期时间。立即撤销与长期边缘缓存有冲突，要明确可接受的陈旧上限。</p>

<details data-knowledge-key="short-url-system"><summary>（8）不同租户需要不同规则、存储规格与隔离等级，短链系统如何设计？</summary></details>
<p>编辑整理：从可信身份解析租户，在管理查询、修改、缓存作用域和审计中强制校验。将短码格式、域名、保留期与配额表达为版本化策略；普通租户可共享表，大客户可独库或独集群，通过受控路由元数据定位存储。隔离越强，迁移、备份和容量成本越高。公开地址若相同，不能仅因所有者不同就存两条冲突映射。</p>

<details data-knowledge-key="short-url-system"><summary>（9）Redis 或数据库故障时如何容灾，海外访问如何加速？</summary></details>
<p>编辑整理：缓存故障可受控回源，但要限流、限制回源并发并合并热点请求。数据库故障时，只能按业务允许的陈旧策略使用有效缓存，新建或修改不能虚报成功。海外访问可就近接入并缓存热点，跨区域副本需明确复制延迟、冲突、恢复时间和可丢数据窗口；新链可见性与撤销时效要实测。副本不能替代备份，还需恢复和区域隔离演练。</p>

<details data-knowledge-key="short-url-system"><summary>（10）重新设计短链系统时，如何确定优化优先级？</summary></details>
<p>编辑整理：先用跳转 P95/P99、命中率、回源并发、撤销生效时间、热点倾斜、复制延迟和统计积压定位瓶颈。回源压力大先优化缓存与热点保护，索引膨胀再评估数据布局、分片和归档，租户规则难改则拆出版本化策略与路由。每项改动都给出正确性目标、压测、故障演练和回滚条件，避免只堆组件或声称未经证实的项目效果。</p>

<details data-knowledge-key="spring-boot-auto-configuration"><summary>（11）Spring Boot 自动配置如何发现候选、判断条件并注册 Bean？</summary></details>
<p>编辑整理：以 Boot 3.5 为例，SpringBootApplication 间接启用自动配置，库通过 AutoConfiguration.imports 声明候选。框架结合排除项、顺序及类路径、属性、应用类型和已有 Bean 等条件处理候选，条件匹配才注册相应定义；随后容器创建实例。带 ConditionalOnMissingBean 的默认实现会对业务 Bean 退让。Starter 主要组合依赖，不能保证条件匹配或远端服务健康；不生效时查条件报告。</p>

<details data-knowledge-key="java-nio-reactor"><summary>（12）运行中的服务有多少进程和线程，网络监听与业务线程怎样通信？</summary></details>
<p>编辑整理：没有统一数量。普通 Java 启动通常对应一个 JVM 进程，副本、sidecar 和独立 worker 另算；线程包括 JVM 内部线程、I/O 循环、业务池和调度池，取决于配置与负载。先确认 PID 和部署，再看线程栈及池参数。在 Reactor 设计中，I/O 线程解析后把任务交给有界业务队列，业务完成再交回所属事件循环执行写入和连接状态变更，必要时唤醒选择器。</p>

<details data-knowledge-key="java-nio-reactor"><summary>（13）自己实现服务框架时，如何分配网络 I/O 与业务处理？</summary></details>
<p>编辑整理：让少量事件循环处理连接、非阻塞读写及轻量协议解析，避免在其中执行阻塞数据库或下游调用。耗时业务交给容量受控的执行器，明确队列、超时、拒绝和背压；结果再交回连接所属的循环，维护缓冲区、生命周期及响应顺序。CPU 密集任务受核心数约束，阻塞任务受下游并发预算约束，线程数应通过真实压测和尾延迟调整。</p>

<details data-knowledge-key="spring-cloud-alibaba"><summary>（14）Spring Cloud Alibaba 提供什么能力，各组件的职责边界是什么？</summary></details>
<p>编辑整理：它提供 Spring Cloud 与 Nacos、Sentinel、RocketMQ 等组件的适配及依赖管理。发现与配置、限流熔断、异步消息各有职责，组件按需选用；普通业务调用不必经 Nacos 转发。应用仍要定义配置更新、超时降级、消息幂等和故障恢复语义。先按发行线兼容关系和 BOM 选择 Boot、Cloud 与 Alibaba 版本，再验证集成，不能把它理解成自动解决全部分布式问题的单一服务。</p>

<details data-knowledge-key="async-job-queue"><summary>（15）为什么在某个业务中选择 RocketMQ 而不是 Kafka？</summary></details>
<p>编辑整理：需要依据业务合同解释，不能只说某产品更快。若团队已有成熟的 RocketMQ 延时、事务消息与失败处理流程，可优先验证它；若强调历史事件保留、多个独立消费者、重放和流处理，可优先评估 Kafka 的分区日志及生态。两者都要验证版本、顺序范围、积压恢复和运维成本。事务消息不等于所有下游原子提交，业务写入仍需幂等、outbox 或对账；原文未给实际选型理由，不能冒充作者回答。</p>

<details data-knowledge-key="redis-cache"><summary>（16）Redis 的 RDB、AOF 如何持久化，fork 是否立即使物理内存翻倍？</summary></details>
<p>编辑整理：RDB 保存时间点快照，AOF 记录写命令并按策略刷盘，恢复窗口取决于配置与故障条件。后台保存或重写使用子进程，fork 后先共享内存页，写入才产生 COW 副本，因此不能把父子 RSS 相加当作立即完整复制。高写入和长重写仍可能产生很大峰值，还需留页表和缓冲余量。Redis 7 的多部分 AOF 重写会生成新 base 与增量文件，再切换 manifest；追加、刷盘、重写要区分。</p>

<details data-knowledge-key="mysql-storage-engines"><summary>（17）MySQL 的 InnoDB 与 MyISAM 有哪些关键区别？</summary></details>
<p>编辑整理：InnoDB 支持事务、MVCC、行级并发控制、外键与崩溃恢复，记录组织在聚簇索引中；MyISAM 不支持事务回滚、MVCC 和外键，主要采用表级锁，数据与索引分文件。InnoDB 的具体锁范围仍取决于索引、语句和隔离级别。两者都支持全文索引，不能背成只有 MyISAM 支持。先满足正确性和恢复需求，再按真实负载测性能，不用固定的读快写慢口号选型。</p>

<details data-knowledge-key="rag-production-ingestion"><summary>（18）竞品文档如何获取？</summary></details>
<p>优先接入获准使用的官网、开放接口或导出文件，登记原始URL、版本、内容哈希、许可和更新时间。解析、去重后保留sourceId与原文证据，再按权限入库；来源不可追溯或权限不明时先挂起。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（19）混合召回如何运行，关键词检索如何实现？</summary></details>
<p>并行执行向量召回与关键词召回，将两个候选集按文档或分块标识去重，再用RRF等方法融合，必要时重排。词法检索需明确索引、分词和字段权重；PostgreSQL的ts_rank不能直接称为BM25，中文也不能依赖simple配置自动分词。</p>

<details data-knowledge-key="pgvector-usage"><summary>（20）PostgreSQL、pgvector 如何优化存储和查询？</summary></details>
<p>先确定向量维度、距离算子和过滤条件，再比较精确扫描、HNSW、IVFFlat的实际执行计划。用真实数据测召回、延迟与过滤后不足k的问题；按版本配置扫描预算，维护统计信息，并让事务与连接池边界明确。不存在适用所有规模的固定阈值。</p>

<details data-knowledge-key="llm-provider-abstraction"><summary>（21）如何支持不同 LLM 切换、实现模型与业务解耦？</summary></details>
<p>让业务依赖统一的模型调用接口，把请求、响应、错误和流事件映射放进Provider适配器。能力差异应显式声明并做契约测试；切换前核对上下文、工具调用、输出格式与流式语义，不能假定不同模型完全等价。</p>

<details data-knowledge-key="rag-query-rewrite"><summary>（22）用户表述与知识库术语不匹配怎么办？</summary></details>
<p>先保留原查询，再按术语表、对话中可确认的指代或模型改写产生候选查询；复杂问题可拆成子问题分别检索。比较原查询与改写的相关证据召回、最终回答质量、延迟和失败例，避免改写改变用户约束或凭空补充事实。</p>

<details data-knowledge-key="prompt-context-compression"><summary>（23）如何维护多轮上下文、生成摘要和支持流式输出？</summary></details>
<p>以近期原文、结构化状态和可溯源摘要共同维护上下文，摘要标明覆盖到哪条消息并防止并发覆盖。流式输出需按协议解析事件边界，工作中的文本与最终持久化消息分开；收到供应商定义的完成信号后再提交，不能把网络分片当作完整语义消息。</p>

<details data-knowledge-key="algorithm-loop"><summary>（24）允许旋转的 2×1 瓷砖铺满 2×10 矩形，有多少种铺法？</summary></details>
<p>编辑整理：在砖相同、无障碍、不重叠不留空的条件下，答案是 89。设 f(n) 为 2×n 的铺法数：最左侧竖放一块后剩 n−1 列；若横放，必须上下两块成对，剩 n−2 列。两类互斥且穷尽，所以 f(n)=f(n−1)+f(n−2)，边界 f(0)=1、f(1)=1，逐项算到 f(10)=89。可用滚动动态规划，避免递归重复计算；条件变化需重新建模。</p>

<details data-binding-status="pending_semantic_verification"><summary>（25）字符串模拟</summary><p>关联知识点待核实。</p></details>
<p>原文只记录“字符串模拟”，没有输入输出、操作规则和数据范围，无法确定具体题目。保留待补，不推测题意，也不关联算法知识点。</p>

<details data-binding-status="pending_semantic_verification"><summary>（26）满二叉排序树中三个节点的最小公共子树根节点</summary><p>关联知识点待核实。</p></details>
<p>原文仅给出满二叉排序树与三个节点的简述，没有完整节点表示、输入输出和约束。保留原问待补，不能据此假定一套最低公共祖先算法就是现场题目。</p>

