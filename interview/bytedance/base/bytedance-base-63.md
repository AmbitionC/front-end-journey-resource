# 字节抖音电商 Agent 一至三面：AI Coding、证据校验与长文档

原页发布时间（北京时间）：2026-10-07T11:53:54+08:00。面试完整年月日未确认，原文只列月日的地方不补年份。

根据公开候选人自述整理；岗位和面试经历未获外部认证。简答为教学整理，不是作者现场作答。一至三面合为一个流程、一篇记录；被作者拒绝的其他部门邀约不算实际面试。

原文记录9月2日一面、9月8日二面通过，9月15日三面未通过；其他已拒邀约不列为面试。按三个轮次及原问题组恢复。原文只记录实习追问编号的组保留待补、不推测题干。

## 一面

### A. 开场、经历与求职方向

<details data-binding-status="pending_semantic_verification"><summary>（1）请做一个简单的自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>说清与岗位相关的项目、本人职责、验证结果。实际履历未公开，不补写。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）你第一段实习在哪里，所在团队和主要工作是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按真实团队职责、本人负责的接口或链路、验收证据讲述，不把团队整体成果当个人贡献。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）你在字节实习为什么没有转正？什么时候知道没有转正 HC？</summary>
<p>关联知识点待核实。</p>
</details>
<p>分别说明实际转正流程、获知 HC 的时间及个人选择；原文没有完整情况，不能推测原因。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）这次求职主要倾向什么方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说明真实求职方向和取舍依据，结合已有项目能力，不必为了迎合岗位而虚构经历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）你平时主要使用 AI 工具，还是也学习大模型和 Agent 的基础知识？</summary>
<p>关联知识点待核实。</p>
</details>
<p>区分日常使用工具和理解底层机制；可用真实实验说明模型输出、工具调用、上下文或评测的学习效果。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）舆情分析 Agent 是学校项目还是个人兴趣项目？项目定位是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按来源说明项目定位、使用对象、实际实现和部署状态；不能把个人实验描述为真实线上业务。</p>

### B. MySQL、B+ 树与订单索引设计

<details data-binding-status="pending_semantic_verification"><summary>（7）MySQL 索引通常是什么结构？InnoDB 中应怎样设计索引？</summary>
<p>关联知识点待核实。</p>
</details>
<p>InnoDB 普通索引主要用 B+ 树，主键聚簇、二级索引叶含主键。根据实际过滤、排序、覆盖需求设计，再用 EXPLAIN ANALYZE 验证计划和实际扫描量。</p>

<details data-binding-status="pending_semantic_verification"><summary>（8）为什么数据库索引常用 B+ 树，而不是二叉搜索树、红黑树或 B 树？</summary>
<p>关联知识点待核实。</p>
</details>
<p>B+ 树内部节点只存分隔键及指针，页面扇出高，减少磁盘页访问，叶有序便于范围查询。二叉树高度通常较大；B 树也可用于索引，不是所有数据库都必须选择 B+ 树。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）B+ 树与平衡二叉搜索树的查找复杂度有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按页面访问看，B+ 树高度约为 log_F N，F 是每页扇出；平衡二叉树高度约 log_2 N。两者渐近比较次数都可为 O(log N)，主要区别是实际页访问、节点组织及范围扫描，不是指数级复杂度差异。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）（题面缺失，按对话推断）给定一个订单表和高频查询，这个表与查询的索引应怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>原题的订单表结构和 SQL 未公开。先确认筛选、排序、行数、返回字段与写入负担，再结合联合索引测试；不编造具体字段或索引结论。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）联合索引为什么通常先放等值过滤列？什么是最左前缀原则？</summary>
<p>关联知识点待核实。</p>
</details>
<p>联合索引按键的字典序排序。等值前缀固定后，下一列的范围或顺序更容易连续扫描；是否使用某个索引仍取决于选择性、覆盖和优化器成本，不能把缺最左列等同所有索引完全失效。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）查询要返回 id 和 amount 时，哪些列应放进联合索引？怎样权衡覆盖索引与索引体积？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果返回列已由索引覆盖可避免回表。InnoDB 二级索引隐含主键，id 若就是主键通常不必重复追加；amount 是否加入取决于读收益、写放大及页体积，用实际计划验证。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）InnoDB 的主键索引和非主键索引有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>聚簇主键树叶保存完整行；二级索引叶保存索引键及主键，用主键回表取得缺失列。没有显式主键时 InnoDB 有自身聚簇索引选择机制。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）查询包含 ORDER BY created_at 时，联合索引应怎样设计？一定要写 DESC 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在等值过滤前缀后排列 created_at 可利用索引顺序；单一方向可使用正向或逆向扫描，不一定非写 DESC。混合多列方向要看索引方向和 MySQL 版本；并列时补稳定唯一键。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）建立两个独立索引后，底层是一棵 B+ 树还是两棵 B+ 树？</summary>
<p>关联知识点待核实。</p>
</details>
<p>两个独立普通索引各有自己的 B+ 树，不是合成一棵联合索引树；聚簇主键也有自己的结构。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）两个独立索引怎样参与查询？为什么它们通常不能同时高效完成过滤和排序？</summary>
<p>关联知识点待核实。</p>
</details>
<p>优化器可能选择单个索引、Index Merge 或全表扫描。Index Merge 可能合并行标识用于过滤，但通常不能同时维持另一个树的全局排序；联合索引可使等值前缀和后续排序连续扫描。</p>

<details data-binding-status="pending_semantic_verification"><summary>（17）对于“按订单和状态过滤、按创建时间取最新若干条”的查询，最终联合索引和查询过程是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>假设订单号及状态都是等值条件、时间倒序，候选索引用这两个等值列作为前缀、created_at 和必要唯一键随后。实际列定义及选择顺序需按真实 SQL 和计划验证。</p>

<details data-binding-status="pending_semantic_verification"><summary>（18）使用 LIMIT offset, size 扫描百万或上亿行数据有什么性能问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>较大 offset 通常仍要遍历并丢弃前面多行，若未覆盖还可能产生大量回表；成本随扫描行数而非返回 size 增长。覆盖索引延迟关联可减小回表但不消除 offset 扫描。</p>

<details data-binding-status="pending_semantic_verification"><summary>（19）怎样使用游标分页优化深分页？游标为什么要包含唯一键？</summary>
<p>关联知识点待核实。</p>
</details>
<p>使用稳定排序的上一页末尾键作为排除边界，例如 (created_at,id) 递减排序按对应复合条件取下一页。id 打破时间并列，避免同时间多行漏取；并发新增或修改仍需业务快照或版本边界。</p>

<details data-binding-status="pending_semantic_verification"><summary>（20）如果一个订单有一亿条子订单，需要逐批调用 RPC 并更新状态，怎样设计可靠的离线处理任务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>稳定键分页、持久 checkpoint，每批领取和处理有上限，RPC 带业务幂等键。超时未知结果先查询对账，再决定重试；结果写入和进度提交保持可恢复一致性，并监控积压与失败。</p>

### C. MySQL、Redis 与并发控制

<details data-binding-status="pending_semantic_verification"><summary>（21）Redis 有没有类似数据库二级索引的能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可用 Sorted Set、Set、Hash 等数据结构维护显式辅助索引；Redis Search 另有自己的索引能力。多键索引和实体更新需考虑原子性、失效及一致性，不等同 InnoDB 的通用二级索引维护。</p>

<details data-binding-status="pending_semantic_verification"><summary>（22）Redis 和 MySQL 各有什么优缺点？什么场景分别选择它们？</summary>
<p>关联知识点待核实。</p>
</details>
<p>MySQL 支持持久存储、关系查询、事务和约束；Redis 适合低延迟键查找、计数和缓存等，具体持久化与可用性取决于部署。重要账务以能满足一致性与恢复要求的权威存储为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（23）MVCC 是做什么的？它怎样服务于事务隔离？</summary>
<p>关联知识点待核实。</p>
</details>
<p>MVCC 用记录历史版本和可见性规则提供一致性读，减少读写冲突。InnoDB 的 undo log 与 Read View 支撑 RC/RR 的不同快照；锁定读和写入仍需并发控制。</p>

<details data-binding-status="pending_semantic_verification"><summary>（24）Redis 有事务吗？它与 MySQL 事务有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis MULTI/EXEC 把命令顺序集中执行，不提供关系数据库式运行期错误自动回滚；WATCH 支持乐观条件执行。MySQL 事务依赖其引擎 ACID、隔离和回滚机制，需看具体操作。</p>

<details data-binding-status="pending_semantic_verification"><summary>（25）Redis 命令大体串行执行，为什么业务上仍然会出现并发问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>单条命令顺序执行不代表客户端多个命令组合原子；两个客户端 GET 同一值再 SET 可能丢写。用适合的原子命令、Lua 或事务条件控制组合操作。</p>

<details data-binding-status="pending_semantic_verification"><summary>（26）Redis 6 引入 I/O 多线程后，是否变成多个线程并发修改同一个 Key？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis 6 的网络 I/O 多线程不等于普通命令可同时修改同一 key；主要命令处理仍由主线程顺序执行，具体版本和扩展执行模型另核。</p>

<details data-binding-status="pending_semantic_verification"><summary>（27）请举一个 Redis 多步骤操作并发不安全的具体例子。</summary>
<p>关联知识点待核实。</p>
</details>
<p>余额为 1，两个客户端都读到 1，然后分别扣减写回 0，可能两次放行。把检查和扣减放在一个原子操作中；业务还需核重试幂等和跨系统落账。</p>

<details data-binding-status="pending_semantic_verification"><summary>（28）为什么不能先 GET 判断锁不存在，再执行 SET？SET NX 解决了什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>GET 与 SET 之间存在竞争窗口，两个客户端都可能通过。SET key token NX PX ttl 是一个原子命令，只有不存在时设置且同时设置租约。</p>

<details data-binding-status="pending_semantic_verification"><summary>（29）一个基本正确的 Redis 分布式锁应怎样获取？</summary>
<p>关联知识点待核实。</p>
</details>
<p>原子 SET NX PX、每次持有者唯一随机 token，按明确期限执行；续期与释放原子检查 token。节点故障、暂停超过租期等情况下不能据此保证业务绝对互斥，需资源端 fencing 或版本条件。</p>

<details data-binding-status="pending_semantic_verification"><summary>（30）已经使用 SET NX，为什么释放锁还需要 Lua？为什么不能直接 DEL？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接 DEL 可能删除过期重获后的别人的锁；先 GET 再 DEL 仍有竞争窗口。Lua 在 Redis 原子比较 token 并删除，不能误把它当资源端写入授权。</p>

<details data-binding-status="pending_semantic_verification"><summary>（31）如果业务没有执行完锁就过期了，怎样处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>租约有效内由持有者原子核 token 续期，失败或超时停止受保护操作；旧执行可能已经在下游运行，重要写入要由资源端验证单调 fencing token 或版本，未知结果先对账。</p>

<details data-binding-status="pending_semantic_verification"><summary>（32）Pipeline 和 Lua 分别解决什么问题？Pipeline 中的一批命令是原子的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Pipeline 合并往返、减少等待，并不保证批内命令原子或隔离。Lua 在服务端执行脚本期间不交错普通命令，适合检查加修改，但长脚本会阻塞关键处理且不保证外部系统原子。</p>

### D. 缓存淘汰与 LRU 算法

<details data-binding-status="pending_semantic_verification"><summary>（33）Redis 内存达到上限时有哪些淘汰策略？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Redis maxmemory-policy 可选择 noeviction、allkeys/volatile 的 LRU、LFU 等以及随机或 volatile-ttl。volatile 只针对有过期时间的键；没有合格键时可能拒绝写入。LRU/LFU 实现是近似选择。</p>

<details data-binding-status="pending_semantic_verification"><summary>（34）除了 LRU，还了解哪些缓存替换算法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>FIFO 按进入时间，LFU 按访问频率，CLOCK 近似 LRU；各有扫描污染、历史热度和实现成本等取舍。应结合访问分布、内存及命中率实测。</p>

<details data-binding-status="pending_semantic_verification"><summary>（35）LRU 的核心原理和数据结构是什么？get、put 的复杂度是多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>哈希表定位节点，双向链表记录最近使用顺序；get 命中、put 更新均移到头部，超容量淘汰尾部。在平均哈希 O(1) 假设下 get/put 平均 O(1)，空间 O(capacity)。</p>

<details data-binding-status="pending_semantic_verification"><summary>（36）请使用你熟悉的语言实现支持构造、get 和 put 的 LRU Cache。</summary>
<p>关联知识点待核实。</p>
</details>
<p>Map 保存 key→链表节点，双向链表带哨兵。get 命中移动到头；put 更新或新建，超量先取尾节点再移除并删 Map；容量为0直接拒绝保存。并发需把结构更新放在同一同步边界。</p>

### E. 候选人反问与面试反馈

候选人反问：该抖音电商团队主要负责什么业务？原文未记录完整答复。

候选人反问或面试反馈：怎样理解面试官对本场表现的建议、后续应怎样改进？未给出的具体建议不补写。

## 二面

### A. 自我介绍与风控实习项目

<details data-binding-status="pending_semantic_verification"><summary>（37）请简单做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>简要讲清与岗位相关的真实经历、个人贡献和可验证结果，不用套话或虚构数据。</p>

<details data-binding-status="pending_semantic_verification"><summary>（38）2. - 10. 字节实习相关产出拷打（具体题干未公开）</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里只记录第2至10题为实习相关追问，具体题干没有公开，不补造九道题或绑定知识。</p>

### B. AI Coding 过程与技术方案评审

<details data-binding-status="pending_semantic_verification"><summary>（39）是否收到面试前的 AI Coding 题？目前完成得怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如实汇报当前完成项、未完成项与可复现演示；没有公开完整题面，不能推定实现是否符合全部要求。</p>

<details data-binding-status="pending_semantic_verification"><summary>（40）展示一下完成合同审核题的过程，你是怎样使用 AI 开发的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以可运行链路展示需求拆分、最小实现、AI 提议、人工修改和测试差异，指出模型参与哪些环节。原题完整输入未公开。</p>

<details data-binding-status="pending_semantic_verification"><summary>（41）你对 AI 生成的技术方案提了哪些修改？具体说一两个点。</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑实际有差异的两处，例如输出契约、异常处理或成本，解释修改原因和测试；原文未给出候选人的修改事实。</p>

<details data-knowledge-key="agent-coding"><summary>（42）AI 给出的技术方案很长，人应该怎样 Review、抓重点和做取舍？</summary></details>
<p>先把需求、输入输出、约束和可验收结果提取成清单，再核查方案中的假设、关键数据流、依赖与失败路径。优先做能验证核心业务的最小闭环，保留明确接口和检查点；权限、数据一致性、异常与回滚等重要边界不能因文档太长跳过。用实际代码、测试和差异证明方案可行，不能把文字完整或另一个模型认可当作交付通过。原帖未提供完整合同审核任务，这里是审查方法。</p>

<details data-binding-status="pending_semantic_verification"><summary>（43）除了主要流程，Review 和开发时还关注哪些点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>检查输入、输出 schema、权限、依赖的失败路径、并发和可恢复性。按关键风险和验收项排序，不按方案字数或模型信心决定。</p>

<details data-binding-status="pending_semantic_verification"><summary>（44）当前实现处于什么阶段？不接模型的 baseline 能做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>明确 baseline 不接模型时可稳定完成的解析、规范化、规则匹配和输出校验，语义歧义则明确未知；用固定输入对照模型增量收益。</p>

### C. 输入歧义、不确定性与模型分工

<details data-binding-status="pending_semantic_verification"><summary>（45）报告前面提示了一些歧义和问题，你怎样看待这些问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把歧义分为实体、范围、版本、关系类型与证据缺口，记录来源与处理状态。先确定哪些可用规则判定，哪些需要澄清，不把未知自动变成错误。</p>

<details data-binding-status="pending_semantic_verification"><summary>（46）输入有歧义时，下面输出的关系是怎么得出的？有歧义就不建立关系吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>关系成立需要相应证据；歧义不必一律丢弃，可输出疑似关系和候选解释，保留片段与置信状态，禁止当成已确认结论。</p>

<details data-binding-status="pending_semantic_verification"><summary>（47）原始信息不完整、不确定时，所谓“默认结果”应如何处理？结论会不会也有问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>默认只能是明确业务约定下的假设或降级状态；缺关键信息可给范围、未知或拒答，区分原始事实、推断和默认值，不能凭模型流畅输出认定结论正确。</p>

<details data-binding-status="pending_semantic_verification"><summary>（48）开发时是否给 AI 明确说明过这些边界情况？是否确认过它的处理逻辑？</summary>
<p>关联知识点待核实。</p>
</details>
<p>给出明确 schema、边界输入与预期输出，把歧义、缺字段和冲突写进测试；实际核 AI 的处理代码和运行结果，不能只读提示词。</p>

<details data-binding-status="pending_semantic_verification"><summary>（49）这道 AI Coding 题实际花了多长时间？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如实报告耗时和计时范围，例如读需求、实现、调试、回归；没有原始实际工时，不补数字。</p>

<details data-binding-status="pending_semantic_verification"><summary>（50）如果时间更充足，你会怎样继续优化，并怎样和 AI 交互？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先跑固定失败样例定位差距，选择风险最大的一处改动；让 AI 提供候选、人工核代码，再用保留集验证，避免一次修改多个变量。</p>

<details data-binding-status="pending_semantic_verification"><summary>（51）没有产品同学可以确认需求时，遇到模糊信息怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先提取硬约束、列歧义与备选口径；有证据的先实现，无证据的保留未知或使用显式可替换假设，避免确定不可逆输出。</p>

<details data-binding-status="pending_semantic_verification"><summary>（52）两个条款名称很相似，怎样确认它们是不是同一个条款？能否直接制定一个判断逻辑？</summary>
<p>关联知识点待核实。</p>
</details>
<p>名称相似不是同一条款的充分条件。用文档版本、稳定条款编号、引用范围和真实文本比对；冲突或无编号时保留待确认，不单凭 embedding 合并。</p>

<details data-binding-status="pending_semantic_verification"><summary>（53）如果产品同学也是新人，也不知道正确答案，怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把争议点、候选规则、证据与业务后果记录下来，寻找权威标准或升级给有决定权的人；无法确认时保留不确定状态及后续复核入口。</p>

<details data-binding-status="pending_semantic_verification"><summary>（54）最终报告怎样区分确定的关系和疑似关系？置信度应怎样处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>建立确定、疑似、无法判断等状态及各自证据门槛。置信分数可排序，不是天然校准的概率；用人工标注集检验误报漏报与阈值。</p>

<details data-binding-status="pending_semantic_verification"><summary>（55）如果给你两天时间，最应该优先优化哪些模块？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先补高严重度错误、证据不完整和可复现评测，再改边界、性能及体验。具体先后要依据现状及验收效果，不凭两天时间就承诺全部完成。</p>

<details data-binding-status="pending_semantic_verification"><summary>（56）是否需要引入大模型？哪些部分交给模型，哪些部分交给代码规则？</summary>
<p>关联知识点待核实。</p>
</details>
<p>确定性解析、schema、算术、权限和规则检查优先代码；需要语义歧义处理可考虑模型，其输出受程序约束和证据验证。baseline 先证明模型带来的收益。</p>

<details data-binding-status="pending_semantic_verification"><summary>（57）判断一个任务适合模型还是规则，有什么通用标准？</summary>
<p>关联知识点待核实。</p>
</details>
<p>看规则可表达程度、错误成本、数据可验证性和维护代价。稳定确定的映射用代码；开放语义可用模型，保留置信与复核。按实际例集测成本和准确性。</p>

### D. 质量评估与 AI 辅助迭代

<details data-knowledge-key="agent-eval-framework"><summary>（58）怎样判断最终报告的质量，确认输出的关系是否正确？</summary></details>
<p>先定义任务单位、允许证据和关系标注规则，用固定案例及人工复核的参考结果建立基线。逐项检查关系两端、类型与证据支持，区分正确、错误、遗漏和无法判断，并按难度与失败类型切片。模型评审只能辅助，需和人工判断校准；保留输入、来源及模型和流程版本，复核差异后再决定修改。原帖没有质量数据，不能据展示结果认定准确率。</p>

<details data-binding-status="pending_semantic_verification"><summary>（59）将报告与人工标准答案比较后，发现差异应如何迭代？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按同一数据版本比较关系两端、类型及引用，分类缺失、误报和边界争议。先定位原因并改一处，冻结回归集和保留集，防止只记住答案。</p>

<details data-binding-status="pending_semantic_verification"><summary>（60）差异一定要人工逐个分析吗？这个过程怎样利用 AI？</summary>
<p>关联知识点待核实。</p>
</details>
<p>AI 可聚类差异、提出原因与修复候选；机械字段比较用程序，人审高风险和不确定项，抽查模型分类准确性而非默认其正确。</p>

<details data-binding-status="pending_semantic_verification"><summary>（61）让 AI 分析差异、辅助修复，需要提供哪些信息？</summary>
<p>关联知识点待核实。</p>
</details>
<p>提供可复现输入、期望与实际输出、稳定版本、差异的最小例子和约束；让 AI 给可检验修复，不发不必要敏感资料。</p>

<details data-binding-status="pending_semantic_verification"><summary>（62）只知道正确答案，不知道最佳实现策略时，怎样让 AI 帮忙？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把原始输入、目标输出、硬约束和失败样例给 AI，要求候选实现及反例；代码由测试证明，别把参考答案硬编码进去。</p>

<details data-binding-status="pending_semantic_verification"><summary>（63）告诉 AI 自己设想的实现策略，还是提供输入和正确输出让它推导，哪种更好？</summary>
<p>关联知识点待核实。</p>
</details>
<p>两种都可用：有明确实现约束时应提供设计理由；没有最佳策略时用例和合同约束结果，再比较 AI 候选与人工方案，不预设一种永远更好。</p>

<details data-binding-status="pending_semantic_verification"><summary>（64）是否实践过把测试用例交给 AI，让它验证、发现偏差并自行迭代？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如实说明真实做过的测试、迭代和人工复核；没有实践就讲可执行计划，不把模型自报通过当实际复现。</p>

### E. 长文档与上下文工程

<details data-knowledge-key="context-engineering"><summary>（65）合同变成一两百页，超过 Agent 上下文窗口时怎么办？</summary></details>
<p>保存原文和稳定的文档版本、段落位置，按结构与任务需要切分，跨段引用保留可继续检索的标识。先定位相关片段，再让各步骤返回带来源的结构化结果，汇总仍超限时继续按任务压缩或分层处理；不能把所有摘要再次堆满窗口。把已确认约束、实体与未解决关系单独维护，核查压缩遗漏、否定和跨块冲突，必要时回读原文。子Agent与长窗口本身都不保证完整性，需用跨块和长文档案例验收。</p>

<details data-binding-status="pending_semantic_verification"><summary>（66）文档具体怎样切分？如何处理切分边界和块大小？</summary>
<p>关联知识点待核实。</p>
</details>
<p>优先沿条款、章节或语义单元切分，带稳定文档版本、位置与跨块引用；选择窗口和 overlap 需按引用关系及上下文预算测试，不固定一个通用长度。</p>

<details data-binding-status="pending_semantic_verification"><summary>（67）文档切分以后，怎样得到最终答案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>让检索/分析阶段产出结构化关系和证据，再合并、去重、检查冲突。最终输出回读原文凭据，不只拼接摘要。</p>

<details data-binding-status="pending_semantic_verification"><summary>（68）不同子 Agent 分别处理文档块之后，怎样汇总结果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>每个子 Agent 返回统一 schema、覆盖范围、证据位置、未知项，再由汇总程序校验实体和版本并解决重复与冲突。给失效分支保留待补状态。</p>

<details data-binding-status="pending_semantic_verification"><summary>（69）汇总后的结果又超出上下文怎么办？如何让 300 页合同的处理链路真正跑通？</summary>
<p>关联知识点待核实。</p>
</details>
<p>分层汇总并只按当前问题加载证据；中间结果存到外部、稳定引用，不把300页全文或所有摘要塞进一次调用。验收应覆盖跨章节遗漏、冲突和实际资源限制。</p>

<details data-binding-status="pending_semantic_verification"><summary>（70）压缩或丢弃信息时，怎样判断哪些信息无效？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先识别当前问题的硬约束、证据和未完成状态，不允许摘要自行丢失；可压缩重复说明或离题过程。保留原文与位置，靠跨块失败样例验证。</p>

<details data-binding-status="pending_semantic_verification"><summary>（71）渐进式披露在这个合同场景中具体怎样落地？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先提供目录、条款摘要和稳定索引；遇到待验证的关系或冲突时，按权限和预算加载对应原文与上下文。渐进加载不等于任意遗漏证据。</p>

### F. 幻觉与事实约束

<details data-knowledge-key="rag-citation-grounding"><summary>（72）如果业务强约束 AI 不能基于虚构信息得出关系和结论，工程上怎样设计？</summary></details>
<p>把结论拆成可核查声明，绑定允许来源的具体版本和片段，先检查实体、数值、引用是否存在，再检查证据是否支持该关系。规则、数据库约束和人工复核可承担确定性检查；模型评审用于需要语义判断的部分，并在人工标注集上校准，保留不确定出口。证据不足时缩小结论、澄清或拒答，不能让生成模型和评审模型互相认同就视为事实。原帖未提供可验证结果，不能承诺这样完全消除幻觉。</p>

<details data-binding-status="pending_semantic_verification"><summary>（73）用另一个 Agent 评估结果，但评估 Agent 本身也有幻觉，怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>评审模型也不可靠，使用明确人工标注集校准。程序检查引用存在、数值、ID 与 schema 等可确定条件；语义判断抽查并保留不确定出口，避免两个模型共识当事实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（74）判断结论是否基于事实，一定要经过 AI 吗？怎样把非 AI 校验纳入工程链路？</summary>
<p>关联知识点待核实。</p>
</details>
<p>不一定。引用存在、算术、约束、权限和结构规则可用程序核；需理解上下文的关系还需人工或经校准语义评审。每项证据和规则保留可回溯记录。</p>

### G. 求职经历、学习方法与工具选型

<details data-binding-status="pending_semantic_verification"><summary>（75）为什么没有继续在原团队实习并转正？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按真实转正状态和时间说明个人选择，不推断团队人力安排。原文未公开完整原因。</p>

<details data-binding-status="pending_semantic_verification"><summary>（76）实习期间怎样学习 AI？从哪里获取信息？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说明真实信息来源和筛选方法，优先原论文、官方文档和可复现实验；不虚构看过的资料。</p>

<details data-binding-status="pending_semantic_verification"><summary>（77）信息很多时优先关注什么？关注之后有什么实践动作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>优先岗位相关、能够改变工程决策的内容，阅读后用小实验、失败案例或对比测量验证，不只收藏术语。</p>

<details data-binding-status="pending_semantic_verification"><summary>（78）学到的新知识有没有用到实习开发中？</summary>
<p>关联知识点待核实。</p>
</details>
<p>讲真实运用场景、本人改动、验收和边界；没有实际应用则明确只做过练习或研究。</p>

<details data-binding-status="pending_semantic_verification"><summary>（79）除了辅助开发，AI 有没有用到国际支付风控的业务场景中？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以实际业务记录和允许公开范围作答，不把 AI 辅助编程混同生产风控决策，更不透露私有业务数据。</p>

<details data-knowledge-key="mcp-protocol"><summary>（80）怎样理解 CLI 和 MCP Tool，它们有什么区别？</summary></details>
<p>CLI以命令行参数、标准输入输出和退出状态暴露能力；MCP以客户端和服务端之间的标准交互发现、描述和调用工具。服务端可以包装已有CLI，MCP使用stdio传输也不等于任意CLI天然符合协议。选型要核已有能力的输入输出契约、权限、错误、超时、版本和集成成本，性能差异用实际调用链测量；不能按名字推定某一种一定更快。原问未公开具体工具。</p>

<details data-binding-status="pending_semantic_verification"><summary>（81）什么场景使用 MCP，什么场景使用 CLI，什么场景需要 Skill？（原文标注 Skill 来自对话推断）</summary>
<p>关联知识点待核实。</p>
</details>
<p>CLI 适合脚本与进程式调用，MCP 提供标准化工具发现、描述、调用，Skill 可组织可复用的指导和工作流；选择看宿主支持、权限、输入输出与维护成本，原文标明 Skill 为对话推断。</p>

<details data-binding-status="pending_semantic_verification"><summary>（82）同一项能力支持多种接入方式时怎样选择？自己的业务能力如何开放给 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先提取稳定业务能力合同，明确鉴权、参数、错误、幂等和审计，再用适配层开放 CLI 或 MCP 等入口。不同入口复用同一业务权限，不凭调用方式扩大访问。</p>

<details data-binding-status="pending_semantic_verification"><summary>（83）如果重点追求性能和低延迟，CLI、MCP、Skill 应怎样选型和设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>测端到端耗时，分离进程启动、传输、工具发现、服务处理和模型时间。CLI 与 MCP 不天然谁快；复用连接、缓存静态元数据、避免不必要调用，不能省略安全校验。</p>

### H. 反问与面试反馈

候选人反问：本轮没有算法题吗？

<details data-binding-status="pending_semantic_verification"><summary>（84）上一轮做了什么算法题？平时是否比较擅长算法题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如实复述上一轮 LRU 算法等原文可证题目，区分已掌握与未掌握，不以本轮没有算法推断下一轮。</p>

候选人反问：对这场面试或后续学习有什么建议？原文未给出完整答复。

<details data-binding-status="pending_semantic_verification"><summary>（85）你自己对这场面试有什么感受？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按候选人自己的真实感受说，技术备考可指出有证据的短板与可验证的改进，不代写实际情绪。</p>

<details data-binding-status="pending_semantic_verification"><summary>（86）怎样理解新概念的核心差异、出现原因、解决的问题及带来的新问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先定义概念、出现背景、解决的具体问题和引入的新代价，再比较替代方案，最后用实验说明边界与适用场景。</p>

## 三面

### A. 开场与实习经历

<details data-binding-status="pending_semantic_verification"><summary>（87）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>简要说真实经历、本人贡献和验证结果，避免替候选人补造履历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（88）你在实习团队拿到转正 Offer 了吗？为什么没有转正？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说明实际拿到 Offer 与否及自己掌握的原因；原文只有问法，不填未知业务原因。</p>

<details data-binding-status="pending_semantic_verification"><summary>（89）介绍一件实习期间能体现个人技术成长和能力的事情。</summary>
<p>关联知识点待核实。</p>
</details>
<p>选可公开的真实技术改进，用现象、根因、个人方案、验证结果和复盘说明；没有可靠数据则不编数字。</p>

### B. 实习产出A

<details data-binding-status="pending_semantic_verification"><summary>（90）- 24. 字节实习产出A拷打（具体题干未公开）</summary>
<p>关联知识点待核实。</p>
</details>
<p>本组仅记录实习产出 A 的追问编号，具体题目未公开，不展开或猜测。</p>

### C. 实习产出B

<details data-binding-status="pending_semantic_verification"><summary>（91）- 9. 字节实习产出B拷打（具体题干未公开）</summary>
<p>关联知识点待核实。</p>
</details>
<p>本组仅记录实习产出 B 的追问编号，具体题目未公开，不展开或猜测。</p>

### D. 实习产出C

<details data-binding-status="pending_semantic_verification"><summary>（92）- 9. 字节实习产出C拷打（具体题干未公开）</summary>
<p>关联知识点待核实。</p>
</details>
<p>本组仅记录实习产出 C 的追问编号，具体题目未公开，不展开或猜测。</p>

### E. 舆情分析 Agent 项目

<details data-binding-status="pending_semantic_verification"><summary>（93）可以现场演示一下舆情分析 Agent 产品吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>准备可运行环境与固定样例，演示主流程、失败处理和输出，并说明哪些是模拟场景；实际实现只以原项目证据为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（94）这个项目是否已经上线并被真实用户使用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>区分本地运行、测试部署和真实用户使用；如实说明可验证的上线与使用证据，没有就不宣称真实用户。</p>

<details data-binding-status="pending_semantic_verification"><summary>（95）没有上线的话，本地直接运行这个项目吧。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明依赖、环境变量和运行入口，用可公开样例启动，展示结果与实际未完成项；不伪造在线服务。</p>

<details data-binding-status="pending_semantic_verification"><summary>（96）项目的目录结构是什么，为什么这样设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际目录说明入口、业务逻辑、执行器、工具、持久状态与测试的职责，举一条调用链验证设计，不套用不存在的模块。</p>

<details data-binding-status="pending_semantic_verification"><summary>（97）你认为项目中最关键的代码和技术方案是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选择自己真实实现的一段关键链路，讲输入输出、失败边界和测试，解释为何关键；由实际代码确认，不凭项目标题代替证据。</p>

<details data-binding-status="pending_semantic_verification"><summary>（98）为什么自己实现这套流程，而不是直接使用成熟的开源 Agent 框架？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核框架是否满足所需权限、可观察性、状态恢复和成本控制，再说明自建的具体缺口与维护代价；能够复用时避免重造。</p>

<details data-binding-status="pending_semantic_verification"><summary>（99）为什么要持久化任务、工具调用和执行过程数据？</summary>
<p>关联知识点待核实。</p>
</details>
<p>持久化稳定任务 ID、输入版本、检查点及工具执行状态，使故障后判断已完成、未知和未开始。恢复要重新鉴权，未知写入先对账；审计保留必要字段并最小化敏感信息。</p>

### F. 算法题

<details data-binding-status="pending_semantic_verification"><summary>（100）实现「最短无序连续子数组」。给定一个无序的数组，找到最短的连续覆盖区间，对区间内的元素递增排序，使得数组整体递增。</summary>
<p>关联知识点待核实。</p>
</details>
<p>排序副本找原数组与有序数组首尾差异，可 O(n log n) 且保原输入；也可线性从左维护最大值、从右维护最小值确定边界，时间 O(n)、额外 O(1)。相等元素不误纳入，已排序数组返回0。</p>

### G. 候选人反问与反馈

候选人反问：商品 AI 主要服务哪一类用户？

候选人反问：商品 AI 想解决什么问题、达到什么业务效果？面试官对本场有什么建议？原文没有完整答复。
