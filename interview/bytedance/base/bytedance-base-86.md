## 自我介绍、实习与表达式

字节跳动 TikTok 后端开发一面。按当事人自述，面试在 9 月 1 日，约一小时，已通过这轮，没写年份。原文列了 54 道编号题，最后还记了算法任务和追问。下面的短答是编辑练习，项目做法和现场答案没有逐项记录。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请简单做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己的方向，再挑一段能体现后端能力的经历。可以从实际负责的功能讲起，说明哪一步最难、自己做了什么、用什么结果验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你的实习经历中，主要负责哪一块工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿着一个真实需求，把团队目标、自己负责的环节和交给别人的部分讲清。比如只负责校验，就说明上游给什么数据、下游怎样用校验结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）发票校验具体做了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明校验想拦住哪类错误，再按一张发票进入系统的顺序讲。比如必填项检查、金额核对和重复提交检查各依赖哪些数据，失败时让用户修改还是转人工。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）发票信息是用户手动填写，还是通过图片识别自动提取？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按实际入口回答。手填要交代格式和漏填怎么处理，图片识别还要说明哪些字段可能读错、低置信度时怎样让用户核对。两种入口都要做业务校验。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）QLExpress 表达式是自己实现的，还是使用了开源组件？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要把表达式引擎和写在上面的业务规则分开。可以对着依赖版本和调用点，指出哪些由开源库解析执行，哪些函数或校验逻辑是自己加的。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）为什么选择使用 QLExpress？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果规则经常变化，可以比较写在业务代码里和单独配置表达式的改动成本。还要看语法能不能覆盖需求、允许调用哪些函数、出错后能否回退。规则很少且稳定时，引入引擎也有维护成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）是否了解 QLExpress 的底层实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看项目用的是哪一版。比如比较两个变量的大小，解析阶段要认出变量和运算符，执行阶段要从上下文取值、处理类型并比较。至于中间用什么结构、再次执行能复用什么，要沿该版本的代码确认。</p>

<details data-knowledge-key="algorithm-stack-queue">
<summary>（8）如果让你实现大于、小于、等于、与、或、非等简单表达式，你会怎么设计？</summary>
</details>
<p>可以先限定只支持数字、布尔值和只读变量。分词后用一个栈存运算符，另一个栈存表达式片段，按一元、二元运算分别构造语法树。求值时先算左边，“与”遇到假、“或”遇到真就跳过右边。类型不对或语法不完整就报错。还应拒绝未知变量和未消费的多余输入，并限制表达式长度和嵌套深度。</p>

<details data-knowledge-key="algorithm-stack-queue">
<summary>（9）表达式中的括号和运算符优先级应该如何处理？</summary>
</details>
<p>可以约定“非”的优先级最高，接着是大小比较、相等、“与”和“或”。同级的左结合运算先算左边，连续的一元非从右往左结合。左括号先入栈作边界，遇到右括号时一直合并到对应的左括号，找不到配对就报错。处理完整表达式后要检查未闭合的左括号、缺操作数和多余语法片段。</p>

## CLI 编程 Agent 项目

<details data-binding-status="pending_semantic_verification">
<summary>（10）你开发可定制 CLI 编程 Agent 的背景是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一次常见的命令行任务讲起，说明现有工具在哪一步满足不了需求。再说希望让谁定制什么，比如工具范围、仓库约定或执行前的确认规则。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）这个项目目前没有达到最初预期，具体体现在哪些方面？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把一个最初的验收条件说具体，再给一条真实的失败记录。比如目标是修改后自动验证，就要分清没找到测试、没有执行权限，还是跑了测试却读错结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）从用户输入指令到 Agent 最终返回结果，中间经历了哪些流程？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿一次改代码的请求讲。程序先识别任务和允许改动的范围，再读相关文件，让模型提出下一步。每次执行工具前核权限，执行后把结果交回模型，最后用改动和测试结果说明完成了什么、还缺什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）是否实现了用户意图改写、纠错和澄清？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这三项要分开答，分别说做到哪一步。比如明显的命令拼写错误可以提示修正，目标文件有两个可能时就该问清楚。改写前后要保留原意，不能把“看看能不能改”变成直接写文件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）是否了解或实现了 Agent 的中断恢复？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己做到的是恢复对话，还是恢复执行进度。能调出聊天记录只说明消息还在，能否继续上次的任务，还要看步骤、输入版本和外部操作结果有没有保存。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（15）如果 Agent 执行过程中断，应该如何恢复？</summary>
</details>
<p>先找到最后一个可信检查点，恢复目标、步骤和输入版本，再按顺序补上后续事件。对发邮件这类动作，已经完成就复用回执，明确没执行才继续。如果结果不明，先查外部记录，查不清就暂停。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（16）对于发送邮件等写操作，用户确认后如何保证执行的内容、对象与确认时完全一致？</summary>
</details>
<p>确认时让用户看到实际的收件人、主题、正文和附件版本，把批准记录绑定到这份不可变的发送内容。执行时按同一个标识读回原件，再核对内容摘要、权限和有效期。对象或内容变了就重新确认。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（17）用户确认后，是否应该重新调用大模型？为什么？</summary>
</details>
<p>提交这次操作时不需要让模型再生成一遍。执行器直接读取确认过的参数，检查授权和是否已经提交，就能避免模型换了收件人或改了正文。之后要解释结果仍可调用模型，改动作就要重新确认。</p>

<details data-knowledge-key="agent-state-machine">
<summary>（18）如何通过状态机和工程策略保证 Agent 不重复执行或产生新的幻觉？</summary>
</details>
<p>把待确认、已批准、执行中、成功和结果未知分开，用版本条件防止两个执行者重复领取。对外提交用固定参数和下游认可的幂等键，超时先查结果。状态机能挡住重复步骤和擅自改参，模型新说的内容仍要对照证据。可靠投递可配合事务 Outbox 和下游幂等约定；本地状态机不能单独保证跨系统恰好一次。</p>

## 工具系统与权限安全

<details data-binding-status="pending_semantic_verification">
<summary>（19）统一工具系统和权限安全链路是如何设计的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以给工具统一登记名称、参数、权限和可能产生的影响。调用时先按用户身份筛掉不能用的工具，再按实际参数核对目标资源。需要确认的写操作等批准后再执行，最后记录谁对什么做了什么、结果怎样。</p>

<details data-knowledge-key="function-calling">
<summary>（20）工具注册信息是否会注入到 system prompt 中？</summary>
</details>
<p>看接口约定。支持原生工具调用时，应用一般通过 tools 字段传名称、描述和参数结构，系统指令里写使用规则。服务内部怎么组织输入，还要看具体实现，不能据此认定应用把整个注册表拼进了系统提示词。</p>

<details data-knowledge-key="function-calling">
<summary>（21）工具描述应该放在系统提示词、用户提示词还是其他位置？</summary>
</details>
<p>有原生工具定义就把用途写进 description，参数格式写进对应的 Schema。稳定的调用规则放系统或开发者指令，本轮需求放用户消息。即使用文本描述工具，也要由受信程序提供目录并在执行时鉴权。</p>

<details data-knowledge-key="agent-tool-selection">
<summary>（22）如果工具数量特别多，应该如何管理和选择工具？</summary>
</details>
<p>先按身份和资源过滤工具，再用任务里的动作和对象检索候选。只把少量相关工具的完整参数说明交给模型，候选都不合适就澄清或停止。真正执行时还要根据参数再查一次权限。</p>

<details data-knowledge-key="agent-tool-selection">
<summary>（23）是否考虑过通过工具索引和子 Agent/小模型筛选工具？</summary>
</details>
<p>可以先在允许使用的工具里建索引，再让小模型或子 Agent 挑出合适的候选。用同一批任务比较正确工具有没有漏掉、误选多少、总耗时和费用有没有下降。筛选器只能推荐工具，不能开权限。</p>

<details data-knowledge-key="prompt-cache-design">
<summary>（24）大模型缓存命中率的原理是什么？</summary>
</details>
<p>如果指提示词缓存，系统会复用请求开头相同部分已经做过的计算。模型、前缀内容、顺序和缓存有效期都可能影响命中。按请求统计，可以用发生命中的请求数除以总请求数。按输入量统计，则用复用的 token 数除以输入 token 总数。这里是复用相同前缀计算的提示词缓存，不等于直接复用一条旧答案；语义相近并不必然命中。</p>

<details data-knowledge-key="prompt-cache-design">
<summary>（25）如何设计 Prompt 才能提高缓存命中率、降低调用成本？</summary>
</details>
<p>把稳定的规则、工具定义和示例按固定顺序放在前面，把时间、用户问题和检索结果放在后面。再对比新旧请求的缓存读取量、写入成本和总费用。权限或规则已经变化时，要用最新内容，即使这样会少命中。</p>

## 上下文与记忆

<details data-binding-status="pending_semantic_verification">
<summary>（26）你的上下文管理和记忆系统采用了什么策略？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿一个任务分三层讲。本轮先带上目标、最近原话和必要的工具结果，中断后靠检查点恢复进度。跨会话只保留获准复用、来源清楚的事实，读取时再核对权限和有效期。最后说明项目真正实现了哪几层。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（27）上下文超过一定长度后如何压缩？</summary>
</details>
<p>先给输出留空间，保住目标、禁止事项、关键编号和还没做完的操作。重复日志可以删，较早的对话可以提取要点并保留出处。压完后用同一个任务试一下，看有没有丢条件或把做过的事再做一遍。压缩时保证工具调用和结果按调用 ID 配对，保留原始证据及执行结果未知的操作。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（28）长期记忆具体是如何压缩的？</summary>
</details>
<p>可以把多次重复出现的内容合成一条带来源和时间的事实。用户改了偏好，就让新版本取代旧版本，别把冲突的两句话揉成一条。原始记录能保留多久看授权和保留规则，需要时再回查。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（29）长期记忆是否依赖大模型总结？</summary>
</details>
<p>不一定。像用户明确要求记住的设置，可以直接存结构化字段。长对话可以让模型提炼候选，但要回看原话，确认适用范围和有效期，避免把一次性的要求当成长期偏好。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（30）除了大模型总结，还能采用哪些记忆管理策略？</summary>
</details>
<p>可以按事件顺序记下变化，给需要精确查询的事实建键值索引，给原文建全文检索。相同记录合并，冲突记录保留版本关系，过期或撤回的内容停止使用。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（31）是否考虑过对记忆进行分类、索引和召回？</summary>
</details>
<p>可以把当前任务、历史事件、稳定偏好分开，按用户和任务范围建索引。检索时先排除越权或过期的记录，再按关键词或语义找候选，回到主记录检查最新版本后再用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）为什么使用 JSONL 持久化会话记忆？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果是单进程顺序记会话，JSONL 一行一个事件，追加和逐行回放都很方便。要处理写到一半中断留下的残行，也要限制谁能读文件。多个进程同时写、频繁按条件查或需要事务时，就要评估其他存储。</p>

## Plan Mode 与执行模式

<details data-knowledge-key="agent-coding">
<summary>（33）Plan Mode 和执行模式的本质区别是什么？</summary>
</details>
<p>规划阶段弄清目标、读相关代码、交付能验收的计划。执行阶段才在授权范围内动代码、运行检查。两种模式都可能用模型，真正的区别是运行时允许产生哪些改变。</p>

<details data-knowledge-key="agent-coding">
<summary>（34）Plan Mode 是如何实现的？</summary>
</details>
<p>一种做法是把当前模式和计划版本写入任务状态。在规划阶段，执行器只放行允许的读取和计划草稿操作，也检查命令可能产生的写入。切到执行前，重新核对计划版本、范围和授权。</p>

<details data-knowledge-key="agent-coding">
<summary>（35）两种模式在工具调用权限上有什么区别？</summary>
</details>
<p>规划时可以允许查文件和保存草案，但限制修改目标项目。执行时按任务开放必要写权限，删除、发布或对外发送仍要单独检查。即使都叫运行命令，也要看这条命令实际会改什么。</p>

<details data-knowledge-key="agent-planning">
<summary>（36）如何通过 Todo 或计划工具逐步执行计划？</summary>
</details>
<p>把每项 Todo 写成有依赖、输入和验收条件的小任务，只启动前置条件已经满足的项。拿到测试结果或其他证据后再标完成。失败就记录卡在哪里，调整后续步骤时保留已经完成的操作，避免重复提交。</p>

## Java 基础与并发

<details data-knowledge-key="java-aqs-reentrant-lock">
<summary>（37）了解 Java 的 AQS 吗？</summary>
</details>
<p>AQS 是 Java 用来构建锁和同步器的框架。它管理同步状态和等待队列，支持独占和共享两种获取方式。至于状态代表什么、什么时候能拿到资源，由具体同步器决定。它围绕可原子更新的 int state 工作，FIFO 等待队列本身并不保证公平获取，公平性仍由具体同步器策略决定。</p>

<details data-knowledge-key="java-aqs-reentrant-lock">
<summary>（38）AQS 的基本实现原理是什么？</summary>
</details>
<p>线程先按同步器的规则尝试获取资源。失败后，AQS 把等待线程组织到队列里，需要时挂起。资源释放后，合适的等待者有机会醒来再试，醒来本身不代表已经拿到了锁。</p>

<details data-knowledge-key="java-aqs-reentrant-lock">
<summary>（39）AQS 中的 state、CAS 和可重入机制是如何工作的？</summary>
</details>
<p>以 ReentrantLock 为例，state 记录持有次数，另外记下持有线程。空闲时按获取策略用 CAS 争取把状态从 0 改成 1。持有者再次进入就增加计数，每次解锁减一，减到 0 才算完全释放。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（40）了解 CAS 的 ABA 问题吗？</summary>
</details>
<p>CAS 只检查当前值和预期值是否相同。如果一个值从 A 变成 B 又回到 A，比较仍可能成功。只关心当前值时未必有问题，依赖中间没人改过时才容易出错。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（41）ABA 问题是如何产生的？</summary>
</details>
<p>比如线程一准备弹出栈顶 A，记下它的下一个节点是 B。这时线程二弹出 A 和 B，又把同一个 A 压回去。线程一只比较栈顶就可能把已经移走的 B 重新接回栈里。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（42）ABA 问题有哪些解决方案？</summary>
</details>
<p>可以用 AtomicStampedReference 把引用和版本戳一起比较更新，每次相关修改都推进版本。有限位数的版本还要考虑回绕。如果没有无锁要求，也可以让所有访问方用同一把锁保护从读取到修改的全过程。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）使用过线程池或 ThreadLocal 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按真实经历分开说。用过线程池就讲任务从哪里来、并发和排队怎么限制。用过 ThreadLocal 就讲每个线程存什么，在线程复用时怎么在 finally 里清理，换线程后上下文怎么传。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（44）线程池有哪些拒绝策略？</summary>
</details>
<p>Java 的 ThreadPoolExecutor 饱和或关闭后会走拒绝处理。内置的有 AbortPolicy、CallerRunsPolicy、DiscardPolicy 和 DiscardOldestPolicy，也能自己实现 RejectedExecutionHandler。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（45）各种线程池拒绝策略分别是如何处理任务的？</summary>
</details>
<p>AbortPolicy 抛异常，DiscardPolicy 直接丢弃。池没关闭时，CallerRunsPolicy 让提交线程执行，DiscardOldestPolicy 移走队首再试一次，池已关闭时两者都丢弃。静默丢弃后，调用方等待的 Future 可能一直不结束。DiscardOldestPolicy 丢弃的是工作队列队首，未必是业务最旧或最可丢弃的任务。</p>

## Redis

<details data-knowledge-key="redis-data-structure">
<summary>（46）Redis 常见的五种数据结构是什么？</summary>
</details>
<p>String 存单值，也能做计数。Hash 按字段读写，List 保留顺序并允许重复，Set 给成员去重，Sorted Set 按分数给不重复的成员排序。这是常用的五种对外类型，底层编码另说。</p>

<details data-knowledge-key="redis-cache">
<summary>（47）Redis 的 RDB 和 AOF 持久化有什么区别？</summary>
</details>
<p>RDB 保存某一时刻的快照，恢复时加载快照，之后的改动可能丢失。AOF 追加记录写操作，恢复时按持久化内容重建数据。它能保住多少取决于刷盘策略，比如每秒同步仍有未落盘的窗口。AOF 还可通过重写减少恢复表示的体积；要按可接受数据丢失窗口和恢复时长（RPO/RTO）做恢复演练。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（48）Redis 6.0 的多线程机制了解吗？</summary>
</details>
<p>Redis 6.0 可以启用额外的网络 I/O 线程。启用后能帮忙把回复写出去，是否分担读取和协议解析还要看 io-threads-do-reads 等配置和实际负载。普通命令的执行仍然交给主线程。在 Redis 6.0 的常规配置下 I/O 线程默认不启用，io-threads=1 仍只使用主线程；需要核实实际配置再判断。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（49）Redis 的命令执行是多线程还是单线程？</summary>
</details>
<p>接着 Redis 6.0 来说，一个实例里的常规客户端数据命令主要由主线程逐条执行。网络读写可以由别的线程分担，后台也有其他工作。耗时命令仍会拖慢后面排队的请求。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（50）Redis 的网络读写和 I/O 多路复用是如何配合的？</summary>
</details>
<p>事件循环一次等多个连接，收到可读或可写通知后再处理相应的连接。一次读取可能只有半条命令，要留在缓冲区里等后续数据，没写完的回复也得接着写。多路复用负责找到就绪连接，I/O 线程则可以分担读写。</p>

## JVM 与数据库

<details data-knowledge-key="garbage-collection">
<summary>（51）JVM 常见的垃圾回收算法有哪些？</summary>
</details>
<p>可以先讲标记清除、标记整理和复制。至于按不按代划分、哪些阶段能和业务线程并发，是另外的设计选择。不同 JVM 和收集器会组合这些机制。</p>

<details data-knowledge-key="garbage-collection">
<summary>（52）标记清除、标记整理和复制算法分别有什么特点？</summary>
</details>
<p>标记清除回收无用对象占的空间，通常不用挪活对象，但会留下空洞。标记整理把活对象移到一起，减少碎片，要付出移动和改引用的成本。复制把活对象搬到另一区域，需要预留空间，存活对象少时搬得也少。复制所需的预留空间取决于实现，不能把朴素半空间模型推广成所有收集器固定空置半个堆。</p>

<details data-knowledge-key="mysql-index">
<summary>（53）了解 InnoDB 的 B+ 树吗？</summary>
</details>
<p>可以把 InnoDB 常见的有序索引想成一棵按页组织的多路平衡树。上层的键帮忙选下一页，真正的记录在叶子层。一个内部页能指向很多子页，所以数据量大时树也可能不高。</p>

<details data-knowledge-key="mysql-index">
<summary>（54）InnoDB B+ 树的结构和特点是什么？</summary>
</details>
<p>查一个键时从根沿子页指针走到叶子，查范围时可以接着扫相邻叶页。聚簇索引的叶子保存行记录，二级索引的叶子带着索引列和聚簇键。要取二级索引里没有的字段，通常还要回到聚簇索引查。B+ 树高度和实际 I/O 还受页、键宽、填充程度及缓存影响；覆盖索引也不一定免除 MVCC 所需的聚簇记录访问。</p>

## 最长回文子串

当事人说写出了代码，随后被问到思路和优化。记录没有给出输入范围、现场代码或测试结果。

<details data-binding-status="pending_semantic_verification">
<summary>（55）算法题，找出最长回文子串。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认取连续子串，空串和多个最长答案怎么处理。如果按字符比较、并列取任意一个，可以依次选一个字符或相邻两个字符之间的空隙作中心。两边相同就继续向外扩，记住最长的一段，最后按起止位置取出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（56）解题思路是什么？还能往哪儿优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>每个回文都有中心，枚举字符和缝隙就不会漏掉奇数或偶数长度的回文。中心扩展最坏用 O(n²) 时间，只记下标时额外空间是 O(1)。如果要降到线性时间，可以用 Manacher 算法，借用对称位置已经算出的回文半径，从已有半径能确定的边界继续尝试扩展，代价是 O(n) 额外空间。</p>
