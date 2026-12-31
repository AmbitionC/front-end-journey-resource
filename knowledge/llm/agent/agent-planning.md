Agent planning 不是先写一串漂亮步骤，而是把目标、不可变约束、依赖、完成证据和预算变成可执行状态。计划在观察新结果后可以调整，但不能借“重新规划”绕过授权、无限循环或悄悄改变用户目标。

## 先冻结 Goal 与 Constraints

```ts
type PlanEnvelope = {
  goal: string;
  constraints: {
    deadline?: string;
    maxCost?: number;
    allowedTools: string[];
    forbiddenEffects: string[];
    approvalBoundaries: string[];
  };
  successRubric: string[];
};
```

Goal 描述结果，success rubric 描述可验证完成，constraints 由用户、策略与环境提供。执行中可以建议修改，但只有有权主体确认后才更新版本。模型不能因为某路径困难就删除约束。

## Task DAG 胜过线性清单

任务记录依赖、输入、输出、owner、状态和 done-when：

```ts
type PlanTask = {
  id: string;
  dependsOn: string[];
  action: string;
  evidenceRequired: string[];
  doneWhen: string[];
  status: 'pending' | 'ready' | 'running' | 'blocked' | 'done' | 'failed';
};
```

DAG 使无依赖任务可并行，也避免 B 尚未完成就启动依赖 B 的 C。Done 不是“Agent 说完成”，而是证据满足：测试输出、文件 hash、API 状态或用户批准。

<iframe
  src="/archify/agent-planning.html"
  title="Agent 任务规划与有限重规划交互架构图"
></iframe>

*图：沿“Goal Envelope → Planner → Task DAG → Executor → Observer”阅读，再切换视图检查完成证据、预算、审批和 Loop Guard 如何限制 Replan；也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-planning.html)。*

## Plan、Act、Observe 分开

计划器选择下一 ready task，执行器调用工具，观察器把结构化结果写入状态。不要让工具自由文本直接重写计划；先校验 result 与证据，再决定状态转移。

[ReAct](https://arxiv.org/abs/2210.03629)研究将 reasoning trace 与 task-specific actions 交错，让行动从外部环境获取信息，观察又帮助更新计划和处理异常。工程实现不必暴露私有推理文本；保留可审计的 action、observation、decision reason 和 plan diff 即可。

## 何时 Replan

触发条件应明确：工具返回永久错误、假设被证伪、依赖数据变化、预算不足、用户改变目标或出现更安全路径。单次超时通常先按 retry policy 处理，不必重写整个 DAG。

Replan 输入为当前 envelope、未完成任务、结构化 observation 和剩余预算；输出是 plan diff：新增/删除/改依赖/改验收。已完成任务与外部副作用不可重写，除非明确 compensation。

```json
{
  "reason": "required dataset unavailable",
  "remove": ["B"],
  "add": [{ "id": "B2", "dependsOn": ["A"], "action": "use approved archive" }],
  "unchangedConstraints": true
}
```

## 分解要适度

[Plan-and-Solve](https://arxiv.org/abs/2305.04091)先制定计划把任务分为子任务，再逐项求解，以减少多步推理中的遗漏。它的论文结果针对特定推理数据集；生产计划还需要工具、权限和副作用状态。

任务过粗无法验证和恢复，过细则管理成本超过执行。好的粒度通常对应一个可重试、可验证、单 owner 的操作。模型生成内容和外部写入分开：先 draft/validate，再 approval/publish。

## 预算包围循环

设置 time、cost、turn、tool call、token 与 replan limit。每次决策读取剩余预算；估算下一任务超过预算时，选择降级、请求扩充或 abstain，不能先花费再报告。

当前 OpenAI Agents runner 文档中的 [Running agents](https://openai.github.io/openai-agents-python/running_agents/)展示了模型输出、工具调用/交接结果再进入下一轮的运行循环，并提供最大轮次限制。具体 SDK 行为会变化，但有界循环是通用安全要求。

## Approval Boundary

计划可以提前标记需要审批的任务：付款、删除、发布、外部消息、权限变更。审批绑定 exact action、参数 hash、计划版本和过期时间；replan 改参数后旧批准失效。

审批前允许只读准备和预览，批准后执行仍重新授权并使用幂等键。Agent 不得把高风险动作拆小来规避审批。

## Loop Guard 与无进展检测

仅按最大轮数终止太晚。检测：相同工具+参数重复、相同错误循环、计划 diff 无实际变化、证据集合不增长、任务在 ready/running 反复切换。

触发时先总结已尝试、可用证据、阻塞条件和最小用户输入，再进入 blocked/abstain。不要用换措辞的相同查询假装进展。

## 计划评测

不只评最终成功，还要测：

- dependency validity 与可执行任务比例；
- 完成证据是否满足 rubric；
- 不必要任务/工具调用；
- replan 次数与原因正确；
- 预算、授权和审批违规为零；
- 失败后恢复与 compensation；
- 成功率、延迟、成本和人工介入。

场景覆盖工具失败、数据变化、歧义、无解、预算耗尽、审批拒绝和恶意 observation。用固定工具 fixture 对比无计划、静态计划与动态计划。

## 小结

可靠 planning 是一个受边界约束的状态机：Goal/Constraints 与完成 rubric 锁定，任务以 DAG 表达依赖和证据，Act/Observe 提供可审计反馈，Replan 只修改未完成部分。预算、审批和 Loop Guard 让动态性服务于目标，而不是变成无限自治。

## 练一练

### 高频考点题 1：任务完成的判据

计划中的一个任务什么时候才能标记为 done？

- A. Agent 说「已完成」
- B. 完成证据满足 done-when 的要求
- C. 工具调用没有报错，并且模型在回复里说明已经完成
- D. 执行时间超过预期

**答案：B。** Done 要靠证据，不是靠 Agent 的自述。把任务写成带依赖、输入输出、owner 和 done-when 的 DAG，才能验证和恢复。

### 高频考点题 2：什么时候重新规划

下面哪种情况通常不需要重写整个计划？

- A. 一次工具调用超时
- B. 工具返回永久错误
- C. 关键假设被证伪
- D. 用户改变了目标

**答案：A。** 单次超时通常先按重试策略处理。永久错误、假设被证伪、依赖数据变化、预算不足、用户改目标才是重新规划的触发条件；重规划只改未完成部分，不改写已完成任务和外部副作用。

### 高频考点题 3：无进展检测

下面哪种做法能更早发现 Agent 在原地打转？

- A. 只设置一个很大的最大轮数
- B. 每次换一种措辞再查一遍，增加命中新信息的机会
- C. 检测重复调用、相同错误、计划无变化、证据不增长
- D. 增加并发数

**答案：C。** 只靠最大轮数终止太晚。换措辞重复同一查询只是假装有进展；检测到无进展时应总结已尝试的内容、阻塞条件和需要用户补充的最小输入。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [字节 Agent 开发二面（2026 年 7 月）](../../../interview/bytedance/base/bytedance-base-7.md)
- [百度后端一面：ReAct、规划与流式工具参数](../../../interview/baidu/ai/baidu-ai-4.md)
- [阿里大模型算法校招：Attention、后训练与 Agent 评测](../../../interview/alibaba/ai/alibaba-ai-24.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [Yao et al. — ReAct](https://arxiv.org/abs/2210.03629)
- [Wang et al. — Plan-and-Solve Prompting](https://arxiv.org/abs/2305.04091)
- [OpenAI Agents SDK — Running agents](https://openai.github.io/openai-agents-python/running_agents/)
