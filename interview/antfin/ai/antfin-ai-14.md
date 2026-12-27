## 面试记录与题序

蚂蚁暑期面试，记录没有注明具体轮次与部门。基础题是第 1 至 12 题，两个项目是第 13 至 18 题，之后依次是 AI 编码、团队协作与职业规划、候选人反问。以下是编辑整理的练习答法，项目示例和指标不代表现场回答或实测结果。

## 一、基础题

<details data-knowledge-key="java-thread-pool">
<summary>（1）线程池的核心构造参数有哪些？</summary>
</details>
<p>以 Java 的 ThreadPoolExecutor 为例，核心线程数决定什么时候优先排队，最大线程数限定工作线程上限。保活时间和时间单位决定多出来的空闲线程保留多久。还要给出任务队列、创建线程的工厂和拒绝策略。队列能装多少任务，得跟可接受的等待时间一起考虑。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（2）一个带队列的线程池不断收到请求，内部怎么执行？</summary>
</details>
<p>正常运行时，工作线程数还没到核心数就先尝试建线程，到核心数后优先入队。队列放不下再尝试扩到最大线程数，仍接不住就走拒绝策略。入队后也要复核有没有并发关闭，用无界队列则通常不会靠积压触发扩容。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）平时用什么 JDK 版本？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会分开说本地开发、构建和服务运行各用哪个版本，先看构建工具实际选的 JDK，再查运行环境的版本输出。项目设置的目标字节码版本和启动服务的 JDK 可能不同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）了解 JDK 8 的垃圾回收算法吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先从 GC Roots 找到仍然可达的对象。标记清除会留下空洞，复制把存活对象搬到另一块空间，标记整理则把存活对象挪得更紧凑。年轻代通常存活对象少，适合复制，实际组合还要看选了哪个收集器。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）有没有关注过 G1、ZGC 这样的垃圾收集器？</summary>
<p>关联知识点待核实。</p>
</details>
<p>G1 把堆分成多个区域，根据停顿目标挑选一批区域回收，JDK 8 已经可以用。ZGC 在后续版本才引入，把标记和对象搬迁的大量工作放到应用运行期间做。评估时要把尾延迟、吞吐和内存余量放在一起看，低停顿也有代价。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）Spring Boot 的 Starter 里一般包含什么？底层怎么运作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Starter 通常把一组配套依赖打包引入。启动时，Spring Boot 找出候选自动配置，再检查类路径、配置项和容器里已有的 Bean。比如某个默认 Bean 要求同类对象不存在，应用自己提供了就会跳过这个默认配置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）Spring AOP 的底层原理是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>常见做法是给目标对象创建代理，外部调用经过代理时，匹配切点的方法会执行相应的通知。可以用 JDK 动态代理，也可以用基于子类的代理，具体看类型和配置。同一个对象里直接调用自己的方法，通常绕过这层代理。</p>

<details data-knowledge-key="mysql-index">
<summary>（8）一条 SQL 执行效率很低，你怎么判断和优化？</summary>
</details>
<p>先用慢查询记录确认耗时和当时的参数，分清是等锁还是扫描、排序花了时间。看 EXPLAIN 选了哪个索引、预计扫多少行，再在允许执行这条语句的环境核对实际开销。针对瓶颈改写条件或调整索引，用相同数据和参数比较结果与耗时。</p>

<details data-knowledge-key="mysql-index">
<summary>（9）哪些 SQL 写法容易导致全表扫描或用不上索引？</summary>
</details>
<p>比如用函数包住有普通索引的时间列，或在字符串开头加通配符，都可能让常规 B+ 树难以缩小查找范围。查某一天可以改成从当天零点起、到次日零点前。即使索引可用，命中比例太高时优化器也可能选全表扫描，最终看执行计划。联合索引字段顺序、类型与排序规则也会影响计划；同时比较返回行数、扫行数及新增索引的写入开销。</p>

<details data-knowledge-key="redis-cache">
<summary>（10）你的博客项目里，哪些场景用了 Redis？为什么？</summary>
</details>
<p>先说实际用在哪条请求上。假如用来缓存热门文章，就讲重复查询给数据库带来多大压力、文章更新后怎样让缓存失效。再看命中率和访问延迟能不能抵消维护成本，访问量很小时直接查库也可能够用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）为什么博客项目提到了微服务，最后没有完全落地？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会对照原计划说明哪些模块已经拆开，哪些还在一起。比如几个模块总要同时改、一起发布，拆成服务后却得多处理网络失败和跨服务数据一致性，这时先做模块隔离可能更划算。真正的取舍要回到当时的部署和团队条件。</p>

<details data-knowledge-key="http-message">
<summary>（12）HTTP/1.1 和 HTTP/2 有什么区别？</summary>
</details>
<p>HTTP/1.1 可以复用连接，但同一连接上多个请求的响应要按顺序返回。HTTP/2 把报文拆成二进制帧，不同流可以交错传输，还用 HPACK 压缩头部。底层走 TCP 时，丢包恢复仍可能让这条连接上的多个流一起等。</p>

## 二、项目与实习

<details data-binding-status="pending_semantic_verification">
<summary>（13）自动驾驶传感器数据预处理实习项目的背景、遇到的挑战和解决方案。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说原始数据要交给谁、下游对时间和格式有什么要求。比如多路传感器时间对不齐，可以先区分固定偏移和时钟漂移，再选一个校准基准，用已知同步事件检查误差。实际遇到的问题和处理结果要按项目记录讲。</p>

<details data-knowledge-key="os-process-thread">
<summary>（14）这里为什么选多进程，没有用多线程？</summary>
</details>
<p>如果数据可以按批独立处理，多进程能让各批有独立的地址空间，单个进程崩溃时也便于单独重试。代价是大块数据跨进程传输可能很贵。要是线程可以并行计算、又需要频繁共享数据，我会测一下两种做法的吞吐和内存再选。</p>

## 航旅智能排障 AI Agent

传感器项目的“其他工作”一栏没有下文。航旅项目只写了“项目背景”这个标题，随后记下了四个追问。

<details data-knowledge-key="data-lineage">
<summary>（15）你的数据从哪里来？是真实的业务数据吗？</summary>
</details>
<p>我会挑一条能核对的样本，往回追到产生它的系统、时间范围和处理记录。真实业务记录、脱敏副本和模拟样本要讲清关系，哪些内容经过替换、哪些环节可以使用这些数据也要说清。只看字段像不像业务数据，判断不了来源。</p>

<details data-knowledge-key="multi-agent">
<summary>（16）详细介绍一下这个多 Agent 的工作流。</summary>
</details>
<p>可以从一条排障请求讲起。比如先确认故障时间和对象，再分别查告警与变更，各自带着证据返回，由主流程核对时间线。两边结论冲突就继续取证或转人工，涉及修复动作还要单独授权。还要明确共享状态谁负责写、每个角色的预算和停止条件，并用同一批任务比较单 Agent 基线。</p>

<details data-knowledge-key="agent-evaluation">
<summary>（17）怎么评判这个 Agent 的效果？有具体指标吗？</summary>
</details>
<p>如果目标是定位故障，我会拿有复核结论的历史案例，按当时能看到的信息重放，隐藏事后才有的答案。统计全部测试案例里有多少定位正确，再分开看误报、转人工比例、耗时和成本。用同一批案例跟原流程比较，修复是否成功还要另查系统状态。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）结合现在业界的新趋势，这套架构还有什么优化空间？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先找出当前最常失败或最耗时的一步，再挑能解决它的新做法试验。比如多个角色反复查询同一批日志，可以在权限和时间范围一致时共享带出处的查询结果。拿同一批故障比较定位效果、耗时和成本，再决定是否保留。</p>

## 三、AI 编码与技术动向

<details data-knowledge-key="agent-coding">
<summary>（19）你怎么看 Cursor、AI IDE 这类 AI Coding 工具？</summary>
</details>
<p>我会把补全和跨文件改动分开看。写重复代码时，补全能省去不少输入。改多个文件时，更重要的是它能不能找到调用方、把改动限制在允许的范围里，再给出能核对的测试结果。最后还得把人工复查和返工算进总成本。</p>

<details data-knowledge-key="agent-coding">
<summary>（20）你自己深度使用 AI Coding 的真实体验是什么？</summary>
</details>
<p>我会挑一次亲手做过的任务，讲最初给了哪些文件、工具改了什么、自己又修正了哪一步。把节省时间的地方和来回返工的地方都说出来。只试过局部补全就按这个范围讲。</p>

<details data-knowledge-key="agent-coding">
<summary>（21）实践中有没有遇到 AI 理解不了的 Bug？</summary>
</details>
<p>如果有，我会先给出能复现问题的最小操作，再拿实际日志跟工具最初的判断对照。比如只有两次请求交错才会出错，就固定执行顺序做回归测试。最后说明补了什么证据才定位到原因，仍未解决的部分也说清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）平时怎么获取最新的 AI 技术动向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看跟手头问题相关的论文、项目发布记录或技术文档，记下版本和实验条件。碰到声称效果提升的做法，就选一个小任务跟已有方案对比，再决定是否继续投入。</p>

## 四、团队协作与职业规划

<details data-binding-status="pending_semantic_verification">
<summary>（23）团队里有人跟你观点不同，你怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先复述一下对方最担心的风险，确认双方要解决的是同一个问题。比如一个人担心延迟，另一个人担心稳定性，就约定能接受的范围，用同一组请求验证两套方案。还有分歧时，把取舍交给负责人决定，并约好何时复盘。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）对自己未来的职业发展有什么规划？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说希望独立负责哪类工作，再讲目前还缺少哪项能力。接下来可以选一个能完整跟到验收的项目，定期根据结果和反馈调整方向。具体岗位和发展节奏要结合自己的经历来讲。</p>

## 五、候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（25）部门具体的业务定位和挑战是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这是向面试官了解部门情况的反问。可以请对方先介绍主要服务的用户和部门负责的环节，再讲当前最难解决的一件事，这样更容易判断自己将来能参与哪些工作。记录没有留下对方的回答。</p>
