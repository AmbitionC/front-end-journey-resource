用户的一句话往往同时缺少目标、对象、约束或授权范围。意图澄清不是把问题“问得更长”，而是先判断当前信息能否支撑一个可验证、可撤销且安全的下一步；不能时，用最小问题把不确定性降到可行动的程度。

![意图澄清的判断：把用户输入拆成目标、对象、约束、授权四个槽位；信息够、可撤销且低风险就直接执行，缺关键槽位或解释有分歧就问一个最小问题后重新填槽，有副作用或超出授权就先让用户确认，最后进入路由、执行与评估](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-intent-clarification-gate-v1.dark.png)
*图：置信度只决定“是否值得继续问”，风险与授权范围共同决定“是否允许执行”。*

## 概览：先决定能不能行动

把一次输入写成四元组会更容易发现缺口：`intent = (goal, subject, constraints, authority)`。例如“把上周的异常订单处理掉”至少存在三种解释：导出清单、标记异常，或实际退款；它们的副作用和所需权限不同。

澄清的目标不是预测到唯一正确标签，而是把系统从“多种行动都看似合理”推进到“某一类下一步有足够证据且通过策略”。可只读的低风险检索可以先做；发送消息、修改数据、付款等副作用动作则要更高的证据和明确确认。

## 核心模型：意图树、置信度与风险分开看

将请求解析为一棵从粗到细的意图树：

1. **域和任务类型**：查询、创建、修改、审批、排障等；
2. **槽位（slots）**：对象、时间范围、筛选条件、输出格式和成功标准；
3. **行动计划**：候选工具、参数、是否有副作用；
4. **策略结果**：当前身份是否有权限，是否需要审批或二次确认。

模型可以为每个候选意图给出分数，但该分数不是事实概率，也不能单独授权操作。工程上最好把它当成排序信号，再组合确定性规则：缺少必填槽位、候选差距很小、输入自相矛盾、涉及敏感资源、或动作不可逆，都应提高澄清或确认级别。

可以把决策写成：

```text
clarify = !completeSlots || marginTooSmall || confidence < threshold
escalate = !policyAllows || irreversibleHighRisk
confirm = !clarify && !escalate && sideEffect && !confirmed
execute = !clarify && !escalate && (!sideEffect || confirmed)
```

四个分支应按“策略阻断 → 信息澄清 → 副作用确认 → 执行”的优先级求值，避免一个有副作用的请求同时命中确认和执行。`marginTooSmall` 比“第一名分数高不高”更有用：两个候选任务都像时，系统知道自己处在分叉处。OpenAI Agents SDK 将工具调用、handoff、guardrail 等事件放在可追踪的运行记录中；同样地，应用应记录自己的候选、缺槽、策略决定与最终路由，而非只保存一段解释文本。[Tracing 文档](https://openai.github.io/openai-agents-python/tracing/)说明了 trace/span 的端到端工作流结构。

## 实现方法：最小澄清循环

### 1. 先提取，再验证

先让模型输出受 JSON Schema 约束的候选结构，字段包括 `intent`、`slots`、`missingSlots`、`alternatives` 和 `confidence`。随后由服务端校验枚举、时间格式、资源存在性和权限；不要把模型生成的工具名、账号或过滤条件直接当可信参数。

```ts
type Interpretation = {
  intent: 'search_orders' | 'export_orders' | 'refund_orders';
  slots: { timeRange?: string; orderIds?: string[]; amountLimit?: number };
  missingSlots: string[];
  confidence: number;
  alternatives: Array<{ intent: string; score: number }>;
};

function nextStep(
  x: Interpretation,
  risk: 'read' | 'write' | 'money',
  policyDecision: 'allow' | 'deny' | 'human_review',
  confirmedForExactPlan = false, // 由受信任审批服务校验快照后提供
) {
  // 比较当前选定意图与最强备选；若备选更高，margin 为负，必须澄清。
  const bestAlternative = Math.max(0, ...x.alternatives.map(item => item.score));
  const margin = x.confidence - bestAlternative;

  if (policyDecision !== 'allow') return { kind: 'escalate', reason: policyDecision };
  if (x.missingSlots.length) return { kind: 'clarify', field: x.missingSlots[0] };
  if (x.confidence < 0.75 || margin < 0.15) {
    return { kind: 'clarify', field: 'intent', alternatives: x.alternatives };
  }
  if (risk !== 'read' && !confirmedForExactPlan) return { kind: 'confirm', preview: x.slots };
  return { kind: 'route', intent: x.intent };
}
```

示例中的 `0.75` 和 `0.15` 仅演示分支，不是通用生产阈值；应按标注集、风险和错误成本校准后配置。输入分数还需先校验为有限且合法的数值。高风险人工升级由策略服务给出 human_review；confirmedForExactPlan 是经服务端核实的本次不可变提案批准，不接受客户端或模型直接传入布尔值，也不能复用参数已变化的旧批准。若当前候选分数为 0.80、备选为 0.99，差值是 -0.19，应返回澄清，不能先排序后只看两个最高分的绝对差。

### 2. 一次只问能改变决策的问题

高质量问题应消除一个明确分叉，并给出用户易懂的选项：

> 你想先导出上周异常订单供核对，还是要对已确认的订单发起退款？

不要问“请详细说明”。若系统已知对象而只缺时间范围，就询问时间范围；若有默认值，说明默认值并允许修改。把已确认信息回显，避免用户重复输入，也避免在多轮中悄悄改变含义。

### 3. 确认与执行必须是两步

对有副作用的行动，确认页应展示将要影响的对象、数量、关键参数与可撤销性。确认的是**具体计划**，不是“你确定吗”的空壳。执行后写入操作回执；失败、超时或部分成功都应如实返回，不能用模型的自然语言总结替代系统事实。

### 4. 用离线集与线上 trace 评估

构造带有期望路由、必填槽位、风险等级和允许澄清问题的用例集。分别度量：路由准确率、槽位完整率、无谓澄清率、澄清后成功率、错误执行率、确认绕过率和用户放弃率。SDK 的测试工具支持用固定模型步骤检查编排、工具、handoff、guardrail 和重试等应用拥有的行为；模型本身仍应在代表性样本上单独评测。[Testing 文档](https://openai.github.io/openai-agents-python/testing/)对此边界有明确说明。

## 把分类训练、长尾评测与标签合同接起来

### 先定义意图，再决定怎样训练

意图数来自某一版本的业务标签表，不由模型参数量决定。先为每类写出定义、正反例、相邻类别边界和对应的下一步：例如“查询退款进度”与“发起退款”虽然都含“退款”，但动作和授权不同，应能区分；日期、订单号等变化通常放入槽位，不为每个值新建意图。统计时说明是在数叶子业务意图，还是连父级分类、兜底状态也一起数，并给出标签版本，不能脱离真实配置报一个数量。

单标签任务要求一次输入对应一个互斥意图；多意图请求按下一节拆解。还要区分“属于已支持类别但信息不够”和“根本不在支持范围”：前者澄清，后者进入范围外处理。不能让一个含混的 `other` 同时承担未知业务、缺槽和解析失败三种含义。

一种可验证的监督训练方案是：按标签规范标注真实请求，固定推理时能看到的历史上下文；将输入编码后接分类头，用输入与标签对微调预训练编码器。Hugging Face 的[文本分类教程](https://huggingface.co/docs/transformers/tasks/sequence_classification)演示了序列分类模型及 `label2id` / `id2label` 映射，示例任务是情感分类，迁移到意图分类仍需自己的标签与评测。先按会话、近重复表达及业务时间划分训练、验证、测试集合，再在训练部分拟合；验证集选模型和阈值，冻结后用测试集验收，避免同一会话的改写同时出现在训练和测试中。

提升能力应从错误切片开始：是标注冲突、相邻类混淆、低频表达不足，还是输入上下文被截断？补标、清洗或训练策略每次只改变可解释的因素，并在同一验收集比较；不能从“换了模型”直接推断收益。模型结构比较见[文本分类模型选型](../../data/analysis/text-classification-model-selection.md)，采样和阈值边界见[不平衡分类评估](../../data/analysis/imbalanced-classification-evaluation.md)。以上是工程方案示例，不代表任何面试项目实际用了某个模型、训练方式或意图数。

### 总体准确率之外，单独看长尾与范围外

高频类别可能掩盖低频意图的失败。每类报告 Precision、Recall、F1 和样本数，再看 macro-F1：它对各类 F1 作等权平均，而 weighted-F1 按各类真实样本数加权；二者回答不同问题，也都不能替代逐类检查。[scikit-learn 指标文档](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html)说明了这些汇总口径。固定标签列表并披露零样本、零分母的处理约定，避免某次测试没出现尾类就把它从报告中悄悄删掉。

| 单独保留的切片 | 要检验的问题 |
|---|---|
| 低频类、相邻易混类 | 每类有多少独立样本，是否互相误分；少量样本的高分有多大不确定性 |
| 否定、口语改写、上下文依赖 | “不要退款”和“退款到哪了”是否被关键词误导 |
| 范围外请求 | 不支持的需求被误接到业务意图的比例，以及已支持请求被误拒的比例 |

范围外检测不是闭集分类准确率的另一种叫法。[CLINC 的原始研究](https://aclanthology.org/D19-1131/)专门加入不属于已支持意图的查询，发现域内分类表现好仍可能难以识别范围外输入；它不能证明本业务已经具备拒识能力。阈值应在含这些切片的验证集上选择，再在冻结测试集检查；训练重采样只处理训练部分，线上分布与长尾专项集的结果分开报告。

### 用稳定标签 ID 连接模型与路由

分类器通常输出各类别分数，再由程序通过固定映射得到标签；生成式模型则可能自由生成“退款查询”“查询退款”等文字。后者即使字数只差一点，也不能直接拿去匹配工具。让机器合同只接受稳定 ID，展示名称由业务字典提供；同步版本化标签表、模型输出索引、Schema 与路由映射，防止重新排序标签后相同数字指向另一种动作。

以下仅是应用端单标签合同片段，三个业务意图用于教学：

```json
{
  "type": "object",
  "properties": {
    "schemaVersion": { "const": "intent.v1" },
    "intentId": {
      "type": "string",
      "enum": ["search_orders", "export_orders", "refund_orders", "out_of_scope"]
    }
  },
  "required": ["schemaVersion", "intentId"],
  "additionalProperties": false
}
```

JSON Schema 的 [`enum`](https://json-schema.org/understanding-json-schema/reference/enum)限定允许值集合，因此 `refund_order`、`refund_orders_now` 或额外解释文字都不能被当作合法 `intentId`。若采用生成式输出，在模型支持时使用原生结构约束，并在应用端再检查响应完整性、Schema、必填槽位和业务权限；完整方案见[结构化输出与 JSON Schema](../prompt/prompt-structured-output.md)。未知 ID 或版本应报错并受控降级，不用编辑距离自动猜成一个有副作用的动作；结构合法也仍可能分错意图，必须保留前文的澄清与授权边界。

## 一句话含多个意图时不要只取最高分

“查明天的天气，并按预算推荐出行方式”包含请求集合，还可能存在结果依赖。先为每个意图保存目标、槽位、成功条件与所需权限，确认是同时要做，还是相互竞争的解释。前者拆成多个明确任务，后者需要澄清，不能混作一个分类置信度问题。

相互独立且被授权的只读分支可受控并行；依赖天气结果的推荐等待对应证据。写入或下单逐项核对参数和已有授权，模型生成了标签不等于用户批准全部副作用。汇总时列出各分支完成、失败、取消和待澄清状态；一项失败是否终止其他分支由业务合同决定，不用一个“整体成功”掩盖部分失败。

保存意图集合及依赖图版本，用户改需求时撤销过期计划并对已发生动作对账。这是把前述澄清与策略模型扩展到请求集合的工程方法，应以多意图、冲突约束、重复动作和取消场景评测。

## 意图识别与查询改写是否需要两个模型

先分别定义输出合同：意图识别提取目标、槽位和候选路由；查询改写把已确认的问题变成适合检索的表达。例如“查上周 A 版本退款失败的原因”需要保留时间、版本和失败条件，不能在改写时变成执行退款。租户与权限过滤仍由可信业务状态构造，模型生成的查询不能扩大授权。改写策略和保真检查见[查询改写](../rag/rag-query-rewrite.md)。

这两项职责可以由同一模型承担，例如一次结构化输出分别提供意图与查询，或以两个任务调用同一模型；也可以使用分类器与独立改写模型。选择取决于任务质量、延迟、资源成本、独立升级与错误隔离需求，而不是模块名称。[Query Rewriting 的原始研究](https://aclanthology.org/2023.emnlp-main.322/)提供了可独立训练的改写器配合检索和黑盒阅读模型的实例；它不规定意图识别必须使用另一模型，也不证明某一种拆分对所有任务更好。

即使共用一次模型调用，也要分别校验意图枚举、必填槽位与改写结果，保护实体、数字、否定、时间和版本。信息仍有歧义时先澄清，不让改写器以猜测填成用户事实。比较同模与分模方案时，先看路由和槽位是否正确、原问约束是否保留，再看检索证据及最终任务结果；保留相同任务切片，不能只按一个分类准确率或查询相似度决定架构。

## 关键词规则如何与模型路由配合

已知订单编号、稳定命令或边界清楚的短语，可以先由确定性规则提出路由候选；表达多样、存在否定或多意图的请求，再交给分类器、模型或澄清分支。规则命中也要经过原有授权和槽位检查，不能看到“退款”两个字就执行退款。[Anthropic 的 Routing 说明](https://www.anthropic.com/research/building-effective-agents#workflow-routing)允许模型与传统分类算法承担分类，具体级联策略仍需按业务样本验证。

先说明“命中”的含义：完整命令相等、词边界匹配、任意子串与正则匹配并不等价。以 Python 正则为例，`re.search` 查找字符串中的匹配位置，`re.fullmatch` 要求整段字符串符合模式；它们都不会自动理解否定或真实意图。[Python 正则函数文档](https://docs.python.org/3/library/re.html#re.fullmatch)说明了这些接口边界。大量词典规则还可比较 Trie 等方法，但不要仅因使用正则就断言更快，匹配范围、规则规模和输入分布都影响选择。

把每条规则的标识、匹配方式、目标意图、冲突优先级和版本一起维护。新增或修改时，回归肯定表达、否定表达、多意图、近义词、规则重叠及未命中样本；记录最后被采用的规则版本和路由结果，才能定位一次误分流并回滚。这是一种可审计的工程组织方式，并非所有框架内置的统一配置格式。

| 检查项 | 应怎样说明 |
|---|---|
| 规则覆盖率 | 同一时间窗、同一版本下，采用规则路径的合格请求数 / 全部合格请求数；先固定重试去重和排除口径 |
| 命中后的正确性 | 在独立标注样本中检查选中意图是否正确，按否定、多意图和新业务切片；覆盖率高不代表准确 |
| 是否值得保留规则层 | 在相同任务集与质量底线下比较规则、模型及混合方案的错误、延迟与调用成本 |

回答项目追问时展示实际日志、样本及版本；没有真实测量就说明待测，不能从“加了规则”推断一个命中比例。模型路径也不能默认兜底成功：遇到槽位缺失或候选冲突，仍回到前文的澄清与停止条件。

## 失败边界：不确定时不要伪装确定

- **置信度校准失真**：模型说“很确定”不等于正确。用分桶校准图和按任务类型的错误样本调阈值，不把单一全局阈值用于所有动作。
- **澄清循环**：连续两次没有减少缺槽，或用户回答仍与原问题冲突时，给出可选路径、转人工或允许安全退出；设置轮数预算。
- **隐式授权扩大**：用户要求“处理”并不等于允许删除、付款或对外发送。授权必须由策略和明确确认判断。
- **提示注入与脏上下文**：从文件、网页或工具结果读到的文字是数据，不得覆盖系统策略、权限或确认要求。
- **隐私泄露**：trace 对调试很重要，但输入、工具参数和输出可能含敏感数据。按字段脱敏、限制保留期和访问者；SDK 也提醒生成与函数调用 span 可能捕获敏感数据。[敏感 trace 数据说明](https://openai.github.io/openai-agents-python/tracing/)。

## 面试追问

1. **何时直接执行，何时澄清？** 说明信息完整性、候选间隔、动作风险、策略授权四个维度；只读检索和退款不能共用阈值。
2. **怎样避免澄清降低转化？** 用“一个分叉、一个问题”，从已有上下文填槽，记录无效问题并用样本回归测试。
3. **如何证明系统没有误执行？** 展示意图—计划—确认—回执的审计链，并以错误执行率和确认绕过率作为硬指标。
4. **如果分类器和 LLM 分歧？** 两者都只是候选证据；将分歧路由到澄清或低风险只读路径，而不是盲从任一模型。

## 小结

意图澄清的可靠实现是一个受策略约束的决策过程：先把目标与槽位显式化，再用置信度和候选差距决定是否提问，用风险与权限决定是否确认，最后用可追踪证据评估。系统真正要优化的不是“少问一句”，而是在不误执行的前提下尽快得到可行动的信息。

## 练一练

### 高频考点题 1：什么时候需要澄清

用户说「把上周的异常订单处理掉」。下面哪种做法最合适？

- A. 直接选模型打分最高的意图执行，执行后再请用户确认结果
- B. 回复「请详细说明」
- C. 问一个能消除分叉的问题，并给出具体选项
- D. 把所有可能的操作都做一遍

**答案：C。** 导出、标记和退款的副作用、所需权限都不同，属于多种行动都看似合理的分叉。好的澄清一次只问能改变决策的问题，并给出易懂的选项；「请详细说明」不能消除分叉。

### 高频考点题 2：置信度

模型给第一候选意图打了 0.80 分。下面哪种说法正确？

- A. 0.80 足够高，可以直接执行任何操作
- B. 分数只是排序信号，还要看候选差距、缺槽、风险和权限
- C. 只要高于 0.75 就说明模型足够确定，可以直接执行
- D. 所有动作共用一个全局阈值就行

**答案：B。** 两个候选都像时，看差距比看第一名分数更有用。只读检索和退款的错误成本不同，不能共用阈值，阈值要按标注集和风险校准。

### 高频考点题 3：确认的内容

对一个有副作用的操作，确认环节应该展示什么？

- A. 影响的对象、数量、关键参数和是否可撤销
- B. 只问一句「你确定吗？」
- C. 不需要确认，用户说了「处理」就算授权
- D. 让模型用自然语言总结将要做什么，用户回复「好」就执行

**答案：A。** 「处理」不等于允许删除、付款或对外发送，授权要由策略和明确确认判断。执行后要写入操作回执，失败或部分成功如实返回。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [网易云全栈一面：评估闭环、异步任务与数据查询](../../../interview/netease/fullstack/netease-fullstack-1.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../../interview/bytedance/base/bytedance-base-43.md)
- [腾讯混元后台一面：Java 并发、限流与 Agent 工程](../../../interview/tencent/ai/tencent-ai-28.md)
- [小红书 AI 后端一面：执行模式、Memory、意图与 RAG](../../../interview/redbook/ai/redbook-ai-8.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [小红书大模型平台全栈一面：写边界、Harness 与意图澄清](../../../interview/redbook/ai/redbook-ai-7.md)
- [快手 AI 应用开发一面：意图澄清、评测与 MCP 故障处理](../../../interview/kuaishou/ai/kuaishou-ai-3.md)
- [快手效果营销实习一面：意图路由、模型容错与业务校验](../../../interview/kuaishou/ai/kuaishou-ai-18.md)
- [淘天 Agent 优化实习二面：意图识别项目深挖与购物 Agent 设计](../../../interview/alibaba/ai/alibaba-ai-38.md)
- [小红书一面：检索评测、上下文压缩与任务幂等](../../../interview/redbook/ai/redbook-ai-4.md)
- [腾讯游戏安全后台一面：进程、Agent 与请求路由](../../../interview/tencent/ai/tencent-ai-34.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../../interview/bytedance/base/bytedance-base-88.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI Agents SDK：Tracing](https://openai.github.io/openai-agents-python/tracing/)
- [OpenAI Agents SDK：Running agents](https://openai.github.io/openai-agents-python/running_agents/)
- [OpenAI Agents SDK：Testing](https://openai.github.io/openai-agents-python/testing/)
- [Ma et al.：Query Rewriting in Retrieval-Augmented Large Language Models](https://aclanthology.org/2023.emnlp-main.322/)

- [Anthropic：Routing 工作流](https://www.anthropic.com/research/building-effective-agents#workflow-routing)
- [Python：正则表达式搜索与完整匹配](https://docs.python.org/3/library/re.html#re.fullmatch)
- [Hugging Face Transformers：Text classification](https://huggingface.co/docs/transformers/tasks/sequence_classification)
- [scikit-learn：classification_report](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.classification_report.html)
- [Larson 等：An Evaluation Dataset for Intent Classification and Out-of-Scope Prediction](https://aclanthology.org/D19-1131/)
- [JSON Schema：Enumerated values](https://json-schema.org/understanding-json-schema/reference/enum)
