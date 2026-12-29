上下文窗口不是可以随意塞满的“超长字符串”，而是指令、历史、检索证据、工具定义、当前输入和输出共同竞争的有限预算。只在接口报错后从开头截掉几条消息，会同时破坏安全指令、事实连续性和答案完整性。生产系统应在请求前分配预算，在响应后用真实 usage 校准。

## 一个可执行的预算公式

设模型允许的总上下文为 $W$，请求各部分 token 为：

$$
S + P + H + R + T + U + O + M \le W
$$

其中：

- $S$：系统与安全指令；
- $P$：受保护的业务事实、用户偏好或状态；
- $H$：会话摘要与近期历史；
- $R$：检索证据；
- $T$：工具定义和工具结果；
- $U$：当前用户输入；
- $O$：预留输出；
- $M$：估算误差和协议开销的安全余量。

预算器先锁定 $S$、$U$、最低 $O$ 和 $M$，再在 $P/H/R/T$ 之间按任务分配；其中 P 的必要授权事实和业务约束也属于必须保留项，只有不影响这些事实的其余部分可压缩。若服务端将推理 Token 计入生成预算，O 还应预留该部分，并满足模型独立输出上限。不要把输出预留写成“剩多少用多少”；否则一个很长的检索上下文会让答案突然被截断。

![上下文窗口 W 按预算分成八块：S 系统与安全指令、P 受保护的业务事实、H 会话摘要与近期历史、R 检索证据、T 工具定义与结果、U 当前用户输入、O 预留输出、M 估算误差和协议开销的安全余量，总和不超过 W。预算器先锁定 S、U、最低输出 O 和余量 M，这几块受保护；剩下的再在 P、H、R、T 之间按任务分配。超出窗口时按顺序收缩：先删重复检索块和低相关候选，再把工具结果投影成任务需要的字段，再压缩旧历史、保留近期原文，再缩短可选示例和描述，再降低输出目标或拆成分阶段任务，仍然超限就明确失败或请用户缩小范围。不能从数组头部机械截断，那里常放系统规则；也不能静默截掉用户输入尾部，否定条件、日期和输出格式可能正好在最后](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-token-budget-context-allocation-v2.dark.png)
*图：粗框的系统规则、用户输入、输出预留和余量先锁定；超出时按下方编号从低价值内容开始收缩。*

## Token 计数不是字符数除以四

Token 数受模型 tokenizer、语言、代码、JSON、图片/音频计量和消息序列化影响。英文经验值不能直接套到中文或工具 Schema。供应商的计数接口或兼容 tokenizer 可用于请求前估算，响应 usage 才是该次调用的计量事实。

截至 2026-07-15，OpenAI Cookbook 的[tiktoken 计数示例](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken)、Anthropic 的[Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)和 Gemini 的[Tokens 指南](https://ai.google.dev/gemini-api/docs/tokens)分别提供各自的计数能力或说明，但字段、模态和缓存计量不同。跨供应商路由时应由适配器调用目标模型的计数能力，不要用供应商 A 的 tokenizer 判断供应商 B 是否溢出。

## 把内容分成保护级别

建议至少有四级：

1. **不可删除**：安全规则、输出契约、当前用户输入、必要授权事实；
2. **任务关键**：直接支持当前问题的证据和工具结果；
3. **可压缩**：较早对话、重复说明、长工具输出；
4. **可丢弃**：过期候选、调试信息、与任务无关的寒暄。

同一来源内部也要细分。一个 30 KB 的工具 JSON 中可能只有 3 个字段需要进入模型；先在代码层投影字段，通常比让模型读完整对象再总结更可靠。

```ts
type BudgetItem = {
  id: string;
  kind: "instruction" | "history" | "retrieval" | "tool" | "user";
  tokens: number;
  priority: 0 | 1 | 2 | 3;
  compress?: () => Promise<BudgetItem>;
};

function pick(items: BudgetItem[], capacity: number) {
  const required = items.filter(item => item.priority === 0);
  if (required.reduce((sum, item) => sum + item.tokens, 0) > capacity) {
    throw new Error("Required context exceeds budget");
  }
  return [...items]
    .sort((a, b) => a.priority - b.priority)
    .reduce<BudgetItem[]>((kept, item) => {
      const used = kept.reduce((sum, value) => sum + value.tokens, 0);
      return used + item.tokens <= capacity ? [...kept, item] : kept;
    }, []);
}
```

这只是示意，调用 pick 前应已扣除输出与安全余量。必须保留项（priority 0）先完整检查容量，否则明确失败，不能默默跳过它再选择低优先级内容。实际实现还要保证同一对话回合、工具调用与结果不被拆散，并记录舍弃原因。

## 截断顺序应该由任务决定

一个常见顺序是：

1. 删除重复检索块和低相关候选；
2. 投影工具结果，只保留任务字段；
3. 压缩旧历史，保留近期原文；
4. 缩短可选示例和描述；
5. 降低输出目标或转为分阶段任务；
6. 仍超限则明确失败或请求用户缩小范围。

不能从数组头部机械 `slice()`，因为最早位置常放系统规则。也不能从用户输入尾部静默截断，否定条件、日期或输出格式可能正好在最后。

## 摘要会引入新的错误

会话压缩不是无损编码。摘要可能遗漏约束、混淆说话者或把不确定内容写成事实。为摘要定义 Schema，例如目标、已确认事实、未决问题、用户偏好和禁止项；关键标识符、金额、日期和引用保留原文或结构化状态。

每次摘要记录来源消息范围、提示版本和模型版本。用回放测试比较“原始历史答案”和“压缩历史答案”，特别检查否定、撤回、权限和工具副作用。摘要更新采用替换已覆盖区间，而不是不断总结旧摘要形成信息漂移。

## 检索与工具也要有独立预算

检索不能按固定 top-k 盲塞。可以先去重、按文档/主题限制占比，再按证据价值与 token 成本选择；长文优先放支持声明的局部片段，并保留来源定位。

工具 Schema 本身可能很大。只暴露当前状态允许调用的工具，简化冗长描述；工具返回先在服务端校验和裁剪。需要完整数据时，让模型通过分页或后续工具按需取，而不是一次塞入全部记录。

## 观测与回归

按请求记录估算 token、实际输入/输出 usage、各预算区占比、压缩/丢弃原因、截断结束原因、模型与提示版本。关键指标包括：预算溢出率、回答因长度停止率、摘要启用率、检索利用率、每任务 token 和质量指标。

模型窗口变大不代表可以取消预算器。更长输入仍会增加费用和延迟，噪声还会稀释关键信息。升级模型时用同一评测集比较质量、用量和长上下文切片，再调整配额。

## 常见误区

- 用字符数或单一 tokenizer 估算所有模型；
- 先塞满输入，再把输出上限设成剩余空间；
- 按消息时间一刀切，破坏工具调用配对；
- 把摘要当无损事实存储；
- 为“以防万一”暴露全部工具和完整 Schema；
- 只监控总 token，不记录是哪一类内容膨胀；
- 看到大上下文窗口就停止检索去重和优先级管理。

## 小结

Token 预算是一套上下文资源调度机制：先保护规则、当前意图和输出余量，再让历史、检索和工具按价值竞争空间；估算用于预检，真实 usage 用于校准。显式优先级、可追溯压缩和质量回归，比报错后的随机截断可靠得多。

## 练一练

### 高频考点题 1：上下文超限怎么截

请求超出上下文窗口，最不应该做的是？

- A. 从消息数组头部 slice() 掉最早的几条
- B. 删除重复和低相关的检索片段
- C. 把工具结果投影成只保留任务需要的字段
- D. 把较早的历史压缩成摘要，保留近期原文

**答案：A。** 数组头部常放系统规则，机械截断会把安全指令删掉。也不能从用户输入尾部静默截断。

### 高频考点题 2：怎么估算 token

估算中文请求的 token 数，比较可靠的做法是？

- A. 用目标模型的 tokenizer 或官方计数接口，并留安全余量
- B. 字符数除以四
- C. 统一按每个汉字一个 token 来算，再乘以对话轮数
- D. 不需要估算，等供应商报错超限以后再处理就可以

**答案：A。** token 数受 tokenizer、语言、代码、JSON、图片计量和消息序列化影响，英文经验值不能套到中文。

### 高频考点题 3：输出预留

关于输出 token 的预留，正确的做法是？

- A. 先把上下文塞满，剩下多少就给输出用多少
- B. 不需要预留，模型会自动根据剩余空间控制长度
- C. 先锁定最低输出预留，再分配其他部分
- D. 输出预留越大越好，直接设成窗口大小的一半

**答案：C。** 预算器先锁定系统指令、当前输入、最低输出、安全余量及必要授权事实，再在可调整的业务事实、历史、检索和工具之间分配。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [大疆创新 AI Agent 开发面经：容错、Token 与后端基础](../../../interview/dji/ai/dji-ai-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI Cookbook — How to count tokens with tiktoken](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken)
- [Anthropic — Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [Gemini API — Tokens](https://ai.google.dev/gemini-api/docs/tokens)
