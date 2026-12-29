### 小红书 Agent 开发二面：结论正确性、安全边界与本地云端扩展

这是一轮小红书 Agent 开发二面，原记录没有明确面试日期。按原帖1–25位置记录，4—7只披露实习细节环节；遮蔽词保留。下列短答为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

以真实方向、职责和可验证结果说明。

<details data-binding-status="pending_semantic_verification">
<summary>（2）在___为什么经历两个部门？</summary>
<p>关联知识点待核实。</p>
</details>

部门名由原作者遮蔽，不恢复；按本人真实岗位安排解释。

<details data-binding-status="pending_semantic_verification">
<summary>（3）实习真实经历过Agent内部编排吗？</summary>
<p>关联知识点待核实。</p>
</details>

区分本人做过与只了解的流程，依据实际节点、依赖与状态说明。

<details data-binding-status="pending_semantic_verification">
<summary>（4）原4—7：实习相关具体细节。</summary>
<p>关联知识点待核实。</p>
</details>

原文仅记录这段题目范围，具体追问未公开，不能补四道假题。

<details data-knowledge-key="agent-evaluation">
<summary>（5）分析师Agent结论怎么确保正确？</summary>
</details>

先把“正确”拆开：事实是否有来源支持，计算是否可复现，推断是否遵守业务规则，建议是否符合当前权限和风险阈值。Agent 输出不应只有一段结论，还要带证据引用、数据时间范围、使用的方法、假设、缺失信息和置信/不确定性。确定性计算、规则校验和数据查询应由工具执行，模型负责解释和组织，不能让模型凭文本替代计算。

评测使用冻结的案例集，覆盖正确、缺数据、冲突数据和诱导性输入；分别统计事实准确、引用有效、计算一致、拒答正确和人工推翻率。高风险结论设置人工审批与可追溯审计，模型自评“我很确定”不构成验证。

延伸阅读：[Agent 评测](../../../knowledge/llm/agent/agent-evaluation.md)、[Agent Benchmark 的设计与解读](../../../knowledge/llm/production/agent-benchmark.md)。

<details data-knowledge-key="prompt-structured-output">
<summary>（6）结构化结论什么格式？</summary>
</details>

原记录没有披露作者采用的格式。作为教学方案，Schema 应服务下游动作，而非为了格式好看。为结论定义版本、必填字段、枚举、数值范围、引用 ID、证据时间和不确定状态；将面向用户的解释与机器可执行字段分开。模型输出先通过严格解析与 Schema 校验，再校验引用是否属于本次允许证据、数字是否与工具结果一致、建议是否落在策略范围内。

知识导航：[结构化输出与 JSON Schema](../../../knowledge/llm/prompt/prompt-structured-output.md)。

解析失败、缺字段或校验不通过时，应返回可修复错误并限次重试，或降级为“无法形成合格结论”；不能把近似 JSON 用宽松解析悄悄放进下游。Schema 演进采用版本化和契约测试，保证旧消费者有明确迁移路径。

延伸阅读：[工具结果校验](../../../knowledge/llm/agent/agent-tool-result-validation.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）介绍_____(实习Agent名字)整体架构。</summary>
<p>关联知识点待核实。</p>
</details>

名字和实现未公开；按真实目标、模型、工具、状态、权限、输入输出和验证讲具体链路。

<details data-binding-status="pending_semantic_verification">
<summary>（8）介绍_____从输入到结果的完整流程。</summary>
<p>关联知识点待核实。</p>
</details>

原词遮蔽不还原；按本人实际意图、数据/证据、工具调用、状态推进、验收与输出说明。

<details data-binding-status="pending_semantic_verification">
<summary>（9）为什么用OpenManus？</summary>
<p>关联知识点待核实。</p>
</details>

依据实际版本、工具/状态合同、扩展与运行环境，对照团队栈、真实任务和可控边界；不能猜原实际私有改动。

<details data-binding-status="pending_semantic_verification">
<summary>（10）为什么不用LangGraph做orchestration？</summary>
<p>关联知识点待核实。</p>
</details>

显式状态图、条件路由与检查点适合复杂可恢复流程，但框架抽象和重构成本须与现有实现、团队和目标对比；原帖未给实际选型证据。

<details data-binding-status="pending_semantic_verification">
<summary>（11）多Agent同时执行争抢哪些资源？</summary>
<p>关联知识点待核实。</p>
</details>

模型额度、线程/连接池、CPU/内存、队列、共享文件或DB记录及外部工具配额；按租户和任务有界调度，共享副作用做原子/顺序和版本控制。

<details data-binding-status="pending_semantic_verification">
<summary>（12）多Agent上下文和状态如何隔离？</summary>
<p>关联知识点待核实。</p>
</details>

每任务/角色独立工作视图、权限与作用域，消息关联任务ID和版本，公共权威状态按授权原子更新；不可直接共享整段对话或覆盖他人状态。

<details data-binding-status="pending_semantic_verification">
<summary>（13）介绍你说的这个项目。</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实需求、架构、负责内容及验证，不编。

<details data-binding-status="pending_semantic_verification">
<summary>（14）Workflow与自治Agent区别？</summary>
<p>关联知识点待核实。</p>
</details>

Workflow路径及条件较显式，可预测、易测试；自治Agent根据观察动态规划选择动作，处理不确定性但成本/失败空间更大。可以组合，权限及完成门禁不变。

<details data-knowledge-key="prompt-injection-defense">
<summary>（15）Prompt Injection诱导泄露System Prompt或绕过指令如何防范？</summary>
</details>

把用户输入、网页、文档、工具输出和其他 Agent 消息一律视为不可信数据，并在结构上与可信系统策略分隔。即使模型被诱导改变文本，也不能绕过服务端的身份、对象授权、参数校验、出站限制和审计；系统提示本身不应存放可造成实质损害的密钥或权限规则。

检索和工具结果需按权限过滤、限制大小、清理危险内容并标注来源。对读取敏感数据、外发、写入和执行命令等动作采取最小权限、显式确认和策略引擎门禁；测试集应包括直接与间接注入、数据外泄、跨租户和审批绕过。

延伸阅读：[Prompt Injection 与间接注入防御](../../../knowledge/llm/production/prompt-injection-defense.md)、[Agent 威胁建模与安全测试](../../../knowledge/llm/production/agent-security-threat-model.md)。

<details data-knowledge-key="agent-permission-model">
<summary>（16）工具调用不限制会有哪些风险？</summary>
</details>

模型可能选错工具、伪造参数、重复执行、访问超出用户范围的数据，或在被注入后执行高影响操作；无限重试还会造成成本、配额和下游资源耗尽。工具注册表应把每个能力标记为只读/有副作用、可否幂等、数据敏感级别和所需确认级别，并由服务端根据主体、资源、环境和当前任务状态做授权。

执行前展示可理解的操作摘要和影响范围；执行时使用短期凭据、幂等键、额度、超时和网络出口限制；执行后写入不可抵赖的操作日志。模型可建议动作，但不能成为最终权限裁决者。

延伸阅读：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)、[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（17）怎么避免这些风险？</summary>
<p>关联知识点待核实。</p>
</details>

服务端最小授权、输入业务校验、明确高风险审批、工具隔离、预算和结果审计，未知副作用先对账；安全边界不由提示词或模型自评决定。

<details data-binding-status="pending_semantic_verification">
<summary>（18）为什么项目不考虑多Agent？</summary>
<p>关联知识点待核实。</p>
</details>

先单Agent基线，评实际分工/隔离/并行收益与通信、成本、协调失败，必要时拆分而非追架构流行。

<details data-knowledge-key="multi-agent">
<summary>（19）多Agent拆分风险？</summary>
</details>

拆分会扩大消息边界与攻击面：一个子 Agent 的错误摘要可能污染其他人的判断，权限若沿父链无差别继承会越权，多个角色也可能重复调用工具、相互肯定错误结论或在冲突状态上做出不一致写入。更多上下文复制还会增加敏感数据暴露和成本。

因此每个角色都应有最小工具集、输入快照、数据分类和明确 owner；跨 Agent 消息使用版本化 Schema、来源/完整性验证和引用，而不是复制整段历史。共享副作用交给单一提交者，关键结论通过独立验证器或人工门禁裁决，并在评测中专门测试协作失败而非只测单 Agent 成功率。

延伸阅读：[多 Agent 消息与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)、[多智能体系统](../../../knowledge/llm/agent/multi-agent.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（20）怎么看未来AI与写程序趋势？</summary>
<p>关联知识点待核实。</p>
</details>

用可验证现有能力/局限说明观点：模型辅助发现、实现、验证，需求边界、系统约束、安全和责任仍需工程判断；不要预测为既定事实。

<details data-binding-status="pending_semantic_verification">
<summary>（21）不打算考研吗，大概何时到岗？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实计划答，不代填。

<details data-knowledge-key="agent-deployment">
<summary>（22）本地Agent与云端Agent覆盖大量设备，设计想法？</summary>
</details>

控制面统一管理身份、设备/Agent 注册、版本、策略、模型与工具目录、配额和审计；数据面按任务调度到本地或云端。含本地文件、低延迟交互或不宜外传的数据优先留在设备侧，云端承担弹性计算、协作和集中评测，但每次跨边界传输都要有用户/租户授权、最小数据集和加密传输。

设备可能离线或版本不一致，因此任务使用稳定 ID、租约、心跳、幂等命令、断点续传和状态同步协议；调度器按设备能力、网络、数据位置和风险选择执行地。云端 worker 还要做队列背压、租户隔离、限流、分区扩容和失败迁移，不能依赖“多开实例”解决状态与权限问题。

延伸阅读：[分布式 ID](../../../knowledge/backend/storage/distributed-id.md)、[Agent 服务部署、扩缩容与版本发布](../../../knowledge/llm/production/agent-deployment.md)。

## 其他环节

原作者自述答一般但约三面，未确认后续结果。

