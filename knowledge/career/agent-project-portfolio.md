![GitHub 主页汇总多个项目，展开其中一个 Agent 作品，它的证据栈包括：清晰问题、在线演示、README 架构、评测集与结果、Trace 可观测、失败分析、安全与局限、可复现设置](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-portfolio-evidence-stack-anim.dark.png)
*图：主页让人找到项目；展开单个项目，从问题定义到可复现设置，每一层都是面试官能核对的证据。*

---

做 Agent 工程师，最容易踩的坑之一，就是作品集里全是"跑通了就行"的 demo。能跑，和能打，是两件完全不同的事。

我说的"能打"，是指你在设计和介绍项目时，展现出了**生产级别的思考方式**：你考虑过准确率吗？你知道系统在哪里会出错吗？你有没有量化过效果？相比于传统后端，Agent 的能力边界还没有完全标准化，面试官很难只靠八股文来判断你的水平——他需要看你真实做过什么、踩过什么坑、交付过什么结果。一个设计扎实、有评估指标、有取舍思考的项目，比十个"接了 API 然后返回结果"的小 demo 有价值得多。

下面我给你梳理三类最值得做的 Agent 项目原型，每一类都有它独特的考察维度。

---

## 项目一：RAG 知识库问答 Agent

这是目前企业里落地最多的 Agent 场景，也是面试官最熟悉的方向。正因为它"常见"，做得跟别人一样就没有区分度。

**它能展现什么**

RAG 项目的核心挑战在于检索质量和回答质量的协同。你需要展示对 embedding 选型、chunk 策略取舍、召回率与精确率平衡的理解。

**如何让项目出彩**

基础 RAG 流程（切片 → 向量化 → 召回 → 生成）人人都会讲，关键是你在这条链路上做了哪些深入工作：

| 维度 | 普通做法 | 能打的做法 |
|------|----------|------------|
| 检索策略 | 纯向量相似度搜索 | Hybrid Search（向量 + BM25），RRF 融合排序 |
| Chunk 策略 | 固定 token 数切割 | 对比语义切割 vs 固定切割的召回效果，有数据说话 |
| 评估体系 | "感觉回答还不错" | 建立 QA 测试集，计算 Faithfulness、Context Precision |
| 难例分析 | 没有 | 整理出哪类问题效果差，给出改进方案 |

项目需要能复核的评估证据：先按真实任务与失败切片建立问答集，记录样本来源、规模、标注依据、基线和指标计算方法，再选择 RAGAS 等工具或人工判据。样本数量应由覆盖范围决定，不能把 50~100 题当作通用验收门槛；“Faithfulness 从 0.61 优化到 0.84”只是虚构的写法示例，不代表任何项目的实测结果。没有可核验数字时，可以展示可复现用例、失败分析和人工复核记录，不能为了简历好看补造收益。

**知识库参考**：知识库 → RAG 全部内容，包括 Hybrid Search 实现、评估指标详解。

---

## 项目二：深度研究 Agent（Deep Research Agent）

这类项目的核心是展示你对**多步规划**和**工具使用**的理解，比 RAG 更复杂，区分度也更高。

**它能展现什么**

Deep Research Agent 的本质是：给定一个复杂问题，Agent 自主规划搜索策略、调用工具、整合多轮信息，最终给出有引用的结构化报告。考察你对 Agent Loop、Context 管理、Tool Call 设计的综合理解。

**架构设计**

典型架构是 ReAct 循环：

```mermaid
graph TD
    A[用户输入问题] --> B[规划搜索子问题]
    B --> C[调用 Web Search 工具]
    C --> D[解析搜索结果]
    D --> E{信息是否足够？}
    E -->|否| F[提炼新的子问题]
    F --> C
    E -->|是| G[综合整理，生成结构化报告]
    G --> H[附带引用来源输出]
```

按任务需要选择职责清晰的工具接口，例如搜索、正文读取或证据整理；是否拆成独立工具，取决于权限、可测试性和失败边界，不要求固定数量。每个接口都应说明输入、输出、来源定位和错误语义，避免把“接了几个工具”当作系统能力的证明。

**如何让项目出彩**

保存并展示可观察的执行轨迹，例如任务计划、搜索请求、工具结果、状态变化与引用证据，说明系统怎样缩小问题范围；不要求模型提供未公开的隐式思维链。轨迹先脱敏，每个关键论断回连对应 URL 与原文片段，并可在前端展示引用高亮和进度。演示还应说明检索不足、证据冲突或工具失败时怎样退出，流式展示本身不证明研究质量。

**知识库参考**：知识库 → AI 智能体 → `agent-deep-research`、`agent-react`、`context-engineering`。

---

## 项目三：多智能体系统

这是三类项目里复杂度最高的，也是最能体现 Agent 架构设计能力的方向。

**它能展现什么**

单 Agent 解决不了的问题，需要多个 Agent 分工协作。这类项目考察你对**编排模式**（Orchestrator + Workers）、Agent 间通信、职责划分的理解。

**示例：代码 Review 多智能体**

代码 Review 天然适合多 Agent，因为它有多个正交的审查维度：

```mermaid
graph LR
    O[Orchestrator Agent\n任务分发 & 结果汇总]
    O --> A[Coder Agent\n理解代码意图]
    O --> B[Reviewer Agent\n逻辑 & 风格审查]
    O --> C[Tester Agent\n测试用例建议]
    O --> D[Security Agent\n安全漏洞扫描]
    A & B & C & D --> O
```

Orchestrator 解析 PR diff，分发给各专项 Agent，收集结果后合并输出结构化 Review 报告。每个 Worker Agent 都有独立的 System Prompt 和工具集。

展示**编排决策**才是亮点：为什么这里并行、那里串行？某个 Worker 报错时如何降级？这些细节是面试官真正感兴趣的。

**知识库参考**：知识库 → AI 智能体 → `multi-agent`、`build-agent-framework`。

---

## 从 Demo 到生产：五个必须考虑的维度

[Anthropic 的 Agent eval 指南](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) 将 task、trial、grader、结果聚合和轨迹审读作为可复现评估的组成部分；作品集应公开数据集边界和失败切片，而不只展示最佳样例。

[OpenAI Agents SDK 的观测文档](https://developers.openai.com/api/docs/guides/agents/integrations-observability)说明 trace 可记录模型调用、工具调用及结果、handoff、guardrail 与自定义 span；这些是可观察事件，不等于模型的全部内部推理。展示 trace 时应脱敏输入输出并说明采样策略。


不管做哪类项目，以下几点是"能打"作品集的标配：

**① 评估证据（Eval）** — 展示可复现任务、判断标准、基线和失败切片；报告数字时同时给出样本范围、分母与计算方法，让“优化前后”可以被复核。

**② 错误处理** — 工具调用失败怎么重试？LLM 输出格式不对怎么解析？边界情况的处理体现工程成熟度。

**③ 成本控制** — 每次对话消耗多少 token？有没有做缓存或 Context 压缩？成本意识是生产环境的基本要求。

**④ 可观测性** — 接入 LangSmith 或 Langfuse，能展示每次 Agent 调用的完整链路。

**⑤ 延迟优化** — 有没有做流式输出？工具调用有没有并行化？哪个环节是瓶颈？

---

## 三个会让作品集"掉分"的常见误区

[OpenAI Agents SDK 的 Guardrails 与人工审核文档](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)区分输入、输出与工具 guardrail 的执行边界；作品集应说明哪些动作被校验或阻断，以及 guardrail 没有覆盖什么。


**只有 Happy Path** — 演示全程顺风顺水，一换奇怪的问题就崩了。你需要对边界情况有答案。

**没有 Eval** — 只有“这个项目效果很好”无法复核。先提供能复现的任务与判据，再按业务范围补充失败切片、重复试验和必要的人工复核；小样本可以作为起点，但应说明覆盖不足，不能用固定题数代替充分性判断。

**堆工具不如深一个** — 接了七八个工具浅尝辄止，不如把一个工具的参数设计、错误处理、输出格式吃透。深度永远比广度更有价值。

---

项目做完了，怎么写进简历、怎么在面试中有条理地介绍、怎么量化你的贡献——这是另一门学问，我们下一篇来专门聊聊。

## 练一练

### 高频考点题 1：作品集的坑

Agent 作品集里最常见的问题是什么？

- A. 项目数量太少，作品集里至少要有十个项目
- B. 用的模型不是最新最强的
- C. 只是「跑通了」，缺生产级思考
- D. 代码没有写详细的中文注释

**答案：C。** 面试官看的是你对检索质量、评估、错误处理和成本的考虑，而不是 Demo 能不能跑。

### 高频考点题 2：RAG 项目怎么出彩

基础 RAG（切片、向量化、召回、生成）人人都会讲。怎样让项目出彩？

- A. 换一个更大的向量模型就够了
- B. 把界面做得更漂亮，加上动画效果
- C. 在 README 里多写一些专业术语
- D. 建问答评估集，按失败切片展示改进证据

**答案：D。** 能复核的评估证据，比如 Hybrid Search、重排前后的对比，才是区分度。

### 高频考点题 3：深度研究 Agent

做深度研究 Agent 项目，最值得展示的是什么？

- A. 计划、搜索、证据和取舍的轨迹
- B. 最终生成的报告字数有多少
- C. 用了多少个不同的大模型协同工作
- D. 跑一次花了多少钱

**答案：A。** 这类项目考察多步规划和工具使用，保存并展示执行轨迹最能体现设计能力。

## 参考资料

- [Demystifying evals for AI agents — Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Integrations and observability — OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/integrations-observability)
- [Guardrails and human review — OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../interview/bytedance/base/bytedance-base-53.md)
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../interview/bytedance/base/bytedance-base-33.md)
- [字节全栈一面：RAG、Java 与线程池](../../interview/bytedance/base/bytedance-base-37.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../interview/bytedance/base/bytedance-base-48.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../interview/bytedance/base/bytedance-base-55.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../interview/bytedance/base/bytedance-base-43.md)
- [阿里控股 Agent 开发一面：项目设计、Harness 与会话状态](../../interview/alibaba/ai/alibaba-ai-34.md)
- [京东 AI 应用开发日常实习二面：项目表达与产品场景](../../interview/jd/ai/jd-ai-7.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../interview/bytedance/base/bytedance-base-50.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../interview/bytedance/base/bytedance-base-41.md)
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../interview/sunmi/base/sunmi-base-1.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../interview/alibaba/ai/alibaba-ai-30.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../interview/bytedance/base/bytedance-base-80.md)
- [字节 Agent 实习：推理、微调与工具编排](../../interview/bytedance/base/bytedance-base-51.md)
- [字节全栈实习：Session、权限与前端基础](../../interview/bytedance/base/bytedance-base-46.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../interview/bytedance/base/bytedance-base-39.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../interview/bytedance/base/bytedance-base-53.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../interview/didi/ai/didi-ai-2.md)
- [字节后端与 Agent HR 面：能力复用、主动性与日常 AI 实践](../../interview/bytedance/base/bytedance-base-83.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../interview/dji/base/dji-base-1.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../interview/bytedance/base/bytedance-base-76.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../interview/huawei/ai/huawei-ai-5.md)
- [腾讯元宝风控实习一面：内容安全评测与 RAG 切分](../../interview/tencent/ai/tencent-ai-33.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../interview/bytedance/base/bytedance-base-38.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../interview/bytedance/base/bytedance-base-88.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../interview/bytedance/base/bytedance-base-47.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->
