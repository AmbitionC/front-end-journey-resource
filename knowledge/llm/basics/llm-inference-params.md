大语言模型先为词表中的候选 Token 计算 Logits，再把它们转换成概率并选出下一个 Token。Temperature 改变概率分布的形状，Top-K 与 Top-P 截断候选集合；它们调的是“怎样选”，不是给模型增加知识或推理能力。

## 从 Logits 到下一个 Token

模型对每个候选 Token 输出一个实数分数 $z_i$。Softmax 把这些分数变成总和为 1 的概率：

$$
p_i=\frac{e^{z_i}}{\sum_j e^{z_j}}
$$

随后，解码器可以取最大概率项（greedy），也可以从过滤和归一化后的分布中随机采样。这个过程会在每个生成位置重复。

![生成每个 Token 时的采样流程：模型先给每个候选一个原始分数 logits，除以 Temperature 缩放，经 Softmax 变成概率分布，再可选地用 Top-K 或 Top-P 去掉长尾，对保留项重新归一化后按分布采样，或用 greedy 直接取最大。下方三个小图：Temperature 低时分布更尖锐、高时更平坦；Top-K 固定保留概率最高的 K 个；Top-P 按概率从高到低累加，保留累计达到 p 的最小集合，候选数随分布变化。参数支持和执行顺序以各家模型 API 为准](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-inference-params-sampling-v5.dark.png)
*图：Temperature 改变分布形状；Top-K 固定候选数量，Top-P 按累计概率动态确定候选集合。具体支持和执行顺序以模型 API 为准。*

## 贪心搜索与束搜索：怎样选择整段序列

贪心搜索每步只保留当前概率最大的一个 Token；束搜索（Beam Search）保留若干条候选前缀，扩展后按累计分数裁剪到束宽。常见分数从序列的对数概率之和出发，实际实现还可能加入长度惩罚、结束条件和约束。[Transformers 解码策略说明](https://huggingface.co/docs/transformers/en/generation_strategies#beam-search)给出了两者及 `num_beams` 的用法。

| 策略 | 优点 | 代价与局限 |
| --- | --- | --- |
| 贪心 | 只维护一条路径，计算与状态开销较小 | 早期局部最优选择无法回头，不保证整段概率最大 |
| 束搜索 | 同时保留多种前缀，有机会避免贪心过早选错 | 束越宽通常需要更多计算和缓存；有限束宽仍可能剪掉最终最优路径 |

自选的固定长度例子：第一步 A 概率 0.6、B 为 0.4；假设各自最佳后续的条件概率分别为 0.1、0.9，比较这两条两步路径，联合概率为 0.06 与 0.36。贪心先选 A；束宽足以保留 A、B 时，后续可能选中 B 路径。这说明搜索目标的差异，不是束搜索总能找到全局最优的证明。

模型概率也不等于事实正确率或用户满意度。束搜索常用于翻译、识别等输入约束较强的任务；开放式生成还要比较重复、多样性和任务质量。不能回答“束越宽一定越好”或“贪心质量必然更差”。在 Transformers 的常规生成配置中，`do_sample=False, num_beams=1` 表示贪心，`do_sample=False, num_beams>1` 表示束搜索；其他框架和托管 API 是否开放这些控制项，要查对应接口。
## Temperature：改变分布的尖锐程度

常见定义是在 Softmax 前把 Logits 除以温度 $T$：

$$
p_i(T)=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}},\quad T>0
$$

- $T<1$：放大 Logit 差异，分布更尖锐，高概率 Token 更占优势。
- $T=1$：保持原始 Softmax 分布。
- $T>1$：缩小差异，分布更平坦，低概率 Token 更容易被选中。

“温度更高等于更有创造力”只是粗略经验。过高温度也会放大不相关候选，导致事实错误、格式破坏或语义漂移。温度不会让模型获得原本没有的知识。

### Temperature = 0 的边界

数学公式要求 $T>0$。API 中的 `temperature: 0` 通常被实现为接近贪心解码或特殊确定性路径，但这是服务商约定，不是上述公式直接代入的结果。即使使用贪心，分布式计算、模型快照、服务端路由和工具执行仍可能导致输出不完全一致。

## Top-K：保留固定数量的最高概率候选

Top-K 将 Token 按概率排序，只保留前 $K$ 个，把其他概率设为 0，再重新归一化并采样。

- 优点：简单、可预测，能切掉长尾低概率候选。
- 局限：$K$ 是固定数量，不能适应每一步分布的集中程度。

当一个 Token 已占据绝大多数概率时，大 $K$ 会保留不必要候选；当很多候选都合理时，小 $K$ 又可能过早删除多样性。

## Top-P：保留动态的概率质量

Top-P，也称 Nucleus Sampling。它从最高概率 Token 开始累加，保留累计概率达到阈值 $p$ 的最小集合，再归一化采样：

$$
S_p=\min\left\{S:\sum_{i\in S}p_{(i)}\ge p\right\}
$$

当分布很集中时，候选集合可能很小；分布较平坦时，候选集合会自动扩大。原始论文提出这一方法是为了避开概率分布中不可靠的长尾，同时保留开放式生成的多样性。

## 三者怎样组合

概念上可以把解码过程理解为：温度缩放 → 概率计算 → 一个或多个过滤器 → 重新归一化 → 采样。但具体服务端可能调整顺序、固定某些参数，或完全不开放这些控制项。

若同时启用 Top-K 和 Top-P，最终候选通常不会比单独使用任一过滤器更大；但不要把某个框架的实现顺序当成跨厂商标准。

不同模型可能限制采样参数，或另外提供 `effort`、thinking 模式等计算预算控制。应先核对具体模型 ID、API 和版本，再写请求；不能从 SDK 中存在某个字段推断服务端一定接受它。

## 其他常见控制项

### 最大输出

`max_output_tokens`、`max_tokens` 或 `max_new_tokens` 限制最多生成多少 Token。设置太小会截断答案；设置很大只是允许更多输出，不代表模型一定写满。还要处理长度上限对应的 stop reason。

### Stop sequences

命中指定字符串时停止生成。它适合文本协议边界，但不应替代原生结构化输出；若停止字符串可能出现在合法内容中，会造成意外截断。

### Presence / frequency / repetition penalty

这些参数降低已出现 Token 再次被选中的倾向。不同 API 的公式和范围不同，过强会伤害专有名词、代码标识符和必要重复。

### Seed

部分平台提供 seed 以提高复现性，通常也只是 best effort。要复现实验，还需固定模型快照、提示、工具、参数和输入顺序，并保存响应元数据。

### Reasoning effort

推理模型可能提供 `effort` 或 thinking 模式，控制测试时计算量。它影响的不是普通采样温度，而是模型在作答前后使用推理预算的方式，通常会改变延迟与成本。

## 不要背参数表：用评测选择

为一个任务确定参数时，可以这样做：

1. 固定模型快照、提示、工具和最大输出。
2. 选取覆盖正常、边界和失败场景的评测集。
3. 只改变一个受支持的参数，且每组运行多次。
4. 同时统计任务质量、格式成功率、方差、延迟和成本。
5. 选出满足约束的稳定区域，而不是追逐单次最好结果。

事实抽取通常更看重一致性和结构正确率；创意候选生成更看重多样性，但仍要设置质量底线。代码、数学和 Agent 任务往往还受 reasoning effort、工具结果和验证器影响，不能只调 Temperature。

## 常见误区

- **“Temperature = 0 保证完全复现”**：最多提高确定性，不是跨请求、跨版本的强保证。
- **“Top-P = 0 就是贪心”**：边界值的接受范围与行为由 API 定义，不应自行推断。
- **“Top-P 永远优于 Top-K”**：它们是不同过滤策略，效果取决于模型与任务。
- **“同时打开所有参数更精细”**：过滤器叠加会缩小候选集，也会增加调试难度。
- **“低温可以消除幻觉”**：低温只减少采样随机性，不能修复错误知识或缺失证据。
- **“SDK 类型里有字段就能用”**：同一 SDK 面向多个模型，服务端仍可能拒绝参数。

## 小结

Temperature 控制分布尖锐程度，Top-K 用固定数量裁剪候选，Top-P 用动态概率质量裁剪候选。生产环境应把它们视为模型特定的解码接口，通过评测选择，而不是套用永久有效的经验值。

## 练一练

### 高频考点题 1：温度调高会怎样

把 Temperature 从 1 调到 1.5，概率分布会怎样变化？

- A. 更尖锐，高概率 token 更占优势
- B. 不变，温度只影响速度
- C. 模型会获得更多知识
- D. 更平坦，低概率 token 更容易被选中

**答案：D。** Logits 除以 $T$ 后再做 Softmax：$T>1$ 缩小差异、分布变平，$T<1$ 放大差异、分布变尖（A）。温度只改变「怎样选」，不增加知识（C）。

### 高频考点题 2：Top-K 和 Top-P

关于 Top-K 和 Top-P，下面哪种说法正确？

- A. Top-P 保留固定数量的候选，Top-K 保留固定的累计概率
- B. Top-K 固定候选数，Top-P 保留累计概率达到阈值的最小候选集合，候选数随分布变化
- C. 两者完全等价
- D. Top-P 永远优于 Top-K

**答案：B。** 分布集中时 Top-P 的候选集合很小，分布平坦时自动扩大；Top-K 不管分布形状都保留前 $K$ 个。两者是不同的过滤策略，效果取决于模型和任务。

### 高频考点题 3：temperature 设成 0

把 `temperature` 设为 0，下面哪种说法最准确？

- A. 接近贪心解码，更确定，但不保证完全复现
- B. 保证每次请求的输出完全一样，适合做结果缓存
- C. 能消除幻觉
- D. 公式里直接代入 $T=0$ 就能得到结果

**答案：A。** 公式要求 $T>0$，`temperature: 0` 是服务商的特殊约定。分布式计算、模型快照和路由仍可能带来差异；低温只减少采样随机性，不能修复错误知识。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [小米汽车大模型算法一二面：奖励投机、采样与线上验证](../../../interview/xiaomi/ai/xiaomi-ai-1.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../../interview/bytedance/base/bytedance-base-88.md)
<!-- interview-source-history:end -->

## 参考资料

- [The Curious Case of Neural Text Degeneration（Nucleus Sampling）](https://arxiv.org/abs/1904.09751)
- [Anthropic：Migrating to Claude 4](https://docs.anthropic.com/en/docs/about-claude/models/migrating-to-claude-4)
- [Anthropic：Using the Messages API](https://docs.anthropic.com/en/api/prompt-validation)
- [OpenAI API：Model guidance](https://developers.openai.com/api/docs/guides/latest-model)
- [Alibaba Cloud Model Studio：DashScope API Reference](https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-dashscope)
- [DeepSeek API Docs](https://api-docs.deepseek.com/)

- [Hugging Face Transformers：Generation strategies](https://huggingface.co/docs/transformers/en/generation_strategies)
