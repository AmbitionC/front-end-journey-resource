## 重构、工具和知识库

这场深信服 Agent 开发一面从重构问到工具分工和权限，又追问了多 Agent 调度、HTTP 和 Go。以下短答供练习，项目里实际做过什么、测过什么，需要按自己的经历回答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）你主导重构时，有没有涉及老数据迁移？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明重构有没有改变存量数据的结构。如果只是替换代码、读写格式没变，就讲兼容性怎么验证。涉及迁移时，可以沿着历史回填、追平新增写入、核对新旧结果和切换失败时的回退来讲。先确定新旧 Schema 和兼容窗口，用可重复回填、双写或变更日志追平新增写入，校验数量、摘要和业务不变量，灰度切换及保留回退。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）MCP 工具的粒度是怎么切分的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按能独立授权、也能判断成败的动作来拆。比如查订单和取消订单分成两个工具，读写权限就能分开。查订单时经常一起用的几个字段可以一次返回，避免模型为每个字段都调一次。过粗会把决策和副作用藏进黑盒，过细则增加模型选择难度和调用轮次。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）MCP 主要用来对接数据库吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>MCP 让应用用一套协议发现和调用外部能力，数据库只是可能的数据源之一。比如同样是查订单，服务端也可以调用已有的业务接口。具体项目主要接哪一类，要看实际暴露了哪些工具。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）在这个架构里，MCP 和 Skill 的边界是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Skill 可以写明一项任务先查什么、遇到歧义怎么处理、结果怎么验收。MCP 负责让宿主发现并调用服务提供的工具。比如步骤里说要查库存，能查哪个仓库还得由服务端验权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）知识库文档用全量更新还是增量更新？</summary>
<p>关联知识点待核实。</p>
</details>
<p>文档少、重建快时可以全量建新索引，先验覆盖、权限和检索质量，再原子切换，保留回退。更新频繁时，按文档 ID、内容哈希和版本增量重建，同时清掉被删片段、同步权限，周期性做全量校验。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）有没有测过整个架构？比如建评测集验证 Agent 的效果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过就交代样本来源和通过标准。比如从典型任务里抽出正常、信息不足和无权限三类，固定起始状态，核对最终结果和实际调用过的工具。对比新旧版本时，也要单看越权或误操作有没有增加。冻结评测集做配对回归，分层检查路由、检索、工具及参数、任务成功和人工接管，再看 P95/P99、成本与越权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）有没有防止越权查询？比如怎样防止模型扫库或泄露无权查看的数据？</summary>
<p>关联知识点待核实。</p>
</details>
<p>数据库凭据留在服务端，模型只能调用受限的查询工具。服务端按当前用户核对表、行和字段权限，再限制扫描量、执行时间和返回条数。结果缓存也要验权，日志里不要留下凭据和敏感字段。身份和租户来自可信授权上下文，查询只允许预定义能力或受限 DSL。向量召回也按租户与 ACL 过滤。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）Leader Agent 怎么给子 Agent 派活？依据是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把任务拆成有输入、交付物和验收条件的几步。按依赖关系找出当前能做的部分，再从有权限、有相应能力的子 Agent 里选执行者。能并行的任务也要检查会不会改到同一份数据。任务还要附上超时、成本和预算。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）多 Agent 分配出过错吗？怎样纠正？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有实际案例可以先说哪条证据暴露了错派，比如交付物缺了必需字段。纠正时先核对已经生效的动作，只把未完成部分交给合适的执行者。再把这个失败样例加回分配测试，检查同类任务还会不会派错。按可重试、需重规划、不可恢复分类，不覆盖已经完成的证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）大规模调度 Agent 时，系统崩溃了怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会用持久队列、任务状态和检查点，让执行者限时领取任务。崩溃后由新执行者接手过期任务，存储端登记新的递增令牌，每次提交同时核对令牌、租期和业务版本，拒绝旧执行者的迟到提交。涉及外部写入时先查回执，避免把已经成功的操作再做一遍。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）AI 全栈流程里，人一共介入几次？分别在哪些节点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先约定一次介入怎么算，再沿一条真实任务的记录逐次说明谁在什么节点做了什么。比如需求澄清、批准敏感操作、异常接管都可能需要人参与。只列可能的节点，推不出实际介入次数。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）HTTP Keep-Alive 和连接池有什么关系？</summary>
<p>关联知识点待核实。</p>
</details>
<p>持久连接让多个请求可以复用一条连接，连接池负责保存、分配和回收可复用的连接。HTTP/1.1 默认使用持久连接，但对端仍可能因空闲而关闭它，池里取出的连接也可能已经失效。池大小按下游容量、延迟和空闲健康情况确定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）HTTP/1.1、HTTP/2、HTTP/3 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>HTTP/1.1 通常要开多条连接来提高并发。HTTP/2 可以在一条 TCP 连接上并发传多个流，但 TCP 丢包会拖住后续字节交付。HTTP/3 改用 QUIC，一个流缺数据时，其他已收齐数据的流仍可交付，不过它们还会共享拥塞控制。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）进程、线程和协程有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>进程通常有独立地址空间，同一进程里的线程共享内存，各有自己的执行栈。协程可以挂起再恢复，运行时能把很多协程安排到少量线程上。协程能并发推进，能否并行还要看底层线程和可用处理器。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）讲讲 Go 的 GMP 调度模型。</summary>
<p>关联知识点待核实。</p>
</details>
<p>G 是 goroutine，M 是操作系统线程，P 管理执行用户 Go 代码所需的资源。M 得拿到 P 才能运行这类代码。比如一个 G 在等可由网络轮询器处理的 I/O 时，可以先挂起，M 就能跑别的就绪 G。本地队列空了，也可以从其他 P 的队列里取一部分任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）Agent 上下文太长怎么处理？具体怎么压缩？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把目标、禁止事项和没做完的步骤单独留住，再给重复日志去重，把较早的讨论压成带原文位置的摘要。要用数字或确认指令时就回读对应片段。压缩前后用同一批任务检查，有没有漏掉限制条件。</p>
