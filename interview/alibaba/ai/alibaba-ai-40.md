淘天 Agent 开发岗位面经，原文记录了 18 个问题，涉及并发搜索、Kafka 长时任务、多智能体协作、记忆与检索，以及 CNN/ResNet 和 AI 编程。未说明具体轮次、面试时间与结果。除明确标出的作者简答外，下文短答均为编辑整理的备考思路，不代表作者实际方案；缺少细节的问题保留待补。

<details data-binding-status="pending_semantic_verification"><summary>（1）拷打实习</summary><p>关联知识点待核实。</p></details>
<p>原文未记录实习岗位、本人职责或具体追问，保留待补；不替作者补写项目、成果和技术方案。</p>

<details data-knowledge-key="os-thread-sync"><summary>（2）并发搜索场景下，主线程起了多个子线程后，怎么和它们通信以知道任务全都做完了？</summary></details>
<p>先明确预期任务ID、总截止时间和全部结束/全部成功的区别。登记后有界启动，保留Future或等价句柄，等待全部终态并逐项读取结果与异常；超时列出未完成项，按业务决定部分结果或取消。若用计数器加条件变量，登记、失败路径递减和条件重检必须完整。原文未指定语言，不能直接认定项目使用Java。</p>

<details data-knowledge-key="kafka-core"><summary>（3）为了提速引入了 Kafka，但 Kafka 本身是异步组件，会不会反而导致任务流转变得更慢？</summary></details>
<p>异步可让入口更早受理，但端到端仍经过发送、确认、排队、消费与结果回传，单任务可能更慢；吞吐收益来自缓冲、批量与可并行执行。固定输入与可靠性预算，分别测受理、生产确认、排队年龄、执行耗时和完成P95/P99，再判断Kafka是否值得。</p>

<details data-knowledge-key="kafka-core"><summary>（4）流量变大后，每个任务拆解并发大量消息，Kafka 会不会变成系统的性能瓶颈？</summary></details>
<p>作者记录回答了限流桶策略、结合业务使用频次限制。教学展开：估算任务速率乘fan-out及重试/结果消息量，检查分区热点、生产等待、Broker请求延迟、消费lag与下游容量。限流限制进入速度，不增加处理能力；配合单任务在途上限、租户预算、降级与容量测试，避免仅把积压搬进队列。</p>

<details data-knowledge-key="async-job-queue"><summary>（5）扫表和用消息中间件（如 Kafka 双 Topic）管理长时任务状态，各自的优缺点是啥？</summary></details>
<p>按state/nextRunAt索引分批扫表易于集中管理状态与取消，但唤醒延迟、数据库负载和领取竞争需控制。任务Topic加结果Topic利于事件解耦，却增加重复、迟到、投影恢复和跨系统一致性成本。可比较持久任务表加outbox通知、补偿扫描的方案；双Topic是应用协议，不自动提供状态机或精确定时。</p>

<details data-knowledge-key="multi-agent"><summary>（6）详细介绍一下你项目里的多智能体协同策略，三层 Agent（Root、Main/Fallback、Sub-Agent）是怎么互相配合流转的？</summary></details>
<p>原文只给出Root、Main/Fallback、Sub-Agent角色名，不能据此还原项目。可按目标分解、领域决策、具体执行解释一种条件化方案，说明每层输入输出、预算、失败/回退条件与终止标准；Fallback何时触发需项目证据。在同总预算下比较单Agent、两级、三级，证明中间层动态决策的价值。</p>

<details data-knowledge-key="agent-multi-agent-messaging"><summary>（7）如果主 Agent 决定越过第二层直接调底层的子 Agent，上下文信息是怎么跨层传过去的？</summary></details>
<p>作者记录通过解析JSON传递意图，并共用主线程/连接。教学展开：JSON是载荷格式，共用线程或连接不等于自动共享上下文。直接调用子Agent仍须映射目标、租户权限、任务ID、截止时间、版本与必要证据，保留计划关联，并明确谁接管中间层校验、预算和结果合并；检查实际输入快照。</p>

<details data-knowledge-key="rag-multi-query"><summary>（8）补充检索是如何评估数据质量并触发的？你怎么保证二次检索能搜到之前没搜到的内容？</summary></details>
<p>按权限、来源版本与有效期过滤后，分别检查相关性、子问题覆盖和证据冲突；无候选或关键证据缺失才触发有预算补查。针对缺口改写或换获准链路，保存两轮稳定ID与内容指纹，去重后检验新增有效证据和最终答案。无法保证二次必有新事实；无增量或超时就停止并说明证据不足。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）怎么避免大模型检索到网上被 AI 批量生成的虚假垃圾数据（防止 GU 投毒）？</summary><p>关联知识点待核实。</p></details>
<p>原文保留“GU 投毒”但没有解释 GU。应先补清术语与场景，不能猜成某一种攻击；当前不据此关联具体安全知识。</p>

<details data-knowledge-key="agent-memory"><summary>（10）短期对话记忆和长期记忆分别是怎么提取和存储的？</summary></details>
<p>短期记忆保存会话内消息、任务状态和工具结果，按预算摘要/裁剪，按恢复需求做检查点。长期写入先抽取事实、偏好、决定或经历候选，保留主体、来源、时间、有效期，经授权与事实检查后持久化；按查询选择关系、词法或向量索引。临时要求和模型推断不能直接成为永久用户事实。</p>

<details data-knowledge-key="agent-memory"><summary>（11）怎么判断当前用户的提问需不需要去 RAG 里检索长期记忆？</summary></details>
<p>先看当前输入是否自足、是否依赖历史：按上次格式通常需要查长期记忆，给定文本翻译通常无需查；指代不清先解析当前会话或澄清。路由记录need_memory/reason/scope/query，服务端限定授权范围，召回后检查时效与冲突。用应查/不应查样本评估漏检、误检和最终答案。</p>

<details data-knowledge-key="vector-db-selection"><summary>（12）为什么底层选用了 pgvector 做向量数据库，而不是其他的？</summary></details>
<p>已有PostgreSQL、需要向量与关系联结并统一事务/删除/备份时，pgvector可减少组件；代价是索引与OLTP竞争CPU、内存和IO，扩展调优由团队负责。用真实规模、租户过滤、更新删除和峰值并发比较过滤后Recall、P95、吞吐、恢复与总成本。原文无量化负载，不能宣称它必然优于其他向量库。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（13）为什么在向量检索的基础上还要加 BM25 精确检索？具体解决了什么 bad case？</summary></details>
<p>向量擅长语义近似，却可能混淆相近错误码、SKU或版本；BM25补词项信号，两路融合可让正确标识符进入候选。检查分析器是否保留完整实体，BM25高分也不等于严格相等；必须精确一致的字段用适当结构化过滤。融合后重排，在精确实体与语义改写切片验证收益。</p>

<details data-knowledge-key="rag-reranking"><summary>（14）重排序（Rerank）是怎么做的？有没有设置低分阈值做提前过滤操作？</summary></details>
<p>先召回候选，再用Cross-Encoder联合输入查询与候选打分，排序后去重、选上下文。权限和版本条件先约束；粗召回分数与重排分数尺度不同，过早按未校准阈值过滤可能删掉真证据。按模型版本、业务标注和漏检成本校准阈值，比较Recall、排序质量与最终答案；分数不是事实正确概率。</p>

<details data-knowledge-key="cnn-resnet"><summary>（15）传统 CNN 有什么痛点？ResNet 让你印象深刻的核心思想是什么？</summary></details>
<p>CNN 通过局部连接与共享卷积核提取特征，但局部感受野、降采样和加深后的优化困难都需要分别讨论。ResNet 的核心是学习残差 F(x)，再与捷径分支相加；它为信息和梯度提供直接路径。相加前形状必须一致，必要时用投影捷径；它缓解深层网络训练困难，不保证解决所有梯度或泛化问题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）介绍你最近读过的五篇论文</summary><p>关联知识点待核实。</p></details>
<p>原文没有列出论文名称、阅读结论或讨论内容，保留待补，不代填个人阅读经历。</p>

<details data-knowledge-key="agent-coding"><summary>（17）平时拿到一个项目任务，你用 AI 辅助编程的工作流是怎么拆解的？</summary></details>
<p>把任务拆成读仓库/复现、明确验收与约束、实施最小补丁、运行相关检查、审diff并交付证据。模型提出动作，运行时管权限与执行；失败后回到具体证据定位，不以完成自述验收。复杂任务保留进度、已读文件、改动与检查结果，交接时核对当前仓库状态。</p>

<details data-knowledge-key="agent-coding"><summary>（18）你的AIcoding提示词策略是怎么操作的？人工一般在哪个环节介入审核？</summary></details>
<p>提示随阶段提供目标、复现证据、相关代码/接口、允许改动范围和可运行验收；探索暴露不确定处，实施携带确认合同，验证要求结果与diff。人工在需求冲突、关键接口/模型取舍、权限要求与最终验收介入；已授权常规步骤可连续执行。审核看需求、关键diff、测试覆盖与未验证项，不只看模型摘要。</p>
