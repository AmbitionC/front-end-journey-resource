## 项目经历和工作流

这场拼多多 Agent 复活赛一面的记录从项目经历开始。下面的短答供练习，场景和做法用来说明思路。涉及个人经历、系统配置和指标的部分，需要按自己的真实情况回答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）你具体做过哪些 AI Agent 工作？项目背景是什么，做了什么，遇到什么问题，怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一条自己负责的任务，先说原来谁在做、难在哪儿，再说交给 Agent 的是哪几步。用一次真实失败串起排查过程，最后拿同一个例子说明修完以后怎么验证。</p>

<details data-knowledge-key="agent-delegation">
<summary>（2）Leader Agent 分配任务，和人来分配 Agent 有什么区别？</summary>
</details>
<p>人工分工能提前定好谁做什么，适合边界稳定的任务。Leader 可以根据上一步拿到的证据临时拆分、改派。人仍要划定权限和验收条件，Leader 汇总时要查漏项、查冲突。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-delegation.md">知识详解</a>

<details data-knowledge-key="agent-eval-framework">
<summary>（3）实际使用 Agent 有评价指标吗？处理现网配置时看准确率、误报率吗？</summary>
</details>
<p>拿判断配置是否异常来说，准确率是判对的配置占全部标注样本的比例，误报率是被错报的正常配置占全部正常配置的比例。我还会看漏报了哪些高风险项。如果允许改动，再核验最终配置和变更范围。</p>

延伸阅读：<a href="../../../knowledge/llm/production/agent-eval-framework.md">知识详解</a>

<details data-knowledge-key="agent-coding">
<summary>（4）日常写代码、改策略都有不确定性，怎么让 Agent 提效？</summary>
</details>
<p>我会把能确定的部分先交代清楚，比如允许改哪些文件、哪些旧行为要保留。让它先找相关代码、写复现用例，再给小范围改动。最后连同人工检查和返工时间一起比较，看同等质量下交付有没有变快。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-coding.md">知识详解</a>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（5）选一个具体场景，讲讲 Agent 工作流怎么配置，有哪些节点。</summary>
</details>
<p>拿配置变更举例，先读当前版本和变更需求，模型只生成候选差异。程序检查字段、权限和影响范围，再送到隔离环境回放，关键变更通过人工审批才允许提交。每一步都留下输入版本和检查结果。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-deterministic-workflow.md">知识详解</a>

<details data-knowledge-key="agent-eval-framework">
<summary>（6）怎么判断这条工作流达到上线标准了？</summary>
</details>
<p>先定必须通过的条件，比如越权修改必须被拦下，正常配置不能因为校验器失效而全部被拒。用历史样本和边界样本对照旧流程，再小范围试运行，观察误报、漏报和耗时。超过事先约定的阈值就回退。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（7）研发执行和验证是分开做的，对吗？</summary>
</details>
<p>要说明实际有没有拆开，可以看谁出变更、谁定验收条件、谁有权判通过。一种做法是由生成节点交出补丁，让独立环境按事先固定的用例验证，避免生成方自己改掉判分标准。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（8）每一块都交给预先确定的 Agent 节点处理吗？</summary>
</details>
<p>流程节点可以提前定好，但节点里未必都要跑模型。编译、权限和数值范围检查用程序就行，只有需要理解意图或判断模糊描述的地方才用模型，拿不准的再请人判断。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-deterministic-workflow.md">知识详解</a>

## 内部知识与访问权限

<details data-knowledge-key="rag-pipeline">
<summary>（9）开源模型不了解公司业务，怎么让它理解内部业务？</summary>
</details>
<p>先把获准使用的术语表、规则和接口文档整理成可查询的资料。回答前按业务对象找当前有效的定义和例子，要求结论能指回原文。缺了决定答案的规则就先补查，别靠模型猜。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-pipeline.md">知识详解</a>

<details data-knowledge-key="rag-routing">
<summary>（10）怎么让模型知道什么时候去取对应的业务信息或知识？</summary>
</details>
<p>可以给每种工具标明能回答什么、需要哪些参数、数据有多新。问规则就检索文档，问实时库存就查获准的业务接口。实体不明确时先澄清，能查哪些库由服务端按身份决定。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-routing.md">知识详解</a>

<details data-knowledge-key="rag-pipeline">
<summary>（11）知识库怎么设计？</summary>
</details>
<p>先确定文档来源和访问范围，解析时按权限边界切块，给每块稳定 ID、原文位置和版本，再分别构建倒排索引和向量索引。增量更新要去掉失效的旧块、撤权及时生效；查询时才按当前权限召回、融合、核对引用。索引的租户与访问策略必须由可信来源继承，而不是从文档文本或模型推断取得。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-pipeline.md">知识详解</a>

<details data-knowledge-key="rag-pipeline">
<summary>（12）查询时怎么检索？</summary>
</details>
<p>先核对用户能访问哪些资料，再让关键词和向量两路在这个范围里取候选。把同一片段在两路的名次合起来，去重重排，挑能共同回答问题的段落，并带上可核对的来源。</p>

<details data-knowledge-key="rag-access-control">
<summary>（13）内部文档交给 Agent 用，怎么防止信息泄露？</summary>
</details>
<p>先限制哪些材料能进模型，能只给片段就不传整篇。缓存按身份和策略版本隔离，日志也要去掉敏感正文。撤权后再用旧会话试查一次，确认索引、缓存和引用入口都拿不到原文。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-access-control.md">知识详解</a>

<details data-knowledge-key="agent-permission-model">
<summary>（14）Agent 越权怎么处理？</summary>
</details>
<p>每次真正读写前，服务端按当前用户、租户、资源和操作重新验权。交给子 Agent 的权限还要缩到子任务所需的范围。审批后如果参数或授权有变化，就拦下这次执行并记录原因。</p>

延伸阅读：<a href="../../../knowledge/llm/production/agent-permission-model.md">知识详解</a>

<details data-knowledge-key="rag-access-control">
<summary>（15）文档都建了倒排或其他索引，切分和权限怎么一起解决？</summary>
</details>
<p>先按权限边界切开，再在各自范围里按语义切块。每块和索引记录都带上来源、版本和访问策略，权限信息不全就先不让它被检索。命中后补相邻段落时也要再验权限。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-access-control.md">知识详解</a>

<details data-knowledge-key="rag-pipeline">
<summary>（16）你们现在的知识库具体是怎么做的？</summary>
</details>
<p>可以用一条真实查询展示各阶段产物，从原始文档、切出的片段一直讲到最后进模型的证据。再举一次文档更新，说明旧片段什么时候失效、新版本如何被查到，哪些步骤是自己负责的。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-pipeline.md">知识详解</a>

<details data-knowledge-key="rag-hybrid-search">
<summary>（17）关键词或倒排检索可能匹配不上“苹果”和“apple”，你怎么看？</summary>
</details>
<p>先结合上下文区分水果和品牌，再用双语别名或跨语言向量补召回，保留关键词对型号和编号的精确匹配。可以按两路各自的名次融合，再看相关文档有没有进候选、同名的错误结果有没有增加。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-hybrid-search.md">知识详解</a>

## 效果评估与上下文

<details data-knowledge-key="agent-eval-framework">
<summary>（18）除了换模型、加约束，还能怎么提升 Agent 整体效果？</summary>
</details>
<p>我会先回放失败任务，定位第一个出错的环节。证据没进候选就修检索，拿到了却用错就查上下文和工具结果有没有歧义。一次改一处，在同一批任务上复测成功率和代价，再看哪些场景退步了。</p>

延伸阅读：<a href="../../../knowledge/llm/production/agent-eval-framework.md">知识详解</a>

<details data-knowledge-key="prompt-context-compression">
<summary>（19）压缩上下文时，怎么降低信息丢失的概率？</summary>
</details>
<p>先把目标、数字单位、否定条件和未完成事项单独保存。重复日志可以删，长讨论再做带出处的摘要。压缩后逐项核对关键事实，尤其检查“暂不发布”有没有被压成“发布”。摘要也应保留授权范围及工具请求与结果的配对关系，避免只保留调用而把尚未拿到的证据当作已确认。</p>

延伸阅读：<a href="../../../knowledge/llm/prompt/prompt-context-compression.md">知识详解</a>

<details data-knowledge-key="prompt-context-compression">
<summary>（20）上下文做了摘要，后面怎么还原？</summary>
</details>
<p>摘要本身有损，想拿回精确细节就得保留原消息的标识和范围。需要时重新校验权限和版本，只回读相关原文。如果原文已经删掉，就明确哪些内容无法确认。</p>

延伸阅读：<a href="../../../knowledge/llm/prompt/prompt-context-compression.md">知识详解</a>

## 流式输出和 MCP

<details data-knowledge-key="llm-sse-streaming">
<summary>（21）平时调用模型，用 stream 还是非 stream？</summary>
</details>
<p>长回答需要尽早展示时，我会选流式，让用户边看边决定要不要取消。只需要一个短小的完整对象时，非流式更省事。两种方式都要确认请求正常结束，尤其不能拿半段参数直接执行工具。</p>

延伸阅读：<a href="../../../knowledge/llm/dev/llm-sse-streaming.md">知识详解</a> · <a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">规范核对</a>

<details data-knowledge-key="llm-sse-streaming">
<summary>（22）流式输出里怎么解析 JSON 这类结构化结果？</summary>
</details>
<p>以 SSE 为例，先增量解码 UTF-8，按空行拼出完整事件。如果事件里只是参数片段，就按调用 ID 分开累积，等对应的完成信号到了再解析 JSON、校验字段。中途断流的那份参数不能执行。</p>

延伸阅读：<a href="../../../knowledge/llm/dev/llm-sse-streaming.md">知识详解</a> · <a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">规范核对</a>

<details data-knowledge-key="llm-sse-streaming">
<summary>（23）从 HTTP 协议层面怎么考虑这个问题？</summary>
</details>
<p>一次读取可能只拿到半个字符，也可能一次拿到几条事件。先检查响应状态和媒体类型，再按应用协议分帧，例如 SSE 用 text/event-stream。HTTP 返回成功后仍可能在流里报错，得区分正常终态、取消和异常中断。</p>

延伸阅读：<a href="../../../knowledge/llm/dev/llm-sse-streaming.md">知识详解</a> · <a href="https://html.spec.whatwg.org/multipage/server-sent-events.html">规范核对</a>

<details data-binding-status="pending_semantic_verification">
<summary>（24）用过 MCP 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>接入过就讲一项自己实际用过的能力，说明在哪个宿主里连接了什么服务、做过哪次调用。只读过协议或跑过示例，也可以直接交代体验到哪一步。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（25）Agent 和 MCP 怎么交互？</summary>
</details>
<p>宿主通过 MCP 客户端发现服务提供的工具，把允许使用的工具描述交给模型。模型给出调用意图，宿主检查参数和权限，再通过客户端调用服务端，核对结果后把必要信息交给模型继续处理。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/mcp-protocol.md">知识详解</a> · <a href="https://modelcontextprotocol.io/specification/2025-11-25/basic/transports">规范核对</a>

<details data-knowledge-key="mcp-protocol">
<summary>（26）MCP 用什么交互协议？</summary>
</details>
<p>以 2025-11-25 版为例，MCP 用 JSON-RPC 2.0 表达请求、响应和通知。客户端先和服务端初始化、协商能力，再按支持的能力列出或调用工具。请求靠 ID 对应响应，通知不要求对方回复。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/mcp-protocol.md">知识详解</a> · <a href="https://modelcontextprotocol.io/specification/2025-11-25/basic/transports">规范核对</a>

<details data-knowledge-key="mcp-protocol">
<summary>（27）具体传数据时用什么协议和格式？</summary>
</details>
<p>以 MCP 2025-11-25 版为例，消息用 UTF-8 编码的 JSON，标准传输有 stdio 和 Streamable HTTP。前者走标准输入输出，逐行传消息。后者走 HTTP 端点，针对请求可以返回 JSON，也可以用 SSE 发送事件。在 stdio 模式下 stdout 只承载协议消息，日志应分流；SSE 是 Streamable HTTP 可用的事件方式，不是本版第三个并列的标准传输。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（28）Agent 调用 MCP 有哪些隐患？</summary>
</details>
<p>服务描述和工具结果都可能含有误导性内容，不能让它们改变用户授权。调用前核对服务来源、资源和参数，敏感写入要确认。断线时先查操作是否已经生效，再决定能不能重试。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/mcp-protocol.md">知识详解</a> · <a href="https://modelcontextprotocol.io/specification/2025-11-25/basic/transports">规范核对</a>

## 手写题片段与日常交流

<details data-binding-status="pending_semantic_verification">
<summary>（29）手写题只留下“给定一个数组，打算里面相同的数”，具体任务缺失。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认要对相同的数做什么，请对方给一组输入和期望输出，再问能不能改变原数组。现有片段没法确定算法或复杂度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）平时有什么爱好？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一件自己经常做的事，说说为什么喜欢，再聊一次最近觉得有意思的经历。没必要把爱好都和工作挂钩。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）最近在看什么书？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说一本最近确实在读的书，挑一段自己认同或有疑问的内容，讲讲理由。还没读完就说读到哪里，最近没读也可以如实回答。</p>

## 技术核对资料

- [WHATWG SSE](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [MCP 2025-11-25 transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
