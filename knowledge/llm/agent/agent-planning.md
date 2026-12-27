Agent planning 把目标、不可变约束、依赖、完成证据和预算变成可执行状态，观察新结果后可重新规划，但不应改变授权、用户目标或已提交的副作用。

用户要一份截至 6 月 30 日的对账草稿，允许读取主表和已批准的同日归档，不许外发。主表现在读不到，Agent 能换数据源吗？先确认仍有读取权限，再检查归档日期。如果手里只有 6 月 29 日的快照，就得停下，不能把前一天的数填进去交差。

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

规划先固定结果和边界。`goal` 是生成本地对账草稿，`successRubric` 要求能追溯到当日数据且合计正确。上面的类型是节选，实际还要记下账期、调用次数上限和约束版本。换数据源时仍要遵守原限制。更改目标须经用户确认，政策限制也只有获授权的一方才能调整。

## Task DAG 胜过线性清单

先把任务拆成三步。A 确认账期，B 读取主表，C 根据读取结果生成并核对草稿。箭头 `A → B → C` 表示后一步要用前一步的结果。这是一张最简单的有向无环图（DAG）。下面的类型只列出依赖、动作、证据和状态，实际调度还可记录负责人和输入输出。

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

依赖都完成才有资格进入 `ready`。执行器还要查权限、预算和资源冲突，互不依赖的任务才有机会并行。比如 B 的工具调用成功，却返回 6 月 29 日的数据，B 就不能标为 `done`，C 仍须等待。Done 由验收证据决定，例如测试输出、文件 hash、API 状态或必要的用户批准。看图时沿这条依赖找出谁负责核对回执。

<iframe
  src="/archify/agent-planning.html"
  title="Agent 任务规划与有限重规划交互架构图"
></iframe>

*图：沿“Goal Envelope → Planner → Task DAG → Executor → Observer”阅读，再切换视图检查完成证据、预算、审批和 Loop Guard 如何限制 Replan；也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-planning.html)。*

## Plan、Act、Observe 分开

计划器选出可执行的下一步，执行器调用工具，观察器核对返回的日期、来源和内容，再把结果写入状态。工具返回的自由文本无权修改目标。假设 6 月 30 日只有两笔收入 30 元和 20 元，C 的草稿应该列出这两笔，合计 50 元。工具返回“生成成功”却写成 51 元，验收仍然失败。

[ReAct](https://arxiv.org/abs/2210.03629)研究将 reasoning trace 与 task-specific actions 交错，让行动从外部环境获取信息，观察又帮助更新计划和处理异常。工程实现不必暴露私有推理文本；保留可审计的 action、observation、decision reason 和 plan diff 即可。

## 何时 Replan

先判断当前路径是否还能走。只读查询偶发超时，在权限和预算允许时可以有限重试。若已确认本期主表不可用，就要换一条获准的路径。依赖数据变化、预算不足、用户确认了新目标，也可能需要重新规划。

Replan 的输入是当前 envelope、未完成任务、结构化 observation 和剩余预算。输出 plan diff，可新增、删除或变更待执行任务的依赖和验收；已完成任务和外部副作用须保留。

假设 A 已完成，B 查主表失败，C 还在等 B。把待执行路径中的 B 换成读取同日归档的 B2，**同时把 C 的依赖改成 B2**。否则 C 还在等一个已移除的任务。下面的计划差异（plan diff）只描述依赖和动作的变化。历史里仍保留 A 的证据及 B 的失败记录。

```json
{
  "reason": "required dataset unavailable",
  "remove": ["B"],
  "add": [{ "id": "B2", "dependsOn": ["A"], "action": "use approved archive" }],
  "update": [{ "id": "C", "dependsOn": ["B2"] }],
  "unchangedConstraints": true
}
```

`unchangedConstraints: true` 只是提议者的声明。执行前还要补齐 B2 的验收条件和初始状态。调度器对照已确认的约束检查新计划，拒绝悬空依赖和环。若归档权限被撤销，B2 必须在调用前停下。若返回的快照过期，B2 不能通过验收。只有拿到有效的当期证据，C 才能继续。

## 分解要适度

[Plan-and-Solve](https://arxiv.org/abs/2305.04091)先制定计划把任务分为子任务，再逐项求解，以减少多步推理中的遗漏。它的论文结果针对特定推理数据集；生产计划还需要工具、权限和副作用状态。

任务过粗无法验证和恢复，过细则管理成本超过执行。好的粒度通常对应一个可重试、可验证、单 owner 的操作。模型生成内容和外部写入分开：先 draft/validate，再 approval/publish。

## 预算包围循环

假设 B 已失败，剩余调用额度是 2 次。读取归档和生成草稿各用一次，核对合计在本地完成，正好够用。若只剩 1 次，按这两步都要完成才交付的约定，先停下说明还差 1 次。重规划不会重置前面花掉的额度。

时间、费用、轮次、工具调用次数、token 和重规划次数可以分别设上限。并发派发前应先预留额度，避免两个任务都花掉最后一次机会。

当前 OpenAI Agents runner 文档中的 [Running agents](https://openai.github.io/openai-agents-python/running_agents/)展示了模型输出、工具调用/交接结果再进入下一轮的运行循环，并提供最大轮次限制。具体 SDK 行为会变化，但有界循环是通用安全要求。

## Approval Boundary

计划可以提前标记需要审批的任务：付款、删除、发布、外部消息、权限变更。审批绑定 exact action、参数 hash、计划版本和过期时间；replan 改参数后旧批准失效。

本例的授权到草稿为止。即使已经验收合格，也不能加一步“发给客户”。需要外发时，先由用户明确改变授权范围，再按策略取得对应批准，执行时重新核验。把一次高风险动作拆成几步，也要按最终会产生的影响审批。

如果另一次获准的写入已经发出却超时，请求可能根本没生效，也可能已成功但回执丢了。先按操作标识查证结果。只有能确认未生效，或服务端明确支持同一操作的幂等重试且这次复用原幂等键和参数，才在授权和预算内[考虑重试](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)。仍然不清楚就标为 `blocked`，不自动再写。确需补偿时，另记一次经过授权的操作，保留原执行记录。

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

重规划时先说清哪条证据变了。主表不可用，可以换获准的同日归档，同时更新依赖它的任务。日期不对、权限撤销或预算不够，就写明卡在哪里。能换的是后续路径，已经发生的操作、已用额度和用户确认的目标都要保留。

## 练一练

### 高频考点题 1：任务完成的判据

计划中的一个任务什么时候才能标记为 done？

- A. Agent 说「已完成」
- B. 完成证据满足 done-when 的要求
- C. 工具调用没有报错，并且模型在回复里说明已经完成
- D. 执行时间超过预期

**答案：B。** Done 要靠证据，不是靠 Agent 的自述。把任务写成带依赖、输入输出、owner 和 done-when 的 DAG，便于验证和恢复。

### 高频考点题 2：什么时候重新规划

下面哪种情况通常不需要重写整个计划？

- A. 一次工具调用超时
- B. 工具返回永久错误
- C. 关键假设被证伪
- D. 用户改变了目标

**答案：A。** 单次超时先核对失败类型。暂时性只读请求可有限重试；写入结果未知则先对账。永久错误、假设被证伪、依赖数据变化、预算不足、用户改目标才是重新规划的触发条件；重规划只改未完成部分，不改写已完成任务和外部副作用。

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
