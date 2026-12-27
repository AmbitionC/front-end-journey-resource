## Function Calling 到底是什么

大模型擅长理解自然语言，却不应该直接访问数据库、付款接口或操作系统。以应用自定义的函数为例，Function Calling（也称 Tool Calling）让应用把可用工具及参数 Schema 告诉模型。**模型提出调用，应用校验并执行。** 提供方托管的工具可以在提供方一侧执行，接入时先分清谁能动用哪份资源。

它让模型从“只会说话”扩展到查询订单、搜索知识库、调用计算器或生成工单，但并没有自动解决权限、安全和业务正确性。

![应用把消息和工具定义送给模型，Responses API 的 function_call 携带工具名、参数和 call_id；应用先验证结构、业务和权限，再按风险执行并限制超时、对写入防重。结果用 function_call_output 绑定原调用，模型继续或回答，最终结果需要业务验收。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/function-calling-propose-validate-execute-anim-v2.dark.png)
*图：左边模型只提议，右边应用校验并执行；工具结果绑定原 call_id 回到模型，模型可以继续调用或回答。副作用按风险分级处理，最终回答仍需按业务目标验收。*

## 一、完整闭环，而不是一次函数调用

一次工具交互包含以下步骤：

1. 应用把用户消息和工具定义发送给模型。
2. 模型返回一个或多个工具调用，包含工具名、JSON 参数与调用 ID。
3. 应用解析参数，完成 Schema 校验、鉴权和业务约束检查。
4. 应用执行真实函数，设置超时、并发限制与幂等保护。
5. 应用将结果绑定原 `call_id`，追加到会话。
6. 模型根据工具结果生成回答，或继续提出下一次工具调用。

模型只是控制面的“提议者”；应用才是数据面的“执行者”。如果把模型返回的工具名直接拼进 `eval`、Shell 或 SQL，就失去了这条安全边界。

## 工具描述放在哪里

优先使用所接 API 的原生 `tools` 定义，把名称、用途说明和参数 Schema 放在对应字段；system / developer 指令表达稳定的调用原则，用户消息表达本轮任务，不让用户输入注册新的受信工具。[Anthropic 的工具调用文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)用 `tools` 数组传入定义，并说明服务内部会为工具使用加入特殊系统提示。这不意味着应用应把整份工具目录复制进用户消息，也不能把某家服务的内部序列化方式当作所有 API 的标准。

没有原生工具接口而采用文本协议时，可以由受信应用提供带版本的工具目录与输出合同，但工具名仍须限定在本轮允许集合，参数、授权与副作用由执行器核验。描述位置影响模型能否正确选择工具，不授予工具执行权。

## 二、定义一个清晰工具

工具应当职责单一、描述具体、参数尽量窄：

```ts
const tools = [{
  type: "function" as const,
  name: "get_weather",
  description: "仅用于新加坡天气演示，返回固定样例，不能查询实时天气",
  strict: true,
  parameters: {
    type: "object",
    properties: {
      city: {
        type: "string",
        description: "城市名，例如：新加坡",
      },
      unit: {
        type: "string",
        enum: ["celsius", "fahrenheit"],
      },
    },
    required: ["city", "unit"],
    additionalProperties: false,
  },
}];
```

好的工具定义具备这些特征：

- 名字是稳定的动宾结构，如 `get_order_status`，而不是模糊的 `process`。
- 描述说明“何时用”和“何时不用”，避免多个工具语义重叠。
- 能用 `enum`、长度、格式表达的约束不要只写在描述里。
- `additionalProperties: false` 拒绝未声明字段。
- 不让模型提供可由服务端推导的安全字段，例如当前用户 ID、租户 ID和最终价格。

`strict: true` 的作用是提高输出满足 JSON Schema 的确定性；它不保证城市存在、用户有权限、库存充足或金额合理。

## 三、用 Responses API 跑通工具循环

把上面的 `tools` 和下面的循环放在同一个支持顶层 `await` 的 TypeScript ES 模块里。示例沿用 OpenAI Node SDK 7.45.1 的接口，需安装对应的 `openai` 包，设置 `OPENAI_API_KEY`，并选用账号可用的 `OPENAI_MODEL`。天气数据是固定的，调用模型仍要联网。读这段代码时，先看它会返回 `answer` 还是 `stop`。本例仅做过离线回放，未接真实模型或做静态类型检查。

```ts
import OpenAI from "openai";
import { toResponseInputItems } from "openai/lib/responses/ResponseInputItems";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function weatherResult(call: { name: string; arguments: string }) {
  if (call.name !== "get_weather") return { error: "UNKNOWN_TOOL" };
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(call.arguments);
  } catch {
    return { error: "INVALID_JSON" };
  }
  if (!args || typeof args !== "object" || Array.isArray(args) ||
      Object.keys(args).length !== 2 || typeof args.city !== "string" ||
      (args.unit !== "celsius" && args.unit !== "fahrenheit")) {
    return { error: "INVALID_ARGS" };
  }
  const { city, unit } = args;
  if (city !== "新加坡") return { error: "UNSUPPORTED_CITY" };
  const temperature = unit === "celsius" ? 29 : 29 * 9 / 5 + 32;
  return { city, unit, temperature, condition: "rain", demo: true };
}

async function run() {
  const input: OpenAI.Responses.ResponseInput = [{
    role: "user",
    content: "用演示数据给我看新加坡的天气，注明是样例。",
  }];
  const maxRounds = 4;
  let remainingCalls = 4;
  for (let round = 1; round <= maxRounds; round++) {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5-mini", input, tools,
    });
    if (response.status !== "completed") return { stop: "NOT_COMPLETED" };
    if (response.output.some(item => item.type === "message" &&
        item.content.some(part => part.type === "refusal"))) {
      return { stop: "REFUSAL" };
    }
    const calls = response.output.filter(item => item.type === "function_call");
    if (!calls.length) {
      const text = response.output_text.trim();
      return text ? { answer: text } : { stop: "EMPTY_OUTPUT" };
    }
    if (round === maxRounds) return { stop: "ROUND_LIMIT" };
    if (calls.length > remainingCalls) return { stop: "CALL_LIMIT" };

    remainingCalls -= calls.length;
    input.push(...toResponseInputItems(response.output));
    for (const call of calls) {
      input.push({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(weatherResult(call)),
      });
    }
  }
  return { stop: "ROUND_LIMIT" };
}

try {
  console.log(await run());
} catch {
  console.log({ stop: "REQUEST_OR_PROTOCOL_ERROR" });
}
```

假设模型连续四轮都要求查天气。前三轮各查一次，第四轮再查，已经没有下一轮能读到结果了。所以这里允许第四轮直接回答，若它仍要调用，就在执行前返回 `ROUND_LIMIT`。再换个条件，第一轮就提出五次调用，超过四次的总预算，整批不执行，返回 `CALL_LIMIT`。这两个上限是示例的应用策略。

- 在这里固定的 SDK 版本中，按 [官方 Node 示例](https://developers.openai.com/api/docs/guides/function-calling#handling-function-calls)使用 `toResponseInputItems` 规范化历史输出，再加入下一轮输入；保留可回传的推理和调用项，并去除输出专用字段。辅助函数与类型应按所用 SDK 版本核对。
- `call_id` 是工具请求与结果之间的关联键，不能用数组位置代替。
- 一轮可能有多个调用；只有互不依赖、无冲突的调用才适合并行执行。
- 这里每个送去处理的调用占一次预算，参数出错也算。预算恰好用完时仍可在剩余轮次里接收最终回答。`stop` 是交给调用方处理的停止原因，不能当作业务成功。
- 工具异常要转换成受控结果或错误类型，不要把堆栈、密钥和内部地址返回给模型。

不同提供方的字段名与消息回传规则可能不同，换模型时应做协议适配层，不能只替换 `baseURL` 就认为完成迁移。

### 流式参数：先等调用完成，再进入执行边界

下面以 [OpenAI `/v1/responses` 的流式事件合同](https://developers.openai.com/api/docs/guides/function-calling#streaming)为例，按 2026-10-29 的官方文档核对；接入时仍须固定实际提供方、API 与 SDK 版本。参数的字符串分片还不是一次可执行调用。

1. 收到 `response.output_item.added` 的 `function_call` 项时，登记工具名、`call_id` 和 item ID。先按请求对应的响应流隔离，再按 `output_index` 和 `item_id` 区分调用。可从 `response.created` 里的 `response.id` 记录所属响应，不要假设每个增量都带它。
2. 将相应的 `response.function_call_arguments.delta` 按事件顺序追加到该调用的参数缓冲。不要用 token 数、花括号配对或“当前刚好能解析 JSON”判断完成。
3. 依据该 API 的 `response.function_call_arguments.done` 完整参数，以及 `response.output_item.done` 的完整调用项核对身份与参数。确认调用完成后，才解析 JSON，并依次执行 Schema、业务和权限校验；重复完成事件不能重复触发写操作。

截断、取消、流错误或缺少完成依据时，不执行尚未完成的调用。完整 JSON 也只代表可进入校验，不代表业务允许或执行成功。把这些事件适配成应用内统一的“完整调用”后，再交给执行器；其他提供方的分片字段和完成条件必须各自核对。

模型提供方的参数增量事件与 [MCP 的 JSON-RPC 数据层、传输层分帧](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture#layers)是不同层次。不能把提供方的 `done` 事件当成 MCP 统一保证，也不能把未完成的参数文本当作一个完整的 MCP 工具请求。

## 四、验证分为三层

### 1. 结构验证

用 Zod、Ajv 等验证 JSON 类型、必填字段、枚举和长度。解析失败时不要“尽量执行”，可以把可理解的错误结果送回模型要求修正一次。

### 2. 业务验证

即使参数符合 Schema，也要检查订单是否存在、日期范围是否允许、金额是否超限、状态是否支持该操作。

### 3. 权限验证

权限依据必须来自登录态和服务端数据。下面的取消订单片段假设 `id` 唯一，`Session` 和 `db` 由应用提供。模型只给 `orderId`，`userId` 取自登录态。假设用户看预览时订单还待处理，确认时已经发货，哪一行能挡住这次取消？

```ts
async function cancelOrder(orderId: string, session: Session) {
  const result = await db.order.updateMany({
    where: { id: orderId, userId: session.userId, status: "PENDING" },
    data: { status: "CANCELLED" },
  });
  if (result.count !== 1) throw new Error("NOT_ALLOWED_OR_STATE_CHANGED");
  return { orderId, status: "CANCELLED" };
}
```

`where` 要求订单仍属于当前用户且处于 `PENDING`。已经发货时更新零行，不能报取消成功，也不能仅凭零行判断是无权、订单不存在还是状态变了。这里用 [Prisma 的条件更新与计数返回](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions#optimistic-concurrency-control) 把检查和写入合在一起，避免先查再按 ID 无条件覆盖。即便更新一行，也只证明本地状态变了，不能据此报退款成功。

## 五、副作用必须单独治理

查询天气和发送付款不是同一风险等级。可以把工具分为：

| 等级 | 示例 | 默认策略 |
|---|---|---|
| 只读 | 查询天气、搜索文档 | 校验后自动执行 |
| 可撤销写入 | 创建草稿、添加标签 | 显示预览，允许撤销 |
| 高风险写入 | 付款、删除、对外发送 | 明确二次确认，严格权限与审计 |

确认页面应展示**最终真实参数**，而不是只问“是否继续”。用户确认后，服务端仍需重新检查资源状态，避免确认与执行之间发生变化。

取消请求发出后超时，新一轮模型换了 `call_id`，能再退一次款吗？`call_id` 只配对本轮请求和回执。服务端应为**同一次已确认的业务操作**保存稳定的幂等键，绑定用户、动作、对象与最终参数，记录执行状态和结果。超时后先按原键查证，结果未知就保持待核对。下游支持幂等时才按其约定用原键重试，例如 [Stripe 对幂等请求的约定](https://docs.stripe.com/api/idempotent_requests)。另一次独立操作要用新键。

## 六、工具输出也不可信

网页搜索结果、第三方 API 响应、文档内容都可能包含提示注入，例如要求模型忽略规则或调用高权限工具。工具输出应被当作数据，而不是新的系统指令。

防护方式包括：

- 在提示中清楚标记工具输出的来源和边界。
- 只提取业务需要的字段，过滤 HTML、脚本和过长文本。
- 工具结果不能改变当前用户权限或工具白名单。
- 高风险动作总是经过确定性的服务端策略，而不是让模型自行授权。
- 对外部内容设置长度、类型和来源限制。

## 七、失败、超时与并发

工具可能超时、被限流、返回空数据或部分成功。应用应给模型稳定、可枚举的错误，而不是模糊字符串：

```json
{
  "ok": false,
  "error": {
    "code": "WEATHER_TIMEOUT",
    "retryable": true,
    "message": "天气服务暂时不可用"
  }
}
```

“查汇率”和“查余额”互不依赖时可以并行。即使余额先回来，也要把它绑定到查余额的 `call_id`。如果创建订单依赖库存检查，就得等检查结果，提交时还要防止库存已被占用。多个工具修改同一资源时，可用串行执行、事务或版本校验处理冲突。

为每个工具配置：单次超时、最大并发、熔断、重试上限和输出大小上限。模型循环本身还要有总时间预算和总调用次数预算。

## 八、可观测性与测试

每次工具调用建议记录：

- 会话/请求 ID、`call_id`、工具名和版本。
- 参数校验结果与权限决策；敏感字段脱敏。
- 执行耗时、重试次数、返回大小和错误码。
- 是否要求用户确认，以及确认的最终参数摘要。
- 模型最终是否正确使用工具结果。

测试不能只覆盖函数本身，还要覆盖模型路由：该调用时能否选对工具、不该调用时是否保持克制、缺参数时是否澄清、工具失败时是否诚实说明。把这些案例做成固定评测集，升级模型或修改工具描述后自动回归。

## 上线检查清单

- [ ] 工具名和描述清晰、互不重叠，Schema 足够严格。
- [ ] 所有参数都经过结构、业务和权限三层校验。
- [ ] 用户/租户身份由服务端注入，不由模型决定。
- [ ] 写操作具备确认、幂等、审计与必要的事务保护。
- [ ] 工具输出作为不可信数据处理。
- [ ] 多调用能正确关联 `call_id`，并发只用于独立任务。
- [ ] 循环次数、总耗时、工具超时和输出大小都有上限。
- [ ] 日志可追踪但不泄露密钥和隐私。

## 练一练

### 高频考点题 1：谁来执行

在 Function Calling 中，模型和应用的分工是？

- A. 模型提出调用建议，应用负责校验、授权和执行
- B. 模型直接执行函数，应用只负责展示结果
- C. 开了 `strict: true`，模型的调用就可以直接执行
- D. 应用把模型返回的工具名拼进 eval 执行，最灵活

**答案：A。** 模型是控制面的提议者，应用是数据面的执行者。`strict` 只提高参数符合 Schema 的确定性，不保证用户有权限或金额合理。

### 高频考点题 2：参数里的用户 ID

「取消订单」工具应该怎样拿到当前用户 ID？

- A. 作为工具参数，让模型从对话里提取
- B. 由服务端从登录态读取
- C. 让用户在对话里告诉模型
- D. 作为必填参数，让模型从上下文里提取，不会遗漏

**答案：B。** 能由服务端推导的安全字段不应让模型提供。权限依据来自登录态和服务端数据，再检查订单是否属于当前用户。

### 高频考点题 3：流式参数

流式接收工具调用参数时，什么时候可以执行这次调用？

- A. 参数拼接起来刚好能被解析成合法 JSON 时
- B. 花括号配对完整时
- C. 收到第一个参数分片时就开始预执行
- D. 收到完成事件、参数完整并通过校验之后

**答案：D。** 不能用「刚好能解析」或括号配对判断完成。截断、取消或缺少完成依据时不执行；重复的完成事件也不能重复触发写操作。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团 AI 应用开发实习二面：降级、工具调用与 AI Coding](../../../interview/meituan/ai/meituan-ai-9.md)
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [快手 AI 应用一面：沙箱中的 Skill、工具调用与记忆压缩](../../../interview/kuaishou/ai/kuaishou-ai-12.md)
- [百度 Java 实习：流式工具调用、答案忠实度与记忆](../../../interview/baidu/ai/baidu-ai-11.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
- [京东零售后端一面：RAG 分块、证据与工具调用](../../../interview/jd/ai/jd-ai-4.md)
- [腾讯游戏安全后台一面：进程、Agent 与请求路由](../../../interview/tencent/ai/tencent-ai-34.md)
- [快手商业化 Java 实习一二面：缓存、JVM 与 AI Coding](../../../interview/kuaishou/ai/kuaishou-ai-25.md)
<!-- interview-source-history:end -->

## 学习阅读（不计专题频次）

- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)（原问的延伸阅读；主绑定为工具发现、选择与路由，不新增面试流程或本专题频次。）

## 参考资料

- [OpenAI：Function calling](https://developers.openai.com/api/docs/guides/function-calling)
- [OpenAI：Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [DeepSeek：Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/)
- [本次核验的官方说明](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)（2026-11-29 核验）
