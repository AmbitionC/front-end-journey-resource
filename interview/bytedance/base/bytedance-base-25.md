## 面试记录与题序

字节跳动 AI 算力基础设施方向，AI Agent 研发工程师，27 届秋招，2026 年 9 月 17 日。记录未注明轮次。原文按章节列问，每节都没有单独题号，本页按出现顺序连续编号，短答为编辑整理。自我介绍和实习项目深挖没有展开。

## 原文第一节 · Agent Infra 与 Runtime

<details data-knowledge-key="agent-run-loop">
<summary>（1）什么是 Agent Loop？</summary>
</details>
<p>模型根据目标和已有结果决定下一步，程序检查并执行动作，再把观察结果交回模型。反复执行到任务通过验收，或者遇到失败、预算耗尽等停止条件。</p>

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（2）构造 Agent Loop 主要需要哪些模块？</summary>
</details>
<p>需要保存任务状态、组装上下文、调用模型，再由执行器校验工具参数和权限。工具结果按调用标识写回状态，控制器负责决定继续、暂停还是结束。</p>

延伸阅读：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)、[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（3）Agent Harness 最重要的是解决什么问题？</summary>
</details>
<p>关键是让模型提出的动作在可控范围内完成任务。拿写文件来说，程序要限制可写路径，记录改动，检查结果，失败时能停下或恢复。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（4）了解哪些 Agent 开发框架？</summary>
</details>
<p>可以从 LangChain 和 LangGraph 讲起。前者提供模型、工具和现成的 Agent 组件，后者可以把执行过程表示成带状态的图。再用自己试过的任务说明用到了哪一层。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（5）LangChain 和 LangGraph 有什么区别和关联？</summary>
</details>
<p>LangChain 的高层 Agent 接口可以建立在 LangGraph 的运行能力上。要快速接入模型和工具，可以先用高层接口。需要自己控制分支、审批和断点恢复时，可以直接定义图和检查点。</p>

延伸阅读：[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)、[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（6）使用 LangChain 构建 Agent，主要有哪些模块？</summary>
</details>
<p>通常要配置对话模型、指令、工具及其参数定义，再把它们接到管理消息和执行循环的 Agent 上。按任务需要加中间件处理权限、重试和调用记录，有跨轮恢复需求再配持久化。</p>

<details data-knowledge-key="agent-memory">
<summary>（7）Agent Memory 通常怎么分类？</summary>
</details>
<p>按作用范围，可以分当前会话的短期状态和跨会话复用的长期记忆。前者存目标、近期消息和工具结果，后者存经确认的偏好或事实，读取时还要查权限和时效。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)、[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-knowledge-key="mcp-protocol">
<summary>（8）对 MCP 了解多少？</summary>
</details>
<p>宿主通过 MCP 客户端连接服务端，按双方支持的协议版本发现工具、读取参数说明并发起调用。服务端还可以提供资源和提示模板。</p>

延伸阅读：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-knowledge-key="mcp-protocol">
<summary>（9）MCP 主要解决什么问题？</summary>
</details>
<p>它把能力发现、调用和结果传递约定下来，减少每个应用给每个外部服务单独写适配的成本。能发现工具并不代表当前用户有权执行。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（10）了解 Skill 吗？</summary>
</details>
<p>Skill 可以把某类任务的适用条件、操作步骤、脚本和参考材料放在一起。先依据描述决定是否加载，再按需读细节，执行脚本仍要受运行环境的权限限制。</p>

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）对 E2B 了解多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>E2B 可为程序提供隔离的执行环境。比如让 Agent 在沙箱中运行生成的代码，取回标准输出、错误和退出状态。仍要限制网络、凭据、运行时间和资源用量。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（12）用过 E2B SDK 或类似的沙箱方案吗？</summary>
</details>
<p>有接入经验就讲清怎么创建环境、传入文件、执行命令和销毁环境。再讲一次超时后怎样确认任务真的停了。只做过本地实验就说明实验范围，区分客户端停止等待和远端执行终止。</p>

## 原文第二节 · 后端基础

<details data-binding-status="pending_semantic_verification">
<summary>（13）平时主要用 Go 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先据实说主要语言和使用频率。用过 Go 的话，可以挑一段自己维护的请求处理逻辑，说明超时怎样传给下游、退出时怎样回收并发任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）用过 MySQL、Redis 等数据库吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际读写路径讲就好。比如用 MySQL 存订单、Redis 缓存查询结果时，要说清更新后怎么让缓存失效，以及并发读把旧值填回来时允许过期多久。</p>

## 原文第三节 · MySQL

<details data-knowledge-key="db-transaction-lock">
<summary>（15）MySQL 有哪四种事务隔离级别？</summary>
</details>
<p>InnoDB 支持读未提交、读已提交、可重复读和串行化。普通一致性读在读已提交下每次取新快照，在可重复读下通常复用事务内首次一致性读建立的快照。加锁读和写操作还要另看锁和访问范围。</p>

延伸阅读：[事务、隔离级别与锁](../../../knowledge/backend/database/db-transaction-lock.md)。

<details data-knowledge-key="mysql-index">
<summary>（16）MySQL 索引从逻辑上可以分为哪些类型？</summary>
</details>
<p>按约束可以讲主键索引、唯一索引和普通索引，按用途还可以讲全文和空间索引。单列、联合描述的是键列数，一个联合索引也可以是唯一索引。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

<details data-knowledge-key="mysql-index">
<summary>（17）除了主键索引，还用过哪些索引？</summary>
</details>
<p>用实际查询解释选择。比如租户内订单号不能重复，可以给租户和订单号建联合唯一索引，两列都设为非空。按租户查最近订单，则可以考虑租户和创建时间的普通联合索引。</p>

<details data-knowledge-key="mysql-index">
<summary>（18）唯一索引允许插入多个 NULL 吗？</summary>
</details>
<p>在 MySQL 中，可空列上的唯一索引允许多个 NULL。联合唯一键只要其中一列是 NULL，其他列相同也可能重复。需要严格去重时先定义业务标识，再约束这些键列非空且组合唯一。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（19）哪些场景可能导致查询没用上索引？</summary>
</details>
<p>给索引列套函数或让列发生隐式转换，可能让普通索引无法直接定位范围。即使能定位，命中大部分行时，优化器也可能选全表扫描。用执行计划核对实际选键、扫描量和过滤条件。前导模糊匹配（例如 LIKE “%abc”）也可能无法利用普通有序索引确定扫描范围；要区分未走索引、仅用部分索引和使用后仍慢。</p>

延伸阅读：[索引、执行计划与查询优化](../../../knowledge/data/sql/sql-index-optimize.md)。

<details data-knowledge-key="mysql-index">
<summary>（20）联合索引在哪些情况下可能失效？</summary>
</details>
<p>以索引 (a,b,c) 为例，跳过 a 通常难以直接定位连续范围。a 等值、b 范围时，c 仍可能参与过滤或覆盖查询。还要看具体版本能否用跳跃扫描，以及优化器实际选了什么计划。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

## 原文第四节 · 手写 LRU

<details data-knowledge-key="algorithm-linked-list">
<summary>（21）怎么手写一个 LRU Cache？</summary>
</details>
<p>用哈希表把键映射到双向链表节点，表头放最近用过的节点。读取命中或更新旧键就把节点移到头部，新键插到头部。超过容量时摘掉尾节点，同时删掉它的哈希条目。容量为零时应直接按约定处理而不保留节点，注意空表和链表首尾摘接；并发使用需另外定义同步合同。</p>

延伸阅读：[哈希表、缓存与去重](../../../knowledge/data-structure/algorithm/algorithm-hash.md)、[链表、指针与 LRU](../../../knowledge/cs/algorithm/algorithm-linked-list.md)。

<details data-knowledge-key="algorithm-linked-list">
<summary>（22）写完后，讲一下整体解题思路？</summary>
</details>
<p>定位和维护顺序是两件事。哈希表平均常数时间找到节点，双向链表拿到节点后改几条指针就能移动它，所以读写平均都是 O(1)，空间随容量线性增长。更新已有键只改值和顺序，不能重复占位。</p>

## 原文第五节 · 面试回顾

最后有反问环节，记录没有给出具体问句。

## 编辑练习（非面试原题）

- 第 21、22 题。容量为 2，从最近到最旧记录顺序。依次写 A、写 B、读 A、写 C，顺序是 A、BA、AB、CA，淘汰 B。更新 A 后变成 AC。容量为 0 时不保存节点，读取按接口约定返回未命中。
- 第 18 题。如果用可空的事件编号去重，两条编号未知的记录可能同时写入。把稳定、非空的业务标识作为唯一键，才能依靠这个约束拒绝相同标识。

## 按页面题号查阅的补充材料

- 第 11 题的延伸阅读：[代码执行、浏览器与文件操作沙箱](../../../knowledge/llm/agent/agent-sandbox.md)。
- 第 14 题的延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

## 参考资料

- [LangChain overview：Agent与LangGraph的关系](https://docs.langchain.com/oss/python/langchain/overview)
- [LangGraph Memory：短期与跨线程记忆](https://docs.langchain.com/oss/python/langgraph/add-memory)
- [MySQL8.4 CREATE INDEX：可空唯一索引](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/create-index.html)
- [MySQL8.4 Range Optimization：skip scan的条件](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/range-optimization.html)
