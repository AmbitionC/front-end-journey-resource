![Agent 工程师技能图谱，七层自底向上。最底层 L1 大模型基础：Transformer、Token、推理参数、模型选型。L1 之上并列两层：L2 Prompt 与上下文工程（System Prompt、CoT、Few-shot）和 L3 RAG 与数据管道（Embedding、向量数据库、Chunking）。两者共同汇入核心层 L4 Agent 范式与核心能力：ReAct、记忆、规划、工具调用。再往上依次是 L5 框架与工具链（LangChain-JS、Vercel AI SDK、MCP 协议）、L6 评估与调试（Tracing、评估框架、调试技巧）、L7 工程化与部署（容错、监控、成本控制）。右侧说明怎么用这张图：它不是逐条打勾的清单，而是用来找出自己最薄弱的一层有针对性地补；能力按可观察的产出分级，不按会几个工具品牌；SFIA 用自主性、复杂度、影响和责任四个维度描述成熟度](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-engineer-skill-map-layers-anim.dark.png)
*图：七层自底向上：L2 和 L3 都建在 L1 上，一起汇到核心层 L4；右边是这张图的用法，它不是打勾清单，而是用来找薄弱层。*

---

很多同学拿到这份技能图谱之后，第一反应是把它当作一份清单——逐条划掉，直到全部打勾为止。学长想先纠正这个思路：**技能图谱的真正用处，是帮你建立一个「我在哪里、下一步去哪里」的心理坐标系**。它不是终点，而是地图。地图不会告诉你怎么走每一步，但它能让你在迷路的时候知道自己偏了多远、偏向哪个方向。

Agent 工程师这个方向，知识面宽、层次深、工具链还在快速演变。如果没有一个清晰的层次感，很容易陷入「学了很多、但拼不起来」的困境。下面这张图谱把核心技能分成七层，自底向上逐层递进——越底层越基础，越顶层越贴近真实的工程落地。

---

## Layer 1：大模型基础

这是整个体系的地基。你不需要从头推导 Transformer 的数学，但要理解注意力、Token 和上下文窗口等影响系统行为的概念。推理参数（temperature、top-p、max_tokens）的语义与可用范围依模型 API 而异；模型选型应在目标任务上联合比较质量、延迟和成本，而不是记住某个品牌层级。

这些基础知识在知识库的「**大模型基础**」章节都有覆盖，建议你在动手写第一行 Agent 代码之前先过一遍。

---

## Layer 2：Prompt & 上下文工程

有了模型基础之后，最快出效果的方向就是 Prompt 工程。System Prompt 的写法、Chain-of-Thought 的触发方式、Few-shot 示例的选取——这些技巧看起来「软」，但在实际项目里往往决定了你的 Agent 能不能稳定工作。

上下文工程是 Prompt 工程的延伸：当对话轮次变多、信息量变大，如何取舍放进上下文的内容，如何避免「遗忘」和「幻觉」，是更进阶的挑战。

这部分内容分布在知识库的「**Prompt 工程**」以及「**AI 智能体 → 上下文工程**」两个章节，建议搭配着看。

---

## Layer 3：RAG & 数据管道

大模型的知识是有截止日期的，私有数据更是模型完全不知道的。RAG（检索增强生成）就是解决这个问题的标准方案：把文档向量化、存入向量数据库，在推理时检索相关片段塞进上下文。

这一层你需要理解 Embedding 的本质、分块策略（Chunking）对检索质量的影响、以及不同向量数据库的取舍。检索质量的好坏，直接决定了 Agent 能否给出准确的答案。

对应知识库的「**RAG**」章节，里面有完整的方案介绍和代码示例。

---

## Layer 4：Agent 范式与核心能力

这是技能树的核心层之一。ReAct（Reasoning + Acting）是有代表性的 Agent 执行范式，理解推理、行动和观察如何形成反馈循环，有助于比较其他控制流。

除了执行范式，Agent 还需要三项核心能力：**记忆**（短期会话记忆 vs 长期持久记忆）、**规划**（任务拆解与子任务编排）、**工具调用**（Tool Use / Function Calling 的机制与边界）。这三项能力的组合方式，决定了你的 Agent 能解决多复杂的问题。（参见 [GitHub Certified: Agentic AI Developer (beta)](https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-developer/)）

这部分的深度内容在知识库「**AI 智能体**」章节，是其中的重点，建议多花时间。

---

## Layer 5：框架与工具链

理解了范式之后，你需要选择合适的工具来落地。学长这里重点介绍三个方向：

- **LangChain-JS**：生态最丰富的 Agent 框架，抽象层次高，上手快，适合快速原型；
- **Vercel AI SDK**：对前端工程师非常友好，天然集成 Next.js，流式输出体验好；
- **MCP 协议**（Model Context Protocol）：Anthropic 推出的标准化工具调用协议，是目前 Agent 与外部工具互联互通的重要方向，值得重点关注。

对应知识库「**AI 智能体 → 框架/MCP**」章节，有各框架的对比分析和实战示例。

---

## Layer 6：评估与调试

这是很多工程师容易忽视的一层，但在生产环境里它决定了你能不能对 Agent 的行为有信心。LLM 的输出是概率性的，同样的输入在不同时刻可能给出不同的结果——如果没有系统性的评估手段，你根本不知道你的 Agent 是在进步还是在退步。

Tracing（链路追踪）让你能看到每一次 LLM 调用的输入输出；评估框架让你量化 Agent 的准确率和稳定性；调试技巧让你在 Agent 表现异常时快速定位问题。（参见 [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)）

这部分在知识库「**AI 智能体 → 评估**」章节，建议在你开始接手第一个正式项目之前仔细研读。

---

## Layer 7：工程化与部署

最后一层是让 Agent 在真实环境中稳定运行的工程能力。这包括：生产环境的容错设计（超时、重试、降级）、可观测性（日志、监控、告警）、以及成本控制（Token 用量追踪、缓存策略、模型分级调用）。

一个在 Demo 里跑得很顺的 Agent，到了生产环境可能因为成本超支或者偶发性错误变得不可用。这一层的能力是 Agent 工程师区别于「玩具项目开发者」的关键。

对应知识库「**大模型基础 → 生产**」章节，有生产实践的完整指南。

---

## 技能图谱全貌

[SFIA 9 责任级别](https://sfia-online.org/en/sfia-9/responsibilities) 用自主性、复杂度、影响和责任描述能力成熟度；技能图谱应以可观察产出分级，而不是按掌握了多少工具品牌打勾。


用一张图来展示这七层的递进关系和依赖结构：

```mermaid
flowchart TD
    L1["#129521; Layer 1<br/>大模型基础<br/>Transformer · Token · 推理参数 · 模型选型"]
    L2["✍️ Layer 2\nPrompt & 上下文工程\nSystem Prompt · CoT · Few-shot · 上下文管理"]
    L3["#128269; Layer 3<br/>RAG & 数据管道<br/>Embedding · 向量数据库 · Chunking · 检索"]
    L4["#129302; Layer 4<br/>Agent 范式与核心能力<br/>ReAct · 记忆 · 规划 · 工具调用"]
    L5["#128736;️ Layer 5<br/>框架与工具链<br/>LangChain-JS · Vercel AI SDK · MCP 协议"]
    L6["#128300; Layer 6<br/>评估与调试<br/>Tracing · 评估框架 · 调试技巧"]
    L7["#128640; Layer 7<br/>工程化与部署<br/>容错 · 监控 · 成本控制"]

    L1 --> L2
    L1 --> L3
    L2 --> L4
    L3 --> L4
    L4 --> L5
    L5 --> L6
    L6 --> L7
```

从图中可以看到，Layer 2 和 Layer 3 都依赖于 Layer 1 的基础，它们共同汇聚到 Layer 4 这个核心层。Layer 4 往上是工具链、评估、工程化的递进——这也是你在实际项目中会自然经历的成长路径。

---

最后学长想说：技能图谱是给你看方向的，不是用来焦虑的。不同的人会在不同的层次上有各自的短板，找到自己的薄弱点、有针对性地补齐，比漫无目的地刷内容效率高得多。带着这张地图去学习，你会发现每一个知识点都有了它应在的位置，学习的过程也会清晰很多。

加油，咱们一起把这张图谱走完。

## 练一练

### 高频考点题 1：怎么用技能图谱

拿到 Agent 技能图谱后，比较好的用法是？

- A. 当清单逐项打勾，全部学完才开始做项目
- B. 只挑最上层的框架学，底层的不用管
- C. 理解层次和依赖，结合项目边做边补
- D. 收藏起来，等以后有时间再看

**答案：C。** 方向知识面宽、工具链变化快，按清单死学很容易学了就忘。

### 高频考点题 2：RAG 解决什么

RAG 这一层主要解决什么问题？

- A. 模型不知道私有和最新的知识
- B. 让模型推理速度变得更快
- C. 让模型的参数量和显存占用都变得更小
- D. 让模型可以直接执行代码

**答案：A。** 这一层要理解 Embedding、分块策略对检索质量的影响、召回和重排。

### 高频考点题 3：Agent 的三项核心能力

除了执行范式，Agent 通常还需要哪三项核心能力？

- A. 画图、写诗、翻译
- B. 搜索、排序、推荐
- C. 训练、推理、部署上线
- D. 记忆、规划、工具使用

**答案：D。** 对应知识库「AI 智能体」章节的重点内容。

## 参考资料

- [GitHub Certified: Agentic AI Developer (beta)](https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-developer/)
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)
- [SFIA 9 Levels of responsibility](https://sfia-online.org/en/sfia-9/responsibilities)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈：多智能体导购、客户端与系统评测](../../interview/bytedance/base/bytedance-base-43.md)
- [字节全栈实习：Session、权限与前端基础](../../interview/bytedance/base/bytedance-base-46.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../interview/bytedance/base/bytedance-base-34.md)
- [字节 Agent 二面：RAG 分块、查询改写与随机采样](../../interview/bytedance/base/bytedance-base-28.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../interview/bytedance/base/bytedance-base-56.md)
- [淘天 Agent 优化实习二面：意图识别项目深挖与购物 Agent 设计](../../interview/alibaba/ai/alibaba-ai-38.md)
<!-- interview-source-history:end -->
