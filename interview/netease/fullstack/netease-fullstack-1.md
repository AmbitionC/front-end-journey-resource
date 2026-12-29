问题选自作者自述的网易云全栈一面记录。以下短答用于备面讲解，不代表作者当场作答。原记录标注10/13，未确认面试年份；不据歌曲场景推断具体部门。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）原1｜你的语言是 Python 还是 Java？</summary>
<p>关联知识点待核实。</p>
</details>

依据实际语言、项目和掌握深度说明，不代填Python/Java选择。

<details data-binding-status="pending_semantic_verification">
<summary>（2）原2｜挑一个你觉得比较好的项目，再介绍一下。</summary>
<p>关联知识点待核实。</p>
</details>

选本人真实项目，说明需求、架构、本人职责和可验证结果。

<details data-binding-status="pending_semantic_verification">
<summary>（3）原5｜闭环验证是怎么做到的？</summary>
<p>关联知识点待核实。</p>
</details>

先定义业务成功条件、可信工具结果和状态不变量，执行后核实际产物或数据；失败回传修复/澄清并保可复现证据，避免用模型自述闭环。

<details data-knowledge-key="agent-feedback-loop">
<summary>（4）原6｜如果用户点了不满意，你们后面后续会有什么措施呢？</summary>
</details>

将反馈关联到具体版本和脱敏trace，按理解、检索、工具、事实或体验问题分类，形成可复现案例，再验证候选改动并回归相邻场景。离线通过后观察线上影响和回滚指标；不能把单个差评直接写成全局prompt。

<details data-binding-status="pending_semantic_verification">
<summary>（5）原7｜意图识别，它识别的一定准确吗？</summary>
<p>关联知识点待核实。</p>
</details>

不一定。用代表标注样本测漏选误选、低置信澄清并由权限层验证实际工具，模型预测不等于授权。

<details data-knowledge-key="agent-intent-clarification">
<summary>（6）原8｜有没有存在用户就想一次性询问两个意图的情况？</summary>
</details>

识别是有误差的决策，需定义允许标签、拒判与澄清路径，并用多意图及边界样例评测。多意图先拆请求，判断依赖和权限，独立任务可并行，有依赖则排序；歧义会改变结果时先澄清，不强行归入单标签。

<details data-knowledge-key="llm-capability-boundaries">
<summary>（7）原10｜那你在调用这个 agent 的时候，会不会出现一些幻觉问题呢？</summary>
</details>

先区分缺证据、召回失败、工具结果误读和生成推断错误，再补可信证据、限制回答范围并校验结果。没有支持时说明不确定或拒答；RAG与提示词都不能保证零幻觉，应评测事实与引用是否一致。

<details data-knowledge-key="agent-event-driven">
<summary>（8）原11｜场景问题：有一个任务，他要拆成 N 个子任务进行执行，等 N 个子任务都执行完成了以后才能继续往下走（后端服务场景，子任务属于其他系统，耗时长），这个场景你觉得应该怎么设计呢？</summary>
</details>

使用持久化父子任务状态和唯一子任务ID，通过消息或回调推进；所有必需子任务成功后，以原子状态转换发布一次后续事件。重复、乱序、迟到回执、超时和失败终态都要有明确处理，不能用常驻线程等待或单纯计数每次回调。

<details data-knowledge-key="agent-event-driven">
<summary>（9）原12｜讲详细一点，细化讲一下多个并行子任务全部结束后如何触发后续任务。</summary>
</details>

把每个子任务的完成作为幂等事实；各处理器以一致锁序先锁同一父运行行，再去重回执、更新子状态，并按能看到前一提交的隔离协议检查必需子任务；全部成功时以条件更新推进父状态，并在同一事务写后续outbox。至少一次投递时下游还须幂等；“回调只来一次”不是可以依赖的假设。

<details data-knowledge-key="redis-data-structure">
<summary>（10）原13｜百万级别歌曲 ID 集合，判断传入的歌曲是否存在某标签，存在则走后续流程，该怎么设计？</summary>
</details>

先确定标签与歌曲ID的权威映射及更新要求；可按标签维护Redis Set，用成员查询检查歌曲ID，并测量集合规模、内存和热点。集合回答的是所存版本里的成员关系，缓存必须与权威数据保持约定的新鲜度；要求严格当前存在时仍需查询权威记录。

<details data-binding-status="pending_semantic_verification">
<summary>（11）原14｜一首歌曲进来，完整的处理流程是什么？要判断一定存在。</summary>
<p>关联知识点待核实。</p>
</details>

先按查询主体/权限验证歌曲ID，确定标签集合及当前版本，若使用Redis Set进行SISMEMBER可快速判断，再按要求回查权威数据/缓存时效；Bloom Filter阳性不是确证，原题要求“一定存在”不能只靠概率结构或旧缓存。

<details data-binding-status="pending_semantic_verification">
<summary>（12）原15｜你对 JVM 了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

JVM负责字节码装载/验证、执行与内存管理，运行时区分线程栈/PC等与堆和方法区；具体HotSpot GC、JIT及类元数据实现依版本。

<details data-binding-status="pending_semantic_verification">
<summary>（13）原16｜垃圾回收器，你知道哪些呢？</summary>
<p>关联知识点待核实。</p>
</details>

常见Serial、Parallel、G1、ZGC、Shenandoah等依JDK发行版与版本；串并行、并发阶段、停顿/吞吐/内存取舍不同，按实际负载测。

<details data-binding-status="pending_semantic_verification">
<summary>（14）原17｜双亲委派模型你知道吗？</summary>
<p>关联知识点待核实。</p>
</details>

典型Java类加载器先检查自己是否已加载，再委托父加载器，父无法加载时自己查找；类的身份同时由二进制名和定义加载器决定，保护核心类的一致性。

<details data-binding-status="pending_semantic_verification">
<summary>（15）原18｜双亲委派模型它可以被打破吗？</summary>
<p>关联知识点待核实。</p>
</details>

可以采用特定自定义类加载顺序、线程上下文类加载器/SPI等让上层调用可见下层实现，依框架契约；不能据此绕过核心类限制或安全边界。

<details data-knowledge-key="mysql-index">
<summary>（16）原19｜表包含歌曲 ID、版权 ID 和状态，查询指定版权方，状态为生效的所有歌曲 ID，写出查询语句并设计索引。</summary>
</details>

在字段与参数合同确定后，用版权方与状态作等值条件，返回歌曲ID。候选联合索引可从(copyright_id,status,song_id)出发，用执行计划和真实数据分布验证扫描、回表与排序；列名和DDL只是教学假设，未在数据库执行。

<details data-knowledge-key="api-pagination-filtering">
<summary>（17）原20｜指定版权方下几百万条歌曲，每次只能查询 1000 条，如何遍历拿到全部数据？该把哪个字段作为游标标准？</summary>
</details>

选稳定且能形成全序的键，按大于上次键值继续查询并排序LIMIT 1000。若歌曲ID不唯一，用唯一行ID或(song_id,id)复合游标并建立匹配索引；明确并发插入删除下要快照还是实时遍历，必要时固定快照或边界。仅用大OFFSET会随页数增加扫描成本。

<details data-binding-status="pending_semantic_verification">
<summary>（18）原21｜说一下 HashMap 的 1.7 和 1.8 的区别。</summary>
<p>关联知识点待核实。</p>
</details>

常见JDK7数组+单链、头插历史扩容风险；JDK8数组+链/树，链较长且容量满足条件才树化，扩容按旧容量位拆分。均非线程安全，不能把旧成环问题泛化所有实现。

<details data-binding-status="pending_semantic_verification">
<summary>（19）原22｜HashMap 它是一个怎么样的结构？</summary>
<p>关联知识点待核实。</p>
</details>

HashMap按hash分桶，数组定位碰撞链或树，equals确认键；负载阈值等触发扩容，平均查找接近O(1)，碰撞路径与版本相关。

<details data-binding-status="pending_semantic_verification">
<summary>（20）原23｜你平时用 AI 是怎么辅助你的工作的呢？</summary>
<p>关联知识点待核实。</p>
</details>

按真实任务说明AI辅助搜索、代码、测试与审阅边界，以可运行结果为准。

