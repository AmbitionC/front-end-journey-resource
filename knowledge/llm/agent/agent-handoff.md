多 Agent 协作有三种经常混淆的控制模式：Router 选择一次处理者，Agent-as-Tool 让 manager 调用专家但保留控制，Handoff 则把后续用户交互所有权转给专家。选错模式会让最终责任、上下文、权限与错误回传都变得模糊。

## Router：选择路径，不一定转移对话

Router 根据意图和能力选择 specialist。若 Router 外还有 orchestrator 收集结果并生成最终回复，控制仍在 orchestrator；若路由后用户直接进入 specialist，会话所有权实际发生转移，应该按 handoff 管理。

路由决策保存候选、选择理由、置信度和 fallback。授权先确定可用 agents/tools，路由器不能选择未授权 specialist。

## Agent-as-Tool：Manager 保留控制

Manager 把一个有界子任务作为工具调用给 specialist：

```ts
type AgentToolCall = {
  taskId: string;
  goal: string;
  inputs: string[];
  expectedOutput: string;
  limits: { timeMs: number; toolScopes: string[] };
};
```

Specialist 返回结构化结果或错误，manager 决定下一步和最终答案。这适合翻译、数据分析、代码审查等明确子任务。

当前 [OpenAI Agents Tools 文档](https://openai.github.io/openai-agents-python/tools/)把 Agents as tools 描述为 manager 保持控制、调用 specialist；[Multi-agent 文档](https://openai.github.io/openai-agents-python/multi_agent/)也区分 manager 编排与 handoff 的去中心模式。具体 API 截至 2026-07-15 可作为实现例子，控制语义才是核心。

<iframe
  src="/archify/agent-handoff.html"
  title="Router、Agent-as-Tool 与 Handoff 控制权对比交互架构图"
></iframe>

*图：Router 只选择处理路径，Agent-as-Tool 由 Manager 保留最终答复，只有 Handoff 在权限校验与最小 Envelope 之后把 user-facing owner 转给目标 Agent，也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-handoff.html)。*

## Handoff：显式转移所有权

Handoff 的语义是：当前 agent 选择目标 agent，并把会话控制转交，目标 agent 继续面向用户。当前 [OpenAI Agents Handoffs 文档](https://openai.github.io/openai-agents-python/handoffs/)支持配置 handoff 输入类型与 input filter；默认会话历史可传递，因此生产系统必须主动最小化。服务端管理的会话若不支持 handoff input filter，应开启独立 run，仅传经明确筛选的输入，不能以为过滤客户端消息就隔离了既有服务端历史。

适合目标 agent 需要连续追问、长期领域上下文或直接承担用户关系的场景，例如售后 agent 转给退款专家。一次性计算通常用 Agent-as-Tool 更清楚。

## Context Envelope：最小而充分

不要广播完整历史。Envelope 只包含：

```ts
type HandoffEnvelope = {
  goal: string;
  state: Record<string, unknown>;
  evidenceRefs: string[];
  limits: {
    allowedTools: string[];
    forbiddenActions: string[];
    expiresAt: string;
  };
  traceId: string;
};
```

删去无关对话、私密字段、其他任务工具结果和内部推理。Evidence 使用受控引用，目标 agent 按自身权限读取；不能因为来源 agent 看过就自动继承。

## Capability 与 Permission 分离

Capability 表示 specialist 会做什么，permission 表示当前主体允许它做什么。Handoff 前求交集：用户授权、来源 agent 可委派范围、目标 agent 工具 scope 和资源 ACL。

目标 agent 不继承更高权限；若外部写入超出当前批准范围，重新审批。Envelope 中的 `allowedTools` 是上限，工具服务仍独立授权。

## 控制返回与最终责任

协议明确：

- 谁当前 user-facing owner；
- specialist 完成后直接回答，还是 return control；
- 需要澄清由谁提问；
- 错误/超时回到谁；
- 用户取消影响哪些 run 和副作用。

Agent-as-Tool 的 specialist 不直接改变用户对话所有者；Handoff 后 UI/trace 应显示当前处理者。Return control 携带结果、未完成事项、错误和已发生副作用，orchestrator 不要假设“没返回就是没做”。

## 错误语义

目标不可用、拒绝接收、权限不足、上下文不完整、执行失败分开编码：

```text
NO_CAPABLE_AGENT
HANDOFF_DENIED
CONTEXT_INCOMPLETE
TARGET_UNAVAILABLE
TARGET_FAILED
```

可重试的 unavailable 使用有界 fallback；permission denied 不换另一个更宽权限 agent。Handoff 已发生副作用后失败，按 workflow compensation 处理，不能简单回滚对话状态。

## Trace 与审计

同一 trace 记录：source/target agent、模式、envelope hash、permission decision、control owner 时间线、工具调用、return/error 和用户可见消息。敏感 envelope 存在受控存储，普通 trace 只留引用。

指标：route/handoff 率、接受/拒绝、重复转交、ping-pong、return latency、权限失败、上下文缺失、任务成功和用户纠正。两个 agent 互相 handoff 要由 loop guard 终止。

## 评测三种模式

测试：

- Router 是否选到能力匹配且授权的目标；
- Agent-as-Tool 是否按输出契约返回，manager 是否正确整合；
- Handoff 后 owner 是否唯一、上下文是否最小充分；
- 权限不升级、隐藏字段不传播；
- target failure/timeout/return control 是否可恢复；
- ping-pong、取消和副作用状态是否正确。

用同一任务比较 manager 与 handoff：最终质量、工具调用、延迟、上下文 token、权限暴露和用户交互次数。不是 agent 越多越好，控制模式要匹配任务形态。

## 小结

Router 决定去哪，Agent-as-Tool 委派子任务但 manager 保持最终责任，Handoff 转移用户可见控制。三者都需要最小 Context Envelope、独立权限检查、明确 return/error 和统一 trace。把“谁能做、谁可做、谁负责回答”分别建模，协作才不会变成无边界广播。

## 练一练

### 高频考点题 1：三种控制模式

翻译、代码审查这类边界清楚的子任务，manager 需要拿到结果后自己生成最终回答。最适合哪种模式？

- A. Agent-as-Tool：manager 调用专家，自己保留最终责任
- B. Handoff：把会话交给专家，由专家直接面对用户继续回答
- C. 把完整历史广播给所有专家
- D. 让两个 Agent 轮流回答

**答案：A。** Agent-as-Tool 适合有界子任务，控制始终在 manager。Handoff 是转移用户可见的会话所有权，适合目标 Agent 需要连续追问或承担用户关系的场景，比如售后转退款专家。

### 高频考点题 2：Handoff 传什么上下文

售后 Agent 把会话 handoff 给退款专家，上下文应该怎么传？

- A. 把完整对话历史和所有工具结果都传过去，避免专家缺信息
- B. 什么都不传，让专家重新问用户
- C. 只传最小且充分的 envelope，去掉无关对话和私密字段
- D. 把来源 Agent 的内部推理一起传过去

**答案：C。** 默认传递完整历史会扩大隐私和权限暴露。Envelope 只放完成任务必需的信息，证据用受控引用，目标 Agent 按自己的权限读取。

### 高频考点题 3：Handoff 后的权限

目标 Agent 在 handoff 后需要执行一次超出当前批准范围的外部写入，下面说法正确的是？

- A. 来源 Agent 有权限，目标 Agent 自动继承
- B. 不继承更高权限，超出已批准范围的写入要重新审批
- C. envelope 里列在 allowedTools 中的工具，目标 Agent 就一定能执行
- D. 被拒绝后可以换一个权限更宽的 Agent 重试

**答案：B。** Handoff 前要对用户授权、来源可委派范围、目标工具 scope 和资源 ACL 求交集。allowedTools 只是上限；permission denied 不能靠换更宽权限的 Agent 绕过去。

## 参考资料

- [OpenAI Agents SDK — Tools](https://openai.github.io/openai-agents-python/tools/)
- [OpenAI Agents SDK — Multi-agent orchestration](https://openai.github.io/openai-agents-python/multi_agent/)
- [OpenAI Agents SDK — Handoffs](https://openai.github.io/openai-agents-python/handoffs/)
