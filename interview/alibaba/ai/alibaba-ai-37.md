## 面试记录与题序

阿里虎鲸文娱优酷 AI 应用开发工程师秋招二面，9 月 12 日。原文第一部分按 1.1 到 1.7 分组，每组重新编号。本页第 1 至 16 题按原序连排，第 17 至 19 题是候选人反问，附提问意图和参考思路。

问题按记录转述，短答为编辑整理，供练习时参考。

## 1.1 个人经历与项目概览

<details data-knowledge-key="agent-resume-interview">
<summary>（1）能简单介绍一下个人经历和目前的情况吗？</summary>
</details>
<p>先讲当前方向，再选一段与岗位有关的经验，说明自己负责什么、交付到哪一步。仍在验证的部分和已经完成的部分分开说。</p>

延伸阅读：[AI / Agent 岗位简历与面试](../../../knowledge/career/agent-resume-interview.md)。

<details data-knowledge-key="agent-project-requirements">
<summary>（2）介绍一下你负责的 Agent 项目。它实现了哪些功能？面向什么用户场景？是用户主动发起，还是系统自动发现风险后推送？</summary>
</details>
<p>沿一个实际用例讲清谁有需求、原来怎么处理、项目替他完成了哪一步。再分开说明谁发现问题、谁发起任务、谁接收结果。系统自动发现风险，也可能要等用户确认后才执行。</p>

延伸阅读：[从真实需求定义 Agent 项目](../../../knowledge/career/agent-project-requirements.md)。

## 1.2 业务与数据链路

<details data-binding-status="pending_missing_keyword">
<summary>（3）业务中常见的****（原文为 xxxx）有哪些？能结合具体场景介绍吗？</summary>
</details>
<p>原文关键字被遮蔽，无法确定要列举的业务对象。需要先确认对象和适用范围，再用一次真实场景说明怎么识别它，以及哪些相似情况应当排除。</p>

<details data-knowledge-key="data-contracts">
<summary>（4）整条链路的原始输入和重要中间数据有哪些？比如“快充快退”，怎么从数据层面定义和识别？</summary>
</details>
<p>先列出原始事件的来源、关联标识、时间和状态，再说明哪些字段由清洗、关联或聚合得到。“快充快退”需要业务先约定对象、事件配对、计时起点和例外。口径确定后，用阈值两侧、重复和乱序的记录检查识别结果。</p>

延伸阅读：[Data Contract 与上下游协作](../../../knowledge/data/pipeline/data-contracts.md)。

## 1.3 Agent 架构与自动化

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（5）针对自动化、交互式等场景，设计了哪些 Agent 内核或架构？分别用了 ReAct、Workflow 还是其他结构？</summary>
</details>
<p>先看下一步能不能事先列清。规则稳定的部分可以用工作流固定顺序，需要根据新观察选择行动的部分用受限的 ReAct 循环。也可以把模型判断放进工作流的某个节点，再由程序执行权限检查。还要用相同任务和预算比较工作流与受限循环的质量、尾延迟和成本，不能把自动化直接等同于多 Agent。</p>

延伸阅读：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（6）Workflow 是程序直接触发，还是封装成工具交给 Agent 调用？</summary>
</details>
<p>触发条件明确时，程序收到合格事件就能启动流程。要根据用户意图选择流程时，可以把它封装成工具，由模型提出请求。两种入口都要校验参数、权限和当前状态。</p>

<details data-knowledge-key="agent-event-driven">
<summary>（7）当前任务主要由数据或其他 Agent 自动驱动，还是由用户交互发起？</summary>
</details>
<p>看任务创建记录，区分用户提交、数据事件和上游 Agent 的结果。多个入口并存时，按统一时间段和任务标识去重后再比较占比，避免把重试和进度回调算成新任务。事件或上游 Agent 的输出只说明应考虑创建任务，不自动成为执行许可，运行时仍须核对授权和当前状态。</p>

延伸阅读：[事件驱动 Agent 与异步编排](../../../knowledge/llm/agent/agent-event-driven.md)。

<details data-knowledge-key="agent-human-in-loop">
<summary>（8）为什么现阶段仍需要较多人工交互？流程稳定后，是否应该进一步自动化？</summary>
</details>
<p>先把人工步骤分成补充信息、处理例外和批准高风险动作。输入稳定、结果可核验的低风险步骤，可以小范围试运行，比较错误率和人工耗时。涉及授权的动作仍然要按权限审批。</p>

延伸阅读：[Human-in-the-loop 审批与人工接管](../../../knowledge/llm/agent/agent-human-in-loop.md)。

## 1.4 性能与模型选型

<details data-knowledge-key="agent-timeout-budget">
<summary>（9）Agent 处理一次任务通常要多久，是分钟级还是小时级？</summary>
</details>
<p>先约定从提交到最终交付的时间范围，按任务类型看中位数和较慢那部分请求。把排队、模型、工具调用、重试和人工等待分开看，别拿首次响应当完成耗时。没有记录就不能确定量级。</p>

延伸阅读：[端到端超时预算与 Deadline 传播](../../../knowledge/llm/production/agent-timeout-budget.md)。

<details data-knowledge-key="llm-model-selection">
<summary>（10）当前使用的模型大致是什么能力级别？不同任务怎么选模型？</summary>
</details>
<p>先讲实际版本能处理哪些输入，能否稳定按约束调用工具。把分类和复杂推理分开测，用相同数据、工具和预算比较合格率、尾延迟和每个合格任务的成本。满足质量门槛后再考虑用更轻的模型。</p>

延伸阅读：[模型能力评估与选型](../../../knowledge/llm/basics/llm-model-selection.md)。

## 1.5 上下文管理

<details data-knowledge-key="prompt-context-compression">
<summary>（11）长会话用哪些上下文压缩策略？设计时重点考虑什么？</summary>
</details>
<p>先为当前指令、必要工具和输出留预算。近期变化保留原话，旧决定做带出处的摘要，大段工具结果按需回读。压缩后用同一任务继续执行，重点查否定条件、数字和未完成动作有没有丢。保留工具请求与结果的配对关系，压缩后不能把缺失回执理解成工具已经成功。</p>

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="prompt-context-compression">
<summary>（12）了解 Codex、DeepSeek 等通用 Agent 的上下文管理或压缩策略吗？要让对话近乎无限地继续，通常怎么管理上下文？</summary>
</details>
<p>具体产品要按版本区分可观察行为和内部实现。通用做法是把长期保存的记录、任务状态和本次模型输入分开，按预算放入近期消息、摘要和相关证据。对话可以持续，单次输入仍有上限，恢复时还要重新核对权限。</p>

## 1.6 优化指标与评测

<details data-knowledge-key="agent-project-evaluation">
<summary>（13）持续优化 Agent 时，主要关注哪些指标？</summary>
</details>
<p>先定义用户任务怎样才算成功，用同一批任务比较完成率和严重错误。再看每次合格交付的成本、延迟和人工修改量。越权等问题单列，不能让平均分把它掩盖。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)。

<details data-knowledge-key="agent-eval-framework">
<summary>（14）怎么自动评估 Agent 是否完整、正确地完成了任务？</summary>
</details>
<p>给每个任务规定初始状态、必做项和禁止动作。运行后直接查产物或业务状态，逐项验证，再检查轨迹有没有越权或重复写入。开放性内容用明确量表评分，并抽样让人复核。环境故障或缺少验收证据的样本单独记录，不算成功，也不能静默删除后再比较成功率。</p>

延伸阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

## 1.7 求职与职业选择

<details data-knowledge-key="agent-resume-interview">
<summary>（15）目前在原单位的转正情况怎么样？</summary>
</details>
<p>按实际进度说明哪些信息已经确认、哪些还在等通知。沟通意向和正式书面结果分开讲，时间没定就说明还没定。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（16）如果已经拿到转正意向，为什么还在看其他机会？</summary>
</details>
<p>先说明这个前提是否成立。再从实际择业标准里选最重要的一项，比如长期负责的技术方向，讲清还想了解哪些工作内容，以及这些信息怎样影响选择。</p>

## 第二部分 · 候选人反问（原记 1 至 3）

<details data-knowledge-key="agent-resume-interview">
<summary>（17）贵团队开展 Agent 相关业务多久了？</summary>
</details>
<p>这句反问想了解项目处于探索、试点还是持续运营阶段。听到时间后，可以结合实际用户和日常维护工作判断岗位重心。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（18）什么情况下需要自建垂类 Agent？和通用 Agent 加 Skill 或工具、基于 Codex 二次封装相比，怎么选？</summary>
</details>
<p>把三种方案放到同一组业务任务上，比较数据权限、流程约束和验收要求能否满足。只有通用方案留下的缺口值得长期维护成本，才考虑自建对应部分。也可以保留通用运行时，只补领域工具。</p>

<details data-knowledge-key="agent-learning-roadmap">
<summary>（19）如果继续做 Agent 开发，应该重点关注和提升哪些方面？</summary>
</details>
<p>可以根据岗位近期要交付的任务排优先级。比如任务经常在工具超时后重复执行，就从状态恢复、幂等和回归验证入手，做一个能复现故障、验证修复的小项目。</p>

延伸阅读：[从零到 Agent 工程师的学习路线](../../../knowledge/career/agent-learning-roadmap.md)。

## 环节说明

原记录明确提到没有手写题。
