### 腾讯搜狗输入法后台二至四面：AI 代码可靠性与测试

搜狗输入法后台开发秋招，二面到四面。除了 C++、操作系统和算法，面试官还问了几道 AI 相关的题，下面按二、三、四轮记录可见原问，AI 相关问题的原专业详答保留。短答是编辑教学内容，不代表候选人现场作答。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）二面：智能指针的使用场景。</summary>
<p>关联知识点待核实。</p>
</details>

C++ unique_ptr 表达独占所有权且支持移动，shared_ptr 使用共享引用计数管理生命周期，weak_ptr 不延长生命周期并可打破循环引用。避免从同一裸指针重复构造独立 shared_ptr 控制块，区分所有权与非拥有引用。

<details data-binding-status="pending_semantic_verification">
<summary>（2）二面：lambda 使用场景，与函数指针相比性能怎样？</summary>
<p>关联知识点待核实。</p>
</details>

lambda 可携带捕获状态；无捕获 lambda 可转换为匹配函数指针。若目标编译期可见，内联和优化可能消除调用成本；间接调用、类型擦除（如 std::function）、捕获大小与对象复制影响性能，函数指针或 lambda 没有无条件快者。

<details data-binding-status="pending_semantic_verification">
<summary>（3）二面：零拷贝有哪些系统调用，哪些避免用户态和内核态转换？</summary>
<p>关联知识点待核实。</p>
</details>

sendfile、splice 等可减少数据经过用户缓冲，mmap 建立映射减少额外复制；这些系统调用本身仍进入内核，不能说完全没有用户/内核态切换。调度切换、内存复制、CPU/DMA 数据路径需分别解释。

<details data-binding-status="pending_semantic_verification">
<summary>（4）二面算法：字符串大整数乘法。</summary>
<p>关联知识点待核实。</p>
</details>

按位模拟竖式，把长度 m,n 的数字乘积累加到 m+n 个位置，再从低位处理进位并去前导零；O(mn) 时间 O(m+n) 空间。是否带符号、小数和非法输入按题面确认。

<details data-knowledge-key="agent-coding">
<summary>（5）二面：如何保证 AI 写代码的输出可靠？</summary>
</details>

<p>我把 AI 当成一个写得很快、但每次都要复核的同事。动手前先把需求、相关代码和验收标准交代清楚，让它一次只改一小块；改完过三道关：编译和类型检查、能复现需求的测试、我自己逐行看 diff。三道都过才合入，哪一道失败，就把报错原样交回去让它定位，而不是笼统地让它「再试一次」。</p>

**说到这几点会加分：**

- **先定验收再动手**：让 AI 先写测试或列出验收条件，你确认后它再写实现。验收标准是你定的，不是它自己说「做完了」就算。
- **把规范沉淀成文件**：项目里放一份 `AGENTS.md` 或 `CLAUDE.md`，写清构建命令、代码风格和禁止事项，按你用的工具的规则加载，比每次口头叮嘱稳定。
- **敏感操作人来确认**：删数据、改配置、动线上环境这类改动，必须人看过再执行。

**举个例子**：让 AI 给一个缓存加过期时间。除了看它改的代码，我会要求补三条测试：过期后会重新加载；并发请求下只回源一次；下游超时时返回旧值而不是报错。这三条测过了，我才相信它真的理解了需求。

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

<details data-knowledge-key="agent-test-pyramid">
<summary>（6）二面：怎样设计测试用例？</summary>
</details>

<p>我按「输入、前置状态、预期结果」三要素来拆。先写正常路径，再补边界值（空、最大值、刚好越界）、非法输入、依赖故障（超时、返回错误）和以前出过的 bug。然后决定每条放在哪一层：纯逻辑写单元测试，和数据库、外部服务打交道的写集成测试，最关键的用户流程留几条端到端测试。底层多而快，顶层少而稳，这就是测试金字塔。</p>

**拿「批量写入接口」演示一遍：**

| 用例 | 输入 | 预期 |
| --- | --- | --- |
| 正常 | 10 条合法数据 | 全部写入，返回 10 |
| 空批次 | 0 条 | 直接返回 0，不访问数据库 |
| 边界 | 刚好上限 1000 条 / 1001 条 | 前者成功，后者整体拒绝并给出原因 |
| 非法输入 | 其中一条缺必填字段 | 按约定整体失败或跳过该条，且行为固定 |
| 依赖故障 | 数据库超时后重试 | 不会重复写入（幂等） |

最后一条最容易被问住：重试是测试设计里的高频追问，答出「要断言副作用只发生一次」会很加分。如果被测的是 Agent，还要多看两件事：它调用工具的过程对不对，以及跑完之后环境的最终状态对不对。

知识导航：[单元、集成、场景与端到端测试](../../../knowledge/llm/production/agent-test-pyramid.md)

<details data-binding-status="pending_semantic_verification">
<summary>（7）二面：平时用 Agent 遇到过什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

只描述真实故障和边界，例如工具结果未知或上下文丢失，给出复现、根因、最小修复与验证；不编造作者经历。

<details data-knowledge-key="llm-capability-boundaries">
<summary>（8）二面：AI 会不会完全取代程序员，人在哪些场景能起作用？</summary>
</details>

<p>我觉得短期内不会取代，但工作内容在变。写代码这一段 AI 已经很强，可需求本身对不对、改动有没有副作用、出了事故谁负责，这些仍然要人来判断和承担。所以程序员的价值在往上游移：把问题定义清楚、设计验收标准、审查结果并兜底。我自己用 AI 也是这样分工：让它多写，我多审。</p>

**这题没有标准答案，面试官看的是两件事**：你有没有真实使用 AI 的体会，以及你能不能讲清「人负责什么」。空谈「AI 很强」或者「AI 不行」都不加分，最好带一个自己的例子，比如「上次 AI 生成的数据导入脚本跑通了，但它没考虑重复导入，是我在审查时补上了去重和回滚」。

知识导航：[大模型的能力边界与可靠性闭环](../../../knowledge/llm/basics/llm-capability-boundaries.md)

> 题目来自候选人的面经自述，C++、操作系统和算法题原帖没有展开。参考回答和例子由 Agent Journey 整理，供备考参考。

<details data-binding-status="pending_semantic_verification">
<summary>（9）三面：C++ static 有什么作用，变量存在哪个分区、是否自动初始化？</summary>
<p>关联知识点待核实。</p>
</details>

局部 static 具有静态存储期，作用域仍局部；命名空间 static 赋予内部链接；类 static 成员属于类而非实例。静态存储期对象初始零初始化/常量初始化和必要动态初始化依标准规则；函数内非平凡静态对象首次经过定义时初始化（C++11起线程安全）。数据段/BSS/只读段由目标格式与编译链接决定，不能一概说全部在某区。

<details data-binding-status="pending_semantic_verification">
<summary>（10）三面：页表原理，虚拟地址与物理地址。</summary>
<p>关联知识点待核实。</p>
</details>

虚拟页号通过 TLB 或多级页表映射到页框号，保留页内偏移，PTE 含存在与权限等信息。硬件翻译和操作系统维护职责不同；页大小/级数依架构。

<details data-binding-status="pending_semantic_verification">
<summary>（11）三面：缺页中断时如何建立映射、物理地址如何取得、怎样定位磁盘块？</summary>
<p>关联知识点待核实。</p>
</details>

OS 根据缺页地址检查虚拟区和权限；合法缺页从空闲页或回收机制分配物理页框，匿名页按初始内容/交换信息处理，文件映射按 VMA 的文件与偏移交给页缓存/文件系统定位数据，swap 按交换条目定位。加载后填 PTE/更新 TLB，非法访问则报错；不假设所有缺页均读磁盘。

<details data-binding-status="pending_semantic_verification">
<summary>（12）三面：锁有哪些类型，互斥/自旋/读写锁能否做成可重入，自旋锁如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

互斥锁阻塞等待，自旋锁循环检查，读写锁协调读共享与写互斥；语义是否可重入由实现决定。可重入通常记录所有者及次数，普通原子 test-and-set 自旋锁并不自动可重入，释放应具正确内存序；持锁区不可做可能长期阻塞的操作。

<details data-binding-status="pending_semantic_verification">
<summary>（13）三面：两个进程共享内存能用自旋锁吗，与进程内线程有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

可以在平台支持且正确配置的情况下，把进程间锁状态置于双方可见的共享映射，并用支持进程共享的同步原语与内存序。进程各自地址空间不同，普通私有全局变量不共享；还要处理进程死亡、调度和长期抢占，避免无法恢复的自旋。

<details data-binding-status="pending_semantic_verification">
<summary>（14）三面：HTTP 各个方面、常见头字段。</summary>
<p>关联知识点待核实。</p>
</details>

HTTP 定义请求方法、状态码、表示语义、缓存、条件请求与认证；常见字段 Host/authority、Content-Type/Length、Accept、Cache-Control、ETag、If-None-Match、Authorization 和 Cookie。HTTP/1.1、2、3 的传输/多路复用不同，不改变核心应用语义；涉及敏感头不记录全值。

<details data-binding-status="pending_semantic_verification">
<summary>（15）三面算法：检查环形链表，有环输出环节点个数。</summary>
<p>关联知识点待核实。</p>
</details>

Floyd 快慢指针若相遇说明存在环；从相遇点出发沿 next 走到再次到该点，步数就是环长。无环时快指针到空，O(n)时间 O(1)空间。

<details data-binding-status="pending_semantic_verification">
<summary>（16）四面：总监主要追问实习项目细节。</summary>
<p>关联知识点待核实。</p>
</details>

原帖没有披露具体问法，保留环节，不补造项目。

<details data-binding-status="pending_semantic_verification">
<summary>（17）四面算法：两个各1亿URL文件，2GB内存，找到共同URL。</summary>
<p>关联知识点待核实。</p>
</details>

先确认URL规范化、去重与输出要求。可按稳定哈希分桶落盘，两文件相同URL必入同桶，逐桶加载较小一侧哈希集合并用完整字符串验证碰撞；若桶仍超内存递归分区或采用外部归并排序。2GB预算包括对象/表开销，不能按URL字节数直接装满；Bloom 只能预过滤不能作为精确交集。

