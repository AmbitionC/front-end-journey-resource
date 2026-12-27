一张工单只写了“用户提到已扣款”。模型把它分到计费类，还填了订单号 `ORD-999999`。程序能读出这个字符串，字段类型也对，可工单里根本没有这个号。

结构化输出让程序能按约定读取字段。解析 JSON 解决的是语法问题，JSON Schema 规定字段、类型和取值范围。至于这个订单号从哪里来，还得回到工单里找证据。

## 三种常见方案

### Prompt-only JSON

只在 Prompt 中要求输出 JSON。兼容性最好，但模型可能添加代码围栏、漏字段、写错枚举或输出被截断。它适合原型或没有原生能力的模型，不应被当作强保证。

### JSON mode

以 OpenAI 当前 [Structured Outputs 指南](https://developers.openai.com/api/docs/guides/structured-outputs#structured-outputs-vs-json-mode)中的 JSON mode 为例，它约束 JSON 语法，不承诺符合应用的具体字段 Schema。还要检查响应是否完整、是否拒答，再验证必填字段、类型和枚举。使用这个模式时仍要在消息中明确要求生成 JSON。其他供应商的同名模式须分别核对，不能从名称推断相同保证。

### Structured Outputs / Strict Tool Use

在支持该能力的模型和接口中，原生结构化输出可约束结果匹配所支持的 JSON Schema 子集。OpenAI 的同一指南将其与仅保证语法的 JSON mode 区分，并列出拒答、输出不完整和不支持的 Schema 等需要处理的状态。它加强的是结构合同，不是事实正确性；接口、模型或兼容层变化后，支持范围需要重新验证。

顺着下图检查那张工单。先看接口有没有交付完整回答。即使残留文本恰好能解析，只要接口报告截断，检查就停在第一步。完整交付时，那个编出的订单号要到最后一步才会被发现。

![Prompt-only 或 JSON mode 的输出和原生结构化输出都要在应用端依次检查：响应是否完整（拒答、截断、出错）、JSON 能否解析、是否通过 Schema 校验、是否通过语义和业务校验，全部通过才得到可信对象；拒答或截断按状态处理，格式错误带错误信息重试一次后降级，高风险语义错误降级或转人工](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/prompt-structured-output-validation-path-anim.dark.png)
*图：上排是两种输出来源，都要进入中间四道校验；下排是每道失败后的去向。Schema 合法只证明结构符合约束，事实、权限和业务规则仍需单独验证。*

## 先设计数据合同

下面这份工单分类合同要求每个对象都带 `order_id`。原文没给订单号，就显式填 `null`，让下游分得清“确认没提到”和“漏了这个字段”。

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "category": {
      "type": "string",
      "enum": ["billing", "delivery", "product", "other"]
    },
    "order_id": {
      "type": ["string", "null"],
      "description": "输入中明确出现的订单号；没有则为 null"
    },
    "confidence": {
      "type": "number",
      "minimum": 0,
      "maximum": 1
    },
    "evidence": {
      "type": "array",
      "items": { "type": "string" },
      "maxItems": 3
    }
  },
  "required": ["category", "order_id", "confidence", "evidence"],
  "additionalProperties": false
}
```

设计要点：

- 用 `required` 明确必须存在的字段；
- 用 `enum` 表达封闭集合，不用模糊字符串；
- 缺失与空值要有明确语义；
- `additionalProperties: false` 可拒绝未声明字段；
- 使用 `minimum`、`maximum`、`minItems` 等收紧范围；
- `description` 说明字段含义和证据要求；
- schema 尽量扁平，避免不必要的深层嵌套。

拿开头那张工单试一下。假设其余字段都符合合同，分别只改一处。

| 模型给出的内容 | 检查结果 |
|---|---|
| 省掉 `order_id` | `required` 要求有这个键 |
| `"confidence": "0.99"` | 带引号的是字符串，字段要求数字 |
| 多出 `"refund": true` | `additionalProperties: false` 拒绝额外字段 |
| `"order_id": null` | 键存在，类型允许空值，也符合这张工单 |
| `"order_id": "ORD-999999"` | 结构通过，但找不到原文证据 |

`description` 是[说明性注解](https://json-schema.org/draft/2020-12/draft-bhutton-json-schema-validation-00#section-9.1)，验证器不会照着这句话去查工单。同样，`maxItems: 3` 只限制上限，空数组也能通过。如果业务要求有证据，还要检查证据能否支持分类。上面的 Schema 用在应用端，发给模型前还要核对相应接口支持的关键字。

## Schema 校验仍应放在应用端

即使平台宣称严格结构化输出，应用也应再次验证。原因包括：SDK/网关转换、模型不支持、响应截断、降级路径和未来版本变化。

下面是 TypeScript 接入片段。先把上面的对象赋给 `ticketSchema`，将已确认完整、没有拒答的响应正文传给 `responseText`。示例依赖 Ajv v8 的 `Ajv2020`，与 draft 2020-12 对齐。默认 `Ajv` 类使用 draft-07，不能直接编译这份 schema（[Ajv 官方：JSON Schema 版本](https://ajv.js.org/json-schema.html#draft-2020-12)）。

```typescript
import Ajv2020 from 'ajv/dist/2020.js'

const ajv = new Ajv2020({ allErrors: true })
const validate = ajv.compile(ticketSchema)

const parsed = JSON.parse(responseText)
if (!validate(parsed)) {
  throw new Error(`schema: ${validate.errors?.[0]?.keyword ?? 'invalid'}`)
}
```

`JSON.parse` 抛错和 `validate` 返回 `false` 是两条不同的失败路径。调用方应分开处理，都不要继续使用部分结果。日志默认只记错误类别、版本和排查用的请求标识。工单和原始回复可能含有个人信息，确需留样时要先[筛除敏感内容](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)，限制访问和保存期限。

## 结构正确不等于事实正确

把下面的回复代入刚才的合同。它能通过结构校验，`evidence` 也确实能在工单中找到。可这句话只能支持“提到扣款”，推不出是哪笔订单。

```json
{
  "category": "billing",
  "order_id": "ORD-999999",
  "confidence": 0.99,
  "evidence": ["用户提到已扣款"]
}
```

接下来逐项核对语义和业务条件。

- 原文出现了哪个订单号？即使数据库里有 `ORD-999999` 这条记录，也不能把它填进一张没给单号的工单。
- 枚举值是否允许当前状态转换？
- 金额、日期和单位是否在合理范围？
- 引用 ID 是否存在并支持结论？
- 当前调用者对这条记录、这项操作是否仍有权限？
- 高风险动作是否需要人工确认？

`confidence` 是模型输出字段，不应直接当成校准概率或权限依据。

## Structured Output 与 Tool Calling

- **Structured Output**：应用需要结构化回答，例如抽取、分类或 UI 数据。
- **Tool Calling**：模型提出调用某个外部能力及参数，应用决定是否执行。

即使补上订单号，也只解决了抽取依据。用户允许查账，不代表允许退款。模型给出[工具调用参数](https://developers.openai.com/api/docs/guides/function-calling)后，执行端还要按当前身份、资源和动作复核权限，必要时取得确认。工具返回的数据也有自己的合同。比如查询成功却返回空列表，只能说明这次没有查到记录，不能据此宣称退款成功。

接入兼容层时，应把结构约束列为需要实测的接口合同：确认当前模型接受哪些参数与 Schema 关键字，检查完整响应、拒答和截断怎样表示，再用正常、缺字段、额外字段和失败样例验证网关与客户端的实际处理。客户端类型检查通过，只能证明本地代码满足类型约束，不能代替服务端行为证据；不要由“OpenAI 风格端点”推断 `strict` 语义一致。

## 错误处理状态机

至少处理：

1. API/网络失败；
2. 拒答或安全停止；
3. 长度截断；
4. JSON 解析失败；
5. Schema 校验失败；
6. 语义/业务校验失败；
7. 工具执行失败。

可恢复的格式错误可以带上简短错误原因重试一次。拒答按接口状态处理，缺少事实依据时补证据或转人工。已经发出写请求却没收到结果时，先核对操作记录。重新生成一份合法 JSON 也无法判断上次写入是否生效。

## 版本与兼容性

下面只展示另一版消息的版本标记。若把它直接交给前面的验证器，`schema_version` 是未声明字段，还缺了三个必填键。可以在消息外层带版本并据此选择验证器，或给新版本定义包含这个字段的完整合同。

```json
{
  "schema_version": "ticket-classification.v2",
  "category": "delivery"
}
```

新增字段、修改 `required`、收紧枚举都可能破坏消费者。schema、Prompt、模型和解析器应在同一发布流程中测试与回滚。

## 常见误区

- **“只返回 JSON”就是 Structured Outputs**：Prompt-only 没有机制保证。
- **JSON mode 保证字段正确**：它通常只保证 JSON 语法。
- **Schema 通过就能直接写数据库**：仍需事实、权限和业务校验。
- **所有 JSON Schema 关键字都支持**：平台通常只支持子集。
- **`strict` 在兼容 API 中行为相同**：兼容层可能忽略或改写参数。
- **模型 confidence 可以决定高风险动作**：需要独立校准和权限策略。

## 小结

生产结构化输出可先用供应商支持的原生约束解码，再确认响应完整且没有拒答、解析 JSON、验证 Schema，最后回到原文核对语义和业务事实。格式不合格则按策略有界重试、降级或转人工。开头那张工单可以归入计费类，订单号应填 `null`。如果还要操作订单，得先确定是哪一单，再核对执行权限和操作结果。

## 练一练

### 高频考点题 1：三种方案的保证

关于 JSON mode 和 Structured Outputs，下面说法正确的是？

- A. JSON mode 保证输出符合应用定义的字段 Schema
- B. 在 Prompt 里写「只返回 JSON」就等同于 Structured Outputs
- C. JSON mode 约束语法，Structured Outputs 约束所支持的 Schema 子集
- D. Structured Outputs 保证内容在事实上正确

**答案：C。** 三层保证要分开：可解析、符合 Schema、业务事实正确。Structured Outputs 加强的是结构合同，不是事实正确性。

### 高频考点题 2：还要在应用端校验吗

平台已经开启严格结构化输出，应用端还需要再校验 Schema 吗？

- A. 需要，转换、降级、截断都可能让结果不合规
- B. 不需要，平台已经保证了
- C. 只在开发环境需要，生产环境开了严格模式可以省掉
- D. 只需要检查 JSON 能不能解析

**答案：A。** 校验失败也不要静默使用部分对象，记录错误类型、模型版本和请求标识，确需留样先脱敏并限制访问，再进入受控重试或降级。

### 高频考点题 3：confidence 字段

结构化输出里有一个 `confidence: 0.95`。下面哪种用法是对的？

- A. 当作校准过的概率，超过 0.9 就自动执行高风险动作
- B. 当作权限依据，决定能不能调用写操作工具
- C. 用它替代业务校验
- D. 它只是模型输出的字段，需要独立校准，不能直接决定高风险动作

**答案：D。** 模型自报的置信度不是校准概率。高风险动作要靠独立的校准和权限策略。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [小红书 Agent 开发二面：结论正确性、安全边界与本地云端扩展](../../../interview/redbook/ai/redbook-ai-3.md)
- [字节后端与 Agent 开发二面：本体平台、延迟任务与注意力](../../../interview/bytedance/base/bytedance-base-81.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../../interview/bytedance/base/bytedance-base-80.md)
- [字节 AI 应用开发一、二面：规划、结构化输出与部署取舍](../../../interview/bytedance/base/bytedance-base-65.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../../interview/bytedance/base/bytedance-base-34.md)
- [字节 Agent 开发一面：评分、Harness 与任务可靠性](../../../interview/bytedance/base/bytedance-base-57.md)
- [小红书 AI 全栈暑期二面：MCP 更新安全与 JSON 验收](../../../interview/redbook/ai/redbook-ai-11.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../../interview/huawei/ai/huawei-ai-5.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
<!-- interview-source-history:end -->

## 参考资料

- [Ajv：JSON Schema 版本与 draft 2020-12](https://ajv.js.org/json-schema.html#draft-2020-12)
- [OpenAI API：Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [JSON Schema 2020-12 Validation](https://json-schema.org/draft/2020-12/draft-bhutton-json-schema-validation-00)
- [Understanding JSON Schema：Objects](https://json-schema.org/understanding-json-schema/reference/object)

OpenAI 指南与 JSON Schema 对象语义核验于 2026-10-29；Ajv 示例按 v8.17.1 官方文档核对。上文完整 Schema 是应用端 draft 2020-12 合同示意，不声称它能原样用于任意模型、微调版本或兼容服务。
