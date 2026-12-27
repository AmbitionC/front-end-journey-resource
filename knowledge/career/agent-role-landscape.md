![Agent 工程师五个方向围绕产品交付分工：应用做面向用户的功能，平台和运行时做模型接入、状态恢复、推理与成本，评估和质量做评测集与回归门禁，安全和治理做权限、审批与审计，研究工程做数据、训练与微调；每个方向列出核心产出和可核验的证据](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-engineer-role-landscape-anim.dark.png)
*图：按产出和可核验的证据区分五个方向；评估与安全单列，是因为每个方向都要对它们负责。职责可以交叉，不代表统一的岗位分级或职业路径。*

---

想做 Agent 工程师，得先学会训练模型吗？不一定。看招聘说明时，先找出团队要你交付什么。

同样做代码助手，有人负责让用户看懂改动，有人负责让代码在隔离环境里运行。假如测试只跑到一半，前者要让用户看清哪些结果还不确定，后者要能定位执行停在哪一步。两个人都可能用到评测，交出的成果却不同。

## Agent 工程师到底在做什么

[GitHub Agentic AI Developer 能力域](https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-developer/) 面向 GitHub 上的软件开发流程，覆盖架构、工具与环境、记忆与状态、评估调优、多 Agent 协调、防护与问责。这份认证大纲适合用来查漏补缺，具体招聘要求要回到团队的岗位说明。


以 OpenAI 公开的两份 Codex 岗位说明为例。[Applied AI Engineer](https://openai.com/careers/applied-ai-engineer-codex-core-agent-san-francisco/) 要在真实编码任务中改进 Agent 的表现，分析失败和回归，和产品团队一起打磨用户体验。这份说明也提到 Python 和机器学习工具，不能因为写着“应用”就略过技能要求。

[AI Systems Engineer](https://openai.com/careers/ai-systems-engineer-codex-agents-san-francisco/) 也做评测，还要搭建执行循环、隔离环境和诊断系统，区分问题出在模型、工具执行还是运行环境。只看“评测”两个字，就容易漏掉这份工作还要交付一套能排查故障的系统。

> 如果你还不熟悉智能体（Agent）的基本概念，建议先去看看 **知识库 → AI 智能体** 这一章节，那里有对 Agent 定义、架构和典型场景的完整介绍，会让你对后续内容理解更顺畅。

拿代码助手来说，模型可以根据任务选择工具、查看结果，再决定下一步。助手在授权范围内提交修复方案、创建拉取请求（PR），不代表测试已经通过。能否合并，还要看测试结果和仓库的审查规则。

在别的产品里，工作还可能包括设计 Prompt、选择模型和检索增强生成（RAG）方案、排查工具调用失败、和产品团队约定什么时候转人工。具体看谁负责哪一步。

## 从四种工程切入点理解职责

[OpenAI 的 Agent 构建指南](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) 将模型、工具、指令、编排、guardrails、人工介入和评估视为相互依赖的工程责任；真实岗位名称可能不同，应以这些产出判断方向。


图中把评估与安全单列，便于看清它们对产品交付的责任。下面从应用、框架、训练和基础设施四种切入点展开；它们与图中的职责有交叉，不是唯一的岗位分类，也不表示固定的转型次序。

```mermaid
graph TD
    FE[前端工程师] --> App[应用层 Agent]
    BE[后端工程师] --> App
    BE --> Infra[基础设施层]
    MLEng[算法/ML工程师] --> RL[RL训练 / 微调]
    MLEng --> Framework[框架层]
    BE --> Framework
    FE --> Framework

    style App fill:#f0f7ff,stroke:#4a90e2
    style Framework fill:#fff7e6,stroke:#f5a623
    style RL fill:#f0fff4,stroke:#27ae60
    style Infra fill:#fff0f0,stroke:#e74c3c
```

### 应用层（Application Layer）

应用层通常更直接复用前端、后端和产品工程经验，但进入门槛取决于岗位的业务域、可靠性要求与团队分工，不能仅按“应用层”标签判断难度。

应用层 Agent 工程师的核心任务：**用现有的大模型和 Agent 框架，构建面向用户的产品和功能**。你可能在做客服 Agent、代码助手、自动化办公工具，或者把 AI 能力嵌入到已有的业务系统。

这类岗位通常重视工程实现、产品判断和评估能力；涉及检索、排序或模型调优时也可能需要统计与机器学习基础。前端经验有助于交互原型，后端经验有助于工具、状态和可靠性，具体优势取决于交付物。

### 框架层（Framework Layer）

框架层工程师给其他开发者提供能复用的工具。比如把工具接入、状态保存和失败恢复做成接口，让两个应用都能接入。可以对照 LangChain、LlamaIndex 的设计来看。微软的 [AutoGen 仓库](https://github.com/microsoft/autogen) 已标明归档，可作历史设计参考。

### RL训练 / 微调（Reinforcement Learning / Fine-tuning）

[Anthropic Research](https://www.anthropic.com/research) 将 Alignment、Interpretability、Societal Impacts 与 Frontier Red Team 等团队明确分开，研究工程与安全治理也不应被统称为“模型训练岗”。


如果负责训练，可以从偏好数据入手。以 [InstructGPT](https://arxiv.org/abs/2203.02155) 为例，团队先用人工示范做监督微调。随后做基于人类反馈的强化学习（RLHF），根据人类对输出的排序训练奖励模型，再用它给出的奖励更新策略。[直接偏好优化（DPO）](https://arxiv.org/abs/2305.18290) 用偏好样本直接优化策略。想知道新模型选工具有没有进步，可以用同一批未参与调优的任务，固定提示、工具和评判规则，比较新旧模型各自选对、选错了哪些题。可以配合 **知识库 → 大模型基础** 里的 Transformer、预训练与微调内容学习。

### 基础设施层（Infra）

Infra 工程师关心的是：**Agent 在大规模生产环境下能不能跑起来，跑得快不快，花钱多不多**。包括模型推理服务的部署、多 Agent 并发调度、长上下文的缓存优化，以及降低每次 Agent 调用的 token 成本。

做过分布式系统或高并发服务，可以从一次慢请求入手，分清时间花在排队、推理还是等工具返回。推荐配合 **知识库 → 数据研发 / 后端研发** 的内容一起理解。

## 用交付物比较四种切入点

| 切入点 | 主要能力 | 可核验的交付物示例 |
|------|------------|----------|
| 应用层 | Prompt、API 集成、产品工程 | 用户流程、可运行功能与任务评测 |
| 框架层 | 系统设计、工程架构、开源协作 | 工具接口、状态执行与恢复机制 |
| RL训练/微调 | 数学基础、ML 工程、评估体系 | 数据与训练配置、模型和能力回归结果 |
| Infra | 分布式系统、性能优化、成本工程 | 服务容量、可靠性与成本观测 |

具体难度与发展路径取决于业务、团队和个人经验，不能从方向名称推导统一星级或职业上限。

## 传统工程师怎么转型

先用自己能演示的改动对照岗位要求。下面是练习建议。

**有前端经验**，可以给代码助手做一个结果页。让测试工具只返回“已启动”就断开，看看页面会不会错误显示“通过”。保留正常结束和中途断开的两份输入，演示修复前后的区别。

**有后端经验**，可以沿同一个任务 ID 查执行记录。已经启动的测试若没有最终结果，服务能不能查回状态？查不到时先标记结果未知，别把重试当成第一次执行。

用本地模拟结果也能练习，记得标出哪些输入是自己构造的。面试时讲清原先哪里出错、自己改了什么、哪条反例能证明改动有效。如果只验证了页面状态，就只讲这部分，服务端是否能恢复还要另测。

## 用岗位产出而不是热度判断方向

岗位名称、招聘数量和薪酬会随地区、公司和时间快速变化，本文的职责来源不能支持统一的市场排名。阅读当期 JD 时，优先核对可交付物：是用户功能、runtime/平台、评估与质量、安全治理，还是研究实验；再看协作对象、值班责任和可验证的成功指标。

转型顺序也不必固定。更稳妥的做法是选择一个能复用既有经验、又能产出完整证据链的项目：实现可运行功能，记录架构取舍，用 eval 和 trace 展示质量，并明确权限与失败边界。项目证据比“赛道热度”更能说明适配度。

## 练一练

### 高频考点题 1：Agent 工程师是算法岗吗

关于 Agent 工程师，下面说法更准确的是？

- A. 就是算法岗，必须会从头训练大模型
- B. 只有博士才能做
- C. 只是会写 Prompt 的岗位
- D. 有多种切入点，应用层偏工程

**答案：D。** 分应用层、框架层、RL 训练和微调、基础设施层几种切入点，难度和路径因团队而异。

### 高频考点题 2：后端转 Infra 层

若后端工程师希望把分布式和高并发经验用于服务容量、延迟和成本治理，最对应本文表中的哪个方向？

- A. RL 训练与微调
- B. 只能从 Prompt 写起
- C. 基础设施层
- D. 前端交互设计

**答案：C。** Infra 关心 Agent 在大规模生产环境下能不能跑、跑得稳不稳、成本多少。

### 高频考点题 3：应用层的核心任务

应用层 Agent 工程师的核心任务是？

- A. 从零开始预训练一个属于自己的大模型
- B. 维护 GPU 集群的硬件
- C. 设计新的神经网络结构
- D. 用现有模型和框架解决业务问题

**答案：D。** 这类岗位重视工程实现、产品判断和评估能力。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../interview/bytedance/base/bytedance-base-36.md)
- [字节 Agent 一面：会话记忆、并发更新与算法](../../interview/bytedance/base/bytedance-base-29.md)
- [字节全栈一面：RAG、Java 与线程池](../../interview/bytedance/base/bytedance-base-37.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../interview/bytedance/base/bytedance-base-48.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../interview/bytedance/base/bytedance-base-43.md)
- [京东 AI 应用开发日常实习二面：项目表达与产品场景](../../interview/jd/ai/jd-ai-7.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [字节 Agent 实习：推理、微调与工具编排](../../interview/bytedance/base/bytedance-base-51.md)
- [阿里淘天 Agent 算法一面：任务构造、轨迹与训练路线](../../interview/alibaba/ai/alibaba-ai-4.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../interview/vivo/ai/vivo-ai-1.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../interview/bytedance/base/bytedance-base-30.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../interview/huawei/ai/huawei-ai-5.md)
- [美团业务后台综合面：本体建模、Agent 评测与一致性](../../interview/meituan/ai/meituan-ai-13.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [GitHub Certified: Agentic AI Developer](https://learn.microsoft.com/en-us/credentials/certifications/agentic-ai-developer/)
- [A practical guide to building agents — OpenAI](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf)
- [Research — Anthropic](https://www.anthropic.com/research)
