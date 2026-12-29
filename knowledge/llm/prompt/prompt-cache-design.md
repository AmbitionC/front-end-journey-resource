Prompt Cache 复用的是相同或可识别前缀已经完成的计算，从而降低部分请求的延迟与计费计算；它不会扩大模型上下文窗口，也不会让变化后的内容自动命中。设计重点是稳定前缀、动态后缀、供应商适配、失效策略和可观测性。

## 为什么前缀顺序决定命中

许多缓存机制围绕请求前缀工作：工具定义、长期政策和共享示例放在前面，用户问题、当前时间、随机 ID 与工具结果放在后面。只要稳定区中间插入一个动态字段，后续前缀都可能无法复用。

稳定不是“长期不改”，而是相同版本的请求按确定顺序序列化。对象键顺序、空白、工具列表、图片、模型与供应商参数是否参与匹配，要以具体接口为准；应用不应自创一个通用命中规则。

## 推荐的请求分区

**稳定前缀**：应用政策、任务定义、工具 Schema、固定输出契约、经审核示例。按变更频率从低到高排列。

**动态后缀**：用户本轮输入、当前权限状态、检索结果、时间、会话状态和工具返回。不要为了提高命中率缓存可能过期的授权或实时数据。

![Prompt Cache 的稳定前缀设计。正确的请求排列：稳定前缀在前，按变更频率从低到高依次是应用政策、任务定义、工具定义、输出契约、审核过的示例，这一段可以复用；动态后缀在后，依次是权限状态、检索结果、时间和本轮输入，每次都不同。错误的排列：在稳定区中间插了一个时间戳，从插入点往后都可能对不上，工具定义、输出契约和示例这些本可复用的前缀可能都要重算。下方三件事：供应商适配器封装差异，自动前缀缓存看 usage 判断命中，显式缓存断点要自己管理生命周期，TTL 和阈值不写成通用常量；应用维护逻辑前缀指纹，由供应商、模型以及政策、工具、Schema、示例和序列化器的版本组成，按指纹统计命中率；政策、工具权限、Schema、示例、模型或授权范围变化时主动换新前缀，不强求旧缓存命中。值不值得：净收益等于未缓存基线成本减去缓存写入与存储、缓存读取和失效带来的额外成本，同时看首 token 延迟和 P95。缓存复用的是计算，不会扩大上下文窗口](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/prompt-cache-design-stable-prefix-anim.dark.png)
*图：上面两行对比稳定前缀的正确和错误排法：稳定区中间只要插进一个时间戳，后面的前缀都可能无法复用；下排是适配器、逻辑指纹和主动失效。*

## 自动缓存与显式缓存

缓存接口大致有两类：

- **自动前缀缓存**：供应商识别满足条件的重复前缀，应用仍发送完整请求，并从 usage/指标判断是否命中；
- **显式缓存对象或断点**：应用创建缓存资源或标记可缓存边界，后续请求引用它，并负责生命周期与失效。

这只是工程分类，不是跨供应商标准。同一家供应商也可能按 API 产品或模型提供不同机制。

## 截至 2026-07-15 的供应商差异

- **OpenAI** 的[Prompt Caching 指南](https://developers.openai.com/api/docs/guides/prompt-caching)描述了自动对重复前缀进行缓存优化，并建议将静态内容放在前、动态内容放在后；可从响应 usage 中观察缓存 token。支持模型、最小长度、保留方式和计费以当期文档为准。
- **Anthropic** 的[Prompt caching 文档](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)描述自动缓存与显式 `cache_control` 断点等模式，并提供不同生命周期选项。命中依赖缓存前缀，TTL、可缓存区块和定价是供应商特性。
- **Gemini** 的[Context caching 指南](https://ai.google.dev/gemini-api/docs/caching)区分隐式与显式缓存；当前 Interactions API 与旧 `generateContent` 路线的能力并不完全相同。[GenerateContent 缓存说明](https://ai.google.dev/gemini-api/docs/generate-content/caching)应与所用 API 一起核对。

这些细节高度时效化。代码中应由供应商适配器封装，不把阈值、TTL 或 usage 字段散落在业务逻辑中；升级前重新阅读官方文档并运行命中测试。

## DeepSeek 托管 API 与自托管模型要分开

截至 2026-11-30 核验，[DeepSeek API 的 Context Caching 文档](https://api-docs.deepseek.com/guides/kv_cache/)说明其托管服务默认启用缓存，调用方不需要额外“开启”代码。仍发送完整请求，并检查 `usage.prompt_cache_hit_tokens` 与 `usage.prompt_cache_miss_tokens`。当前文档按已持久化的完整前缀单元匹配，并说明缓存采用尽力而为策略；相同开头不等于下一次必然全部命中。不要把当前规则写成历史所有 DeepSeek 模型的共同实现。

例如稳定材料 A 后接问题 B，再改为 A 后接问题 C，是否能直接复用 A，要看 A 是否已经成为服务端可匹配的持久化前缀单元；不能仅凭文本存在公共子串判断命中。命中的是前缀计算，输出依然重新生成。

自行部署 DeepSeek 权重时，缓存由推理引擎负责，不会自动继承托管 API 的磁盘缓存、计费或生命周期。以本次核验的 [vLLM APC 文档](https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/)为例，离线引擎示例使用 `enable_prefix_caching=True`；部署时仍需锁定引擎版本，确认具体模型与缓存后端的支持及实际配置，不能把示例参数当成所有版本的默认值。

APC 主要减少命中部分的 Prefill，不直接加速新 Token 的 Decode。验收要比较冷请求、同前缀热请求和修改前缀后的请求，同时看命中 Token 与 TTFT。面试题若只说“DeepSeek”，应先澄清是托管 API 还是哪个引擎上的哪版权重，再陈述可验证的配置和指标。
## 缓存键与版本设计

即使由供应商自动匹配，应用也应维护自己的逻辑指纹，用于观测和失效：

```text
prefix_fingerprint = hash(
  provider + model + policy_version + toolset_version
  + schema_version + example_set_version + serializer_version
)
```

它不一定等于供应商实际缓存键，但能解释一次请求期望复用哪个前缀。任何影响模型可见内容或语义的变更都应产生新版本，不能为了命中把旧安全政策继续缓存。

## 失效不是只等 TTL

以下变化应主动视为新前缀或删除显式缓存：安全政策更新、工具参数/权限变化、输出 Schema 变化、示例修正、模型/端点变化、数据授权范围变化。对于共享缓存，还要确认缓存资源是否按项目、组织、区域或账号隔离。

不要缓存短期凭证、用户秘密或实时授权结论。即使供应商承诺隔离与保留策略，应用也只应发送完成任务所需的数据，并遵守自身数据政策。

## 怎样算是否值得

缓存收益取决于稳定前缀 token 数、复用次数、命中率、缓存写入/存储价格、命中读取价格和额外管理成本。用真实 usage 估算：

```text
净收益 = 未缓存基线成本
       - 缓存写入与存储
       - 缓存读取
       - 失效与额外请求成本
```

上式的未缓存基线成本只计可缓存前缀原本的费用，未命中的前缀重算计入失效成本；动态后缀和输出的正常费用在相同请求量、输出量的比较中抵消。若两组实际 Token 用量不同，应直接比较全部真实账单。

同时看首 token 延迟与 P95，而不是只看账单。低复用、频繁变更或很短的前缀可能不值得显式管理。

## 可观测性

每次请求记录供应商、模型、逻辑前缀指纹、预期缓存模式、输入 token、供应商返回的缓存读写 token、首 token 延迟和错误。按指纹聚合命中率，区分冷启动、版本切换和意外 miss。

当命中率突然下降时，比较最终序列化请求：工具顺序是否变化，模板是否插入时间，示例排序是否不稳定，供应商模型是否切换。不要只在源码模板上找差异。

## 一个稳定装配策略

1. 对工具和固定片段做确定性排序；
2. 固定序列化方式与模板版本；
3. 按更新频率从低到高排列前缀区块；
4. 把时间、请求 ID、用户输入和检索内容推到后缀；
5. 通过适配器选择自动或显式缓存；
6. 在测试环境连续发送等价请求，确认 usage 的真实命中；
7. 修改每个关键区块，验证预期失效；
8. 将质量回归与缓存性能一起纳入发布门禁。

## 常见误区

- 缓存等于增加上下文窗口；
- 文本“意思一样”就一定命中；
- 为了命中缓存实时权限和工具结果；
- 只记录总体输入 token，不记录缓存读写；
- 将某供应商 TTL、阈值和计费写成通用常量；
- 安全政策更新后仍强求旧缓存命中。

## 小结

Prompt Cache 的工程价值来自可复用的稳定前缀，而不是隐藏魔法。把政策、工具和示例确定性地放在前面，把实时数据放在后面；用供应商适配器封装自动/显式机制，以版本驱动失效，并用真实 usage、延迟和成本验证收益。缓存提高复用效率，但绝不能替代上下文预算、数据授权或质量评估。

## 练一练

### 高频考点题 1：请求怎么排

为了提高 Prompt Cache 命中率，下面哪种排列方式最合理？

- A. 工具定义和长期政策放前面，用户输入和检索结果放后面
- B. 当前时间和请求 ID 放最前面，方便缓存按时间分区
- C. 用户问题放最前面，模型能更早看到任务
- D. 每次随机打乱工具顺序，避免模型对顺序产生偏好

**答案：A。** 缓存通常围绕请求前缀工作，稳定区中间插入任何动态字段，后面的前缀都可能无法复用。工具顺序也要确定性排序。

### 高频考点题 2：缓存能做什么

关于 Prompt Cache，下面说法正确的是？

- A. 缓存命中后，相当于扩大了模型的上下文窗口
- B. 两段文本意思一样，就一定能命中同一个缓存
- C. 为了提高命中率，可以把实时权限判断结果也放进缓存前缀
- D. 它复用相同前缀已完成的计算，可降低延迟和计费，但不扩大窗口

**答案：D。** 缓存不会扩大窗口，也不会因为语义相同就命中。短期凭证和实时授权结论不应缓存，否则可能用到过期权限。

### 高频考点题 3：什么时候要让缓存失效

下面哪种变化不需要视为新前缀、主动让旧缓存失效？

- A. 安全政策更新
- B. 工具参数或权限发生变化
- C. 用户本轮提的问题换了
- D. 输出 Schema 修改

**答案：C。** 用户问题本来就在动态后缀里，不属于缓存前缀。政策、工具、Schema、示例、模型或授权范围的变化都应产生新版本，不能为了命中继续用旧前缀。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI — Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
- [Anthropic — Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Gemini API — Context caching](https://ai.google.dev/gemini-api/docs/caching)
- [Gemini API — GenerateContent caching](https://ai.google.dev/gemini-api/docs/generate-content/caching)

- [DeepSeek API：Context Caching](https://api-docs.deepseek.com/guides/kv_cache/)（核验于 2026-11-30）
- [vLLM：Automatic Prefix Caching](https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/)（核验于 2026-11-30）
