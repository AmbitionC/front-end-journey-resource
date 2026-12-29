### 小红书大模型平台全栈一面：写边界、Harness 与意图澄清

以下短答与教学示例由编辑补充，不代表原作者的现场回答、实际架构或实测结果。

标题注明小红书大模型平台、Agentic 全栈研发方向一面。正文明确面试日期为 2026 年 8 月 6 日，并自述一面后结束流程。以下只使用已见题目，招聘承诺和面试官观点不作企业官方事实。

按原帖23个面试官问组记录；24—27是反问和交流，不当新面试题。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

据真实经历和岗位方向说明职责及结果。

<details data-binding-status="pending_semantic_verification">
<summary>（2）在那边做的Agent主要解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>

讲真实用户痛点、任务目标、输入/输出与完成证据及本人职责，不代编实现。

<details data-binding-status="pending_semantic_verification">
<summary>（3）客服还是能帮研发解决问题？</summary>
<p>关联知识点待核实。</p>
</details>

区分答疑、检索和实际工具执行；能否完成研发动作取决于真实工具授权、状态、验收及用户目标，不据名称断定。

<details data-knowledge-key="agent-permission-model">
<summary>（4）写操作边界怎么划分？</summary>
</details>

按主体、资源、操作、环境及影响范围定义允许动作，由受信任执行层校验权限和参数。读取、可撤销写入与高影响写入可采用不同门槛；已授权范围内执行，超范围则阻断或取得相应授权。模型的判断与工具可见性都不能自行扩大权限。

教学例子：用户授权更新一份草稿，执行层应限定文档和可改字段；即使工具也能删除整份文档，Agent 也不能把它当作同一授权。审批、幂等与结果核验分别解决不同问题。

技术核对：[NIST SP 800-162：ABAC 属性与授权](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)。

知识导航：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（5）Harness层是什么，含哪些内容？</summary>
</details>

先画出模型决策、工具执行、状态保存与验证的边界，再说明谁持有上下文、预算、权限、失败恢复和终止条件。编排可以用代码或图表达依赖、分支与状态更新；Harness 的职责是让这些步骤可控、可观察、可验收，不是堆叠框架名。

教学例子：模型提出查日志，运行层先校验范围再调用工具，把结果写回当前任务状态，最后核验问题是否解决。查询接口成功只说明该步骤有结果，不能跳过目标验收就将整次排障标成功。

技术核对：[LangGraph：状态、节点和边](https://docs.langchain.com/oss/python/langgraph/graph-api)。

知识导航：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）重构编排层具体怎么编排？</summary>
<p>关联知识点待核实。</p>
</details>

明确步骤、依赖、状态和工具合同；确定性流程优先、有条件决策和可恢复检查点、失败重规划，原帖未公开真实架构。

<details data-binding-status="pending_semantic_verification">
<summary>（7）编排层架构。</summary>
<p>关联知识点待核实。</p>
</details>

根据实际图说明入口/状态存储、节点、边、调度和事件、权限与观察，避免只有模型/工具清单。

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎样保证意图分流清晰？</summary>
<p>关联知识点待核实。</p>
</details>

明确各类别语义、边界及相邻反例，权限过滤后多候选/澄清，验证混淆矩阵、漏选和端到端结果；类别不是授权。

<details data-knowledge-key="agent-intent-clarification">
<summary>（9）怎样知道Query模糊还是清晰？</summary>
</details>

检查目标、对象、约束和必填参数是否足以选择合法动作；区分一个请求包含多个任务，还是存在互相竞争的解释。规则、分类器与 LLM 都可以给候选，但候选分数不能替代授权。缺少会改变行动的条件时，提出能消除关键分叉的澄清问题。

教学例子：“处理这条记录”可能指查看、修改或删除。先询问期望动作，再校验目标记录和权限；无需让用户重写所有已知信息，也不能只因分类器高分就执行删除。

知识导航：[意图识别、澄清反问与对话路由](../../../knowledge/llm/agent/agent-intent-clarification.md)。

<details data-knowledge-key="agent-skill-design">
<summary>（10）Skill和Tool区别？</summary>
</details>

Tool 是执行操作的接口与合同，Skill 是一类任务的说明和可复用资源，可以指导使用多个工具。常见渐进式加载先让 Agent 了解名称和用途，匹配任务后再读正文，引用资料按需读取；具体加载由宿主实现，Skill 本身不能授予新的工具权限。

教学例子：报表 Skill 说明先查数据再核对口径，查询数据库是 Tool。未使用报表任务时无需加载全部说明；加载后也必须由执行层限制查询范围，不能因为 Skill 写了“可更新”就得到写权。

技术核对：[Agent Skills：渐进式披露](https://agentskills.io/specification#progressive-disclosure)。

知识导航：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Skill是知识库还是融入Agent，何时fetch？</summary>
<p>关联知识点待核实。</p>
</details>

Skill是可发现能力说明、步骤和资源，可引用知识库/工具；先借元信息筛选，确需时加载正文/引用资源，宿主控制访问并按实际版本实现。

<details data-binding-status="pending_semantic_verification">
<summary>（12）使用什么模型，怎样保证不同模型一致？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露模型；统一输入输出/工具合同、明确版本和结构校验，用同一代表样本测能力与失配，降级仅模型满足任务要求；不保证逐字结果相同。

<details data-binding-status="pending_semantic_verification">
<summary>（13）每日调用量？</summary>
<p>关联知识点待核实。</p>
</details>

据真实去重请求和统计窗口、重试/多模型调用区别说明；原帖未给实际值。

<details data-binding-status="pending_semantic_verification">
<summary>（14）5000—6000人、每日十几万请求如何扩容？</summary>
<p>关联知识点待核实。</p>
</details>

先换算平均负载，10万/天约1.16QPS只是示意，尖峰和并发/模型依赖才决定容量；测请求分布、服务时间和单实例P95/吞吐，横向扩展、队列和限流、热点缓存、状态隔离，容量以真实压测。

<details data-binding-status="pending_semantic_verification">
<summary>（15）SQLite为什么选型？</summary>
<p>关联知识点待核实。</p>
</details>

SQLite嵌入式无独立服务、事务及部署简单，适合本地/有限并发；多写竞争、跨机共享和高可用需评估，WAL可改善读写并发但仍单写者，原项目未给实际负载。

<details data-binding-status="pending_semantic_verification">
<summary>（16）参考LangGraph，图上点和边是什么？</summary>
<p>关联知识点待核实。</p>
</details>

节点表示可执行步骤和状态更新，边按依赖/条件选择下一节点；检查点保状态，动态计划与边必须验证权限、预算和停止。实际框架版本以真实源码。

<details data-binding-status="pending_semantic_verification">
<summary>（17）为什么自研不用开源框架？</summary>
<p>关联知识点待核实。</p>
</details>

基线满足需求则优先复用；自研只有在权限/状态、嵌入、性能或配置等明确差距和维护成本可衡量时合理。原帖无真实选型结论。

<details data-binding-status="pending_semantic_verification">
<summary>（18）Java8到17升级什么？</summary>
<p>关联知识点待核实。</p>
</details>

版本间包括模块系统、var、records、sealed类、switch表达式等语言/平台变化，GC和JVM行为/默认项也随版本改变；依赖、反射封装、JVM参数与回归需实测，不代表所有特性在17首次推出。

<details data-binding-status="pending_semantic_verification">
<summary>（19）HashMap结构？</summary>
<p>关联知识点待核实。</p>
</details>

常见JDK8数组加冲突链，长链且容量达条件可树化成红黑树；非线程安全，扩容由负载阈值等触发。

<details data-binding-status="pending_semantic_verification">
<summary>（20）MySQL B+树索引，和B树比较为何快？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB索引页多路分支减树高，B+树内部主要键/指针、叶存记录/索引项且适合连续范围访问；B树内部也可存数据，实际速度依布局、负载和缓存，不是绝对。

<details data-binding-status="pending_semantic_verification">
<summary>（21）联合索引什么时候用、注意什么？</summary>
<p>关联知识点待核实。</p>
</details>

按真实where/join/order与选择性安排列，复合顺序影响可用前缀和排序；范围后列仍可能索引条件下推或覆盖，不能简单说后列永远失效，执行计划核。

<details data-binding-status="pending_semantic_verification">
<summary>（22）明年毕业？考研吗？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实时间和计划回答，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（23）了解小红书以及这个岗位吗？</summary>
<p>关联知识点待核实。</p>
</details>

依据公开产品、岗位说明和本人体验解释兴趣，不能把单次交流推广企业政策。

## 其他环节

原文24–27为候选人反问/交流：岗位业务与转正描述、query切分、RAG落地及面试官建议。个人转述并不代表招聘官方承诺。

