## 面试记录与题序

阿里控股 Agent 开发一面。原文没有题号，页面按提问顺序连续编号。

问题按记录转述，短答为编辑整理，供练习时参考。

<details data-knowledge-key="agent-project-portfolio">
<summary>（1）能从技术架构讲起，重点说说你负责的部分吗？</summary>
</details>
<p>沿一条请求讲清入口、核心处理和数据落在哪里。讲到自己的模块时，说明它接收什么、交付什么，再举一个自己做过的设计决定和验证办法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你负责的这块怎么做得更通用，方便复用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拿两个真实调用方作比较，把共同的输入、输出和错误处理固定成接口，把变化的规则留给各自实现。用同一组契约测试检查两个调用方，只有一个用例时先别急着抽象。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（3）项目从评估到实施，整个过程是怎样的？</summary>
</details>
<p>先用原来的流程跑一组代表性用例，找出要解决的问题，再用同样的用例比较候选方案。实施时优先验证风险最大的一步，分阶段切换，提前定好回退条件。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（4）过程中遇到过什么问题吗？</summary>
</details>
<p>选一项真正影响进度或质量的问题，讲清哪个假设落空了。比如新旧接口对空值的理解不同，就拿同一个请求复现差异，和调用方约定行为后补回归用例。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（5）这次重构最大的技术难题是什么？</summary>
</details>
<p>可以从最难保持兼容的地方讲。比如读路径能并行比对新旧结果，写路径却可能重复扣款，就要先隔离副作用，再用历史样本核对输出和状态变化。最后说清自己取舍的依据。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（6）业务有哪些核心实体？它们之间是什么关系？</summary>
</details>
<p>先从业务动作找出需要持续识别的对象。以订单为例，一张订单有多个订单项，每项指向购买的商品，还要保留下单时的价格。再说清哪些状态必须一起变、由谁维护这些规则。</p>

## 编码与测试

<details data-knowledge-key="agent-coding">
<summary>（7）怎么看现在的 AI Coding？</summary>
</details>
<p>它适合读陌生代码、生成候选修改和补测试。需求边界含糊时，它也可能把错误假设写进代码和测试，所以要对照独立的验收条件看结果。</p>

<details data-knowledge-key="agent-coding">
<summary>（8）怎么更高效地完成复杂的编码任务？</summary>
</details>
<p>先让工具找调用点和现有测试，把任务拆成能独立检查的小改动。每步限定可改范围，审查差异并跑针对性测试，最后再做跨模块回归。是否省时要把审查和返工算进去。</p>

<details data-knowledge-key="agent-coding">
<summary>（9）日常怎么维护工程的 Harness？</summary>
</details>
<p>项目说明里写清启动方式、允许的改动和检查命令。每次编码助手失败，先查它有没有读对说明、拿到合适权限、跑对测试。把反复出错的环节变成自动检查，工具或依赖升级后用固定任务重跑。</p>

<details data-knowledge-key="agent-test-pyramid">
<summary>（10）TDD 怎么实现？</summary>
</details>
<p>先写一个验证目标行为的测试，确认它因为功能缺失而失败。用最小实现让它通过，再在测试保持通过的前提下重构。若失败只是环境没配好，就先修环境。</p>

## Agent 项目与会话

<details data-knowledge-key="agent-project-portfolio">
<summary>（11）能从整体设计和目标介绍一下 Agent 项目吗？</summary>
</details>
<p>先说用户交来的任务和成功标准，再讲流程里哪一步需要模型判断，哪一步由固定代码保证。选一次实际执行说明输入、工具结果和交付物怎样对应。</p>

<details data-knowledge-key="agent-architecture">
<summary>（12）这里的 Agent 是怎么开发的？</summary>
</details>
<p>先定义任务状态和可用工具。模型根据状态提出下一步动作，程序校验权限和参数后执行，把结果交回去。目标达成就结束，缺少关键信息或超出预算时就停下来说明。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（13）谈到会话状态上传云端，无论用扣子还是自研框架，怎么解决慢和状态丢失？</summary>
</details>
<p>先分别量排队、模型调用、工具执行和存储的耗时，找到最慢的一段。关键状态按会话和运行标识保存，更新时核对版本，持久化成功再确认。恢复时从检查点继续，已经发出的写操作先查结果，避免重复执行。缓存只用于加速，关键进度由持久化记录负责；可以把检查点和后续追加事件配合使用，恢复时验证二者版本与实际业务副作用。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（14）上下文压缩怎么做？</summary>
</details>
<p>先留下当前目标、最新限制和没完成的调用，再把旧对话提炼成决定、依据和待办。长结果只带必要字段和出处，缺信息时按权限回读。压完重点检查否定词、日期和需要确认的动作。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）原记录提到“Java 相关的理论”，接着问“相比于 Go 和 Java 来说有啥区别”？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认比较对象，是对比 Go 和 Java，还是把另一项机制与两者对照。比如对方想了解并发，就用同一批请求比较任务怎么调度、怎么取消、怎么限制资源占用。原记录没写明具体比较维度。</p>
