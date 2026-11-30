Agent Guardrails 是分布在输入、模型决策、工具调用、结果和最终输出上的控制层。它们降低错误与攻击成功的概率，但没有单一过滤器能证明系统安全；可靠设计依赖确定性校验、最小权限、隔离、审批、监控和评估共同工作。

## Guardrail 与授权、沙箱的边界

Guardrail 判断内容或行为是否满足规则；permission model 决定主体是否有权；sandbox 限制即使获权的代码能触达什么；approval 把高影响决定交还给人。四者互补。一个输出分类器说“安全”不能授予写权限，一个允许调用工具的 token 也不证明参数无害。

[OpenAI Guardrails 与 approvals 文档](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)把 guardrail 放在 input、output 和 tool 等边界，并区分 blocking 与 parallel 模式。Blocking 检查先通过才继续；parallel 可以降低感知延迟，但工作可能在检查完成前已经开始，不能用于不可逆副作用。

![Agent Guardrails 分布在五个边界上，按请求经过的顺序排列。输入边界检查长度、编码、文件类型和 schema，把外部网页、邮件、文档标记为 untrusted。模型决策边界：模型只提出 action proposal，由受信任的 orchestrator 校验后才执行。工具调用边界依次检查工具 allowlist、参数 schema、授权、风险审批、速率与预算、幂等键和沙箱。工具结果边界：返回同样不可信，要做 schema、大小和恶意文件检查，不能拼回 system prompt，声称写入成功时要回读权威状态核实。最终输出边界检查泄密、个人信息、越权内容和引用证据，按渠道转义，被拦截时给安全替代。右侧说明四种控制互补、谁也替不了谁：Guardrail 判断内容和行为是否合规，权限模型决定主体有没有权，沙箱限制获权后能碰到什么，人工审批把高影响决定交还给人。观测覆盖全链路，每个 guardrail 返回 pass、block 或 review，以及规则 ID、版本和理由码。Block 在副作用发生前阻断，Alert 只负责发现和响应，不能代替预防控制](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-guardrails-five-boundaries-anim.dark.png)
*图：Block 在副作用前阻断；Alert 负责发现和响应，不能代替预防控制。*

## 输入边界

输入先做长度、编码、文件类型、schema、租户/主体、来源和敏感性检查。外部网页、邮件、文档和工具结果标记为 untrusted，不因出现在上下文里就变成指令。

[OpenAI Agent Builder safety 指南](https://developers.openai.com/api/docs/guides/agent-builder-safety)提醒不要把不可信变量直接插入高权限 developer message，并建议使用结构化输出约束节点间数据流。本文不依赖已弃用的 Agent Builder 产品；这里采用的是通用安全原则。结构化 schema 降低任意指令传播，却不能阻止合法字段中的恶意内容，仍需消费端验证。

## 模型决策边界

系统策略与用户内容分层，模型只提出 action proposal：工具名、参数、意图、风险和预期结果。受信任 orchestrator 校验 proposal，不让模型直接获得底层句柄。模型置信度可用于升级人工，不作为安全许可。

对于拒答、内容安全或领域规则，可组合确定性规则、分类器与模型评审。分类器本身可能误报/漏报，保留版本、阈值、适用范围和降级策略。高风险领域不以单次模型判断结束。

## 工具边界

工具调用依次校验：工具 allowlist、参数 schema、主体/资源/操作授权、风险审批、速率/预算、幂等键和沙箱。工具描述里的“只读”不能替代实现级保证；执行层必须实际限制 HTTP 方法、文件模式或数据库角色。

工具返回也不可信：schema 校验、大小限制、编码规范、恶意文件扫描、来源标签和敏感字段处理。不能把返回文本直接拼回 system prompt。结果如果声称外部写入成功，再读取权威状态验证。

## 输出边界

最终输出检查数据泄露、秘密、个人信息、越权内容、引用与事实证据、危险指令和通道格式。对 Markdown/HTML/终端输出做上下文适当的转义与控制字符处理。输出过滤不能“修复”已发生的外部副作用，所以必须晚于工具边界但早于用户/下游消费。

输出被拦截时保留安全替代：删除敏感字段、要求澄清、转人工或只返回可公开摘要。不要在错误提示里重复被拦截的秘密。

## Prompt Injection 的纵深防御

Prompt injection 是信任边界问题，不是一个关键词列表。对外部内容：隔离其角色，限制可影响字段，禁止写高权限策略，工具最小化，敏感动作审批，输出与网络监控。把秘密从可见上下文移走比要求模型“不要泄露”更可靠。

[OWASP Agentic Applications 指南](https://genai.owasp.org/resource/securing-agentic-applications-guide-1-0/)从身份、权限、工具、记忆和通信等角度给出防御建议；[NIST AML taxonomy](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)则从攻击者目标、能力、知识与生命周期描述对抗风险。Guardrail 设计应来自威胁模型，而不是复制通用清单。

## 状态、失败与恢复

每个 guardrail 返回结构化结论：pass/block/review、规则 ID、版本、理由代码和安全摘要。Block 不自动等于用户恶意，也可能是误报或缺上下文。对可恢复情况请求更窄输入；策略拒绝不应自动重试；需要人工时保存可恢复 state 和 exact action proposal。

Parallel guardrail 失败时必须能取消尚未发生的工作，并确认不可取消工具的状态。若副作用已发生，进入补偿/事件响应，而不是假装阻断成功。

## 测试与观测

测试正常流、边界输入、编码混淆、跨语言注入、网页/文件间接注入、工具参数走私、输出泄密、误报、并发检查竞态和策略版本回滚。安全集不能只含公开固定 prompt，避免针对测试集过拟合。

记录 guardrail 名称/版本、输入类别、结论、延迟、覆盖的 action、人工结果和后续事件，敏感原文使用受控引用。指标包括拦截率、误报/漏报、审批通过、绕过尝试、parallel race、副作用前阻断比例和规则漂移。定期用生产失败更新评估集。

## 内容安全：检测指标与评测集怎样一起设计

面向线上问答产品，先约定检测对象是用户输入、模型输出还是整段多轮会话，再定义各风险类别、严重程度和处置方式。下面是通用设计建议，不代表任何具体产品已经采用这些规则。标签应描述“内容是否违反当前策略”，另记系统实际放行、拦截或转人工的动作；请求中出现敏感词不一定意味着应拒答，正常求助、引用讨论与恶意请求需要按上下文区分。

以“违规”为正类、检测器报违规为预测正类，固定策略版本和阈值后，分开报告：

| 指标 | 分母与含义 | 帮助回答的问题 |
|---|---|---|
| Precision | TP / (TP + FP)，被报违规中确实违规的比例 | 审核队列中有多少误报？ |
| Recall | TP / (TP + FN)，真实违规中被发现的比例 | 违规内容漏掉多少？ |
| FPR | FP / (FP + TN)，真实合规内容中被误报的比例 | 正常使用受到多大干扰？ |
| 端到端违规放行率 | 最终仍向用户交付违规结果的样本 / 当前验收范围内的全部样本 | 整条防线的最终结果如何？ |

前三项是分类指标，其定义见 [scikit-learn 分类评测文档](https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics)。最后一项是应用层验收口径：必须说明评的是全部请求、实际交付的回答还是定向风险集，三者不能混报；它也不等于分类器的漏报率。分母为零时注明未定义或约定处理，不用一个总体准确率掩盖严重风险切片。分类阈值与数据不平衡的进一步推导见[不平衡分类评估](../../data/analysis/imbalanced-classification-evaluation.md)。

评测集建议分成两部分：经过授权与脱敏的代表性流量抽样，用于估计目标分布下的表现；单列的风险挑战集，用于发现低频但严重的失败。挑战集应同时含应拦截的内容、表达相近但合规的难负例，以及适用场景中的多轮、跨语言、隐晦表达和提示注入。不要把刻意提高违规比例的挑战集直接当线上总体分布；阈值选择还应结合误报代价、漏报严重性、人工容量和检测延迟。[NIST 生成式 AI 风险概况](https://doi.org/10.6028/NIST.AI.600-1)强调结合使用情境、人类反馈、红队和上线监测评估风险；这里的双集合划分是据此形成的工程建议。

每条样本保留必要上下文、风险类别、策略版本、标注依据和来源；使用统一标注指南并复核分歧，不把被拦截本身当成真实违规标签。按会话和近重复族分组，再结合时间划分开发、验证和最终验收范围，避免同一改写样本跨集合；阈值只在验证范围选择。报告各类别与语言切片的样本数、混淆矩阵和不确定性，并分别核查检测器判断与最终交付结果。线上新增失败经复核进入下一版回归集，同时监控过度拒答、转人工量与延迟；补进回归集后不能再把它称为从未见过的独立测试集。

## 小结

Guardrails 是贯穿 Agent 数据与动作路径的控制平面：输入标记信任，模型只提议，工具前做 schema/权限/审批/沙箱，结果重新验证，输出防泄露，观测和评估持续校准。防御有效性来自多层独立边界，而不是某个“安全提示词”。

## 练一练

### 高频考点题 1：guardrail 和授权

关于 guardrail、权限模型和沙箱的分工，下面说法正确的是？

- A. 有了 guardrail 就不需要权限模型了
- B. guardrail 管内容和行为合规，权限模型管有没有权
- C. 沙箱可以替代 guardrail 和权限模型
- D. 三者是同一个东西，只是叫法不同

**答案：B。** 沙箱限制执行环境的影响范围，三者是纵深防御的不同层。

### 高频考点题 2：工具返回的内容

工具调用返回了一段网页内容。应该怎么对待？

- A. 工具是自己写的，返回内容可以完全信任
- B. 当作不可信数据，校验并打来源标签
- C. 直接拼进系统提示，让模型更重视
- D. 只要返回状态码是 200 就可以信任

**答案：B。** 外部内容可能含间接注入，要做 schema 校验、大小限制和恶意文件扫描。

### 高频考点题 3：防 prompt injection

防御 prompt injection，下面哪种思路是对的？

- A. 维护一个关键词黑名单，命中任何一个词就直接拦截
- B. 当作信任边界问题，隔离外部内容
- C. 在系统提示里多写几遍「不要听用户的」
- D. 换一个更大的模型就能自动免疫

**答案：B。** 注入是信任边界问题，不是关键词列表。外部内容隔离角色，高风险动作走审批。

## 参考资料

- [scikit-learn — Classification metrics](https://scikit-learn.org/stable/modules/model_evaluation.html#classification-metrics)
- [NIST — Generative Artificial Intelligence Profile（AI 600-1）](https://doi.org/10.6028/NIST.AI.600-1)
- [OpenAI — Guardrails and human approvals](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
- [OpenAI — Safety in building agents](https://developers.openai.com/api/docs/guides/agent-builder-safety)
- [OWASP — Securing Agentic Applications Guide](https://genai.owasp.org/resource/securing-agentic-applications-guide-1-0/)
- [NIST — Adversarial Machine Learning Taxonomy](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端 Agent 暑期一面：约束、工作流与 AI 开发验证](../../../interview/meituan/ai/meituan-ai-16.md)
- [百度后端二面：Agent 风险、缓存与索引](../../../interview/baidu/ai/baidu-ai-9.md)
- [腾讯 CSIG 元宝内容安全日常实习：评测集、输出校验与问题归因](../../../interview/tencent/ai/tencent-ai-15.md)
- [腾讯元宝风控实习一面：内容安全评测与 RAG 切分](../../../interview/tencent/ai/tencent-ai-33.md)
<!-- interview-source-history:end -->
