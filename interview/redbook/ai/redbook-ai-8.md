### 小红书 AI 后端一面：执行模式、Memory、意图与 RAG

以下短答与教学示例由编辑补充，不代表原作者的现场回答、实际架构或实测结果。

公司为小红书，岗位为 AI 后端，一面；正文仅给 8 月 13 日，年份未注明，自述约 75 分钟。原记录同时包含大量秒杀、Redis、MySQL 与算法问题，本页聚焦已明确记录的 Agent 问题。

按原帖可见编号1、2、4—32顺序记录；原编号3未出现，SQL具体语句与容量条件未知。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）原1｜LRU Cache为什么HashMap+双向链表？其他缓存策略怎样选？</summary>
<p>关联知识点待核实。</p>
</details>

哈希由键O(1)期望定位节点，双向链可O(1)摘除/移首、尾部淘汰，不需遍历找前驱；LFU关注频率，FIFO按进入顺序，选择看访问分布、命中率和维护开销，容量0等边界测试。

<details data-binding-status="pending_semantic_verification">
<summary>（2）原2｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

依据真实经历与结果回答。

<details data-binding-status="pending_semantic_verification">
<summary>（3）原4｜秒杀问题及解决？</summary>
<p>关联知识点待核实。</p>
</details>

峰值、热点、超卖、重复下单、异步状态和支付一致性；入口限流、受控预占与排队，数据库权威条件更新/唯一约束与事务，对账补偿处理未知及重试。

<details data-binding-status="pending_semantic_verification">
<summary>（4）原5｜RocketMQ事务消息？</summary>
<p>关联知识点待核实。</p>
</details>

以常见实现为例，先发半消息、执行本地事务，再commit/rollback，未知由Broker回查生产者；不是全局跨服务原子事务，消费端仍需幂等和对账。

<details data-binding-status="pending_semantic_verification">
<summary>（5）原6｜为什么使用Lua？</summary>
<p>关联知识点待核实。</p>
</details>

把Redis内多命令校验和预扣组合为一次服务端执行，减少往返并防客户端操作交错；不包含跨服务事务。

<details data-binding-status="pending_semantic_verification">
<summary>（6）原7｜Lua为什么保证原子性？</summary>
<p>关联知识点待核实。</p>
</details>

Redis脚本执行期间其他客户端命令不交错修改相同运行时状态；长脚本阻塞，脚本运行错误前已执行写不自动回滚，集群键槽等需满足条件。

<details data-binding-status="pending_semantic_verification">
<summary>（7）原8｜MQ在秒杀方案的作用？</summary>
<p>关联知识点待核实。</p>
</details>

异步解耦入口预占与订单处理、吸收峰值；持久化、可靠发送和重复消费语义由配置/状态合同决定，MQ ACK不证明最终订单成功。

<details data-binding-status="pending_semantic_verification">
<summary>（8）原9｜Redis扣减成功如何让用户感知最终成功/失败？</summary>
<p>关联知识点待核实。</p>
</details>

返回稳定业务请求ID及受理状态，查询或订阅权威状态（待处理/成功/失败/取消），订单提交确认后才报告成功，未知结果对账，重试复用原ID。

<details data-binding-status="pending_semantic_verification">
<summary>（9）原10｜Redis成功与DB能保证一致性吗？</summary>
<p>关联知识点待核实。</p>
</details>

不能只靠两次操作原子。DB权威校验/唯一约束，预占/订单状态持久且投递可恢复，消费幂等、可靠失效与补偿对账，未知结果不反复扣减。

<details data-binding-status="pending_semantic_verification">
<summary>（10）原11｜乐观锁及实现？</summary>
<p>关联知识点待核实。</p>
</details>

按版本条件更新，例如 WHERE id=? AND version=?，在同一更新递增版本并检查影响行；冲突有界重试或失败，若只有单值比较可能出现ABA。

<details data-binding-status="pending_semantic_verification">
<summary>（11）原12｜Redis set底层结构？</summary>
<p>关联知识点待核实。</p>
</details>

随版本、元素值/长度和配置，常见整数集合或hash表，也有新版小集合紧凑编码；应查看具体版本与OBJECT ENCODING，不宣称所有Set永远hash。

<details data-binding-status="pending_semantic_verification">
<summary>（12）原13｜Redis数据结构有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

String、Hash、List、Set、Sorted Set、Stream等；扩展能力如Bitmap/HyperLogLog需区分命令和内部编码。

<details data-binding-status="pending_semantic_verification">
<summary>（13）原14｜zset跳表时间复杂度？</summary>
<p>关联知识点待核实。</p>
</details>

跳表期望搜索/插入/删除 O(log n)，最坏O(n)；范围查询期望O(log n+m)，Redis ZSET小编码与跳表/hash组合依版本条件。

<details data-binding-status="pending_semantic_verification">
<summary>（14）原15｜MVCC原理？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB记录事务版本、undo历史版本和ReadView可见性规则，普通一致性读按快照选择版本；写及当前读锁语义不同。

<details data-binding-status="pending_semantic_verification">
<summary>（15）原16｜MVCC主要解决什么？</summary>
<p>关联知识点待核实。</p>
</details>

在一定隔离级别下允许读写并发和一致性快照，减少普通读写之间锁阻塞；不替代写冲突锁或所有业务不变量。

<details data-binding-status="pending_semantic_verification">
<summary>（16）原17｜MySQL四种隔离级别及使用场景？</summary>
<p>关联知识点待核实。</p>
</details>

READ UNCOMMITTED、READ COMMITTED、REPEATABLE READ、SERIALIZABLE；InnoDB具体快照建立与锁策略不同，按一致性需求/冲突/吞吐选择，不能泛称所有RR都不见幻读。

<details data-binding-status="pending_semantic_verification">
<summary>（17）原18｜SQL索引如何设计，无user_id会生效吗，范围后列是否还能用？</summary>
<p>关联知识点待核实。</p>
</details>

原SQL未公开。按联合索引前缀、谓词、排序和选择性确定；缺首列通常限制直接范围定位但某些版本可skip scan或扫描覆盖，范围后列也可能ICP/覆盖，并非完全无效。必须用实际EXPLAIN验证。

<details data-binding-status="pending_semantic_verification">
<summary>（18）原19｜MySQL索引结构与回表？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB聚簇叶存完整行，二级叶有索引列和主键；缺列需再查聚簇索引（回表），覆盖索引通常减少访问但可见性仍可能核聚簇。

<details data-binding-status="pending_semantic_verification">
<summary>（19）原20｜三层B+树大概多少数据？</summary>
<p>关联知识点待核实。</p>
</details>

条件需页大小、内部键/指针/开销、行宽和填充。若根/中间内部fanout约F，叶能容L条，约F²×L，叶页空间和实际分支不同，不给假定精确数。

<details data-binding-status="pending_semantic_verification">
<summary>（20）原21｜B+树复杂度？</summary>
<p>关联知识点待核实。</p>
</details>

理想均衡多路树节点访问约O(log_F n)，页内搜索也有开销；范围扫描加输出m，缓存命中影响实际磁盘成本。

<details data-binding-status="pending_semantic_verification">
<summary>（21）原22｜MySQL索引为什么B+树而不是B树？</summary>
<p>关联知识点待核实。</p>
</details>

内部页主要键/指针，可容更多分支、降低树高，叶存全量记录/索引项并有序相连便于范围扫描；并非所有点查询先验更快。

<details data-binding-status="pending_semantic_verification">
<summary>（22）原23｜大offset分页为何慢，子查询优化为何快？</summary>
<p>关联知识点待核实。</p>
</details>

数据库通常扫描并跳过offset前行；覆盖索引子查询先找少量主键再回表可减少宽行随机读，但大offset扫描仍存在；可用稳定联合排序的keyset分页，原语句未给不造计划。

<details data-binding-status="pending_semantic_verification">
<summary>（23）原24｜秒杀方案能完整解决全部问题吗，还有哪些手段？</summary>
<p>关联知识点待核实。</p>
</details>

需要实际故障模型：支付超时、补偿重复、库存同步、限流公平、热点扩散、DB唯一约束和授权等，做故障注入/对账/容量测试，不承诺一套方案全覆盖。

<details data-binding-status="pending_semantic_verification">
<summary>（24）原25｜Coda平台背景、原理和价值？</summary>
<p>关联知识点待核实。</p>
</details>

原帖提到虾皮实习，未公开平台配置；只按本人真实需求、实现、职责和验证价值回答。

<details data-knowledge-key="agent-paradigms">
<summary>（25）原26｜Agent包含哪些关键环节？</summary>
</details>

说明目标与状态、模型决策、受控工具执行、结果回写及验收终止，再根据依赖关系选择固定工作流、ReAct 或带反馈的规划执行。它们可以组合，选择依据是任务的确定性、变化、恢复与预算要求；换一个框架名不会自动补齐权限或可靠性。

教学例子：固定的数据校验适合确定性步骤；需要根据检索结果继续找证据的任务可采用观察后再决策的循环。两种模式都应设定终态与预算，不能把一直调用模型当作自主能力。

技术核对：[ReAct：推理与行动交错](https://arxiv.org/abs/2210.03629)。

知识导航：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-knowledge-key="agent-memory-architecture">
<summary>（26）原27｜Memory何时保存/读取与长度？</summary>
</details>

先区分当前运行状态与跨会话长期事实。写入检查用途、权限、来源、重复与冲突；读取先过滤主体、有效期和状态，再按相关性选取有限内容。长度由任务、模型窗口及输出预留共同决定，不能每轮无差别重放全部历史，也没有固定万能条数。

教学例子：用户说“本次用英文”只影响当前任务，不能直接覆盖长期偏好；下次只有相关且仍有效的事实才被召回。摘要应带来源和消费版本，旧任务晚写入时不能覆盖更新事实。

知识导航：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（27）原28｜Agent执行模式有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

确定性Workflow、ReAct观察驱动循环、Plan-Execute和必要重规划等；根据任务依赖、未知分支、预算、权限和可验证结果选择或组合。

<details data-knowledge-key="agent-intent-clarification">
<summary>（28）原29｜意图识别不准怎样解决？</summary>
</details>

先用真实脱敏样本区分标签边界不清、缺槽、上下文缺失、分布变化与多意图混淆。检查分类规则和难负例，再比较规则、小模型或 LLM 路由；低把握或缺少关键参数时澄清。用误路由、误执行、无谓澄清和最终任务成功分别衡量，不能只提高分类总准确率。

教学例子：“取消上次那个”既缺对象也可能缺动作范围。系统先利用已确认上下文找候选，再询问是哪一项；把这种样本单独回归，检查修复是否同时增加了不必要的反问。

知识导航：[意图识别、澄清反问与对话路由](../../../knowledge/llm/agent/agent-intent-clarification.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（29）原30｜了解RAG，实际用过吗？</summary>
<p>关联知识点待核实。</p>
</details>

RAG让模型生成时使用检索到的证据，解析/索引→召回/重排→证据上下文→答案验证；真实使用场景和效果以本人经历为准。

<details data-knowledge-key="rag-evaluation">
<summary>（30）原31｜RAG效果与模型整体效果评估？</summary>
</details>

把数据覆盖与解析、召回、排序、上下文和生成分开评估，使用带相关证据及成功条件的固定样本。召回看正确证据是否进入候选，生成看正确性与证据支持，整体再看任务成功、安全、延迟和成本。沿实际轨迹定位后再改相应阶段，不能一开始就统一换模型。

教学例子：正确文档已入库但未进入候选，先查切块、过滤和召回；若正确片段已在上下文但答案错，再检查生成与引用。每次只改变主要变量并回归，避免不知道是哪项改动生效。

技术核对：[RAGAs：区分检索、忠实利用和生成质量](https://aclanthology.org/2024.eacl-demo.16/)。

知识导航：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（31）原32｜RAG效果不准如何处理？</summary>
<p>关联知识点待核实。</p>
</details>

逐阶段找最早错误：资料缺/旧、解析切块、查询改写、候选召回、排序、证据使用；每次固定样本对照单个假设，后级重排无法找回未召回内容。

## 其他环节

候选人反问面试表现，自述多数能答但缺深入思考。

