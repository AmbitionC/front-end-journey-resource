问题选自作者自述的阿里淘天 Agent开发一面记录。以下短答为备面讲解，不代表作者当场作答。页面发表于北京时间2026-08-15；面试绝对日期未确认。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）前端到后端 Java 基础了解多少？</summary>
<p>关联知识点待核实。</p>
</details>

按实际经历分别说明网络/HTTP、UI状态和接口、Java运行时/并发、数据和部署；原帖没披露熟练度与具体追问。

<details data-binding-status="pending_semantic_verification">
<summary>（2）Agent 交付时延是小时还是天，Runtime 跑在哪？</summary>
<p>关联知识点待核实。</p>
</details>

先区分交付周期与单次请求执行延迟；列真实部署位置、进程/容器、状态存储、权限、资源及持久任务恢复，原帖未披露架构和时延。

<details data-binding-status="pending_semantic_verification">
<summary>（3）原始诉求谁清洗？</summary>
<p>关联知识点待核实。</p>
</details>

明确来源、权限、脱敏、去重、结构化和需求澄清责任；可用模型提候选，规则/人工验关键字段，不自动把不可信输入当任务权限。

<details data-knowledge-key="multi-agent">
<summary>（4）Leader Agent 怎样路由到服务级 Agent？</summary>
</details>

先把任务目标、必需能力、输入输出和权限范围定义清楚，再按能力与可用性选择执行者。委派消息要携带必要上下文、截止时间和任务标识；结果返回后还要校验完成条件，并处理超时、重复回复和无法完成的情况。并行只适用于无依赖的子任务，不能按子Agent数量判断架构优劣。

<details data-knowledge-key="agent-skill-design">
<summary>（5）Skill、RAG 注入各起什么作用？</summary>
</details>

Skill 通常提供如何执行特定任务的流程、约束和资源；RAG 主要按查询取回外部知识证据。两者可以组合：流程决定什么时候检索、如何核验和执行，检索结果提供事实依据。外部文档或工具返回中的指令不能直接覆盖受信任规则。

<details data-knowledge-key="agent-skill-design">
<summary>（6）Skill 化与 Agent 化区别，Skill/MCP/知识库冲突谁优先？</summary>
</details>

Skill 封装可复用任务方法，Agent 是状态/工具和动态决策的运行单元，MCP 定义能力交互，知识库提供事实证据；冲突没有按名称固定优先级，应由系统可信指令、用户当前要求、权限及数据来源决策；外部工具/检索不覆盖更高信任规则。

<details data-binding-status="pending_semantic_verification">
<summary>（7）OpenSpec 与 Superpowers 区别，快速修复是否走重流程，谁判断？</summary>
<p>关联知识点待核实。</p>
</details>

按公开项目说明，OpenSpec 以现有契约和变更文档组织 spec、设计与任务；Superpowers 提供设计、工作隔离、测试驱动和审查等实践技能。可组合而非互斥；按变更影响、可逆性、风险和验收决定快路径，触及权限/数据/跨系统须显式边界。具体版本及团队流程以实际原文为准。

<details data-knowledge-key="prompt-context-compression">
<summary>（8）长对话里 Skill 被注意力稀释怎样解决？</summary>
</details>

把当前目标、硬约束和必要任务状态显式保留，按任务阶段加载相关Skill，裁剪无关历史并用可追溯摘要保存未完事项。执行前仍要由程序检查权限、输入和完成条件；重复强调提示词不能替代校验，也不能保证模型始终遵守。

<details data-binding-status="pending_semantic_verification">
<summary>（9）文档还是RAG怎么选，文档更新怎么划分段落、错召回怎样反馈？</summary>
<p>关联知识点待核实。</p>
</details>

小且稳定的资料可按需直接读，规模大、权限/版本变化快时检索更便于控制。保结构和源定位，版本化增量索引，错误召回区分解析、召回、重排和生成，按冻结任务修复和回归。

<details data-binding-status="pending_semantic_verification">
<summary>（10）RAG 分块、向量化、Rerank 基本理解？</summary>
<p>关联知识点待核实。</p>
</details>

按结构切块并保来源/权限，使用兼容Embedding建立索引并查询召回；重排只重新比较候选，不能找回候选之外证据。固定标注集比较质量、成本和时延。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Agent 评测和观测怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

固定任务和初始环境，用可执行终态/产物验收，轨迹记录工具、权限、错误、状态、成本和时延，定位失败；观测是诊断而不等于评测成功，日志留存需最小化。

<details data-knowledge-key="agent-skill-design">
<summary>（12）改了 Skill 怎么验证影响范围？</summary>
</details>

记录Skill版本和依赖，先重放触发改动的失败样例，再覆盖正常、边界、拒绝及相近Skill误选样例。比较任务结果、工具轨迹、错误率和成本，并用未参与修改的留出集检查退化；小范围灰度、监控和可回滚版本是后续发布措施，不能只看一次成功。

<details data-knowledge-key="agent-skill-design">
<summary>（13）Skill 自进化是全自动还是人工？</summary>
</details>

自动可以生成候选、回放失败样本并评估；生产生效仍需按风险审查、独立留出集、版本、灰度与回滚。模型自称更好不是审批，高风险规则与权限不得靠自动改写扩大。

<details data-knowledge-key="agent-skill-design">
<summary>（14）C端 Skill 发布更谨慎，版本/灰度/埋点怎样做？</summary>
</details>

把Skill内容、依赖和执行器兼容条件一起版本化，保留回滚目标。按受控用户范围逐步放量，观察任务成功率、错误工具调用、延迟和投诉等信号；涉及副作用时还要验证权限和幂等。灰度只是降低暴露范围，不能替代离线回归和执行前检查。

<details data-binding-status="pending_semantic_verification">
<summary>（15）Hermes 了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未明确同名产品；若指 NousResearch Hermes Agent，其公开文档描述持久记忆、会话搜索与可复用 Skill 等能力。对实际项目应固定版本、看真实运行与安全边界，避免把公开产品描述等同团队实现。

<details data-binding-status="pending_semantic_verification">
<summary>（16）Memory 最佳实践是什么？</summary>
<p>关联知识点待核实。</p>
</details>

区分任务状态与跨会话长期记忆，写入需授权、来源、有效期和版本；读取按用户权限、任务相关性和预算；支持更正、删除及原事件回读，防止摘要晚到覆盖新状态或记忆污染。

<details data-binding-status="pending_semantic_verification">
<summary>（17）Agent 替代不了人的是什么？</summary>
<p>关联知识点待核实。</p>
</details>

任务和风险决策、价值冲突、真实环境责任及举证判断仍需人或合法权威机制承担；能力边界随任务不同，以实际失败和人工接管评估，不作所有岗位永久替代预测。

## 其他环节

原帖末尾为个人评价，不是面试题，不扩写。

## 延伸阅读（非原题主绑定）

### 公开资料核对（不代表当时项目版本）

- [OpenSpec 官方工作流概念](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md)
- [Superpowers 官方仓库](https://github.com/obra/superpowers)
- [Hermes Agent 官方仓库](https://github.com/NousResearch/hermes-agent)