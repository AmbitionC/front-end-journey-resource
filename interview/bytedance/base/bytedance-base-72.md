### 飞书后端一面：锁粒度与混合检索

候选人自述为字节跳动飞书一面。原问说明工作以后端工程为主，团队主栈为Go，并涉及AI知识库和内部工具；面试日期未披露。

面试官先请候选人选一段实习或项目展开，接着追问视频采样、文档入库和知识库的用途。

面试经历、岗位方向与轮次来自候选人自述，未独立认证。下列短答与教学例子由编辑补充，不是候选人现场答案或企业标准答案。

## 视频采样与文档入库

<details data-binding-status="pending_semantic_verification">
<summary>（1）视频为什么每 5 帧采一帧，不选每 2 帧或 3 帧？漏掉关键画面时怎么用 OpenCV 补采？75% 的像素差异阈值是怎么定的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>同样帧率下，每 5 帧识别一次比每 2 或 3 帧省算力，但可能漏掉一闪而过的画面。可以用 OpenCV 逐帧比较缩小后的灰度图，标出相邻帧中亮度差超过噪声门槛的像素，变化面积大就补采。若 75% 指变化像素占全图的比例，我会在同一批标注视频上试几组采样间隔和阈值，对比漏采、误采和耗时。记录没给出标定结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）内部文档入库 MeloWorth 时，结构化解析和语言模型（LM）兜底清洗怎么衔接？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按文档格式提取标题、段落和表格，带上页码和原文位置。表头错位、字段缺失的片段才连同上下文交给模型整理。入库前再把数字、单位和表格行列对回原文，核不准的留给人复核，不能让模型把空缺补成事实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）这套多模态知识库落地后，支撑了哪些业务能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿一条真实业务问题讲清楚谁在用、找到了什么、接下来能做什么。比如排查设备告警时，用户用文字描述现象，系统能找出手册中的接线图和对应步骤，还能点回原页核对。这个例子说明图文一起检索的用处，记录没有列出实际落地的业务。</p>

## API 中转平台的并发控制

<details data-binding-status="pending_semantic_verification">
<summary>（4）你开发的 API 中转平台服务于什么业务场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看谁在调、调的是哪类接口，以及直接对接时遇到了什么问题。举例说，几个业务系统需要访问同一组上游服务，可以由中转层统一校验调用方、选择上游并限制各自的用量。具体接了哪些业务，得按真实的调用关系来讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）平台高并发时，布隆过滤器、Redis 缓存、Redis 令牌桶限流和缓存预热各解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>布隆过滤器完整同步有效键后能拦掉一部分查空请求，判断为可能存在时仍要核实；新增键尚未同步或同步失败时应回源兜底，不能靠负判拒绝。Redis 缓存减少重复回源，预热则提前装入热点数据，避免流量刚来就集中查库。令牌桶按固定速率补令牌，桶容量限制突发额度。多个实例在 Redis 里原子核算和扣减令牌，拿不到就拒绝或限时排队。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）重复请求怎么用 Redis 缓存处理？哪些数据放 Redis，哪些放 MySQL，为什么分层？</summary>
<p>关联知识点待核实。</p>
</details>
<p>重复读可以按调用方的可见范围和查询参数缓存结果，命中时仍要验权。Redis 放短期可重建的热点结果，MySQL 保存需要持久化、能核对的业务记录。重复写要考虑幂等，比如用调用方和请求号做唯一键，把幂等记录和业务变更一起提交。重试时先核对参数，已完成的请求才复用原结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么用 Redis、AOP 和自定义注解做分布式锁？哪些业务用到这个注解，锁粒度怎么划分，依据是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>几个实例都能改同一笔业务时，可以用注解声明资源键，让 AOP 切面统一向 Redis 申请带租期的锁。拿到锁才执行业务，退出时把核对持有者和释放合成一次原子操作。比如同一订单的状态变更按订单号加锁，不同订单若还扣同一份库存，就用权威数据库的原子条件更新等方式另外保护库存；随机 owner token 仅用来校验锁的释放者，并不能阻止租期过后仍写数据。记录没列出哪些业务用了注解。</p>

## 聊天记录查询与锁冲突

<details data-binding-status="pending_semantic_verification">
<summary>（8）查长期聊天记录时，MySQL 深分页为什么慢？按月分页、分表和 Caffeine 本地缓存各起什么作用？优化后查询耗时下降了多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>即使按索引顺序读，大偏移量分页也常要先读过并丢掉许多记录。限定当月起止时间，配合会话和时间的联合索引能缩小范围，月内翻得深时还可以从上一页末尾的时间和唯一编号接着查。按月分区或分表只有查询条件匹配分区键或路由规则时才能缩小访问范围，Caffeine 命中能省一次远程读取，但各实例要处理旧值。记录没给耗时，得在相同页深、负载和缓存状态下比较。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）线上大量用户反馈聊天记录查询超时，你用哪些监控和链路追踪工具定位 Redis 锁冲突？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用 Prometheus 对照查询超时率和抢锁失败率，再用 OpenTelemetry 分别记录等锁和查库的时间。抽几条快慢请求对照，看等待是否集中在同一把锁上，再查持有者把时间花在了哪里。Redis 慢日志只记命令执行耗时，看不到客户端两次重试之间的等待。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（10）全局锁改成分片锁时，怎样选择粒度并保住正确性？优化后解决了哪些线上异常？</summary>
</details>
<p>先明确哪些并发操作必须共同互斥，再让同一业务资源的修改稳定映射到同一锁；没有共同约束的资源才拆开并行。粒度过粗增加无关等待，过细可能漏掉跨资源约束，多资源操作还需一致的锁序、事务或其他协调。分片后仍要原子获取租约、校验所有权再释放，并处理过期持有者与下游陈旧写入。用竞争率、等待时间和一致性场景验证，不能仅凭锁数增多断言优化成功。</p>

<p>教学例子（非原项目锁设计）：同一会话的两次写入应命中同一资源锁，不同独立会话可并行；若两次操作还更新共同计数，仅按会话拆锁便不足以保护该共享约束。</p>

技术核对：[Redis：分布式锁协议](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)。

知识导航：[Redis 分布式锁：租约、续期与故障边界](../../../knowledge/backend/database/redis-distributed-lock.md)。

<p>记录提到过聊天记录查询超时，没说分片后哪些异常已经消失。要判断是否改善，可以在相近流量下对比分片前后的锁等待分布和查询超时率，再检查有没有并发写错数据。若用 fencing token，必须有单调版本并由权威写端拒绝更旧的版本，不能把随机的锁归属 token 当成写保护。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Redis 缓存丢失时，怎么兜底并把数据恢复回来？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认丢的是可重建的副本，还是唯一一份数据。如果 MySQL 里有可靠原值，就限制回源并发，把同一个键的请求合并起来，先恢复热点数据。回填要防慢请求写回旧值，可先恢复权威数据源的持久版本门槛或可靠失效栅栏，再以原子条件写入缓存；缓存全部丢失时不能只依赖缓存内的旧版本计数，若版本状态仍不可信就让强一致读走权威源。没有可靠原值时得查备份或日志，不能把缓存未命中当成数据不存在。</p>

## MySQL 索引与线上排查

<details data-binding-status="pending_semantic_verification">
<summary>（12）索引条件下推（ICP）和覆盖索引分别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 InnoDB 二级索引为例，查询还得读整行时，ICP 让存储引擎先用索引里的列判断条件，没通过就省下一次回表。覆盖索引是这条查询需要的列都能从索引拿到，通常不用为取列再回表。看 EXPLAIN 时，前者对应 Using index condition，后者常见 Using index。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）联合索引 (A, B, C) 遇到 A=1、B&gt;10、C=5，会怎么走？范围查询为什么影响后续列的使用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果走这棵 B+ 树的范围扫描，就从 A=1 且 B 大于 10 的第一条开始，扫到 A 不再等于 1。比如 (1,11,5) 和 (1,12,5) 之间还可能夹着 (1,11,6)，所以 C=5 通常不能继续收窄这个连续区间。C 仍能参与过滤，需要回表且符合条件时还可以用 ICP。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）能举几种常说的索引失效场景吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>普通 B+ 树索引上，用 LIKE '%abc' 找后缀，很难确定从哪里开始扫。只有时间列的普通索引，却对列取 YEAR 再比较，也常用不上原来的有序范围，可以改成从年初到下一年初的左闭右开区间。还要看执行计划，优化器觉得全表扫描更便宜是另一种情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）建索引为什么通常优先考虑区分度高的字段？区分度低会有什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>区分度高，通常意味着同一个值对应的行少，等值查询能更快排除无关记录。比如状态只有两种，查占绝大多数的那种可能要大量回表，还得付出索引占空间、写入要维护的代价。查很少见的失败状态却仍可能受益，关键看这个值实际命中多少行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）线上慢 SQL 怎么用 EXPLAIN 分析？type、rows、Extra 分别代表什么，哪些信号值得优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>带上代表性参数看表格版计划，type 是访问方式，key 是选中的索引，rows 是预计检查的行数，Extra 补充过滤、排序等信息。大表上 type 为 ALL，要扫全表却只返回几行，就值得查索引和条件是否匹配。看到 Using filesort 或 Using temporary，也要结合实际处理量和耗时判断。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）线上服务器 CPU 持续在 98% 到 100%，你怎么一步步排查？会用哪些命令和工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对是整机、单核还是容器配额满了，对齐流量、延迟和发布时间，影响扩大时先限流或回滚已确认有问题的变更。Linux 上用 top 找进程，再用 top -H -p PID 找持续繁忙的线程。若是 Java HotSpot 服务，可用 jcmd PID Thread.print 连取几次线程栈：对平台线程，把同一 PID 命名空间、同时段的十进制线程 ID 转为十六进制，例如 printf '%x\n' 1234 得 4d2，再对照栈中 nid=0x4d2，结合短时 JFR 和 GC 日志区分计算热点、重试和垃圾回收；虚拟线程需区分载体线程与对应 JDK 的诊断工具。处理后在相近负载下复查 CPU、吞吐和延迟。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）如果怀疑 CPU 占用过高主要由慢 SQL 引起，怎么定位慢查询并完成优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看忙的是应用还是数据库，再查慢日志，用 Performance Schema 按 SQL 模板比较高峰时段内调用次数、累计耗时和扫描行数的增量。等锁也会让 SQL 变慢，要对照数据库 CPU 和等待记录。选出影响大的语句，用典型参数看执行计划，针对扫描、排序或重复调用改索引、改写查询或减少调用。上线前后在相近负载下复核 CPU、延迟和写入代价。</p>

## 混合检索、内部工具与推荐

<details data-knowledge-key="rag-hybrid-search">
<summary>（19）介绍一下你做的混合检索 RAG 方案。题中提到的 MeloWorth 向量库、HNSW、BM25 与 Rerank 各负责什么？</summary>
</details>
<p>向量库承载向量及相关元信息的存储和查询，HNSW是常见的近似近邻图索引，用来在召回与延迟间取舍；它本身不是完整数据库。BM25提供词法相关性候选，向量路线补充语义表达差异。各路结果先按约定融合去重，再由Rerank对已有候选精排，不能靠重排补回漏召回证据。权限、版本和来源约束贯穿检索与上下文组装，最终用同一评测集检查质量和成本。</p>

<p>教学例子（非原项目配置）：错误码查询可由词法路保住精确标识，现象描述可由向量路补充同义表达；融合后的候选再精排。若正确文档根本没进入候选池，换重排器无法凭空找回它。</p>

技术核对：[pgvector：HNSW索引](https://github.com/pgvector/pgvector)、[Sentence Transformers：Cross-Encoder](https://sbert.net/examples/cross_encoder/applications/README.html)。

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（20）过往开发过哪些 AI 内部提效工具？PR 机器人、审批平台、问题自动分配工具分别带来什么业务价值？</summary>
<p>关联知识点待核实。</p>
</details>
<p>PR 机器人可以先指出改动里值得复查的地方，看首次有效反馈要等多久。审批平台可以在提交前检查缺了哪些材料，看退回补件的次数。问题分配工具可以按模块推荐负责人，看首次分派后还要转手几次。记录没给出实际成效，这些指标得在同类任务上做前后对照。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）结合算法开发和推荐比赛的经历，你会怎么处理推荐系统的冷启动？</summary>
<p>关联知识点待核实。</p>
</details>
<p>新用户缺行为记录，可以从主动选择的兴趣和分门别类的热门内容起步，再根据点击、跳过等反馈调整。新物品没人点过，可以先根据内容特征找到可能感兴趣的人，给少量探索曝光。评估时把新用户和新物品分开看，避免总体点击率掩盖新物品根本没被展示的问题。</p>

## 硬币、链表与平台业务

<details data-binding-status="pending_semantic_verification">
<summary>（22）给定不同面额的硬币 coins 和总金额 amount，怎么求最少硬币数？凑不出要返回 0。DFS 和动态规划各有什么优缺点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认金额、面额的范围和每种硬币能用几次。若金额是非负整数、每种正整数面额都不限枚数，设 dp[0]=0，其余金额先标为不可达。按金额从小到大填表，凑 a 时枚举不超过 a 的面额 c，仅对可达的 dp[a-c] 加 1 再取最小值（若用整数哨兵，先排除不可达以免溢出），目标仍不可达就按题意返回 0。朴素 DFS 直观但会重复搜索，记忆化能复用结果，迭代 DP 省去递归栈；若有 m 种面额、目标金额为 A，时间 O(A×m)、额外空间 O(A)。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）给定链表，怎样用快慢指针删除倒数第 N 个节点并返回头节点？时间和空间复杂度是多少，为什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 N 非正或超过链表长度时怎么处理。对合法的 N，在头节点前加一个哑节点，两个指针从这里出发，快指针先走 N 步。再一起走到快指针停在尾节点，慢指针正好指向待删节点的前一个，让它跳过下一个节点，返回哑节点的后继。两个指针都只向前走，只用常数个指针，时间 O(n)，额外空间 O(1)。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）你怎么理解飞书项目管理平台的业务？主要服务哪些客户，技术难点在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从公开的产品能力看，飞书项目适合软件、硬件研发等需要跨团队协作的客户，能把需求、任务、负责人和进度串起来。比如两个团队同时改需求状态，系统得防止较晚提交的旧值覆盖新进度。跨团队汇总报表时，还得让每个人只看见有权访问的数据。记录没有列出实际客户。</p>
