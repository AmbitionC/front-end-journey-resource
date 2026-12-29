美团软件开发工程师（后端方向）暑期实习一面，原文只给4.29，年份未明示。按原帖AI项目、后端与算法可见问组记录。

经历和岗位来自候选人自述，未独立认证；以下短答、详解与例子为编辑补充，不是候选人的现场答案或企业标准答案。未披露条件先澄清，教学假设会单独说明。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

介绍真实方向、经历、本人贡献与验收结果。

<details data-binding-status="pending_semantic_verification">
<summary>（2）AI项目｜详细技术栈及遇到问题。</summary>
<p>关联知识点待核实。</p>
</details>

按真实系统边界、职责、需求、方案、失败与结果说明；没有公开栈不编。

<details data-binding-status="pending_semantic_verification">
<summary>（3）AI项目｜三个Agent的输入输出？</summary>
<p>关联知识点待核实。</p>
</details>

按各子任务的目标、授权输入、输出schema、完成证据和共享状态/调用ID定义交接；原帖未公开三角色。

<details data-binding-status="pending_semantic_verification">
<summary>（4）AI项目｜向量化怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

解析并保来源/版本，将片段与查询按所选Embedding合同编码，使用匹配距离度量和索引，评召回/延迟；原帖无具体模型。

<details data-knowledge-key="rag-hybrid-search">
<summary>（5）AI项目｜RAG消融、BM25及双路召回？</summary>
</details>

短答：固定同一任务集、知识与权限版本，分别比较 BM25、向量、双路融合及加入重排后的结果。BM25保留精确词，向量补语义表达；混合是否有效由召回、答案质量、延迟与成本共同判断。

详解：例如错误码查询与自然语言改写应分片统计，不能只报一个平均分。RRF依据名次融合不同检索器，避免把不同比例的原始分数直接相加；候选未召回时重排无法补回。本文没有作者的语料、评测集和分数，只给实验合同，不把教学对照当作已完成消融。

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-knowledge-key="mcp-protocol">
<summary>（6）AI项目｜Tool Calling和自主决策、MCP中SSE/stdio区别？</summary>
</details>

短答：模型可建议工具及参数，应用决定是否允许执行并校验结果。stdio连接本地子进程；原问的SSE应先核对协议版本，不能与当前所有HTTP传输画等号。

详解：以2025-11-25为例，标准传输是stdio和Streamable HTTP，SSE可作为后者的流式响应，旧HTTP+SSE属于历史合同。2026-07-28又引入无状态发现，不能照搬旧初始化。工具被列出不等于授权，参数合法也不代表业务已完成；原文没有部署版本，不替作者选定。

知识导航：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）AI项目｜上下文太长导致幻觉，怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>

按任务和输入预算筛有效证据，摘要保关键事实来源和约束，固定长上下文失败样本、按阶段查检索和生成，缺证据拒答或补查。

<details data-binding-status="pending_semantic_verification">
<summary>（8）AI项目｜还可以优化哪些方向、项目设计细节？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实错误分布、延迟、成本与权限边界提出最小改动及回归，具体后续目标和未公开细节不猜。

<details data-binding-status="pending_semantic_verification">
<summary>（9）后端｜MySQL默认隔离级别，如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB常见默认REPEATABLE READ（可配置），一致性读采用快照和undo版本，当前读/写用相应锁；不同级别、条件及索引范围影响并发行为。

<details data-binding-status="pending_semantic_verification">
<summary>（10）后端｜索引失效，WHERE A=CONCAT(s1,s2)是否走索引？</summary>
<p>关联知识点待核实。</p>
</details>

若A为索引列且右侧表达式是查询常量并类型/排序规则匹配，可能使用索引；若s1/s2是逐行字段或隐式转换作用在索引列则不同，最终由优化器、选择性与实际EXPLAIN判断。

<details data-binding-status="pending_semantic_verification">
<summary>（11）后端｜Redis支持数据类型？</summary>
<p>关联知识点待核实。</p>
</details>

String、Hash、List、Set、Sorted Set、Stream等；内部编码依版本与元素配置，不把应用接口当唯一物理结构。

<details data-binding-status="pending_semantic_verification">
<summary>（12）后端｜布隆过滤器原理与应用？</summary>
<p>关联知识点待核实。</p>
</details>

用k个hash将元素映射位数组，查询有0则一定不在已插入集合（前提无错误删除/状态完整），全1只可能在，有假阳性；按容量和误判率选m/k，常用于缓存穿透等。

<details data-binding-status="pending_semantic_verification">
<summary>（13）后端｜线程池核心参数及任务到来处理？</summary>
<p>关联知识点待核实。</p>
</details>

以ThreadPoolExecutor为例：核心线程未满通常先建，已满尝试入队，队列满且最大未满再建非核心，均不足则拒绝；关闭/入队后状态复核等需按实际实现。

<details data-knowledge-key="os-thread-sync">
<summary>（14）后端｜三线程顺序打印1—9。</summary>
</details>

短答：用同一锁保护next和打印，只有编号满足(next−1) mod 3的线程可以输出。其他线程在while中等待，打印后递增并通知，最后一次与取消路径也要唤醒等待者。

详解：唤醒只表示可以重新竞争锁，不表示轮到自己。假设三个可运行线程最终能被调度，不变量保证输出1到9且每线程分工正确；某线程中断退出时，应按共享取消合同让其余线程停止，避免等待一个永远不会出现的余数。这里只验证过抽象顺序模型，没有执行真实JVM线程。

知识导航：[锁、信号量与并发同步](../../../knowledge/cs/os/os-thread-sync.md)。

<details data-knowledge-key="redis-data-structure">
<summary>（15）后端｜Redis四分项及总数，保证一致性？</summary>
</details>

短答：先约定总数是否必须持久保存。可只存四个分项，一次HMGET后求和；必须同时维护总数时，相关更新与读取都要落在同一原子合同内。

详解：连续发两条原子自增不等于整体原子，也可能读到中间状态。脚本/函数先校验类型、范围和增量，再更新分项与总数；关注整数溢出、Cluster同槽与运行期错误恢复。客户端超时后重试仍可能重复加数，需要稳定事件去重；Redis内原子性不保证跨系统或故障切换后的零丢失。

知识导航：[Redis 数据结构与使用场景](../../../knowledge/backend/database/redis-data-structure.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）后端｜Redisson分布式锁与synchronized？</summary>
<p>关联知识点待核实。</p>
</details>

synchronized保护同JVM内同监视器，可重入且退出自动释放；Redisson基于Redis跨实例锁、持有标识/租期及续约机制，故障/过期仍可能旧执行；关键写入需权威版本或fencing。

<details data-binding-status="pending_semantic_verification">
<summary>（17）算法｜反转32位有符号整数，越界返回0。</summary>
<p>关联知识点待核实。</p>
</details>

逐位取十进制末位累积反转，负数符号单独处理。固定宽度语言更新前检验边界，正数limit=2³¹−1、负数绝对值limit=2³¹，若rev>(limit-digit)//10越界；结束恢复符号。Python可用无限宽并最终检查。O(log|x|)与O(1)额外空间。



## 延伸阅读（非原题主绑定）

- [Elastic：RRF公式与排名](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)
- [RAGAs：检索/生成分层评价](https://aclanthology.org/2024.eacl-demo.16/)
- [MCP 2025-11-25：传输](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
- [MCP 2026-07-28：无状态发现](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)
- [MCP：工具校验与访问控制](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- [OpenAI Docs：Function Calling严格模式](https://developers.openai.com/api/docs/guides/function-calling#strict-mode)
- [JDK25：wait与notify](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html)
- [JDK25：Semaphore无所有者](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html)
- [Redis：HINCRBY](https://redis.io/docs/latest/commands/hincrby/)
- [Redis：HMGET](https://redis.io/docs/latest/commands/hmget/)
- [Redis：脚本原子执行](https://redis.io/docs/latest/develop/programmability/)
- [Redis：事务错误边界](https://redis.io/docs/latest/develop/using-commands/transactions/)
