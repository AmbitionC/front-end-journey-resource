阿里国际大模型应用开发一面，原文记录了 16 项追问，涵盖 Agent 步骤恢复、MCP、RAG、上下文、记忆与评测，并有一道字母异位词分组。面试年份与日期未说明。下文短答为编辑整理的备考思路，不代表作者实际回答或项目实现；原文缺少条件或术语不明的项目明确保留待补。

<details data-binding-status="pending_semantic_verification"><summary>（1）实习拷打</summary><p>关联知识点待核实。</p></details>
<p>原文仅写实习被追问，未记具体问题与经历；此项仅保留背景，不补项目、职责或指标。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）项目中agent执行一个进程有哪几种方式？</summary><p>关联知识点待核实。</p></details>
<p>原文未说明“进程”指操作系统进程、任务流程还是其他机制，题意待补；暂不生成答案或关联知识。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）对于项目中具体一个例子拷打：可能出现什么回答，这种回答的原因，调用什么工具，会反馈什么信息，信息代表了什么，以及agent如何自我判断出现了这个问题？</summary><p>关联知识点待核实。</p></details>
<p>原文未给项目案例、输入输出、工具与判据，无法还原具体情境；保留追问，等待条件补全。</p>

<details data-knowledge-key="agent-run-loop"><summary>（4）agent执行step之后，问题没有解决怎么办？</summary></details>
<p>先核对这一 step 的结构化结果和目标验收条件，工具返回成功并不代表问题已经解决。把未解决原因分为参数错误、暂时故障、证据不足与路径失效，再分别修参、有界重试、补信息或重规划；有副作用且结果未知时先对账。若连续无新证据或预算耗尽，就保存已尝试路径与阻塞原因并停止或交接，不能无限循环。</p>

<details data-knowledge-key="mcp-protocol"><summary>（5）复杂场景下MCP协议应该怎么设计？</summary></details>
<p>先固定协议版本与业务边界，把能力拆成职责清晰的 tools、resources 或 prompts，并定义输入输出 Schema、稳定错误码和可验证的业务后置条件。复杂度由宿主治理：按调用者授权发现和执行、隔离各 Server 的超时与故障，对有副作用操作设计幂等、取消和结果未知时的查询恢复。再用允许、拒绝、参数错误、超时与版本兼容用例验收；“支持 MCP”本身不能证明业务正确或权限安全。</p>

<details data-knowledge-key="vector-db-selection"><summary>（6）RAG对于不同体量的知识库分别怎么处理，应该怎么选型设计？</summary></details>
<p>先把体量转换成向量数量与维度、增长/更新频率、过滤分布、峰值并发、召回和延迟目标，不能只按文档数给数据库排名。小规模先做精确检索基线；单机或既有数据库仍能满足目标时复用现有能力，瓶颈出现后再评估 ANN、分区或托管扩展。用同一真实查询与 ACL 比较召回、答案质量、P95 延迟、删除可见性和总成本，所有方案仍需可靠解析、切块、权限与增量更新。</p>

<details data-knowledge-key="context-engineering"><summary>（7）上下文窗口怎么设计，如何降低token，怎么评测设计的质量？</summary></details>
<p>先为指令、工具定义、当前状态、证据、近期对话和输出分别留预算，把长期历史与大工具结果留在可回读存储中。通过去重、按需加载、只暴露相关工具、带来源的摘要压缩降低 token，同时保留否定约束、未完成任务、精确字段和工具请求结果配对。固定任务集对比原始与候选策略，联合观察任务成功、事实/约束保真、引用回溯、输入输出 token、延迟和成本；更短但丢关键事实不算优化。</p>

<details data-knowledge-key="agent-planning"><summary>（8）agent流程中执行一个step又产生了新的问题怎么处理？</summary></details>
<p>先判断新问题是原任务的阻塞依赖、原动作造成的副作用，还是独立的新需求，并保存触发它的观察与当前状态。原范围内的依赖问题以新子任务和依赖边加入计划，只修改未完成部分；已发生的副作用需要明确对账或补偿，不能靠重写计划抹掉。新需求若改变目标或权限边界应交还确认，所有分支共享剩余预算并接受无进展终止。</p>

<details data-knowledge-key="agent-memory-summarization"><summary>（9）agent短期记忆如何转化为长期记忆？</summary></details>
<p>先从短期消息与工具证据中提取对后续会话仍有用的候选事实，保留主体、作用域、时间和来源，不把临时要求或推断升级为永久偏好。对照已有记忆做去重、冲突与替代判断，再由服务端核验来源、保存权限和基准版本，决定追加、替代或暂缓。长期保存后按当前任务和用户权限检索回窗口，并用错误持久化率、重复率、可追溯性与后续任务表现评估这条链路。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）对openclaw和龙虾有了解吗？说说你的理解</summary><p>关联知识点待核实。</p></details>
<p>原文未解释“龙虾”的指代，不能据此认定为某产品别名或构造比较；术语待补。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（11）如果用openclaw设计项目，可以改变增加哪些内容，是不是有必要？</summary></details>
<p>先明确项目用户、任务闭环、现有基线和验收标准，再对照所用 OpenClaw 版本已有的工具、技能与插件能力找实际缺口。若只是复用任务步骤，可先封装 Skill；确需新外部操作或运行能力时再评估受控工具/插件，并核配置、权限、加载和真实调用。是否值得增加记忆、检索或审批等能力，要用真实失败样本证明它改善成功率或用户成本，同时计入维护与安全代价；原帖没有项目细节，不能断言必须增加某个模块。</p>

<details data-knowledge-key="agent-skill-design"><summary>（12）skill，MCP，tools概念上有什么区别，实际应用有什么不同？</summary></details>
<p>Tool 是可执行的具体操作及其输入输出合同，MCP 是宿主发现并调用外部能力的交互协议，Skill 则封装一类任务的步骤、知识和按需资源。三者可以组合：Skill 指导先检索再核验，Agent 通过 MCP 接入的工具执行，也可以调用未经过 MCP 的本地工具。Skill 可以附带脚本，却不能自动授予权限；参数、授权、副作用与结果验收仍由执行层保证。</p>

<details data-knowledge-key="agent-feedback-loop"><summary>（13）skill和harness的自我迭代本质上是在执行什么事情？</summary></details>
<p>本质是把运行轨迹与失败反馈转成可重放案例，提出对任务说明、上下文、工具合同或控制流程的候选修改，再用独立任务与结果验证筛选版本。Skill 主要沉淀“这类任务怎么做”，Harness 还治理模型输入、工具调度、状态、预算、恢复与验收；改这些并不自动等于训练模型权重。改进集和留出集、被改系统和评分器应分开，比较成功率、安全、延迟与成本，通过后受控发布并保留回退。</p>

<details data-knowledge-key="agent-skill-design"><summary>（14）大模型如何理解一个skill的好与不好，skill该如何做评测？</summary></details>
<p>先把“好”写成外部可检查的标准：该触发时能触发、不该触发时不误用，加载后能按步骤产出正确结果并遵守权限与输出约束。固定真实任务、输入资料和运行配置，对比无 Skill、旧版与候选版，分别测触发 Precision/Recall、任务成功、输出验收、失败恢复、token、延迟与成本，补入边界和近似负例。模型可以依据 rubric 提供反馈，但自评不构成事实证明；可执行断言优先，开放质量用人工校准的 Judge，并在未参与本轮编写的样本上复核。</p>

<details data-knowledge-key="agent-evaluation"><summary>（15）agent的评测需要哪些测试集，需要评测哪些指标？</summary></details>
<p>测试集应覆盖代表性业务任务、历史失败、长尾与表述变化、信息不足/无解、工具超时或错误、权限拒绝、提示注入以及恢复场景，并把开发调参与最终留出分开。每条固定输入、初始环境、允许动作、成功属性和禁止副作用，同一任务多次运行并保留完整轨迹与环境终态。指标联合看任务成功、工具选择/参数/后置条件、事实与证据、约束违规、拒答/转人工、稳定性、延迟、成本和用户返工，按风险切片报告；不能只凭最终文本或一个总分。</p>

<details data-knowledge-key="algorithm-hash"><summary>（16）手撕：字母异位词分组</summary></details>
<p>用哈希表把规范化签名映射到原字符串列表：将每个字符串按字符排序，使用排序后的不可变序列作 key，相同签名就追加到同一组。排序保留每种字符的次数，因此签名相同当且仅当互为异位词；字符集合或字符编码和不能可靠代替它，空串与重复串也要保留。设字符串数 N、总长度 T、最长长度 L，平均哈希模型下排序方案时间上界为 O(N + T log(L + 1))、额外空间 O(N + T)；只有确认固定小写字母表时才改用 26 维计数签名，原帖未给这个条件。</p>

