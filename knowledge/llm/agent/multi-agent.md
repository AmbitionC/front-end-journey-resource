店铺 A 的支付金额下降，流量和支付错误都要查。一个 Agent 同时发两条查询，和两个 Agent 各自追查，有什么区别？关键在第一批结果回来后，谁要看哪些证据，才能决定下一步。

> **30 秒答法**　在支持并行调用的环境里，先让一个 Agent 并行查两边的数据。如果两边都要根据各自的结果反复追查，只需交回少量证据，就值得试两个独立上下文。如果每一步都得等对方确定口径，就先共用一个主循环。拆分或合并的收益要在同样的任务和总预算下比较，不能从几家企业的做法推断行业趋势。

## 单 Agent 与多 Agent 的适用条件

部分企业正在把路由、规划或领域子任务并回主循环。Anthropic 应用 AI 团队在 [2026 年 10 月 22 日的文章](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop)里对比了几个企业部署。在这些部署中，按需加载技能的单 Agent 方案经常比按领域拆分的方案质量更好，单任务成本和延迟也往往更低。其中一家客户报告，单循环的运行速度约为自家多 Agent 方案的 2 倍。这个数字只代表该客户的比较。

把这些经验用到自己的项目时，可以检查三件事。

1. **交接有没有漏信息**。如果支付分支交回的摘要没写是否扣除退款，主循环就难以核对金额。共用上下文可以减少这类交接。
2. **上下文花在了哪里**。若大量篇幅来自暂时用不到的技能和工具说明，先试渐进式披露（progressive disclosure），按需加载。若篇幅来自两个分支各自要读的大量日志，再考虑分开。
3. **原来的拆分理由还成立吗**。模型或工具变更后，用同一批任务重新比较，检查合并后是否更容易选错工具或漏掉指令。

文章还提到一种风险。每个团队各做一个子 Agent，平台团队再加一个调度器，架构就可能照搬组织分工，这是一种与康威定律相关的风险，不意味着按组织边界拆分必然失败。各团队的局部评测都通过，合起来仍可能漏掉用户要求。

换到能沿多个方向独立查资料的任务，结果就可能不同。Anthropic 在 [2025 年 6 月 13 日的研究系统报告](https://www.anthropic.com/research/multi-agent-research-system)中介绍了一项内部研究评测。由 **Claude Opus 4 主 Agent 搭配 Claude Sonnet 4 子 Agent** 的系统，相比**单个 Claude Opus 4**，表现相对提升了 **90.2%**。这项相对提升不能换算出绝对成功率，也不等于提高了 90.2 个百分点。两组模型配置不同，报告也没有说明这项比较固定了相同的总 token 预算。

同文另报的用量数据以**普通聊天**为基准。Agent 通常消耗约 4 倍 token，多 Agent 系统约 15 倍。不能把 15 倍当成上面两组的用量比，也不能把全部提升归给拆分本身。

**如果已经拆多了，怎么收回来**：一次只折叠一个子 Agent，把它的说明改写成主循环可以按需加载的技能；每改一步都用同一套评测集跑多次对比，效果不退步再继续，成本最好也一起看。

下面用一个具体任务，看多 Agent 什么时候真的有用、怎么设计才不出错。

## 从一个数据异常归因任务开始

假设用户问：“店铺 A 在 2026 年 10 月 1 日支付金额下降，查原因，只读分析，不改业务配置。”系统已有订单、流量和支付错误三类查询工具。所有方案都要使用同一数据快照、租户 A 的权限范围和相同截止时间，输出有证据的原因及无法确认之处。

朴素方案是一个 Agent：接收问题，查询三类数据，发现支付错误异常后追查具体渠道，形成报告。这是有效基线。**单 Agent 不等于串行工具调用**：模型可以在同一轮提出多个独立调用，运行时也可以并发执行；有数据依赖的调用仍须等待前置结果。OpenAI 的 [Function calling 文档](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling)说明了多调用模式及支持范围（滚动文档，核验于 2026-10-02）。并行执行工具与多个 Agent 分别进行多轮探索，是两个设计维度。

只有当某个分支需要反复观察、改查询、消化大量局部证据时，独立上下文才可能带来额外价值。例如流量分支先按来源拆分，再追踪活动结束；支付分支先按渠道拆分，再查看失败码。两者暂时互不依赖，可以各自探索后汇总。[Anthropic 的研究系统经验](https://www.anthropic.com/engineering/multi-agent-research-system)解释了这种独立上下文与结果压缩的作用，也指出高依赖、需要共享大量上下文的任务不一定适合多 Agent；其研究产品经验不能当成所有业务的收益保证。

只改一个条件。支付分支现在必须查“流量分支刚定位到的那批访客”的失败码。人群范围还没确定时，先查全店失败码，统计对象就变了。应先确认这批访客的筛选条件，再按同一范围查支付。即使有两个 Agent，这两步也得按依赖顺序执行。

## 最小两级系统怎样跑完一次任务

这里的两级是“主 Agent → 专项 Agent”，层级按决策关系计数，工具和确定性校验器不自动算成 Agent。Agent 是能够根据工具反馈继续决定动作的执行循环；固定 SQL、类型检查或结果合并函数是程序步骤。

主 Agent 持有用户目标和全局进度。它提出流量与支付两个子任务；运行时校验任务契约、权限与预算后，才创建独立执行会话。流量 Agent 收到店铺、时间窗口、指标定义、数据快照和输出格式；它请求查询，运行时检查参数并执行，外部系统返回聚合结果。流量 Agent 据此决定下一次查询，最终交回“观察、假设、证据引用、未完成项”。支付 Agent 按相同契约完成另一分支。

主 Agent 收到结果后不能把两段自然语言直接拼成结论。它先检查是否在同一时间窗口和口径上比较；若支付分支说“退款增加”，但原始指标是“支付金额”，还要确认退款是否影响该指标。缺证据的结论退回补查，无法补齐则保留不确定性。最后由运行时检查引用、禁止写操作等不变量，再返回报告。

下面的图适合观察“契约进入独立探索，证据回到汇总，再经过校验”的方向。两个专项之间标的“可并行”只表示可以同时执行，不能据此假设 worker 必须互发消息；权限仍由运行时校验。

![主智能体持有目标并提出子任务，运行时校验任务契约、权限和预算后创建流量、支付两个独立执行会话；两者可并行，各自交回观察和证据；汇总时先核对口径和出处，缺证据就退回补查，最后输出含不确定项的报告](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/multi-agent-orchestrator-worker-tradeoffs-anim.dark.png)
*图：模型提出分工和查询，运行时决定能否执行；只有带来源的结果才进入汇总。图中两个专项节点是结构示意，不规定本例必须用两个。*

## 为什么“三级职责清晰”还不足以证明必要

可以把两级扩展成“主 Agent → 领域负责人 → 执行 Agent”。支付负责人分配银行、钱包等执行分支。这增加一次决策与一次交接，也增加信息压缩、等待和错误传播的机会。

先问中间层是否会做真正的动态决策。如果支付分析每次都固定查三张表、按相同规则合并，那么函数或任务图已经能表达这个流程；让一个 LLM 再复述规则未必有价值。如果不同异常会临时引入不同分支，负责人需要根据局部证据修改计划，且主 Agent 无须读完整支付日志，中间层才有待验证的理由。[Building effective agents 的 Orchestrator-workers 小节](https://www.anthropic.com/engineering/building-effective-agents#workflow-orchestrator-workers)区分了预定义并行与动态拆分；这里的三级选择是基于该区别的工程推论，并非文档推荐的固定层数。

用相同输入和约束比较以下方案，才知道收益来自哪里：

| 方案 | 谁决定下一步 | 要检验的原因 |
| --- | --- | --- |
| 单 Agent + 并行工具 | 一个模型循环；运行时并发独立查询 | 原问题是否本来就能由一个上下文解决 |
| 确定性编排 + 专项调用 | 程序固定分支和合并规则 | 分工、并行是否已经够用，是否需要动态编排 |
| 两级 Agent | 主 Agent 动态派发，专项 Agent 自主探索 | 独立上下文和局部探索是否改善任务成功 |
| 三级 Agent | 中间负责人再动态拆分与收敛 | 多一次决策是否减少主 Agent 负担并弥补交接成本 |

预算要计入所有 Agent 的 token、工具调用、重试和汇总，不能给三级方案更多资源后把收益全归因于层级。先在同模型与同总预算下做比较，再报告各方案达到目标质量需要的资源。按相同用例配对、多次运行，观察结论正确、证据完整、约束遵守、耗时和总成本，并单列复杂支付切片。另做“拿掉中间负责人、保留执行分支”的消融；如果效果不退化，就没有证据支持保留该层。

这些是实验设计，不是本文完成的性能实验。相同数据并不保证相同轨迹，因此还要报告失败样本与波动，不能以一次更快或一句“角色更专业”作为结论。

## 主子上下文怎样避免丢字段和串状态

任务契约最好把机器必须使用的字段与可压缩解释分开。以下是应用层数据示意，未在完整 Agent 环境运行：

```json
{
  "task_id": "pay-analysis-1",
  "parent_task_id": "shop-a-1",
  "tenant_id": "A",
  "snapshot_id": "snapshot-42",
  "time_window": {"start": "2026-10-01T00:00:00Z", "end": "2026-10-02T00:00:00Z"},
  "metric": "paid_amount_before_refund",
  "allowed_actions": ["read"],
  "question": "解释支付金额下降",
  "required_output": ["observations", "evidence_ids", "uncertainties"]
}
```

主 Agent 的摘要只写“查支付下降”，很容易丢掉退款口径、快照版本或只读约束。运行时应检查必填字段、字段值和证据是否可访问，子 Agent 也应在开始前确认口径；缺关键字段时退回补齐，不能猜。JSON Schema 可以限制结构，却不能证明“paid_amount”与用户要的业务含义一致。

独立 session 隔离对话历史，业务隔离还涉及租户数据、缓存键、工作目录、存储命名空间、工具凭证和日志。两个 Agent 使用不同 session ID，却写同一个 `result.json` 或复用跨租户缓存，仍会串状态。只读证据可以共享；可变任务状态宜有明确所有者。worker 返回带任务 ID、快照和版本的结果，由父运行时校验后合并；重复回报按幂等键去重，旧版本不得覆盖新结论。

更多摘要丢字段和迟到覆盖的处理见[会话摘要与证据保真](./agent-memory-summarization.md)。

## 协作范式与终止条件

点对点对话适合两个执行者交换局部问题，但也可能反复讨论而无进展；中央调度适合本例按任务 ID 汇总；固定阶段流水线适合输入输出可预测的流程；状态图适合显式分支、重试和恢复。框架名称不是选型依据，要看它能否表达所需状态、依赖和恢复语义。

多一个评审 Agent 也不自动带来独立验证。如果它只读上游结论，可能重复相同误解；应提供原始证据和独立判据。最大步数、递归深度、每任务超时、总预算和显式完成条件分别限制不同问题。达到上限时返回已确认事实、未完成项和阻断原因；循环计数器只能止损，不能证明任务完成。

本例若每一步都依赖上一条查询，且任务必须在很短延迟内返回，额外交接会成为负担，应优先单体或固定流程。如果新增领域负责人能在大量局部日志中独立决定分支，且受控评测显示同预算下改善任务成功，三级才有保留依据。子任务模型大小也要按切片验证，不能默认“子 Agent 用小模型一定划算”。

## 面试口述短答

“我默认用一个 Agent 加按需加载的技能，不会因为职责清晰就拆。先用能并行工具的单 Agent 和确定性编排做基线；专项 Agent 的理由是独立多轮探索和上下文隔离，中间负责人的理由是证据驱动的动态拆分。所有层都用契约传目标、权限、版本和证据，在同总预算下消融中间层，看任务成功和交接错误。固定流程或强依赖任务没有足够收益时，我会减少层级。”

## 追问练习

下面三个追问用来检验你是否真的想清楚了。

1. **三个分支每次查询都固定，只需并行，为什么不让主 Agent 再动态分工？** 要点：确定性编排能保留并行和专用提示，减少不必要决策；只有输入改变导致分支无法预定时再测动态编排。对应“三级必要性”。
2. **三级正确率提高了，但 token 也增加了一倍，能证明层级有效吗？** 要点：先做同总预算对比及拿掉中间层消融；另外报告达到同质量的资源需求，区分多花资源与架构收益。
3. **两个独立 session 的 worker 都更新共享结论，先回来的新证据被旧结果覆盖，怎样修？** 要点：给共享状态设所有者，结果携带版本与快照，运行时做冲突检查和幂等合并；session 隔离不能替代状态一致性。

## 练一练

### 高频考点题 1：什么时候值得拆成多 Agent

下面哪种情况最能支持把任务拆给独立的专项 Agent？

- A. 三个分支每次都固定查三张表、按相同规则合并
- B. 架构图上分三层，看起来职责更清晰，也便于以后扩展
- C. 每一步都依赖上一步的结果，而且必须在很短时间内返回
- D. 某个分支需要反复探索、消化大量局部证据

**答案：D。** 固定流程用函数或确定性编排就够；强依赖、低延迟的任务多一次交接就多一份负担。拆分要由真正的动态决策和上下文隔离需求来证明。

### 高频考点题 2：任务契约

主 Agent 给支付分析子 Agent 的任务只写了一句「查支付下降」。最可能出现什么问题？

- A. 没有问题，子 Agent 会从共享上下文里自己推断出需要的约束
- B. 丢掉口径、快照、时间窗口等约束，结果和主任务对不上
- C. 子 Agent 一定会拒绝执行
- D. token 消耗会变少，是好事

**答案：B。** 机器必须使用的字段（租户、快照、时间窗口、指标口径、允许动作、输出要求）要写成结构化契约，由运行时检查必填字段，不能只靠一句摘要传递。

### 高频考点题 3：怎么证明多一层真的有用

三级方案比两级方案正确率高了，但 token 也多了一倍。怎么判断层级是否真的有效？

- A. 相同输入和总预算下对比，并做去掉中间层的消融
- B. 正确率提高了就说明三级方案更好，token 增加是合理代价
- C. 再加一层看看效果
- D. 只比较延迟

**答案：A。** 不能给三级方案更多资源，再把收益全归因于层级。预算要计入所有 Agent 的 token、工具调用、重试和汇总。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AIDP 后端实习二面：多 Agent、RAG 与字符串](../../../interview/bytedance/base/bytedance-base-84.md)
- [小红书 AI 应用一面：RAG 评测、Skill 与平方根](../../../interview/redbook/ai/redbook-ai-20.md)
- [快手测开二面：Agent 交接、轨迹评测与业务测试](../../../interview/kuaishou/ai/kuaishou-ai-24.md)
- [小红书 Agent 开发二面：结论正确性、安全边界与本地云端扩展](../../../interview/redbook/ai/redbook-ai-3.md)
- [阿里淘天 Agent 一面：Skill、路由与灰度发布](../../../interview/alibaba/ai/alibaba-ai-13.md)
- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [快手 AI 全栈一二面：Harness、沙箱与需求交付](../../../interview/kuaishou/ai/kuaishou-ai-8.md)
- [小红书 AI 全栈实习一面：多 Agent、Skill 与 Harness](../../../interview/redbook/ai/redbook-ai-22.md)
- [快手 AI 应用服务端秋招三面：分布式 Agent、通信与 Lua](../../../interview/kuaishou/ai/kuaishou-ai-6.md)
- [腾讯 AI 应用开发面试：跨会话记忆与多 Agent](../../../interview/tencent/ai/tencent-ai-4.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [百度后端一面：ReAct、规划与流式工具参数](../../../interview/baidu/ai/baidu-ai-4.md)
- [OPPO AI 全栈一面：Prompt 到 UI、RAG 与前端性能](../../../interview/oppo/ai/oppo-ai-2.md)
- [腾讯 AI 后端实习面经：编排、重试与知识库更新](../../../interview/tencent/ai/tencent-ai-19.md)
- [字节火山引擎后端一面：DDD、Eino 编排与堆实现](../../../interview/bytedance/base/bytedance-base-90.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [字节 AI 全栈实习一面：多 Agent 编排与海量 URL Top-K](../../../interview/bytedance/base/bytedance-base-68.md)
- [小红书 Agent 开发一面：多智能体、Memory 与广告投放优化](../../../interview/redbook/ai/redbook-ai-1.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [腾讯 PCG 暑期一面：检索一致性、多智能体调度与超时恢复](../../../interview/tencent/ai/tencent-ai-22.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [字节抖音电商 Agent 一面：分层、上下文与 GRPO](../../../interview/bytedance/base/bytedance-base-21.md)
- [阿里云 AI 应用二面：评测、工作流与日志分析](../../../interview/alibaba/ai/alibaba-ai-35.md)
- [字节 Agent 实习：生成质量、多智能体与缓存](../../../interview/bytedance/base/bytedance-base-52.md)
- [蚂蚁暑期面经：线程池、数据来源与多 Agent 评测](../../../interview/antfin/ai/antfin-ai-14.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
<!-- interview-source-history:end -->

## 参考资料

- [Anthropic — Building effective agents，工作流与动态 Agent 的区别](https://www.anthropic.com/engineering/building-effective-agents)（2024-12-19；架构相关小节核验于 2026-10-02）。
- [Anthropic — How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)（2025-06-13；核验于 2026-10-02；产品经验不等于本业务基准）。
- [OpenAI — Function calling：执行循环与并行调用](https://developers.openai.com/api/docs/guides/function-calling)（滚动文档，核验于 2026-10-02）。
