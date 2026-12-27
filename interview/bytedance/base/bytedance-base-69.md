### 字节抖音研发一面：Agent 执行范式与缓存恢复

字节抖音研发方向的一面记录；具体岗位名称和面试年月未注明。

以下短答、详解和示例均为编辑教学补充，不代表候选人现场回答、实际项目实现或企业标准答案。

## 项目部署与 Agent 设计

<details data-binding-status="pending_semantic_verification">
<summary>（1）你的项目有没有真正部署过？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说它实际跑到哪一步。在本机能演示，说明流程跑通了，部署到测试环境则可以拿出版本记录和接口检查结果。如果说已经服务真实用户，还得能说明谁在用、怎么监控故障、出了问题怎么回滚。记录没给出这个项目的部署情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）Agent 项目用的是什么大模型？当时为什么选 Qwen3.5？怎么考虑豆包等其他选择？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先查配置和调用记录，确认实际用的是哪个模型、哪个版本。比较时，把两边的具体版本固定下来，用同一批业务任务、相同的工具权限和重试预算，比较任务完成率、结构化输出合格率、响应延迟和每次成功的成本。原问提到了 Qwen3.5 和豆包，没给出项目配置、评测结果或当时的选型理由。</p>

<details data-knowledge-key="agent-paradigms">
<summary>（3）ReAct 与 Plan-Execute-Replan 有什么区别？</summary>
</details>

<p>ReAct 每次结合工具观察决定下一步；Plan-Execute-Replan 显式保存一份分步计划，执行后根据结果更新剩余计划。前者适合路径需要探索的任务，后者便于管理较长的依赖链；两者都要有结果校验、进度状态和停止条件，也可以组合使用。</p>

**详解**

两种方案的区别在决策节奏。ReAct 的一次循环可以概括为“选择行动→执行工具→读取观察→继续或结束”。计划模式则把目标拆为有依赖的子任务，执行器完成其中一步或一组，再由重规划器判断哪些目标已经完成、哪些需要补做。重规划不应无条件清空已经验证过的成果。[ReAct 论文](https://arxiv.org/abs/2210.03629)与[LangChain 的规划架构示例](https://www.langchain.com/blog/planning-agents)分别说明了这两种组织方式。

以“比较两个产品的当前保修政策”为教学例子：可以先规划“读取两份官方政策、统一适用地区、比较条款”；如果其中一个页面显示地区不匹配，就调整这个子任务。执行某一步时，也可以用一个小的 ReAct 循环寻找合适页面，因此两种范式并不互斥。

显式计划有利于检查依赖和未完成项，却增加了计划维护及重规划开销；每步动态决策更灵活，却可能反复试同一动作。可用相同任务、模型和总预算比较成功率、重复工具次数、时延与成本，不能仅凭范式名称判断谁更省。运行时保留行动、观察和安全处理后的状态即可，不把输出详细隐藏思维链当作协议要求。

知识导航：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）除了这两种，你还知道哪些 Agent 模式？</summary>
<p>关联知识点待核实。</p>
</details>
<p>任务类型容易区分时，可以用路由模式，比如把查订单和查政策的请求分别交给对应工具。如果有明确的验收标准，也可以让一个步骤先生成答案，另一个步骤按标准指出遗漏，再根据反馈修订。这种评审和修订循环要有通过条件和次数上限。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）听说过 Multi-Agent 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>多智能体协作可以把任务分给几个职责不同的智能体。比如一个查条款，另一个核对商品信息，汇总时要确认两边说的是同一款商品、同一地区。要是每一步都得等上一步结束，拆开后反而可能多花时间传递上下文。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）你了解提示词调优吗？有哪些策略？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看错误集中在哪儿，比如漏字段、选错工具，还是缺资料却给了确定答案。漏字段可以规定输出格式并给正反例，证据不足时就要求先追问。固定模型和工具，每轮只改一项，用同一组留出的样本比较任务完成率和工具误调次数。权限和参数还得由程序校验，不能只靠提示词约束。</p>

## 实习话题与缓存恢复

面试官请候选人介绍实习内容，随后问到缓存刷新失败。记录没有说明实习中实际采用了哪种方案。

<details data-knowledge-key="redis-cache">
<summary>（7）更新数据时缓存刷新失败，应该如何恢复？能设计一套解决方案吗？</summary>
</details>

<p>假设数据库保存权威数据、缓存采用旁路模式，可在提交数据后失效缓存，并把失效失败留在可恢复的补偿记录中重试。TTL 能限制某个缓存副本的寿命，但无法独自解决晚回填或跨系统写入窗口；要求读取最新事实的操作应走权威数据校验。</p>

**详解**

先看一次具体失败：数据库已从 v1 提交为 v2，删除缓存的请求却超时。此时“业务写入失败”和“缓存失效未确认”是两个状态，不能因为删缓存报错，就直接重做已经提交的业务操作。旁路缓存的基本写路径是更新数据源后失效缓存，但它本身没有跨数据库与缓存的一致性保证。[Microsoft 的 Cache-Aside 说明](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)明确保留了这个窗口。

一种可恢复设计是在同一数据库事务里写业务变更和 outbox 失效事件，提交后由消费者按键删除缓存；消费者成功后记账，失败就按退避策略继续，超过期限告警。删除同一缓存键可以安全重复，事件仍要带业务 ID 和版本，避免乱序更新把较新的缓存覆盖成旧值。outbox 解决的是“变更已提交但通知丢失”的可恢复性，不能让两个存储瞬间同步。[AWS outbox 模式](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)也要求处理重复投递。

还要检查读路径：一个慢请求先读到 v1，等 v2 提交并失效缓存后才回填，就可能重新写入旧值。可按业务使用版本化键、受控回填或版本校验，并监控补偿积压、旧值年龄与缓存重建压力。TTL 应按允许的旧值窗口选择；若旧请求迟到回填重新获得 TTL，它并不能给“从数据库更新时刻起”的旧值时长作绝对保证。

知识导航：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

## ConcurrentHashMap 与并发可见性

<details data-binding-status="pending_semantic_verification">
<summary>（8）ConcurrentHashMap 和 Hashtable 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>两者都能让多个线程安全地调用单个读写方法。以 OpenJDK 21 为例，Hashtable 的 get 和 put 都要拿同一个实例的锁，ConcurrentHashMap 的普通读通常不阻塞，更新不同桶时可以并行。要做“没有才放入”，可以直接用 putIfAbsent，分开调用 get 和 put 仍有竞争窗口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）ConcurrentHashMap 的 put 操作是怎么执行的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 OpenJDK 8u402 和 21 为例，表还没初始化就先建表，再按哈希定位桶，空桶用比较并交换（CAS）尝试放入首节点，失败就重试。遇到迁移标记时可以帮忙扩容，再到新表里找。普通非空桶先锁住当前头节点并重新核对桶头，再沿链表或树更新旧值、插入新键。链表过长会尝试转成红黑树，表还小时优先扩容。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）JDK 1.7 前的 ConcurrentHashMap 怎么加锁？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按“1.7 前”的字面范围，拿 OpenJDK 6 b27 的实现来说，写入先按哈希找到一个 Segment。每个 Segment 都继承 ReentrantLock，写线程拿到这一段的锁才修改，另一段可以同时写。7u80 也分段，但它的 put 会先尝试拿锁，没拿到时边扫描边重试，必要时再阻塞等待。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）ConcurrentHashMap 的 get 会加锁吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>get 通常不阻塞，但要看版本和路径。OpenJDK 6 b27 找到匹配节点却读到内部值为 null 时，会拿段锁复查，这不表示允许存入 null。7u80 直接读段、桶和节点，21 读普通链表也不用拿写入时的桶头锁。21 的树桶还有读写协调，遇到写者占用或等待时可以沿链表查找。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）get 可能读到脏数据吗？put 成功后，get 一定能读到吗？为什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>读写重叠时可能读到旧值，这和数据库读到未提交事务是两回事。对同一个键，如果 put 返回后才开始 get，直到读取结束都没有其他写入覆盖或删除这个键，get 就应读到刚写的值。这次更新先行发生于读到该值的 get，所以放入对象前做的初始化对读取方也可见。对象放进表以后再被并发修改，仍要单独保证线程安全。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）volatile 关键字有什么用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一个线程写入 volatile 变量，这次写对随后读取同一变量的线程可见，也约束相关读写的顺序。它适合发布一个停止标志。像 count++ 这样的操作要先读再加再写，两个线程仍可能丢掉一次增量，计数时可以用原子类或锁。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）怎么理解指令重排？</summary>
<p>关联知识点待核实。</p>
</details>
<p>编译器和处理器可以调整执行顺序，但要保留单线程语义，并遵守 Java 内存模型。比如一个线程先写结果再把就绪标志置真，如果两者都是普通字段，又没有同步，另一个线程看到标志也未必能看到结果。若只发布一次，把标志设为 volatile，读到真后再取结果，写结果和读结果之间就建立了 happens-before 关系。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）JDK 1.7 前的 ConcurrentHashMap 底层是什么数据结构？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 OpenJDK 6 b27 为例，外层是 Segment 数组，每段各有一个桶数组，哈希冲突时由 HashEntry 串成链表。先按哈希选段，再在段内定位桶，扩容也能在段内完成。这个版本的节点用 final 固定后继引用，用 volatile 发布值，到了 7u80，后继引用也改成了 volatile。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）插入时用头插还是尾插？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先限定为普通链表桶里插入一个不存在的键，且这次没有触发迁移。OpenJDK 6 b27 和 7u80 让新节点指向原来的头，属于头插，8u402 和 21 则走到链表末尾再追加。已有键是改值，扩容时要重新分桶，树桶按树结构插入，都不能套用这个结论。</p>

## 线程池、对象相等与锁

<details data-binding-status="pending_semantic_verification">
<summary>（17）线程池的工作流程是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 ThreadPoolExecutor 为例，工作线程数低于核心数时先尝试新建线程，否则优先入队。队列放不下时才在最大线程数限制内再尝试加一个线程，仍无法接收就走拒绝策略。入队后还要复查线程池状态，如果这时已关闭且能从队列移除该任务，也要拒绝。用无界队列时，任务通常会排队，调高最大线程数未必有用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）自定义类重写了 equals，却没重写 hashCode，会发生什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>equals 判等的对象必须有相同的哈希码，不相等的对象也可以碰巧同码。如果两个对象按业务字段相等，沿用的哈希码却不同，放进 HashMap 后就可能用另一个对象查不到值，HashSet 也可能留下两份。通常要按同一组判等字段实现两个方法，作为键放进去以后也别改这些字段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）synchronized 的锁膨胀是怎么发生的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 JDK 21 的 HotSpot 默认锁实现为例，没有竞争时可以在对象头上尝试快速加锁。竞争使快速路径无法完成时，虚拟机可能让对象关联到 ObjectMonitor，由它管理持有者和等待线程，这就是锁膨胀。调用 Object.wait 也可能需要这个监视器。JDK 15 已默认关闭偏向锁，不能把偏向锁当成必经步骤。</p>

## Java 异常、垃圾回收与类加载

<details data-binding-status="pending_semantic_verification">
<summary>（20）Java 异常的继承结构是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>根是 Throwable，常见的两大分支是 Error 和 Exception，RuntimeException 属于 Exception。Error 和 RuntimeException 以及各自的子类都是非受检异常。其余属于受检异常，比如可能抛出 IOException 的调用，通常要捕获它或在方法签名里声明抛出。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）常见的垃圾回收算法有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>标记清除先标出活对象，再把其余空间收回来，对象不用搬，但可能留下很多不连续的空块。复制算法把活对象搬到另一块空间，原来的区域可以整体回收，存活对象少时搬得少。标记整理把活对象挪到一起，能减少碎片，代价是移动对象和修正引用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）新生代有哪些区域？</summary>
<p>关联知识点待核实。</p>
</details>
<p>经典分代布局有一个 Eden 和两块轮换使用的 Survivor。多数新对象进 Eden，回收时仍存活的对象可以复制到另一块 Survivor，或按年龄和空间情况晋升到老年代。G1 也有 Eden 和 Survivor，但各自可以由多个不相邻的区域组成，不能把它们画成固定的三块连续内存。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）什么时候发生 Young GC，什么时候发生 Full GC？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先看收集器。以 G1 为例，当新生代达到当前的容量目标，继续分配需要腾出空间时，通常会触发 Young GC。老年代占用上升时，可以先并发标记，再通过混合回收逐步释放空间。若回收赶不上分配、可用空间不足，就可能触发 Full GC，不能只看一个固定占用比例。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）Java 的类加载是怎么进行的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>加载先找到类的二进制表示并创建对应的 Class 对象，链接包括验证、准备和解析，解析可以延后。首次创建实例等主动使用会触发初始化，执行静态字段的显式初始化和静态代码块。按通常的双亲委派，先查是否已加载，再请父加载器找，找不到才自己找。JDK 8 常说启动、扩展、应用类加载器，JDK 9 起扩展加载器改为平台加载器。</p>

## 动态代理与消息事务

<details data-binding-status="pending_semantic_verification">
<summary>（25）动态代理有哪几种常见做法？原理和使用场景有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有合适的接口时，可以用 JDK 动态代理，把接口调用交给 InvocationHandler，比如统一记录调用耗时。需要按具体类代理时，可以用 CGLIB 生成子类，靠重写方法拦截调用，所以不能继承 final 类，也不能重写 final 方法。以 Spring 的代理式 AOP 为例，目标对象内部通过 this 调自己的方法，通常会绕过代理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）你了解 RabbitMQ 的事务消息吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清是通道事务，还是数据库更新和发消息要保持一致。AMQP 0-9-1 用 tx.select 开启通道事务，用 tx.commit 提交或 tx.rollback 回滚。发布确认（publisher confirms）和事务模式在同一通道上互斥，收到确认也不代表消费完成。若要协调数据库，可以在本地事务里同时写业务数据和待发事件，提交后投递，失败重试，消费端按事件编号防重。</p>

<p>例如，消息已经到达 RabbitMQ，但发布方没收到确认，重发时就可能出现两份。通道事务不能把外部数据库也纳入一次原子提交，发布确认也不能保证业务只执行一次。</p>

## Git 分支操作

<details data-binding-status="pending_semantic_verification">
<summary>（27）git fetch 和 git pull 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>git fetch 下载对象，按配置和参数更新远程跟踪引用，通常不会把新提交合进当前分支。git pull 先抓取，再尝试把选定的上游分支集成到当前分支，具体用合并还是变基要看参数和配置。如果只允许快进，两个分支已经分叉时就会停下来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）怎么切换 Git 分支？git checkout 和 git checkout -b 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>本地已有 main 分支时，用 git switch main 或 git checkout main 就能切过去。git checkout -b topic 默认从当前提交创建并切到新分支，和 git switch -c topic 用途相同，本地已存在同名分支就会失败。未提交的改动可能跟着切过去，有被覆盖的风险时 Git 通常会拒绝切换，切之前先看 git status。</p>

## Web 安全

<details data-binding-status="pending_semantic_verification">
<summary>（29）什么是 XSS？什么是 CSRF？</summary>
<p>关联知识点待核实。</p>
</details>
<p>XSS 是跨站脚本，页面把不可信内容当成代码执行，脚本就在这个站点的权限范围里运行。CSRF 是跨站请求伪造，用户在别处触发了发往目标站点的请求，浏览器可能自动带上目标站点的登录 Cookie，服务端误把请求当成用户本意。前者要管住页面怎样解释数据，后者要核验敏感请求是否来自预期的交互。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）怎么预防 CSRF？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用 Cookie 登录时，修改状态的请求要由服务端校验与会话绑定、不可预测的 CSRF 令牌，并核对 Origin 等来源信息。Cookie 配置合适的 SameSite，查询用的 GET 不做业务变更。只配 CORS 仍可能收到跨站表单请求，HttpOnly 也不会阻止浏览器随请求发送 Cookie。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）怎么预防 XSS？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看数据要放进 HTML 文本、属性还是网址，分别做相应的输出编码，网址还要限制允许的协议。给普通元素显示纯文本时用 textContent，需要保留富文本时用持续更新的 HTML 清洗库。避免把不可信数据直接拼进脚本，再配严格的内容安全策略（CSP）限制可执行脚本的来源和范围。</p>

## 手写算法

<details data-binding-status="pending_semantic_verification">
<summary>（32）手写题“下一个排列”怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从右向左找到第一对左小右大的相邻元素，左边的位置就是要改的点。如果找不到，整个序列已经是最大的排列，反转全序列回到最小排列。否则从最右边找第一个严格大于该点值的元素交换，再把该点右侧的整个后缀反转，就得到字典序紧接着的排列。只需要几次顺序扫描和原地交换，时间 O(n)，额外空间 O(1)。</p>
