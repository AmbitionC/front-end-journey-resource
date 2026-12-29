调用大模型 API 看似只是“发一段文字、收一段文字”，生产系统却必须同时处理消息语义、内容类型、模型能力、流式事件、工具调用、用量与计费、错误和追踪。可靠的心智模型不是一个聊天输入框，而是一条可验证、可观测的请求生命周期。

## 一次调用包含哪些层

可以把调用拆成五层：业务意图、统一请求、供应商适配、模型执行、统一响应。

1. **业务意图**描述“总结合同”“提取字段”或“回答用户”，不出现供应商字段；
2. **统一请求**声明消息、内容部件、工具、输出契约和预算；
3. **供应商适配**把统一请求映射到实际 API，并处理能力差异；
4. **模型执行**可能生成文本、调用工具、拒绝、截断或在流中失败；
5. **统一响应**保留结果、结束原因、usage、请求 ID 和原始供应商元数据。

![一次大模型调用分五层：业务意图只说要做什么，比如总结合同、提取字段，不出现供应商字段；统一请求声明消息、内容部件、工具、输出 Schema 和 token 预算；供应商适配把统一请求映射到具体 API，并处理各家能力差异；模型执行可能生成文本、调用工具、拒绝、被截断，也可能在流中失败；统一响应保留结果、结束原因、usage、请求 ID 和原始供应商元数据。一次逻辑调用的产出不只是文本，还包括可执行的工具调用、用量和可追踪的证据。分层把变化隔离在边缘：业务逻辑不直接读某家 SDK 的字段，换供应商也不改变结构化提取必须过 Schema 校验这样的业务规则](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-api-basics-request-lifecycle-v2.dark.png)
*图：左边五层自上而下，右边是一次调用应该留下的四类产出；只存文本会丢掉排查依据。*

分层的价值是把变化隔离在边缘：业务逻辑不应到处读取某一家 SDK 的字段，供应商升级也不应改变“结构化提取必须通过 Schema 校验”这样的业务规则。

## 输入不是一个字符串

现代接口通常把输入组织为消息或内容部件。即使字段名不同，也可以抽象为：角色或来源、按顺序排列的内容、可用工具、生成约束和请求元数据。

```ts
type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image'; url: string; mediaType: string }
  | { type: 'file'; fileId: string; mediaType: string };

interface GenerationRequest {
  requestId: string;
  modelPolicy: 'fast' | 'balanced' | 'accurate';
  messages: Array<{
    role: 'system' | 'user' | 'assistant' | 'tool';
    content: ContentPart[];
  }>;
  tools?: ToolDefinition[];
  outputSchema?: object;
  maxOutputTokens?: number;
}
```

这里的 `modelPolicy` 是应用策略，不是模型名。真正的模型选择留给路由器。消息角色也不能机械地跨供应商复制：某些接口把高优先级指令放在专门字段中，某些接口允许更丰富的 item 类型。适配器需要保持语义，而不是只保持字段拼写。

发送前至少验证：内容类型是否受目标模型支持、远程 URL 是否允许访问、文件是否仍有效、工具名称是否唯一、Schema 是否可序列化、输入是否超过预算，以及敏感数据是否允许发往目标区域。

## 响应也不是一个字符串

一个稳健的统一响应要能表达多种终态：正常文本、结构化数据、工具调用、拒绝、长度截断、内容过滤和错误。只读取第一个文本字段，会吞掉工具调用或把半截输出当成功。

```ts
interface GenerationResult {
  status: 'completed' | 'needs_tool' | 'refused' | 'incomplete' | 'failed' | 'cancelled';
  text?: string;
  toolCalls?: Array<{ id: string; name: string; arguments: unknown }>;
  structured?: unknown;
  finishReason?: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    cachedInputTokens?: number;
    reasoningTokens?: number;
  };
  providerRequestId?: string;
  providerMetadata?: unknown;
}
```

`status` 是应用根据供应商事件归一化后的状态；`finishReason` 保留更细的原始原因。工具参数和结构化输出仍是不可信输入，必须验证类型、枚举、长度和权限，不能因为“由模型生成”就直接执行。

## usage、价格与成本不是同一件事

`usage` 是一次响应报告的计量数据，价格是供应商在某个时间点对不同 token 类别、模型和功能的单价，成本是应用结合两者计算出的业务指标。三者不能混为一个字段。

推荐保存原始 usage，再用带版本的价格表异步计算：

```text
estimated_cost =
  uncached_input_tokens × input_rate
  + cached_read_tokens × cached_read_rate
  + cache_write_tokens × cache_write_rate
  + billed_output_tokens × output_rate
  + other_metered_cost
```

以上单价按每个 Token 统一单位、各 Token 类别互斥；若计价表用每百万 Token，先换算为每 Token 单价。以 OpenAI 为例，[Prompt caching 官方指南](https://developers.openai.com/api/docs/guides/prompt-caching)中 cached_tokens 已包含在 input_tokens 内；若模型还单独计缓存写入，须从普通输入中再拆出对应写入类别，按不同保留期价格分别计费，不重复计数。推理 Token 已计入 billed_output_tokens 时也不再加一次。其他费用取对应计量乘单价后的金额。

不要假设所有供应商都返回相同 token 分类，也不要在请求代码中硬编码当前单价。流中断、批处理、工具执行、图像或音频可能采用不同计量方式；对账应以供应商账单为准，应用估算用于预算、告警和归因。

成本指标至少按租户、功能、模型策略和请求结果聚合。单看“每次请求均价”会掩盖上下文不断增长、失败重试或异常大输出。

## 请求生命周期与状态机

一次逻辑请求可使用以下状态：

```text
created → validated → dispatched → streaming/tool_wait → completed
                          ↘ retry_wait
                          ↘ failed/cancelled
```

逻辑请求 ID 由应用生成，在重试间保持不变；每次网络尝试另有 attempt ID；供应商请求 ID 原样记录。这样才能回答“用户点了一次，为什么上游出现三次调用”。工具调用形成新的受控回合：先校验调用，执行获权工具，再把工具结果作为新 item 送回，而不是让模型直接访问内部系统。

## 截至 2026-07-15 的接口差异

- OpenAI 的 [Responses API](https://developers.openai.com/api/docs/guides/text)以多类型 input/output item 组织生成，并可承载工具与多模态能力；官方[迁移指南](https://developers.openai.com/api/docs/guides/migrate-to-responses)说明它与 Chat Completions 的状态和返回形态差异。
- Anthropic 的 [Messages API](https://platform.claude.com/docs/en/api/messages/create)以消息和内容块组织输入输出，系统指令、工具与流事件有自己的契约。
- Gemini 同时存在 `generateContent` 路线与较新的 Interactions 路线；[文本生成指南](https://ai.google.dev/gemini-api/docs/generate-content/text-generation)和 [Interactions 概览](https://ai.google.dev/gemini-api/docs/interactions-overview)应按实际 API 分别核对。

这些是调研日的产品形态，不是跨供应商标准。模型名、能力、usage 字段和保存策略都应通过配置与适配器管理，升级 SDK 时重新执行契约测试。

## 可观测与安全基线

每次尝试至少记录：逻辑请求 ID、attempt ID、供应商请求 ID、租户、模型策略与实际模型、输入/输出 token、缓存 token、首 token 延迟、总延迟、结束原因、重试原因和估算成本。日志里不要保存完整提示词、文件内容或工具凭证；可以记录经过脱敏的模板版本、内容哈希和长度。

密钥只留在服务端，通过密钥管理系统注入并轮换。前端不得直接持有长期供应商密钥。对用户可控的模型、最大输出、工具和文件权限设置服务端上限；否则“参数透传”会变成成本与数据外泄通道。

## 上线检查清单

- 业务代码只依赖统一请求/响应，不直接解析供应商对象；
- 发送前验证能力、大小、权限、Schema 和预算；
- 将工具调用、拒绝、截断与流内错误建模为显式状态；
- 保存原始 usage，用带版本的价格表计算估算成本；
- 区分逻辑请求、网络尝试和供应商请求 ID；
- 对结构化输出和工具参数再次校验；
- 日志脱敏，密钥不进入客户端、提示词或异常堆栈；
- 对适配器建立固定样例、流事件和错误映射的契约测试。

## 小结

大模型 API 的基础不是某个 SDK 方法，而是端到端契约：结构化输入经过能力与安全校验，由适配器送往模型，再把多类型结果、终止状态、用量和追踪信息统一返回。把计量与价格分开、把逻辑请求与网络尝试分开、把模型输出继续视为不可信输入，系统才有资格从 Demo 进入生产。

## 练一练

### 高频考点题 1：响应不只是字符串

只读取响应的第一个文本字段作为结果，可能出什么问题？

- A. 速度会变慢
- B. 吞掉工具调用，或把截断输出当成功
- C. 会多消耗 token
- D. 没有问题，绝大多数响应都只有一段文本

**答案：B。** 统一响应要能表达文本、结构化数据、工具调用、拒绝、截断、内容过滤和错误等多种终态。

### 高频考点题 2：usage、价格和成本

关于 usage、价格和成本，下面哪种做法最合适？

- A. 在请求代码里硬编码当前单价，实时算出每次成本
- B. 假设所有供应商的 token 分类都一样
- C. 只记录每次请求的平均价格
- D. 存原始 usage，用带版本的价格表估算成本

**答案：D。** usage 是计量，价格随时间变化，成本是两者算出的业务指标，要分开存。只看均价会掩盖上下文膨胀、重试和异常大输出。

### 高频考点题 3：三种 ID

用户点了一次「发送」，上游却出现了三次调用。要能解释这件事，需要记录什么？

- A. 只记录供应商返回的请求 ID
- B. 每次网络尝试都生成一个新的逻辑请求 ID 来记录
- C. 逻辑请求 ID、每次尝试的 ID 和供应商请求 ID
- D. 只记录用户 ID 和时间戳

**答案：C。** 区分逻辑请求、网络尝试和供应商请求，才能看出重试发生在哪里、原因是什么。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI — Text generation](https://developers.openai.com/api/docs/guides/text)
- [OpenAI — Migrate to the Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- [Anthropic — Create a Message](https://platform.claude.com/docs/en/api/messages/create)
- [Gemini API — Text generation](https://ai.google.dev/gemini-api/docs/generate-content/text-generation)
- [Gemini API — Interactions API overview](https://ai.google.dev/gemini-api/docs/interactions-overview)
