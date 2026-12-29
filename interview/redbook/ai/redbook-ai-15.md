公司：小红书；方向：AI Agent 算法；来源自述为一面，未明确面试日期与部门。按原帖21个编号问组记录。以下判定策略、状态模型与例子均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原文无具体追问，不补题。

<details data-binding-status="pending_semantic_verification">
<summary>（2）产品研发中个人角色、完成哪些任务？</summary>
<p>关联知识点待核实。</p>
</details>

按实际职责、边界、贡献及验证说明，不编经历。

<details data-binding-status="pending_semantic_verification">
<summary>（3）平台Multi-Agent架构怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

根据真实任务依赖决定角色、通信与状态拓扑；独立任务可并行，协调者校验结果、权限和计划版本，原项目无实际图。

<details data-binding-status="pending_semantic_verification">
<summary>（4）介绍Deep Research与推理能力。</summary>
<p>关联知识点待核实。</p>
</details>

按目标分解证据问题、提出查询、检索来源、验证相关性/冲突、迭代补缺和总结；推理结果需对应引用与证据，不能仅靠长文本或模型自信。

<details data-knowledge-key="agent-run-loop">
<summary>（5）Deep Research多轮检索到何时停止？用什么判断？</summary>
</details>

把“证据足够可以完成”和“应停止继续消耗资源”分别判断：前者核对问题覆盖、关键声明支持与未决冲突，后者看连续无新证据、重复动作和时间、费用、轮次预算。达到预算只能说明需要停止或交付带缺口的结果，不能伪装为研究已经完成；具体阈值要用目标任务与人工判断校准。

原记录没有保留所说三类判断的具体内容，下面是一种教学设计。每轮保存尚未回答的子问题、已接受证据与来源版本、未决冲突、最近动作和剩余预算。新检索只有带来新证据或解决未决项才算进展，换个问法重复得到同一批页面不自动算进展。

例如已经能支持报告的大部分结论，但一个关键数字仍来自过期资料，不能仅因检索轮数足够就完成。可在剩余预算内改查权威数据，或明确交付“这一项未确认”的部分结果。相反，分页检索的 cursor 在推进时，即使工具名相同，也不应误判为死循环。

[OpenAI 的运行循环说明](https://developers.openai.com/api/docs/guides/agents/running-agents)区分最终输出、继续工具调用、转交和暂停；应用仍需定义自己的证据验收条件。无进展阈值、引用覆盖目标与预算应在标注任务上比较成功率、漏项、延迟与成本，不存在所有研究任务通用的“查三轮就够”。

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）三类判断的阈值怎样设置？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开实际三类定义；区分质量/覆盖、进展和预算，基于标注样本或人工验收校准，连续无新证据、硬预算耗尽不等于完成。不能编固定阈值。

<details data-binding-status="pending_semantic_verification">
<summary>（7）上下文怎么管理？</summary>
<p>关联知识点待核实。</p>
</details>

按目标、约束、当前工作状态与可信证据分层，版本化按需检索和压缩，保来源和未完成动作，原始状态独立。

<details data-binding-status="pending_semantic_verification">
<summary>（8）上下文共享哪些信息？</summary>
<p>关联知识点待核实。</p>
</details>

共享必要任务目标、经验证公共事实、依赖结果及状态版本；私有历史、密钥和不必要数据不共享，跨角色/租户校验权限。

<details data-binding-status="pending_semantic_verification">
<summary>（9）当前Agent是不是多Agent，具体怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

按真实角色、路由/编排、输入输出和任务依赖解释，原文未给配置，不推断。

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（10）多Agent协同通过什么机制？</summary>
</details>

共享目标、约束、已确认事实、任务状态和证据引用，为每项数据规定写入者与版本；各 Agent 的临时工作上下文按需独立。消息带任务、调用和关联身份，接收与业务完成分开，重复或迟到结果经幂等、版本和状态校验后再合并。把聊天记录都放进一个共享数组，并不能自动解决并发和恢复。

教学设计中，协调器把“比较两家产品”的子任务分给两个 worker，保存 task_id、输入版本、状态和证据引用；结果先作为候选回传。协调器核对是否对应当前任务版本，再写权威状态。进度消息可以重复到达，旧 worker 的迟到结果不能把新任务覆盖回旧状态。

[LangGraph 状态文档](https://docs.langchain.com/oss/python/langgraph/graph-api)用字段更新与 reducer 说明替换和合并的区别；追加列表不是所有业务字段都适用的合并规则。[RabbitMQ 的确认语义](https://www.rabbitmq.com/docs/confirms)也区分消息投递确认与消费端确认，它们不能单独证明业务子任务已完成。

一种实现是权威数据库保存任务状态和版本，队列承载命令/事件，较大的文档留在受控存储并通过引用共享；也可以采用其他满足同一合同的存储组合。权限范围、租户、证据时效与恢复位置要随任务保存。原帖没有数据库或消息协议，不能把这套教学组合说成作者的架构。

延伸阅读：[多智能体消息、协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）状态及Agent同步数据存哪里？</summary>
<p>关联知识点待核实。</p>
</details>

同运行内状态、跨进程持久任务账及共享事实分别考虑；持久化记录任务ID、版本、状态和来源，异步同步失败/迟到可重试并核权威，原帖未给数据库。

<details data-binding-status="pending_semantic_verification">
<summary>（12）内部员工平台需要这么复杂的架构吗？</summary>
<p>关联知识点待核实。</p>
</details>

以真实任务量、权限隔离、独立分工与恢复需求判断；先单Agent/固定工作流基线，只有测出收益超过额外成本才拆多Agent。

<details data-binding-status="pending_semantic_verification">
<summary>（13）AI平台怎么部署？</summary>
<p>关联知识点待核实。</p>
</details>

按实际环境、工具隔离、队列、状态持久化、容量、日志和发布回退说明；原文没有架构参数。

<details data-binding-status="pending_semantic_verification">
<summary>（14）实际使用哪家模型？</summary>
<p>关联知识点待核实。</p>
</details>

原文未披露具体模型，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（15）会根据问题切换模型吗？</summary>
<p>关联知识点待核实。</p>
</details>

按能力/任务风险、结构输出与工具合同、延迟及预算路由，低风险简单可小模型，难例升级；同任务评估不同模型质量，失败不能越权降级。

<details data-binding-status="pending_semantic_verification">
<summary>（16）怎样判断问题简单或复杂？</summary>
<p>关联知识点待核实。</p>
</details>

用依赖步骤、所需证据/领域、风险与不确定性作为可观测条件，低置信或估计失败升级；通过样本标注与失败切片校准而非只看字数。

<details data-binding-status="pending_semantic_verification">
<summary>（17）意图识别用什么模型实现？</summary>
<p>关联知识点待核实。</p>
</details>

实际模型未披露。可用规则、分类器与LLM组合，按候选覆盖、低置信、延迟和权限验证；原帖不提供实验数据。

<details data-binding-status="pending_semantic_verification">
<summary>（18）平台当前状态，已经上线吗？</summary>
<p>关联知识点待核实。</p>
</details>

仅据本人真实部署/试用/上线和验收证据描述，不把问法当已上线。

<details data-binding-status="pending_semantic_verification">
<summary>（19）很多员工同时用，限流或降级？</summary>
<p>关联知识点待核实。</p>
</details>

按入口、租户和依赖配额有界并发、排队/拒绝、优先级及总体超时，可用且兼容模型才降级，授权和结果验证不降低；真实策略未公开。

<details data-knowledge-key="agent-permission-model">
<summary>（20）不同租户、不同应用概念怎样理解？</summary>
</details>

租户通常表达一组数据、管理和策略的逻辑范围，应用表达面向某类用途的功能与配置；两者不必一一对应，一个共享应用也可以服务多个租户。tenant_id 和 app_id 只是标识，真正隔离还要由服务端把身份、资源、操作和用途规则落实到每次读取与动作，不能靠提示词声明。

例如同一个客服应用服务两家企业：界面和代码可以共享，但知识库、记忆、缓存、任务结果与工具凭据要按允许范围访问。另一个应用即使属于同一租户，也不自动获得全部数据；可以按角色、资源关系或属性进一步缩小授权。命名空间减少误混，不等于已经完成权限校验。

服务端从可信登录态和应用配置取得主体、租户与用途，检索前限制候选范围，读取具体对象和调用工具时再次授权，缓存键与后台任务也携带相同范围。不要让模型通过生成另一个 tenant_id 扩大权限。[OpenAI 的护栏与工具审核说明](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)强调把检查放在产生副作用的边界，代理级入口检查不能代替每个工具的执行控制。

限流与降级解决容量和公平性，可以按租户或应用分配预算，但它们不是授权机制。租户是否对应公司、团队或项目，哪些资源允许共享，都应由实际产品合同定义；原帖只问概念，没有提供这些设置。

延伸阅读：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（21）主要开发语言？</summary>
<p>关联知识点待核实。</p>
</details>

以本人实际语言、框架与实现职责说明，原文未提供。



## 延伸阅读（非原题主绑定）

- [OpenAI：Agent 运行循环](https://developers.openai.com/api/docs/guides/agents/running-agents)
- [LangGraph：状态更新与 reducer](https://docs.langchain.com/oss/python/langgraph/graph-api)
- [RabbitMQ：确认、可靠性与预取](https://www.rabbitmq.com/docs/confirms)
- [OpenAI：Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
