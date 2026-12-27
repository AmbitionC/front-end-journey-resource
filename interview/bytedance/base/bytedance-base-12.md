## 面试记录与题序

字节跳动 AI 应用开发实习一面。记录发表于 2026 年 8 月，面试日期只写了 8 月 6 日。这轮先聊个人经历和项目，再追问工具设计、记忆、检索和故障处理。下面把原来的 17 组问题按顺序整理成 26 题，短答为编辑整理的练习思路。

## 经历与方向

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说自己现在主要做什么，再挑一段跟岗位相关的经历，讲清自己负责的部分和怎么验收。最后留一个当时做过的技术取舍，方便对方接着问。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）为什么选择 AI 应用开发方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一件让我对这个方向感兴趣的事。比如一类需求很难靠固定规则判断，却可以用模型理解输入、用程序验证结果。再结合自己的实际尝试，讲最想继续解决的工程问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）介绍一下相关项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会沿一条真实请求来讲，先交代谁在用、以前怎么处理，再说模型和普通代码各承担哪一步。最后挑自己做过的改动，说明怎样比较改动前后的结果，还有哪些情况没处理好。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）平时怎么学习大模型和 Agent 领域的前沿技术？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先带着手头的问题读论文或版本说明，找出新做法依赖哪些数据和运行条件。然后选一两个容易出错的任务，用相同输入跟原方案对比，能复现收益再考虑往项目里放。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）日常使用哪些 AI 编程工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会报出真正用过的工具，再讲最近一次是用它补全、定位问题还是跨文件改代码。比如让工具改接口后，自己还要检查哪些调用方受影响、原有测试能不能覆盖。</p>

## Agent 的工具、记忆与协作

<details data-binding-status="pending_semantic_verification">
<summary>（6）你怎么理解 Agent 系统？能拆解一下核心模块吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我把它看成围绕目标反复选动作、读结果的系统。模型根据指令和当前状态提出下一步，工具执行器先检查参数和权限，再把结果交回去。运行程序负责保存进度、限制预算，最后用实际状态判断做完没有。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）设计 Tool 有哪些原则？哪些能力适合抽成工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选输入说得清、结果能核对、权限能单独控制的动作。比如查询订单和取消订单就分成两个工具，前者只读，后者会改变业务状态，要另外确认。这样更容易判断该不该调用，也能单独测试。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）Tool 的参数 Schema 和错误码怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>参数要写清类型、必填项、格式、枚举和取值范围，服务端再校验权限。错误码要让调用方知道怎么办，比如缺字段就指出字段名，权限不足就停止，遇到限流就按提示等待。写操作超时要先查是否生效，避免重复提交。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）Memory 有哪些类型？分别怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按使用范围，可以分成本次任务的短期记忆和跨会话的长期记忆。前者用会话状态保存最近消息、工具结果和待办，后者把获准长期保存的偏好或事实单独记下来，需要时再读取。写进数据库的任务进度也可能只服务这一次任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）短期和长期记忆在工程上怎么存储、过期和去重？</summary>
<p>关联知识点待核实。</p>
</details>
<p>短期记录按会话和事件编号写入，重放同一事件时去重，任务结束后按保留期清理。长期记录按用户、事实类型和适用范围分开存，带上来源、版本和有效期。相似描述只当合并候选，冲突先核实，过期或撤销的内容连同检索副本都要失效。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）ReAct 和 Plan-Execute 各适合哪些场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>排查故障时，下一步看什么要等上一步结果出来，这种边观察边行动的任务适合 ReAct。交付物和步骤依赖比较清楚时，可以先列计划再逐步执行。执行中如果前提变了，还得允许改计划。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）怎么避免 Agent 无限循环，或者多个 Agent 之间互相推诿任务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会给每个任务指定负责人和完成条件，转交时记录从谁交给谁、补了什么信息。发现同一状态下反复做同一动作，或任务绕一圈没人接，就停下来重新分派或请人处理。总步数、耗时和费用也要设上限。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）怎么设计多 Agent 协作系统？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看哪些工作确实需要各自探索或隔离权限。比如排查故障时，可以让两个分支分别查日志和最近变更，再由协调者核对时间线、合并证据。只需并行读两个接口时，单个 Agent 也能做，没必要增加交接。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）Agent 之间怎么通信和共享状态？</summary>
<p>关联知识点待核实。</p>
</details>
<p>消息里带任务编号、发件方、依赖和结果出处，大文件传受控引用。共享进度放在有版本的任务表里，更新时先比对版本，重复消息按事件号去重。两个分支用到的数据快照不同，就先对齐再汇总。</p>

## RAG 与效果验证

<details data-binding-status="pending_semantic_verification">
<summary>（15）请完整介绍一下 RAG 的流程。</summary>
<p>关联知识点待核实。</p>
</details>
<p>建库时先解析和清洗文档，按语义切块，保存每块的来源、版本和访问范围，再建检索索引。收到问题后，在用户有权限的范围内找候选、排序，把足够回答问题的原文交给模型。生成后逐条核对引用，找不到依据就明确说出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）Chunk 的切分大小怎么定？重叠度怎么设？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看片段能不能独立回答常见问题，再按模型的输入预算估计一轮能放下几块。按完整条款切时，重叠可以很少。长段落必须拆时，保留足以读懂下段的前文，再看相邻块重复命中会不会挤掉别的证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）试过不同的切分参数并比较效果吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过就列实际试过的组合，没做过就说明准备怎么验证。我会在原文上先标出正确依据，固定问题、语料和检索模型，再换块长和重叠。既比相同返回条数下的命中，也比相同 Token 预算下能不能装下完整证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）向量召回不准时，通常优先排查什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先找一条本应命中的原文，查它有没有切完整、进了正确的索引，当前用户有没有权查看。再核对两端的编码器、归一化和距离函数。对同一批向量用相同的过滤条件和返回条数，对照精确搜索和近似搜索的结果，才好判断损失出在哪。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）有没有尝试过关键词检索和语义检索结合的方案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己实际试到了哪一步。比如错误码走关键词，口语描述走向量，两边按同样的权限过滤，分别去重。可以把同一文档在各路的名次换成分数再相加，排得越靠前贡献越大。固定问题集和最终返回条数，跟单路比较有没有多找回关键证据。一种常见方案是 BM25 与向量检索配合，再用 RRF 按各路的 1/(c + 名次) 累加融合；它不要求原始分数同尺度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）Rerank 通常怎么实现？排序时各特征的权重怎么分配？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用交叉编码器一起读问题和候选片段，给每一对打相关性分，模型内部的权重靠训练学出来。要再加上关键词或时效分，就看各项的尺度和候选之间的分差。比如给所有文档加同一个常数，名次根本不会变。权重用标注样本选，再换一批样本验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）RAG 和微调怎么选？工程项目里怎么组合？</summary>
<p>关联知识点待核实。</p>
</details>
<p>资料更新快、回答要能引用原文时，我会用 RAG。证据已经给全了，模型仍经常不按约定格式输出，就先试提示和校验，再考虑用示范数据微调。比如检索最新政策，微调让模型学会按条款组织回答，最后还要查引用是否支持结论。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）怎么优化 RAG 系统，降低整体延迟和 LLM 调用成本？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拆开看召回、重排、首字返回和完整生成各花了多久，一次问答调了几次模型。独立的召回可以并行，重复片段先去掉，简单问题尽量少调一次模型。最后一起看尾延迟、单次成本和答案正确率，别把关键证据也裁掉。还可离线预计算稳定表示、复用允许缓存的查询，并按难度路由模型和限制输出长度；复用时需核对权限及索引版本。</p>

## 项目难例与稳定性

<details data-binding-status="pending_semantic_verification">
<summary>（23）你在项目中遇到过最大的 Bad Case 是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一个自己处理过、影响能说清的失败。先还原用户输入、预期结果和实际输出，再说明它影响了哪类请求、能不能重现。只在测试集上见过，就只讲测试范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）怎么定位问题，解决大模型幻觉？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先查正确材料有没有进索引、有没有被召回，再看送给模型的片段里还剩不剩关键条件。固定其他输入，换成核实过的证据再试。证据齐了还编造，就要求关键结论带出处，逐项核对。缺少依据时，让系统说明哪里无法确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）大模型调用超时或异常时怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先分清是参数错误、限流、网络超时还是上游故障。参数错误要修请求，临时故障才在总时限内退避重试，超过预算就降级或明确告知未完成。如果前一步可能已经执行过写操作，先查结果再决定是否重试。进一步可分别设置连接、首 Token 和完整生成的超时，连续失败时使用有明确边界的降级路径。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）Agent 系统的稳定性、监控和可观测性怎么建设？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会给一次任务分配追踪编号，把检索、模型调用、工具执行和状态变化串起来。看任务完成率、尾延迟、费用和重复调用次数，出错时能追到具体步骤，日志保留必要信息并脱敏。依赖持续失败时要限流或熔断，恢复后还要核对任务终态。追踪记录还应包含实际模型与提示版本、候选证据标识、重试和终止原因；尾延迟可具体统计 P95、P99。</p>

## 补充阅读（按页面题号）

- 第 6 题的补充阅读：[智能体定义、类型、PEAS 与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)。
- 第 8 题的补充阅读：[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)。
- 第 13 题的补充阅读：[多智能体架构与协作模式](../../../knowledge/llm/agent/multi-agent.md)。
- 第 15 题的补充阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。
- 第 19 题的补充阅读：[混合检索与结果融合](../../../knowledge/llm/rag/rag-hybrid-search.md)。
- 第 20 题的补充阅读：[Rerank 与交叉编码器精排](../../../knowledge/llm/rag/rag-reranking.md)。
- 第 24 题的补充阅读：[RAG 失败诊断](../../../knowledge/llm/rag/rag-failure-debugging.md)。
- 第 26 题的补充阅读：[Agent 可观测性与全链路 Tracing](../../../knowledge/llm/production/ai-observability.md)。
