快手电商事业部·无线开发中心一面，原文记录面试月份为 2026 年 9 月，约 68 分钟，涉及 Agentic RAG、计算机基础、算法和 AI Coding。岗位全称与招聘类别未说明。下文短答为编辑整理的备考思路，不代表作者现场回答；现场编程任务缺完整题干，保留待补，不推测任务内容。

<details data-knowledge-key="agent-project-requirements"><summary>（1）最有难度的项目是什么？竞品分析面向产品还是技术调研？</summary></details>
<p>选一个真实负责的复杂项目，按业务目标、个人职责、关键难点、方案取舍和验证结果讲清。产品竞品分析看用户、场景与差异；技术调研看检索方案、架构、质量、成本与约束。先说明调研要支持哪个决策，再用相同数据和基线比较，不把团队成果全部算成个人贡献。</p>

<details data-knowledge-key="rag-pipeline"><summary>（2）详细介绍 RAG 的职责、分块、Embedding、混合检索、融合与生成链路</summary></details>
<p>先说明自己负责的模块，再串起离线与在线链路：解析清洗、按结构分块，生成 Embedding 并写入带权限及版本的索引；查询时做路由和权限过滤，稀疏与稠密召回后融合、重排和去重，装配有来源的上下文，最后生成并检查引用。每一步都要能定位输入、输出和失败原因。</p>

<details data-knowledge-key="rag-routing"><summary>（3）直出、普通 RAG、ReAct 三种任务如何分类和路由？为什么不都使用 Agent Loop？</summary></details>
<p>无外部事实需求且风险可控的任务可直出；需要一次可预期检索的用普通 RAG；需根据中间结果反复选择检索或工具的用 ReAct。权限先过滤，分类再结合意图、证据需求与验证过的阈值；不确定就回退或澄清。全用 Agent Loop 会增加延迟、成本和失败路径，迭代也要限制步数和工具权限。</p>

<details data-knowledge-key="rag-testing"><summary>（4）如何构建测试集及评估各模块、最终回答的效果？</summary></details>
<p>测试集覆盖真实高频、长尾、无答案、权限边界和对抗样例，标注证据、评分标准与知识快照，按来源或时间隔离留出集。先测解析、召回、融合及重排，再评最终答案的正确性、证据一致性、引用和拒答；同时看延迟、成本，并按场景分桶比较新旧版本。</p>

<details data-knowledge-key="rag-index-versioning"><summary>（5）知识不断增长时如何避免效果退化？</summary></details>
<p>把知识、解析、分块、Embedding 和索引配置一起版本化。新增或变更内容先经过质量与权限检查，在固定测试集和影子流量上看召回及回答指标；通过后切换索引别名并保留旧快照。指标退化时能按版本定位并回退，避免不断追加数据却无法复现效果变化。</p>

<details data-knowledge-key="agent-feedback-loop"><summary>（6）如何沉淀人工纠错经验，让 Agent 持续提高准确率？</summary></details>
<p>将纠错关联到原始问题、检索证据、输出和版本，先做用途检查与脱敏，区分事实错误、检索缺失和规则问题。人工确认后沉淀为可复现样例或候选规则，用独立留出集验证一次可归因的改动，再灰度上线并保留回退；用户一句反馈不能直接变成所有任务的全局规则。</p>

<details data-knowledge-key="os-process-thread"><summary>（7）进程、线程、协程的区别是什么？</summary></details>
<p>进程主要是资源隔离与地址空间的边界；同一进程的线程共享多数资源，各有执行状态与栈，可由操作系统调度；协程是语言或运行时组织的可挂起执行单元。以 asyncio 为例，单个事件循环协作调度任务，等待未完成操作时才让出执行权；协程本身不等于多核并行。</p>

<details data-knowledge-key="os-process-thread"><summary>（8）进程切换为什么成本更高？协程切换为什么更低？</summary></details>
<p>跨进程切换通常还涉及地址空间及工作集变化，可能影响 TLB 和缓存；同进程线程共享地址空间，协程在同线程运行时可只保存运行时所需状态，避免一次内核线程调度。但缓存、系统调用、运行时和负载都会影响开销，不能断言每次进程切换都清空 TLB，也不能把更轻量理解为永远更快。</p>

<details data-knowledge-key="tcp-handshake"><summary>（9）TCP 拥塞控制的作用和实现机制是什么？</summary></details>
<p>拥塞控制根据网络反馈限制发送，避免过量在途数据导致拥塞；流量控制则保护接收方，发送同时受 cwnd 与 rwnd 约束。经典 RFC 5681 路线包含慢启动、拥塞避免、快速重传与快速恢复，并在丢包或超时后减速。慢启动是每轮 RTT 近似倍增窗口，不能说每个 ACK 都翻倍；现代算法的具体策略可能不同。</p>

<details data-knowledge-key="algorithm-loop"><summary>（10）LeetCode 1143. 最长公共子序列：实现动态规划并解释状态转移</summary></details>
<p>设 dp[i][j] 为两个字符串前 i、前 j 个字符的 LCS 长度，空前缀为 0。末字符相同则 dp[i][j]=dp[i-1][j-1]+1，否则取 max(dp[i-1][j],dp[i][j-1])，按依赖顺序填表，答案为 dp[m][n]。时间 O(mn)，二维表空间 O(mn)；只求长度可滚动优化。子序列不要求连续，不要与最长公共子串混淆。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）使用自己熟悉的 Coding Agent 完成平台编程任务并提交（完整题干未录入）</summary><p>关联知识点待核实。</p></details>
<p>原帖仅记录使用熟悉的 Coding Agent 完成平台任务并提交，完整题干未录入；输入、输出、约束与验收条件均未知，待补原题后再讲解和绑定知识。</p>

<details data-knowledge-key="agent-skill-design"><summary>（12）日常使用过哪些 Skill？</summary></details>
<p>按自己实际使用过的 Skill 举例，说明触发场景、输入输出、关键步骤、脚本或参考资料、权限边界与验收方式，并给一次真实效果或失败。设计上把元信息、正文、按需资源分开加载，用正负例测试触发与误触发；不要把未使用过的 Skill 写成个人经历。</p>

<details data-knowledge-key="agent-skill-design"><summary>（13）对比 Superpowers 与自用方案设计 Skill</summary></details>
<p>先确认比较对象的实际版本和真实流程，再从触发描述、步骤分解、资源加载、执行权限、失败恢复、验证证据及维护成本比较。自用 Skill 要解决具体重复任务，并有清晰输入输出和可验证标准。原题未提供 Superpowers 的具体实现，不能据名称推断其功能或宣称优劣。</p>

<details data-knowledge-key="agent-coding"><summary>（14）如何完成方案之后的实现、验收？</summary></details>
<p>把确认的方案转成小步实现及明确的行为验收条件，记录工作区基线、相关代码与约束。完成后对具体产物运行静态检查、受影响测试和必要的集成验证，审查 diff，并交付实际命令、结果及未验证项。方案文档、模型自评或另一模型同意都不能代替实现和验收证据。</p>

<details data-knowledge-key="agent-skill-design"><summary>（15）怎样确保 Agent 严格遵循 SOP？仅写 Prompt 或 Skill 是否足够？</summary></details>
<p>Prompt 和 Skill 负责说明步骤，严格 SOP 还要由宿主检查状态、权限和输出契约。每一步明确前置条件、允许动作及产物，未满足就暂停或进入受控修复；验收记录绑定需求、产物和检查版本，相关输入变化后重新验证。外部动作结果未知先核对副作用，不能仅靠模型自称遵循流程。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（16）动态生成脚本与 LangGraph 等确定性编排的方案如何理解？</summary></details>
<p>动态脚本适合把不固定任务转成可执行操作，但生成内容需要结构化约束、审查或隔离、限时和副作用控制。确定性编排把步骤、分支与检查交给代码；如需模型灵活决策，可把它放在受控节点输出选择或参数，再由外层校验执行。两者可组合，预定控制路径不代表模型输出或外部业务结果恒定。</p>
