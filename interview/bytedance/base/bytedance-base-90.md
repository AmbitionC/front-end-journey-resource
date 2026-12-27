## 自我介绍和求职情况

字节跳动火山引擎后端秋招一面，标题标注 2026 年 10 月。原文按聊天顺序记述，下面的序号方便复习。短答是编辑整理的练习思路，个人去向和项目选择都要按实际情况回答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说最熟悉的后端工作，再用一个真实项目说明自己解决了什么问题、做了哪些判断。最后挑一项和岗位有关的能力，说清是怎么验证的。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）还在腾讯吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按面试当天的情况说明还在岗还是已经结束。如果正在交接，就把已经确定的结束时间和还在协商的安排分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）对工作地点有要求吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说能接受的城市，再区分个人偏好和必须满足的条件。如果需要搬家，可以说明确定地点后需要多长时间到岗。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）有实习转正吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说明目前到了哪一步，比如有没有参加考核、是否收到明确结果。只有口头沟通时，就说清还在沟通，别把意向说成正式录用。</p>

## 领域驱动设计

<details data-knowledge-key="ddd-domain-modeling">
<summary>（5）讲讲你对 DDD 的理解。</summary>
</details>
<p>领域驱动设计先和业务方弄清楚概念和规则在哪个范围内成立，再把它们写进模型。比如订单只能在某些状态下取消，可以让订单自己判断能不能取消，避免每个接口各写一套规则。限界上下文规定术语与规则的适用边界；实体有身份，值对象按属性表达值，聚合负责在一致性边界内守住不变量。是否引入复杂模型取决于业务，不能只改类名。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（6）业务域具体怎么划分？能举个例子吗？</summary>
</details>
<p>先看团队各自负责哪些业务决策，哪些规则必须一起满足，再找同一个词在不同场景里的含义差异。比如下单要确定成交价，支付要确认钱有没有收到。两边可以通过订单号和约定好的事件协作，分别维护各自的状态。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（7）架构是什么样的？</summary>
</details>
<p>沿着前面的 DDD 话题，可以拿下单来讲。应用层负责组织一次请求和事务，领域层计算价格、校验能不能下单，基础设施层实现存储和外部调用。实际项目里哪些模块放在一起，要看业务边界和一致性要求。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（8）关系表应该怎么划分，比如用户和订单的关系怎么存？</summary>
</details>
<p>先确认一个订单能属于几个用户。如果一个用户有多笔订单、每笔订单只有一个下单人，在订单表存用户 ID 就够了。多个用户能以不同角色关联同一订单时，可以另建关联表，存用户 ID、订单 ID 和角色。表之间有关联不代表用户与全部订单应该放进同一聚合；跨上下文更新还要确定各自的事务边界、状态所有者及一致性合同。</p>

## Agent 与 Eino

<details data-knowledge-key="multi-agent">
<summary>（9）讲讲多 Agent 框架。</summary>
</details>
<p>一种做法是让主 Agent 分派任务，子 Agent 各自在自己的上下文里查证，按约定交回结论和证据。主 Agent 再核对数据口径、处理冲突。如果只是并行查两份资料，一个 Agent 同时调工具往往就够了。还要约定输入输出 Schema、共享状态所有者、预算和退出条件，用同一任务与单 Agent 基线验证额外复杂度是否值得。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（10）设计 Agent 时要注意什么？</summary>
</details>
<p>先说清任务怎样才算完成，哪些工具可以用。每轮让模型提出动作，由程序校验参数和权限，再把结果交回去。写操作超时要防重复，步数或费用超限时要能停下，并说清还有什么没完成。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（11）讲讲 Eino 框架。</summary>
</details>
<p>Eino 是用 Go 构建大模型应用的框架。它把模型、检索和工具做成可组合的组件，再用 Chain 或 Graph 把这些组件连起来。像谁能调工具、怎样算任务完成，仍要由应用来定。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（12）Eino 有哪些核心组件？</summary>
</details>
<p>比如做知识问答，Retriever 取相关文档，ChatTemplate 把材料和问题组织成消息，ChatModel 生成回答。需要查业务系统时，可以用 Tool 描述操作，再由 ToolsNode 组织执行。构建检索数据还可用 Loader/Transformer、Embedding 和 Indexer；自定义计算可封装为 Lambda。这些是能力组件，并非必须固定串成一个流程。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（13）Chain 和 Graph 两种范式有什么区别？</summary>
</details>
<p>Chain 写起来像按步骤往后接，也能分支和并行，但不支持环。Graph 直接描述节点和边，可以把工具执行结果送回模型，让它反复决定下一步。这时要设好退出条件，避免一直跑。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）你们项目里用的是哪一种？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按实际用法说出选型，再画出最关键的一条执行路径。比如检索完直接生成，用 Chain 就能表达。如果工具结果要回到模型继续决策，就讲清 Graph 的回边、终止条件和最大步数。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（15）了解 Eino 的哪些钩子函数？</summary>
</details>
<p>常规调用有 OnStart、OnEnd 和 OnError，流式输入和输出还有 OnStartWithStreamInput、OnEndWithStreamOutput。拿到输出流时内容可能还没读完，后续读流出错得在读取端处理。回调拿到的流副本也要按约定关闭。</p>

## 实习项目、语言与算法

原文在这里注明，实习 Agent 项目聊了大约 10 分钟，没再列出其他具体问题。

<details data-binding-status="pending_semantic_verification">
<summary>（16）对开发语言有哪些了解？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选平时用得最多的一门，从亲手排查过的问题说起。比如遇到并发更新丢失，就讲这门语言怎样共享数据、提供哪些同步手段、怎么用测试确认修复有效。</p>

<details data-knowledge-key="algorithm-heap">
<summary>（17）找到第 k 大的数，要求自己实现堆。</summary>
</details>
<p>先确认重复值是否分别占位。假设分别计数且 k 在 1 到元素总数之间，用数组维护最多 k 个数的小顶堆，没满就从末尾插入并上浮。满了只把大于堆顶的数换到根，再和较小的孩子交换下沉到合适位置。最后堆顶就是第 k 大。数组中下标 i 的孩子在 2i+1、2i+2（从0开始）；k≥2 时扫描时间 O(n log k)、额外空间 O(k)，k=1 直接线性求最大值。</p>

## 内存泄漏

<details data-knowledge-key="garbage-collection">
<summary>（18）遇到内存泄漏怎么解决？</summary>
</details>
<p>先找能反复触发增长的操作。以有垃圾回收的程序为例，对比回收后的堆快照，看哪些不用的对象还活着，沿引用链找到持有者。比如监听器没注销就补上清理，缓存一直增长就限制容量和过期时间。</p>

<details data-knowledge-key="garbage-collection">
<summary>（19）修完以后怎么复测？</summary>
</details>
<p>用同样的数据和并发量，预热后重复刚才的操作，比较修复前后每轮回收后的存活量。再看原来那条引用链是否消失、对象数是否趋稳，同时检查功能有没有受清理影响。只看到一次内存下降还不够。</p>

## 反问

记录里只写了反问环节，没有留下具体内容。
