当知识系统同时包含文档、数据库、代码和知识图谱时，“把问题发给所有索引”会浪费延迟与 token，也可能扩大数据暴露面。Routing 的任务是在硬授权边界内，按意图、数据类型、时效和置信度选择检索路径，并明确处理 fan-out、fallback 与 abstain。

## 先判断本轮是否需要外部证据

路由不必总以“选哪个索引”结束，也可以明确返回“不检索”。纯粹的“你好”“谢谢，问题解决了”“再见”没有外部事实缺口，通常直接给简短回应；此时启动 Embedding、召回和重排只会增加调用与无关上下文。[Anthropic 的 Routing 实践](https://www.anthropic.com/research/building-effective-agents)支持按请求类别进入不同处理路径；把“不检索”设为分支，是这一模式在客服场景中的工程应用，需要在目标业务上验证。

不能只看到招呼词就跳过整轮任务。“你好，退款政策是什么？”仍有知识问题；“谢谢，顺便查一下订单到了哪”需要经授权查询当前订单状态；“不用了”则要结合当前任务判断是否要求取消。路由应结合本轮完整语义和必要会话状态，保留每个业务子意图，不用一个社交标签覆盖它们。

| 本轮需求 | 处理方式 | 要验证的边界 |
| --- | --- | --- |
| 只有问候或明确结束 | 直接简短回应，不查知识库 | 不编造业务事实，不暗中改变任务状态 |
| 问候加政策、知识问题 | 回应问候，再对业务部分检索 | 保留适用范围、版本和引用 |
| 查询订单等实时状态 | 选择获授权的业务工具 | 不能拿旧文档代替实时结果 |
| “不用了”等含糊表达 | 结合任务状态，必要时澄清 | 不能把结束对话当作已取消外部操作 |

测试集要同时覆盖纯问候、混合意图和带否定的结束表达，统计不必要检索率与漏检索率，并检查答案正确性、延迟和成本。只有路由正确且业务信息没有遗漏，绕过检索才算优化。下面的图专门展开“已经确定需要检索”的路径；直接回应不进入任何知识索引，业务工具也仍要经过自己的授权与参数校验。

## 先做硬门禁，再判断语义

路由器不能决定用户有没有权限。请求先绑定 tenant、主体、数据域、地域和时间策略，得到允许访问的索引集合：

```ts
type RouteContext = {
  tenantId: string;
  principalId: string;
  allowedIndexes: string[];
  dataTypes: Array<'doc' | 'table' | 'code' | 'graph'>;
  freshnessRequired?: string;
  policyDecisionId: string;
};
```

路由只在 `allowedIndexes` 内选择。即使分类器认为“工资数据库”最相关，授权集合不含它时也不可发起查询。Fallback 也不得绕过这一步。

![查询先过授权门禁，只能在 allowedIndexes 内选择，拒绝时直接终止且没有 fallback；路由器先用确定性规则，模糊请求再交给分类器，参考意图、实体、数据形态、时效和复杂度；高置信走单路，中置信做有界 fan-out，低置信 abstain 并提一个最小澄清问题；单路和 fan-out 只查授权范围内的文档、表格、代码或图索引，索引故障可退回关键词检索并标记 degraded，实时数据缺失不能用旧文档代替；多路候选用 RRF 融合后按原问题 rerank，每条候选保留 route ID 和来源](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-routing-gate-confidence-merge-anim.dark.png)
*图：授权拒绝在路由前直接终止；高、中置信分别走单路和有界 fan-out，低置信 abstain 并提澄清问题；所有候选最后统一融合，再按原问题 rerank。*

## 路由信号

常见信号包括：

- 意图：查定义、算指标、找代码、探索关系；
- 实体：订单号、函数名、人物、指标；
- 数据形态：自然语言、SQL 可计算、源代码、图关系；
- 时效：实时库存与历史文档使用不同路径；
- 复杂度：单跳、聚合、多跳或全局主题；
- 置信度：是否足以单路执行。

精确规则优先处理高可解释场景：SQL 指标 ID、仓库路径、错误码、明确文件类型。其余可用轻量分类器、embedding 路由或 LLM 输出结构化标签。不要让一个大模型同时做授权、路由、检索和回答，失败难以定位。

## 单路、Fan-out 与组合计划

单路适合目标明确的问题；中等置信且目标已足够明确、多个已授权索引可能共同提供证据时，可以有界 fan-out。低置信、解释有根本歧义或没有安全路径时，先 abstain 或澄清。组合计划不是盲目广播，而是有依赖的子查询：

```json
{
  "routes": [
    { "index": "table", "purpose": "calculate incident count" },
    { "index": "doc", "purpose": "retrieve incident policy" }
  ],
  "merge": "evidence_by_subquestion"
}
```

GraphRAG 当前 [Query Engine](https://microsoft.github.io/graphrag/query/overview/)就区分 Local、Global、DRIFT 与 Basic Search：具体实体、全局主题和基线向量检索需要不同路径。路由应保留 Basic Search，不必把每个问题都升级到昂贵图查询。

多路结果用 RRF 或经过标注的权重融合，再用原始问题 rerank。每路保留 route ID 和候选来源，使最终答案能解释由哪条路径支持。

## Fallback 不是静默换数据

索引不可用、超时或新鲜度不达标时，按风险定义 fallback：

- 文档向量索引故障，可退回关键词检索；
- rerank 超时，可在低风险搜索中使用融合排名；
- 实时库存不可用，不能用昨日文档假装实时结果；
- 授权拒绝、数据域不允许，不存在 fallback。

返回中标记 `degraded: true`、原因与证据时间。Fallback 保留原 policyDecisionId 供审计，同时在执行前复查其有效性、当前授权与数据新鲜度；若权限已撤回或策略过期，必须重新授权并只取原范围与当前允许范围的交集，不能扩大 allowedIndexes。

## Abstain 是正确输出

没有安全路径、问题信息不足、所有候选低于阈值或证据互相冲突时，路由器应 abstain，并提出最小澄清问题。例如“哪个服务的 deploy？”比随机选择一个代码仓库更好。

Abstain 与系统错误分开：前者是策略结果，后者是执行失败。监控其比例和后续用户修正，判断分类边界是否合理。

## 置信度需要校准

分类器输出 0.9 不天然表示 90% 正确。用标注集做可靠性曲线与阈值选择；在高风险路由中要求更高置信或双路验证。检测分布漂移，例如新数据域、新术语或多语言比例变化。

可定义三段策略：

```text
high confidence  → single route
medium confidence → bounded fan-out
low confidence   → abstain or clarify
```

具体阈值按错误成本和切片验证，不能复制别的项目。

## 延迟与成本预算

Routing 自身不能成为最慢阶段。规则和轻量分类器并行或级联，昂贵判断只处理剩余模糊请求。对每路设置超时、候选和 token 配额；组合查询可并行无依赖分支。

[OpenAI 延迟优化指南](https://developers.openai.com/api/docs/guides/latency-optimization)将减少请求、并行、减少输入/输出 token，以及在不需要时不用 LLM 列为核心原则。这些原则适用于路由层：确定性规则能解决的问题，不必先调用大模型。

## 可观测性与评测

每次 trace 保存：授权集合、路由特征摘要、候选 route、最终选择、置信度、fan-out、fallback、abstain、各路时长和最终结果。敏感实体只存脱敏值或哈希。

离线测试按 doc/table/code/graph、跨域、实时性、歧义、拒绝和无答案切片，指标包括：route accuracy、top-2 coverage、越权路由为零、fallback 正确、abstain precision/recall、端到端质量、延迟与成本。

做路由消融：全广播、规则、分类器、混合路由。路由准确率高但答案质量不升，可能是下游检索弱；答案质量升但 p95 翻倍，则需早停和预算。

## Agentic RAG：把检索做成有界反馈循环

一次路由决定不等于完整的Agentic RAG。可把当前问题、已验证证据、缺口和预算保存在状态中，按证据决定直接回答、改写查询、补一个子问题或切换到另一条已授权检索路径；每步结果经来源、权限和相关性检查后再进入下一轮。

例如先检索到指标定义却缺少本期数值，可在相同授权边界内转到受治理的表格查询，再检查时间和指标口径；不是因为模型觉得需要，就开放全部数据库。为轮次、时间、候选数和token设硬预算，记录每步新增的证据，重复无进展则澄清、降级或停止。证据冲突要暴露，不能反复重写直到生成一个听起来肯定的答案。

“Agentic RAG”在不同系统中的边界不完全一致，应展示具体运行循环与评测。Hybrid常描述检索信号组合，GraphRAG描述图结构增强，二者可出现在受控循环中，并非互斥产品分类。原题若只写“c-rag”等未展开缩写，先确认全称，不能从本文反推提问者含义。

### 先比较检索控制权，再比较调用次数

比较自己实际的 RAG 与 Agentic RAG 时，先画出控制流，说明是谁决定查询、何时补证据及何时停止。[LangChain Retrieval 文档](https://docs.langchain.com/oss/python/deepagents/retrieval)将“先检索再生成”的 2-step 结构与模型在推理中选择检索时机、工具的 Agentic 结构分开。

| 对照项 | 预先确定的检索—生成流程 | 模型参与检索决策的有界循环 |
|---|---|---|
| 谁决定步骤 | 代码规定查询和先后关系 | 模型在受控工具与状态中提出下一步 |
| 缺少证据 | 代码分支决定重试、澄清或停止 | 模型可提出补查，执行层仍验证路径与预算 |
| 调用预算 | 较容易预先给出上限 | 需独立限制轮次、时间、候选和 token |
| 怎样比较 | 同任务的正确性、延迟、成本 | 同样的指标，并检查每次补查是否增加有效证据 |

多次检索本身不证明使用了 Agent：固定代码也能安排多轮。反过来，模型参与路由也不表示整个系统都要自治。应展示实际控制权和失败路径，而不是从一个框架名称推断实现。延迟还受检索 API、网络和服务资源影响，不能保证固定流程在所有负载下都更快。

## 小结

多索引路由是一个受治理的策略层：硬授权与数据类型门禁先确定可见世界，路由器再按意图、时效与置信度选择单路、组合或 fan-out。Fallback 保持原权限，Abstain 明确无安全路径；完整 trace 让错误可校准、可定位。

## 练一练

### 高频考点题 1：路由器和权限

路由分类器判断「工资数据库」最相关，但当前用户的授权集合里没有它。该怎么办？

- A. 分类器置信度足够高时照样查，查完不展示敏感字段即可
- B. 先查询，再在返回结果里删掉用户无权看到的敏感字段
- C. 换个用户身份去查
- D. 只能在授权集合内选择；没有安全路径时拒答或请用户补充

**答案：D。** 权限是硬门禁，先确定可见范围，路由只在其中选择。授权拒绝不存在 fallback，降级后也不能扩大授权范围。

### 高频考点题 2：实时库存不可用

实时库存接口超时了，下面哪种 fallback 是错误的？

- A. 标记为 degraded，并告诉用户暂时查不到实时数据
- B. 拒答并说明原因
- C. 用昨天的文档结果冒充实时库存返回
- D. 按退避策略稍后重试，仍失败再告诉用户

**答案：C。** fallback 不能静默换数据源。文档向量索引故障可以退回关键词检索，但实时数据不可用时，旧文档不能假装成实时结果。

### 高频考点题 3：置信度 0.9

路由分类器输出置信度 0.9，下面哪种理解正确？

- A. 不天然表示 90% 正确，要用标注集做校准，按错误成本选阈值
- B. 表示有 90% 的概率选对，可以直接作为单路执行的依据
- C. 只要超过 0.5 就可以单路执行，不需要再看其他信号
- D. 置信度和准确率无关，可以忽略

**答案：A。** 模型输出的分数通常没有校准。高风险路由要求更高的阈值，模糊区间可以 fan-out 或请用户澄清。

## 参考资料

- [Anthropic — Building effective agents：Routing](https://www.anthropic.com/research/building-effective-agents)（2026-12-11 核验）
- [LangChain：Retrieval 与 2-step / Agentic RAG](https://docs.langchain.com/oss/python/deepagents/retrieval)

- [Microsoft GraphRAG — Query Engine](https://microsoft.github.io/graphrag/query/overview/)
- [OpenAI — Latency optimization](https://developers.openai.com/api/docs/guides/latency-optimization)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../../interview/bytedance/base/bytedance-base-33.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../../interview/bytedance/base/bytedance-base-43.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [网易云音乐全栈一面：JavaScript、排序与 RAG](../../../interview/netease/fullstack/netease-fullstack-2.md)
- [快手效果营销实习一面：意图路由、模型容错与业务校验](../../../interview/kuaishou/ai/kuaishou-ai-18.md)
- [美团 Keeta Agent 一面：客服流程、偏好数据与链表](../../../interview/meituan/ai/meituan-ai-1.md)
<!-- interview-source-history:end -->
