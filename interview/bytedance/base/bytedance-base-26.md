## 面试记录与题序

据原帖自述，这是字节跳动火山引擎方舟 Managed Agent 的 27 届秋招一面，约 57 分钟。实习细节在原帖中略去。下面按叙述顺序整理，手写题沿用原来的两组，题号在整页连续。短答是供练习的编辑整理，反问部分给出提问意图，团队答复另列。

## 项目经历与性能排查

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会用几句话交代主要方向和最近的一项工作，再讲一个自己负责的技术问题。要是项目涉及性能对比，就说清测的是什么、自己负责哪部分、有哪些结果可以复查。</p>

<details data-knowledge-key="agent-benchmark">
<summary>（2）怎么设计 benchmark，保证不同方案在相同环境下比较？</summary>
</details>
<p>固定任务集、输入快照、资源规格、并发量、工具权限和预算，每轮都把环境重置到同一起点。冷启动和预热后的请求分开测，多跑几轮，同时看成功率、延迟分布和单次成本。同时固定模型、工具及代码版本，以及判分口径；费用比较要包含失败和重试，才能算每个成功任务的成本。</p>

延伸阅读：[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)、[Agent Benchmark 的设计与解读](../../../knowledge/llm/production/agent-benchmark.md)。

<details data-knowledge-key="logging-monitoring">
<summary>（3）系统比竞品慢，怎样定位具体慢在哪个环节？</summary>
</details>
<p>先用相同输入和并发复现差距，把端到端时间拆成排队、网络、模型和工具耗时。对照快慢请求的关键路径，看哪一段把总时长拉长。拿不到竞品内部数据时，只能量到它的外部表现。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（4）会通过分阶段打点、链路耗时或火焰图分析性能瓶颈吗？</summary>
</details>
<p>我会先用同一请求标识串起各段的起止时间，找到最耗时的路径。要是 CPU 很忙，就用采样火焰图看时间集中在哪些调用栈。要是大部分时间在等网络或锁，就查等待事件，不能只看 CPU 样本。</p>

延伸阅读：[日志、指标、Tracing 与告警](../../../knowledge/backend/devops/logging-monitoring.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Agent 能参与性能分析和问题定位吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以给它脱敏后的慢请求和正常请求，让它对齐阶段、归纳差异，提出几条能验证的原因。比如怀疑工具重试拖慢请求，就核对重试次数和等待时间。最终还得靠复现和对照测量确认。</p>

## Agent 原理与开发流程

<details data-knowledge-key="agent-run-loop">
<summary>（6）给 Claude Code、Codex 这类能调用工具的 Agent 输入一句话，到页面展示最终回答，中间经过什么链路？</summary>
</details>
<p>入口确认身份和任务范围，运行时装好指令、历史和工具说明交给模型。模型可以回答，也可以提出动作，宿主校验后执行，把结果带回下一轮。页面可以先展示进度，最后要按实际任务状态显示成功、失败或待确认。</p>

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

<details data-knowledge-key="function-calling">
<summary>（7）大模型怎么判断是否需要调用工具？</summary>
</details>
<p>模型会根据任务、已有信息和可用工具的说明，生成回答或结构化调用请求。比如要查当前订单状态，现有上下文没有可靠数据，就需要查询工具。是否允许执行由宿主再检查。</p>

<details data-knowledge-key="function-calling">
<summary>（8）Function Call 和 Tool Result 怎么重新进入模型上下文？</summary>
</details>
<p>运行时保留模型提出的调用和调用 ID，执行后把对应的结果或错误按接口规定的格式带进下一轮。并行调用要按 ID 配对，不能按返回先后拼。大结果只取必要字段，原始证据另存供核对。</p>

延伸阅读：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)、[工具结果校验、解析与反馈](../../../knowledge/llm/agent/agent-tool-result-validation.md)、[上下文工程（Context Engineering）](../../../knowledge/llm/agent/context-engineering.md)。

<details data-knowledge-key="agent-run-loop">
<summary>（9）Agent Loop 在什么条件下继续，什么条件下结束？</summary>
</details>
<p>目标还没达成、仍有获准的下一步而且预算够，就根据新结果继续。通过验收才记成功，缺关键信息或权限就暂停。连续没有进展、超时或用户取消时，要留下原因并停止。</p>

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

<details data-knowledge-key="agent-react">
<summary>（10）ReAct 是什么？</summary>
</details>
<p>它把推理和行动交替起来。模型根据目标和现有证据决定做什么，再用环境返回的新观察修正下一步判断，适合要边查边决定的任务。</p>

延伸阅读：[ReAct：推理与行动框架](../../../knowledge/llm/agent/agent-react.md)。

<details data-knowledge-key="agent-react">
<summary>（11）循环里的 Reasoning 和 Action 分别做什么？</summary>
</details>
<p>Reasoning 是根据现在知道的内容判断还缺什么，Action 是把判断变成一次具体动作，比如查询记录。执行后得到的观察会进入下一轮，查无结果和查询失败应当分开处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）平时主要用哪些 Coding Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一两款自己实际用过的，说清在哪个环境用、交给它什么任务、哪些操作需要我确认。只试过一次的工具会单独说明，避免把体验和日常使用混在一起。</p>

<details data-knowledge-key="agent-coding">
<summary>（13）如何用 Coding Agent 完成项目开发？</summary>
</details>
<p>先写清验收标准，让它找代码入口、依赖和测试，再确认最小改动范围。每改一块就运行对应测试，出现回归先定位再修。最后自己复核代码差异、权限变化和没测到的路径。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="context-engineering">
<summary>（14）什么是 Context Engineering？</summary>
</details>
<p>就是在有限的输入空间里，决定这一次模型该看到什么。比如修一个接口时，我会给它接口定义、相关调用方、失败用例和必须遵守的规则，删掉过时日志，保留关键证据的出处。</p>

延伸阅读：[上下文工程（Context Engineering）](../../../knowledge/llm/agent/context-engineering.md)。

<details data-knowledge-key="agent-skill-design">
<summary>（15）怎么为开发、测试和运维任务组织 Skills？</summary>
</details>
<p>我会按任务拆开，把触发条件、必要输入、步骤和验收结果写清。开发关注改动范围，测试关注复现和回归，运维要列出检查项、审批和回滚条件。只加载当前需要的说明，执行权限仍由系统控制。</p>

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）怎样用 Agent 做 Auto Research？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确定要验证的假设、对照方案和停止条件，再让 Agent 在限定环境里提出一个改动、跑实验、记录结果。每轮只改变要研究的因素，改善能重复出现才保留，超过预算或需要新权限就停。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（17）如何记录每轮实验的耗时、Token 消耗、结果和失败路线？</summary>
</details>
<p>给每次运行一个编号，记下代码版本、输入、环境、起止时间和各次调用的用量。把尝试过的方案、失败步骤、错误原因和实际产物串到这个编号下。重试的耗时和费用也要算，别只留下成功的一轮。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（18）自动更新 AGENTS.md 或 Skills 后，怎样确认效果真的提升？</summary>
</details>
<p>先确认新会话读到了改动后的文件，再让新旧版本跑同一批没参与改写的任务，固定模型、权限和预算。比较成功率、漏做项、越权和耗时，多跑几轮确认差异稳定。关键约束退步就撤回改动。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（19）怎么通过评价脚本或模型评审来对比两个 Skill 的输出？</summary>
</details>
<p>能验证的先用脚本查，比如字段齐不齐、测试是否通过、目标文件有没有生成。表达质量再按同一份量表盲评，交换两个输出的顺序，抽样和人工打分对照。严重违规单独记录，不能靠文笔好把它抵掉。</p>

延伸阅读：[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)。

## 网络与认证

<details data-knowledge-key="websocket">
<summary>（20）WebSocket 和 SSE 有什么区别？</summary>
</details>
<p>WebSocket 在连接上支持双方主动发消息，可以发文本和二进制数据。SSE 用一个持续的 HTTP 响应从服务端推送文本事件，客户端要发指令可以另起请求。两种方式断线后都得考虑遗漏和重复。</p>

延伸阅读：[WebSocket 实时通信](../../../knowledge/backend/api/websocket.md)。

<details data-knowledge-key="sse-server">
<summary>（21）两者分别适合哪些通信场景？</summary>
</details>
<p>聊天或多人协作要频繁双向交互，适合 WebSocket。生成文本和报告进度主要从服务端往外推，用 SSE 就很自然。断线后想从上次位置继续，服务端得保留事件并能按事件 ID 补发。SSE 客户端可用 Last-Event-ID 搭配服务端可重放日志；WebSocket 本身没有这套重放合同，需要应用约定游标。连接上的进度消息也不代表业务已经成功。</p>

延伸阅读：[SSE 服务端推送与连接管理](../../../knowledge/backend/api/sse-server.md)。

<details data-knowledge-key="localStorage-sessionStorage">
<summary>（22）Cookie 和 JWT 有什么区别？</summary>
</details>
<p>Cookie 是浏览器存数据并按域、路径等规则随请求发送的机制。JWT 是携带一组声明的令牌格式。Cookie 里可以放随机的会话 ID，也可以放 JWT，具体怎么校验由服务端决定。</p>

延伸阅读：[Cookie、Storage 与浏览器状态](../../../knowledge/network/others/localStorage-sessionStorage.md)。

<details data-knowledge-key="jwt-auth">
<summary>（23）JWT 的结构是什么？</summary>
</details>
<p>常见的签名 JWT 采用 JWS 紧凑格式，用点分开头部、载荷和签名。前两段经 Base64URL 编码后仍可读，不能把机密直接放进去。加密 JWT 的结构另有规定。</p>

延伸阅读：[JWT 认证机制](../../../knowledge/backend/auth/jwt-auth.md)。

<details data-knowledge-key="jwt-auth">
<summary>（24）为什么 JWT 通常不需要像随机 Session ID 一样在服务端保存会话状态？</summary>
</details>
<p>随机 ID 通常只是查会话的索引，带签名的访问令牌自身可以携带身份和有效期。资源服务有可信密钥和验证规则，就能本地校验这些声明。要立即撤销、刷新或检查最新权限，仍可能需要服务端记录。</p>

<details data-knowledge-key="jwt-auth">
<summary>（25）服务端怎么验证 JWT 的真实性和完整性？</summary>
</details>
<p>对签名 JWT，我会按服务端预设的算法和可信密钥，用成熟库验证签名。再检查签发方、受众、用途和时间限制，拒绝不合要求的令牌。最后还要按当前资源和动作检查权限。</p>

## 现场手写一　爬楼梯

<details data-knowledge-key="algorithm-loop">
<summary>（26）共有 N 级台阶，每次走 1 级或 2 级，到第 N 级有多少种不同走法？</summary>
</details>
<p>我会按最后一步分成两类来数。比如 3 级时，走法有三次 1 级、先 1 后 2、先 2 后 1，共 3 种。不同顺序要分别计数。</p>

<details data-knowledge-key="algorithm-loop">
<summary>（27）先用递归实现，怎么写？</summary>
</details>
<p>用 f(n) 表示走到第 n 级的方案数。约定 n 是非负整数，n 为 0 或 1 时返回 1，其余情况递归计算 f(n−1) 和 f(n−2)，把两次结果相加返回。</p>

延伸阅读：[递归、分治与搜索](../../../knowledge/data-structure/algorithm/algorithm-loop.md)。

<details data-knowledge-key="algorithm-loop">
<summary>（28）为什么这样递推，边界条件怎么解释？</summary>
</details>
<p>最后一步走 1 级，前面就有 f(n−1) 种走法，走 2 级就有 f(n−2) 种。两类不重叠也没有遗漏。把原地不动算作一种空走法，f(0) 和 f(1) 就都是 1，代入能得到 f(2) 等于 2。</p>

<details data-knowledge-key="algorithm-complexity">
<summary>（29）朴素递归的时间复杂度是多少？</summary>
</details>
<p>调用次数满足两支之和再加当前这一次，和斐波那契数同阶。在加法按常数成本计算时，时间是 Θ(φⁿ)，φ 约为 1.618。最深的调用链一次只减 1，栈深是 O(n)。</p>

延伸阅读：[时间复杂度、空间复杂度与性能估算](../../../knowledge/cs/algorithm/algorithm-complexity.md)。

<details data-knowledge-key="algorithm-loop">
<summary>（30）怎么避免重复计算？</summary>
</details>
<p>算 f(5) 时，f(4) 会去算 f(3)，另一支又会直接算 f(3)。只要把相同剩余阶数看作同一个子问题，第一次算完保存结果，后面就能直接取。</p>

<details data-knowledge-key="algorithm-loop">
<summary>（31）能用缓存或动态规划进一步优化吗？</summary>
</details>
<p>递归加缓存后，每个阶数只算一次，但还要表和调用栈。也可以从 0 和 1 两项开始往上推，每步用两项之和替换较早的一项，迭代只需保留两个状态。共做 O(n) 次运算，N 很大时要考虑整数范围和每次加法的成本。</p>

## 现场手写二　数组实现 Map

<details data-knowledge-key="algorithm-hash">
<summary>（32）不用现成的哈希表，怎么基于数组实现一个 Map？</summary>
</details>
<p>我会先开一个桶数组，每个桶再用一个小数组存键值对。按键的哈希值定位桶，桶内逐个比较键，找到就更新或读取，写入时没找到才追加。删除也只移除键相等的那一项。</p>

延伸阅读：[哈希表、缓存与去重](../../../knowledge/data-structure/algorithm/algorithm-hash.md)。

<details data-knowledge-key="algorithm-hash">
<summary>（33）哈希函数怎么设计？</summary>
</details>
<p>先约定键怎么判等，相等的键必须有相同哈希值。比如字符串可以逐字符乘加混合，再把结果映射到桶下标，负余数要处理成合法下标。不同的键仍可能落在同一个桶里。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（34）哈希冲突怎么处理？</summary>
</details>
<p>用前面的桶数组，同一个桶允许放多个不同的键。查找必须比对原键，不能看下标相同就返回。删掉一项后要能继续找到同桶的其他项。另一种处理冲突的方式是开放寻址；如果用探测序列查找，删除时不能直接制造会让查找提前终止的空桶，需要相应的删除策略。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（35）负载因子和扩容怎么处理？</summary>
</details>
<p>负载因子是键值对数量除以桶数，更新已有键不增加计数。超过设定阈值可以把桶数翻倍，再按新容量把每个键重新分到桶里。只复制旧桶会让一些键查不到。</p>

<details data-knowledge-key="algorithm-hash">
<summary>（36）插入、查询和删除的复杂度分别怎样？</summary>
</details>
<p>假设哈希和判等算常数时间、分布均匀且负载受控，查找和删除期望 O(1)，插入计入倍增扩容后均摊期望 O(1)。扩容搬迁一次要 O(n)，所有键挤在同一桶时，三种操作最坏都可能是 O(n)。</p>

## 候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（37）团队主要负责什么业务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想先听一个典型用户请求，了解从提交任务到交付结果，团队对哪几步负责。这样更容易判断岗位日常会处理什么问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）Managed Agent 和 Cloud Agent 的工作边界是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会请团队用一个实际任务说明两种说法各指哪一层，谁提供运行环境，谁处理任务状态和失败恢复。名字相近，职责要按团队的定义来理解。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）团队负责 Agent Loop，还是也负责底层 Sandbox？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想确认循环调度和沙箱运行分别由谁维护。比如一次工具执行超时，团队要排查的是任务编排、沙箱资源，还是两边的接口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（40）方舟内部的推理、训练和 Agent 应用分别由哪些方向负责？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会围绕一次模型更新来了解协作，谁负责训练交付，谁接入推理服务，谁验证对 Agent 任务的影响。这样能听出各环节的接口和责任范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（41）岗位是否受具体 Base 限制？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想确认可选的办公地点，以及定岗或入职时是否必须在某个城市。没有明确答复前，我会把地点当成待确认的信息。</p>

## 原帖转述的团队介绍

据原帖转述，团队做运行在云端的 Managed Agent，会使用底层 Sandbox，不负责 Sandbox 本身。方舟对外主要提供模型推理能力，内部也有 Agent 等业务方向。原帖没有逐项给出训练、推理和应用的分工，也没有记录办公地点的答复。

## 补充阅读（按页面题号）

- 第 18 题的补充阅读：[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。
- 第 21 题的补充阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

## 参考资料

- [WHATWG HTML：SSE和Last-Event-ID](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [RFC8725：JWT算法、发行者与受众校验](https://www.rfc-editor.org/rfc/rfc8725.html)
- [LangGraph Persistence：状态与恢复](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Anthropic Agent evals：结果、轨迹与独立判据](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
