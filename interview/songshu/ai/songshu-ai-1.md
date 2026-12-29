公司为松鼠 AI，轮次为一面；原帖未明确正式岗位、部门、面试年月与结果。题目涉及 Java、项目工程和大模型应用，不据此补写岗位名。以下短答是编辑整理的备考思路，不是作者的现场回答；个人经历、项目具体实现和公司反问答案按证据保留待补。

## 项目问答

<details data-binding-status="pending_semantic_verification"><summary>（1）自我介绍 + 实习经历 +项目</summary><p>关联知识点待核实。</p></details>
<p>可按背景、目标、本人职责、技术取舍和可核验证据介绍。区分自己实现与团队工作，不补填未经证实的成果数字。原文未给作者答案。</p>

<details data-knowledge-key="websocket"><summary>（2）项目里的IM通讯如何实现的？</summary></details>
<p>先如实说明 IM 自研还是接入服务。若用 WebSocket，讲清连接前身份校验、会话成员授权、消息持久化与业务 ACK、消息 ID 去重、断线后按游标补拉及离线/多端同步。Ping/Pong 只代表连接存活，不代表消息送达或已读。原文未给作者实现。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）项目里的e签宝如何实现的？</summary><p>关联知识点待核实。</p></details>
<p>需要补充实际接入产品/API、签署发起到归档流程、身份与授权、状态回调及异常处理。原帖没有这些信息；回调验签、重试和幂等可作通用追问，不能代填作者已经这样实现。</p>

<details data-knowledge-key="rag-pipeline"><summary>（4）项目里的rag怎么实现的？</summary></details>
<p>离线解析清洗、切块、Embedding 和索引，保留来源、版本与权限；在线确定身份与过滤条件，检索、必要时混合召回和重排，组装证据后生成带出处答案。分开评估召回与回答质量，证据不足时拒答。框架、模型、向量库与效果需来自真实项目记录，原文未给出。</p>

<details data-knowledge-key="file-upload-service"><summary>（5）阿里云OSS分片上传是如何实现的？有考虑过网络中断的情况吗？</summary></details>
<p>OSS 先初始化取得 UploadId，再编号上传分片，最后合并。断网恢复需保存文件身份、上传身份与确认进度，只补传缺失或失败分片。SDK checkpoint 不等于业务 READY；文件变化或进度损坏不可盲目复用。Java 与浏览器恢复接口不同，还需处理有界并发、重试、临时凭据、最终验收和放弃会话清理。原文未给作者具体配置。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）你的多级权限是如何做到的？</summary><p>关联知识点待核实。</p></details>
<p>先澄清指角色继承、组织层级，还是菜单、接口和数据范围。通用设计分开认证与授权，由服务端按主体、资源、动作及范围执行；隐藏按钮不能代替授权。角色继承要说明方向与冲突，数据范围要说明查询过滤与租户边界。具体模型、表结构和撤权机制须由真实项目补充。</p>

## Java 基础与系统设计

<details data-knowledge-key="algorithm-hash"><summary>（7）请介绍 HashMap 和 ConcurrentHashMap，并比较二者的实现与并发访问边界。</summary></details>
<p>二者都提供键值映射。以 OpenJDK 25 GA 为例，HashMap 采用桶数组，冲突桶可为链表或树，但共享结构性修改需要外部同步；ConcurrentHashMap 增加并发协议，空桶插入可用 CAS，已有普通桶更新使用桶级同步，并支持协助扩容，不能概括为全部无锁或沿用 JDK 7 的 Segment。HashMap 允许 null key/value，ConcurrentHashMap 不允许。并发容器的多次调用不自动组成原子业务动作，先检查再写可按意图选择 putIfAbsent/compute，多 key 不变量及 value 内部可变状态另定协议。</p>

<details data-knowledge-key="java-thread-pool"><summary>（8）ThreadPoolExecutor 的主要参数有哪些？你的项目在分片上传中如何使用异步线程池？</summary></details>
<p>七参数是核心线程数、最大线程数、空闲保留时间及单位、任务队列、线程工厂与拒绝处理器。通常不足核心数先建线程，其后先排队，队列满才尝试扩到最大数。分片上传要先说明真实数据路径：浏览器直传时 Java 池并不直接执行上传；服务端阻塞上传可将每片封装为任务，限制全局线程/连接预算和单文件在途窗口，使用有界等待并观察每项 Future 的成功、异常和取消。只有全部预期分片确认成功才能请求合并；超时不等于远端未成功，重试需按上传会话与分片编号对账。原文未给出作者实际参数或代码，不能把这套教学方案写成其项目事实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）Lock 锁与原文所写的“sy 锁”有何不同？发生异常时是否会产生死锁？</summary><p>关联知识点待核实。</p></details>
<p>先确认“sy 锁”具体指什么。可以确定的是，使用 Lock/ReentrantLock 成功获取锁后，应立即进入 try，并在 finally 中配对 unlock；业务异常本身不会自动替显式锁释放。漏释放可能让其他线程长期等待，但不能仅凭“发生异常”判定形成了循环等待死锁；仍需分析持有与等待关系。另一侧锁机制未明确，不能给出确定对比。</p>

<details data-knowledge-key="java-thread-local"><summary>（10）请介绍 ThreadLocal 的作用、实现思路和使用时需要注意的问题。</summary></details>
<p>ThreadLocal 为同一个变量提供每线程独立的绑定，常用于同步调用链中的请求上下文；它不复制对象，也不自动让 value 线程安全。OpenJDK 21 中线程关联 ThreadLocalMap，Entry 的 key 是弱引用，value 为强引用；key 被回收也不保证 value 立即释放。线程池 worker 比请求活得久，应在请求边界 finally 中 remove，避免旧上下文串用和对象长期保留。普通 ThreadLocal 不随异步任务自动传播，跨线程时应显式定义捕获、绑定与清理，嵌套作用域还要恢复外层值。</p>

<details data-knowledge-key="java-dynamic-proxy"><summary>（11）请介绍 Spring AOP 的实现原理。</summary></details>
<p>Spring 常见 AOP 实现是在业务对象外提供代理，让调用经过适用的拦截逻辑后再到目标方法，从而集中实现日志、事务等横切行为。JDK 动态代理实现指定接口并把调用交给 InvocationHandler；CGLIB 通过生成子类提供可覆写方法的拦截入口，具体选择还看框架配置，不能只凭有接口断言。关键是调用是否经过代理：直接调用目标对象或目标内部 this 自调用会绕过典型代理增强；子类代理也受 final/private 等限制。AspectJ 的字节码织入是另一条机制，不应与代理调用混为一谈。</p>

<details data-knowledge-key="spring-container"><summary>（12）Spring Bean 有哪些作用域？它们的实例复用和生命周期边界是什么？</summary></details>
<p>Spring Framework 6.2 的内置作用域包括 singleton、prototype、request、session、application 与 websocket。默认 singleton 是每容器每个 Bean 定义一份，prototype 是每次向容器请求该定义时创建新对象，且后续资源释放由使用方承担。request 按 HTTP 请求复用，session 按 HTTP Session，application 按 ServletContext，websocket 按对应 WebSocket 会话并用于 STOMP over WebSocket 场景；后四者依赖 Web 上下文及相应基础设施。singleton 不等于线程安全，普通地把 prototype 注入 singleton 也不会令每次业务调用都取得新实例。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）你在项目中使用过哪些设计模式？请结合一个实际场景具体说明。</summary><p>关联知识点待核实。</p></details>
<p>应选一个自己实际实现的场景，按“原来的变化或重复问题—对象与职责—调用路径—选用模式—收益与代价—验证结果”说明，并能指出代码中的变化点。策略关注可替换行为，模板方法关注固定流程的受控步骤，装饰器关注同接口对象的组合扩展；这些只是辨认方向，不能当作作者已经使用过的模式。来源未提供真实模式和实现，当前保留此题待补。</p>

<details data-knowledge-key="async-job-queue"><summary>（14）让你设计一个功能 用户上传一份pdf 解析大概十几秒 然后走一个大模型api 执行一个方法，如何去设计这个系统？</summary></details>
<p>一种通用方案是文件校验并保存受控引用，持久创建 Job 后返回 202、jobId 和状态地址。Worker 分阶段解析 PDF、调用模型、校验结果并执行允许方法，保存产物版本、错误与状态，客户端断线仍能查终态。模型提出动作后仍需 Schema、白名单及资源授权；副作用用稳定操作 ID、下游幂等与结果查询，超时未知先对账。十几秒只描述解析，不保证全链路时延。</p>

## AI 工具和拓展

<details data-binding-status="pending_semantic_verification"><summary>（15）工作用的什么ai？</summary><p>关联知识点待核实。</p></details>
<p>如实说明用过的工具、任务、人工审查与验证方式，并给真实例子；没有经验就说明。原文没有工具、模型版本、效果或提效比例，不为作者补填。</p>

<details data-knowledge-key="agent-skill-design"><summary>（16）自己写过skill吗？</summary></details>
<p>是否写过按真实经历回答，原文无作者答案。若写过，介绍实际触发条件、不适用边界、输入输出、步骤、资源或脚本、失败处理和正负例验收。Skill 组织可复用做法，与工具接入协议职责不同；具体目录和格式由实际宿主决定，不能只凭 skill 一词指定产品。</p>

<details data-knowledge-key="prompt-basics"><summary>（17）前端了解吗？给你一个前后端一起做的功能大概需要多长时间？你提示词会怎么写？</summary></details>
<p>先如实说明前端经验；估时前确认页面状态、接口、数据模型、权限、异常和验收，再拆前端、后端、联调、测试和发布依赖，给带假设的工作量区间与交期。提示应含目标、技术栈、现有代码/接口、输入边界、约束与验收，先列缺口和方案再实现验证。原文无具体功能或本人估时，不能代填固定天数。</p>

## 候选人反问（非面试官题目）

<details data-binding-status="pending_semantic_verification"><summary>（18）公司业务？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录业务答复，不能补写该团队业务。可询问团队产品、用户和岗位职责，以现场回答为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（19）部门的实习生人数？转正？</summary><p>关联知识点待核实。</p></details>
<p>原文没有人数、转正比例或政策答案。可询问团队配置、培养方式、评价标准和转正流程，以招聘方明确答复为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（20）二面大概等多久？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录二面等待时间。可确认反馈窗口、下一轮形式与跟进渠道，不能将通用招聘周期当成本次承诺。</p>
