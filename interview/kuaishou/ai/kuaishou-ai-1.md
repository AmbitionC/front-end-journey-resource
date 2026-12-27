## 开场与 Agent 项目

快手大模型应用 Java 实习一面。标题记的是 8 月 17 日，未写年份。项目部分约半小时，接着是用 AI 写浏览器插件和反问。下面把 Kafka 的两个问题分开讲，短答是编辑整理的练习思路，项目实现和指标以实际经历为准。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说清自己平时用 Java 解决哪类问题，再选一个和这次实习相关的项目。挑出自己亲手做过的一步，讲清输入、产出和怎么判断做得好。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一下项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说谁在什么场景下有困难，原来怎么处理，为什么考虑引入 Agent。接着拿一次真实请求说明自己负责哪部分、上下游是谁、上线前怎么验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）讲一下项目里 Agent 的工作流程。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从收到任务开始讲。程序先准备目标和可用工具，模型决定下一步，程序校验后执行，再把观察结果交回模型。每轮都检查目标有没有达到，缺关键信息就请用户补充，超过预算就停。</p>

<details data-knowledge-key="agent-paradigms">
<summary>（4）Agent 开发有哪些常见范式？</summary>
</details>
<p>ReAct 是做一步看一次结果，再决定下一步。Plan-and-Execute 先拆任务，执行时可以根据反馈调整计划。还可以用 Reflection 检查并修改已有结果，用 Tool-Use 调外部能力，这几种做法能组合。状态图适合显式表达分支、循环和检查点；只有任务边界确实需要隔离且收益超过协调开销时，才考虑多个 Agent。</p>

延伸阅读：[Agent 范式](../../../knowledge/llm/agent/agent-paradigms.md) · [任务规划与动态重规划](../../../knowledge/llm/agent/agent-planning.md)

<details data-knowledge-key="agent-tool-design">
<summary>（5）Tool 怎么调用？要注意什么？</summary>
</details>
<p>模型给出工具名和参数，宿主先检查格式、业务条件和调用者权限，执行后再把结果或错误交回模型。读操作要控制超时和返回量。写操作超时可能已经生效，得先查结果，或确认支持同一幂等键重试。还应使用明确的输入 Schema，并区分暂时故障、无效参数、权限拒绝和业务冲突，不让模型把所有失败都当成可重试。</p>

延伸阅读：[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)

<details data-binding-status="pending_semantic_verification">
<summary>（6）项目里的 Tool 集成优化有什么优点？改善了什么问题，指标是怎么算出来的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先举一个优化前经常失败的任务。比如容易选错工具，就用同一批任务、模型和预算对比新旧方案。在需要调工具的任务里，看有多少比例第一次就选对了。再比较最终完成率和耗时，看少走弯路有没有真的帮到用户。另看参数一次通过率、平均调用数、P95 延迟和每个成功任务的总成本，要按任务类型分组，避免总体平均掩盖局部退化。</p>

## Redis、Kafka 与 SkillHub

<details data-binding-status="pending_semantic_verification">
<summary>（7）结合项目业务，Redis 分布式锁怎么配合 Kafka？为什么这样设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>假如多个消费者会同时改同一份资源，可以先按资源加带租期的锁，减少冲突。写入时要校验资源版本，解锁时把核对持有者标记和删除锁作为一个原子操作。租期过了旧任务仍可能写入，消息也可能重放，所以还要校验事件是否处理过。仅检查业务版本可能放过迟到的旧持有者；资源端接手时还应登记当前递增令牌，每次提交核对令牌、租期及业务版本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）Kafka 怎样保证消息消费的可靠性？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以关掉自动提交，等业务结果持久化后再提交下一条要读的位移。同一分区并行处理时，只能越过已经连续完成的那一段。处理完还没提交就宕机，消息可能再来一次，消费端得能重放。端到端可靠性还要核对生产确认与副本配置、消息持久化和消费者进度，消费端处理完成不能弥补上游已丢失的消息。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）Kafka 消费怎么做到幂等？</summary>
<p>关联知识点待核实。</p>
</details>
<p>给同一个业务事件分配稳定的 ID。比如写数据库，可以在一个事务里插入带唯一约束的处理记录并更新业务数据，发现已成功处理就跳过。若还要调外部服务，得让对方也识别这个 ID，或者先查清上次调用的结果。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（10）建 SkillHub 时怎么存 Skill？有没有做合规验证？</summary>
</details>
<p>可以按 Skill ID 和版本存说明、脚本和资源，索引里记清入口、依赖、权限和内容摘要。发布前核对来源和许可，扫描敏感信息，对高风险操作单独审核。运行时还要按调用者授权，实际做过哪些检查要有记录可查。版本应不可变，发布前隔离执行检查，运行轨迹要能还原实际版本及调用；下架不能让已运行任务失去记录。</p>

延伸阅读：[Agent Skill 的设计与版本治理](../../../knowledge/llm/agent/agent-skill-design.md) · [供应链安全](../../../knowledge/llm/production/agent-supply-chain.md)

<details data-knowledge-key="agent-benchmark">
<summary>（11）Agent 自动运营体系怎么搭的？效果怎么样，用什么 benchmark 来评估？</summary>
</details>
<p>比如做内容运营，可以把选题、生成、审核和发布拆开，发布前要有授权。评估时拿同一批留出的任务，固定权限和预算，跟原流程比验收通过率、人工修改量和成本。把事实错误和越权发布单列出来，避免平均分掩盖风险。除了离线对照，还可跟踪人工修改、重复率、发布成功和真实业务转化；验收规则由独立的评测流程维护，不能让被测 Agent 自改门槛。</p>

延伸阅读：[Agent Benchmark 的设计与解读](../../../knowledge/llm/production/agent-benchmark.md)

## 现场编程

<details data-binding-status="pending_semantic_verification">
<summary>（12）给了 mock 数据，怎么用 AI 在约 30 分钟内做一个浏览器插件，管理标签页、保存访问记录并推荐下一步去向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以让 AI 先搭出插件界面和事件监听，用 mock 数据跑通切换、关闭标签页，再把允许记录的访问事件存到本地。推荐先统计从当前页最常跳到哪里，没历史就提示数据不足。最后验证重启能读回、权限被拒时不记录，用户能清空历史。Manifest 只申请必要权限，用 storage.local 保存获准历史并限制容量；监听器重复注册和关闭后残留也要检查。</p>

## 反问

记录最后提到反问环节，没写具体问答。
