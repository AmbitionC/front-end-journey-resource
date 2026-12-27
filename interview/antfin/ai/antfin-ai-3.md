## 面试记录与题序

蚂蚁后端 AI 开发实习一面。记录者提到当时还没有后续消息。原第 1 项有两问，在这里分列为第 1、2 题，原第 2 至 14 项依次对应页面第 3 至 15 题。短答是编辑整理的练习思路。

## Agent、RAG 与工具接入

<details data-binding-status="pending_semantic_verification">
<summary>（1）你对 Agent 了解多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Agent 围绕一个目标，根据当前信息选动作，看到结果再决定下一步。比如查订单没找到时，它可能先请用户核对单号。工具能做什么、哪些操作要确认、最多试几次，都得由运行它的程序管住。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）了解 RAG 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>RAG 是检索增强生成。先从有权限访问的资料里找相关段落，再把问题和证据一起给模型，让答案能指回原文。检索漏了关键条件，模型也可能答错，所以要分别查有没有找到、有没有用对。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（3）Skill 和 MCP 有什么区别？</summary>
</details>
<p>Skill 说明一类任务怎么做、用哪些资料、怎样验收。MCP 约定应用怎样发现和调用外部工具、读取资源。比如一份核对报表的 Skill 可以要求查询订单，查询工具通过 MCP 接入，能查哪些订单还得由服务端校验。</p>

延伸阅读：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)、[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)。

## Redis 与并发控制

<details data-knowledge-key="redis-distributed-lock">
<summary>（4）怎么用 Redis 实现分布式锁？</summary>
</details>
<p>给同一资源用同一个锁键，每次申请生成唯一令牌，用 SET key token NX PX ttl 一次完成占锁和设置毫秒级租期。续期和释放都要原子地核对持有者。租期过了旧任务仍可能运行，重要写操作还要让资源端按版本或递增令牌拒绝过期写入。单靠业务版本可能放过迟到的旧持有者；资源端接手时登记新的递增令牌，提交要核对令牌、有效租期和业务版本。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（5）这里为什么必须用 Lua？不用 Lua 会有什么问题？</summary>
</details>
<p>以解锁为例，关键是核对令牌和删除要原子完成，Lua 只是一个办法。分开执行 GET 和 DEL 时，旧锁可能在两步之间到期，别人拿到新锁后就会被误删。脚本能在同一 Redis 实例里避免这次穿插，却拦不住旧任务继续写数据库。此外，实例内部命令原子性并不等同于主从故障转移时的复制一致性。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（6）你实现的分布式锁是乐观锁还是悲观锁？</summary>
</details>
<p>按刚才先拿到互斥租约再操作的做法，属于悲观协调，拿不到就要等待或退出。租约有期限，进程暂停太久仍可能跟新持有者重叠。乐观做法则允许先读，到提交时再检查版本有没有变。</p>

延伸阅读：[Redis 分布式锁：租约、续期与故障边界](../../../knowledge/backend/database/redis-distributed-lock.md)。

<details data-knowledge-key="redis-distributed-lock">
<summary>（7）CAS 实现的乐观锁有哪些局限？什么场景有风险？</summary>
</details>
<p>热点上很多线程一起改，反复比较失败会耗掉大量 CPU，需要限制重试或退避。如果只比较值，A 变成 B 又变回 A 就看不出中间改过，这时可以把持续递增的版本一起比较。多个账户的余额还要同时满足约束时，单个位置的 CAS 不够。</p>

<details data-knowledge-key="redis-cache">
<summary>（8）用 Redis 给 MySQL 做缓存，你会怎么更新？</summary>
</details>
<p>允许短暂不一致时，我会先查缓存，未命中再读库回填。写入先提交 MySQL，再删缓存，删除失败要能重试。即使删成功，较早读到旧值的请求也可能晚一步回填，关键读可以直接查主库，或在回填时用可靠的版本信息挡住旧数据。删除失败的补偿还要配合合理 TTL，TTL 只能限制陈旧窗口，本身无法保证跨系统强一致。</p>

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

## 浏览器与 Linux

<details data-binding-status="pending_semantic_verification">
<summary>（9）从在浏览器输入 URL 到页面完全展示，中间发生了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以首次访问普通 HTTPS 页面为例，浏览器解析地址、查域名、建立安全连接，再发请求拿到页面。它边读 HTML 边建 DOM 并加载样式、脚本和图片，算出样式与布局后绘制、合成。脚本和异步数据还会改变画面，首屏可见、加载事件触发和业务内容齐全可能在不同时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）Linux 下常用的环境变量有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>PATH 决定查找外部命令时搜索哪些目录，HOME 指向用户主目录，LANG 提供默认的语言和地区设置。排查脚本时我会看实际进程拿到了哪些变量，交互终端和服务启动环境可能不同。Shell 里新建的普通变量要导出，子进程才能从环境里读到。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Shell 脚本里怎么判断上一条命令执行成功了没有？</summary>
<p>关联知识点待核实。</p>
</details>
<p>上一条命令刚结束就用 rc=$? 保存退出状态，通常 0 表示成功，非 0 的具体含义要看命令。只关心成败时，直接把命令放进 if 条件更稳妥。Bash 默认取管道最后一项的状态，要捕捉前面的失败可以开启 pipefail。</p>

## 短链系统和手写代码

<details data-binding-status="pending_semantic_verification">
<summary>（12）设计一个短链系统。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认链接能不能改、多久过期和预计访问量。创建时校验目标地址，生成短码，用数据库唯一约束防碰撞，冲突就换码重试。访问时按短码查目标，核对封禁和过期状态，可变链接可以用 302 跳转并明确限制缓存时间。长期固定且允许缓存的映射可以考虑 301，还应校验恶意目标地址和风控规则；可变映射须保证封禁与改址及时生效。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）这个短链系统的性能瓶颈在读还是写？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看流量怎么来。一个热门短链被大量点击时，先看跳转延迟、缓存命中率和热点分布。批量建链时则看发号和落库耗时，如果每次跳转还同步写统计，读请求也可能被写入拖慢。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）那你会怎么优化短链系统的性能？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果瓶颈在热门跳转，就缓存短码映射、合并并发回源，同时让封禁和改址能及时生效。创建端若卡在逐条写入，可以试批量落库，保留唯一性检查。统计允许延迟时可以异步处理，再用同样的流量对比尾延迟和错误率。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）手写代码判断链表里有没有环。有环的话，怎么找到环的入口节点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>两个指针从头出发，慢的每次走一步，快的走两步。快指针或它的下一节点为空就没有环，走过以后两个指针指向同一节点就有环。相遇后把一个指针放回表头，先比较再一起每次走一步，第一次重合的节点就是入口。时间 O(n)，额外空间 O(1)。若头到环入口距离为 a，入口到首次相遇为 b，环长为 c，则相遇时快慢指针的路程差 a+b 为 c 的整数倍，所以 a 与从相遇处再走到入口的距离在模 c 意义下相同。</p>
