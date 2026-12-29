### 小红书一面：检索评测、上下文压缩与任务幂等

公司：小红书；轮次：一面。原记录标题标注“10.21”，未明确面试年份。原文讨论 Agent 平台项目，没有明确正式岗位名称。按原帖25个面试官问题记录；26是候选人的反问。以下短答为编辑补充，不能视为现场回答或实测收益。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）先介绍你自己的工作。</summary>
<p>关联知识点待核实。</p>
</details>

说明本人实际工作、职责和可验证结果。

<details data-binding-status="pending_semantic_verification">
<summary>（2）你这里的 Agent 平台包括哪些功能？</summary>
<p>关联知识点待核实。</p>
</details>

按真实平台模块、用户、输入输出及接口列功能，未披露内容不补。

<details data-binding-status="pending_semantic_verification">
<summary>（3）选一个你独立完成的模块，从需求、方案、验收讲一下。</summary>
<p>关联知识点待核实。</p>
</details>

选真实负责模块，需求约束、备选、实现和验收，保失败与结果证据。

<details data-binding-status="pending_semantic_verification">
<summary>（4）你怎么评估这套流程是合理、准确的？</summary>
<p>关联知识点待核实。</p>
</details>

定义可验证目标和不变量、代表输入、预期结果与独立评测；真实业务成功≠模型分数。

<details data-binding-status="pending_semantic_verification">
<summary>（5）如果让你设计边界，你会怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

说明任务、工具、数据及副作用边界；授权最小、范围和参数由可信服务检查。

<details data-binding-status="pending_semantic_verification">
<summary>（6）哪些功能已经投入使用？</summary>
<p>关联知识点待核实。</p>
</details>

按真实已投入使用的功能、版本和证据答，不能把demo当上线。

<details data-binding-status="pending_semantic_verification">
<summary>（7）哪些真实功能已上线？收集到什么反馈？</summary>
<p>关联知识点待核实。</p>
</details>

真实上线证据、反馈采集及统计分母；未公开数据不编。

<details data-binding-status="pending_semantic_verification">
<summary>（8）还原一下那个并发异常问题。</summary>
<p>关联知识点待核实。</p>
</details>

原文未公开并发异常具体场景，需复现输入、并发顺序、共享对象与错误日志，最小反例验证假设。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Service 里哪些字段被共享了？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未给具体字段；查看单例Service可变实例字段、缓存或共享集合，是否跨请求复用，不能猜实际字段名。

<details data-binding-status="pending_semantic_verification">
<summary>（10）怎样的执行顺序最终导致什么报错？</summary>
<p>关联知识点待核实。</p>
</details>

用并发时序证明共享字段交错如何错误，并对照日志/测试；原始报错未知不补。

<details data-knowledge-key="rag-evaluation">
<summary>（11）混合检索与 recall 的结果是否可信？</summary>
</details>

先由领域人员标注相关证据与必要事实，再分别评估召回、排序和最终答案。把调参题与冻结测试题隔离，换题时检查查询类型、代码版本和权限分布；100 道题上的好结果不能直接证明泛化。

“返回结果看着相关”不是可靠性证明。代码问答样本可保存：问题、仓库 commit、用户可见范围、必要文件/代码段、参考事实、不可声称的结论与是否应拒答。由熟悉代码的人初标，另一人复核争议；模型可辅助找候选，不能用被测检索器自己的结果充当全部真值。若问题需要两个文件共同解释，标注应保留两份证据，而非只存一句参考答案。

例如某题的必要文件为 `router.ts` 和 `policy.ts`，Top-5 只找到前者，则在这份完整相关集合标注下 Recall@5 为 1/2；不能因前者排第一就报 100%。文件很大时再核对相关片段是否真的入选，不能把命中文件名当成命中关键代码。若相关集合只做了候选池标注，必须披露可能漏标，避免把估算召回率当全库真值。

比较 BM25、向量、融合和重排时固定数据快照、权限、K 与样本。检索层看召回与排序；生成层看事实正确、引用支持与拒答；端到端还看任务成功、延迟和成本。换题测试保留未参与调优的题，按精确符号、多文件推理、版本变化、无答案和越权题分层报告。不要反复调优同一批 100 题后再把它称为独立测试集。

知识导航：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（12）每道题大概涉及哪些相关文件？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实题目关联文件及标注规则，记录文件版本、必要证据跨度；原帖没给数量。

<details data-binding-status="pending_semantic_verification">
<summary>（13）正确答案谁来标注？怎么标注？</summary>
<p>关联知识点待核实。</p>
</details>

领域人员独立标注所需证据与正确答案，必要双核冲突、冻结评测集，未知或多解标注规则明确。

<details data-binding-status="pending_semantic_verification">
<summary>（14）现在有 100 道题，换一批题这个机制还有效吗？</summary>
<p>关联知识点待核实。</p>
</details>

留出从未调参的题集、不同难度/来源切片，比较召回、排序、答题忠实与质量；不只在原100训练/调参题测试。

<details data-knowledge-key="prompt-context-compression">
<summary>（15）上下文压缩降低 token 消耗是怎么统计的？</summary>
</details>

usage 是具体供应商、具体调用的用量记录。应汇总业务调用、摘要、重试及其他模型步骤，在同任务与质量约束下比较净消耗；摘要保留来源和覆盖区间，用版本校验防止迟到旧摘要覆盖新决定。

先固定统计单位：一次请求、完整会话或一个合格任务。记录实际模型版本、供应商、调用类型、输入/输出用量、缓存相关字段、失败重试和结束原因。字段名与包含关系依具体 API 合同解释；不要把明细和总数重复相加，也不要把字符估算、缺失 usage 或流中途断开默认为零消耗。token 减少与费用减少分别计算，缓存计价、模型价格和输出变化都可能改变结论。

教学算例：同模型同口径下，基线业务输入 30,000、输出 2,000，共 32,000 token；优化后的业务输入 18,000、输出 2,000，另有摘要输入 4,000、输出 500，共 24,500。净减少 7,500，约 23.4%，而不是只比较业务输入就报减少 40%。这些是演算数字，不是原项目成绩；实际还应报告每个合格任务的费用、延迟与失败率。

模型 A 切到 B 时，应保留仍有效的用户目标、事实、来源和授权约束；模型名变化本身不意味着旧事实全部作废。但必须重算 B 的 tokenizer 与窗口预算，核对工具格式、摘要模板及适用版本，不复用 A 的推理缓存。摘要任务携带 `conversationId`、输入覆盖游标、摘要基准版本和适配配置版本；提交时原子比较版本。切换或新消息使版本前进后，迟到任务应丢弃或重建，不能覆盖当前视图。摘要只覆盖到消息 40，则 41 之后的用户纠正继续保留。

质量验收比较压缩前后的事实正确、否定约束、数字单位、引用、拒答与工具动作，覆盖多次压缩和切换模型的时序。若“只预览，别执行”在压缩后消失，即使 token 大幅下降也应判失败。

知识导航：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）你怎么理解实际返回的 usage 字段？它代表什么？</summary>
<p>关联知识点待核实。</p>
</details>

API usage通常报告输入/输出及提供方定义的缓存、推理等Token字段；按实际版本字段和收费口径区分，不能直接当字数。

<details data-binding-status="pending_semantic_verification">
<summary>（17）节省的量包括哪些？</summary>
<p>关联知识点待核实。</p>
</details>

同任务与同配置基础线，分输入历史、系统/工具、运行轮数、输出和缓存计量，报告总合格任务成本而不是只看某一轮。

<details data-binding-status="pending_semantic_verification">
<summary>（18）用户先用模型 A，后切到模型 B，摘要如何避免保留旧内容？</summary>
<p>关联知识点待核实。</p>
</details>

摘要是带版本和来源的工作视图，不保存某模型临时控制配置；切模型后重建工具/系统及当前条件，核旧摘要事实、未完成副作用和当前任务。

<details data-binding-status="pending_semantic_verification">
<summary>（19）省了这么多 token 后，问答质量有没有下降？</summary>
<p>关联知识点待核实。</p>
</details>

用固定任务评估回答正确/证据/关键约束保留、失败回放和成本；节省Token不证明质量不降。

<details data-binding-status="pending_semantic_verification">
<summary>（20）工具调用里的用户确认，也就是 human-in-the-loop 是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>

Human-in-the-loop要绑定明确动作、对象、参数指纹、身份和有效期，并在服务端实际执行时再次校验，审批不能由模型代签。

<details data-knowledge-key="agent-intent-clarification">
<summary>（21）用户说“用上次那个模型处理这张图”，但没说清模型和处理内容，Agent 如何补齐参数？</summary>
</details>

先从有来源的历史查找模型与操作候选，缺少关键槽位就澄清。形成确定参数后按动作风险决定是否审批；批准绑定具体调用快照，执行端仍独立检查类型、范围、资源归属、权限和有效期。

这里有三个不同问题：用户想做什么、用户批准了什么、服务端允许做什么。历史里可能有“模型 A 放大图片”和“模型 B 去背景”两次操作；“上次那个”不能让模型任意选一个。可以先做已授权的只读历史查询，展示最可能的模型与操作候选，仅问缺失的关键分叉；没有图像对象或操作目标时，不把默认值伪装成用户决定。

参数明确后，形成 `tool + modelId + imageId + operation + options` 的不可变快照。需要确认时展示实际模型、图片预览、操作、输出位置及可能费用，记录用户身份、快照哈希、权限范围、过期时间与调用 ID。用户批准“去背景”后若参数改成“重绘”，旧批准不能继续使用。等待状态持久化，重复审批回调通过状态版本与幂等键归并；拒绝、过期、接管分别有终态。

执行前依次校验 Schema、枚举和范围，查图片与模型是否存在，再检查图片属于当前用户、模型当前可用且主体有权调用。合法 UUID 不能证明资源属于该用户，JSON 合法也不能证明操作合意。审批等待期间权限可能撤销，因此恢复时重验，而非仅信任模型写出的 `approved=true`。已有明确、仍有效且覆盖相同参数的授权可复用；不为同一不变动作制造重复确认。

知识导航：[意图识别、澄清反问与对话路由](../../../knowledge/llm/agent/agent-intent-clarification.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（22）服务端是否要做类型、范围、资源存在性、权限等校验？</summary>
<p>关联知识点待核实。</p>
</details>

是。服务端验证类型、数值范围、资源真实存在与当前授权，再执行；JSON Schema只覆盖结构，不能证明业务权限。

<details data-binding-status="pending_semantic_verification">
<summary>（23）你用 MQ，并通过任务 ID 和状态判断命令幂等；如果发送端一个、接收端多个，会怎样？</summary>
<p>关联知识点待核实。</p>
</details>

多消费者可竞争任务，消息可能重复/重新投递；对稳定业务ID记录状态/唯一约束，采用原子领取和有界租期，写入事务维护业务幂等。

<details data-knowledge-key="agent-queue-worker">
<summary>（24）两个消费者同时接到待执行任务，如何避免多个消费者同时处理？</summary>
</details>

不要先读状态再无条件执行。用业务任务 ID 和原子条件更新取得执行权，结果与终态在同一事务提交后再 ACK。提交后 ACK 前崩溃可能重投，后续消费者读取已完成结果并确认，不重做副作用。

生产者只有一个不能消除重复：发送重试、消息重投、消费者崩溃都可能再次触达同一任务。竞争消费者通常分担投递，但“两个消费者同时看到待执行状态”的场景仍要用数据库原子性解决。教学示意为：`UPDATE jobs SET state='running', owner=:worker, version=version+1 WHERE id=:job AND state='queued'`，只有受影响行数为 1 的消费者取得本次执行权；其他消费者读持久状态，按进行中、完成或失败处理。

任务长时再增加租约和递增的所有权代次。心跳、完成提交都校验当前 owner/代次；旧 Worker 超时后恢复，不能覆盖新 Worker 的结果。租约本身不能阻止外部系统的重复写，邮件、创建资源等副作用还需稳定业务幂等键与状态查询；结果未知时先对账。

以手动确认的 RabbitMQ 为机制示例：连接或通道关闭会让未确认投递重新排队，消费者必须能够处理重投；原帖没有注明使用哪种 MQ，不能把该机制直接当作原项目配置。[RabbitMQ 4.4：确认与自动重投](https://www.rabbitmq.com/docs/confirms#automatic-requeueing)

如果业务结果和 `completed` 已在一个 MySQL 事务提交，随后进程在 ACK 前崩溃，新消费者应按任务 ID 读出完成状态与已有结果，然后确认这次投递。若业务写库、状态更新分成两步，或副作用在外部服务，则存在“效果发生、状态未记录”的窗口，需业务唯一约束、贯穿下游的操作 ID 或对账协议；不能宣称 MQ + 状态字段就实现跨系统严格只执行一次。也不能在发现 running 后直接丢掉唯一通知而没有可靠租约恢复扫描器。

知识导航：[队列、Worker 与长任务执行](../../../knowledge/llm/production/agent-queue-worker.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（25）任务结果已写 MySQL，但 ACK 前消费者进程崩了，会怎样？</summary>
<p>关联知识点待核实。</p>
</details>

结果已落库但ACK丢失会导致再次投递；消费者按同业务请求/幂等记录返回既有结果，业务写与去重状态最好同事务；不重复执行。

## 其他环节

原帖反问后自述约1小时收到二面邀约，非正式二面结果。

