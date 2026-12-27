## 面试记录与题序

淘天 Agent 开发面试。原第 1 项只提到实习经历被追问，没留下具体问题。原第 2 至 18 项依次对应页面第 1 至 17 题。每题下方是编辑整理的参考答法，记录里仅有的两处简答另列在文末。

## 并发搜索与长任务

<details data-knowledge-key="os-thread-sync">
<summary>（1）并发搜索时，主线程启动多个子线程，怎么和它们通信，知道任务全做完了？</summary>
</details>
<p>每个搜索任务都可以交给线程池，主线程保留对应的 Future，在总截止时间内等待这一组任务。等待结束后还得逐个检查，失败和取消也算结束。到期还有任务没完成，就列出这些任务，再决定返回部分结果还是请求取消。</p>

<details data-knowledge-key="kafka-core">
<summary>（2）为了提速引入 Kafka，它本身是异步的，会不会反而让任务流转更慢？</summary>
</details>
<p>会有这种可能。入口把任务交出去就能先返回，但任务完成还要经过发送确认、排队、消费和回传。批处理可能提高整体吞吐，我会在相同负载和可靠性要求下，分别比较入口耗时和任务完成的尾延迟。</p>

<details data-knowledge-key="kafka-core">
<summary>（3）流量变大后，每个任务又拆出大量并发消息，Kafka 会不会成为性能瓶颈？</summary>
</details>
<p>有可能。先用每秒任务数乘每个任务拆出的消息数，加上重试和结果消息，再估算字节量。看分区是否倾斜、生产端等待和 Broker 延迟有没有升高，再和消费积压、下游耗时对照。限流能保护系统，不能直接增加处理能力。还可以约束每个任务的在途消息数和租户预算，避免单个大任务挤占共享队列。</p>

<details data-knowledge-key="async-job-queue">
<summary>（4）用扫表和用消息中间件管理长时任务状态各有什么优缺点？比如 Kafka 双 Topic 怎么看？</summary>
</details>
<p>按状态和下次执行时间建索引，分批扫表容易查进度、做取消，代价是轮询延迟和抢任务时的数据库压力。双 Topic 可以一个发任务、一个收结果，通知更及时，但要处理重复和迟到。我会明确哪份记录是最终状态，用任务号和版本防止旧结果覆盖新状态。可用任务表维护权威状态，将 outbox 通知与状态更新一起提交，再用补偿扫描恢复漏发通知，而不是假设双 Topic 自带状态机。</p>

## 三层 Agent 与跨层调用

<details data-knowledge-key="multi-agent">
<summary>（5）项目里的多智能体怎么协同？Root、Main/Fallback、Sub-Agent 这三层怎么流转？</summary>
</details>
<p>按这三个角色举例，Root 可以定目标和预算，Main 决定怎么拆，Sub-Agent 执行并带证据返回。主路径失败时，先核对已执行的动作，再按约定交给 Fallback，最后由 Root 验收。中间层如果只转发消息，我会比较去掉它后效果有没有变化。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（6）如果主 Agent 跳过第二层，直接调底层子 Agent，上下文怎么跨层传递？</summary>
</details>
<p>跨层时要显式传任务号、目标、必要证据和截止时间，再核对子 Agent 实际收到了什么。JSON 只规定数据格式，共用线程或连接也不会自动补齐上下文。跳过中间层后，调用方还得接手权限检查和结果合并。</p>

## 检索质量与记忆

<details data-knowledge-key="rag-multi-query">
<summary>（7）补充检索怎样评估数据质量并触发？怎么保证第二次能搜到之前没搜到的内容？</summary>
</details>
<p>缺少关键证据、来源过期或者证据互相冲突时，才值得补查。可以针对缺口改写查询或换一条有权限的检索路径，再去掉两轮中换了 ID 的重复材料。没法保证第二次一定找到新事实，没有有效增量或预算用完就停，说明还缺什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎么避免模型检索到网上由 AI 批量生成的虚假内容，防止“GU 投毒”？</summary>
<p>关联知识点待核实。</p>
</details>
<p>GU 的具体含义我想先确认一下。对批量虚假内容，检索时优先找可追溯的一手材料，把同源转载合并，再用独立来源交叉核对关键事实。十篇转载可能来自同一篇错文，不能拿数量当可信度，证据不足时要明确说出来。</p>

<details data-knowledge-key="agent-memory">
<summary>（9）短期对话记忆和长期记忆，分别怎么提取和存储？</summary>
</details>
<p>短期我会按会话保存最近消息、任务进度和工具结果，内容太长就保留摘要和原文引用。长期只提取允许跨会话复用的事实或偏好，核对主体、来源和有效期后存入持久记录。检索索引指回原记录，临时要求不会自动变成永久偏好。</p>

<details data-knowledge-key="agent-memory">
<summary>（10）怎么判断用户当前的问题需不需要通过 RAG 检索长期记忆？</summary>
</details>
<p>关键看当前对话能不能独立回答。“翻译这段文字”一般不用查，“沿用上次的格式”如果本轮没给格式，就要在获准范围内找历史记录。找到了还要核对时效，有冲突就先澄清。</p>

<details data-knowledge-key="vector-db-selection">
<summary>（11）为什么底层选 pgvector 做向量检索，而不选其他方案？</summary>
</details>
<p>如果业务数据已经在 PostgreSQL 里，向量查询又常和租户、权限表关联，pgvector 可以少维护一套同步链路。代价是索引和在线业务会争用资源。我会拿真实过滤条件和峰值并发比较召回率、尾延迟、更新成本和对原业务的影响。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（12）有了向量检索，为什么还要加 BM25 做“精确检索”？具体解决了什么 bad case？</summary>
</details>
<p>比如用户搜某个报错码，向量检索可能把描述相似、编号不同的故障排在前面。BM25 能补上词项匹配信号，前提是分词器保留了那个编号。业务要求编号完全相等时，我会另做字段过滤，再用错码样例验证。</p>

<details data-knowledge-key="rag-reranking">
<summary>（13）重排序怎么做？有没有设置低分阈值提前过滤？</summary>
</details>
<p>一种做法是先召回一批候选，再把问题和每段文本一起送给重排模型打分。是否提前过滤要看标注样本上会漏掉多少正确证据，粗排分和重排分不能直接共用阈值。提前删掉的候选，后面再怎么排也找不回来。联合编码问题与候选的模型常称 Cross-Encoder；分数不是事实正确概率，阈值需要结合模型版本和标注漏检成本校准。</p>

## 网络结构、论文与编程

<details data-knowledge-key="cnn-resnet">
<summary>（14）传统 CNN 有哪些痛点？ResNet 最让你印象深刻的核心思想是什么？</summary>
</details>
<p>普通卷积网络堆得更深后可能更难优化，连训练误差都可能升高。ResNet 让一条分支学输入需要改多少，再把这个残差和捷径分支相加，给信息和梯度一条更直接的路径。尺寸或通道数不同，要先把两边形状对齐。传统卷积的局部感受野也是限制之一，残差连接主要缓解深层优化困难，不会自动解决任意感受野或泛化问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）介绍一下最近读过的五篇论文。</summary>
<p>关联知识点待核实。</p>
</details>
<p>这五篇我会按研究问题来串，每篇讲一个关键方法、一个支持结论的实验和一个局限。几篇之间如果用了不同的数据集或指标，还得说明哪些结果不能直接比较。</p>

<details data-knowledge-key="agent-coding">
<summary>（16）平时拿到项目任务，你怎么拆解 AI 辅助编程的工作流？</summary>
</details>
<p>我会先复现问题，把期望行为写成能跑的测试，再让工具找调用链和影响范围。按能独立验证的小改动推进，每次看代码差异、跑相关测试。最后再跑关联场景，说明哪些检查通过、哪些还没覆盖。</p>

<details data-knowledge-key="agent-coding">
<summary>（17）AI Coding 的提示词策略怎么做？人工一般在哪个环节介入审核？</summary>
</details>
<p>定位时我会给复现步骤，让模型先指出证据和不确定的地方。实施时再写清允许改的范围、不能破坏的行为和验收命令。需求有冲突、要改公共接口或扩大权限时先由人判断，合入前再核对关键改动和测试结果。</p>

## 记录中的两处简答

- 第 3 题（原第 4 项）提到了用桶做限流，并结合业务使用频次设限。记录没有指明是哪种桶。
- 第 6 题（原第 7 项）提到了解析 JSON 来传递意图，另有“共用主线程/连接”的说法。记录没有展开具体字段或共享机制。
