## 小红书 · 实习项目与子图设计

这是一份小红书与百度的合并面经：第（1）至（16）题归小红书 Agent 开发实习生一面，第（17）至（28）题归百度，两段各有实习追问，按原记录的列题顺序展开。这两段不另作独立面经收录；原文只以“上周”回忆，没有具体面试日期。短答用于口述练习，并非现场作答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先用一句话说清自己的方向，再挑一个亲手做过的 Agent 任务，讲清它替谁解决了什么问题。最后指出自己负责的那一步，方便接着展开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）讲讲实习经历和项目背景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>从用户以前怎样做、哪里最费时间讲起，再沿一条实际请求说明项目改了哪个步骤。团队做的部分和自己接手的部分要分开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）自动切题 Agent 的七步 Pipeline 具体怎么走？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录没列出这七步。复盘时可以拿一份输入，按真实顺序讲每一步拿到什么、交出什么。比如遇到题目边界不清的情况，要说清哪一步能发现、接下来交给谁处理。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（4）LangGraph 里的三个子图 Agent 怎么传递数据？</summary>
</details>
<p>如果父图和子图用同一套状态键，子图可以直接读需要的字段，结束后返回更新。字段定义不同，就在调用前后做转换。父图维护版本化状态，大文件用受权限保护的引用传递。并行子图写同字段用 reducer 或冲突处理，避免一个结果盖掉另一个；跨进程还需序列化、幂等键和检查点。</p>

延伸阅读：[多 Agent 消息与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）为什么拆成三个子图？用一条 Pipeline 不行吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会看三个部分能不能各自验收和重试。比如只重做其中一段就能纠错，前面的合格结果还能复用，拆图才有实际收益。要是每一步都得顺着跑、改一处就要改三份接口，一条流程可能更合适。拆分还能隔离上下文和权限，却会增加通信、状态一致性与观测成本。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（6）Skills 里的知识怎样从使用经验中持续更新？</summary>
</details>
<p>先收集失败案例和人工修正，去掉敏感信息，从中整理出适用条件、操作步骤和反例。再拿另一批任务比较新旧版本，既看做对了多少，也看有没有用错场景。另用冻结任务集回放比较成功率、成本和回归，通过才灰度更新，旧版留着回退；运行时只加载相关 Skill。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（7）为什么用 Skills，不把规则直接加进 Prompt？</summary>
</details>
<p>每次都要遵守的简短要求，放进提示词很方便。只在特定任务才用到的一长套步骤和样例，做成 Skill 就能按需加载、单独更新和测试。调用工具的权限还得由执行环境检查。Skill 还可绑定脚本、工具约束和触发条件，独立版本化和测试。</p>

延伸阅读：[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）开发 Agent 用的是什么框架？用哪种语言？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说实际使用的框架、语言和版本，再说明哪些逻辑交给框架，哪些是自己写的。比如用了 LangGraph，可以接着讲状态怎样定义、节点函数怎么接入。只凭框架名还不能确定开发语言。</p>

## 小红书 · MySQL

<details data-knowledge-key="mysql-index">
<summary>（9）MySQL 索引底层是什么数据结构？有哪几种？</summary>
</details>
<p>要看存储引擎和用途。InnoDB 的普通有序索引可以按 B+ 树来讲，既能按键查，也能按范围扫。哈希索引适合等值查找，要看引擎是否支持。按词查文档时，还可以用 InnoDB 全文索引的倒排结构，从词找到包含它的文档。</p>

<details data-knowledge-key="mysql-index">
<summary>（10）MySQL 的 B+ 树索引有什么特点？</summary>
</details>
<p>以 InnoDB 为例，内部页靠键和指针找下一页，叶页按键有序连接，范围查询找到起点后可以顺着扫。聚簇索引叶页放行记录，二级索引叶页带聚簇键，缺少要查的列时还得回表。</p>

延伸阅读：[MySQL 索引](../../../knowledge/backend/database/mysql-index.md)

<details data-knowledge-key="mysql-index">
<summary>（11）B+ 树和 B 树有什么区别？</summary>
</details>
<p>常见的 B 树模型允许内部节点也存记录或记录引用，点查可能中途命中。B+ 树把记录入口集中在叶子，页大小和键宽相同时，内部页通常能放更多导航项，沿叶子扫区间也方便。B 树同样能做范围查询。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（12）平时什么场景会用 MySQL 的乐观锁和悲观锁？能举个例子吗？</summary>
</details>
<p>比如两个人偶尔同时改资料，可以带旧版本号更新并递增版本，没改到就重读再处理。要是多人争同一件库存，扣减前还得做几项判断，可以在短事务里用 FOR UPDATE 锁住目标记录，核对后再扣减，记得处理等待和死锁。</p>

延伸阅读：[事务与锁](../../../knowledge/backend/database/db-transaction-lock.md)

<details data-knowledge-key="db-transaction-lock">
<summary>（13）一般什么时候加表锁，什么时候加行锁？</summary>
</details>
<p>确实要独占整张表时，可以显式申请表级写锁。InnoDB 按主键等值更新一条已有记录时，通常锁住对应的索引记录，同时拿表级意向锁。扫描范围大可能锁住很多记录，甚至锁住间隙，也不能据此断定自动升成了表锁。</p>

## 小红书 · AI Coding 与手写

<details data-knowledge-key="agent-coding">
<summary>（14）平时用哪些 AI Coding 工具？使用 Claude 有什么习惯？</summary>
</details>
<p>先说明实际用过的工具和用途。用 Claude 辅助排错时，可以只给脱敏后的报错和相关代码，让它先解释调用路径、提出验证办法。核对方向后再允许改动，用过哪些功能就讲到哪一步。</p>

<details data-knowledge-key="agent-coding">
<summary>（15）能总结一套 AI Coding 的使用经验吗？</summary>
</details>
<p>我会先写清验收条件，让旧代码在一个能复现问题的测试上失败。改动尽量小，一次只验证一个猜想。最后看代码差异，确认原来失败的用例通过了，旁边原本正常的功能也还能用。还需核对类型检查、依赖和权限，有效经验沉淀为仓库规则或 Skill；不能改测试来证明自己正确。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）手写最长递增子序列。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认要长度还是序列本身。如果按严格递增求长度，就为每种长度保留最小结尾，读到一个数时二分找第一个大于等于它的结尾去替换，找不到就追加。时间是 O(n log n)，空数组返回 0。要还原序列，还得保存下标和前驱。基础动态规划定义 dp[i] 为以第 i 项结尾的最长递增子序列，枚举前驱耗时 O(n²)，作为二分法的对照。</p>

## 百度 · 实习与业务场景

<details data-binding-status="pending_semantic_verification">
<summary>（17）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>这次可以从最近一段实习切入。先说参与的业务，再挑一个直接负责的改动，说明自己作了什么决定、拿什么证据检查效果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）聊聊上一段实习，为什么没转正？后续秋招怎么安排？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先交代当时有没有转正流程、自己是否参加，以及实际收到过什么反馈。原因没确认就坦白说还不清楚。秋招再讲目前确定的方向和时间安排，把计划和已经发生的事分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）科大讯飞实习项目面向什么业务，给谁用？是内部工具还是外部产品，解决了什么痛点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从实际使用者的一项日常任务讲起，说清谁发起、谁操作、谁看结果。再说明工具开放给谁，举一个改造前容易卡住的步骤，讲项目怎样解决、用什么办法确认有效。</p>

## 百度 · 子图、产物与路由

<details data-binding-status="pending_semantic_verification">
<summary>（20）这个 AI Agent 的子图里有多少个节点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以对照实际图定义数业务节点，先约定起止标记和嵌套子图怎么算。同一个节点循环跑了三次，定义上仍然只有一个节点。记录没给出具体数量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）为什么结合 LangGraph 和子 Agent？单个大 Agent 或纯脚本能做吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果任务有条件分支、需要暂停再恢复，图可以把状态和下一步写清楚。不同环节需要的工具和上下文差别很大时，再考虑拆给子 Agent。简单判断一个 Agent 就够，步骤和规则都固定时，脚本更容易测。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（22）AI 节点之间的输入输出怎么对接？</summary>
</details>
<p>先让下游说清必需字段、类型和版本，再让上游按约定返回。比如下游要读文件，可以传文件标识和版本，让接收方校验后再打开。缺了必需项就退回，别让下游猜一个值继续走。版本化 Schema 还可记录任务 ID、预算、结果证据、状态码、可重试性与副作用摘要。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（23）上下文和数据具体怎么传？</summary>
</details>
<p>我会按任务保存一份状态，每个节点只读当前步骤需要的字段，把新增结果写回。大文件只传有权限读取的引用，跨任务不能混用。并行分支先各自留结果，再按约定合并。</p>

<details data-knowledge-key="agent-tool-result-validation">
<summary>（24）Skill 给下游生成的文本或文件不符合预期，比如出现幻觉、写错路径，怎么办？</summary>
</details>
<p>文本里的关键结论要能回到原始材料核对。文件则要解析实际路径，确认在允许的目录内，再核对文件内容和版本。任一项不对就先拦住交付，缺证据时补证据，有疑问的交给人复核。</p>

延伸阅读：[工具结果校验](../../../knowledge/llm/agent/agent-tool-result-validation.md)

<details data-knowledge-key="agent-failure-recovery">
<summary>（25）子图 Agent 跑偏了怎么办？这个节点会重跑吗？</summary>
</details>
<p>先停下依赖错误结果的步骤，查目标、输入和工具返回值。目标错了就修正目标，从最近可信的检查点重做受影响的部分。旧结果及依赖产物先标失效，恢复可能再次运行检查点后的模型和工具，不保证外部动作恰好一次。超时先确认上次有没有写入，只对暂时故障且能安全重复的动作在总预算内退避、限次重试。</p>

延伸阅读：[Agent 失败恢复](../../../knowledge/llm/production/agent-failure-recovery.md)

<details data-binding-status="pending_semantic_verification">
<summary>（26）你这个“人工移除出图”的行为是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认这里的“出图”指什么，要移除的是哪个对象。对象明确后，再说明谁能操作、操作后哪些结果要失效，以及下游怎样知道该用哪个版本。记录没有交代实际操作步骤。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）在 LangGraph 上层做过路由决策吗？比如让 AI 判断接下来走哪个节点、跳到哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明项目里做过哪一部分。需要模型判断时，可以让程序按当前状态和权限列出可走的节点，模型从中提议下一步，执行前再检查一次。选项不合法或信息不足时先停下澄清。高风险或确定性分支用规则，模型输出应结构化。记录路由候选与真实结果，用混淆矩阵和任务成功率评估。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）调研过哪些其他 AI 框架？哪一种可能更适合这种长链路场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>只列实际比较过的框架。要是链路经常中断、要人审批后继续，我会优先试支持检查点和恢复的方案，比如 LangGraph。用同一条任务中途打断再恢复，看会不会漏步骤、重复写入，以及排错能否定位到节点。</p>

## 按题号查阅的补充资料

第 3 题　[Agent 状态机](../../../knowledge/llm/agent/agent-state-machine.md)
