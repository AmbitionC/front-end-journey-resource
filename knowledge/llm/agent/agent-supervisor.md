Supervisor 是持续维护任务状态、选择专家、验证结果并决定何时停止的中心控制器。它不同于一次性 router：router 通常只做分类和转发，Supervisor 会跨多个回合观察进度、处理失败和合并证据。

## 控制环的最小状态

监督者至少维护目标、计划版本、任务账本、证据、预算和停止条件：

```ts
type SupervisorState = {
  goal: string;
  planVersion: number;
  tasks: Record<string, TaskState>;
  evidence: EvidenceRef[];
  remaining: { turns: number; cost: number; timeMs: number };
  approvals: ApprovalRef[];
  outcome?: 'complete' | 'blocked' | 'abstained';
};
```

每轮只做有限动作：读取当前状态，选择一个或一组 ready task，构造窄合同，调用专家，校验结果，写入账本，再判断完成、重规划或升级。专家的自由文本不能直接覆盖全局状态。

[LangChain 的 Subagents 文档](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents)明确区分 Supervisor 与 router：前者保持会话上下文并动态决定跨回合调用，后者通常是单步分类。把动态监督写成一串 if/else 路由，往往缺少失败恢复与终止语义。

<iframe
  src="/archify/agent-supervisor.html"
  title="有界且有状态的 Supervisor 控制环交互架构图"
></iframe>

*图：从 Goal / Ledger 进入 Supervisor，窄合同只派给匹配专家；结果经过 Verify 与 Reducer 提交后，Budget / Terminal Gate 决定继续、完成或安全停止，也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-supervisor.html)。*

## 专家目录与路由

专家目录不是一组营销描述，而是可执行能力清单：支持的任务类型、输入 schema、输出 schema、允许工具、权限等级、延迟/成本估计和已知限制。描述重叠会让监督者在相似专家间摆动；边界过窄又会产生大量协调开销。

[OpenAI 的多 Agent orchestration 指南](https://developers.openai.com/api/docs/guides/agents/orchestration)建议保持专家范围清晰，并区分 handoff 与 manager-as-tools。Supervisor 模式通常采用后者：中心管理者保留最终输出所有权，专家只返回结果。

路由决策应可审计，例如记录：任务需要哪些能力、哪些候选满足、为何选择当前专家、是否存在权限或预算限制。模型置信度不是授权依据；选中专家后仍由策略层发放实际能力。

## 监督者不应成为万能 Agent

Supervisor 的系统提示不需要包含所有领域知识。它擅长目标保持、任务分解、路由、冲突处理和交付；领域推理下沉给专家。否则中心上下文越来越大，专家只是形式上的工具，系统又退化为单 Agent。

另一方面，不要把每个微小步骤都拆成专家。单个工具即可完成且容易验证的动作，直接调用更简单。只有当任务需要独立上下文、不同工具/权限、并行或专业验收时，Subagent 才值得引入。

## 结果验证与冲突仲裁

Supervisor 收到结果后依次检查合同版本、schema、证据、artifact hash、权限和副作用。多个专家结论冲突时，不按“谁说得更肯定”决定。先比较来源质量、时间边界与假设；必要时派出独立 verifier，或把冲突和选项提交用户。

结果合并使用 reducer 而不是文本拼接：去重相同事实，保留不同观点的来源，把缺口映射回任务账本。监督者应能回答“最终每条结论来自哪个专家、哪个工具和哪份证据”。

## 有界重试与重规划

失败先分类。瞬态网络错误可在当前任务内按预算重试；参数错误应修正合同；权限拒绝只能经当前授权流程请求必要批准或终止，不能换权限更宽的专家绕过；能力不匹配可以换符合现有权限的专家；目标本身不清楚则请求用户决定。

设置总 turn limit、单专家 retry limit、最大连续无进展轮次、总成本和 deadline。以下信号触发 loop guard：连续选择同一专家并得到同一错误；结果未增加证据；任务状态来回切换；计划 diff 没有实质变化。触发后进入 blocked/abstained，并总结尝试和最小解阻条件。

## 共享状态和并发

并行专家读取同一不可变快照，输出通过单一 commit 阶段写回。不要让多个专家直接修改全局 `messages` 或计划对象。每个结果带 `basePlanVersion`；若返回时版本已更新，Supervisor 重新校验是否仍可应用。

涉及外部副作用时，中心账本记录幂等键、执行状态与补偿信息。监督者的超时只表示没有及时收到结果，不表示远端写入没有发生。

## 可观测性与评估

Trace 以一次目标为根，包含每轮状态摘要、路由候选、选中理由、合同 ID、专家 span、工具 span、验证结论和计划 diff。[OpenTelemetry 的 trace 概念](https://opentelemetry.io/docs/concepts/signals/traces/)提供 parent/child span、属性和事件等通用关联模型；不要把完整敏感上下文直接塞进属性。

评估覆盖：路由准确率、无谓专家调用、任务完成率、冲突发现率、证据覆盖、越权为零、重试有效性、无进展终止、延迟与成本。还要对比单 Agent 基线；多 Agent 只有在质量、隔离或并行收益抵消协调成本时才合理。

## 常见错误

- 监督者接受专家的 `completed` 字符串，不检查 done-when；
- 允许专家直接向用户输出，中心又宣称拥有统一责任；
- 所有专家共享完整历史和全部工具；
- 路由失败就无限换专家，没有预算与停机条件；
- 只追踪模型调用，不记录合同、状态提交和外部副作用；
- 用中心化掩盖组织不清，Supervisor 成为延迟和单点故障。

## 小结

Supervisor 是有界、可审计的控制环：维护一份权威状态，通过能力目录选择窄专家，以合同调用，以证据验证，以版本化 reducer 合并，并在明确预算内完成、重规划或升级。中心化的价值是责任一致，而不是让一个模型无限自治。

## 练一练

### 高频考点题 1：Supervisor 和 Router 的区别

Supervisor 和 Router 的主要区别是？

- A. 两者完全一样
- B. Router 会跨多个回合维护任务状态，Supervisor 只负责一次性分类转发
- C. Supervisor 跨回合维护状态并验证结果，Router 通常只分类一次
- D. Supervisor 不需要验证专家的结果

**答案：C。** Router 是单步分类。Supervisor 是有界、有状态的控制环，保留最终输出的所有权，专家只返回结果。

### 高频考点题 2：专家结论冲突

两个专家给出的结论相反，Supervisor 应该怎么做？

- A. 选语气更肯定的那个
- B. 比较来源、时间和假设，必要时找独立核验
- C. 两个结论直接拼在一起输出
- D. 以后返回的为准，因为它可能看到了更新的信息

**答案：B。** 结论冲突不能按谁说得更肯定来定。结果合并要用 reducer，保留来源，让每条最终结论都能追溯到哪个专家、哪个工具和哪份证据。

### 高频考点题 3：什么时候不该拆专家

下面哪种情况最不值得引入子 Agent？

- A. 任务需要独立上下文
- B. 任务需要不同的工具或权限
- C. 子任务可以并行执行，并且需要专门的验收
- D. 单个工具就能完成、结果也容易验证的小动作

**答案：D。** 把每个微小步骤都拆成专家，协调成本会超过收益。只有需要独立上下文、不同权限、并行或专业验收时，子 Agent 才值得引入。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里控股 Agent Infra 一面：Agent 选择、记忆纠错与持续改进](../../../interview/alibaba/ai/alibaba-ai-18.md)
<!-- interview-source-history:end -->

## 参考资料

- [LangChain — Subagents](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents)
- [OpenAI — Orchestrating multiple agents](https://developers.openai.com/api/docs/guides/agents/orchestration)
- [OpenTelemetry — Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
