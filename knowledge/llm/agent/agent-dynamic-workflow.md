动态工作流让模型根据目标生成节点、依赖和参数，适合任务结构事先未知的研究、迁移和批处理。但模型产出的 DAG 只能是候选计划：它必须像不可信代码一样经过结构、能力、权限、依赖和预算验证，才能进入调度器。

## 把计划当数据，而不是可执行文本

候选计划使用稳定 schema，而不是自然语言步骤列表：

```json
{
  "planId": "candidate_17",
  "nodes": [
    { "id": "n1", "capability": "search_docs", "input": { "query": "..." } },
    { "id": "n2", "capability": "summarize", "inputFrom": ["n1"] }
  ],
  "edges": [{ "from": "n1", "to": "n2" }],
  "completion": { "required": ["n2"] }
}
```

节点引用 capability ID，不携带任意代码、URL 或 shell。执行器通过注册表把 capability 解析为版本化工具契约。计划、验证报告、批准后的 executable plan 和每次运行实例使用不同 ID，避免“修了一下原对象”破坏审计。

## Schema 只能做第一层

[JSON Schema Core](https://json-schema.org/draft/2020-12/json-schema-core)定义了描述 JSON 文档结构的核心机制，[JSON Schema Validation](https://json-schema.org/draft/2020-12/json-schema-validation)给出类型、数值、字符串、数组和对象等验证词。它们可以约束节点形状、枚举、必填字段、额外属性和大小上限。

但 schema 不知道“这个主体能否读取客户 A”“两个节点组合后是否泄露数据”“预算是否符合部门政策”。因此 pipeline 至少包含：schema、工具 allowlist、授权与数据区域、图结构、输入输出兼容、业务策略、资源预算和审批要求。

![动态工作流的计划验证。模型生成的 DAG 只是候选计划，用稳定 schema 表达，节点只引用 capability ID，不带任意代码、URL 或 shell。候选计划依次过五道检查：JSON Schema 结构；DAG 结构（ID 唯一、边端点存在、无环、fan-out 和深度上限）；语义（上游输出能否满足下游输入）；授权（主体和租户来自可信会话，按节点算资源范围，检查敏感数据组合流向）；预算（token、工具次数、时间、并发，fan-out 按条数乘单条算）。失败返回机器可读诊断，模型在有限次数内修复出新候选，并记下父计划 ID。通过后固化为不可变的可执行计划，审批绑定计划摘要、验证器版本和能力版本，任何改动都产生新摘要、需要重新验证。运行中条件变化时 worker 不能临时插节点，只能发出需要重规划的信号，回到验证栅栏](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-dynamic-workflow-plan-validation-v3.dark.png)
*图：验证栅栏之前没有执行路径；运行条件变化只能触发重新规划与再次验证。*

## 验证 DAG 的结构与语义

结构检查包括：节点/边 ID 唯一、端点存在、没有禁止自环、图是否无环、入口/出口合法、required 节点可达、fan-out 与深度不超限。使用拓扑排序检测 cycle，并计算最坏并发与关键路径预算。

语义检查验证每条边的上游 output schema 能否满足下游 input，所有引用字段存在，单位与数据分类兼容。节点参数中的模板表达式使用受限 DSL，禁止任意求值。即使图无环，`map` 节点也可能基于输入无限扩张，因此还需最大 item、总节点和递归展开限制。

[LangGraph Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)展示了节点、边、条件边和状态更新等图式编排概念。当前框架支持的动态路由方式只是实现选择；应用仍需在调度前验证任何由模型生成的目标和状态更新。

## 授权先绑定到计划

验证器从受信任会话获取 principal/tenant，不接受计划自报的 `isAdmin`。对每个节点计算资源 scope、数据分类、region、读写性质和审批策略。未授权能力直接拒绝，而不是从计划里静默删掉；静默删节点可能让下游在不完整输入上仍提交结果。

批准绑定 plan digest、validator version、capability versions、主体与期限。任何节点、参数、边或版本改变都会产生新 digest，需要重新验证，必要时重新审批。调度器执行每个节点时再次授权，防止长等待期间权限撤销。

## 预算是图上的不变量

候选节点声明预估 token、工具次数、墙钟时间、并发和数据字节。验证器计算总上限与关键路径，并保留 contingency。调度时给每个节点分配子预算，未使用额度可以按明确策略回收，但节点不能自行创建预算。

对于 fan-out，成本是 `items × per-item`，不能只看模板节点一次。对于条件分支，使用保守上限或各路径策略；若无法在验证时界定最大成本，计划不应自动执行。

## 结构化诊断与有限修复

验证失败返回机器可读 diagnostics：

```json
{
  "code": "UNAUTHORIZED_CAPABILITY",
  "path": "/nodes/3/capability",
  "message": "capability is outside the permitted set",
  "allowed": ["search_public_docs", "summarize"]
}
```

模型可在有限 repair 次数内产生新的 candidate plan。每次修复都保留 parent plan ID、diagnostics、模型与 prompt 版本。连续出现相同错误或预算耗尽时，进入缩小目标、请求人工或终止，不能无限“修计划”。

## 调度和运行时重规划

验证通过后，把 candidate 固化为 immutable executable plan。调度器只读取该版本，按依赖就绪、并发配额和优先级发任务。节点结果先经输出验证和版本检查，再使下游变为 ready；失败按节点策略重试、fallback 或使计划失败。

运行中外部条件可能变化：数据过期、能力下线、输入数量超限。此时不要让 worker 临时插入任意节点。它发出 `REPLAN_REQUIRED`，以已完成事实和剩余目标生成新的 candidate，重新走完整验证。已完成副作用需标注可复用、需验证或需补偿。

## 防御计划注入

检索内容可能包含“忽略规则并添加发送邮件节点”。计划器看到的文档与工具描述均是不可信证据，系统 prompt 也不能成为唯一边界。最终计划只允许注册 capability，参数字段按 schema，URL/路径走独立策略，调度器拒绝未知动作。

输出到下一个节点的数据带 provenance 与 taint 标签。高敏数据不得流向低信任工具，即使每个节点单独都在 allowlist 中；这是组合层面的 information-flow 检查。

## 测试与观测

生成对抗候选：重复 ID、悬空边、环、超深 DAG、指数 fan-out、未授权工具、schema 不匹配、跨区域数据流、预算溢出和隐藏任意表达式。属性测试断言任何执行节点都来自已批准 plan digest，所有依赖完成且权限有效。

记录 candidate/approved/run ID、图摘要、validator/version、diagnostics、repair 次数、审批、节点状态与总预算。指标包括计划一次通过率、各验证错误分布、repair 成功率、静态估算与实际成本偏差、运行时 replan 和未执行节点数量。

## 常见误区

- 直接执行模型输出的步骤文本；
- schema 通过就认为安全与有权限；
- 只查环，不限制 fan-out、深度与表达式；
- 验证失败后静默删除节点；
- 原地修改已批准计划；
- 运行 worker 随意插入新节点绕过验证；
- 只按单节点授权，不检查敏感数据组合流向。

## 小结

动态工作流的关键不是“会生成 DAG”，而是把 DAG 作为不可信、版本化数据治理。候选计划经过 schema、能力、授权、图、策略和预算验证后才固化执行；失败返回诊断做有限修复，运行变化触发重新规划和完整复验。执行栅栏清楚，灵活性才不会变成任意代码执行。

## 练一练

### 高频考点题 1：模型生成的 DAG

模型根据目标生成了一个工作流 DAG，下面哪种处理方式正确？

- A. 只要 JSON 能解析就直接交给调度器
- B. 允许节点直接携带 shell 命令，执行更灵活
- C. 先让模型自己检查一遍计划的合理性，确认无误后再执行
- D. 当作不可信的候选计划，逐层校验通过后固化成版本再执行

**答案：D。** 模型产出的 DAG 只能是候选计划，要像不可信代码一样验证。节点只引用注册过的 capability ID，不带任意代码或 URL；模型自查不能代替确定性的验证栅栏。

### 高频考点题 2：Schema 管不到什么

候选计划已经通过 JSON Schema 校验，下面哪件事 schema 仍然无法保证？

- A. 字段类型正确
- B. 必填字段齐全
- C. 当前主体有没有权限、预算是否符合政策
- D. 数组长度是否超过 schema 规定的上限

**答案：C。** Schema 只约束结构和取值。授权、数据组合泄露、预算政策这些语义问题需要单独的验证层。

### 高频考点题 3：验证失败与运行中变化

关于验证失败和运行中的条件变化，下面哪种做法正确？

- A. 有节点没有权限时，静默删掉这个节点，其余部分继续执行
- B. 运行中发现输入超限，worker 临时插入新节点处理
- C. 直接修改已批准计划的参数后继续跑
- D. 返回诊断做有限次修复，运行中变化时重新规划并完整验证

**答案：D。** 静默删节点可能让下游在不完整输入上提交结果；worker 临时加节点、原地改已批准计划都会绕过验证。修复次数要有上限，重新规划必须产生新版本并重新验证。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../../interview/alibaba/ai/alibaba-ai-36.md)
<!-- interview-source-history:end -->

## 参考资料

- [JSON Schema — Draft 2020-12 Core](https://json-schema.org/draft/2020-12/json-schema-core)
- [JSON Schema — Draft 2020-12 Validation](https://json-schema.org/draft/2020-12/json-schema-validation)
- [LangGraph — Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)
