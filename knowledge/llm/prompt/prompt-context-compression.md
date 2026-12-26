用户先说“周五可以发布”，后来改口“周五不要发布，只给我看草稿”。一段根据旧消息生成的摘要这时才写回来，里面还留着“周五可以发布”。日期没变，但用户已经撤回许可，按旧摘要做就会发错。

上下文压缩要在有限的 token 预算里，让模型读到继续任务所需的指令和证据。这个例子里，应用还得先查最新决定，拦住过期摘要，停在草稿阶段。

## 先定义不可损失的信息

压缩前先分清三件事。**指令**说明用户现在要什么。**证据**是能核对这件事的原话、时间和出处。**执行状态**由程序记录，例如当前版本、是否允许发布、是否已提交。摘要便于阅读，执行器仍要从可信记录核对当前状态和授权。

分配预算时，可以再把要送给模型的内容划成两区。

- **保护区**：高层指令、用户当前目标、关键事实、原始引文、来源 ID、权限状态、数字单位和时间顺序；
- **候选区**：重复历史、寒暄、低相关片段、已被可靠结构化的冗长描述、可重新获取的中间结果。

保护区里的关键含义和出处需要保留。涉及精确日期、否定条件、合同条款或代码时，优先保留原句或可核对的原文引用。旧许可即使需要留作历史证据，也要标明已失效。

## 四类压缩手段

**裁剪**是把重复、无关或已过期的片段移出本次输入。裁掉早先的搜索日志，模型这轮就看不到那些细节。以后能否找回，取决于原始记录有没有另存、是否仍可访问。

**抽取**指从原文选出关键句、表格行或字段。比如直接保留用户撤回发布许可的那句话，连同来源轮次一起交给模型。

**摘要**用更短的话重述背景。它能把多轮来回合成几句话，也可能漏掉“不”，或把两次先后不同的决定合成一条。

**学习式压缩**让模型参与筛选或改写，也可以和抽取、裁剪结合。[LLMLingua](https://arxiv.org/abs/2310.05736) 把预算分配和逐步筛选 token 结合起来。[LongLLMLingua](https://arxiv.org/abs/2310.06839) 进一步考虑长输入中关键信息的密度与位置。论文中的压缩倍数要和实验任务、模型及质量指标一起看。

## 预算流水线

![原始上下文分成保护区和候选区：系统指令、用户目标、关键事实与引文、权限与来源 ID 优先进入预算，可以缩短但语义和出处不能丢；重复历史、寒暄、低相关片段等候选先排序，再删除、抽取，必要时才摘要；组成预算内上下文后做任务评估和保真检查，不过就降低压缩率或重新检索](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/prompt-context-compression-budget-anim.dark.png)
*图：压缩后必须检查证据、顺序与引用；缺失时回到选择阶段，而不是继续回答。*

先查目标模型如何计算上下文窗口。以 [Claude 的窗口说明](https://platform.claude.com/docs/en/build-with-claude/context-windows)为例，回答本身也要占用空间。先给固定指令、用户问题、预期输出和余量留位置，再给证据与历史分配预算。下面是一种安排。

1. 用目标模型 tokenizer 计算各区块成本；
2. 标记保护事实、引用、顺序和权限状态；
3. 按任务相关性、来源质量、新鲜度和冗余度排序候选；
4. 先删除，再抽取，必要时才摘要或学习式压缩；
5. 组合成预算内上下文，保留来源映射；
6. 运行任务评估与信息保真检查；
7. 失败则降低压缩率、重新检索或请求缩小任务范围。

假设只计算历史文本，用同一套分词器从 2,000 个 token 缩到 500 个，体积剩下四分之一，少了 75%。如果压掉的恰好是撤回许可的那句话，任务就可能失败。这个比例只能回答“少送了多少历史文本”。

## 对话历史怎样压缩

回到周五发布的例子。假设程序把两次决定分别记为 v7 和 v8。v7 允许周五发布，v8 只允许展示草稿。摘要任务开始时读的是 v7，提交时当前版本已是 v8。此时拒绝让这份摘要替换当前决定，保留用户的新原话，按 v8 重建上下文。执行器另查当前权限，不能发出发布请求。

再看另一种失败。假设用户最后说的是“周五不要发布，改到周一，发布前再问我”。这次摘要基于最新版本生成，却只写“周五不要发布，改到周一”。版本和否定词都对，漏掉的是确认条件。周一到了也只能先问，不能直接发布。验证时要逐项对照原话，无法确认授权就停止执行。

一种做法是保留最近几轮原文，把更早的背景交给摘要。单独记录当前决定、来源轮次、未决问题和已执行动作，用户改口就更新对应字段并标明旧值失效。即使摘要生成时完全正确，之后也可能撤回授权。到实际发布时仍要由执行层核对最新状态与获准范围，不能把准备好的摘要当作授权凭证。

## 多轮摘要和流式输出怎样配合

上下文维护决定下一次模型调用读到什么，流式输出决定本次结果怎样逐步交付。一个请求先固定会话版本、近期原文与已验证摘要，按预算组装输入，再消费带类型的模型增量。应用可把输出经 SSE 等协议转发，但不能把一个网络读取块当作完整事件，更不能把工具参数增量当作已完成的工具调用。[WHATWG 事件流规范](https://html.spec.whatwg.org/multipage/server-sent-events.html#parsing-an-event-stream)规定事件流按 UTF-8 解码、逐行解析，遇到空行时按规则尝试派发事件，数据缓冲为空时不派发；模型事件的完成语义仍由对应供应商合同决定。

一种应用层提交方案是：为请求分配稳定 ID，展示增量的同时将临时输出与已完成消息分开，收到明确完成结果后再提交会话；取消、断连与异常分别记录状态，不默认把半截答案写成完整事实。摘要任务记录覆盖游标和基准版本，迟到结果通过条件写入拒绝覆盖新消息；摘要只覆盖已提交的消息范围。这里描述的是可选工程设计，SSE 自身不提供消息幂等、事务提交或摘要并发控制。摘要状态协议可继续读[会话摘要、压缩与记忆提炼](../agent/agent-memory-summarization.md)，供应商事件适配见[模型供应商抽象层](../dev/llm-provider-abstraction.md)。

## OpenClaw 怎样控制长会话的上下文增长

回答具体框架时，要把“缩小下一次请求”与“长期保存信息”分开。以下按 2026-11-04 核验的 OpenClaw 官方文档解释内置路径；模型提供商、上下文引擎、插件和版本可能改变具体行为，不能从框架名推断所有部署都使用相同策略。

| 机制 | 改变什么 | 保存在哪里 |
|---|---|---|
| Compaction | 将较早消息压成摘要，保留近期消息 | 内置路径把摘要存进会话记录（transcript），供后续请求使用 |
| Session pruning | 为当前模型请求裁剪较旧的工具结果 | 仅改变请求中的工作视图，不因此改写磁盘 transcript |
| Memory flush | 在压缩前给 Agent 一次保存持久信息的机会 | Memory Core 写入工作区笔记；其他插件可通过自己的持久化工具保存 |

[Compaction 文档](https://docs.openclaw.ai/concepts/compaction)说明前两者的区别，也说明压缩可以在接近窗口上限或溢出恢复时发生。它们没有扩大模型的硬窗口：即使旧记录还在磁盘，也不代表下一次调用已读取这些记录。提供商原生压缩与内置摘要的路径还需分别核对，不能把一条初始化配置当成所有后端的共同保证。

[Memory 文档](https://docs.openclaw.ai/concepts/memory#automatic-memory-flush)把 flush 定义为可选维护。Memory Core 的文件写入需要可写工作区；插件持久化工具仍受原会话的访问范围和策略限制。该步骤可能跳过或失败，因此“启用了 flush”不能证明每条重要事实都已保存；要检查实际笔记或记录，再决定是否需要回读原文。长期文件、索引与召回的分工见[短期记忆、长期记忆与检索](../agent/agent-memory.md)。

拿开头的例子检查这三步。裁剪旧工具输出后，调用和结果还能对应吗？撤回许可的原话还在吗？摘要里，旧许可是否仍被当成当前决定？若确实需要持久保存，写入有没有成功？OpenClaw 的降级检查点可能缺少旧细节，`/status` 能提示降级，具体决定仍要回到原始记录核对。

## 文档与检索结果怎样压缩

先检索再压缩，通常比先对整个语料做一个总摘要更可控。对每个候选片段保留文档 ID、段落位置、时间与权限标签；相似片段可以去重，但相互冲突的来源必须并列。

[Lost in the Middle](https://arxiv.org/abs/2307.03172) 在多文档问答和键值检索实验中发现，把相关信息移到长输入中间时，一些模型的表现会明显下降。窗口装得下这条证据，仍不能保证模型会用对。排查时先检查关键句还在不在，再固定内容、只换位置做对照。

## Agent 训练中把压缩记成显式状态或观测转移

在长时序 Agent 训练里，两条历史可能压成相同的摘要。若训练记录只剩摘要，就难以分清错误发生在早先的工具选择、摘要遗漏，还是后续的策略决策。

若训练算法要用旧策略的动作概率计算更新，就要另存对应的动作和对数概率。在授权与保留范围内记录原始轨迹或可追溯引用、环境与压缩器版本、输入区间和压缩结果。若压缩由环境自动触发，可把它记为观测变化。若策略主动选择“现在压缩”，则要按训练算法记录这个动作。分开评估状态恢复、关键信息保真和最终任务成功，便于判断问题出在哪一步。

如果压缩策略发生变化，应视为环境或观测函数版本变化，不能把新旧轨迹直接当作同分布样本。相关的信用分配问题见[Agentic RL：长时序信用分配与策略优化](../agent/agentic-rl.md)。

## 怎样验证保真度

建立与任务相关的检查，而不是只比较摘要相似度：

- **事实覆盖**：保护事实、数字、否定词和单位是否保留；
- **关系覆盖**：因果、先后、主体与例外条件是否正确；
- **证据追溯**：每条摘要声明能否定位到原文；
- **冲突保留**：不同来源的分歧是否被错误合并；
- **任务效果**。对照独立的正确答案或验收条件，分别检查压缩前后的回答、引用与拒答。两次都错也会得到一致的结果。
- **成本效果**：token、延迟、检索与压缩本身的成本是否下降。

[LongBench](https://arxiv.org/abs/2308.14508)覆盖多种长上下文任务，提醒我们不能只用单一“针检索”验证压缩。摘要、代码、多文档问答和 Few-Shot 上的可损失信息并不相同。

## 怎样用 usage 证明压缩有收益

先固定同一任务、输入记录、检索与工具返回、模型版本及生成参数，再比较“未压缩”和“压缩后”继续任务的表现。保存每次真实模型调用的原始 usage，并区分生成摘要、后续问答、失败重试与其他调用；不能只挑后续问答中最省的一次响应，忽略摘要器自身和重试消耗。报告时把原始 token 数、缓存命中、延迟、估算费用和任务质量分开，明确统计范围；供应商账单用于实际费用对账。

usage 是提供商对这次调用的计量结果，tokenizer 的事前估算用于预算，两者用途不同。以 [Google Gen AI Python SDK 的 GenerateContentResponseUsageMetadata](https://googleapis.github.io/python-genai/genai.html) 为例，它区分 prompt、candidates、cached content、thoughts 和工具返回等字段。[Gemini API 的 UsageMetadata](https://ai.google.dev/api/generate-content) 说明使用缓存时，prompt 计数已包含缓存内容。因此不要把 input 与 cached 无条件相加，也不要把可见回复长度当全部模型用量。跨供应商、流式或累计事件先核对对应版本的包含关系与累计语义，再聚合一次；缓存折扣、token 变少与业务费用下降不是同一指标。

在相同题集上同时比较关键事实、否定与单位、引用支持、约束遵守和最终任务成功；再保留未参与调优的样本检查泛化。只有把压缩和重试开销计入后仍有收益、关键质量未越过业务容忍边界，才能说压缩值得采用。

## 换模型时怎样处理摘要

切到模型 B 不意味着所有用户事实失效。原始消息与已确认事实应继续可追溯；模型 A 的推断、已撤回决定、过期工具结果和与目标模型不兼容的工作视图，则不能自动成为 B 的当前事实。为摘要记录覆盖消息范围、来源指纹、摘要版本、生成模型与模板版本、目标模型兼容版本，并在切换时重新检查目标模型的输入合同和 token 预算；不兼容时从原始证据与最新事实重建视图，而非继续摘要旧摘要。

异步任务携带生成时的基准摘要版本；提交时用原子条件写拒绝过期版本，只移除已覆盖前缀，保留后续消息及最新权限约束。详细的事实层、覆盖游标和迟到提交协议见[会话摘要、压缩与记忆提炼](../agent/agent-memory-summarization.md)。[LangGraph 的记忆文档](https://docs.langchain.com/oss/python/langgraph/add-memory)演示保存 summary 与移除消息，但这里的来源核验、跨模型兼容与并发提交门禁是应用设计，不是框架自动保证。

## 一个保护事实清单示例

```json
{
  "must_keep": [
    {"id": "order.total", "value": 129900, "unit": "CNY-cent"},
    {"id": "order.status", "value": "shipped", "at": "2026-07-14T09:20:00Z"},
    {"id": "policy.refund", "source": "policy-v7#section-4"}
  ],
  "chronology": ["paid", "packed", "shipped"],
  "open_questions": ["carrier_delay_reason"]
}
```

压缩器可以改写背景，但验证器应逐项检查这些字段仍存在且没有被改义。

## 何时不该自动摘要

- 需要逐字引用或法律审查；
- 代码 diff、配置和精确错误日志；
- 信息来源互相矛盾且尚未裁决；
- 高风险数字、剂量、金额和截止日期；
- 用户正在追问某个历史表述的原话；
- 缺少独立保真验证器。

这些场景优先使用抽取、分块检索或让用户缩小范围。

## 常见误区

- 以压缩率代替任务质量；
- 对摘要继续摘要，累积不可见漂移；
- 删除来源和时间，只保留流畅结论；
- 把相似但冲突的证据去重成一个；
- 压缩后不重新测试引用、拒答和位置敏感性；
- 压缩成本比节省的模型成本还高，却从不计量。

## 小结

先确认当前任务和授权，再决定哪些内容可以裁掉、哪些原句要保留、哪些背景适合摘要。最后拿原始证据和任务结果复核。周五是否还允许发布，要看最新决定和执行记录，不能只看摘要写得多短。

## 练一练

### 高频考点题 1：哪些内容不能随便压

长对话要压缩时，下面哪一项最应该放进「保护区」？

- A. 寒暄和重复的历史轮次
- B. 当前目标、关键数字和单位、来源 ID、权限和时间顺序
- C. 已经可以重新获取的中间工具输出
- D. 低相关的检索片段

**答案：B。** 保护区的内容任何变换都必须保留语义和可追溯性。A、C、D 属于候选区，可以删、抽取或摘要。

### 高频考点题 2：压缩手段的先后顺序

在预算流水线里，几种压缩手段的推荐顺序是？

- A. 先删除，再抽取，必要时才摘要
- B. 先摘要，再删除
- C. 一律用学习式压缩，压缩率最高、效果最好
- D. 统一压到原文的 30%

**答案：A。** 删除最便宜、最可解释；抽取保留原句可追溯；摘要压缩率高但容易遗漏、合并冲突或事实漂移。也不要把固定压缩比例当唯一目标。

### 高频考点题 3：不适合自动摘要的内容

下面哪种内容最不适合交给模型自动摘要？

- A. 早期的闲聊记录
- B. 已经结束的子任务过程描述
- C. 代码 diff、配置和精确的错误日志
- D. 重复出现的背景介绍

**答案：C。** 需要逐字引用的内容、代码和配置、精确日志、未裁决的矛盾信息、高风险数字和截止日期，摘要一改写就可能出错，应保留原文或引用。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [阿里淘天 Agent 一面：Skill、路由与灰度发布](../../../interview/alibaba/ai/alibaba-ai-13.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [快手 AI 应用服务端日常实习一面：协作、上下文与评测](../../../interview/kuaishou/ai/kuaishou-ai-7.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../../interview/bytedance/base/bytedance-base-43.md)
- [阿里控股 Agent 开发一面：项目设计、Harness 与会话状态](../../../interview/alibaba/ai/alibaba-ai-34.md)
- [大疆创新 AI Agent 开发面经：容错、Token 与后端基础](../../../interview/dji/ai/dji-ai-1.md)
- [快手 AI 应用一面：沙箱中的 Skill、工具调用与记忆压缩](../../../interview/kuaishou/ai/kuaishou-ai-12.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [快手 Agent 开发二面关联题单：Hooks、锁与设计模式](../../../interview/kuaishou/ai/kuaishou-ai-22.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [小红书 PE 一面：订单号、上下文摘要与执行范式](../../../interview/redbook/ai/redbook-ai-14.md)
- [百度 AI 应用社招一面：工作区权限、工具发现与上下文](../../../interview/baidu/ai/baidu-ai-7.md)
- [百度大模型研发一面：Context、Harness 与 RAG](../../../interview/baidu/ai/baidu-ai-1.md)
- [字节 Agent 开发一面：评分、Harness 与任务可靠性](../../../interview/bytedance/base/bytedance-base-57.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-37.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [腾讯营销后端一面：Skill 加载、上下文压缩与多路归并](../../../interview/tencent/ai/tencent-ai-21.md)
- [腾讯微信支付后台开发日常实习一面](../../../interview/tencent/ai/tencent-ai-5.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../../interview/bytedance/base/bytedance-base-56.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [小红书一面：检索评测、上下文压缩与任务幂等](../../../interview/redbook/ai/redbook-ai-4.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [WHATWG HTML：SSE 事件流的解码、行与事件边界](https://html.spec.whatwg.org/multipage/server-sent-events.html#parsing-an-event-stream)

- [LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models](https://arxiv.org/abs/2310.05736)
- [LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression](https://arxiv.org/abs/2310.06839)
- [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)
- [LongBench: A Bilingual, Multitask Benchmark for Long Context Understanding](https://arxiv.org/abs/2308.14508)
- [Google Gen AI Python SDK：GenerateContentResponseUsageMetadata](https://googleapis.github.io/python-genai/genai.html)
- [LangGraph：Memory，Summarize messages](https://docs.langchain.com/oss/python/langgraph/add-memory)
- [OpenClaw：Compaction，持久摘要、请求裁剪与降级边界](https://docs.openclaw.ai/concepts/compaction)（滚动文档，2026-11-04 核验）。
- [OpenClaw：Memory，压缩前的可选持久化](https://docs.openclaw.ai/concepts/memory#automatic-memory-flush)（滚动文档，2026-11-04 核验）。
