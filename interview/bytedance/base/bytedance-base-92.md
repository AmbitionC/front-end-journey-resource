字节红果后端开发日常实习二面，原文标注 2026 年 12 月，围绕 Agent 项目追问多聊天渠道、上下文压缩与长期记忆，并有 Tensor Shape 和简化 ReAct 手写题。原文未披露面试结果。下文短答为编辑整理的备考思路，不代表作者现场回答，也不补写作者未提供的项目使用量、成本或实现细节。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

<p>围绕岗位说明真实学习与项目、本人职责和可核验结果，原文未提供实际自述，不填履历。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（2）当时为什么要做这个agent项目？是开源项目、实验室项目，还是个人项目？</summary></details>
<p>先交代真实项目归属、目标用户和遇到的具体问题，再说明现有流程哪里不足、为何需要 Agent、自己负责什么。用实际使用记录或任务样例说明价值；来源未提供这些答案，不能替候选人编造项目背景。</p>

<details data-knowledge-key="llm-open-source-deployment"><summary>（3）Agent具体使用的是什么大模型？是自己本地部署的，还是调用云端API？</summary></details>
<p>应报出实际模型名称与版本、调用路径和选择原因：本地部署要说明硬件、推理服务、量化与容量，云 API 要说明供应商、鉴权、限流、数据边界和成本。用任务质量、延迟与资源预算比较两种方案；原文没有披露实际选型。</p>

<details data-knowledge-key="llm-sse-streaming"><summary>（4）Agent执行过程中的工具调用、工具执行结果、模型输出等信息是如何实时反馈给用户的？具体是怎么实现的？</summary></details>
<p>把运行过程变成有任务 ID、顺序号和事件类型的事件流，分别发送模型增量、工具开始、工具结果及终态。单向推送可选 SSE，双向交互可选 WebSocket；SSE 要处理 UTF-8 分片、空行分帧、断连清理和恢复，不能把每个网络块直接当成完整事件，也不能提前执行未完整的工具参数。</p>

<details data-knowledge-key="agent-metrics"><summary>（5）如果让你给自己开发的Agent打分，你会打多少分？相比其他主流Agent，具体有哪些优势和不足？</summary></details>
<p>先定义任务集和评分维度，再给有依据的分数：任务成功率、答案质量、工具可靠性、延迟和每个合格任务成本。与其他 Agent 用相同任务、模型预算和权限条件比较，并展示失败案例；没有真实评测就明确目前是主观体验，不伪造分数或优势。</p>

<details data-knowledge-key="python-async"><summary>（6）Python中具体是怎么实现多聊天渠道机制的？如何支持多个会话并发执行？</summary></details>
<p>为每种渠道实现收发消息适配器，把消息规范化后交给统一调度器；按租户和会话 ID 隔离状态。asyncio 可让等待网络 I/O 的任务并发推进，同一会话按顺序处理或加锁，跨会话用 Task 和有界队列调度，并设置并发、超时、取消与背压，避免共享历史串线。</p>

<details data-knowledge-key="python-async"><summary>（7）不同聊天渠道是如何监听消息的？具体使用了Python的哪些功能和库？</summary></details>
<p>监听方式取决于渠道协议：可能是 SDK 回调、Webhook、WebSocket 长连接或轮询，不能从题目推断用了哪个库。可将接入事件放入 asyncio.Queue，由消费者 Task 处理；异步网络 I/O 用 await，阻塞 SDK 需线程隔离，断线重连、去重和关闭逻辑也要明确。</p>

<details data-knowledge-key="prompt-context-compression"><summary>（8）上下文压缩支持手动触发和自动触发，自动触发的具体时机是什么？</summary></details>
<p>按模型上下文窗口和本次请求预算触发：统计系统指令、历史、检索与工具内容，并预留回复和后续工具空间。接近预算时先压缩或截断可丢弃部分，超限重试只作兜底；阈值由模型、任务和估算误差决定，不能统一说到固定百分比才触发。</p>

<details data-knowledge-key="prompt-context-compression"><summary>（9）上下文压缩具体采用了哪些方法？如何在压缩上下文长度的同时，尽可能保证历史信息的完整性？有哪些比较好的经验或者实践？</summary></details>
<p>先保留目标、约束、已确认事实、关键决策和未完成事项，再去掉冗余消息、缩短大工具输出，并将较早历史总结为可追溯摘要。保留需要成对出现的工具调用与结果，原始记录另行持久化，需要时再检索；用任务回放检查关键信息遗漏，压缩本身不保证信息无损。</p>

<details data-knowledge-key="agent-memory"><summary>（10）会话持久化和长期记忆有什么区别？</summary></details>
<p>会话持久化保存某个会话的消息、执行状态和恢复位置，主要服务继续对话或故障恢复。长期记忆则是经筛选后可跨会话复用的事实、偏好或经验，另有作用域、检索、更新和遗忘政策；把历史存进数据库并不等于建立长期记忆。</p>

<details data-knowledge-key="agent-memory"><summary>（11）长期记忆具体是怎么管理的？如何提取、总结和存储长期记忆？</summary></details>
<p>从有授权的对话或任务结果中提取值得长期保留的事实与偏好，先检查来源、置信度、重复和冲突，再按用户或租户作用域存储。每条记录保留来源、时间、版本和有效期，更新时合并或废止旧记录，并支持查看、纠错与删除；摘要是候选记忆，不能未经核验就覆盖事实。</p>

<details data-knowledge-key="agent-memory"><summary>（12）假设已经积累了大量长期记忆，如何根据当前用户请求检索出合适的长期记忆，而不是将所有长期记忆都加载到上下文中？</summary></details>
<p>先按租户、用户、授权范围和有效期过滤，再根据当前意图做结构化、关键词或向量检索。对候选去重、重排并核对来源与时效，在 token 预算内只注入相关条目；检索不到或证据冲突时保留不确定性，不能把相似度当事实正确性。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（13）平时实际使用自己的Agent时，最常让它完成哪些任务？</summary></details>
<p>列举自己真正反复使用的两三类任务，说明输入、期望结果、人工接管点和一次失败案例，再用日志解释频率与收益。例如是否用于检索、整理或工具执行必须以本人使用记录为准；面经只记录了提问，不能替候选人补出实际任务。</p>

<details data-knowledge-key="agent-metrics"><summary>（14）有没有统计过Agent执行每个任务的Token消耗和成本？大概是多少？</summary></details>
<p>以任务 ID 聚合全部模型调用的输入、输出及缓存用量，按实际供应商与版本价格计算，并纳入重试、子任务和工具费用。报告分布及每个合格任务成本，同时说明统计窗口和失败任务口径；没有真实账单或日志时不能编一个平均 token 数或金额。</p>

<details data-knowledge-key="algorithm-loop"><summary>（15）【手撕算法】计算字符串形式的Tensor Shape。给定一个序列化为字符串的多维数组，维度数量未知，要求返回其维度数量及每个维度上的元素个数。例如输入`&quot;[[[7,7,7],[8,8,8]]]&quot;`，返回`[1,2,3]`。</summary></details>
<p>先解析字符串，再递归求子树 shape：数字返回空形状，空数组按教学合同返回 [0]，非空数组要求所有子元素形状一致，最后在前面加上自身长度。原例 [[[7,7,7],[8,8,8]]] 得到 [1,2,3]，维数为 3；原题未说明矩形、空值和非法输入合同，应先确认。本文用 JSON 解析和有限数值叶子作教学约定，拒绝锯齿结构；形状拼接与比较使朴素递归时间上界为 O(L+V·D)，不能忽略深链复制。</p>

<details data-knowledge-key="agent-react"><summary>（16）【手撕Agent】实现一个简化版的ReAct Agent，给定三个参数question、tools、max_steps，伪代码。</summary></details>
<p>伪代码可写为：history=[question]；重复至 max_steps：让模型基于 history 和工具 schema 产生结构化 finish 或 tool action；若 finish 就返回答案，否则校验工具白名单与参数，执行并把真实 observation 追加 history；步数耗尽返回明确的未完成状态。工具失败和解析失败要有界处理，生产还需超时、token 预算和授权；不执行模型任意代码，也不输出隐藏推理。</p>

<details data-knowledge-key="grpc-basics"><summary>（17）之前有没有做过微服务相关的项目？微服务之间是如何相互调用的？使用的是什么通信协议？</summary></details>
<p>先说明真实项目是否有服务拆分及一次调用链，再交代同步调用还是异步消息。HTTP/JSON 易于通用对接，gRPC 通过接口定义和生成桩提供类型化 RPC，消息队列用于异步解耦；选择取决于兼容、延迟、流式和故障要求，还需超时、重试与幂等。原题没有给出实际协议，不应声称项目用了 gRPC。</p>

<details data-knowledge-key="redis-cache"><summary>（18）之前的实习项目使用了哪些数据存储技术？为什么只使用了MySQL，没有使用Redis？</summary></details>
<p>先说明业务事实为何需要 MySQL 的关系查询、约束和事务，再用真实负载判断瓶颈；数据量和并发尚可、SQL 与索引可满足预算时，不引入 Redis 是合理取舍。Redis 可缓存可重建热点读视图，但新增失效、容量、故障和一致性成本；不能只说一个在磁盘、一个在内存。</p>

<details data-knowledge-key="redis-cache"><summary>（19）如果同时使用MySQL和Redis，如何保证数据库与缓存之间的数据一致性？</summary></details>
<p>常见 Cache-Aside 以数据库为权威：读缓存未命中再查库并带 TTL 回填，写入先提交数据库再删除对应缓存。删除失败需可重试补偿，还要处理慢读晚回填旧值的窗口；TTL、延迟双删或变更订阅都不能单独证明强一致，强约束动作回到权威事务校验，并按业务定义可接受的陈旧时间。</p>

<details data-knowledge-key="python-async"><summary>（20）Python中的协程和asyncio有什么区别？两者是什么关系？</summary></details>
<p>协程是可暂停和恢复的执行单元；调用 async def 函数通常得到协程对象，本身不代表已并发运行。asyncio 是事件循环、Task、Future 和异步 I/O 等运行机制组成的标准库，await 在适当位置挂起当前任务以等待结果；create_task 等把协程纳入调度。它擅长等待型并发，阻塞调用和 CPU 密集计算不会自动变快。</p>

原文最后为反问，具体问法与回答未记录。
