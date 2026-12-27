## 实习内容与性能定位

快手 AI 应用开发一面，记录的总时长约 1 小时 20 分钟。前半段从实习中的一次优化问到 Redis 和 MySQL，后半段转向模型部署、知识库和 Agent 排查。以下短答是编辑练习，项目细节要以自己的实际经历为准。

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习期间做了哪些事情？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从服务的用户和需求说起，挑一项参与最深的工作，说清自己负责哪一段、交给谁、怎么验收。共同完成的工作要分清个人和团队的贡献。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）碰到了什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一次能说清来龙去脉的故障或需求冲突。先讲原本期望什么、实际发生了什么，再说影响了哪些请求或用户，以及当时掌握了哪些证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）你是怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际顺序讲自己先做了什么让影响不再扩大，后来改了哪里。最后拿原先能触发问题的输入重新验证，也检查正常请求有没有受到影响。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）当时的解决思路是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先讲清当时有哪些可能的原因。要是有两种解释，我会找一项能把它们区分开的检查，再说明结果排除了哪一种、剩下的原因和改法怎么对应。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（5）你做的几项改进里，哪一项对最终结果影响最大？</summary>
</details>
<p>先说最终看哪个指标，再拿同一批请求分别测原版、单项改动和组合改动。若关掉某一项后收益明显减少，就能说明它在这套组合里很重要。两项相互依赖时，我会一起报结果，不硬给各自分百分比。</p>

<details data-knowledge-key="agent-ab-testing">
<summary>（6）一次性能优化做了好几项改动，怎么知道哪一项针对的才是原来的瓶颈？</summary>
</details>
<p>先复现慢请求，找出让整条请求慢下来的环节。再只切换一项改动，确认这个环节和总耗时是否一起改善。能隔离流量时可以随机分组对照，留意两组是否共用缓存，否则前后变快了也很难归到某一项。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（7）当时发现性能很慢，你们怎么定位问题？</summary>
</details>
<p>先按接口、版本和时间段找出哪些请求变慢，再取同类的一快一慢两条链路作比较。看到某一步耗时突然增加，就用请求编号去对日志和资源指标，看时间花在等资源还是实际执行上。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（8）耗时发生在哪些阶段？</summary>
</details>
<p>比如一条后端请求，可以拆成入口排队、业务处理、等连接、查缓存或数据库、调下游和返回响应。要看各段的起止时间，两个并行请求有重叠，父调用也可能包含子调用，直接把数字全加起来会多算。</p>

## Redis 大 key、热 key 与高可用

<details data-knowledge-key="redis-cache">
<summary>（9）Redis 的大 key 和热 key 有什么危害？</summary>
</details>
<p>大 key 的值很大或成员很多，一次全量读、遍历或同步释放可能拖慢其他请求。热 key 是短时间内请求集中，再小的值也可能把一个节点的 CPU 或网络压满。同一个 key 可以两种问题都有。</p>

<details data-knowledge-key="redis-cache">
<summary>（10）这两类问题怎么解决？</summary>
</details>
<p>大集合能按需取一段，就不要每次全取。要拆成多个 key，得先看拆完还能不能一起更新、一起过期。热 key 则要先分清读写，能缓存的读尽量在本地消化，不能拆的写就控制入口并发。如果需要删除大键，可评估 UNLINK 把实际释放工作异步化，仍需考虑内存和后台回收负载。</p>

<details data-knowledge-key="redis-cache">
<summary>（11）平时怎么定位系统里的热 key？</summary>
</details>
<p>我会在应用或代理按时间窗口采样，按 key 比较请求次数、读写比例和返回字节数。已经用 LFU 淘汰策略时可以用 redis-cli --hotkeys 辅助找候选，频率只是近似值。很多很快的 GET 也会形成热点，只查慢日志容易漏。若用扫描辅助定位，要限速并覆盖 Cluster 的相关主节点；只扫一个节点会漏掉其他分片的热点。</p>

<details data-knowledge-key="redis-cache">
<summary>（12）已经发现一个热 key，有哪些缓解手段？</summary>
</details>
<p>允许短时旧值的读，可以用本地缓存并安排失效，过期时合并回源请求。写热点如果是能汇总的计数，可以分桶再合并。要对同一份库存做严格校验，就不能简单复制几份各扣各的，单纯加分片也散不开同一个 key。</p>

<details data-knowledge-key="redis-cache">
<summary>（13）部署 Redis 时，Sentinel 和 Cluster 两种模式有什么区别？</summary>
</details>
<p>Sentinel 在主从组外做监控和故障切换，客户端向它问到主节点后直接访问 Redis。Cluster 把 16384 个哈希槽分给多个主节点，每个主节点可以配副本。客户端要按槽路由、处理重定向，跨槽的多键操作也有限制。</p>

<details data-knowledge-key="redis-cache">
<summary>（14）Sentinel 适合哪些使用场景？</summary>
</details>
<p>数据量和写入压力还能由一台主节点承担，但主节点出故障时希望自动切到副本，就可以用 Sentinel。前提是有可接手的副本，客户端也能发现新主并重连。</p>

<details data-knowledge-key="redis-cache">
<summary>（15）Sentinel 的主要限制在哪里？</summary>
</details>
<p>一个主从组的写还是集中在一个主节点上，加哨兵不会分摊写入。主从异步复制，切换期间可能短暂不可用，也可能丢掉还没复制过去的已确认写入。</p>

<details data-knowledge-key="redis-cache">
<summary>（16）Sentinel 和 Cluster 各挂掉一个节点，会怎么恢复或处理？</summary>
</details>
<p>先看挂的是谁。少一个副本通常只是冗余变少，少一个哨兵要看剩下的能否凑够票。数据主节点故障时，Sentinel 要达到故障判定门槛并取得多数授权，才能选副本升主。Cluster 则由合适的副本取得足够的主节点选票，接管原来的槽，缺票或缺副本都可能无法自动恢复。</p>

## MySQL 日志与本地推理

<details data-knowledge-key="db-transaction-lock">
<summary>（17）MySQL 常说的三大日志各存什么数据？</summary>
</details>
<p>以 InnoDB 为例，undo 记的是撤销修改、重建旧版本需要的信息，redo 记的是崩溃后能重做的引擎内部变更。binlog 在 MySQL 服务层记录变更事件，根据格式可能记语句或行变化，能用于复制和配合备份恢复。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（18）redo log 里具体存的是什么？</summary>
</details>
<p>比如修改数据页，某类 redo 记录会指明表空间、页号、页内偏移和要写的值，恢复时就能补上还没写到数据页的变化。不同类型的记录格式有差别，不能当作 SQL 清单，也不能看到 redo 就认定事务已经提交。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（19）本地部署时怎么选框架？</summary>
</details>
<p>先看模型架构和量化格式能不能跑，再算设备能否装下权重和目标上下文需要的缓存。最后用实际输入长度和并发试一轮，检查效果、首字等待和内存峰值是否满足要求。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（20）不同框架各有什么优缺点？</summary>
</details>
<p>想省去模型管理和启动服务的工作，可以先看 Ollama。想细调线程和哪些层放到 GPU 上，可以直接用 llama.cpp，代价是要自己核对更多参数。多人共用 GPU、吞吐要求高时，可以评估 vLLM 的批处理能力，还要看设备和模型是否支持。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（21）Ollama 和 llama.cpp 的性能有什么差别？</summary>
</details>
<p>没对齐配置就没法说谁快。同一份量化权重，在一边全放到 GPU 上，另一边部分跑在 CPU 上，速度就可能差很多。要固定硬件、上下文、输入输出长度和并发，把冷启动、首个 token 等待、持续生成速度和整次请求耗时分开测。</p>

## 知识库与向量模型

<details data-binding-status="pending_semantic_verification">
<summary>（22）你的知识库用的是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明知识从哪里来，用的是成品平台还是自己接了一套检索服务。再举一条真实查询，讲系统从哪儿找到支持答案的材料，别只报一个数据库名字。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（23）知识库的载体是什么？</summary>
</details>
<p>如果是检索增强的知识库，可以分开讲原始资料和检索索引。比如手册原件存在文档系统，拆出来的片段带着文档编号和版本进入索引，查到后还能回到有权限查看的原文。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（24）知识库的逻辑都是自己做的吗？</summary>
</details>
<p>可以顺着一份文档从导入到被查到的过程说。逐步说明解析、切分、建索引和检索哪些复用了组件，哪些是自己改的，再拿一条权限过滤或版本更新的规则举例说明分工。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）有没有用开源的知识库？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要分清用过完整的开源知识库产品，还是只用过它依赖的解析库、检索库。如果只接了某个组件，就说清接在哪里、还需要自己做什么，没用过整套产品也可以直接说。</p>

<details data-knowledge-key="embedding-models">
<summary>（26）你用的是哪个 Embedding 模型？</summary>
</details>
<p>回答时要说到能复现的型号和版本，再说明文档和查询各怎么编码，需不需要不同的前缀。只知道模型系列的话，先查当时的部署和建索引配置，别把重排模型也当成向量模型。</p>

<details data-knowledge-key="embedding-models">
<summary>（27）为什么选这个模型？</summary>
</details>
<p>我会固定语料和切分方式，按各个模型的要求分别建索引，用同一批带相关文档标注的查询测前几条能找回多少。再看业务术语、长文本上的漏召回，以及延迟、内存和成本，选符合场景的那个。还要核对模型许可证、输入长度限制与 query/document 编码规范；不能用榜单分数或向量维度直接替代本业务评测。</p>

## 监控与会话追踪

<details data-knowledge-key="logging-monitoring">
<summary>（28）你的系统遇到问题时怎么排查？</summary>
</details>
<p>先把用户看到的异常和时间、版本对上，找一条能复现的请求。再串起日志和调用链，找到第一次偏离预期的位置，检查当时的输入、配置和依赖，最后用同一个请求验证修复。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（29）系统做过监控吗？</summary>
</details>
<p>按实际情况说清能看到什么，哪些还得手动查。比如服务层看请求量、错误率和高分位延迟，任务层看最终完成率和重试次数。一次请求返回成功，任务仍可能没有办成。</p>

<details data-knowledge-key="ai-observability">
<summary>（30）怎么看 Agent 每一步的执行过程？</summary>
</details>
<p>给一次执行建一条 Trace，把检索、模型请求、工具调用和重试分别记成 Span，跨服务传递上下文。沿父子关系和时间线看每一步的输入摘要、结果、错误和耗时，就能找到在哪一步走偏。每个 Span 要在结束、失败或取消时可靠收口，并保存采样、截断或导出失败的状态，避免把缺记录当作执行无误。</p>

<details data-knowledge-key="ai-observability">
<summary>（31）了解哪些开源可观测平台？</summary>
</details>
<p>比如 Langfuse 有开源自托管方案，能把多轮会话、一次执行和里面的模型调用串起来。选型时可以拿一条包含重试的样例，看看调用关系、用量和脱敏后的信息能不能查全。</p>

<details data-knowledge-key="ai-observability">
<summary>（32）给你会话 ID 或 Trace ID，怎么查整段会话、每一步的输入输出和 token 消耗？</summary>
</details>
<p>会话 ID 可以聚合多条 Trace，只有 Trace ID 就先找这条链路，再看有没有关联会话。逐步查看获准保存的脱敏输入输出，没采到的部分无法凭 ID 补齐。用量按模型调用去重后汇总，重试产生的新调用另算，缺失要标明，父级的汇总数不能再加一次。缓存和推理 Token 明细有时已包含在输入输出总量中，应按供应商 usage 合同归一化，不能叠加后重复计费。</p>

## 算法与反问

<details data-binding-status="pending_semantic_verification">
<summary>（33）字符串贪心题（记录称在 Hot 100 之外，具体题面已忘）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认字符串上允许哪些操作、结果要满足什么条件，以及有没有要优化的目标。拿到完整题面后再看局部选择能否保住最优解，可以尝试交换论证，也可以先用短串找反例。仅凭这个分类还写不出确定的算法。</p>

## 向团队了解工作和建议

记录开头转述的反馈是后端表现不错，Agent 方面还缺少一些企业实践经验。没有写出团队的具体业务或面试结果。

<details data-binding-status="pending_semantic_verification">
<summary>（34）反问组里主要做什么。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“组里现在主要解决什么问题，日常开发里最常见的是哪类任务？”这样能听到具体工作内容，也方便判断和自己的方向是否契合。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）请面试官评价表现并给些建议。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“结合今天的交流，您觉得我讲得比较清楚的是哪一部分？如果接下来只补一项能力，您会建议我从哪里开始？”</p>
