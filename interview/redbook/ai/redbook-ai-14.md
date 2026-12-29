公司：小红书；来源将方向记为 PE、轮次记为一面，标题给出 3 月 25 日但未明确年份，部门未明示。按35个原编号问题记录，候选人反问另记；原作者自述一面通过。以下解答、故障例子与设计方案均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）介绍实习时的主要工作</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际实习目标、模块、贡献和可验证结果进行介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）本科时是否做过服务端相关项目</summary>
<p>关联知识点待核实。</p>
</details>

依据实际本科项目交代职责、接口和数据/上线测试，没有不补。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Java垃圾回收机制</summary>
<p>关联知识点待核实。</p>
</details>

GC从根可达性等判断对象活性，采用标记清扫、复制、压缩等算法，分代/分区与并发阶段取决于收集器版本。引用关系、资源释放和内存屏障等需按实际机制。

<details data-binding-status="pending_semantic_verification">
<summary>（4）会存在内存碎片化之类的问题吗</summary>
<p>关联知识点待核实。</p>
</details>

可能。标记清扫留下不连续空洞，压缩/复制改善碎片但有迁移成本；大对象、特定区域或本地内存仍可出现碎片，按收集器和实际日志分析。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Java Spring的Bean的生命周期是什么样子的</summary>
<p>关联知识点待核实。</p>
</details>

Spring Bean一般实例化→依赖注入→Aware回调与BeanPostProcessor初始化前→初始化（如@PostConstruct、InitializingBean、定制init）→初始化后（可代理）→使用→容器销毁时回调；作用域、处理器与版本影响，prototype通常容器不管理完整销毁。

<details data-binding-status="pending_semantic_verification">
<summary>（6）介绍Java多线程</summary>
<p>关联知识点待核实。</p>
</details>

线程可通过Thread/Runnable启动，任务通常经Executor管理；共享状态用锁、原子、并发容器、正确发布，分清可见性/原子性/有序性；不要盲增线程数。

<details data-binding-status="pending_semantic_verification">
<summary>（7）轻量级锁自旋失败，转换为重量级锁的过程是什么样子的</summary>
<p>关联知识点待核实。</p>
</details>

不同JDK锁实现演进，旧HotSpot典型轻量锁CAS获取/尝试自旋，竞争持久在线会膨胀为ObjectMonitor并借阻塞/唤醒治理；不是固定自旋次数，也不能把旧偏向锁叙述套到所有现代版本，按实际JDK源码。

<details data-knowledge-key="distributed-id">
<summary>（8）如果要设计一个高并发的订单号生成器，要求全局唯一且可以递增，应该怎么设计</summary>
</details>

唯一、时间趋势有序、单实例递增和跨实例严格递增是不同承诺。若只需近似时间顺序，可评估带时间前缀且治理好节点身份与时钟的方案；若要求先完成的一次发号之后，下一次调用一定取得更大号码，就要明确统一协调的发号顺序、持久化和故障恢复合同。号段减少中心往返，但只保证段内顺序。

教学反例：实例 A 领到 1—10，B 领到 11—20，B 发出 11 后 A 仍可发出 2。号码没有重复，却不满足跨实例按实际发号先后递增。[PostgreSQL 18 序列文档](https://www.postgresql.org/docs/18/sql-createsequence.html)也用多会话预缓存说明这种区别，且指出未使用缓存与回滚可能留下空洞。

[RFC 9562 的 UUIDv7](https://www.rfc-editor.org/rfc/rfc9562.html#section-5.7)使用毫秒时间前缀并允许额外的同毫秒单调机制；这并不自动产生跨机器的严格全序。类似地，[ShardingSphere 的 Snowflake 源码](https://shardingsphere.apache.org/statistics/staging/xref/org/apache/shardingsphere/infra/algorithm/keygen/snowflake/SnowflakeKeyGenerateAlgorithm.html)展示了 worker 身份、序列耗尽等待与时钟回拨处理；采用这类方案需要治理相应依赖，不能只背一个位数布局就宣称高可用且绝不重复。

若业务确需严格发号顺序，可以将分配放入受协调、持久化的顺序服务，并按故障模型验证非重叠调用的顺序；不能又用各实例任意预取号段削弱承诺。保留落库唯一约束，区分发号顺序与订单提交/支付顺序，JS/JSON 传输大整数还应避免 number 精度损失。原问未给吞吐、延迟、位宽和容错目标，不能替它指定唯一最佳方案。

延伸阅读：[分布式唯一 ID：生成、顺序性与时钟边界](../../../knowledge/backend/storage/distributed-id.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）能介绍一下上下文工程和Harness工程的区别吗</summary>
<p>关联知识点待核实。</p>
</details>

上下文工程组织模型实际能看到的任务、证据、历史和工具信息；Harness提供工具执行、状态、权限、预算、检查点和独立验证的工程环境，上下文是其中重要部分但不是全部。

<details data-binding-status="pending_semantic_verification">
<summary>（10）上下文summary的策略是什么样子的</summary>
<p>关联知识点待核实。</p>
</details>

当输入或任务阶段达到预算时，保目标、关键事实、来源、限制与未完成副作用，切分原消息跨度进行抽取/结构/摘要，验证后版本化提交，旧异步摘要不能覆盖新决定。

<details data-knowledge-key="prompt-context-compression">
<summary>（11）怎么去缓解内容被压缩导致结果失真的问题</summary>
</details>

把原始记录作为可回查的事实源，摘要只保存当前任务需要的目标、约束、已确认事实、未解决问题和证据索引。数字、否定、权限、承诺和待完成动作要单独核对，关键字段可保留结构化形式；压缩后检查任务仍能继续，缺证据时回读，不能把更短直接等同质量更好。

教学例子是原文写“预算不超过 300，仍未确认下单”，摘要却变成“预算 300，已下单”。字数减少了，约束与状态却改变。可以把预算比较符、币种、订单状态和来源记录分成字段，在压缩前后做一致性检查，而不是只对两段自然语言再求相似度。

[Anthropic 的上下文工程文章](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)讨论 compaction、结构化笔记与按需回查。它说明的是工程策略，不给所有任务一个通用压缩率；当前任务的关键约束可能比旧闲聊更值得保留。

不要让摘要覆盖原始证据。为原记录保留可访问索引，摘要带版本和未解决项；当来源撤回、状态变化或摘要无法支持下一步动作时重新核对。验证应测关键事实保留、下一步任务成功与错误承诺，而不只测省下多少 token。原帖没有摘要算法、上下文规模或效果数据，以上是教学方案。

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（12）RAG文档的分片策略是怎么样子的</summary>
<p>关联知识点待核实。</p>
</details>

按文档类型、语义/结构和证据需求切片，保标题与来源跨度，限制过长/过碎及重叠；用固定评测测覆盖/排序、答案和成本，避免一刀切token数。

<details data-binding-status="pending_semantic_verification">
<summary>（13）假设召回的一个片段不足以解决问题，怎么优化</summary>
<p>关联知识点待核实。</p>
</details>

扩大有界候选，取相邻段/父段、标题层级或关联文档，必要补查多路且保来源、权限；仅增加上下文未必提高正确性。

<details data-binding-status="pending_semantic_verification">
<summary>（14）对于更深入的场景，比如文档有语义或组织关系，召回的片段可能指向别的文档，怎么优化</summary>
<p>关联知识点待核实。</p>
</details>

建立结构/引用关系和图索引，沿有权访问且可信关系扩展多跳证据，限制深度/预算并记录路径；引用文档不存在或权限不允时标缺口，不由模型臆造关系。

<details data-binding-status="pending_semantic_verification">
<summary>（15）了解过 Agentic search 吗</summary>
<p>关联知识点待核实。</p>
</details>

Agentic search按任务状态动态提出查询、验证证据与继续/停止；相比固定单次检索更灵活但成本及循环风险高，需预算、查证和评估。

<details data-binding-status="pending_semantic_verification">
<summary>（16）React 和 Plan Execute模式的区别</summary>
<p>关联知识点待核实。</p>
</details>

若原文React指ReAct，依据观察逐步行动；Plan-and-Execute先形成依赖/阶段目标再执行，可按结果重新规划。可组合，原文拼写不等同UI React。

<details data-knowledge-key="agent-paradigms">
<summary>（17）如果是比较复杂的场景，既需要 Plan Execute，又需要 React 及时感知进度或外界信息并做反馈调整，这种场景需要怎么设计</summary>
</details>

外层保留有依赖和验收条件的计划，内层根据当前观察选择工具并执行一个步骤；完成、失败或关键假设变化时，再把证据交给规划器修订剩余计划。计划提供全局结构，行动反馈提供动态调整，两者都受权限、总预算和停止条件约束；不能重规划时把已完成副作用全部重做。

教学任务是生成采购比较报告：外层规划资料范围、比较维度和报告产物，执行层检索、读取与核对证据。若某资料不可访问，就更新该子目标的状态与替代来源，而不是继续假定它已读；若需求改变，重排受影响步骤，保留仍有效的结果。

[LangChain 的 Plan-and-Execute 架构文章](https://www.langchain.com/blog/planning-agents)将 planner 与 executor 分开，并描述执行后选择结束或重规划的流程。它是一个具体工程例，不能把“不允许重规划”当作所有 Plan-and-Execute 的定义，也不能把某次架构实验的提速数字套到自己的系统。

执行状态应保存步骤身份、输入版本、依赖、证据和终态，修改计划时处理失效结果与正在运行的任务。每次重规划也消耗同一总预算，重复动作和无新证据要能触发停止或澄清。验收依赖实际产物和证据，模型说“计划完成”只是待核对的信号。

延伸阅读：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（18）项目是否拿到上线后的测试数据</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实部署版本、负载、测试集与指标报告；原帖无实际数值或上线配置。

<details data-binding-status="pending_semantic_verification">
<summary>（19）假设项目需要升级，需要定位到具体出问题的代码，怎么做</summary>
<p>关联知识点待核实。</p>
</details>

定位具体代码先冻结版本、请求ID和复现条件，沿日志/trace/关键状态找最早偏差，缩小差异，写可复现测试后最小修复并回归。

<details data-binding-status="pending_semantic_verification">
<summary>（20）假设没有堆栈报错，怎么做</summary>
<p>关联知识点待核实。</p>
</details>

无堆栈时从用户影响、指标、日志、追踪、状态和最近变更逐层定位，增加受控观测并隔离重放，不在生产随意反复触发副作用。

<details data-binding-status="pending_semantic_verification">
<summary>（21）现在需要做成通用平台或工具，给所有业务使用，怎么设计这样一套工具</summary>
<p>关联知识点待核实。</p>
</details>

统一服务注册/日志指标trace与证据访问、版本及权限，在受控适配器下做规则或模型提出排障假设，记录真实证据、失败和人审。先用基线任务评估，不能伪造适用所有业务。

<details data-binding-status="pending_semantic_verification">
<summary>（22）怎么把人在排查问题中积累的经验给到系统</summary>
<p>关联知识点待核实。</p>
</details>

将人类经验沉淀为经核实runbook、故障样本、适用条件与证据来源，版本化并明确权限。模型可检索/提出建议，需对应当前环境验证，不能盲复用旧措施。

<details data-binding-status="pending_semantic_verification">
<summary>（23）大模型的工具调用能力是什么</summary>
<p>关联知识点待核实。</p>
</details>

模型依据工具定义生成调用提议；宿主验证工具、完整参数、权限和业务条件，再执行并关联真实结果，失败/未知副作用需对应状态合同。

<details data-binding-status="pending_semantic_verification">
<summary>（24）MCP和Skill的区别是什么</summary>
<p>关联知识点待核实。</p>
</details>

MCP规范客户端与工具/资源服务互操作；Skill描述可复用任务方法，可携文件或脚本并渐进加载；可组合不互斥，工具权限独立。

<details data-binding-status="pending_semantic_verification">
<summary>（25）介绍CNN和Transformer的区别</summary>
<p>关联知识点待核实。</p>
</details>

CNN卷积局部共享权重，适于空间/局部结构及层叠扩大感受野；Transformer以注意力为核心允许跨位置交互并结合位置表示。不同变体有局部/稀疏机制与计算权衡，非绝对替代。

<details data-binding-status="pending_semantic_verification">
<summary>（26）为什么位置编码能够体现句子中分词的关系</summary>
<p>关联知识点待核实。</p>
</details>

注意力本身在无位置信息时对置换不编码顺序；加入绝对、相对或旋转位置表示让注意力分数/表示包含相对或绝对位置关系，但不保证模型理解所有语法。

<details data-binding-status="pending_semantic_verification">
<summary>（27）为什么说模型有上下文限制</summary>
<p>关联知识点待核实。</p>
</details>

模型训练和推理支持的序列容量、位置表示/外推、显存和Attention复杂度、KV cache及服务时延共同限制可用上下文；窗口内可见也不等于可靠使用。

<details data-binding-status="pending_semantic_verification">
<summary>（28）像 Cloude 这种模型，上下文窗口可能只有 200K，并不大，为什么不做得更大一些呢</summary>
<p>关联知识点待核实。</p>
</details>

原文Cloude及200K是历史追问假设，不认证具体型号。增大窗口需训练适应、长序列算力/显存、KV缓存与延迟成本，还需证明长距离质量；部分任务检索/分块更高效。

<details data-binding-status="pending_semantic_verification">
<summary>（29）模型的参数量是什么时候定的</summary>
<p>关联知识点待核实。</p>
</details>

架构设计确定层数、隐藏维、注意力头、FFN、词表等，从而决定训练前参数量（MoE还区分总参数与每token激活参数）；微调冻结部分参数不代表架构必然变小。

<details data-binding-status="pending_semantic_verification">
<summary>（30）为什么提供这么多不同参数量的模型</summary>
<p>关联知识点待核实。</p>
</details>

不同规模在任务质量、吞吐、时延、显存/成本间取舍，用同任务实测；大参数不保证每个任务都更好，蒸馏等可能让小模型适合特定任务。

<details data-binding-status="pending_semantic_verification">
<summary>（31）像模型上层的 SFT、Lora 这些微调，之前有做过吗</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实训练、数据、模型和可验证输出说明。SFT是监督示范学习，LoRA是参数高效适配，可以一起用；没有实际调过不包装。

<details data-binding-status="pending_semantic_verification">
<summary>（32）RL和SFT的区别</summary>
<p>关联知识点待核实。</p>
</details>

SFT用标注示范和交叉熵等目标学习；RL用交互/采样后的奖励信号优化策略，可能按偏好或可验证结果提供奖励。RL不必表达成每条确定性标准答案，实际变体与配置需核。

<details data-binding-status="pending_semantic_verification">
<summary>（33）RL的数据源从哪里来</summary>
<p>关联知识点待核实。</p>
</details>

RL中的奖励信号可来自人工偏好/评分、训练的奖励模型、可验证规则/执行环境、线上受控反馈或模拟器。训练与独立留出分离，治理奖励作弊、数据权限和质量。

<details data-binding-status="pending_semantic_verification">
<summary>（34）鸿蒙的 ARKTS 你觉得和安卓有什么区别</summary>
<p>关联知识点待核实。</p>
</details>

ArkTS为HarmonyOS开发语言/生态，Android常用Kotlin/Java与不同框架和生命周期；应按系统版本、UI/运行时及原生能力比较，不把语言与操作系统同一维度。实际项目未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（35）它的整个应用的启动链路是怎么样的</summary>
<p>关联知识点待核实。</p>
</details>

按实际HarmonyOS或Android生命期与版本，从启动入口/进程初始化、应用组件/页面生命周期、路由、渲染资源和首屏追踪说明，原题未明确具体平台链路版本，不能据此补内部步骤。

## 其他环节

候选人反问岗位情况，对方据作者转述希望全栈AI赋能；不作公司统一政策。



## 延伸阅读（非原题主绑定）

- [PostgreSQL 18：序列缓存与发号顺序](https://www.postgresql.org/docs/18/sql-createsequence.html)
- [RFC 9562：UUIDv7 时间前缀](https://www.rfc-editor.org/rfc/rfc9562.html#section-5.7)
- [Apache ShardingSphere：Snowflake 源码](https://shardingsphere.apache.org/statistics/staging/xref/org/apache/shardingsphere/infra/algorithm/keygen/snowflake/SnowflakeKeyGenerateAlgorithm.html)
- [Anthropic：上下文工程、按需取回与压缩](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [LangChain：Plan-and-Execute 与重规划](https://www.langchain.com/blog/planning-agents)
