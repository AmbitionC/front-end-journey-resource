## 面试记录与题序

原帖题名写的是字节跳动飞书 AI 全栈秋招一面。发帖人说 8 月 8 日约面，两轮都深挖了实习项目，二面未通过。下面 17 题按记录顺序保留，原文没有逐题标注轮次。短答由编辑整理。

## 实习项目

<details data-knowledge-key="agent-resume-interview">
<summary>（1）简单介绍一下实习期间的那个项目。</summary>
</details>
<p>我会先说谁在什么场景下遇到了什么问题，再挑一个自己负责的功能，讲清输入、处理和用户最后看到的变化。效果能量化就说明比较口径，只有验收记录就说验收到了哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习期间，这条业务线的整体链路是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以跟着一次真实的用户操作讲，从哪个入口触发、客户端带什么信息、服务端从哪里取数，一直讲到页面展示。中间标清我负责哪一段，其他服务只讲对接过的输入和输出。</p>

## 请求时机

原帖第 7 题写作“正是请求”，这里按第 3 题的对照理解为“正式请求”。下面用业务预取举例，具体接口约定没有记录。

<details data-binding-status="pending_semantic_verification">
<summary>（3）正式请求和预请求有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认“预请求”指什么。如果是业务预取，它会在用户确认操作前先读可能用到的数据，正式请求则按已确认的条件取数。浏览器的跨域预检是用 OPTIONS 询问是否允许后续请求，目的不同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么要做预请求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>预取能把网络等待和用户操作重叠起来，命中时页面可以少等一次往返。要一起看首屏等待缩短了多少，以及多少预取结果根本没用上，避免白占带宽和服务端资源。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）预请求有哪些参数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先找出请求发出时已经确定的条件，比如入口、筛选项和页码，再检查登录态和权限。复用结果时还要核对账号、查询条件和数据版本，关键条件没定就先不预取。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）什么时候发起预请求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>当用户的下一步已经比较明确，必要参数也齐了，就可以提前发只读请求。比如进入一个很可能点开详情的页面时，只预取少量候选，弱网下优先让当前页加载完。限制预取并发，用户滑走或参数变化时取消失效请求，避免抢正式请求的带宽。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）什么时候发起正式请求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用户确认选择后，先按最终条件和权限检查预取结果。允许复用且还有效就直接用，条件相同的请求还在进行时也可以等它返回。没有可用结果时，再按最终参数发正式请求。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）两种请求返回的数据有什么差别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要对照接口约定看。走同一个接口、参数也一样时，字段可以相同，但两次读取的内容可能已经变化。如果预取只返回摘要，展示详情前还得把缺的字段补齐。</p>

## 客户端渲染与复用

<details data-knowledge-key="design-state">
<summary>（9）项目里的 Native、Lynx 和“开耐特”分别是什么？</summary>
</details>
<p>Native 通常指用平台原生能力实现界面，Lynx 是跨平台的界面开发框架，页面需要在宿主提供的运行环境里执行。“开耐特”只有读音线索，我会先请对方确认拼写和用途。</p>

<details data-knowledge-key="design-state">
<summary>（10）数据下发后，怎么一步步渲染到 UI 上？</summary>
</details>
<p>我会先检查响应还属于当前页面和这次查询，再把数据整理成页面需要的状态。视图收到变化后，列表把新数据绑定到对应的卡片，界面框架再按需布局和绘制。列表应使用稳定的 key，避免数据与复用视图错位。</p>

<details data-knowledge-key="design-state">
<summary>（11）什么架构能让数据变化带动 UI 刷新？</summary>
</details>
<p>比如用 MVVM，让 ViewModel 对外提供可观察的页面状态，界面订阅它。请求返回后更新状态，界面收到通知再显示新内容。页面销毁时要解除订阅，避免继续更新旧界面。</p>

<details data-knowledge-key="design-state">
<summary>（12）你的数据放内存还是磁盘？</summary>
</details>
<p>我会看进程退出后还需不需要恢复。正在输入的筛选条件可以只放内存，允许离线看的内容才按需写入磁盘。落盘还要处理过期、敏感信息保护和切换账号后的隔离。</p>

<details data-knowledge-key="design-components">
<summary>（13）RecyclerView 里首张卡片上方有圆角。它滚出屏幕后进了回收池，底部卡片如果复用了它，还会带着顶部圆角吗？</summary>
</details>
<p>有可能。回收池复用的是视图实例，如果绑定底部卡片时没改背景，首卡的圆角就可能留下来。我会让每次完整绑定都按当前卡片的位置重设四个角，该去掉的圆角明确清零。具体在 onBindViewHolder 里完整重设变化样式；差异较大的卡片可以使用不同 viewType，分开复用。</p>

<details data-knowledge-key="frontend-performance-diagnostics">
<summary>（14）搜索中间页怎么避免每输入一个字就发一次请求？</summary>
</details>
<p>输入一变就让旧结果失效，重置防抖计时器，等用户停一会儿再查。输入法还在组词时先不发。能取消的旧请求就取消，响应回来时再核对输入版本，防止旧结果覆盖新内容。</p>

## Java 线程

<details data-knowledge-key="java-thread-pool">
<summary>（15）Java 线程池有哪些参数？</summary>
</details>
<p>以 ThreadPoolExecutor 的完整构造器为例，七个参数是核心线程数、最大线程数、空闲保活时间、时间单位、工作队列、线程工厂和拒绝策略。达到核心线程数后通常先排队，排不下再尝试扩容，仍接不下就走拒绝策略。无界队列通常不会因容量满而触发扩容，maximumPoolSize 的扩容作用就很难发挥。CPU 密集和 I/O 密集任务的线程配置要分开压测。</p>

<details data-knowledge-key="java-thread-local">
<summary>（16）ThreadLocal 的原理是什么？</summary>
</details>
<p>常见的 JDK 实现里，每个线程按需创建自己的 ThreadLocalMap。get 先定位当前线程的映射，再用这个 ThreadLocal 实例作键查值。线程池会复用工作线程，所以任务结束时要在 finally 里清理自己的绑定，嵌套使用时要恢复原值。ThreadLocalMap 的键是弱引用，值仍是强引用；长期存活的线程若未清理，陈旧值可能一直留在映射里。</p>

<details data-knowledge-key="java-thread-local">
<summary>（17）ThreadLocal 怎么保证每个线程只有一个对象？</summary>
</details>
<p>它只保证同一线程对同一个 ThreadLocal 同时有一个当前值，再次 set 会替换它。一个线程能用多个 ThreadLocal，两个线程也能把同一个对象存进去，所以对象是否独享还取决于怎么创建和传递它。未 set 过时，首次 get 会通过 initialValue 或 withInitial 初始化，remove 后再 get 会重新初始化。</p>
