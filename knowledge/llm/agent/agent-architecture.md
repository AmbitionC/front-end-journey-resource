企业知识助手查不到报销规定，又换了个词搜了一次。要判断它有没有自主选择下一步，先看第二次搜索是谁安排的。

## 一、先区分模型、工作流和智能体

如果代码写死「没命中就换成预设同义词再查一次」，即使第一步让模型提取关键词，整个流程仍按预先写好的分支走。换一种实现，让模型看完空结果，再从改写查询、查制度目录、请用户补充地区中选下一步，它才负责这一步的选路。两次运行可以留下完全相同的搜索记录。单步模型路由也可以属于预设工作流；要区分完整应用，还要观察谁控制多步反馈中的后续动作和终止建议，宿主仍负责权限、预算与验收。

| 概念 | 核心职责 | 路径是否预先确定 |
|---|---|---|
| 模型 | 根据输入生成预测、文本或动作建议 | 一次调用的输出可以被两种系统使用 |
| 工作流 | 按代码定义的步骤处理任务 | 分支和回路也可以事先写好 |
| LLM 智能体 | 由模型根据新观察选择后续行动 | 在程序允许的范围内动态选路 |

业务路径稳定时，可以先用工作流，把需要判断的部分交给模型，再用同一批任务比较成本和可靠性。[Anthropic：Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) 按流程和工具的使用由谁决定，区分预先编排的工作流与模型动态选路的智能体。

判断是否真的需要智能体，可以问：

1. 任务能否提前写成稳定流程？
2. 中间结果改变下一步时，用预先写好的分支够不够？
3. 是否需要在多个工具间动态选择？
4. 错误是否可检测、可回滚、可让人介入？
5. 动态性带来的收益是否大于成本与风险？

## 二、经典定义：智能体活在环境里

在经典人工智能中，能通过传感器感知环境、通过执行器作用于环境的系统就可以看作智能体。要评价行动是否合理，还要看根据已有信息和绩效标准，哪种选择的预期表现更好。《Artificial Intelligence: A Modern Approach》用 PEAS 描述任务环境，见 [AIMA 第 2 章：Intelligent Agents](https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf) 第 2.1 至 2.3 节。

所以，按当前感知匹配固定规则的吸尘器，也符合经典定义。上一节讨论的是 LLM 应用怎样分配决策权。面试时先说清你用的是哪种口径。

## 三、用 PEAS 把模糊需求变成系统边界

PEAS 包含四项：

- **P — Performance measure，绩效度量**：怎样算完成得好？
- **E — Environment，环境**：系统在哪些外部条件下运行？
- **A — Actuators，执行器**：系统能采取哪些行动？
- **S — Sensors，传感器**：系统能观察到什么？

以“企业知识助手”为例：

| PEAS | 设计内容 |
|---|---|
| P 绩效 | 答案正确、引用充分、不越权、延迟与成本可控 |
| E 环境 | 用户、知识库、权限系统、模型服务、网络与工单系统 |
| A 执行器 | 搜索、读取文档、创建草稿、发起审批、提交工单 |
| S 传感器 | 通过会话接口读问题和身份，通过检索接口收取片段或错误码，通过审批系统查看结果 |

回到报销规定。假设用户只想要有出处的答复，助手可以查阅制度和请求澄清，不必授予提交工单的权限。现在只改一个条件，检索从「查到现行条款」变成「无权读取」。绩效目标没变，能用的证据变了。此时应说明无法核实，不能把访问被拒写成「公司没有这项规定」。换成修改工单的任务，起草、发起审批、正式提交也得分开授权。发出了审批申请，还得读到审批结果才能决定能否继续。

<iframe
  src="/archify/agent-architecture.html"
  title="PEAS 与 Agent 环境闭环交互架构图"
></iframe>

*图：沿“环境 → 传感器 → 决策 → 行动门禁 → 执行器”阅读闭环，再查看状态、绩效与停止条件如何约束下一轮；也可以[单独打开交互图](https://www.agent-journey.cn/archify/agent-architecture.html)。*

读图时要抓住两条边界：

- 环境信息只能通过允许的传感器进入智能体。
- 智能体只能通过受控执行器改变环境。

模型“知道某件事”不等于系统有权读取它；模型“能生成一个动作”也不等于系统有权执行它。

## 四、Agent Loop 是怎样运行的

一个最小循环可以写成：

~~~text
观察 → 更新状态 → 选择行动 → 执行工具 → 读取结果 → 校验 → 继续或停止
~~~

### 1. 观察（Observe）

观察可以是用户输入、API 返回、文件内容、页面状态、错误信息或人工审批结果。进入上下文前应做权限检查、格式校验和必要压缩。

### 2. 决策（Decide）

模型结合指令、当前状态和可用工具，决定下一步是回答、调用工具、请求澄清、等待审批还是停止。生产系统更适合使用结构化工具调用，不应依赖正则从自由文本中猜动作。

### 3. 行动（Act）

执行器把结构化决策转为真实调用。这里必须重新校验工具名、参数、权限、幂等键、预算和超时。模型输出只是提议，不是授权。

### 4. 校验（Check）

系统读取 Observation，判断行动是否成功、任务是否完成、是否偏离目标，以及是否应重试、换策略或升级给人。

### 5. 停止（Stop）

停止条件应写进代码，而不是只写在 Prompt：

- 已获得满足验收标准的结果；
- 需要用户补充信息；
- 达到步骤、token、时间或费用上限；
- 工具连续失败；
- 即将执行高风险或不可逆操作；
- 安全策略拒绝继续。

OpenAI 的 agent 指南同样把循环与退出条件视为核心，并强调 guardrail 与人工审批可让运行暂停或停止。[OpenAI：A practical guide to building agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)

## 五、智能体内部有哪些模块

### 模型与指令

模型负责理解、选择和生成，但能力边界取决于任务。较强模型适合高歧义决策，较小模型可以处理分类、提取等稳定步骤。System Prompt 应描述角色、目标、禁止事项和工具语义，不应承担本可由代码保证的权限控制。

### 状态与记忆

**状态**是当前运行必须知道的信息，例如任务、已执行步骤、工具结果和剩余预算。

**记忆**是跨步骤或跨会话保留的信息。它可以分成：

- 工作记忆：当前轨迹中的必要上下文；
- 情景记忆：过去任务与结果；
- 语义记忆：可检索的知识；
- 用户偏好：经授权保存的稳定偏好。

记得更多不一定更聪明。无关历史会挤占上下文，过期记忆会造成错误，敏感信息还涉及保留期限和访问控制。

### 工具

工具是智能体与世界交互的接口。一个好工具应具备：

- 名称与用途明确；
- 参数 Schema 精确；
- 返回值紧凑，能区分已完成、失败和结果待核实；
- 错误码可行动；
- 权限范围最小；
- 写操作有防重和审计办法，无法撤销的操作在执行前确认；
- 文档包含正反例和边界。

Anthropic 的工程经验强调，Agent–Computer Interface 的质量与工具文档、测试同样关键，而不只是模型选择。[Anthropic：Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)

## 六、经典智能体类型如何理解

AIMA 第 2.4 节先区分四种基本程序，随后讨论如何让它们学习。前四项说的是当前怎样选动作，第五项说的是经验怎样改变以后的选择。

1. **简单反射型**：只根据当前观察匹配规则。
2. **基于模型的反射型**：用环境模型更新内部状态，再根据状态匹配规则。这里的「模型」也可以是设备如何移动、环境如何变化的规则。
3. **目标型**：根据目标比较可选行动。
4. **效用型**：在多个可行结果中权衡收益、风险与成本。
5. **学习型**：根据反馈改进策略或组件。只把这次搜索结果留在上下文里，还不能说明系统学会了更好的选路办法。

现代 LLM 智能体通常混合这些思想：模型做语义决策，代码规则做安全约束，状态机控制流程，评测和反馈推动后续优化。不要把它简单归为一种传统类型。

## 七、环境属性决定架构难度

设计时还要判断环境是否：

- **完全可观察 / 部分可观察**：是否能看到完成决策所需的全部信息？
- **确定性 / 随机性**：相同行动是否必然得到相同结果？
- **静态 / 动态**：决策期间环境会不会变化？
- **离散 / 连续**：状态与行动空间能否枚举？
- **单智能体 / 多智能体**：是否存在协作或竞争者？

网页操作、投资交易和真实机器人都属于动态、部分可观察且存在失败的环境，不能只靠“多循环几次”。需要刷新状态、处理并发、确认副作用，并设置更严格的人工门槛。

## 八、安全不是循环外的一圈装饰

至少需要四层控制：

1. **输入层**：身份、权限、敏感信息和提示注入检查。
2. **决策层**：只向模型暴露当前任务需要的工具和数据。
3. **执行层**：参数校验、限额、审批、幂等、沙箱和审计。
4. **结果层**：事实、引用、策略与副作用校验。

高风险工具应默认“提议—预览—批准—执行”，并向用户展示将要发生什么。OpenAI 的 guardrail 与 human review 文档也把自动校验与人工批准定义为互补控制。[OpenAI：Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)

## 常见误区

- **有 LLM 就叫智能体**：单次问答没有环境闭环。
- **步骤越多越智能**：更多循环也可能只是更多成本和失败机会。
- **把所有工具一次性暴露给模型**：扩大误调用和提示注入影响面。
- **把权限写在 Prompt 里**：模型不能替代服务端授权。
- **保存完整历史当记忆**：会引入噪声、隐私与过期信息。
- **只判断工具 HTTP 成功**：业务结果可能仍未达标。
- **没有停止预算**：智能体会重试、绕圈或持续消耗。

## 小结

智能体是一套围绕环境闭环运行的系统。PEAS 先定义目标、环境、可见信息和可执行动作；Agent Loop 再把观察、决策、行动、校验和停止串起来。LLM 提供灵活决策，但可靠性来自清晰工具、显式状态、代码级权限、停止条件、评测与人工控制。

## 练一练

### 高频考点题 1：工作流还是智能体

一个报销审核流程固定为「读取发票 → 校验金额 → 提交审批」，每一步顺序和工具都不会因为中间结果改变。下面哪种说法最合适？

- A. 用了大模型读发票，所以它就是智能体
- B. 路径固定，更适合做成工作流，模型只负责抽取
- C. 应该改成多智能体协作，每一步交给一个专门的 Agent 提高灵活性
- D. 只要循环次数足够多，它就会变成智能体

**答案：B。** 这里看模型能否根据观察选择下一项行动，还是代码规定了流程与分支。单看有没有模型、运行时分支或循环，都不能判定。路径稳定时可先选工作流，可靠性、成本和可测性还要在相同任务中比较。

### 高频考点题 2：PEAS 的执行器

用 PEAS 分析「企业知识助手」时，下面哪一项属于 A（Actuators，执行器）？

- A. 答案正确、引用充分、不越权
- B. 用户身份、文档片段、工具返回的错误码等运行时输入
- C. 用户、知识库、权限系统、模型服务
- D. 搜索、读取文档、创建草稿、提交工单

**答案：D。** 执行器是系统能采取的行动。A 是绩效度量，B 是传感器能观察到的信息，C 是环境。

### 高频考点题 3：停止条件放在哪里

关于 Agent Loop 的停止条件，下面哪种做法最可靠？

- A. 在 System Prompt 里写「任务完成后请停止」
- B. 在代码里设停止条件：达到验收标准、预算上限或连续失败
- C. 让模型自己判断什么时候结束，不设上限，避免任务做不完
- D. 只在工具报错时停止

**答案：B。** 提示词只能影响模型倾向，不能保证执行。停止条件要由代码兜底，否则智能体会重试、绕圈或持续消耗。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [字节 Agent 开发二面（2026 年 7 月）](../../../interview/bytedance/base/bytedance-base-7.md)
- [蚂蚁 Agent 一二面：Code Agent 与应用开发](../../../interview/antfin/ai/antfin-ai-2.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [阿里控股 Agent 开发一面：项目设计、Harness 与会话状态](../../../interview/alibaba/ai/alibaba-ai-34.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [大疆创新 AI Agent 开发面经：容错、Token 与后端基础](../../../interview/dji/ai/dji-ai-1.md)
- [小米秋招二面：Agent 项目说明与 TCP 状态](../../../interview/xiaomi/ai/xiaomi-ai-3.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../../interview/vivo/ai/vivo-ai-1.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../../interview/bytedance/base/bytedance-base-39.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [华为 AI 训推实习一面：模型评估、Agent 架构与记忆](../../../interview/huawei/ai/huawei-ai-3.md)
- [华为后训练与强化学习实习一面：分类模型、训练并行与排序](../../../interview/huawei/ai/huawei-ai-4.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../../interview/huawei/ai/huawei-ai-5.md)
- [快手 AI 应用开发一面：意图澄清、评测与 MCP 故障处理](../../../interview/kuaishou/ai/kuaishou-ai-3.md)
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
- [快手后端 AI 实习一面：Agent 与幻觉控制](../../../interview/kuaishou/ai/kuaishou-ai-17.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [腾讯游戏安全后台一面：进程、Agent 与请求路由](../../../interview/tencent/ai/tencent-ai-34.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [Russell & Norvig：Intelligent Agents](https://aima.cs.berkeley.edu/4th-ed/pdfs/newchap02.pdf)
- [Anthropic：Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Anthropic：Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [OpenAI：A practical guide to building agents](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/)
- [OpenAI：Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
