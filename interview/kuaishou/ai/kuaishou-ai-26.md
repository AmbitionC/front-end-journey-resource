原帖为候选人自述的快手 AI 应用开发一面，覆盖实习排障、缓存与数据库、模型部署和 Agent 观测。以下短答为编辑整理的备考思路，不代表当事人的实际回答；未公开的项目细节、模型选择和面试日期不代填。

<details data-binding-status="pending_semantic_verification"><summary>（1）实习经历做了哪些事情？碰到了什么问题？你怎样解决？解决思路是怎样的？</summary><p>关联知识点待核实。</p></details>
<p>原帖只列出实习经历追问，没有记录项目内容和解决过程。准备时按真实背景、问题、定位证据、方案及结果展开；不补写当事人的项目经历或业绩。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（2）你做的改进中，你觉得对于最后的结果，哪个权重最大点</summary></details>
<p>不能凭改动后的总指标判断哪项贡献最大。应先固定任务切片、模型版本和质量门槛，对各改动逐项做对照或消融，再比较质量、延迟、成本的边际变化；若改动间有交互，应补组合实验。原帖没有实验结果，不代填具体权重。</p>

<details data-knowledge-key="agent-ab-testing"><summary>（3）有一个优化需求给你了，你做了好几个动作，你怎么知道哪个动作是这个性能比较差的根因？</summary></details>
<p>先用阶段耗时和资源指标缩小瓶颈范围，再形成可验证假设，在相同输入分布与配置下控制变量验证。多个动作同时上线只能说明整体结果变化，不能证明单项根因；可用逐项回滚、消融或合理随机化的对照实验，检查质量护栏及统计不确定性。</p>

<details data-knowledge-key="logging-monitoring"><summary>（4）当时你们看这个性能很慢，你们是怎么定位这个问题在哪里呢？耗时发生在哪些阶段？</summary></details>
<p>先定义用户感知的慢请求口径，按入口排队、应用处理、缓存、数据库和外部调用拆分耗时，再结合代表性请求的 trace、指标与版本时间线定位。关注 P95/P99、队列等待及连接池饱和；时间上同时出现只是线索，根因还需可控验证。</p>

<details data-knowledge-key="redis-cache"><summary>（5）Redis 大 key 和热 key 有什么危害？如何处理？</summary></details>
<p>大 key 关注值大小、成员数和单次处理范围，可能增加内存、传输或全量命令/释放成本；热 key 关注访问集中，可能压满单节点 CPU、网络或队列，两者可以重叠。先按 key 观测频率、字节与命令；大 key 限制全量读取、按访问模式拆分，删除可评估 UNLINK；读热点可用有失效合同的 L1/副本读，写热点需按业务允许的聚合、拆分或限流处理。Cluster 不会自动拆散同一个 key。</p>

<details data-knowledge-key="redis-cache"><summary>（6）如何定位系统中的 Redis 热 key？</summary></details>
<p>先把异常对齐到实例、命令和时间窗口，在应用或代理按 key 采样聚合访问量、读写比例与返回字节。已有 LFU 策略时可用 redis-cli --hotkeys / OBJECT FREQ 辅助，但它们给近似频率而非精确 QPS。--bigkeys、MEMORY USAGE 看大小，SLOWLOG 看昂贵命令；高频快速 GET 可能不进慢日志。扫描控制速率，Cluster 要覆盖相关主节点。</p>

<details data-knowledge-key="redis-cache"><summary>（7）发现 Redis 热 key 后，可以采取哪些缓解措施？</summary></details>
<p>先确认是读热点、写热点还是大值传输。允许短时旧值的读可用 L1/客户端缓存，必要时由副本分担读并接受复制延迟；缓存集中失效用合并重建、互斥刷新或逻辑过期保护回源。写热点只有在业务允许时才做分桶计数、批量聚合或入口限流，不能破坏同一状态的不变量。增加 Cluster 分片不会自动分散单 key；改后核对尾延迟、错误率和数据库负载。</p>

<details data-knowledge-key="redis-cache"><summary>（8）Redis Sentinel 和 Cluster 的部署方式有什么区别？</summary></details>
<p>Sentinel 在主从 Redis 外部署监控与故障转移进程，数据仍属于一组主从，客户端向 Sentinel 发现当前主节点；它不负责把数据切成多个分片。Cluster 由多个数据主节点分担 16384 个 slot，各主可配副本，客户端支持 slot 路由和重定向，集群自身处理故障检测与接管。前者主要解决单主组高可用，后者同时提供分片能力，但跨 slot 多 key 操作仍受限。</p>

<details data-knowledge-key="redis-cache"><summary>（9）Redis Sentinel 适合哪些场景？主要限制是什么？</summary></details>
<p>适合数据容量和写负载仍能由一个主节点承担、但需要监控和自动切换的主从组。Sentinel 不提供自动数据分片或单主写能力的水平扩展；客户端须支持主节点发现。故障判断需要配置的 quorum，故障转移还需 Sentinel 多数派授权及合适副本。复制是异步的，切换有中断和已确认写丢失窗口，不能据此承诺强一致或零丢失。</p>

<details data-knowledge-key="redis-cache"><summary>（10）Redis Sentinel 与 Cluster 在单节点故障后如何处理？</summary></details>
<p>先确认挂的是副本、数据主节点还是 Sentinel。副本故障通常只减少冗余；主节点故障时，Sentinel 达成故障判断并获多数派授权后选合适副本晋升、重配其他副本，客户端发现新主。Cluster 则由合适副本在满足主节点投票条件后接管故障主的 slot，客户端更新路由。没有可接管副本或足够多数派时不能保证恢复；两者异步复制都可能丢未复制写，超时重试仍需幂等。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（11）MySQL 的 undo log、redo log 和 binlog 分别记录什么？</summary></details>
<p>以 InnoDB 为范围：undo 保存撤销记录修改所需的信息，用于回滚及一致性读构造旧版本；redo 保存引擎内部可重做变更的编码，用于崩溃恢复；binlog 是 Server 层的数据变更事件，用于复制和配合备份做时间点恢复，其表示依语句、行或混合格式而异。不能把三者都说成 SQL 文本，也不能把 undo 当作每次完整行副本；持久化与提交协调还受配置约束。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（12）InnoDB redo log 具体记录哪些数据？</summary></details>
<p>redo 记录的是 InnoDB 内部可重做的变更，而非原始 SQL 清单或每次完整数据页镜像。以 MySQL 8.4.6 为例，页相关记录可带日志类型、表空间与页标识，一类字节写入记录还包含页内偏移和写入值；不同记录类型并非统一格式。恢复时据此重做尚未体现在持久数据中的修改，但存在 redo 不代表事务已提交，仍需结合 undo 与提交协调判断最终状态。</p>

<details data-knowledge-key="llm-open-source-deployment"><summary>（13）本地部署的框架选择？不同框架的优劣点？</summary></details>
<p>先明确设备、模型格式、上下文长度、并发与延迟目标。本地交付可考察 Ollama 的模型管理和服务能力、llama.cpp 的设备适配及推理控制；高并发服务还需评估 vLLM 等运行时的调度与内存策略。结合许可证、质量及运维成本实测，不假定原作者使用了某个框架。</p>

<details data-knowledge-key="llm-open-source-deployment"><summary>（14）ollama和llama.cpp的性能有什么差别？</summary></details>
<p>没有同条件测试，无法断言 Ollama 与 llama.cpp 哪个更快。应固定模型权重和量化、硬件及卸载、上下文、输入输出长度、并发和缓存状态，分开比较加载耗时、首 token 延迟、生成速率、端到端 P95 与内存。局部推理基准不能代替服务排队和真实负载测试。</p>

<details data-knowledge-key="rag-pipeline"><summary>（15）你的知识库用的是什么？载体是什么？</summary></details>
<p>知识库要区分权威原始资料与可重建的检索表示：原文可存于对象或文档存储，关系库记录版本、权限和元数据，向量或倒排索引支持检索。选择取决于更新、过滤和访问控制需求；原帖没有披露实际载体，这里只给出设计思路。</p>

<details data-knowledge-key="rag-pipeline"><summary>（16）你的知识库的逻辑都是自己搞的吗？有没有用开源的知识库？</summary></details>
<p>开源框架可以承担加载、切分、检索和生成编排，自研部分通常需要明确业务权限、更新一致性、评测与失败处理。使用框架仍要说明各环节的数据流和可替换边界；原帖未给出具体开源方案，不能把某个产品当作当事人的选择。</p>

<details data-knowledge-key="embedding-models"><summary>（17）你的embedding模型用的是什么？为什么用这个模型？</summary></details>
<p>先用真实查询与标注相关文档构造评测集，比较候选模型在中文和业务领域的 Recall@K、排序质量、延迟、资源与成本，并检查长度限制、许可证以及 query/document 编码要求。维度大或榜单分数高不等于本业务更好；原帖未写模型名称，不补写。</p>

<details data-knowledge-key="ai-observability"><summary>（18）如何监控并排查 Agent 系统的问题，查看每一步的执行过程？</summary></details>
<p>先按环境、时间和版本看错误率、分位延迟、token、工具轮数等指标，从异常切片选取会话，再沿 Trace 瀑布定位模型、检索、工具与重试对应的 Span，使用 traceId/spanId 关联结构化日志。跨服务要传播父上下文，每步保证结束或失败收口，并区分技术成功与任务完成。输入输出按授权脱敏采集，记录未采样、截断或导出失败等状态；用含跨服务调用与失败分支的样例验证链路完整性。</p>

<details data-knowledge-key="ai-observability"><summary>（19）有哪些可观测平台？如何按会话 ID 或 Trace ID 检索执行链路、每步输入输出及 token 消耗？</summary></details>
<p>可以用 Langfuse 等可观测平台；sessionId 聚合多轮交互的多条 Trace，traceId 查询单条因果链，spanId 聚焦某次操作。先传播会话属性与跨服务 Trace Context，再采集各模型调用的 usage。缺 usage 不能按0统计，缓存/推理明细可能包含于输入输出总数，需按接入契约归一化；会话汇总从唯一调用计数，避免重复导出和父子汇总重复相加。原文需受控脱敏，不承诺未经采集的完整输入输出。</p>

<details data-binding-status="pending_semantic_verification"><summary>（20）算法：字符串贪心，hot 100外的，具体题目记不得了</summary><p>关联知识点待核实。</p></details>
<p>原帖仅记得字符串贪心、非 Hot 100，缺少题干、约束和示例，无法确定算法题。保留这一环节待补，不猜测题名或生成解法。</p>

<details data-binding-status="pending_semantic_verification"><summary>（21）反问环节：组内做什么？对我的评价和建议</summary><p>关联知识点待核实。</p></details>
<p>这是组内工作及评价建议的反问环节，原帖没有给出具体回答。保留环节，不代填团队职责或面试官评价。</p>
