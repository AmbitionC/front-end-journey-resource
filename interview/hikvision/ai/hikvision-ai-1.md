问题选自作者自述的海康威视AI Agent开发一面记录。以下短答用于备面讲解，不代表作者当场作答。页面发表于2026-10-15，未披露面试绝对日期；出行情境不作为具体部门证据。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍并介绍QwenPaw私人助理项目。</summary>
<p>关联知识点待核实。</p>
</details>

按真实背景、功能边界、本人职责和验证说明，原帖未披露项目实现。

<details data-knowledge-key="agent-run-loop">
<summary>（2）Agent从用户输入到输出的完整任务流程？</summary>
</details>

先把用户目标、约束和当前状态整理成可检查的任务，再循环决策、校验工具输入、执行和吸收结果。完成条件来自用户目标与业务后置状态，另设失败、无进展、超预算和转人工出口；模型说“完成了”或某次工具返回成功，都不能单独证明目标实现。

<details data-knowledge-key="context-engineering">
<summary>（3）接收输入后如何构造上下文？</summary>
</details>

区分稳定指令、用户目标、近期对话、结构化任务状态、工具描述和带来源的观测。工具结果应标明调用ID、状态、时间及可信边界，放入宿主支持的工具消息或观测结构；无关大结果按需提取，外部文本不能借“工具结果”身份覆盖系统规则。具体消息顺序以实际接口合同为准。

<details data-binding-status="pending_semantic_verification">
<summary>（4）意图判断，何时调用工具、谁决策？</summary>
<p>关联知识点待核实。</p>
</details>

可信规则可固定路由，模型提出语义意图/动作候选，低置信澄清；工具权限、参数和业务条件由宿主校验，不由模型意图赋权。

<details data-knowledge-key="agent-tool-design">
<summary>（5）工具参数怎样生成，结构化输出/格式错了怎么办？</summary>
</details>

模型可提出工具及参数，运行时负责工具白名单、Schema、业务规则与权限校验。结构错误返回明确字段错误，让模型在有限预算内修正；语义不完整时先澄清，不能用合法JSON掩盖错误目的地、越权或缺失确认。固定流程也可由代码直接决定节点，未必每一步都交给模型。

<details data-knowledge-key="agent-timeout-budget">
<summary>（6）工具执行失败，重试策略及次数？</summary>
</details>

区分可重试的暂时错误、应修参的错误、权限拒绝和执行结果未知。让排队、调用、退避和重试共同消耗剩余deadline，有限次重试并加入退避与抖动；状态未知先查账。用户赶时间时可先给已核实的阶段结果或提供降级选项，不能无条件提高重试次数，也不能声称未执行的动作已经成功。

<details data-binding-status="pending_semantic_verification">
<summary>（7）工具结果注入上下文何处、为什么？</summary>
<p>关联知识点待核实。</p>
</details>

按实际provider的tool响应消息合同及call_id关联保存可信结果，内容标为数据，保来源/时间和错误状态；对模型按需提供必要片段，不把工具文字提升成系统指令。

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎么判断任务完成，终止条件和制定者？</summary>
<p>关联知识点待核实。</p>
</details>

用户目标与业务后置事实确定验收，运行时验证结果/不变量；另外设定时间、费用和进展停止，预算耗尽不得冒称完成。

<details data-binding-status="pending_semantic_verification">
<summary>（9）未完成如何继续规划，模型还是代码？</summary>
<p>关联知识点待核实。</p>
</details>

模型可提候选计划，但代码验证依赖、权限、预算和状态，按实际结果仅重规划未完成部分；确定性步骤由代码，不让已提交副作用盲重做。

<details data-binding-status="pending_semantic_verification">
<summary>（10）最终结果怎样格式化和安全检查，有敏感词过滤？</summary>
<p>关联知识点待核实。</p>
</details>

结构化合同和来源核验、数据/输出权限、个人信息最小化及业务风险规则。敏感词可作为线索，但需实际语义和受信任策略，不仅靠正则或模型自评。

<details data-binding-status="pending_semantic_verification">
<summary>（11）用户赶时间怎样快速回应/降级？</summary>
<p>关联知识点待核实。</p>
</details>

明确紧急目标与可接受结果，压缩非必要步骤、并行独立查询、优先合规快路径；服务异常有界降级，不能隐藏不完整或绕过授权。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（12）用户让叫车去机场，需哪些工具和编排？</summary>
</details>

先澄清起终点、时间与预算；互不依赖的天气、路况等查询可受控并行，依赖前一步结果的询价或下单按顺序执行。用户改需求时使旧计划失效，重新核对已发生的外部动作；已下单的动作要走业务允许的取消或补偿，不能靠撤回一条内存状态当作真实回滚。

<details data-binding-status="pending_semantic_verification">
<summary>（13）工具先后、依赖关系如何处理？</summary>
<p>关联知识点待核实。</p>
</details>

先地点/身份及用户授权、路线和时间查询；候选报价与条件确认后才发叫车请求，查询可并行但预订依赖确认及防重；调用ID与状态版本保存，不代用户做未授权交易。

<details data-binding-status="pending_semantic_verification">
<summary>（14）高峰期车辆紧张怎么沟通/话术？</summary>
<p>关联知识点待核实。</p>
</details>

先报告真实可用性和不确定等待，给经验证替代方案、时间与成本差异，允许取消/换方案；绝不承诺未确认车辆或虚构预计抵达。

<details data-knowledge-key="agent-human-in-loop">
<summary>（15）兜底和人工介入，何时转人工？</summary>
</details>

先说明已核实的供给、等待时间及不确定性，提供改时间、车型或出行方式等可执行选项。对高风险决定、连续失败、用户明确要求或能力边界外的任务转人工，携带当前状态、已尝试动作和待决问题；不能把“已经发通知”当作人工已接手。

<details data-knowledge-key="agent-feedback-loop">
<summary>（16）出行Agent质量除准确率还看什么？</summary>
</details>

按任务定义成功条件，观察完成率、端到端时延、取消与失败率、人工介入率、费用和用户反馈，并按场景切分。用真实失败形成脱敏回归集，比较候选变更对质量、成本和安全的共同影响；指标口径、样本量与业务目标要写清，不能捏造作者系统的提升百分比。

<details data-binding-status="pending_semantic_verification">
<summary>（17）结合天气、路况、预算设计行程规划Agent？</summary>
<p>关联知识点待核实。</p>
</details>

先明确用户时间/地点/预算及约束，取得可信实时信息与时间戳，计算路线/交通候选并验证可达性，成本比较，未完成/数据缺口说明；购买动作需许可并检查请求状态。

<details data-binding-status="pending_semantic_verification">
<summary>（18）多轮中需求改变，如何处理与计划回滚？</summary>
<p>关联知识点待核实。</p>
</details>

新请求产生状态版本，取消/重算未执行节点，已提交订单或外部动作不逻辑删除，按业务允许的取消/改签或人工处理并保权威回执，避免旧计划迟到覆盖。

<details data-knowledge-key="prompt-context-compression">
<summary>（19）上下文无限增长，怎么压缩、压缩多少？</summary>
</details>

优先保存目标、否定条件、预算、关键事实、出处及未完成状态，将冗长记录转成可回查索引和结构化摘要。用原文对照检查事实遗漏，再比较压缩前后同批任务的完成率、约束违反和错误动作；压缩比例由数据和预算实测，不能用字数变少证明信息保真。

<details data-binding-status="pending_semantic_verification">
<summary>（20）记忆压缩丢信息，怎样量化损失？</summary>
<p>关联知识点待核实。</p>
</details>

固定原始输入，测目标/约束/实体数值/来源及已提交动作保留率、继续任务正确率、拒答和耗时Token，抽样核失败；不能只看压缩比或同模型评分。

<details data-knowledge-key="agent-subagents">
<summary>（21）多Agent状态同步，共享状态机？</summary>
</details>

为子任务约定输入、输出、状态版本与证据，由明确的写入者提交共享状态，避免并发覆盖。主Agent应检查输出结构、证据与后置条件，处理矛盾、失败和重复执行；必要时重查或交人工，不能因为另一个模型也同意，就把未经核实的结果当事实。

<details data-binding-status="pending_semantic_verification">
<summary>（22）子Agent返回错，主Agent怎么发现纠正？</summary>
<p>关联知识点待核实。</p>
</details>

任务ID/版本核对、结构和必要证据验证，确定性不变量及独立结果对照；隔离失败分支，有界重试/重规划或人工验证，不使错误写入共享权威状态。

<details data-knowledge-key="ai-observability">
<summary>（23）链路追踪、可观测性，Trace记录哪些字段？</summary>
</details>

用一次任务的trace关联检索、模型调用和工具等span，记录父子关系、时间、版本、状态、错误、重试、token与成本，并对输入输出脱敏。先从失败步骤和耗时分布定位，再比对状态与依赖服务；工具调用应作为相应操作span，不能把所有操作都记成模型生成，也不能把Trace本身等同根span。

<details data-binding-status="pending_semantic_verification">
<summary>（24）线上故障先看什么，怎样定位环节？</summary>
<p>关联知识点待核实。</p>
</details>

先确认影响范围、版本、时间及真实目标SLO；沿同一Trace排队、模型及工具观察分段，核异常首因、资源饱和和失败样本，隔离重放而非重复真实请求。

<details data-binding-status="pending_semantic_verification">
<summary>（25）外部服务超时如何重试，会重复操作吗？</summary>
<p>关联知识点待核实。</p>
</details>

只读瞬时错误有界退避；有副作用请求超时先按稳定ID查原结果，未知不可直接换key重做，明确预算和终止。

<details data-knowledge-key="agent-idempotency">
<summary>（26）重试重复操作，幂等键怎样设计？</summary>
</details>

给同一业务意图使用稳定键，并把用户或租户、操作类型、关键业务对象与有效期纳入边界；保存请求指纹与状态，重复请求返回已有结果或查询处理中状态。键的检查与副作用提交需要一致性保障，不能每次重试生成新键，也不能只在内存做一次“查了没有再写”。

<details data-knowledge-key="llm-cost-optimize">
<summary>（27）如何控制Token成本，有哪些手段、节约多少？</summary>
</details>

先按任务和调用环节统计输入输出token、重试、模型与实际计费，再比较上下文裁剪、缓存、按需检索、路由或减少空转的效果。用同一评估集同时报告完成率、时延和单任务成本，缓存还需考虑失效与权限；原帖没有披露节省数字，因此不代作者填写收益。

<details data-binding-status="pending_semantic_verification">
<summary>（28）多轮对话状态管理怎样做，存哪里？</summary>
<p>关联知识点待核实。</p>
</details>

持久记录任务ID、状态版本、当前步骤及已提交副作用；短期工作视图按任务载入，协调存储原子更新/检查点，外部事实另核权威。原帖无实际存储配置。

<details data-knowledge-key="agent-memory">
<summary>（29）QwenPaw里长期记忆怎样做，存什么？</summary>
</details>

会话状态保存当前任务阶段、约束及待办，长期记忆保存经确认且可复用的事实或偏好。记录来源、时间、适用用户与置信度，提供更新、过期和删除机制；模型抽取只是候选，不能把一次临时指令固化为永久偏好，也不能把私有记忆跨用户检索。

<details data-binding-status="pending_semantic_verification">
<summary>（30）怎样抽取用户偏好、判定值得存与决策者？</summary>
<p>关联知识点待核实。</p>
</details>

模型可提出有用偏好候选，可信运行时按用户明确授权、真实来源、稳定性、敏感性/用途、冲突和有效期审核，允许纠正/删除；临时要求不自动固化。

<details data-knowledge-key="algorithm-hash">
<summary>（31）手撕｜给定数组求最长连续子数组和为k。</summary>
</details>

用前缀和与“某个前缀和最早出现的位置”哈希表：若当前前缀和为s，之前出现过s−k，则两位置之间的和为k，更新最大长度；相同前缀和只保留最早位置，并初始化前缀和0在下标−1。平均时间O(n)、额外空间O(n)，支持负数；原题未限定全为正数，不能直接套正数滑动窗口。

## 其他环节

候选人反问团队出行方向；个人感受非技术事实。

