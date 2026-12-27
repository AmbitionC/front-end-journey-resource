## 一面 · 自我介绍和缓存

快手业务中台商业化方向，Java 开发实习生。一面约 30 分钟，按记录，结束后很快就约了二面。两轮按实际顺序连续编号，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先简短介绍自己的方向，再选一段跟 Java 开发有关的真实经历，讲清自己写了哪一块、遇到什么问题、怎样验证改动有效。最后留一个自己讲得透的细节，方便继续交流。</p>

<details data-knowledge-key="redis-cache">
<summary>（2）缓存击穿是什么？</summary>
</details>
<p>一个热点数据刚好过期，大量并发请求同时没查到缓存，都跑去查数据库。即使只有这一个 key 失效，短时间的回源压力也可能把数据库拖慢。</p>

<details data-knowledge-key="redis-cache">
<summary>（3）怎么防范缓存击穿？</summary>
</details>
<p>按 key 合并回源，同一时间尽量只让一个请求去重建，拿到重建资格后再查一次缓存。其他请求设好等待上限，业务能接受短时旧值时，也可以先返回旧值再异步刷新，但要限制能旧多久。</p>

<details data-knowledge-key="redis-cache">
<summary>（4）缓存雪崩是什么？</summary>
</details>
<p>很多 key 集中到期，或者缓存服务整体不可用，大量流量一起打到下游，就可能引发雪崩。分散过期时间能缓解集中到期，服务故障还得靠切换、限流和降级来保护数据库。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（5）详细讲讲你用的分布式锁。</summary>
</details>
<p>以单个 Redis 实例为例，可以用 SET 配合 NX 和 PX，只有锁键不存在时才写入唯一标识，同时设置过期时间。释放时要在同一个原子操作里核对标识再删锁。旧持有者过期后仍可能继续写，所以关键数据还要在写入端检查版本，拒绝过时的修改。资源的权威写入端需登记并检查当前有效令牌及租期，避免客户端过期后尚未观察到新版本就继续写；释放锁原子性不能保护这类业务写入。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（6）你的 Redis 只有一个实例，为什么还要用分布式锁？</summary>
</details>
<p>Redis 只有一个，竞争同一份资源的服务进程却可能有好几个，它们各自的内存锁管不到对方。如果数据库的条件更新或唯一约束就能保证正确，就不一定要再加一把锁。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（7）分布式锁锁住的是什么？</summary>
</details>
<p>锁键代表要互斥访问的那份业务资源。比如同一租户下同一订单的状态变更，都按租户和订单号取同一把锁，其他订单照常处理。只有遵守这套约定的操作才受它约束。</p>

## 一面 · 通信、查日志和 AI 辅助开发

<details data-knowledge-key="os-ipc">
<summary>（8）详细讲讲进程间通信。</summary>
</details>
<p>管道传字节流，消息队列能保留消息边界，共享内存让本机进程直接访问同一块数据，但得自己做好同步。信号适合发通知，信号量可以协调访问顺序。要在本机或跨机器双向传数据，还可以选相应的套接字。</p>

<details data-knowledge-key="os-ipc">
<summary>（9）你的后端服务和 MySQL 用什么方式通信？</summary>
</details>
<p>JDBC 说明的是 Java 怎么调用数据库接口，底下怎么传要看驱动配置和实际连接。连到远端 MySQL 的常见方式是 TCP 套接字，同机也可以走 TCP。客户端支持并配置好时，同机还能走 Unix 域套接字。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（10）查一个日志文件中包含 error 的行数，命令怎么写？</summary>
</details>
<p>假设文件叫 app.log，找小写字面量可以用 grep -Fc -- 'error' app.log。同行出现两次只算一行，errorCode 也能命中，ERROR 则不会。若要忽略大小写就加 -i，若要数错误级别的事件就得按日志格式解析。脚本还要区分无匹配时的计数0、退出码1与文件读取失败（错误退出），不能把报错误当无匹配。</p>

<details data-knowledge-key="agent-coding">
<summary>（11）这件事你会怎么用 AI 来做？</summary>
</details>
<p>先告诉 AI 要按行计数、是否区分大小写，只给脱敏样例，让它给出只读命令并解释参数。我会先手算样例结果，在重复词、大小写和没有匹配的输入上试过，再用到真实文件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）你用 AI 做过什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一件自己确实做过的事，说清交给 AI 的是哪一步，哪些限制是自己定的。比如用过它辅助排查，就讲一条建议是怎么被证实或排除的。</p>

<details data-knowledge-key="agent-coding">
<summary>（13）怎么检查 AI 写的代码是否正确？</summary>
</details>
<p>我会先把需求改写成输入和应有的结果，再看代码差异，检查有没有碰到无关逻辑。修缺陷时先确认旧代码能暴露问题，再跑新代码，同时检查边界、失败分支和原来就正常的行为。</p>

## 一面 · JVM 和算法

<details data-knowledge-key="java-runtime-memory">
<summary>（14）了解 Java 里的内存泄漏吗？</summary>
</details>
<p>比如一张长期存在的 Map 一直留着已经没用的对象，只要还有强引用能从根走到这些对象，GC 就收不走。排查时先看相近负载下回收后的存活量是否持续上升，再用堆快照查是谁一直持有它们。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（15）生产环境里栈占用常在 90% 以上，还经常栈溢出，怎么分析和优化？</summary>
</details>
<p>先问这个比例量的是哪个线程、用量和上限怎么算，再确认报错是不是 StackOverflowError。看异常栈里有没有反复出现的调用，递归停不下来就修终止条件，合法输入太深就考虑改成迭代。确实需要增大线程栈时，还要算线程数和可用内存。实际线程栈大小可查 JVM 的 -Xss 配置；盲目调大不能修复无限递归，GC 也不能减少合法调用深度。</p>

<details data-knowledge-key="garbage-collection">
<summary>（16）详细讲讲垃圾回收机制。</summary>
</details>
<p>追踪式 GC 从根集合沿引用找存活对象，只靠彼此引用、从根已经找不到的两个对象，也可以被回收。清扫会留下空洞，整理或复制能把存活对象放得更紧凑，但要付出搬移或额外空间的成本。具体怎样分代、哪些阶段需要暂停，还要看 JVM 和收集器。并行和并发 GC 描述不同的工作安排，并发收集仍可能有暂停；选收集器要权衡吞吐、停顿和内存。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）算法题“合并链表”（条件未记录）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先问有几条链表、输入是否有序、合并后要满足什么顺序，还能不能改原来的指针。只知道题名，没法确定是拼接还是要按某种规则归并。</p>

## 二面 · 一道 AI 编程任务

二面约 50 分钟。原记录说任务文档里有目标、约束、待做功能和交付物，没附上文档内容。作者自述当时缺少经验，把需求交给 AI 做计划并执行。以下先列任务，再列记录里举出的两组追问。

<details data-knowledge-key="function-calling">
<summary>（18）用 AI 辅助实现 Agent 工具调用的核心模块。</summary>
</details>
<p>先对照文档确定支持哪些工具、参数和返回格式。模型提出调用后，执行端核对工具名、参数和当前用户的权限，通过才执行，再用调用 ID 把结果对应回去。遇到写操作超时，先查清是否已生效，避免重试造成重复写入。</p>

<details data-knowledge-key="agent-coding">
<summary>（19）AI 两分钟就能生成一大堆文档，你要花几个小时读完吗？</summary>
</details>
<p>我会先读原任务，把必须交付的功能和限制列出来。对照这些要求找出生成文档里涉及接口、权限和异常处理的部分仔细核对，重复介绍可以略过。</p>

<details data-knowledge-key="agent-coding">
<summary>（20）还是只扫一遍？扫一遍的意义在哪里？</summary>
</details>
<p>扫读可以帮我找到需要验证的承诺。比如文档说不认识的工具会被拒绝，我就去找对应的代码和测试，再传一个不存在的工具名，确认执行端根本没被调用。</p>

<details data-knowledge-key="agent-coding">
<summary>（21）像你这样一直点确定吗？</summary>
</details>
<p>每次需要我确认时，我先看它打算改什么、会影响哪些数据、能不能撤回。超出任务范围或会产生未经授权的外部写入，就先停下来。看不明白的改动，先缩小范围再判断。</p>

## 二面 · 怎么验收 AI 的交付

<details data-knowledge-key="agent-test-pyramid">
<summary>（22）你怎么验收 AI 写的东西？</summary>
</details>
<p>我会从原需求逐条列出看得见的结果，再核对实际交付物。拿工具调用来说，可以先测参数校验，再用模拟工具检查调用次数和返回值，最后让一条完整请求跑通，核对真正改变了什么。</p>

<details data-knowledge-key="agent-test-pyramid">
<summary>（23）让 AI 自己写测试，你怎么知道它写的测试符合要求？</summary>
</details>
<p>预期得从需求里独立得出。比如规定参数无效时不准执行工具，除了看报错，还要断言调用次数为零。我会临时改坏这条校验，看测试能不能抓住，抓不住就检查用例和断言漏了什么。</p>

<details data-knowledge-key="agent-coding">
<summary>（24）你说让另一个 AI 审阅，那它的输出也要你再审一遍吗？</summary>
</details>
<p>会，我对最后的判断负责。每条会影响验收的意见，都要能定位到需求、代码和可复现的输入。能复现就修复并回归，证据不够就注明还没确认。</p>

<details data-knowledge-key="agent-coding">
<summary>（25）还是只当传话筒，在两个会话之间复制粘贴？</summary>
</details>
<p>我得自己决定哪些意见成立。比如两边对超时后能不能重试意见相反，我会查接口有没有保证重复提交只生效一次，再模拟丢回执，看最终状态和执行次数，拿结果作判断。</p>

## 面试后续

按作者自述，二面结束后的第二天得知未通过。
