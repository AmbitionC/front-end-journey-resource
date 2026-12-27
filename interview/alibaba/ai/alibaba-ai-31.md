## 面试记录与题序

淘天 AI 应用开发暑期实习二面，约一小时。原记 1 只说深入聊了实习，没有具体问句。页面第 1 至 25 题依次对应原题 2 至 26。召回率 75% 是提问中引用的数字，原记录未给出测量口径。

问题按记录转述，短答为编辑整理，供练习时参考。

## 实习中的检索评测 · 原题 2 至 5

<details data-knowledge-key="rag-evaluation">
<summary>（1）有没有统计召回的“准确率”之类的过程指标？</summary>
</details>
<p>先确认这里指精确率还是召回率。前 k 条里相关证据占多少是精确率，所有应找回的证据中有多少进入前 k 条是召回率。报告时还要说明标注单位和 k，最终答案对不对另算。</p>

延伸阅读：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-knowledge-key="rag-testing">
<summary>（2）评测机制是怎么搭的？评测集是怎么建的？</summary>
</details>
<p>从脱敏的真实问题里分层抽样，补上没答案、易混淆和权限受限的用例。每题标出可用证据、必要事实和判分规则，分开调试集与固定回归集。程序先检查硬条件，开放问题再按量表评分并抽样复核。</p>

延伸阅读：[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

<details data-knowledge-key="rag-evaluation">
<summary>（3）如果是人工标注，大概标了多少条？</summary>
</details>
<p>按标注记录报实际数量，先讲一条算一个问题，还是一次问题与片段的相关性判断。再说明去重后的问题数、各类样本占比和争议复核情况。没有记录就不估一个条数。如果要据此估计一个总体比例，还应说明允许误差及置信区间，高风险和长尾场景需单独覆盖。</p>

<details data-knowledge-key="rag-failure-debugging">
<summary>（4）你提到召回率是 75%，剩下的 25% 是什么原因？</summary>
</details>
<p>先核对这个比例的分母、截断位置和平均方式，不能直接说四分之一的问题完全没召回。对漏掉的证据逐条查，区分语料缺失、切块破坏信息、索引没更新、过滤错误和排名太靠后。固定其他条件一次改一处，看证据能不能回来。</p>

延伸阅读：[RAG 失败诊断：数据、召回、排序与生成](../../../knowledge/llm/rag/rag-failure-debugging.md)。

## 实习项目与编排 · 原题 6 至 12

<details data-knowledge-key="multi-agent">
<summary>（5）第二段实习里做过多 Agent 设计吗？单 Agent 和多 Agent 有什么差异？</summary>
</details>
<p>先据实说明自己参与到哪一层。单 Agent 可以同时调多个工具，但仍由一个决策循环推进任务。多个 Agent 可以各自观察和决策，隔离上下文，也要多处理信息传递、冲突和结果汇总。</p>

延伸阅读：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（6）调研时了解过哪些任务编排方式？</summary>
</details>
<p>按依赖关系看，前一步产生后一步的输入就串行，独立的分支可以并行再汇总。流程明确时用固定规则调度，下一步取决于语义判断时再交给模型选择。重试次数和停止条件由程序控制。</p>

延伸阅读：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（7）怎么理解 RAG 的原理？</summary>
</details>
<p>模型作答前先取回当前问题需要的外部证据。离线把文档切块、保留出处和权限并建索引，在线检索和重排后把相关片段放进请求。生成后要核对引用，资料不足时说明缺口。</p>

延伸阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-knowledge-key="prompt-template-design">
<summary>（8）你的 Prompt 模板怎么管理？</summary>
</details>
<p>把稳定指令、可变参数和外部文本分开存放。渲染前校验变量类型与必填项，渲染后检查消息角色、长度和输出要求。外部文本只当作数据，不能因为里面出现命令就给它权限。</p>

延伸阅读：[Prompt 模板、变量与复用设计](../../../knowledge/llm/prompt/prompt-template-design.md)。

<details data-knowledge-key="prompt-versioning">
<summary>（9）每次更新提示词，有版本的概念吗？</summary>
</details>
<p>每次会影响行为的修改都保留可追溯版本。一次请求同时记录模板、模型配置和工具定义的版本，出问题才能复现。改动先跑固定样本，发现退化可以切回上一版。检索和输出解析版本也要与模板一并记录，避免回归时只切模板却留下另一组行为变化。</p>

延伸阅读：[Prompt 版本管理与 A/B 测试](../../../knowledge/llm/prompt/prompt-versioning.md)。

<details data-knowledge-key="llm-model-selection">
<summary>（10）第一段实习里的自研模型，有没有和其他通用大模型比较过？</summary>
</details>
<p>做过就给出参与比较的具体版本，用同一批输入、工具和评分标准解释结果。除了正确率，还要看慢请求和每个合格任务的成本。只试过少量例子，就不能把体感当作全面比较。</p>

延伸阅读：[模型能力评估与选型](../../../knowledge/llm/basics/llm-model-selection.md)。

<details data-knowledge-key="agent-project-evaluation">
<summary>（11）最终衡量这个项目的结果时，用了什么指标？</summary>
</details>
<p>从业务目标倒推。比如希望减少人工处理，可以看无需返工且验收通过的任务占比，再比较人工耗时和总成本。把严重错误单列出来，不能只报模型离线得分。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)。

## 本地生活项目与工具 · 原题 13 至 18

<details data-knowledge-key="function-calling">
<summary>（12）本地生活项目是你自己做的吗？其中 Function Calling 的完整工作流是什么？</summary>
</details>
<p>先说清独立完成和复用的部分。应用把可用函数和参数要求交给模型，模型提出结构化调用。执行端核对参数、权限和业务条件后执行，再按调用标识返回结果，模型据此继续调用或作答。</p>

延伸阅读：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)。

<details data-knowledge-key="agent-parallel-tools">
<summary>（13）一次询问命中了两个函数，系统怎么调用？</summary>
</details>
<p>先分清两个都要用，还是它们都像是用户想要的那个。意图不明就先问清，两个都需要时再看依赖。比如先查门店编号再查该店库存要串行，两项独立只读查询可以限并发执行，最后按调用标识汇总。多调用的结果还要区分必需和可选项，按任务合同处理部分失败、取消或超时。</p>

延伸阅读：[并行工具调用与依赖调度](../../../knowledge/llm/agent/agent-parallel-tools.md)。

<details data-knowledge-key="agent-tool-design">
<summary>（14）定义了几个函数供模型调用？怎么设计的？</summary>
</details>
<p>数量按实际注册清单说清，还要区分总数和这次允许使用的数量。每个函数明确做什么、不做什么、参数和返回值怎么解释。涉及写入的函数还要定义授权、幂等和失败后的处理方式。</p>

延伸阅读：[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)。

<details data-knowledge-key="agent-tool-design">
<summary>（15）不同函数的描述会不会有歧义或冲突？</summary>
</details>
<p>会。比如“查订单”和“查物流”都提订单号，就要在描述里分清订单状态和运输进度。用容易混淆的问题测误选，确实重复的能力合并，无法判断时澄清。</p>

<details data-knowledge-key="agent-architecture">
<summary>（16）Function Calling 和 Agent 有什么区别？</summary>
</details>
<p>Function Calling 让模型能提出结构化调用，真正执行的是应用程序。Agent 还会围绕目标维护状态，根据调用结果决定下一步，并判断是否完成。固定流程里调用一次函数也能用 Function Calling。</p>

延伸阅读：[智能体定义、类型、PEAS 与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)。

<details data-knowledge-key="agent-architecture">
<summary>（17）如果把本地生活项目升级成 Agent 架构，还要做哪些事？</summary>
</details>
<p>先找出哪些任务确实需要根据中间结果改变行动。给这些任务加目标、可恢复状态和观察反馈，约束工具权限、次数和时间。最后按实际业务结果验收，不能只看模型说完成了。</p>

## AI 编程与系统设计 · 原题 19 至 26

<details data-knowledge-key="agent-coding">
<summary>（18）能举一个用 AI 编程工具完成的比较复杂的开发任务吗？</summary>
</details>
<p>选一次确实跨模块的改动，先交代需求和最容易改坏的接口。再讲给了工具哪些上下文，自己做了什么取舍，最后用一个原先失败、修改后通过的用例和相关回归结果说明交付质量。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="agent-coding">
<summary>（19）审查 AI 生成的代码，用的是开源框架还是其他方式？</summary>
</details>
<p>先说真实用过的工具及其覆盖范围。静态检查可以找类型或规则问题，行为变化要跑针对性测试，再由人核对代码差异、边界条件和权限。模型自己说没问题不能替代这些检查。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）用 AI 设计模块时，有用到什么设计模式吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从真实变化点说起。比如校验项需要按顺序组合、失败后停止，就可以用责任链，把每一步的通过和拒绝条件写清楚。仍要在提交时重查关键状态，不能只靠前面的校验。</p>

<details data-knowledge-key="multi-agent">
<summary>（21）单 Agent 和多 Agent 分别适合哪些场景？</summary>
</details>
<p>步骤紧密依赖、需要共享同一份状态时，单 Agent 更容易保持一致。多个方向各自要反复查证、上下文很长或权限不同，可以拆给多个 Agent，再由主任务按统一标准验收。要把分派和汇总的开销一起算进去。</p>

<details data-knowledge-key="llm-vision-app">
<summary>（22）电商商品需要按图片和文字分类，怎么设计自动分类系统？</summary>
</details>
<p>先定类目层级和多标签规则，分别建立只看标题和只看图片的基线，再试图文融合。输出要落在允许的类目里，图文冲突或信心不足的样本送人工复核。按类目看精确率、召回率和错分代价，避免大类掩盖小类。</p>

延伸阅读：[视觉理解与图像生成应用](../../../knowledge/llm/dev/llm-vision-app.md)。

<details data-knowledge-key="ai-rate-limiting">
<summary>（23）借鉴秒杀场景，怎么给 Agent 的大量接口调用限流？要控制成本，如何按模型差异化限流并切换轻量和重量模型？</summary>
</details>
<p>入口按租户和接口限制速率，下游分别限制并发和排队。不同模型单独设请求与 Token 配额，调用前预留费用，结束后按实际使用结算。简单任务先试合格的轻量模型，升级或重试仍受总费用和截止时间限制。费用预留和结算应使用幂等的调用标识，避免同一次重试被重复扣费或释放额度。</p>

延伸阅读：[AI 应用限流、配额与背压](../../../knowledge/llm/production/ai-rate-limiting.md)。

<details data-knowledge-key="db-transaction-lock">
<summary>（24）秒杀时用什么方案避免超卖？</summary>
</details>
<p>在数据库里把库存足够作为扣减条件，原子更新并检查影响行数。订单写入和扣库存放在同一事务里，用唯一业务标识防重复。库存不足就不建单，超时再来先查原订单。</p>

延伸阅读：[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-knowledge-key="agent-memory">
<summary>（25）怎么理解 Agent 的长期记忆和短期记忆？</summary>
</details>
<p>短期记忆让当前会话能接着做，包括近期消息、进度和工具结果。长期记忆保存经确认、可以跨会话使用的偏好和事实，读取时检查归属、权限和时效。单次任务的状态写进数据库也不自动变成长期记忆。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

## 补充阅读（按页面题号）

- 第 20 题的延伸阅读：[责任链与业务校验：顺序、短路和副作用](../../../knowledge/backend/framework/chain-of-responsibility-validation.md)。
