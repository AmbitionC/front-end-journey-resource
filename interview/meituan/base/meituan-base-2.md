美团后端开发一面，包含数据分析 Agent 与招聘助手项目追问，以及 Java、操作系统、网络和缓存。原帖未记录面试日期、现场答复或结果；下列短答为编辑备考思路，不代替原作者经历。项目细节、渠道指代、上下文保存结构和仅给题名的算法仍待补，明确标为关联待核实，不猜实现或计入相应知识热度。

<details data-binding-status="pending_semantic_verification"><summary>（1）实习期间你具体做了什么？数据从哪里产生，主要分析什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少真实职责、数据产生方和分析目标。编辑时按“本人负责什么—数据从哪里到哪里—分析问题与验收结果”补证；不能代填SQL分析、指标建设或收益。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）你们部门是开发数据分析 agent 这个数据产品，还是数据部门自己去挖掘数据？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，无法判定部门是在研发数据产品，还是直接负责业务数据挖掘。编辑时补团队职责、产品使用者和交付物；保留面试官的二选一追问。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）这个数据产品具体有哪些功能？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少产品已实现的功能及输入输出。编辑时列真实用户任务、实际功能与边界，并区分本人负责部分；不能把通用Agent模块当成该产品功能。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）它实际上是怎么做的？是不是做了能力适配，让业务团队直接使用大模型？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，“是不是做了能力适配”只是面试官猜测。编辑时用真实调用链说明业务入口、适配层和模型/工具职责，缺实际接口和边界时保持待补。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）内置的 MCP 做了哪些工作，让数据分析 agent 表现更好？你在设计过程中参与了哪些具体事项？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，既缺MCP实际能力清单，也缺本人参与事项与效果证据。编辑时分别说明真实工具/资源、参数与权限、调用前后对比及个人贡献；不能虚构方法或提升比例。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）在意图识别这块，你具体做了什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少意图标签、槽位、规则或模型路径和本人职责。编辑时以真实输入—结构化输出—路由/澄清—评测样本说明贡献，不代选分类模型。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）进入意图识别之后，针对深度分析等场景是怎么适配的？主要是装配 Skill 和 MCP 吗？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，不能确认深度分析场景是否靠装配Skill和MCP实现。编辑时补实际场景合同、路由后所需数据/工具/权限、执行链路与验收，区分Skill任务说明和MCP能力接入。</p>

<details data-knowledge-key="context-engineering"><summary>（8）除了 Skill、MCP 和思考强度限制，还有哪些方式能让模型在特定场景下表现更好？</summary></details>
<p>编辑整理（原文无现场答复）：先用代表性任务和错误样本固定验收，再改进每次调用的信息：补任务相关检索证据与典型示例，筛除过期/重复/无关内容，明确工具参数和结果合同，管理历史压缩与持久笔记，并在相同任务集比较质量、延迟和成本。具体收益需要实测。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）生产环境那个实例挂掉，是通过数据分析 agent 做的吗？你是怎么分析 dump 文件的？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少实例运行时、异常时间线、dump类型和真实分析结果。编辑时先说明证据是什么，再讲观察、假设、验证和修复；不能预设heap dump、OOM、死锁或Agent已定位根因。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）这个数据产品是不是有页面，不同业务线用户可以上传文件、数据或文档做分析？底层是怎么实现的？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，问题中的页面、上传和多业务线均未被作者确认。编辑时补真实客户端、服务/存储、文件输入输出、租户权限与分析链路；不能代造向量化、沙箱或上传架构。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）招聘助手按渠道适配、消息路由，最终产品形态是什么？是浏览器插件还是别的？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，无法确定招聘助手是浏览器插件、页面或其他形态。编辑时补实际客户端、入口、渠道适配和消息路由；不把面试官列出的可能形态写成事实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）是本地起服务、本地起页面吗？不同渠道是否需要打通实际招聘平台？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少部署拓扑和招聘平台集成范围。编辑时用真实本地/远端组件及授权接口解释；不能从MCP或“本地”追问推断本地服务和页面都已实现。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）你说的渠道具体指什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，也未定义“渠道”的确切指代。前后文提到招聘助手与平台仍不足以判定它是数据源、用户入口、投递渠道还是消息目的地；需作者给出具体对象与上下游，不能猜测后绑定。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）岗位这些数据从哪里来？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺岗位数据的真实来源、授权与更新方式。编辑时补具体来源、获取路径、时效和去重依据；不代填招聘平台名称。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）这个助手的作用是什么？是从招聘平台获取信息后，在本地页面按渠道分发到社交平台吗？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，不能确认“从招聘平台获取—本地页面—分发到社交平台”这条假设链。编辑时补用户目标、真实数据流、实际输出和分发权限，不能把追问改成项目事实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）它怎么帮用户找到合适岗位？需要爬取吗？有爬虫吗？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺少匹配条件、排序依据、数据接入方式及是否有爬虫的事实。编辑时用真实岗位样本和匹配结果说明；不能代造爬虫、推荐算法或效果。</p>

<details data-binding-status="pending_semantic_verification"><summary>（17）具体涉及哪些外部招聘平台？是爬虫还是用户登录？登录和反爬怎么解决？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺具体平台、接入合同和登录授权边界。编辑时只按真实授权接口或实际用户流程补证，并说明限制；不能编造反爬绕过、验证码处理或凭据保存方案。</p>

<details data-binding-status="pending_semantic_verification"><summary>（18）你平时用得比较多的 AI 编程工具或模型是什么？实际体验如何？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录现场答复，缺作者真实用过的工具/模型、版本、任务和体验。编辑时按具体任务、产物、核验与局限讲本人观察；不代填热门产品或虚构对比结论。</p>

<details data-knowledge-key="context-engineering"><summary>（19）你怎么理解 Prompt Engineering 和 Context Engineering？</summary></details>
<p>编辑整理（原文无现场答复）：Prompt Engineering主要优化指令、示例和输出要求的表达；Context Engineering管理每次推理可见的全部信息，包括提示、工具定义、检索证据、历史和记忆，决定选什么、何时取回、怎样组织与压缩。提示工程属于其中一部分；两者都应通过任务评测验证。</p>

<details data-knowledge-key="agent-architecture"><summary>（20）你了解现在主流的 Agent 架构吗？可以简单介绍一下。</summary></details>
<p>编辑整理（原文无现场答复）：可先区分按预定路径执行的工作流，与根据观察动态选择动作的Agent Loop。常见可组合设计包括ReAct的行动—观察闭环、显式Plan-and-Execute与动态重规划；依赖多时可用任务图，分工明确时再引入协调者和专门执行者。选择看任务可预定性、反馈、验证、预算和恢复成本，这不是市场排名或穷举。</p>

<details data-knowledge-key="agent-react"><summary>（21）ReAct 为什么不适合大型复杂项目？</summary></details>
<p>编辑整理（原文无现场答复）：ReAct并非绝对不适合复杂项目。朴素的单动作循环在长程任务中可能出现局部决策、复杂依赖难管理、上下文增长、重复调用和累积成本。可用外层显式计划/依赖图，内层ReAct按观察完成子任务，并配持久状态、校验、预算与重规划；是否更好要在相同任务和预算下比较，不能按项目大小或固定步数下定论。</p>

<details data-knowledge-key="agent-planning"><summary>（22）融合架构整体采用 Plan，如果初始 Plan 就错了，或者中间步骤确认后发现问题，怎么办？</summary></details>
<p>编辑整理（原文无现场答复）：把Plan当可验证假设。执行前核对目标、约束、依赖和完成证据；执行中用真实Observation校验步骤。假设被证伪或依赖变化时保留已完成事实，对未完成部分生成plan diff并重验；短暂失败先按有界重试处理。已发生的外部副作用不能靠改计划抹掉，需按合同补偿或人工处理，并用预算和无进展检测防止无限重规划。</p>

<details data-knowledge-key="java-collections"><summary>（23）Java 中 List 里放自定义对象，怎么排序？</summary></details>
<p>先明确比较字段与顺序，再用 List.sort(Comparator) 排序；有自然顺序时也可让对象实现 Comparable。复合规则用 thenComparing，按需求处理 null，不能用可能溢出的整型相减比较；List 须支持修改。</p>

<details data-knowledge-key="java-collections"><summary>（24）自定义对象如何实现排序？</summary></details>
<p>对象可实现 Comparable.compareTo 定义一种自然顺序，也可由外部 Comparator 提供多种业务顺序，再传给 List.sort。比较规则须满足传递性等合同，排序期间不改变比较字段；稳定排序保留比较为相等的原相对顺序。</p>

<details data-knowledge-key="java-functional-interfaces"><summary>（25）Lambda 表达式背后的接口是什么？</summary></details>
<p>是目标上下文要求的函数式接口，不固定是某一种。承接前面的排序场景通常是 Comparator；任务等其他上下文可以是 Runnable 或自定义接口。lambda 参数和返回方式须匹配该接口的函数合同，运行时生成方式另按 JDK 实现分析。</p>

<details data-knowledge-key="os-thread-sync"><summary>（26）synchronized 修饰静态方法和实例方法有什么区别？锁对象分别是谁？类作为锁对象时有对应实例吗？</summary></details>
<p>实例同步方法锁接收者 this，静态同步方法锁声明类的 Class 对象，二者不自动互斥。Class 对象本身是 java.lang.Class 的实例，不是某个业务类实例，也不需要先 new 业务对象；同一把锁取决于对象身份。</p>

<details data-knowledge-key="os-thread-sync"><summary>（27）加锁之后锁标记放在哪里？怎么保证互斥？</summary></details>
<p>JLS 规定 monitor 互斥和重入，不规定锁记录的物理布局。以 OpenJDK25 GA LM_LIGHTWEIGHT 为例，对象头锁位表示状态，当前线程 LockStack 记录快锁对象；膨胀后由 ObjectMonitor 协调所有者、重入和等待，关联方式还受 monitor-table 选项影响。互斥靠 CAS 等原子所有权竞争及完整释放协议。</p>

<details data-knowledge-key="os-thread-sync"><summary>（28）synchronized 修饰实例方法后，标记该实例已被当前线程持有，这个标记信息存在哪里？</summary></details>
<p>不能统一回答“线程ID一定在对象头”。OpenJDK25 GA 新轻量路径组合对象头状态与当前线程 LockStack，旧栈锁可编码栈锁记录指针，膨胀 monitor 则维护所有者等状态。应先固定 VM/JDK/锁模式；实例同步锁的仍是当前接收对象。</p>

<details data-knowledge-key="java-polymorphism-dispatch"><summary>（29）Java 多态中，父类引用指向子类实例，实际执行子类行为，动态绑定具体是怎么实现的？</summary></details>
<p>编译期先按父类引用确定可调用的方法声明及签名，运行时普通虚调用再按实际子类对象寻找合法重写；没有重写可执行继承实现。重载不是运行期按实参重选。invokevirtual/invokeinterface 表达相应调用语义，分派表是可选实现思路，不能把固定 vtable 布局当语言规范。</p>

<details data-knowledge-key="java-thread-pool"><summary>（30）Java 线程池里 execute 提交任务和 submit 提交任务有什么区别？</summary></details>
<p>execute 接收 Runnable 且返回 void；submit 接收 Runnable/Callable 并返回 Future，用于观察完成、结果和失败。在 JDK21 默认路径 submit 包装成 FutureTask 后仍调用 execute。submit 的计算异常由 Future 保存，get 以 ExecutionException 报告；普通 execute 工作线程路径可由 afterExecute/未捕获异常处理观察。两者都受拒绝协议影响。</p>

<details data-knowledge-key="java-runtime-memory"><summary>（31）volatile 的实现原理，你知道哪些层次都可以说说。</summary></details>
<p>先讲 JMM：同一 volatile 的写读同步与程序顺序形成 happens-before，提供可见性和有序性，但 count++ 不是原子事务。再讲编译器/JVM 对优化和代码生成的约束、目标CPU所需排序机制；具体指令随 JDK、后端和架构变化，不能用“全部变量刷新”概括。</p>

<details data-knowledge-key="java-runtime-memory"><summary>（32）volatile 的这些功能，在 JVM 和操作系统层面分别怎么支持？</summary></details>
<p>JVM识别 volatile 访问并保持规范要求的顺序；例如 OpenJDK21 GA C1 用 MO_SEQ_CST 标记，再由架构后端落实，x86与AArch64的屏障输出不同。OS提供线程、地址空间和调度基础，不要求每次 volatile 访问做系统调用；线程调度不替代同步，也不保证忙等者及时运行。</p>

<details data-knowledge-key="strategy-template-method"><summary>（33）策略模式和模板方法模式有什么区别？</summary></details>
<p>策略把一项可替换算法放进协作对象，由上下文委派，通常用组合；模板方法在基类固定流程骨架，让子类实现受控步骤，通常用继承。策略能否运行中替换取决于具体设计；两者可组合，但接口或继承本身不足以证明模式成立。</p>

<details data-knowledge-key="os-virtual-memory"><summary>（34）如果进程申请的内存远超过物理内存，操作系统怎么处理？</summary></details>
<p>以 Linux 为例，先区分虚拟地址申请与实际驻留：申请可能受地址空间、资源限制和 overcommit 策略拒绝，也可能先成功、访问时才按需分配物理页。物理压力下可回收缓存、按配置使用 swap；仍不足时可能分配失败或触发 OOM。swap 不是无限容量，不能说超过物理内存就一定崩溃或一定能运行。</p>

<details data-knowledge-key="os-user-kernel-mode"><summary>（35）发生系统调用时，比如读文件，操作系统会经过什么流程？</summary></details>
<p>以 Linux 普通 read 为例：应用经 libc/系统调用 ABI 传入调用号与参数，受控进入内核并保存必要用户现场；内核查 fd、检查访问条件和用户缓冲区，执行读取，必要时等待 I/O 并调度其他线程。结束后处理返回前工作，恢复用户执行现场并返回结果；缓存命中时不一定读磁盘，入内核也不一定切线程。</p>

<details data-knowledge-key="os-user-kernel-mode"><summary>（36）内核处理系统调用时，进入和返回后，和应用程序怎么交互？</summary></details>
<p>进入时通过 ABI 传参并保存必要机器现场；内核用安全的用户内存访问机制校验/复制数据。read 成功把有效数据写到 buf，并返回实际字节数；可能短读，失败时 libc 通常返回 -1 并设置 errno。返回前可处理信号等工作，再恢复用户执行位置；栈和保存结构依 OS、CPU 与 ABI 而异。</p>

<details data-knowledge-key="os-user-kernel-mode"><summary>（37）系统调用通常带参数，比如 read，内核怎么知道读哪个文件？返回后怎么回到应用程序下一行继续执行？</summary></details>
<p>read(fd, buf, count) 用 fd 指明已打开对象，buf 指向用户缓冲区，count 是最多请求字节数。Linux 内核通过进程描述符表找到对应的打开文件描述及偏移等状态，再执行读取。入口保存用户返回指令地址、栈指针等所需现场，正常退出按架构恢复，包装器再返回调用者；恢复的是机器执行位置，不保证源码文本的下一行。</p>

<details data-binding-status="pending_semantic_verification"><summary>（38）保存上下文的表具体在哪里？存在哪？</summary><p>关联知识点待核实。</p></details>
<p>原文未明确这里的“表”指哪一种结构，也没有操作系统和CPU架构。先确认保存的是什么上下文、在哪个切换点使用，再据具体实现说明所在内存和生命周期；当前不能直接认定是 PCB、页表或内核栈帧，保留待补。</p>

<details data-knowledge-key="tcp-handshake"><summary>（39）TCP 第四次挥手时，第四个数据包丢失会怎么样？</summary></details>
<p>在常规四报文关闭中，主动关闭方 A 收到 B 的 FIN 后回 ACK 并进入 TIME-WAIT；若最后 ACK 丢失，被动关闭方 B 保持 LAST-ACK，其未获确认的 FIN 在重传计时器到期后重发。A 收到重复 FIN 后再次 ACK，并重启 2MSL；B 收到有效确认后关闭。</p>

<details data-knowledge-key="tcp-handshake"><summary>（40）TCP 常规四报文关闭中，若最后的 ACK 丢失，主动关闭方和被动关闭方分别要做什么？</summary></details>
<p>继续上一题：B 是被动关闭方，留在 LAST-ACK，超时重传自己的 FIN；A 是主动关闭方，留在 TIME-WAIT，收到重复 FIN 后回 ACK 并重新启动 2MSL。纯 ACK 不是靠自己的重传计时器周期主动重发，客户端/服务端身份也不固定决定这两种角色。</p>

<details data-knowledge-key="tcp-handshake"><summary>（41）TCP 常规四报文关闭中，若最后的 ACK 丢失，被动关闭方重发的是通常所说的第三次挥手 FIN 吗？</summary></details>
<p>在前述常规四报文示意中是：被动关闭方 B 重传未获确认的 FIN，也就是通常画作第三次挥手的报文；主动关闭方 A 收到后再次 ACK 并重启 2MSL。准确对象是 FIN 与序列号，不是任何抓包中固定编号的第三个数据包。</p>

<details data-knowledge-key="tcp-udp"><summary>（42）如何用 UDP 实现 TCP 的可靠传输？</summary></details>
<p>先定义需要可靠消息还是有序字节流，再在 UDP 上增加序号/流偏移、确认、丢包检测、超时重传和退避、重复抑制、乱序重组、接收窗口流控与拥塞控制，并处理连接身份、期限、关闭、MTU 和安全。ACK 只能证明协议约定的接收事实，不能保证网络永久不可达时仍成功；工程上优先成熟协议，如在 UDP 上提供可靠流的 QUIC。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（43）MySQL/InnoDB 的日志主要有哪些？各自作用是什么？</summary></details>
<p>InnoDB 的 undo 支持回滚和旧版本读取，redo 支持崩溃恢复，Server 层 binlog 支持复制和时间点恢复。它们职责、生成位置与持久化时机不同，提交还要协调引擎与 binlog 状态；不能把 redo 当完整 SQL 审计日志。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（44）一个事务提交时，redo log、undo log、binlog 的落盘顺序是什么？</summary></details>
<p>先区分执行中生成日志、写入操作系统缓存和持久化。启用 binlog 的普通 InnoDB 事务，在双 1 配置等前提下可按引擎 prepare、binlog 写出并同步、引擎 commit 说明协调；undo 在修改中形成，不是提交时才最后写的一份日志。组提交和持久化参数影响实际 I/O，不能给三类日志编一个无条件落盘总序。</p>

<details data-knowledge-key="redis-cache"><summary>（45）Redis 的淘汰策略你了解吗？</summary></details>
<p>先说明 maxmemory 限额与候选集合：allkeys 可在全体键中选择，volatile 只选带 TTL 的键，候选为空时相应策略表现为 noeviction。常见选择包括近似 LRU、LFU、随机和 volatile-ttl；noeviction 让无法容纳的相应写入失败，应用要处理容量错误。过期删除与容量淘汰分开讨论，并核对部署版本。</p>

<details data-knowledge-key="redis-cache"><summary>（46）LRU 和 LFU 各有什么不足？</summary></details>
<p>LRU 依据最近访问，可能被一次性扫描干扰；纯 LFU 积累历史频率，可能长期保护旧热点，还要处理计数与维护开销。Redis 两者都用近似采样，LFU 另有概率计数和衰减；哪个更好要用真实请求分布比较命中率、CPU 和延迟。</p>

<details data-knowledge-key="redis-cache"><summary>（47）怎么优化 LFU？Redis 里 LFU 是怎么实现的？会不会增加开销？</summary></details>
<p>Redis 7.2.7 把有限元数据用于时间和 8 位频率分值，通过概率递增延缓饱和、按时间衰减忘掉旧热点，再在采样候选中选择。调节概率因子、衰减周期与采样量会改变分辨率、适应速度和 CPU 成本；需要实测，不能保证没有额外开销或固定收益。</p>

<details data-knowledge-key="redis-cache"><summary>（48）怎么保证 LFU 的计数准确？</summary></details>
<p>应先纠正前提：Redis LFU 的 0 到 255 分值是带衰减的近似热度，概率递增并非每次访问加一，也不能还原精确累计次数。它以低成本支持淘汰决策，效果应按负载评估；计费或审计需要另行设计的精确计数与持久化，不能拿 LFU 分值替代。</p>

<details data-binding-status="pending_semantic_verification"><summary>（49）手撕：盛最多水的容器</summary><p>关联知识点待核实。</p></details>
<p>原文仅记录题名“手撕：盛最多水的容器”，没有输入输出、约束、语言、现场代码或结果。需完整题面才能给可核验解法和知识关联；不能擅自补成某平台标准题，更不能绑定排序文章。</p>
