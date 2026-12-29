字节跳动 Agent 开发社招一面，原帖发表于 2026 年 11 月，未写部门、面试日期和结果。19 个问题围绕 Agent 运行时展开：执行链路、取消、消息与记忆、Harness、性能排查与评测，中间穿插分布式锁续期和一道手撕接雨水。原帖只列了题目；下面的短答是编辑整理的备考思路，不代表作者的现场回答。

## 运行链路与 Agent Loop

<details data-knowledge-key="build-agent-framework"><summary>（1）从用户提交任务到输出最终结果，完整执行链路是什么？模型、Runtime 和工具分别负责哪些环节？</summary></details>
<p>链路是：接收任务并组装上下文，把指令和工具定义交给模型；模型决定回答或提出工具调用；Runtime 校验参数和权限后执行工具，把结果作为观察放回下一轮，直到模型给出最终答案或预算用完。模型只负责决策，Runtime 负责循环、状态、权限、超时和终止，工具负责真正读写外部系统。</p>

<details data-knowledge-key="agent-run-loop"><summary>（2）实现一个最小 Agent Loop，需要维护哪些状态？如何判断继续调用工具，还是结束任务？</summary></details>
<p>至少维护消息历史、待执行和已完成的工具调用、轮次与 Token 预算，以及当前任务状态。模型这一轮返回了工具调用就执行后继续；返回最终回答且通过校验就结束；超出轮次或预算、连续失败没有进展时也要停止，并把正常完成、超限、失败和需要人工处理区分开来记录。</p>

<details data-knowledge-key="agent-tool-timeout"><summary>（3）长任务执行过程中用户点击停止，取消信号如何传递？当前的模型请求和工具调用分别怎样处理？</summary></details>
<p>前端发出取消后，服务端给这次运行打上取消标记，并通过取消令牌（如 AbortSignal）一路传给正在进行的模型请求和工具调用。客户端或服务端可发中止信号，但断开模型流不等于远端计算或工具已经停止；不支持取消的工具不再启动后续操作，按有界等待或状态查询跟踪其结果。循环检查取消标记，只有已确认停止并处理已产生副作用后才记录相应“已取消”或“取消后完成”等终态，未知写入保持待对账。</p>

<details data-knowledge-key="agent-failure-recovery"><summary>（4）你实际验证过取消机制吗？哪些阶段可以停止，哪些操作已经产生结果，无法直接撤销？</summary></details>
<p>回答要以自己真实测过的场景为准。一般来说，模型生成、尚未发出的工具调用和排队中的步骤可以停；已经发出的写操作（发消息、下单、写库）可能已经生效，本地超时也不代表远端没执行。这类操作要用操作 ID 查询真实状态，需要时走补偿逻辑，状态未知时不能记成“已取消”。</p>

<details data-knowledge-key="function-calling"><summary>（5）Agent 交互中有哪些 Message 类型？工具返回结果如何与对应的调用请求关联？</summary></details>
<p>常见类型有 system（或 developer）指令、user 输入、assistant 回复（其中可能带工具调用）和 tool 结果。每个工具调用带唯一 ID，执行结果以 tool 消息返回时引用同一个 ID，模型据此把结果对应到请求；并行调用多个工具时，这个 ID 尤其重要。</p>

<details data-knowledge-key="agent-memory"><summary>（6）短期上下文与长期 Memory 分别保存什么？如何避免把所有历史信息持续塞进窗口？</summary></details>
<p>短期上下文保存当前任务需要的指令、最近几轮对话和工具结果；长期记忆保存跨会话仍有用的事实和偏好，存在窗口外，需要时检索后注入。历史变长时，对旧轮次做摘要、只保留与当前任务相关的部分，长期记忆按相关性检索少量条目，而不是全量拼接。</p>

<details data-knowledge-key="redis-distributed-lock"><summary>（7）业务尚未完成，分布式锁即将过期，如何续期？加锁与释放锁分别需要注意什么？</summary></details>
<p>持锁方后台定时检查，锁还属于自己时用原子脚本延长过期时间（类似 Redisson 的 watchdog），业务结束或进程异常就停止续期。加锁用 SET NX 加过期时间并写入唯一持有者标识；释放时原子比较标识再删除，避免误删别人的锁。续期不能消除 GC 停顿或主从切换带来的风险，关键写入还要用版本号或 fencing token 兜底。</p>

<details data-knowledge-key="algorithm-array"><summary>（8）手撕：接雨水。</summary></details>
<p>若按一维非负柱高数组的常见题设（原文未给题号或维度），每个位置能接的水等于“左边最高”和“右边最高”中较小的那个减去自身高度。双指针从两端向中间走，维护左右各自的最大值，哪边的最大值更小就处理哪边：这一侧的水位已经确定，累加后指针前移。时间 O(n)，额外空间 O(1)；也可以用单调栈按“凹槽”逐层计算。</p>

## Harness、性能与可靠性

<details data-knowledge-key="build-agent-framework"><summary>（9）你怎么理解 Harness？它与模型调用、工具接口和 Agent 编排分别是什么关系？</summary></details>
<p>Harness 是让模型作为 Agent 工作的整套运行支撑：它负责组装上下文、发起模型调用、执行工具、管理状态和预算、判断何时终止并验收结果。模型调用只是其中一步，工具接口是它调用的能力，编排是它的循环逻辑。评测时评的是“模型 + Harness”的组合，换了 Harness 结果也会变。</p>

<details data-knowledge-key="ai-observability"><summary>（10）原本五分钟完成的任务，突然耗时十五到二十分钟，你会沿着哪些环节排查？</summary></details>
<p>先用 Trace 把一次运行按 Span 拆开：模型调用、检索、每个工具、排队等待各花了多少时间，再和正常的运行对比。重点看轮次是否变多（模型反复重试或陷入循环）、某个工具或下游接口是否变慢、模型服务是否限流、上下文是否膨胀导致单次调用变长，同时核对最近有没有改版本或配置。</p>

<details data-knowledge-key="agent-metrics"><summary>（11）找到慢环节后，如何证明优化确实有效？除了耗时，还需要观察哪些变化？</summary></details>
<p>用同一批任务、同样的环境对比优化前后，看平均值，也看 P95/P99 长尾，并重复运行排除偶然波动。除了耗时，还要看任务成功率和结果质量有没有下降、Token 和调用成本、错误率与重试次数，避免用质量换速度。</p>

<details data-knowledge-key="agent-tool-design"><summary>（12）工具参数由模型结合上下文生成，如何提高参数和调用结果的可靠性？</summary></details>
<p>工具设计成意图单一、参数少而明确，用 Schema 限定类型、枚举和必填项，描述里写清用法和边界。执行前校验参数和权限，不合法就把具体错误返回给模型让它修正；有副作用的工具加幂等键，结果也要校验后再给模型用。</p>

<details data-knowledge-key="agent-memory-summarization"><summary>（13）对话不断增长时如何压缩上下文？怎样判断摘要没有遗漏影响后续决策的信息？</summary></details>
<p>保留最近几轮原文，把更早的部分压缩成结构化摘要，明确记录目标、已做决定、约束和未完成事项，并标出摘要覆盖到哪一轮。检查时用关键事实清单逐项核对摘要，或者拿摘要替换原文后继续跑原任务，看后续决策是否发生变化。</p>

<details data-knowledge-key="prompt-structured-output"><summary>（14）如果 Agent 要输出结构化评分，评分维度和输出格式如何设计？怎样检查结果是否符合要求？</summary></details>
<p>维度从业务目标拆出来，每个维度写清定义、分档标准和示例，要求先给依据再给分。输出用 JSON Schema 约束字段、类型和分值范围；程序先校验结构，再检查分数与依据是否一致，并抽样和人工评分对比一致性，格式合法不等于评分合理。</p>

<details data-knowledge-key="rag-pipeline"><summary>（15）RAG 的离线入库和在线问答如何拆开？两条链路分别包含哪些步骤？</summary></details>
<p>离线链路：文档解析、清洗、切块、生成 Embedding、写入索引，并带上来源、权限和版本等元数据。在线链路：改写问题、按权限过滤、召回（常用向量加关键词混合检索）、重排，再把证据交给模型生成带引用的回答。两条链路分开部署和评测，效果不好时可以分段定位问题。</p>

<details data-knowledge-key="agent-benchmark"><summary>（16）如何构建可以公平比较不同 Agent 方案的 Benchmark？系统更慢时，怎样定位差距来源？</summary></details>
<p>固定任务集、初始环境、工具权限、成功判据和预算，每个方案在相同条件下重复运行多次，报告成功率、耗时、成本及其波动，并按任务类型切片。变慢时对比两方的轨迹：轮次数、每轮 Token、工具调用次数和单次耗时，看差距来自多走了步骤还是单步变慢。</p>

<details data-knowledge-key="agent-tool-result-validation"><summary>（17）工具结果如何重新进入上下文，并影响下一轮决策？请沿一次实际请求讲清楚。</summary></details>
<p>以查询订单为例：模型发出带 ID 的工具调用，Runtime 执行后得到结果，先检查结构、业务语义和权限，再截取有用字段，以对应 ID 的 tool 消息追加到历史里。下一轮模型看到这条观察，决定是继续调用其他工具还是给出回答；结果有误时要回传明确的错误，而不是当作成功。</p>

<details data-knowledge-key="agent-ab-testing"><summary>（18）如何记录自动研究过程中的实验，并比较两个 Skill 的效果？</summary></details>
<p>每次实验记录版本（Skill、Prompt、模型）、输入任务、配置、轨迹和结果，保证可以复现。比较两个 Skill 时，在相同任务集上随机分配或交叉运行，预先定好成功率、质量、耗时和成本等指标，重复多次看差异是否稳定，而不是挑几个好看的案例。</p>

<details data-knowledge-key="llm-sse-streaming"><summary>（19）Agent 前端流式展示选择 SSE 还是 WebSocket？两者分别适合什么交互场景？</summary></details>
<p>模型逐字输出、工具状态推送这类服务端单向推送，用 SSE 更简单：基于普通 HTTP，便于经过网关和代理。需要客户端在过程中频繁发消息（实时语音、协同编辑、中途插话）时再用 WebSocket。聊天请求通常是 POST，前端一般用 fetch 读取流，而不是 EventSource。</p>
