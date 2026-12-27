## 面试记录与题序

字节跳动 AI 应用开发一面，原帖写的面试时间是 7 月 14 日。原记录有 22 组，第 21 组还记了一句关于刷题经历的追问。下面按原序展开。括号里的个人回顾与提问分开处理，短答由编辑整理，供练习使用。

## 自我介绍与项目

<details data-knowledge-key="agent-resume-interview">
<summary>（1）自我介绍。</summary>
</details>
<p>先用一句话说明学习或工作方向，再挑一个和 AI 应用开发相关的项目。用户需要什么、我负责哪一步、最后怎么检查结果，这三点讲清楚，就能接着说这段经历和岗位的联系。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（2）项目是网上找的，还是有其他来源？</summary>
</details>
<p>如果是参考教程或开源项目，我会先说清来源，演示原版已经能做什么。再指出自己改了哪部分，用同一个输入比较改动前后的结果。要是从自己的需求起步，就说明最初想解决什么问题。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（3）有过实习经历吗？</summary>
</details>
<p>有实习就说清时间、职责和亲手交付的一件事。没有就直接说明，再选一段真实的课程或个人项目，讲讲做过哪些相关工作。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（4）项目中最大的挑战是什么？</summary>
</details>
<p>如果挑战在于证明微调有用，我会拿一批没参与训练的样例，先找出原模型反复出错的地方。再用相同标准比较微调前后的回答，既看目标错误少了多少，也检查原本答对的题有没有退步。</p>

## 幻觉、提示词与 Agent

<details data-knowledge-key="llm-capability-boundaries">
<summary>（5）模型出现幻觉怎么处理？</summary>
</details>
<p>我会先对照输入和引用，看是没拿到证据，还是拿到了却推错了。缺事实就补检索或查可信接口，数字交给工具算，再核对结论和原文。证据仍然不够就说明缺口，把这次错误留作回归用例。</p>

<details data-knowledge-key="prompt-basics">
<summary>（6）具体怎么写提示词来减少幻觉？</summary>
</details>
<p>比如我会写“只根据给定资料回答，每个结论附上对应段落。资料没提到的部分，请直接说无法确认”。再用一条材料里没有答案的问题测试，并检查它标出的段落是否真能支持结论。</p>

<details data-knowledge-key="prompt-testing-debugging">
<summary>（7）还有其他提示词吗？</summary>
</details>
<p>遇到资料冲突时可以加一条“列出互相矛盾的说法和各自的出处，无法判断适用版本时先问清版本”。我会拿有冲突和没冲突的样例各试一次，看能不能发现分歧，也检查会不会把正常问题一律退回。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（8）Agent 的短期记忆和长期记忆怎么实现？</summary>
</details>
<p>短期记忆可以按会话保存最近对话、工具结果和当前进度，长任务再存恢复点。长期记忆只写入允许跨会话保存的信息，标上用户、来源和时间。读回来时重查权限和有效性，过期或已删除的内容不能再用。</p>

<details data-knowledge-key="agent-architecture">
<summary>（9）如果让你设计一个 Agent，会考虑哪些模块？</summary>
</details>
<p>先定义任务何时算完成，再把模型、上下文、状态存储和工具执行器接起来。调度器负责把执行结果交给下一轮，执行器检查参数和权限。每轮记下动作与结果，达到时间或步数上限就停止并说明进度。</p>

<details data-knowledge-key="llm-error-retry-fallback">
<summary>（10）遇到 API 超时和报错怎么解决？</summary>
</details>
<p>我先看错误类型和还剩多少时间。参数或权限错要先纠正，暂时不可用的只读请求可以退避后有限重试。写操作超时先查有没有生效，不能确定又没有幂等保证就暂停，避免重复提交。</p>

<details data-knowledge-key="agent-failure-recovery">
<summary>（11）有没有考虑让大模型自己排查和处理 API 超时、报错？</summary>
</details>
<p>可以让模型根据脱敏的错误码和调用记录提出下一步，比如补缺失参数或换一个获准的数据源。是否重试、是否有权限、上一次写入有没有生效，由程序查证。模型拿不到证据时就交给人处理。</p>

<details data-knowledge-key="llm-token-budget">
<summary>（12）token 消耗过快怎么排查？</summary>
</details>
<p>先按任务统计调用次数，再看每次输入和输出分别用了多少 token。输入涨得快就查重复历史、检索片段和过长的工具返回，调用次数多就看是否在反复重试。压缩或去重后，要用原来的问题检查有没有丢掉关键条件。如果接口有缓存读取或缓存写入统计，也要与实际输入、输出及计费口径分开核对。</p>

## Java 和数据库

<details data-knowledge-key="java-thread-pool">
<summary>（13）讲一下 Java 线程池。</summary>
</details>
<p>线程池让一组工作线程重复执行任务。以 ThreadPoolExecutor 为例，线程数少于核心数时先尝试建线程，之后优先排队，队列满了再尝试扩到最大数。仍接不下时就按拒绝策略处理。无界队列通常不会触发按队列已满的扩容；CPU 密集与 I/O 密集任务的容量应分别压测，不能套用同一个核数公式。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（14）如果重新设计一个线程池，你会怎么设计？</summary>
</details>
<p>我会用有界队列接任务，固定一组工作线程阻塞取任务，执行时不持有队列锁。队满或停止接收时明确通知提交方，任务异常也要把失败传回来。关闭时先停止接单，再按约定排空或取消剩余任务，等工作线程退出。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（15）怎么把 class 文件加载到 JVM 中？</summary>
</details>
<p>类加载器按类名查找，默认先查是否已经加载，再委托上级，找不到才自己查。自定义加载器可以读入 class 字节，交给 defineClass 定义类。之后还要链接，解析可以延后，读完文件不代表静态初始化已经执行。链接包括验证、准备和解析；准备阶段主要为静态变量分配空间并设置初始默认值，初始化阶段才执行相应的静态初始化逻辑。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（16）MySQL 的 undo log、redo log 和 binlog 有什么区别？分别用在哪些场景？</summary>
</details>
<p>在 InnoDB 里，undo 帮助回滚，也让一致性读能找到旧版本。redo 用于崩溃恢复，能重做还没写入数据页的变更。binlog 由 MySQL 服务层记录变更事件，可用于复制，也能配合备份恢复到指定时间点。日志写入和刷盘策略还会影响实际持久性，不能仅凭存在这些日志就承诺每次提交绝不丢失。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（17）什么是两阶段提交？</summary>
</details>
<p>第一阶段协调者询问各方能否提交。第二阶段由协调者统一决定，只有各方都准备好才能提交，否则决定回滚。接着上题看，MySQL 启用 binlog 时由 InnoDB 先准备，服务层写 binlog，再让引擎提交。崩溃恢复时还要核对事务标识和有效日志。参与者已经进入准备状态却无法得知协调者决议时，可能阻塞到恢复或查明决议，不能自行假定事务已经提交。</p>

## 手写、算法与反问

<details data-knowledge-key="os-deadlock">
<summary>（18）用多线程写一个死锁。</summary>
</details>
<p>准备两把互斥锁和一个双线程屏障。线程甲先拿 A，线程乙先拿 B，双方带着第一把锁通过屏障后，再阻塞申请对方那把锁，谁也走不到释放的位置。演示要隔离运行，正常代码可以统一拿锁顺序来避开这个环。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）任选一种方式写一个单例模式。</summary>
<p>关联知识点待核实。</p>
</details>
<p>Java 里可以直接写 enum Singleton { INSTANCE }，调用方用 Singleton.INSTANCE 拿实例。同一个类加载器定义的这个枚举只有这一个常量，里面有可变状态时仍要处理并发访问。</p>

<details data-binding-status="pending_missing_keyword">
<summary>（20）为什么要*********关键字？</summary>
</details>
<p>关键字被遮蔽，单看上一题无法确定这里指哪个词。我会先请对方补全关键字和它在代码里的位置，再说明去掉它会改变什么行为。</p>

<details data-knowledge-key="algorithm-array">
<summary>（21）合并两个有序数组。</summary>
</details>
<p>先确认排序方向和结果写在哪里。假设都升序，新建数组就从两个开头取较小值依次写入，再补上剩余部分。若第一个数组尾部有足够空位，就从两个有序段末尾取较大值，倒着填回去。两种都花 O(m+n) 时间，倒填只需 O(1) 额外空间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）这道题以前刷过吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会如实区分做过原题、只见过同类题和第一次见。做过的话也可以现场解释，为什么尾部有空位时从后往前填就不会覆盖还没读到的值。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（23）反问（原帖未记具体内容）</summary>
</details>
<p>练习时我会选一个影响判断的问题，比如想了解新人最先负责哪类任务，再听听团队怎么判断这项工作做得好。具体问什么取决于前面还有哪些信息没弄清。</p>
