### 蚂蚁 Agent 一面：代码验收与运行循环

公司为蚂蚁，标题标注 Agent 开发一面、“复活赛”。正文围绕内部提效项目逐步追问，具体岗位全名、团队、面试日期、时长与结果未注明；不把发帖日期或与其他公司面试的同作者材料混成同一流程。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

按原帖连续可见追问记录；没有编号的原帖以语义问组分隔，不补未知实现与实际绩效。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍、绩效、职级。</summary>
<p>关联知识点待核实。</p>
</details>

用真实且可分享的职业经历说明；绩效/职级仅本人实际情况，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（2）内部提效这块详细介绍，人数及部门范围？</summary>
<p>关联知识点待核实。</p>
</details>

讲真实目标、使用者、本人模块、覆盖范围和验证指标；原帖没有明确人数，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（3）比较难的技术细节怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

选本人实际实现的问题，说明约束、设计、失败与证据。

<details data-knowledge-key="agent-coding">
<summary>（4）新增用户功能有安全风险，模型改代码未必准确可用，这一步怎样做？</summary>
</details>

<p>把需求、禁止行为和验收条件写清，限定修改范围并审查差异；结合相关测试、实际运行和用户流程检查验证结果。前端同时检查行为、状态、错误路径和可访问性，视觉相似只能证明部分表现。对涉及用户和权限的功能在服务端验证授权，不能仅靠界面隐藏或模型自评。</p>
<p>教学例子：教学用用户功能在界面上隐藏入口后，仍要直接检查受控接口是否拒绝未授权操作；截图正确不代表业务安全。原文没有披露具体功能代码，这不是作者实际方案。</p>

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）版本发布时Agent怎样接入？</summary>
<p>关联知识点待核实。</p>
</details>

既有发布流水线保持权限及人/自动门禁，Agent可协助候选、差异和测试，真实部署由受控环境、版本和回滚证据验证。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Agent图的每个节点代表什么？</summary>
<p>关联知识点待核实。</p>
</details>

通常节点代表可执行步骤及输入输出/状态转换、边表达依赖或条件；真实图语义与节点需按项目源码解释。

<details data-binding-status="pending_semantic_verification">
<summary>（7）UUID内部如何适配？</summary>
<p>关联知识点待核实。</p>
</details>

原题未给 UUID对象与适配层；先澄清是ID格式、跨系统关联还是消息契约，不能猜特定实现。

<details data-binding-status="pending_semantic_verification">
<summary>（8）前端Agent开发怎样实现？</summary>
<p>关联知识点待核实。</p>
</details>

天生需要清晰页面/状态/API合同，受控读取仓库并提议变更，实际构建、浏览器与交互验证；不由模型自评决定正确。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Agent怎么判断前端符合预期？</summary>
<p>关联知识点待核实。</p>
</details>

明确设计/功能合同，真实浏览器验收交互、无障碍与响应式关键尺寸，DOM和截图断言、错误与网络日志、端到端测试；视觉匹配与可用性分别验证。

<details data-binding-status="pending_semantic_verification">
<summary>（10）Agent效果怎样判断？</summary>
<p>关联知识点待核实。</p>
</details>

固定真实任务和版本，测完成率、回归、权限违规、人工修正、延迟/总成本及可复现性，按任务切片分析。

<details data-knowledge-key="agent-run-loop">
<summary>（11）Agent Loop介绍。</summary>
</details>

<p>从目标和运行状态出发组织上下文，让模型提出下一步动作，执行层校验权限、参数与预算后调用工具，再把结果作为观察写回。每轮判断目标是否达成、是否缺信息或无进展，并设置取消、步数、时间及成本边界。工具返回成功与整个任务完成分开，失败和预算耗尽也要有明确终态。</p>
<p>教学例子：查状态工具返回“仍在处理中”，循环应继续按任务策略等待或如实返回待完成状态；不能因为HTTP成功就宣布业务成功。</p>

知识导航：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（12）OpenSpec和业务知识如何沉淀？</summary>
<p>关联知识点待核实。</p>
</details>

规范版本化保存真实需求、验收场景、变更与决定；业务知识带来源、版本、权限和更新机制，避免生成文本成为未经证实的规则。具体OpenSpec版本和结构以真实仓库为准。

<details data-binding-status="pending_semantic_verification">
<summary>（13）PRD怎么让Agent写？</summary>
<p>关联知识点待核实。</p>
</details>

输入真实用户问题、范围、目标和已知限制；模型生成待确认草稿和验收，不捏造用户研究/指标，缺条件标待澄清。

<details data-binding-status="pending_semantic_verification">
<summary>（14）如何做云端Agent？</summary>
<p>关联知识点待核实。</p>
</details>

持久任务状态、工具运行隔离、认证与最小授权、队列/有界并发、日志与取消恢复，按任务风险设计执行环境与可复验证据。

<details data-binding-status="pending_semantic_verification">
<summary>（15）不同需求类型如何分层？</summary>
<p>关联知识点待核实。</p>
</details>

先按风险、复杂度、依赖与权限确定分类；确定性可控任务走规则/工作流，动态复杂任务规划分解；低置信或高风险转人工。

<details data-binding-status="pending_semantic_verification">
<summary>（16）平常开发语言是什么？</summary>
<p>关联知识点待核实。</p>
</details>

只说实际使用的语言与深度，原帖未公开。

<details data-binding-status="pending_semantic_verification">
<summary>（17）了解哪些Agent产品及底层实现？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实公开资料和实测，区分工具发现、上下文、循环、沙箱和恢复；不猜闭源实现。

<details data-binding-status="pending_semantic_verification">
<summary>（18）Codex和Claude Code区别？</summary>
<p>关联知识点待核实。</p>
</details>

按真实版本、相同仓库任务，比较改动、测试、恢复、工具权限、时延及合格结果成本，不能用单次体验或品牌断定全面优劣。

<details data-binding-status="pending_semantic_verification">
<summary>（19）上下文如何管理？</summary>
<p>关联知识点待核实。</p>
</details>

分当前目标、约束、权威事实、工具结果、摘要与状态，按需检索并保来源、版本和预算，摘要验证成功才替代已覆盖工作视图。

<details data-binding-status="pending_semantic_verification">
<summary>（20）Agent Team、多Agent或Swarm如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

选协调者/明确分工、共享状态或消息、任务/关联ID、权限和预算，有界并行、版本冲突处理、独立验收和终止；是否适合需与单Agent基线比较。

<details data-binding-status="pending_semantic_verification">
<summary>（21）接受转Java吗？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实职业方向和意愿答，不代填。

