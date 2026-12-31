字节 TikTok 后端开发一面。作者自述 9 月 1 日面试约一小时并已通过，未给面试年份或现场答复；以下短答是编辑备考思路，不代替作者实际经历。原 54 个编号问题与 1 个算法单元完整保留。项目事实、组件版本或算法条件未给全的部分标为待核实，不计对应知识热度；教材版本不推断为原项目环境。

<details data-binding-status="pending_semantic_verification"><summary>（1）请简单做一下自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原文没有给出作者自我介绍或个人背景。先按真实学习与工作经历、本人职责和可核验产物补充，不代填学校、项目或成绩。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）你的实习经历中，主要负责哪一块工作？</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录实习中本人负责的范围。需补真实业务目标、本人交付、协作边界和验证证据，不把后续问题涉及的技术反推为作者职责。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）发票校验具体做了什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未说明发票校验的业务规则、输入输出和本人实现。应先补实际流程与约束，不能代造字段规则、识别服务或风险判断。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）发票信息是用户手动填写，还是通过图片识别自动提取？</summary><p>关联知识点待核实。</p></details>
<p>原文没有回答信息来自手工填写还是图片提取。两种方式只是问题中的候选路径，需作者确认实际入口、校验和异常处理。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）QLExpress 表达式是自己实现的，还是使用了开源组件？</summary><p>关联知识点待核实。</p></details>
<p>原文没有答复，无法判断作者是直接依赖开源包、封装开源组件还是自己实现了其他层。先核对项目依赖坐标、固定版本、实际调用点及本人负责范围；不替作者回答“我实现了QLExpress”。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）为什么选择使用 QLExpress？</summary><p>关联知识点待核实。</p></details>
<p>这是项目选型事实，原文未给候选方案、规则需求、性能或维护证据。应根据真实语法需求、扩展性、可治理性、依赖与运行成本说明取舍；这些比较维度只是备考提示，不能写成作者已验证的选型结论。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）是否了解 QLExpress 的底层实现？</summary><p>关联知识点待核实。</p></details>
<p>先确认项目使用的QLExpress版本和所问层次，再沿该版本词法/语法处理、可执行表示、上下文与扩展点查看真实源码。原文没有版本或现场答复，不能把通用解析器流程或另一版架构说成其底层实现；当前保留待核实。</p>

<details data-knowledge-key="algorithm-stack-queue"><summary>（8）如果让你实现大于、小于、等于、与、或、非等简单表达式，你会怎么设计？</summary></details>
<p>可以先定义受限语言：支持数字/布尔、只读变量、比较与逻辑运算，明确类型和错误行为。分词后用运算符栈及值/AST片段栈按元数、优先级和结合性构树，再受控求值；&amp;&amp;与||按左子树结果短路，不预先执行两侧。拒绝未知变量、类型不符和多余输入，并限制长度与嵌套。本方案是教学设计，不是原项目实现。</p>

<details data-knowledge-key="algorithm-stack-queue"><summary>（9）表达式中的括号和运算符优先级应该如何处理？</summary></details>
<p>括号作为归约边界；遇右括号先归约到匹配左括号，随后移除括号。优先级与结合性必须先定，例如教材取!高于比较、比较高于相等，再到&amp;&amp;、||；一元!与二元运算的元数不同。输入结束应检查未匹配括号、缺操作数和多余片段。先构AST，求值时再实现逻辑短路；不能只靠括号配对或左到右计算。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）你开发可定制 CLI 编程 Agent 的背景是什么？</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录 CLI 编程 Agent 的真实目标用户、场景和立项原因。先补具体问题与使用约束，不把通用产品定位写成作者经历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）这个项目目前没有达到最初预期，具体体现在哪些方面？</summary><p>关联知识点待核实。</p></details>
<p>原文没有说明哪些预期没有达到，也没有验收口径与实际结果。先补目标、失败样本和证据，再讨论优化，不代填成功率或性能指标。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）从用户输入指令到 Agent 最终返回结果，中间经历了哪些流程？</summary><p>关联知识点待核实。</p></details>
<p>原文没有给出该项目实际的输入、模型、工具、验证和输出链路。可先列出需核对的步骤与故障边界，再用真实代码或轨迹确认，不能将通用 Agent 流程冒充该项目实现。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）是否实现了用户意图改写、纠错和澄清？</summary><p>关联知识点待核实。</p></details>
<p>原文未确认是否实现意图改写、纠错或澄清。应区分已经实现的功能、规划功能与未支持能力，并给出实际触发规则和例子，不能替作者回答已实现。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）是否了解或实现了 Agent 的中断恢复？</summary><p>关联知识点待核实。</p></details>
<p>原文没有回答作者了解或实际实现过哪些恢复机制。应先补真实经验与实现范围；下一题可单独讨论通用恢复设计，不能将备考说明当成作者已落地。</p>

<details data-knowledge-key="agent-state-storage"><summary>（15）如果 Agent 执行过程中断，应该如何恢复？</summary></details>
<p>先从持久化的 Run 和可信检查点恢复目标、步骤、待办及版本，再按事件序号补齐状态。逐个查外部操作：已提交的复用结果、确定未执行的继续、未知的先对账；重启进程或重放模型历史不能代替这一步。</p>

<details data-knowledge-key="agent-permission-model"><summary>（16）对于发送邮件等写操作，用户确认后如何保证执行的内容、对象与确认时完全一致？</summary></details>
<p>确认前冻结机器实际执行的收件人、主题、正文、附件版本和工具参数，生成不可变动作标识与摘要；批准绑定该动作、参数摘要、主体和有效期。执行端读取同一版本再校验，任何关键参数改变使旧批准失效，不能只确认一段友好摘要。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（17）用户确认后，是否应该重新调用大模型？为什么？</summary></details>
<p>批准后的提交路径读取已冻结的选择和参数，由确定性执行器复核授权、状态及幂等后执行，不再让模型重新生成这次动作。后续解释或其他步骤仍可调用模型；若新证据要求改动作，应生成新版本并重新确认，不能把“不要改已批准动作”说成以后永不调用模型。</p>

<details data-knowledge-key="agent-state-machine"><summary>（18）如何通过状态机和工程策略保证 Agent 不重复执行或产生新的幻觉？</summary></details>
<p>把待确认、已批准、执行中、已提交、结果未知和终态显式建模，按事件ID和版本拒绝重复/迟到事件；提交只用冻结参数，Outbox负责可靠投递，下游幂等键负责重复效果，未知结果先查。状态机限制非法路径和模型任意改参，不能保证模型从此没有幻觉，也不能仅靠本地账本声称跨系统恰好一次。</p>

<details data-binding-status="pending_semantic_verification"><summary>（19）统一工具系统和权限安全链路是如何设计的？</summary><p>关联知识点待核实。</p></details>
<p>原文没有给出统一工具系统及权限链路的实际设计。先核对注册来源、允许集合、身份与作用域、参数验证、副作用确认和审计，不能把通用安全方案写成作者项目事实。</p>

<details data-knowledge-key="function-calling"><summary>（20）工具注册信息是否会注入到 system prompt 中？</summary></details>
<p>应先核对所用 API 的工具协议：名称、描述和 Schema 通常通过原生 tools 字段提供；稳定调用原则放受信指令，用户消息放当前任务。服务可能内部编译为特殊提示，但不能据此断言作者的注册表一定被拼进了 system prompt。</p>

<details data-knowledge-key="function-calling"><summary>（21）工具描述应该放在系统提示词、用户提示词还是其他位置？</summary></details>
<p>优先放原生工具定义的 description 与参数 Schema，系统或开发者指令写何时调用、需要哪些证据等规则，用户消息承载本轮请求。文本工具协议也须由受信应用提供受控目录；任意放入高优先级文本都不能替代执行端授权。</p>

<details data-knowledge-key="agent-tool-selection"><summary>（22）如果工具数量特别多，应该如何管理和选择工具？</summary></details>
<p>建立带版本的能力目录，先按身份、资源和策略过滤，再按动作与对象检索/排序，只加载少量允许候选的详细 Schema；缺输入或匹配低时澄清或放弃，执行前仍按真实参数重新授权。</p>

<details data-knowledge-key="agent-tool-selection"><summary>（23）是否考虑过通过工具索引和子 Agent/小模型筛选工具？</summary></details>
<p>可以用标签、词法/向量索引或小模型做候选筛选，子 Agent 也只能在限定允许集合中帮助选择。比较召回、误选、延迟和成本后再决定是否拆层；筛选器不能授予权限，也不能为降低上下文成本漏掉本题必要工具。</p>

<details data-knowledge-key="prompt-cache-design"><summary>（24）大模型缓存命中率的原理是什么？</summary></details>
<p>先区分 Prompt Cache 与应用返回旧答案的结果缓存。前者复用满足供应商规则的相同前缀计算：内容、顺序、模型等条件匹配且缓存仍有效才可能命中，不能只凭语义相近；具体阈值、TTL和计量字段查当前接口，并用真实 usage 验证。</p>

<details data-knowledge-key="prompt-cache-design"><summary>（25）如何设计 Prompt 才能提高缓存命中率、降低调用成本？</summary></details>
<p>把稳定政策、工具定义、输出合同和示例按确定顺序装配在前，把用户输入、时间、检索与会话变量放后；显式缓存断点放在真正不变的边界，按模型与模板/工具版本管理。分别统计读写缓存、冷请求、总费用和任务质量，不能为命中继续使用旧权限或旧安全规则。</p>

<details data-binding-status="pending_semantic_verification"><summary>（26）你的上下文管理和记忆系统采用了什么策略？</summary><p>关联知识点待核实。</p></details>
<p>原文没有回答项目采用的上下文和记忆策略。先补实际保存内容、作用域、召回与淘汰规则、失败样本及验证，再与后续通用压缩方案区分。</p>

<details data-knowledge-key="prompt-context-compression"><summary>（27）上下文超过一定长度后如何压缩？</summary></details>
<p>按目标模型预算预留指令、关键状态和输出空间，先去重/删除低价值内容，再抽取，必要时摘要；保留目标、否定约束、精确标识符、来源及未完成/未知操作。原文可回读，工具调用与结果保持配对，并用继续任务的质量和总成本验收。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（28）长期记忆具体是如何压缩的？</summary></details>
<p>长期记忆压缩通常是把原始事件提炼成带来源的少量事实、偏好或经验，再去重、标记替代与有效期；原始证据独立保留，按任务召回。它与压短本轮上下文不同，也不等于只留一段越来越短的摘要；具体策略取决于查询与保留要求。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（29）长期记忆是否依赖大模型总结？</summary></details>
<p>不必须。结构化事实、规则抽取、用户明确要求记录的条目、事件日志、人工整理和检索索引都能承担部分职责；模型摘要只是候选生成方式，仍要核对来源、冲突、权限和有效期，不能直接当永久真相。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（30）除了大模型总结，还能采用哪些记忆管理策略？</summary></details>
<p>可按用途与主体分类，保存结构化字段和原始事件，用词法/向量或关系索引按需召回；对重复事实合并、修正用新版本替代旧记录，过期或撤回按规则失效。选择这些机制依据精确查询、规模、一致性及保留政策，不必把所有内容先交给模型总结。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（31）是否考虑过对记忆进行分类、索引和召回？</summary></details>
<p>可以按工作/情景/语义/程序记忆及租户、主体、任务作用域组织，先过滤权限、状态和有效期，再按查询选择词法、语义或关系召回，去重排序后装入预算。语义记忆不是语义搜索，命中也不代表正确，须保留来源并验证后续使用效果。</p>

<details data-binding-status="pending_semantic_verification"><summary>（32）为什么使用 JSONL 持久化会话记忆？</summary><p>关联知识点待核实。</p></details>
<p>问题提到 JSONL，但原文没有解释实际选择依据或访问合同。应先确认是否真正采用、写入者数量、截断恢复、检索与归档要求，再讨论选择；不能推断已实现并发安全或恢复保证。</p>

<details data-knowledge-key="agent-coding"><summary>（33）Plan Mode 和执行模式的本质区别是什么？</summary></details>
<p>区别在运行时允许做什么和状态阶段：规划阶段研究、澄清与产出可验收计划，执行阶段在获准范围内调用改变业务状态的工具。两者都能用模型，Plan也可能保存计划文件；不能只靠“先思考”的提示词或UI标签证明只读。</p>

<details data-knowledge-key="agent-coding"><summary>（34）Plan Mode 是如何实现的？</summary></details>
<p>一种通用实现是将mode和planVersion持久化，给规划阶段限定读取与必要草稿工具，在执行入口按实际操作拦写，同时检查Shell/MCP等间接入口。受信模式切换事件确认范围后再开放所需动作；具体产品与bypass等配置有差异，不能据问句断言作者采用了该方案。</p>

<details data-knowledge-key="agent-coding"><summary>（35）两种模式在工具调用权限上有什么区别？</summary></details>
<p>规划阶段限制目标业务写入，允许哪些读取、命令或计划草稿由运行时策略决定；执行阶段也只获得任务需要的写权限，发布、删除、外发等仍按其授权/审批合同检查。工具名称相同也要检查实际效果，不能用切换模式自动扩大权限。</p>

<details data-knowledge-key="agent-planning"><summary>（36）如何通过 Todo 或计划工具逐步执行计划？</summary></details>
<p>把计划任务记录为稳定ID、依赖、输入输出、状态和done-when，选择ready任务后执行并收集结果，证据满足才标done；失败更新blocked/failed或在预算内调整未完成部分。Todo只是状态接口，打勾不证明动作完成，已提交副作用不因重规划而重新执行。</p>

<details data-knowledge-key="java-aqs-reentrant-lock"><summary>（37）了解 Java 的 AQS 吗？</summary></details>
<p>AQS是Java构建锁与同步器的框架，围绕原子更新的int state和等待队列提供获取、排队、阻塞与释放协调；子类决定state的意义和何时允许获取。它支持独占和共享模式，本身不是业务直接调用的Lock，也不能由FIFO等待队列推出公平获取。这里按Java SE21 API解释，不推断作者JDK。</p>

<details data-knowledge-key="java-aqs-reentrant-lock"><summary>（38）AQS 的基本实现原理是什么？</summary></details>
<p>获取先调用同步器策略判断是否成功；失败后由AQS安排等待节点、排队与必要的阻塞，醒来仍重试获取，成功后才能进入临界区。释放由子类判断是否真正释放资源，再使等待者有机会竞争。原子状态和等待机制分工不同；快路径、方法布局和自旋细节须按JDK源码版本核对。</p>

<details data-knowledge-key="java-aqs-reentrant-lock"><summary>（39）AQS 中的 state、CAS 和可重入机制是如何工作的？</summary></details>
<p>AQS的state由子类解释，get/set带规定的可见性语义，compareAndSetState原子地比较并更新。以ReentrantLock为例，state是持有次数，另记录owner；空闲时按策略竞争成功才取得锁，当前owner可重入增加计数，配对释放减到0才完全释放。不是所有AQS同步器都把state当重入次数，也不能让其他线程直接加一取得锁。</p>

<details data-knowledge-key="os-thread-sync"><summary>（40）了解 CAS 的 ABA 问题吗？</summary></details>
<p>ABA是只比较当前值的CAS无法观察中间变化：原先读到A，期间变为B又回到A，之后CAS仍可能成功。若算法只依赖当前值，这未必是错误；若还依赖对象身份、节点链接或“期间无人修改”的假设，就可能破坏正确性。CAS原子不等于整个算法自动无锁或没有ABA风险。</p>

<details data-knowledge-key="os-thread-sync"><summary>（41）ABA 问题是如何产生的？</summary></details>
<p>教学时序：T1读到A并暂缓，T2完成A到B再到A，T1按旧观察尝试CAS(A,C)。比较看到的仍是A，无法知道中间修改；若T1继续使用依赖旧历史的结构信息，就可能出错。问题来自比较信息不足，不是CAS把比较和写入拆开了。</p>

<details data-knowledge-key="os-thread-sync"><summary>（42）ABA 问题有哪些解决方案？</summary></details>
<p>一种办法把引用和值的版本戳一起原子比较更新，每次相关修改推进版本，例如Java AtomicStampedReference；不能分别无同步地改引用和版本。还要处理版本回绕及整体协议，不能声称有限戳永久排除重复。若不需要无锁方案，也可用正确的锁协议串行保护完整操作；内存回收与对象复用另按运行时和算法处理。</p>

<details data-binding-status="pending_semantic_verification"><summary>（43）使用过线程池或 ThreadLocal 吗？</summary><p>关联知识点待核实。</p></details>
<p>原文没有作者是否使用过、在哪里使用或如何配置的答复，因此保持经历待补。备考可分别解释线程池的有限执行资源/排队/拒绝，以及ThreadLocal的每线程绑定、线程复用后finally清理与异步传播边界；不能把这些知识解释改写成作者的使用经历。</p>

<details data-knowledge-key="java-thread-pool"><summary>（44）线程池有哪些拒绝策略？</summary></details>
<p>以JDK21 ThreadPoolExecutor为教学范围，四个内建处理器是AbortPolicy、CallerRunsPolicy、DiscardPolicy、DiscardOldestPolicy，也可实现RejectedExecutionHandler。拒绝可来自饱和或关闭；策略需要与队列容量、调用线程、任务可损失性和结果通知合同一起设计，原文未给作者所用JDK或策略。</p>

<details data-knowledge-key="java-thread-pool"><summary>（45）各种线程池拒绝策略分别是如何处理任务的？</summary></details>
<p>AbortPolicy抛RejectedExecutionException；CallerRunsPolicy在未关闭时由提交execute的线程执行，关闭时丢弃；DiscardPolicy静默丢弃；DiscardOldestPolicy在未关闭时丢工作队列队首后重新尝试execute，队首未必是业务最旧或最可丢任务。静默丢弃可能让等待Future的调用方长期等待，必须另定失败、取消或记录方式。</p>

<details data-knowledge-key="redis-data-structure"><summary>（46）Redis 常见的五种数据结构是什么？</summary></details>
<p>常说的五种基本类型是String、Hash、List、Set、Sorted Set/ZSet：分别适合单值或计数、字段访问、有序可重复序列、无序去重成员、按score有序成员。这里是对外数据类型，不是固定内部编码；Redis也不只有这五类。源码和配置随版本变化，不能把本文其他段落的8.4编码直接当作原题6.0环境。</p>

<details data-knowledge-key="redis-cache"><summary>（47）Redis 的 RDB 和 AOF 持久化有什么区别？</summary></details>
<p>RDB保存某时点数据快照；AOF记录写操作以供恢复，重写会按实现压缩恢复表示。RDB可能丢失快照后的修改；AOF丢失窗口取决于同步策略，everysec通常仍有未同步窗口，不能承诺零丢失。按可重建性、RPO/RTO、备份与恢复演练选择；启用持久化不自动消除复制故障或跨系统一致性问题，原文未给配置。</p>

<details data-knowledge-key="redis-data-structure"><summary>（48）Redis 6.0 的多线程机制了解吗？</summary></details>
<p>Redis6.0增加可选线程化网络I/O；以固定6.0.20源码核验，I/O线程默认关闭，io-threads=1仍只用主线程。启用后默认可分担写出，读与协议解析还由io-threads-do-reads控制，并有连接/负载等适用条件；线程阶段完成后常规命令仍回主线程执行。6.0.20是研究实例，不是作者已确认补丁版本。</p>

<details data-knowledge-key="redis-data-structure"><summary>（49）在前述 Redis 6.0 场景下，Redis 的命令执行是多线程还是单线程？</summary></details>
<p>放在原文Redis6.0上下文中，常规客户端数据命令逻辑仍由主线程执行；网络I/O可按配置由其他线程分担，进程还可能有后台工作，所以“整个Redis只有一条线程”也不准确。不要把后来版本架构套到6.0，或由有I/O线程推出多个普通命令并行修改数据结构；耗时命令仍可能阻塞主线程进度。</p>

<details data-knowledge-key="redis-data-structure"><summary>（50）在前述 Redis 6.0 场景下，Redis 的网络读写和 I/O 多路复用是如何配合的？</summary></details>
<p>主事件循环通过I/O多路复用等待多个socket的就绪事件，然后按实际返回值读写。Redis6.0在配置与条件适用时，可把网络读写或协议解析分派给I/O线程，之后回主线程执行常规命令。就绪不代表完整命令，部分读写要保留缓冲和偏移；多路复用减少逐连接等待，线程化I/O分担字节处理，二者职责不同。</p>

<details data-knowledge-key="garbage-collection"><summary>（51）JVM 常见的垃圾回收算法有哪些？</summary></details>
<p>可以先按基本机制讲标记清除、标记整理和复制，再区分分代、增量、并发、并行这些其他维度。算法不等于某个具体收集器名称；JVM规范没有规定所有实现必须采用一种GC算法。实际收集器、默认选择和阶段组合要看JDK、VM与配置，不能把V8示例或“新生代复制、老年代整理”当成全部Java运行时的固定规则。</p>

<details data-knowledge-key="garbage-collection"><summary>（52）标记清除、标记整理和复制算法分别有什么特点？</summary></details>
<p>标记清除标记存活后回收不可达块，基本形式不移动活对象但可能碎片化；标记整理在标记后移动存活对象并修正引用，减少碎片但支付移动成本；复制把存活对象搬到目标区，存活量低时搬移少，却需要目标空间，存活率高时成本增大。朴素半空间模型不代表所有收集器都空置半个堆；吞吐、暂停和内存开销需按实际实现测量。</p>

<details data-knowledge-key="mysql-index"><summary>（53）了解 InnoDB 的 B+ 树吗？</summary></details>
<p>以MySQL8.4 InnoDB普通有序索引为教学例，索引按页组成多路平衡结构：内部页用导航键与子页引用定位，叶页按键顺序组织记录并连接，便于等值与范围访问。官方称其B-tree，教学常用B+树解释叶页存记录的布局；全文、空间或其他引擎索引不应一概混入。8.4是讲解范围，不是作者环境事实。</p>

<details data-knowledge-key="mysql-index"><summary>（54）InnoDB B+ 树的结构和特点是什么？</summary></details>
<p>结构上先沿内部页导航到叶页，再在需要时沿有序叶页扫描范围。聚簇索引叶页承载行数据；二级索引叶页包含索引列与聚簇键，取其他列可能再访问聚簇索引。多路扇出有助于控制高度，但高度和物理I/O还受页、键宽、填充与缓存影响，不能固定说三层三次磁盘；覆盖索引也不排除MVCC所需的聚簇记录访问。</p>

<details data-binding-status="pending_semantic_verification"><summary>（55）算法题：最长回文子串，怎样说明解题思路与优化方向？</summary><p>关联知识点待核实。</p></details>
<p>原文仅给“最长回文子串”题名及作者完成、被追问思路的自述，没有输入、字符单位、空串、多解输出、规模或现场代码合同。按本批要求保留待补，不替作者补算法、复杂度或已通过样例，也不关联知识热度。</p>
