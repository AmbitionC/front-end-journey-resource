Human-in-the-loop（HITL）不是在界面上放一个“确认”按钮，而是把一次高风险 Agent 行动改造成可暂停、可审计、可过期、可安全恢复的协议。真正需要人工确认的对象不是一句模糊意图，而是某个主体在特定上下文中准备执行的具体工具、参数、资源范围与有效期限。

## 先判断什么必须由人决定

人工门禁适合不可逆、影响外部世界或责任边界明确的动作，例如付款、删除、向外发送内容、修改生产系统、访问敏感数据和越权例外。低风险只读查询若全部等待人工，会产生审批疲劳；高风险动作若只靠模型自评，又把控制权交给了待约束对象。

可以把策略写成确定性函数：依据主体、租户、工具、参数、数据分级、金额、环境与风险等级，返回 `allow`、`deny` 或 `require_approval`。模型可以提供说明，但不能自行降低风险等级。NIST 的[生成式 AI 风险管理框架](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)把人工监督放在更完整的治理、测量和管理活动中；这意味着 HITL 是控制的一环，而不是授权、测试和监控的替代品。

## 冻结可审批的行动快照

进入等待前，应生成不可变的 approval snapshot，至少包含：

```ts
type ApprovalSnapshot = {
  runId: string;
  callId: string;
  principalId: string;
  toolName: string;
  toolVersion: string;
  argumentsHash: string;
  resourceScope: string[];
  policyVersion: string;
  createdAt: string;
  expiresAt: string;
};
```

审批页面展示经脱敏的实际参数、预计副作用、目标资源、理由与过期时间。批准必须绑定 `callId + argumentsHash + scope`，不能只绑定“这个工具以后都允许”。如果等待期间模型改了金额、目标或正文，旧批准应失效并重新提交。

[OpenAI Agents SDK 的 HITL 流程](https://openai.github.io/openai-agents-python/human_in_the_loop/)支持在敏感工具调用处暂停，序列化运行状态，为具体调用记录批准或拒绝，再恢复原运行。这是当前 SDK 的一种实现；无论框架如何，核心契约都应是“恢复被冻结的那次调用”，而不是重新让模型猜一次。

<iframe
  src="/archify/agent-human-in-loop.html"
  title="Human-in-the-loop 持久审批协议交互架构图"
></iframe>

*图：沿“Proposed Action → Policy → Approval Snapshot → WAITING_APPROVAL”阅读持久审批主链；批准后仍需重新校验，拒绝、过期与人工接管各自拥有明确去向，也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-human-in-loop.html)。*

## 暂停与恢复必须可持久化

审批可能跨越分钟甚至数天，不能依赖单进程内存。暂停点要持久化运行状态、待审批调用、对话与工具版本、策略决策、幂等键和 trace ID。恢复操作应以事务方式把状态从 `WAITING_APPROVAL` 改为单一后继状态，避免审批消息重复投递导致执行两次。

[LangGraph Functional API](https://docs.langchain.com/oss/python/langgraph/functional-api)展示了通过持久化与 interrupt/resume 组织长运行任务的方式。工程上仍要自行规定状态版本、并发控制和副作用边界：checkpoint 保存成功，不表示外部动作已安全；恢复两次，也不能产生两次付款。

审批决定可设计为：

- `approve`：仅授权快照中的一次调用；
- `reject`：写入理由并进入终止或重新规划；
- `expire`：超过期限自动失效，不静默继续；
- `takeover`：暂停 Agent，由人工拥有后续操作；
- `request_changes`：返回结构化修改意见，产生新的快照。

## 批准之后还要重新校验

等待期间外部状态会变化：库存已被占用、工单已关闭、用户角色被撤销、策略已升级，甚至工具实现已换版本。因此执行前至少重验主体会话、资源归属、策略版本、参数哈希、有效期和业务前置条件。批准表达的是“人在当时同意这个提案”，不是永久能力令牌。

对高风险写操作，执行服务还应执行自己的授权与幂等校验。本地唯一状态迁移只防止重复调度；外部系统必须实际在同一业务幂等键与请求语义上做原子去重，或通过可核验操作账本与状态查询消除结果未知。不能因本地事务提交就断言外部付款恰好一次。即便审批 UI 被绕过，工具层也不能仅凭 `approved: true` 放行。审批证据最好签名或由受信任服务保存，模型不能构造或改写。

## 人工接管与所有权转移

接管不是“人发一条新提示”，而是状态所有权发生变化。系统应停止新自动工具调用，标记 `owner=human`，冻结剩余预算，记录接管人和时间；已发出的调用需尽力取消并对账，执行层拒绝旧所有权版本，不能靠界面接管按钮保证在途副作用已撤销。人工完成处理后，可选择结束任务，或用新的明确上下文将控制权交回 Agent。

多人审批还要定义 quorum、角色分离和冲突规则。例如制单人与复核人不能相同；拒绝是否拥有否决权；第一个批准到达后是否仍等待第二人。不要依靠消息到达顺序隐含这些规则。

## 失败模式与防护

- **批准漂移**：批准 A 参数却执行 B 参数。用参数哈希、工具版本与资源范围绑定。
- **永久批准**：一次同意扩展成长期能力。默认单次、短期、最小范围。
- **重复恢复**：审批回调重试导致重复副作用。使用状态版本和幂等键。
- **过期后静默执行**：恢复时没有检查期限。把 expiry 设为强制 guard。
- **审批疲劳**：请求过多且信息不清。基于风险分层，给出差异与后果摘要。
- **假接管**：UI 显示人工处理，后台 Agent 仍在运行。所有权必须由服务端状态控制。

## 测试与可观测性

单元测试覆盖 allow/deny/approval 策略、快照哈希、过期与状态迁移。并发测试模拟重复批准、批准与拒绝同时到达、恢复进程崩溃和工具成功后回执丢失。安全测试验证模型伪造批准字段、跨租户审批和旧策略重放都会被拒绝。

日志记录 run/call/approval ID、决策者、策略版本、快照哈希、决定、等待时长、恢复次数和最终副作用 ID，但不记录敏感原文。指标包括审批触发率、批准/拒绝/过期/接管比例、p95 等待时间、重复回调、批准后重验失败和人工纠正率。

## 小结

可靠的 HITL 门禁把高风险行动冻结成可验证快照，以持久化状态等待明确决定，并在批准后重新检查授权与现实状态。拒绝、过期和接管都是当前待审批行动的一等停止去向；整个任务可以根据明确的业务合同重新规划或由人工继续。这样人工监督才真正收回控制权，而不是给自动执行流程增加一个装饰按钮。

## 练一练

### 高频考点题 1：批准绑定什么

用户批准了一次付款工具调用。这个批准应该绑定什么？

- A. 「付款工具以后都允许」
- B. 这次对话里的所有付款相关工具调用，避免反复打扰用户
- C. 模型对风险的自我评估
- D. 具体调用 ID、参数哈希和资源范围，并有过期时间

**答案：D。** 批准只授权快照中的那一次调用。等待期间模型改了金额或收款方，参数哈希变化，旧批准就失效，需要重新提交。

### 高频考点题 2：批准之后

审批等了两天才通过。恢复执行前还需要做什么？

- A. 重新校验会话、资源、策略、参数哈希、有效期和前置条件
- B. 什么都不用做，直接执行
- C. 让模型根据最新上下文重新生成一次调用参数后执行
- D. 只检查审批人身份

**答案：A。** 等待期间库存、工单状态、用户角色、策略都可能变了。批准表示「人在当时同意这个提案」，不是永久令牌；恢复的是被冻结的那次调用，不是让模型再猜一次。

### 高频考点题 3：重复回调

审批系统的回调消息被重复投递了两次。怎样避免重复付款？

- A. 让用户别重复点批准
- B. 在系统提示词里明确告诉模型，同一笔付款不要执行两次
- C. 用持久化状态和事务做唯一迁移，执行时带幂等键
- D. 付款后再人工退款

**答案：C。** 重复恢复是典型失败模式，要靠状态版本加事务迁移和幂等键在服务端防住。提示词约束和用户操作都不可靠。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [腾讯 WXG 一面：转人工 Agent、Skill 与检索边界](../../../interview/tencent/ai/tencent-ai-16.md)
- [理想汽车 IT 全栈交付培养生一面：Skill、测试与工作流](../../../interview/liauto/fullstack/liauto-fullstack-1.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-37.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI Agents SDK — Human-in-the-loop](https://openai.github.io/openai-agents-python/human_in_the_loop/)
- [LangGraph — Functional API](https://docs.langchain.com/oss/python/langgraph/functional-api)
- [NIST AI 600-1 — Artificial Intelligence Risk Management Framework: Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)
