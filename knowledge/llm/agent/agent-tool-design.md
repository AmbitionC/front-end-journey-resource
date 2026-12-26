退款工具返回 HTTP `202`，还带回了一个退款单号。客服现在能告诉顾客「退款成功」吗？[HTTP 对 202 的定义](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)只说明请求已受理，处理尚未完成。工具契约要说清楚，哪个字段能证明退款完成，下一步又凭什么去查。

## 工具意图要窄而可判定

一个好工具完成一个可命名动作，并有明确成功条件。`manage_customer()` 太宽；可以拆为 `get_customer`、`update_customer_email`、`issue_refund`。读与写分离，高风险写操作单独审批。

描述包含“何时使用、何时不用、关键限制”，不要把业务规则全塞进名称。输出字段稳定，避免有时返回字符串、有时返回对象。

## Input Schema 约束形状

沿用上面的 `issue_refund`。这是教学用的整单退款接口，金额由服务端根据订单计算。调用方先为这笔退款分配并保存编号 `r7`，再把 `{"order_id":"ord_42","reason":"duplicate","request_id":"r7"}` 交给执行端。先用下面的 Schema 检查这一组参数。

```json
{
  "type": "object",
  "properties": {
    "order_id": { "type": "string", "pattern": "^ord_[A-Za-z0-9]+$" },
    "reason": { "type": "string", "enum": ["duplicate", "damaged", "other"] },
    "request_id": { "type": "string" }
  },
  "required": ["order_id", "reason", "request_id"],
  "additionalProperties": false
}
```

Schema 提供类型、必填、枚举、范围和额外字段策略。[JSON Schema 2020-12 Core](https://json-schema.org/draft/2020-12/json-schema-core)定义了描述 JSON 文档结构与验证的核心语义。具体提供商只支持其中子集时，应在适配层验证。

把 `reason` 改成 `late` 会被枚举挡住，多传一个 `amount` 会被拒绝。只把 `request_id` 换成空字符串呢？它仍是字符串，字段也在，而 `null` 不是这里允许的字符串类型。这份 Schema 没有写 `minLength`；业务上不能接受空键。通用 Schema 可增加 `minLength: 1` 来拒绝空字符串，但空格和伪造编号仍需服务端规则核对。要用它对账，服务端还要核对这个编号是否由受信任的调用方分配，并且绑定了这笔请求。见 [JSON Schema 验证规范的字符串与必填约束](https://json-schema.org/draft/2020-12/json-schema-validation)。

[OpenAI Function Calling](https://developers.openai.com/api/docs/guides/function-calling) 的严格模式要求每个对象都设置 `additionalProperties: false`，并把声明的字段全部列入 `required`。允许空值可用包含 `null` 的类型表达，传 `null` 和省略字段是两回事。仍要核对接口支持的 Schema 子集和实际订单状态。

![工具调用依次经过输入 Schema 校验、授权、执行预算（超时、限流、幂等键）后才执行副作用；Schema 不合格直接拒绝，授权失败直接拒权；执行结果分为成功、部分成功、可重试错误和终止错误，都带结构化输出和 trace id，契约测试覆盖每一条路径](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-tool-design-contract-anim.dark.png)
*图：Schema 失败 REJECT，授权失败 DENY；Schema 不授予权限。若写操作回执未知，终止本次写入、不盲重试，再按权限查账，并不意味着原操作未执行。*

## Authorization 是独立硬门禁

模型给出合法 `order_id`，不代表当前用户有权退款。工具服务从受信任会话获取 principal/tenant/scope，不接受模型自报的 `is_admin`。校验对象归属、状态、金额与审批策略，并记录 policy decision。

授权发生在读取敏感对象和副作用前。工具列表本身也可按主体裁剪，但“模型看不到工具”只是降低误用，不是服务端授权替代。

## 副作用语义必须显式

在自己的工具目录里写清是否只读、能否安全重复、是否可能破坏数据、会不会访问外部系统和何时要确认。以 [MCP 2025-06-18 Tools 规范](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)为例，该版本定义工具名、描述、inputSchema、可选 outputSchema，并区分协议错误与执行错误。它也要求服务器验证输入、实施访问控制、限流和清理输出。

在这个例子里，`request_id` 也是幂等键，用来识别同一笔退款的重复请求。服务端先检查权限，再按可信租户、操作类型和这个键查原请求，核对订单、原因和金额。相同请求还在执行，就返回处理中。已经完成就查原结果。同一个键换了订单，必须拒绝。模型调用 ID 用于配对消息，除非服务端另有约定，不能拿它查退款账。

## 时间、次数与资源预算

契约包含 timeout、rate limit、最大页数/行数/字节和允许重试：

```ts
type ToolPolicy = {
  timeoutMs: number;
  maxAttempts: number;
  retryableCodes: string[];
  idempotencyRequired: boolean;
  approval: 'none' | 'user' | 'admin';
};
```

取消本地等待不会自动撤回退款。假如请求发出后连接断了，连单号也没拿到，就先把结果记为未知。在有查询权限的前提下，用事先保存的 `r7` 查账。查不到可能是请求仍在途或账单有延迟，不能换个编号再退一次。只有服务端可靠确认原请求未执行且之后不会再生效，或服务明确保证在有效期内用同一键和相同参数重复提交只生效一次，才考虑重试。比如 [Stripe API v1 的幂等约定](https://docs.stripe.com/api/idempotent_requests)有保留期限，键被清理后再用就可能产生新请求。

## 结构化输出与错误分类

```ts
type ToolResult<T> =
  | { status: 'success'; data: T; traceId: string }
  | { status: 'partial'; data: Partial<T>; missing: string[]; traceId: string }
  | { status: 'error'; code: string; retryable: boolean; message: string; traceId: string };
```

这里 `success` 的含义要跟工具的动作对齐。查询退款单成功时，`data` 里的退款状态仍可能是 `pending`。在这个例子里，只有查到同一笔退款为 `succeeded` 才能报告退款操作成功，不能据此承诺银行卡到账时间。可对照 [Stripe 退款对象的状态字段](https://docs.stripe.com/api/refunds/object)。

错误码告诉程序接下来能做什么。`INVALID_ARGUMENT` 可以提示补参，`RATE_LIMITED` 按服务端指示和剩余预算决定是否等候。`POLICY_DENIED`、`NOT_FOUND` 通常不重试。结果未知时，暂时不允许重放写操作，可以用上面的 `error` 分支，填入 `code: 'SIDE_EFFECT_STATUS_UNKNOWN'` 和 `retryable: false`，让调用方先查状态。这里失败的是确认结果这一步，退款本身仍可能已经生效。

不要把栈、SQL、内部 URL 或密钥返回模型。Partial 明确已完成与未完成部分，避免 Agent 把一半结果当全部成功。

再改一个条件。查账确认 `r7` 没有执行，但等待期间客服的退款权限被撤销了。即使参数没变，服务端在实际写入路径仍要检查授权和可退余额，不能只信调用方之前的检查；重新提交因撤权被拒也不证明上次没执行。若查到原操作已经完成，撤权也不会撤销那笔退款。查询本身同样需要权限。改收件人、金额等关键参数时还要重新确认。见 [OWASP 逐请求授权原则](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request)。

## MCP 工具调用的运行清单

MCP 解决发现与调用协议，不替代工具本身的生产契约。把一个工具交给 Agent 前，至少检查：

- **发现有界**：按任务与主体裁剪候选；分页加载工具描述，名称冲突按可信 server 标识消歧；
- **输入可信度为零**：工具注解、网页内容和模型参数都可能受注入影响，执行端独立校验 Schema 与授权；
- **输出有界**：限制字节、页数和 MIME，大结果存 Artifact 并返回摘要与引用，避免挤爆上下文；
- **错误可决策**：区分协议错误、参数错误、临时依赖故障、策略拒绝、业务失败与副作用状态未知；
- **重试可证明**：只有标记为可重试且满足幂等条件的调用才自动重试，遵守总 deadline 与 `retry-after`；
- **高风险先确认**：确认页展示实际工具、目标资源和关键参数，批准绑定参数 hash，参数变化后重新确认。

工具失败时，Agent 先读取 `retryable`、状态与证据，再选择修参、退避、替代工具、降级或转人工。不能把任意错误自由文本继续塞回模型形成无限循环，也不能因为 MCP 调用返回 `isError: false` 就跳过业务结果校验。若写操作的返回值不符合约定，先保留原始回执供有权限的人核对。不能让模型把残缺的回执补成「成功」，也不能从头再做一次。

## Tool Contract Test

每个工具独立于模型测试：合法/缺失/额外字段、边界值、跨租户、状态竞争、超时、幂等重复、相同 key 不同参数、部分成功、输出 schema 和敏感错误清理。

再做 Agent 集成测试：是否选对工具、参数来源、何时审批、错误后是否正确重试/停止。录制工具 fixture 保证回归确定；生产沙箱验证真实授权与副作用隔离。

## 新增 Action：从能力查重到受控发布

这里把 Action 当作一项可验收的业务操作，具体语义见[本体与 Action 建模](agent-ontology-modeling.md)。新增需求先查现有能力，而不是先起一个新工具名：比较业务意图、对象与状态、输入输出、授权和副作用。两个名称不同却满足同一合同，可以复用接口或增加受控适配；名称相同但权限或业务状态不同，则应保留边界，不能强行合并。

下面是一套工程准入设计，并非 MCP 规定的发布流程：

| 阶段 | 要留下的可审核产物 | 不能跳过的判断 |
| --- | --- | --- |
| 需求与查重 | 真实用例、成功判据、现有 Action / 接口对照 | 是能力缺失，还是工具发现、参数或语义映射有问题？ |
| 合同与适配 | 版本化 Schema、前置条件、权限、副作用、错误和超时语义 | 旧接口能否兑现合同，谁维护权威状态？ |
| 评审与验证 | 业务及接口 owner 的确认、契约测试、Agent 场景回归 | 正常、拒绝、未知结果、重复执行和失败恢复是否被覆盖？ |
| 发布与回退 | 工具注册版本、限定开放范围、观测指标和停用办法 | 新旧调用方是否兼容，运行中任务继续使用哪一版？ |

[MCP 2025-11-25 工具规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)提供发现、Schema、结果及错误的协议合同，并要求服务端校验输入与访问控制。这些能力仍需业务方落实到上述准入证据。已有接口不能满足授权、幂等或结果查询时，包装成工具并没有补齐缺口，应先修接口或缩小开放能力。核对实现时要看双方使用的版本。[2026-07-28 的工具规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)也要求服务端验证输入并控制访问。

发布后按版本观察误选工具、参数错误、权限拒绝、未知副作用和实际任务结果，出现退化先停用或回退注册版本。回退工具代码或目录不会撤销已发生的业务变化；已提交和状态未知的操作仍按 operation ID 对账，必要时补偿。这样新增能力的验收单位是“合同被真实兑现”，而非“工具列表多了一项”。

## 可观测性

记录 tool name/version、call ID、trace ID、principal/tenant 的非敏感标识、schema/auth decision、时长、attempt、idempotency key hash、结果 code 和副作用资源 ID。参数按字段分类脱敏，不记录原始密码、token 和文档正文。

指标包括选择率、参数验证失败、授权拒绝、成功/partial/error、重试放大、未知状态、p95 和用户取消。Agent trace 与服务 trace 通过 call ID 关联。

## 常见误区

- 一个万能工具承载所有业务动作；
- 把 Schema 校验当授权；
- 工具接收 `tenantId` 后直接信任；
- 非幂等写超时后自动重试；
- 错误只返回自由文本，Agent 无法判断；
- Partial 被包装成 success；
- 取消 HTTP 请求就声称副作用已回滚；
- 工具没有版本和 contract tests。

## 小结

工具契约把模型的不确定输出包在确定性边界里：窄意图与 Schema 约束输入，服务端授权决定权限，预算与幂等控制副作用，结构化结果和错误指导后续行为。契约测试、trace 和审批使 Agent 能安全地从“会说”跨到“会做”。

## 练一练

### 高频考点题 1：工具粒度

下面哪种工具设计更好？

- A. 拆成多个窄工具，每个只做一个可判定成功的动作
- B. 一个 `manage_customer(action, data)`，用 action 区分查询、修改、删除，工具数量最少
- C. 把所有业务规则写进工具名称里
- D. 输出字段随情况变化，有时返回对象有时返回字符串

**答案：A。** 宽工具既难授权又难判断成功，模型也更容易误用。描述里写清「何时用、何时不用、关键限制」，输出字段保持稳定。

### 高频考点题 2：Schema 和授权的关系

模型生成的退款参数完全符合 JSON Schema（`order_id` 格式正确、`reason` 在枚举内）。下面哪种说法正确？

- A. 参数合法，可以直接退款
- B. 只要模型看不到退款工具就安全了
- C. Schema 只管形状，还要从可信会话取身份并检查权限
- D. 让模型在参数里传入 tenant_id 和用户 ID，服务端据此判断权限

**答案：C。** 授权是独立的硬门禁，发生在读取敏感对象和产生副作用之前。身份不能由模型传入，「模型看不到工具」只能降低误用，不是授权。

### 高频考点题 3：超时后能不能重试

一个非幂等的「创建付款」工具调用超时了，不知道对方有没有执行。正确做法是？

- A. 立即重试，直到成功
- B. 换一个工具再付一次
- C. 当作失败处理，告诉用户付款没成功，请他重新发起
- D. 不盲目重试，先查执行状态，写工具要支持幂等键

**答案：D。** 要区分状态未知、处理中和确定未执行。同键同参数只有在服务明确保证的幂等有效期内才可安全重放；处理中先等待或查账，已完成查原结果，同键不同参数应冲突。查询及再次写入都须经过对应授权。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [百度 Agent 秋招二三面：记忆、工具可靠性与运行循环](../../../interview/baidu/ai/baidu-ai-6.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [美团北斗大模型算法一至四面：过程监督、GRPO 与工具参数](../../../interview/meituan/ai/meituan-ai-3.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../../interview/bytedance/base/bytedance-base-80.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [字节 Agent 开发一面：评分、Harness 与任务可靠性](../../../interview/bytedance/base/bytedance-base-57.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../../interview/bytedance/base/bytedance-base-76.md)
- [淘天 Agent 一面：工具调用、上下文与记忆更新](../../../interview/alibaba/ai/alibaba-ai-11.md)
- [快手大模型应用 Java 实习一面：Agent、SkillHub 与 Vibe Coding](../../../interview/kuaishou/ai/kuaishou-ai-1.md)
- [美团业务后台综合面：本体建模、Agent 评测与一致性](../../../interview/meituan/ai/meituan-ai-13.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [JSON Schema — Draft 2020-12 Core](https://json-schema.org/draft/2020-12/json-schema-core)
- [OpenAI — Function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [Model Context Protocol — Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)
- [MCP 2025-11-25 — Tools：发现、合同、校验与访问控制](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
