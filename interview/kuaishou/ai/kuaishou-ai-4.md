## 自我介绍和第一个项目

快手商业化效果营销一面，约 40 分钟。面试从自我介绍开始，接着聊弹幕和 Agent 两个项目，最后手写最长公共子序列。原文没记面试日期和具体岗位。以下短答是编辑练习，项目做法只作举例。

<details data-binding-status="pending_semantic_verification">
<summary>（1）做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己主要做哪类开发，再选一个亲手完成的功能，交代服务谁、自己负责哪一步。最后提一个做过取舍的地方，方便接着聊项目。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一下第一个项目的背景和亮点。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户看弹幕时遇到了什么问题，再选一个自己解决过的难点。比如想缩短发送到显示的时间，就讲原来慢在哪里、改了哪一段、用什么方法比较前后延迟。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）弹幕功能的流程是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从用户发出一条弹幕讲起。服务端确认身份、检查内容和发送频率，再按房间把消息送到相应连接，客户端收到后排队展示。如果还要支持回放，就得另存消息和播放位置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）Netty 底层是怎么工作的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以常见的 NIO 实现为例，连接封装成 Channel，注册到一个 EventLoop 上。事件循环通过选择器监听一批连接，读到数据后交给 Pipeline 里的处理器依次解码、处理。耗时的阻塞操作要移出去，否则同一线程上的其他连接也得等。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）弹幕怎么广播？</summary>
<p>关联知识点待核实。</p>
</details>
<p>单机可以按房间维护连接集合，收到弹幕后只往该房间的连接异步写。房间跨机器时，先把弹幕送到有这个房间用户的节点，各节点再发给本地连接。还得给慢连接限定积压量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）弹幕的数据结构是什么样的？为什么这样设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果问的是单条消息，可以用房间 ID 决定发到哪里，消息 ID 用来去重，正文和类型给客户端展示。如果要求房间内统一排序，可以再带服务端分配的房间序号，避免依赖各台手机的时钟。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）弹幕量太大怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看压力来自发送人数，还是一条消息要发给太多观众。前者可以按用户限频，后者可以把热门房间的观众分到多个节点上并批量发送。队列要有上限，只有允许少展示的内容才做采样或合并。</p>

<details data-knowledge-key="redis-cache">
<summary>（8）布隆过滤器的底层原理是什么？</summary>
</details>
<p>插入一个元素时，用多个哈希结果把位图上的几个位置设为 1。按同样的规则查询，标准位图里只要有一位是 0，就可以排除这个元素。全部是 1 也可能是其他元素碰巧把这些位填满了。要据此拦请求，得先确保合法数据都已同步，而且没有误清位。标准布隆过滤器不能直接清除某个元素对应的位，因为其他元素可能共用这些位置；需要删除时可评估计数布隆过滤器或重建。</p>

延伸阅读：[Redis 缓存策略与布隆过滤器](../../../knowledge/backend/database/redis-cache.md)

<details data-knowledge-key="redis-cache">
<summary>（9）布隆过滤器的参数了解过吗？</summary>
</details>
<p>先估计要放多少个不同元素、能接受多高的误报率，再定总位数和每个元素要查的哈希位置数。位图大小不变时，数据放得越多，越容易误报。哈希次数过多也会让位图更快变满，还增加每次查询的开销。</p>

<details data-knowledge-key="rate-limit-circuit">
<summary>（10）为什么用 Lua 脚本限流？不用可以吗？</summary>
</details>
<p>比如 Redis 里只剩一个名额，两个请求分开读再写，可能都以为自己能过。短 Lua 脚本能把检查和扣减放在一次执行里，其他请求插不进来。也可以用网关提供的原子限流器，关键是并发时不能多发名额。</p>

延伸阅读：[接口限流、熔断与降级](../../../knowledge/backend/auth/rate-limit-circuit.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）Canal 用来做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>常见用法是模拟 MySQL 的复制客户端，读取 binlog，把数据变化交给下游，比如通知搜索服务更新索引。同步有延迟，重放也可能重复送达，所以消费端得能去重，旧版本不能盖过新版本。还要持久保存消费位点并处理表结构变化；捕获到变更不等于下游已经正确提交，确认进度应与业务恢复合同配合。</p>

## 第二个项目

<details data-binding-status="pending_semantic_verification">
<summary>（12）介绍一下第二个项目的背景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说用户以前要手动完成哪些步骤，再指出哪一步需要根据中间结果做判断。这样就能解释为什么考虑用 Agent，也能交代哪些步骤仍由程序按固定规则处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）这个项目用了哪些技术栈？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按一次请求经过的顺序讲，分别说模型从哪里调用、谁调度工具、状态存在哪里。每层只讲实际用过的组件，再选一个说明为什么适合当时的约束。</p>

<details data-knowledge-key="agent-run-loop">
<summary>（14）讲一下 Agent 的整个流程。</summary>
</details>
<p>先读目标和当前进度，让模型决定直接回答还是调用工具。执行器检查权限和参数，拿到结果后更新状态，再看任务有没有达到验收条件。还没完成就继续，连续没有进展或预算耗尽时就停下来说明原因。</p>

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md) · [多智能体系统](../../../knowledge/llm/agent/multi-agent.md)

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（15）子 Agent 之间是怎么交流的？</summary>
</details>
<p>可以通过调度器传结构化消息，带上任务编号、输入、要做的事和结果放在哪里。接收方用消息编号去重，处理结束后再回传状态和结果。收件回执只能说明消息已到，任务是否完成还得看执行结果。跨 Agent 消息还可以带关联 ID、Schema 和计划版本，避免迟到的旧结果被当成本次任务的新结果。</p>

延伸阅读：[多 Agent 消息协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（16）用一个全局共享状态时，某个 Agent 依赖另一个 Agent 的输出怎么办？</summary>
</details>
<p>比如 B 要用 A 的结果，就让 B 先等。A 把本轮结果和版本一起写好，通过校验后再标为就绪，调度器这时才启动 B。旧轮次的结果迟到了要拒绝，A 失败或超时也要明确重试还是停下。</p>

## 手写题

两个项目之后直接进入手写，原文说没有单独的基础知识问答。

<details data-knowledge-key="algorithm-loop">
<summary>（17）手写最长公共子序列（仅记题名）。</summary>
</details>
<p>先确认要长度还是具体序列。以两个序列为例，用一张表记两边从各位置往后能匹配的最大长度，任一边为空就记 0。当前元素相同就一起往后走并加 1，不同就分别试跳过一边，取较大值。要输出序列，再沿表走一遍，收集匹配到的元素。设两个序列长度分别为 m 和 n，时间和二维表空间都是 O(mn)；只求长度时可用滚动数组压缩空间。</p>

延伸阅读：[递归、动态规划与 Memoization](../../../knowledge/data-structure/algorithm/algorithm-loop.md)

## 后续更新

原文后来补充，这次面试没有通过。
