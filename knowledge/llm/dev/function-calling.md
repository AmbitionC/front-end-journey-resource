## Function Calling 到底是什么

大模型擅长理解自然语言，却不应该直接访问数据库、付款接口或操作系统。Function Calling（也称 Tool Calling）在二者之间建立了一份结构化契约：应用把可用工具及参数 Schema 告诉模型；模型决定是否建议调用某个工具；**真正的校验和执行始终由应用完成**。

它让模型从“只会说话”扩展到查询订单、搜索知识库、调用计算器或生成工单，但并没有自动解决权限、安全和业务正确性。

![应用把消息和工具定义发给模型，模型要么直接给出最终回答，要么提出带工具名、JSON 参数和 call_id 的工具调用；应用依次做结构、业务和权限三层校验，不通过就返回可枚举的错误，通过后按风险等级执行，只读直接执行、可撤销写入给预览、高风险写入确认最终参数；结果绑定原 call_id 作为数据回到模型，模型继续调用或回答](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/function-calling-propose-validate-execute-anim.dark.png)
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
  description: "查询指定城市当前天气；仅用于实时天气问题",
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

下面以 OpenAI Node SDK 7.45.1 展示 Responses API 的基本模式；以下工具定义与循环片段已用 TypeScript 7.0.2 做静态类型核对，`validateWeatherArgs` 仍需由应用实现，本文未连接真实模型执行。模型名通过环境变量配置，接入时还须核对实际模型与 API 可用性。

```ts
import OpenAI from "openai";
import { toResponseInputItems } from "openai/lib/responses/ResponseInputItems";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function getWeather(city: string, unit: string) {
  // 真实项目在这里调用受控的天气服务
  return { city, unit, temperature: 29, condition: "rain" };
}

let input: OpenAI.Responses.ResponseInput = [{
  role: "user",
  content: "新加坡现在天气如何？",
}];

for (let round = 0; round < 4; round += 1) {
  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
    input,
    tools,
  });

  input.push(...toResponseInputItems(response.output));
  const calls = response.output.filter((item) => item.type === "function_call");

  if (calls.length === 0) {
    console.log(response.output_text);
    break;
  }

  for (const call of calls) {
    if (call.name !== "get_weather") throw new Error("UNKNOWN_TOOL");
    const args = JSON.parse(call.arguments);
    validateWeatherArgs(args); // Zod/Ajv + 业务约束
    const result = await getWeather(args.city, args.unit);

    input.push({
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(result),
    });
  }
}
```

几个容易忽略的点：

- 在这里固定的 SDK 版本中，按 [官方 Node 示例](https://developers.openai.com/api/docs/guides/function-calling#handling-function-calls)使用 `toResponseInputItems` 规范化历史输出，再加入下一轮输入；保留可回传的推理和调用项，并去除输出专用字段。辅助函数与类型应按所用 SDK 版本核对。
- `call_id` 是工具请求与结果之间的关联键，不能用数组位置代替。
- 一轮可能有多个调用；只有互不依赖、无冲突的调用才适合并行执行。
- 设置最大轮数，防止模型在工具之间无限循环。
- 工具异常要转换成受控结果或错误类型，不要把堆栈、密钥和内部地址返回给模型。

不同提供方的字段名与消息回传规则可能不同，换模型时应做协议适配层，不能只替换 `baseURL` 就认为完成迁移。

### 流式参数：先等调用完成，再进入执行边界

下面以 [OpenAI `/v1/responses` 的流式事件合同](https://developers.openai.com/api/docs/guides/function-calling#streaming)为例，按 2026-10-29 的官方文档核对；接入时仍须固定实际提供方、API 与 SDK 版本。参数的字符串分片还不是一次可执行调用。

1. 收到 `response.output_item.added` 的 `function_call` 项时，登记工具名、`call_id` 和 item ID；按所属 `response_id` 与 `output_index`/`item_id` 分开保存缓冲，不能把不同调用的分片混在一起。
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

权限依据必须来自登录态和服务端数据，而不是模型参数。比如工具参数只接收 `orderId`，`userId` 从 session 读取，再查询订单是否属于当前用户。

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

上例采用 [Prisma 的条件更新与计数返回](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions#optimistic-concurrency-control)，把归属和允许状态放进同一更新条件，避免“先查可取消、再按 ID 无条件写入”覆盖并发状态变化。它只演示本地订单状态转换；真实取消若涉及退款或其他系统，仍需独立的幂等与恢复合同。

## 五、副作用必须单独治理

查询天气和发送付款不是同一风险等级。可以把工具分为：

| 等级 | 示例 | 默认策略 |
|---|---|---|
| 只读 | 查询天气、搜索文档 | 校验后自动执行 |
| 可撤销写入 | 创建草稿、添加标签 | 显示预览，允许撤销 |
| 高风险写入 | 付款、删除、对外发送 | 明确二次确认，严格权限与审计 |

确认页面应展示**最终真实参数**，而不是只问“是否继续”。用户确认后，服务端仍需重新检查资源状态，避免确认与执行之间发生变化。

写操作还需要幂等键。例如网络重试不能重复创建工单或扣款。幂等键应与用户、动作和业务对象绑定，由服务端持久化执行结果。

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

并行调用前要检查依赖关系。例如“查汇率”和“查余额”可以并行，“创建订单”必须等“查询库存”完成。多个工具修改同一资源时应串行，或使用事务和版本号处理冲突。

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
