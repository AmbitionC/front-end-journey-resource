## 面试记录与题序

这份字节跳动 AI 应用开发实习面经发表于 2026 年 4 月。原帖记了 20 组问题，没写面试轮次。下面按提问顺序拆开追问，短答是编辑整理的练习示例。关于 Coze，提问里把直接使用 Agent 称作“新的一版”，原帖没给版本号。

## 编程工具、框架和云服务

<details data-knowledge-key="function-calling">
<summary>（1）AI Agent 和 Function Calling 有什么区别？</summary>
</details>
<p>Function Calling 让模型按约定给出工具名和参数，真正执行前还要由程序校验权限。Agent 围绕一个目标管理多步任务，拿到工具结果后可以继续查、换办法，或者在达到目标或预算上限时停下。</p>

<details data-knowledge-key="agent-coding">
<summary>（2）用过哪些 AI 编程工具？</summary>
</details>
<p>我会选一个确实用过的工具，说清用的是编辑器补全、对话改代码，还是能运行命令的助手。再拿一次具体改动说明它做了哪一步，我看过哪些差异，最后跑了什么测试。</p>

<details data-knowledge-key="agent-coding">
<summary>（3）AI Coding 和 AI Agent 怎么配合，也就是怎么用 AI 编程工具开发一个 Agent？</summary>
</details>
<p>比如做文档助手，我先写好检索接口和验收用例，再让编程助手分步实现查资料、调用模型和返回引用。每步审查代码，用查不到、没权限和工具超时的用例检查它会不会给出错误答案。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（4）试过用 LangChain 和 LangGraph 开发 Agent 吗？</summary>
</details>
<p>这两种经历可以分开说。LangChain 能把模型和工具接到应用里，LangGraph 用状态、节点和边来组织执行流程。只跑过示例的话，就说清跑通了哪几步，哪些还没有在项目里验证。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（5）使用这两个框架有什么感受？</summary>
</details>
<p>我会拿同一个流程比较。只有两三步时，直接组合调用更容易跟踪。要等人确认、失败后接着跑时，显式的状态图和检查点更有用，但得处理恢复时重复执行的问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）对云服务熟悉吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把熟悉程度落到能独立做完的事情上。调用托管接口、部署一个服务、排查一次故障，分别需要不同的经验，做到哪一步就讲哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）有哪些云产品？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿一个普通网站举例，云主机跑服务，对象存储放图片，托管数据库存业务记录，负载均衡把流量分给多个实例。选产品时还要看网络可达性、访问权限和费用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）你做过哪些云上的实践？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一次自己操作过的任务，讲清资源怎么开通、权限给了谁、服务如何访问数据，再用一条请求的日志说明怎么验收。只在实验环境做过就交代环境和验证范围。</p>

## 模型推理

<details data-knowledge-key="llm-open-source-deployment">
<summary>（9）有哪些大模型推理引擎？</summary>
</details>
<p>比如 vLLM、SGLang 和 llama.cpp。做多用户 GPU 服务时，可以比较前两者的批处理和缓存调度。要在个人设备上跑量化模型，也可以试 llama.cpp，先核对模型格式和硬件支持。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（10）大模型推理有哪些指标？</summary>
</details>
<p>用户等多久看首个 token 的延迟，回答流不流畅看后续 token 的间隔。服务端再看每秒输出的 token 总数、尾延迟和失败率。比较时要让并发、输入输出长度分布和硬件条件一致。</p>

<details data-knowledge-key="llm-token-context">
<summary>（11）为什么要做 PD 分离？</summary>
</details>
<p>预填充处理输入，可以并行计算或分块调度；解码则逐步生成，反复读取历史的键和值。两者共用设备时，长输入可能拖慢正在输出的请求。分开后可以各自调度和扩容，代价是要传输 KV 缓存。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（12）业界怎么实现 PD 分离？</summary>
</details>
<p>以分开部署为例，调度器把输入交给预填充节点，同时给解码节点安排缓存空间。预填充节点算好 KV 缓存，按两边兼容的布局交给解码节点继续生成。评估时除了算力，还得看排队和传输占了多久。</p>

<details data-knowledge-key="llm-token-context">
<summary>（13）Mooncake 的 KV Cache 有“外挂”吗？</summary>
</details>
<p>如果“外挂”指把缓存放到 GPU 显存以外，Mooncake 公开的架构里确实用到了 CPU 内存和 SSD。这样能放下更多可复用的前缀，但命中后搬回数据也要时间，得跟重新计算的成本比较。CPU 内存、SSD 的使用范围和传输拓扑取决于具体版本与部署配置，不等于任何一种“外挂”方式都能提高速度。</p>

## 应用开发与模型训练

<details data-binding-status="pending_semantic_verification">
<summary>（14）你怎么看 AI Agent 的发展现状？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我觉得最容易看出价值的是结果能检查的任务，比如让编程助手定位问题、生成补丁，再跑原来失败的测试。换成长流程，我会更关注中途出错能否被发现，以及用户要接手多少次。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）对 AI Agent 的未来有什么看法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我更看好能让人随时检查、接手和恢复的助手。比如审批卡住时能保存进度，恢复后能核对上一次操作是否生效。这只是我的判断，可以看同类任务里的重复操作率和人工接手时间有没有下降。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（16）怎么理解 LangChain 里的 Chain？</summary>
</details>
<p>Chain 就是把一组能独立调用的步骤按输入输出接起来。比如模板把问题填成消息，模型根据消息生成回复，解析器再把回复变成程序能用的字段。连接时要检查前一步给的类型是不是下一步需要的。</p>

<details data-knowledge-key="prompt-basics">
<summary>（17）提示词怎么设计？</summary>
</details>
<p>先写明要做什么、允许依据什么材料、缺信息怎么答，再给一个符合要求的输出示例。我会挑正常、容易混淆和缺材料的输入逐个试，改完提示词用同一组输入复查。把提示词版本和实际模型配置一并记录，在可复测的失败样例上比较改动。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（18）RAG 是怎么构建的？</summary>
</details>
<p>离线把文档按语义切块，保留来源、版本和访问权限，再建检索索引。提问时先在用户有权看的范围内查找和排序，把相关片段交给模型，最后核对回答里的引用。缺证据就标明哪里答不了。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）用 LLaMA-Factory 微调 Qwen2.5-3B，具体怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果目标是按示例回答，我会核对模型版本和对话模板，给数据去重并划分训练、验证和测试集。在 LLaMA-Factory 里选监督微调，显存有限时可以试 LoRA。先抽查实际训练文本，调好后再拿独立测试集跟原模型比。还需确认数据授权与该工具对固定模型版本的支持；全量微调和 LoRA 的更新参数、显存与训练成本不同，不能只凭型号套一组固定参数。</p>

## 工具调用与协作

<details data-knowledge-key="mcp-protocol">
<summary>（20）MCP 是什么？</summary>
</details>
<p>MCP 是模型上下文协议，让应用按统一方式接入外部工具和资源。比如宿主通过客户端向服务端查询有哪些工具，再按约定传入参数。发现了工具，调用时仍要检查用户有没有权限。</p>

<details data-knowledge-key="agent-tool-timeout">
<summary>（21）工具调用失败怎么办？</summary>
</details>
<p>参数不对先修参数，权限不足就停下来。临时网络故障可以在时间预算内有限重试，但写操作超时可能已经生效，要先按操作编号查结果。状态不明又不能保证幂等时，不能盲目重发。</p>

<details data-knowledge-key="prompt-structured-output">
<summary>（22）想让模型按指定结构输出怎么办？</summary>
</details>
<p>先把字段、类型、必填项和允许的取值写成 Schema。接口支持结构化输出就用它约束生成，收到结果后再校验字段和业务规则。比如金额是数字也可能超过可用额度，拒答或截断也要单独处理。格式错误可记录具体校验错误并限次修复，结构合法不代表内容真实或已获授权。</p>

<details data-knowledge-key="multi-agent">
<summary>（23）多个 Agent 怎么协作，工作流怎么设置？</summary>
</details>
<p>先看哪些子任务能独立推进，再给每个分支分配输入、工具权限和返回格式。比如两边各查一组资料，汇总时核对来源和时间，冲突就标出来让人复核。如果只是两次简单查询，一个 Agent 也能并行完成。共享状态还要明确所有者、版本和任务预算，定义失败后由谁处理，以及怎样归并结果。</p>

## 项目、工作流与记忆

<details data-knowledge-key="agent-project-portfolio">
<summary>（24）介绍一下你的项目。</summary>
</details>
<p>我会用一个真实输入串起用户需求、处理过程和最后的输出，重点讲自己改过的一步。再举一个失败过的例子，说明当时怎么定位、怎么验证修改，没测过的效果就不报数字。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）提到的 Coze，一种是拖拽编排，另一种是直接使用 Agent。你用的是哪一种？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看当时用的版本和实际操作。自己连好了节点和分支，就讲工作流怎么走。给 Agent 配了工具让它选择，就说明哪些决定交给了模型。这两种能力也可能在同一个应用里配合。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（26）Coze 里的节点是怎么设计的？</summary>
</details>
<p>以资料问答为例，第一个节点检查问题，检索节点返回片段和来源，有证据才进入生成节点，没查到就走提示补充信息的分支。每个节点都要说清输入字段、输出字段和失败后交给谁处理。</p>

<details data-knowledge-key="agent-tool-design">
<summary>（27）你编写过哪些 MCP 工具？介绍一下。</summary>
</details>
<p>我会列出自己写过的工具，再挑一个讲清它能操作什么资源、需要哪些参数、怎么检查权限、成功和失败各返回什么。只接过别人提供的服务，就单独说明自己写的客户端逻辑。</p>

<details data-knowledge-key="context-engineering">
<summary>（28）上下文管理是怎么做的？</summary>
</details>
<p>我会先给输出留出空间，再放入当前任务的指令、必要的工具说明、最近对话和相关证据。空间不够时先去重，再压缩旧对话，保留结论、限制条件和能回查的来源。</p>

<details data-knowledge-key="context-engineering">
<summary>（29）怎么让 Agent 记住需要的信息？</summary>
</details>
<p>当前任务进度可以存在会话状态里。跨会话要保留的偏好，先确认允许保存，再按用户分开记录来源和时间。下次只取相关且仍有效的内容，也要能让用户更正或删除。</p>
