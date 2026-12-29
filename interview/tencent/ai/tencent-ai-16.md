### 腾讯 WXG 一面：转人工 Agent、Skill 与检索边界

以下短答与教学示例由编辑补充，不代表原作者的现场回答、实际架构或实测结果。

标题与正文注明 WXG 一面，元数据将公司识别为腾讯；具体岗位未注明。正文仅给 9 月 21 日，年份未注明。作者自述一面后继续等待流程；不把发帖时间或个人实习背景补成岗位信息。

按真实原编号顺序恢复可见问题；原文编号6、11、18、26未出现，不补造缺失题。被遮蔽的平台与创建耗时项目不恢复名称；本页不新增未经核实的知识绑定。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一个简单的自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

<p>简洁介绍真实经历、岗位相关能力、本人职责和可核验产物，不替候选人补履历。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）如果来实习，什么时候可以到岗？可以实习多久？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实说明能到岗的日期、每周时间、持续时长及学业约束；不承诺未确认安排。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）【算法题】IP + 端口 转成 uint64。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先确认 IPv4 还是 IPv6、端口范围与字节序。IPv4 按网络字节序编码32位，端口是16位，合成 uint64 可用 (ip32 << 16) | port，解析检查四段0—255与端口0—65535。IPv6 128位不能无损塞入64位；原题未说明IP类型。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）【算法题】对折链表</summary>
<p>关联知识点待核实。</p>
</details>

<p>先澄清“对折”的目标顺序。若为首尾交替重排，快慢指针找中点、原地反转后半段、交替合并，O(n)时间O(1)额外空间；原题未给完整示例，不假定其他版本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）【算法题】随机数生成 / 均匀抽样问题。 已知 rand16() 是 0-65535 范围的随机数生成器，要求写一个函数能随机从编号 0-30w-1 的员工中均匀抽出 1w 人</summary>
<p>关联知识点待核实。</p>
</details>

<p>假设 rand16 各次独立均匀，组合两次得到均匀32位 x。求相应范围 m 的随机数时拒绝 x >= floor(2^32/m)*m，再取 x%m，避免模偏差。无放回抽1万人可建0—299999数组，用部分Fisher–Yates，每步在剩余区间均匀抽交换并输出；时间O(N+k)含初始化、空间O(N)，也可用稀疏映射省空间。不要以可能重复的独立抽样代替无放回合同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）你现在还在字节那边实习吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实交代当前实习状态及离职/入职时间，原文没有实际答复。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）你所在的团队主要做什么？你个人主要负责什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>分别说明真实团队职责、参与项目和自己负责的模块，避免把团队整体产出归个人。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）你们团队的研发流程是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>沿真实需求、设计、代码评审、测试、发布与回滚介绍流程，并说明自己实际参与的环节。原帖未给团队具体流程。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）你们团队平时的研发节奏怎么样？</summary>
<p>关联知识点待核实。</p>
</details>

<p>以实际迭代频率、发布窗口、质量门和故障处理说明，不把个人观察包装成企业统一规范。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）整体系统架构是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>从入口、业务模块、状态存储、外部依赖和授权边界说明真实架构，并选一次请求展开。原文未公开完整系统，不能补造组件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）这个 ** 平台主要解决什么问题？它的作用是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>平台名称被遮蔽，只能解释回答路径：明确真实用户、任务、输入输出和可验收价值；不恢复该关键词。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）你提到优化了 ** 创建耗时，一般做这种性能优化时，你的思路是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>创建耗时相关名称被遮蔽。先冻结同一负载，对比阶段耗时：排队、资源准备、初始化、外部依赖和确认。找到真实瓶颈后改一个变量，并测吞吐、尾延迟与正确性。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）回到你这个 **创建耗时优化案例，目前还有没有进一步的优化空间？</summary>
<p>关联知识点待核实。</p>
</details>

<p>以当前基线和Trace定位剩余长尾，评估预热、复用、并行独立步骤或批量化的实际收益与成本。遮蔽的对象及实际实现未知，不声称已有优化。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）最有挑战的事情是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>选真实难点，讲约束、根因、方案对照、本人工作与验证结果；原文无具体难点答案。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）你提到凭证托管比较复杂，复杂性具体体现在哪里？</summary>
<p>关联知识点待核实。</p>
</details>

<p>凭证托管应限定来源与使用目的、最小权限、有效期限、轮换撤销和审计。运行时按授权领取短期凭证，不在日志或模型上下文泄漏秘密；原文未给真实实现，不能补造供应商或密钥方案。</p>

<details data-knowledge-key="agent-human-in-loop">
<summary>（16）你简历中提到一个转人工的 Agent 案例。如果要搭建一个 Agent，需要重点考虑哪些问题？需要做哪些事情？</summary>
</details>

先定义任务范围、成功条件和哪些情况转人工，保存目标、已知事实、动作与未完成状态。接管时暂停自动执行并转移任务所有权，交付足够的证据与上下文；人工处理后是结束还是恢复，需要明确状态和权限。出现转人工界面不证明后台已经停止。

教学例子：问题缺少必要权限而转人工后，Agent 不再继续重试写工具；人工处理完成时记录结果和后续允许范围，再决定是否恢复。这个流程仅用于说明设计，原文没有披露候选人的真实接管协议。

知识导航：[Human-in-the-loop 审批与人工接管](../../../knowledge/llm/agent/agent-human-in-loop.md)。

<details data-knowledge-key="agent-skill-design">
<summary>（17）Agent 中的这些 Skill 应该怎么构建？</summary>
</details>

围绕一类具体任务写明触发与不适用条件、输入输出、步骤、失败处理和验收标准；正文精炼，重资料按需加载，工具调用仍受执行层权限限制。用正常、相近任务误触发与异常用例评估，再以版本化方式迭代，而不是把一次成功对话直接变成永久规则。

教学例子：一个只读排障 Skill 应能在对应任务中选对日志工具，并在写配置请求超出授权时停止；测试还要包含不相关问题，检查它是否误触发。此例不是作者已有 Skill 的实测结果。

技术核对：[Agent Skills 规范](https://agentskills.io/specification)。

知识导航：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（18）你们日常开发过程中会使用哪些 AI 产品 / AI 工具？</summary>
<p>关联知识点待核实。</p>
</details>

<p>列举真实使用的产品与任务，区分辅助理解、代码建议和自动执行；没有使用记录不冒充。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）你们平时写代码主要使用哪些 AI Coding 工具？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按真实团队使用情况说明编辑器/CLI等开发工具与质量规则，不代企业承诺某一产品。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）你自己平时主要使用什么 AI Coding 工具？</summary>
<p>关联知识点待核实。</p>
</details>

<p>用一个实际案例说明个人使用的工具、输入、生成内容、本人审查和测试；没有实际使用不填。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）公司不会统一提供这些 AI Coding 工具吗？需要自己购买吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按实际授权和公司政策说明由谁采购或提供。原文未记录费用安排，不补造企业报销规则。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）你平常主要使用什么大模型？</summary>
<p>关联知识点待核实。</p>
</details>

<p>说真实模型名称/版本、任务与选择依据，比较质量、时延、可用性和成本；原文没有候选者配置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）使用大模型时，你会关注它的使用成本 / Token 成本吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按任务聚合输入、输出、缓存和全部重试用量，依实际价格与版本计算，另计工具和子任务成本；同时看每个合格任务成本，不只单次token。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（24）你了解大模型的幻觉问题吗？</summary>
</details>

可以把它理解为生成了与事实、输入或可用证据不一致的内容。语言生成的流畅性并不保证事实正确；知识不足、材料过时冲突或输入误导都可能导致貌似合理的错误。应按失败层定位，结合可信检索、工具核验、证据不足时拒答与任务评测，不能声称一种提示词能消除幻觉。

教学例子：知识库只有旧版本配置，模型流畅地解释它，不一定是表达能力问题，而可能是证据版本错。修复数据并回归同类样本，比单纯要求“回答得更自信”更有意义。

技术核对：[TruthfulQA：模型可能模仿文本中的错误](https://arxiv.org/abs/2109.07958)。

知识导航：[大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（25）大模型的幻觉是怎么产生的？为什么会产生幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

<p>幻觉不是单一故障：训练目标优化语言预测、证据缺失或冲突、推理和检索错误均可能造成不实输出。把错误分为来源、上下文、生成等层做回归，不承诺RAG或微调完全消除。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）一般大模型的训练过程了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>通常先预训练学习 token 分布，再按需要做监督微调和偏好优化等后训练，随后独立评测和部署。并非每个模型都用同一套流程，每阶段数据与目标要区分。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（27）你做过知识库 / RAG，它的基本原理是什么？</summary>
</details>

RAG 把外部证据送入生成流程，检索只是其中一环。关键词检索常用倒排索引寻找词项，向量检索按表示空间的距离找语义候选；大规模近似索引以召回和资源成本作权衡。两路结果可以互补，但都需权限、版本和最终证据校验；原文没给出向量算法名称，不能补成候选人使用了某个索引。

教学例子：错误码适合精确词项匹配，口语描述适合补充语义检索；两路召回后仍要检查片段是否真的回答当前问题。主题相关的段落不能自动证明生成结论正确。

技术核对：[RAG：生成结合外部记忆](https://arxiv.org/abs/2005.11401)。

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（28）你刚才提到了一些向量检索算法 / 索引，这些算法的具体原理清楚吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>向量检索先确定距离度量、维度和精确基线；HNSW借多层近邻图近似搜索，IVF先分桶再探测候选，PQ用子向量码本压缩表示。各自构建、内存、过滤、更新和召回代价不同，原文没给具体算法，不能称其实际使用某项。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）传统的搜索引擎是怎么实现搜索的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>传统词法搜索经解析分词、建立倒排索引和候选匹配，再用BM25等相关性与业务特征排序；需要处理词项、字段、别名、权限与更新。具体引擎实现和评分函数按版本确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）协同过滤的原理是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>协同过滤依赖用户–物品交互的相似关系，不要求文本内容相似。用户近邻法根据行为相似用户推荐物品；物品近邻根据共现推荐，矩阵分解可学习潜在因素；稀疏数据、冷启动和偏差需验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）如果真的要实现一个协同过滤推荐功能，具体应该怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>

<p>收集获准交互并构造用户–物品稀疏矩阵，按时间切分训练/测试，计算相似度或学习表示，生成未交互候选再排序。用Recall@K、NDCG和线上任务指标评估，处理新用户、热门偏置、过期兴趣与隐私边界。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）假设让你设计一个 12306 购票系统，你会怎么设计它的整体架构？</summary>
<p>关联知识点待核实。</p>
</details>

<p>以车次、日期、区间和席位为核心库存，先定义不可超卖的权威事务规则。入口有界准入、队列削峰，查询可缓存但下单需权威校验，稳定订单幂等键防重；预留/支付/释放有明确状态和超时对账，支持失败恢复及热点隔离。原题是设计，不宣称复刻12306内部实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）消息队列除了你刚才说的用途，还有什么作用？</summary>
<p>关联知识点待核实。</p>
</details>

<p>MQ可解耦、削峰、异步处理、事件分发与按条件重放；顺序、投递质量、积压和持久化取决于产品与配置。消费端仍需业务幂等、重试和失败处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）你的简历主要写 Java 和 Go，你在字节这段实习也是用 Go 开发吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实说明真实项目语言和使用模块，不根据简历语言推断团队全部技术栈。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）为什么你笔试写代码的时候使用的是 Java，而不是 Go？</summary>
<p>关联知识点待核实。</p>
</details>

<p>说明实际选择依据，如熟悉标准库、实现速度与正确性；不把语言选择推断成工程能力排名。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）你学过 C++ 吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按真实学习和项目使用范围作答，未实际使用的机制明确只学习过。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（37）C++ 中的 `&amp;` 符号有什么作用？</summary>
<p>关联知识点待核实。</p>
</details>

<p>在C++中 & 可作取地址运算符、一元声明中的左值引用、二元按位与等；具体含义由语法位置和类型决定。引用需满足初始化与生命周期限制，不等同指针。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）C++ 中的 `&amp;&amp;` 是什么？还记得吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>&& 可作逻辑与，也可作右值引用；模板推导中的 T&& 在特定条件下是转发引用，通过引用折叠保留值类别。std::move只是类型转换，不自动移动资源。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）C++ 的智能指针了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>unique_ptr管理独占所有权；shared_ptr控制块维护共享计数，weak_ptr观察但不增加强引用。最后强引用释放对象，weak_ptr可lock安全尝试取得有效shared_ptr；计数线程安全不代表对象操作安全，循环强引用需处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（40）Redis 的基础数据类型以及底层实现原理了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按版本说明 String、Hash、List、Set、Sorted Set、Stream 等抽象类型与可能的内部编码。小对象和大对象会有不同表示，例如 listpack、intset、哈希或跳表，不能把逻辑类型和固定内存结构一一等同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（41）Redis 的 `String` 底层是怎么实现的？ - 这里实际涉及 Redis 的 SDS（Simple Dynamic String）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>SDS在缓冲数据前记录长度和分配容量并保留结尾兼容字节，可二进制安全、O(1)取长度并预分配减少反复分配。Redis对象还可能用整数或嵌入式编码，因此不等于所有String都独立分配同一种SDS。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（42）Redis 的 `Set` 底层是怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>Set支持成员唯一，具体编码依版本和数据分布，可用intset、hashtable及新版本的小集合紧凑编码。底层转换由配置、元素类型和大小触发；复杂度与编码相关，不能只背一种。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）MySQL 这块你了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>应说明自己实际使用过的MySQL功能、版本与项目场景，区分查询优化、事务、索引和复制恢复，未用过机制不冒充经验。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（44）简历上写了 B+ 树，能简单介绍一下 B+ 树吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>B+树是高扇出的平衡多路搜索树，内部页保存分隔键和子页指针，叶页保存索引记录并有序连接。InnoDB聚簇叶存行，二级叶含主键；路径访问高度通常较小。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（45）B+ 树执行增、删、查、改的时间复杂度分别是多少？</summary>
<p>关联知识点待核实。</p>
</details>

<p>传统均衡B+树查找、插入、删除的页访问数量通常随树高增长，约O(log_F N)，F是有效扇出；更新若涉及索引键可能表现为删除旧键插入新键。页内搜索、分裂合并、批量行操作及I/O缓冲会改变实际代价，不能承诺每次改都是固定O(1)。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（46）为什么 MySQL / InnoDB 使用 B+ 树作为索引结构，而不是其他数据结构？</summary>
<p>关联知识点待核实。</p>
</details>

<p>B+树以页为单位有较高扇出，减少随机页访问，叶序支持范围、排序与顺序扫描。数据库工作负载不只等值查找，实际性能仍受缓存、选择性与数据分布影响。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（47）为什么不用哈希表作为主要索引结构？</summary>
<p>关联知识点待核实。</p>
</details>

<p>哈希等值查找常见平均O(1)，但不自然支持范围扫描、顺序与排序前缀，碰撞与扩容也要处理。MySQL仍可能使用某些哈希结构，但InnoDB通用普通索引主要是B+树。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（48）为什么不用 B 树，而选择 B+ 树？</summary>
<p>关联知识点待核实。</p>
</details>

<p>B树内部节点也存数据或记录指针，B+树把记录集中至叶，内部页可容纳更多分隔键且叶有序连接，适合页I/O和范围扫描。B树也是合理选择，不能声称所有数据库索引只能B+树。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（49）为什么不用红黑树作为 MySQL 索引？</summary>
<p>关联知识点待核实。</p>
</details>

<p>红黑树是平衡二叉结构；页式存储下分支因子通常小，可能增加访问层次。B+树将更多有序键放在一页、叶序利于范围扫描。比较要按页访问和缓存，而不只说二者都是O(log n)。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（50）MySQL 并发访问时，B+ 树会不会产生并发冲突？</summary>
<p>关联知识点待核实。</p>
</details>

<p>会存在数据记录的事务冲突和内部页的物理并发冲突。InnoDB通过锁、MVCC及页级latch等机制协调；树分裂或合并是内部结构维护，不等于用户事务拿整棵树锁。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（51）在 B+ 树正常执行增删查改过程中，MySQL 的锁具体是怎么应用的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>区分事务锁与内部latch：普通一致性读多由MVCC实现，写入或锁定读根据索引和隔离级别获取记录锁、必要时间隙/临键锁；内部遍历及页更新需要短期同步。具体锁范围应查执行计划和锁监控，不能把B+树每层节点都当事务行锁。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（52）大数据处理组件了解哪些？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按实际任务了解批处理、流处理、消息队列和存储，例如Spark、Flink等的执行模型与资源特点。列出真实使用与只了解的组件，按延迟、吞吐、容错、状态和运维选型。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（53）你了解哪些常用设计模式？</summary>
<p>关联知识点待核实。</p>
</details>

<p>可说明策略、工厂、适配器、观察者等模式的具体问题与代价，不只背分类。选择模式应让变化点和依赖更清楚，而非为了模式增加类数。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（54）能举一个你实际使用设计模式的例子吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>给出真实项目的变化点、采用的模式、原方案与改后验证。原文没提供实例，不替候选人编造设计经验。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（55）实习过程中学到了什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>挑真实实习事件说明能力变化、技术取舍和可验证结果，也可以解释尚不足之处，不补造绩效。</p>

候选人反问；原文只写“反问”，没有具体问题或回答，后续等待流程为本人自述。
