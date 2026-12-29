Subagent 是由主 Agent 通过明确合同调用的专门执行单元。它不是“再开一个聊天窗口”，也不是天然更聪明；价值来自职责收窄、上下文隔离、工具最小化和可独立验证。没有合同的子智能体只会把同一份模糊目标复制到更多模型实例里。

## 先定义调用合同

一个可用合同至少包含目标、输入、允许工具、不可变约束、预算、完成条件和结果 schema：

```ts
type SubagentContract<I, O> = {
  contractVersion: string;
  goal: string;
  input: I;
  allowedTools: string[];
  constraints: string[];
  budget: { turns: number; milliseconds: number; cost?: number };
  doneWhen: string[];
  outputSchema: Schema<O>;
};
```

合同由主 Agent 生成，但必须继承用户目标、组织策略和授权边界。主 Agent 不能把自己无权执行的操作委派给子 Agent；子 Agent 也不能通过再次委派扩大权限。

[OpenAI 的 Agent orchestration 文档](https://developers.openai.com/api/docs/guides/agents/orchestration)区分 handoff 与 agents-as-tools：前者转移当前会话所有权，后者由管理者调用专家并继续负责最终回答。本篇讨论的是后者；若专家直接接管用户交互，责任、状态和退出协议都不同。

![用户只和主 Agent 交互；主 Agent 用调用合同委派 Subagent，合同写明目标和验收标准、输入快照、最小工具集、预算、完成条件和输出 schema；Subagent 在隔离上下文里观察、工作、验证，返回带状态、证据、产物、风险和未完成项的结果信封；主 Agent 重新校验 schema、来源和副作用后再合并交付，Subagent 不获得用户所有权](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-subagent-contract-envelope-anim.dark.png)
*图：Subagent 返回结果，不获得直接的用户所有权；主 Agent 仍负责合并和交付。*

## 上下文隔离不是上下文缺失

[LangChain 的 Subagents 文档](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents)把上下文隔离列为核心特征：专家通常从干净上下文开始，避免主会话持续膨胀。但“只传一句任务”也会丢失关键事实。

应按最小充分原则构造 context envelope：

- 当前目标与验收标准，而不是整个聊天记录；
- 已确认事实及其来源，不把推测伪装成事实；
- 与该子任务直接相关的文件、状态快照和计划版本；
- 已尝试路径、失败原因和禁止重复的动作；
- 权限、审批、时间与成本上限。

输入使用快照或内容 hash，防止子 Agent 工作期间底层资源变化。若任务需要最新状态，合同应要求执行前重新读取，而不是依赖主 Agent 复制的陈旧摘要。

## 状态与命名空间

默认把子 Agent 视为单次、无状态调用：不隐式沿用上次会话，以本次合同和输入为依据；即使输入相同，模型输出也不一定确定。结束后按策略只保留必要结果与 trace。确实需要跨调用记忆时，必须使用独立命名空间和显式生命周期，避免两个专家因调用顺序变化而读到对方状态。

[LangGraph 的 Subgraphs 文档](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)说明子图可以作为多智能体和团队分工的模块，并强调稳定命名空间与接口 schema。工程上还应把 `agentId`、`contractId`、`attempt`、`threadId` 分开：同一合同的重试不应意外创建新长期身份。

## 结果必须可合并

自由文本很难判断是否完成。结果 envelope 可以这样设计：

```json
{
  "contractId": "research-42",
  "status": "completed",
  "claims": [{ "text": "...", "evidence": ["url-or-artifact"] }],
  "artifacts": [{ "path": "...", "sha256": "..." }],
  "assumptions": [],
  "risks": [],
  "remaining": []
}
```

`completed` 只有在 done-when 全部满足时使用。遇到缺权限、需要用户决定或证据不足，返回 `blocked`，并给出最小阻塞条件；不要把半成品包装成成功。主 Agent 重新校验 schema、来源和副作用，再决定接受、重试或派给另一个专家。

## 同步、异步与取消

主流程下一步依赖专家结果时使用同步调用；独立耗时工作可后台运行，但需要 job ID、查询状态、获取结果和通知四个接口。异步并不等于丢下任务不管：主 Agent 必须知道它何时完成、如何取消，以及用户目标变化后旧结果是否仍有效。

多个独立 Subagent 可以并行，但合同不能重叠写同一资源。需要共享状态时，指定单一 owner 或通过事件/合并器协调；不要让专家直接互改对方记忆。

## 权限和工具配置

每个专家只得到完成其职责所需的工具。例如研究专家有只读网页与资料库，发布专家有受审批的写入接口。不要因为主 Agent 拥有十个工具就把十个都传下去。工具描述要说明输入、输出、风险、副作用、幂等性和错误分类，避免专家靠名字猜用途。

高风险动作仍在执行边界重新授权。主 Agent 的“请发布”不是系统批准；审批应绑定实际目标、参数 hash、合同版本和过期时间。

## 常见失效

- **职责重叠**：两个专家都认为自己负责最终输出，产生冲突版本；
- **上下文洪水**：把完整会话传给每个专家，成本上升且隔离失效；
- **摘要污染**：主 Agent 的错误摘要成为所有子 Agent 的共同前提；
- **无限递归**：子 Agent 再创建子 Agent，没有深度和预算限制；
- **结果不可验证**：只返回“已完成”，没有证据或 artifact hash；
- **状态串线**：复用同一 thread/namespace，跨用户或跨专家泄漏记忆。

## 测试与观测

合同测试验证输入缺字段、超预算、工具拒绝、专家超时、结果 schema 错误和证据不足。隔离测试使用诱饵信息确认专家看不到未授权上下文；并发测试确认不同命名空间不串线；安全测试确认主 Agent 与 Subagent 都不能越权。

Trace 记录合同版本、输入摘要/hash、授予工具、预算、每次调用、结果状态、验证失败和主 Agent 的接受理由。评估不仅看最终成功率，还看是否不必要地调用专家、上下文压缩率、重复工作、合并冲突、人工介入与单位成功成本。

## 小结

Subagent 设计的重点是边界，而不是数量：以窄合同传入最小充分上下文，以独立命名空间执行，以最小工具授权，以结构化证据返回。主 Agent 始终承担验证、合并和用户交付责任，才不会把复杂度藏进更多模型调用。

## Deep Agents：把委派边界画清楚

[Deep Agents 官方概览](https://docs.langchain.com/oss/python/deepagents/overview)把它描述为基于 LangChain 组件与 LangGraph 运行时的 agent harness，提供文件上下文、子代理和可配置能力。当前文档说明从 v0.7 起任务规划为可选能力，不能把旧版默认计划工具当所有版本固定合同。这里解释机制，不声称候选人使用过某个版本。

![子代理委派与结果归并：主 Agent 保留目标与任务所有权，把限定子任务、必要材料和最小工具交给两个子代理；子代理在各自上下文里执行，长材料和产物写入约定了路径、所有者和版本的共享文件；主 Agent 按产物引用核验并归并后交付用户](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/deep-agent-delegation-v1.dark.png)
*图：主 Agent 委派子任务但保留所有权；子代理在各自上下文里干活，产物经约定好的共享文件交回，由主 Agent 核验归并。*

委派时主代理保留目标与任务所有权，把限定子任务、必要材料与工具交给子代理；子代理在自己的上下文中执行并返回可核验产物。文件可用于卸载长材料，但要明确路径权限、文件版本与产物引用，不能把共同文件系统误认为自动共享完整对话。计划列表跟踪目标与进度，不是授权机制。

白板设计先画主任务、子任务输入输出和归并点，再补失败、取消、超时与预算。共享文件若可写，应约定所有者或版本检测，避免两份结果覆盖。多个子代理增加调度和核验成本，适用于可独立取证的任务；强依赖或很小的任务可能更适合单一执行链。“agent swarm”没有指定产品时先澄清实现，不推断其消息或一致性模型。

## 练一练

### 高频考点题 1：传给子 Agent 的上下文

主 Agent 调用一个子 Agent，上下文该怎么给？

- A. 把完整聊天记录都传过去，信息越多子 Agent 判断越准
- B. 只传一句任务描述
- C. 把主 Agent 的推测当作事实传过去
- D. 按最小充分原则：目标、已确认事实、相关快照、权限和预算

**答案：D。** 完整历史会让成本上升、隔离失效；只给一句话又会丢失关键事实。推测不能伪装成事实，否则主 Agent 的错误摘要会污染所有子 Agent。

### 高频考点题 2：子 Agent 返回什么

子 Agent 缺少权限、无法完成任务时，应该返回什么？

- A. 返回 blocked，并说明最小的阻塞条件
- B. 返回 completed，附上已完成的部分
- C. 不返回，等主 Agent 超时
- D. 自己再创建一个子 Agent 去绕过

**答案：A。** completed 只在 done-when 全部满足时使用，不能把半成品包装成成功。子 Agent 也不能通过再次委派扩大权限，递归委派要有深度和预算限制。

### 高频考点题 3：工具怎么分

主 Agent 有十个工具，现在要调用一个只做资料研究的子 Agent。工具怎么给？

- A. 只给它完成职责所需的只读检索工具
- B. 十个都给，以防万一
- C. 一个都不给，让它凭知识回答
- D. 给它发布接口，研究完顺便发布

**答案：A。** 每个专家只拿完成职责所需的最小工具。高风险写入由有审批的专家执行，并在执行边界重新授权。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [快手 Data Agent 一面：记忆、循环与 Subagent](../../../interview/kuaishou/ai/kuaishou-ai-16.md)
- [哔哩哔哩一面：端到端 AI Coding 与生产治理](../../../interview/bilibili/ai/bilibili-ai-2.md)
- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../../interview/bytedance/base/bytedance-base-49.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI — Orchestrating multiple agents](https://developers.openai.com/api/docs/guides/agents/orchestration)
- [LangChain — Subagents](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents)
- [LangGraph — Subgraphs](https://docs.langchain.com/oss/python/langgraph/use-subgraphs)
