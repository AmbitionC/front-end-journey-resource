## 面试记录与题序

这是一场字节跳动大模型应用开发一面的个人复盘。原帖按 17 组记录，下面把组内提问按出现顺序展开，连续编号。短答是编辑整理的练习答法，示例里的设计和测试都不能当作候选人的实际交付。原帖只提到等待通知，未交代最终结果。

## 自我介绍与编程助手项目

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先讲现在做的方向，再选一个亲手做过的项目，说清用户遇到了什么问题、我负责哪一段、怎么确认改动有效。最后点出一个值得深入聊的技术选择。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）为什么选择 AI 应用开发方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一个真实需求说起。比如用户找资料时问法很多，关键词检索容易漏掉同义表达，我想试着用语义检索改善它。吸引我的地方在于能拿用户问题做对照，看证据找得准不准、回答有没有帮助。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）自己实现的 AI 编程助手，能把项目流程画出来吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从用户提出需求画到读取相关代码、生成修改、隔离执行和检查结果。再画两条分支，测试失败就带上错误信息回到修改步骤，超预算或需要授权就转给人处理。图上会把已实现和计划中的部分分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）怎么保证生成的代码执行起来安全？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把代码放到临时沙箱里，默认不给宿主凭据、可写目录和外网，只挂必要输入，写入限定在临时目录。限制 CPU、内存、进程数和执行时间，跑完销毁。普通容器共享宿主内核，高风险任务还要考虑更强的隔离。执行环境使用非特权身份、只读基础镜像及磁盘配额，限制输入和产物大小；回收环境后保留必要的审计及失败证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）代码生成得不准确怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用失败用例复现，分清是需求理解错了、代码写错了，还是环境有问题。把最小失败输入和脱敏报错交回去修，每轮重跑原用例和相关回归测试。连续没进展就停下，把差异和失败证据交给人。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）怎么学习前沿技术？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会带着一个具体问题读论文和实现，比如新的检索方法能不能找回之前漏掉的文档。先用相同的问题集和旧方案做对照，再看新增的耗时是否值得。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）平时用什么编程工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按实际用过的工具讲清分工。补全适合小段改动，跨文件修改得先找调用方，出错就用调试器或调用记录定位。最后讲一次自己怎么用测试发现工具给错了建议。</p>

## Agent、工具与记忆

<details data-binding-status="pending_semantic_verification">
<summary>（8）怎么理解 Agent 系统？</summary>
<p>关联知识点待核实。</p>
</details>
<p>它会围绕一个目标读当前状态，决定下一步，执行后再根据结果调整。比如查资料时发现证据不够，它可以改查询再找，证据齐了就回答，达到预算还缺信息就说明缺口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）核心模块有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>输入和上下文模块让模型看清任务，规划模块选择下一步，工具层负责校验权限并执行，记忆和状态模块保存结果。控制循环决定继续、结束还是请人接手，成功要看外部结果能否验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）设计 Tool 有哪些原则？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一个工具只做一件边界清楚的事，比如搜索文档和读取正文分开。参数写清类型和范围，服务端再鉴权和校验。返回结果要能分出参数错、没权限和暂时故障，写操作还得防重。用明确 Schema 约定必填项、枚举与范围；返回区分业务拒绝、限流和临时故障，长结果分页或返回可追溯摘要。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Memory 有哪些类型，分别怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按保留时间分，短期记忆可以用当前会话消息和任务状态，超出预算就留近期原文、摘要较早内容。长期记忆把可复用的偏好或事实按用户和权限持久化，带上来源、版本和更新时间，后续按需读取。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）记忆去重怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>同一来源的重复写入先用记录标识去重。相似度只拿来找候选，再核对主体、时间和事实。比如用户从喜欢改为不喜欢，措辞相近但意思相反，要更新有效版本，不能直接合并。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）访问次数每次都要写库吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>只是估算热度，可以在内存里累加，定时按增量写回，代价是故障时可能少算。要用来计费或审计，就先把每次访问记成有唯一标识的持久事件，汇总时去重。</p>

## 规划与协作

<details data-binding-status="pending_semantic_verification">
<summary>（14）ReAct 和 Plan-Execute 分别适合什么场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>下一步依赖刚拿到的结果，比如查一个陌生项目的故障，适合用 ReAct 边查边调整。步骤和依赖明确时，可以先制订计划再逐步执行，每一步检查前提是否仍然成立，变了就重新规划。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）怎么避免无限循环？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会同时限制总时间、步数和费用，再看同一动作、参数和观察结果是否反复出现。重复调用若仍有可核对的业务进展就继续；若连续几轮没有可验证进展，就换策略或停下来请求帮助。返回文字没变并不等于任务没进展。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）几个 Agent 互相推诿任务怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>派发前给每个子任务指定负责人、输入和交付条件。接不了就带原因退给调度器，由调度器根据能力重新分派，记录已经试过的路径。超过转派次数或没人能接时就升级给人。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）多 Agent 协作系统怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>调度器拆出可独立验收的子任务，给每项分配任务 ID 和权限。执行者用带事件 ID 的消息汇报进度，共享状态按任务隔离。最后由协调者核对依赖、结果和失败项，决定合并还是补做。跨进程消息应携带输入输出版本、期限和明确状态所有者；通过持久队列或事件日志保留可恢复的交接。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）Agent 挂掉了，消息会丢吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>看消息有没有可靠落盘，以及消费者什么时候确认。先确认再处理，进程崩溃时可能漏做。先把业务结果落库再确认，崩溃后可能重复投递，所以要用事件标识去重，必要时把去重和业务写放在同一事务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）共享状态的更新冲突怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>读状态时带上版本，写入时原子检查版本没变才更新并推进版本。失败就重新读最新值，能合并的再合并，互斥的结果交给协调者裁决，别拿旧值一直覆盖。</p>

## RAG、检索与排序

<details data-binding-status="pending_semantic_verification">
<summary>（20）讲讲 RAG 的整体流程。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把资料解析、切块，带上来源、版本和权限建索引。收到问题后，在允许访问的范围里召回候选，去重、重排，把有用的证据和出处交给模型。生成后再核对引用，证据不够就说明还缺什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）Chunk 的大小和重叠度怎么定？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按标题、段落或问答对切，尽量让一个片段能独立说明一件事。跨边界丢了关键句再增加重叠，重复内容挤掉其他证据就减小。固定长度切分时，重叠得小于块长，下一块才能往前走。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）做过切分参数的对比实验吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过就讲清样本和对照，没有做过就把方案说成计划。我会固定文档、问题集、检索器和返回条数，只改块长与重叠，比较前几条结果有没有完整证据，再看答案正确率、索引大小和延迟。可分别记录 Recall@K、MRR/nDCG 等检索排名指标与最终答案正确率，避免把局部检索指标当作交付结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）有没有考虑文档类型的影响？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把不同类型分开测。常见问答尽量保留完整的一问一答，技术手册要保住小节标题、步骤和前置条件。分别检查哪些问题因为切断上下文而答错，不能只看所有文档的平均值。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）向量检索结果不准怎么排查？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拿一条已知答案的问题，检查原文是否入库、切分是否完整、权限和过滤条件有没有挡掉它。再看查询和文档用的向量模型是否匹配，比较精确检索与近似检索的排名，检查返回条数和阈值。专有名词可以加关键词检索，分路看召回和合并后的排序。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）为什么用 BM25，不用 Elasticsearch 的 TF-IDF？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认索引配置，Elasticsearch 可以使用 BM25。和经典 TF-IDF 的常见实现比，BM25 让一个词反复出现时的额外收益逐渐饱和，还能调文档长度对得分的影响。最后要拿自己的查询集看相关文档能不能排得更靠前。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）Rerank 怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用便宜的检索拿一批候选，再让交叉编码器把问题和每个片段放在一起打分，按分数挑出要交给模型的证据。也可以用多种特征做轻量排序。正确片段没进候选，重排就找不回来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）多种特征的权重怎么分配？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看同一查询下，各项分数在候选之间能拉开多大差距，把方向和尺度处理好再加权。精确型号可以更看重词项匹配，有时效要求才增加新鲜度。给每个候选加同样的常数不会改变名次。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）权重具体怎么调的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按查询划分调参集和留出集，在调参集上搜索几组权重，看相关结果是不是排到了前面。固定权重后再用没参与调参的问题验证，按问题类型查退步的样例。样本少时不会把一次胜出说成最优。</p>

## 微调、成本和可靠性

<details data-binding-status="pending_semantic_verification">
<summary>（29）RAG 和微调怎么选？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要回答经常更新的事实，或者需要引用原文，我会先试 RAG。证据给对了，模型却总是没按要求提取字段或输出格式，再评估用高质量样本微调。先定位失败在哪一步，才能判断哪种投入有用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）两者怎么组合？</summary>
<p>关联知识点待核实。</p>
</details>
<p>训练时用带证据的样本教模型按要求提取信息，缺依据时明确留空。推理时由检索提供最新资料，再让模型按学到的格式生成。评估时可以固定证据看模型，再固定模型看检索。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）放到实际项目里，怎么把两者组合起来？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿报告生成举例，可以用授权样本训练模型识别术语和填写固定栏目，再按产品和生效日期检索适用条款。输出的每个关键数字都要能定位到当前版本的条文，对不上就留给人工核实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）怎么同时优化 RAG 的延迟和成本？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看耗时花在向量计算、检索、重排还是生成，分别算调用量和费用。重复问题可以按输入和模型版本复用向量，重排只看必要的候选，生成前去掉重复片段。复用结果要隔离权限并检查索引版本，再用回放确认没有漏掉关键证据。独立检索可在预算内并行，并按任务难度路由模型；仍用同一回放数据核对成本、延迟和成功率。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）用的是什么 Embedding 模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按实际部署记录说清模型名、版本和服务方式，再解释为什么适合这批语料。换过模型就补充同一组问题下的召回和延迟变化，以及文档向量有没有一起重建，不能混用不兼容的向量空间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）遇到过最严重的 Bad Case 是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一条能回放的失败讲清楚。比如原文里的等待期已经检索到了，回答却写成了另一个天数。先把原文、最终送进模型的片段和输出逐项对照，确认是证据没送进去，还是生成时改错了数字。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）怎么解决幻觉问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会要求关键结论带出处，再把数字、单位和适用条件同引用原文核对。缺证据就补检索，资料冲突就先澄清版本，仍不确定时拒绝给确定答案。把出错样例放进回归集，检查改完后还会不会复发。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）Reviewer Agent 的成本怎么控制？</summary>
<p>关联知识点待核实。</p>
</details>
<p>格式和数字能用规则查就先用规则。涉及高风险结论、证据矛盾或者规则判不清的，再把问题和必要片段交给复核模型。抽查没送审的回答，比较漏检率、额外延迟和调用费。也要记录误报率，避免复核器将正确答案不必要地拦下；复核结论不能替代原始证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（37）大模型调用超时或异常时怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会给单次请求和整个任务都设时限，用同一个追踪标识查慢在模型还是工具。临时故障且能安全重试时，才在预算内退避重试。写操作超时先查状态，结果不明时别重复执行，必要时明确告知用户暂时无法确认。可再分连接、首 Token、全程生成和工具阶段设置期限；持续故障时触发明确降级或人工处理，并记录终止原因。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）异步模式会影响用户体验吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>会。报告生成可以先返回任务号，让用户查看进度、取消任务或等完成通知，提交成功只表示已受理。即时问答更在意首个响应和等待上限，超时后要说明还能不能继续、去哪里看结果。</p>

## 补充阅读（按页面题号）

- 第 9 题的补充阅读：[Agent 架构与 Loop](../../../knowledge/llm/agent/agent-architecture.md)。
- 第 10 题的补充阅读：[Agent 工具契约](../../../knowledge/llm/agent/agent-tool-design.md)。
- 第 17 题的补充阅读：[多智能体协作边界](../../../knowledge/llm/agent/multi-agent.md)。
- 第 37 题的补充阅读：[Agent 可观测性](../../../knowledge/llm/production/ai-observability.md)、[工具超时与重试](../../../knowledge/llm/agent/agent-tool-timeout.md)。
