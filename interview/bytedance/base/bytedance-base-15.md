## 面试记录与题序

字节跳动一面。记录发表于 2026 年 7 月，没有写正式岗位名或面试日期。开场先问实习时间，接着聊项目和基础知识。原文没有编号，下面按交谈顺序整理。短答是编辑提供的练习思路。

## 实习和项目

<details data-binding-status="pending_semantic_verification">
<summary>（1）能长期实习吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说能不能保证一段连续的时间，再给出已经确定的到岗日、每周能来几天、最晚能做到什么时候。课表或者考试还没定的部分，说明什么时候能确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）这些项目都是练手项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把个人练习、有人试用和实际在用的项目分开讲。哪怕只做过练习，也能说清自己解决了什么问题、用什么样例验收、还有哪些情况没处理。用过多少次、服务过多少人，只报有记录的数字。同时要说明这个问题为什么需要 Agent 自主选择或调整步骤，而不是用固定的确定性工作流就能完成。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目为什么要加缓存？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看是不是同一批数据被反复查询，回源又慢又贵。如果业务能接受短暂旧值，就可以缓存这些热点数据。做完后比较相同流量下的响应时间和数据库读量，还要看缓存失效那一刻数据库扛不扛得住。缓存上线前要明确键、TTL、容量和失效策略，才能解释回源压力与旧数据窗口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）布隆过滤器（只记下了考点）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>它用多个哈希函数把一个键映射到几个位置。检查时只要有一位没置上，就能排除这个键，前提是该收录的键都已正确写入。各位都置上也可能是别的键碰巧占了，仍要查真实数据。新增记录还没同步时，别用过滤结果直接拒绝请求。普通布隆过滤器可能有假阳性，不能替代权威查询，通常也不能直接删除已有元素；需要删除时评估计数型结构或重建。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）数据不一致的问题怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>接着缓存来讲，我会先确认业务能容忍多久的旧数据。常用做法是写库提交后删缓存，删除失败就可靠重试。要防止旧查询晚到又把旧值填回来，可以在回填时原子校验版本，或让关键读取直接查权威数据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）做 Agent 项目时遇到的最大困难是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一个能复现的失败来讲。比如工具超时了，系统却不知道操作有没有成功，我会说明怎样靠操作编号查回执，什么时候能安全重试。再说自己验证了哪些失败路径，还有哪些情形需要人处理。</p>

## Skill、MCP 与编程 Agent

<details data-binding-status="pending_semantic_verification">
<summary>（7）了解现在 Agent 的主流技术吗？比如 Skill 加载和 MCP 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿整理报表来说，宿主可以先看 Skill 的简介，任务匹配时再把步骤和验收要求加载进来。要查外部数据，应用可以按 MCP 协议发现并调用数据工具。一个流程里两者能一起用，能读到说明也不表示有权查数据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）现在做的项目有可能迁移到 Skill 架构上吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看哪些步骤可以写成能复用的说明。比如判断何时查数据、怎样核对结果，可以先整理成 Skill。真正的鉴权、写入和防重复仍留给服务端，再用同一批任务比较迁移前后有没有漏步骤。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）像 Claude、OpenCrowd 这样的编程 Agent，能直接替代你的项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认这两个名称具体指什么工具和版本，再拿项目的一项真实任务做对照。能生成代码只覆盖一部分工作，还要看能否在同样的权限下访问业务数据、执行操作并给出可验收的结果。缺哪一环，就说清还要自己维护什么。</p>

## Java 与网络

<details data-binding-status="pending_semantic_verification">
<summary>（10）Spring 里的 IoC 和 AOP 分别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>IoC 是把对象的创建和依赖装配交给容器，比如通过构造器把仓库对象传给业务服务。AOP 把多个方法都要做的事务处理、日志等抽出来，按规则在调用前后执行。用 Spring 代理做事务时，类内部直接调用自己的方法可能绕过代理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Override 和 Overload 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Override 是子类重写可继承、可覆盖的实例方法，运行时按实际对象选择实现。Overload 是同名方法的参数列表不同，编译器根据调用时能看到的类型选签名。只改返回类型不能构成重载。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）浏览器打开一个页面会用到哪些网络协议？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果要联网取 HTTPS 页面，通常先用 DNS 找地址。HTTP/1.1 和 HTTP/2 常走 TCP 加 TLS，HTTP/3 走基于 UDP 的 QUIC，把 TLS 握手集成在里面。已有连接可以复用，命中本地缓存时甚至可能不用发请求。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）域名怎么解析成 IP？这个过程涉及哪些协议？</summary>
<p>关联知识点待核实。</p>
</details>
<p>本地缓存没有可用结果时，通常把问题交给递归 DNS 服务器。它也没缓存时，可以从根、顶级域一路查到权威服务器，遇到别名就继续解析，最终取到 IPv4 或 IPv6 地址。传统 DNS 常用 UDP，响应被截断可以改走 TCP，也有通过 HTTPS 查询的方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）进程和线程有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>进程通常有独立的虚拟地址空间，是资源隔离的边界。一个进程里的线程共享堆和打开的文件，各自保留栈和执行位置。线程协作方便，但同时改同一份数据时要考虑同步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）在 Java 里，进程和线程分别对应什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>通常启动一次 Java 应用，就有一个运行 JVM 的操作系统进程，里面可以跑很多 Java 线程。平台线程通常对应一个系统线程。虚拟线程则由运行时调度到承载它的平台线程上，两者数量可以不一样。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）什么是幻读？什么时候会发生？能说说具体操作过程吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如在读已提交隔离级别下，事务甲查了一次金额超过一百的订单。事务乙插入一笔符合条件的订单并提交，甲用相同条件再查时多出一行，这就是幻读的例子。若两次都是读取同一快照的普通查询，就看不到乙这次提交的新行。以 InnoDB 为例，普通一致性读与加锁范围读是不同机制；在可重复读下，多次普通一致性读一般复用事务中首次一致性读建立的快照；适当的范围锁还能约束符合条件的新插入，不能把所有读写场景都说成同一规则。</p>

## 只留下题型的三项

以下三项没有完整题面。短答只说明还缺什么条件，以及拿到完整题面后可以怎样检查。

<details data-binding-status="pending_semantic_verification">
<summary>（17）索引创建题（题面待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拿到表结构、数据分布和要优化的查询，再看哪些列用来过滤、哪些列用来排序。缺这些信息，连索引该建在哪几列、列的先后顺序都没法确定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）判断一条 SQL 查询的返回结果（语句与数据待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>要有原 SQL 和各表的输入行，才能推导结果。有连接时可以先列出匹配到的行，再按语句处理过滤和分组，单独检查重复值和空值。没有明确排序条件，也不能认定固定的返回顺序。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）手写编程题（题面待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认输入和输出各是什么、数据规模多大，再拿一个小样例走一遍。记录只说没在熟悉的题单里见过，无法由此推出是哪道题或该用什么算法。</p>

## 后续记录

记录者说，约半小时后收到了二面邀约，得到的反馈是沟通和基础表现不错，手写题没写出来，还需要多练。

## 补充阅读（按页面题号）

- 第 3 题的补充阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。
- 第 7 题的补充阅读：[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)、[MCP / A2A 协议](../../../knowledge/llm/agent/mcp-protocol.md)。
- 第 13 题的补充阅读：[DNS 解析、缓存与容灾](../../../knowledge/network/others/dns-analysis.md)。
