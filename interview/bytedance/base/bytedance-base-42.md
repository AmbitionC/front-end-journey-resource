## 面试记录与题序

字节跳动即梦全栈 Agent 开发，剪映一面。发帖人自述一面未通过。原文前四节只标了题号范围，第五节留下一个不完整的算法题名。下文按实际提问顺序展开，页面从头连续编号，短答是编辑整理的练习思路。提问中出现的产品、接口和做法，都需要结合实际项目确认。

## 自我介绍与第一个项目

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请简单做个自我介绍。</summary>
</details>
<p>我会先说自己主要做哪类开发，再举一个和岗位相关的项目，交代我负责的那一步、遇到的难点和怎么验收。这样后面可以直接沿着项目往下聊。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你最近做的就是刚才说的第一个项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对项目名，再对一下时间。简历里排在最前的项目未必是最近做的，如果两者不同，我会分别说明最近改了什么、接下来准备介绍哪一个。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（3）介绍一下第一个项目的大概细节。</summary>
</details>
<p>可以从一条真实任务讲起。用户提供什么，最后拿到什么，中间哪一步是我负责的？我会把这一步展开，举一个顺利完成的例子，再举一个没达到预期的例子。</p>

## 视频生成工具链

<details data-knowledge-key="llm-vision-app">
<summary>（4）介绍一下使用即梦生成视频的细节。</summary>
</details>
<p>以素材生成短片为例，先说清参考图、画面描述和时长要求。异步生成时要保存任务号，等任务完成后检查文件能否播放、镜头是否连贯，以及内容和素材授权是否符合要求。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）了解当时提到的即梦新 CLI 工具吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我接触过哪一版、只读过说明还是实际跑过，这些得分开说。试过的话，可以用一次任务讲清怎么提交、怎么确定生成结束、失败时能看到什么信息。</p>

<details data-knowledge-key="agent-browser-use">
<summary>（6）靠驱动网页生成视频，整条链路稳定吗？</summary>
</details>
<p>我会看从提交到拿到合格视频的成功率，再把失败按登录、页面定位、等待和下载分开记。页面改版或会话过期都可能让这条链路中断。等待超时要先查原任务是否存在，免得重复提交。</p>

<details data-knowledge-key="llm-api-basics">
<summary>（7）这里跟 AI 结合的部分主要是生成文案吗？</summary>
</details>
<p>可以把一条任务里每次模型调用的输入输出列出来。输入是车型资料、输出是脚本，说明这一步在写文案。画面生成和后续流程有没有用模型，还得分别看。</p>

<details data-knowledge-key="llm-api-basics">
<summary>（8）前面写的是用 DeepSeek 的 API 作为底座吗？</summary>
</details>
<p>要看实际请求里写的模型标识和服务配置。如果走统一网关，还得看请求最终路由到了哪个模型。多个供应商可以兼容同一种接口格式，只看代码写法分不出来。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（9）举个例子，讲讲整个生产链路里每一步主要做什么。</summary>
</details>
<p>以车型短片为例，先核对车型和素材，再查参数、生成脚本，核实脚本里的数字后才提交视频任务。拿到文件后检查画面和文案是否一致，审核通过再交付。哪一步没过，就保留任务进度回到那一步处理。</p>

## 检索和文案管理

<details data-knowledge-key="rag-pipeline">
<summary>（10）智能检索跟你之前说的内容有关联吗？</summary>
</details>
<p>可以顺着一次检索找它的上游和下游。比如用户提供车型和年款，系统据此查配置表，再把查到的参数交给文案环节，这就能说明三步的关系。</p>

<details data-knowledge-key="rag-citation-grounding">
<summary>（11）检索结果会作为输入放到这条链路里，对吗？</summary>
</details>
<p>如果检索负责给文案提供事实，就把相关段落、来源和适用版本一起交给生成步骤。写完再逐项核对关键数字，找不到依据的参数就不写。</p>

<details data-knowledge-key="prompt-template-design">
<summary>（12）针对不同车型定制提示词，量级会很大吗？</summary>
</details>
<p>先分清有多少车型数据、多少套真正不同的写作规则。如果只是参数不同，一套模板就能填很多车型。只有语气、法规要求或输出结构确实不同时，才需要考虑单独维护规则。</p>

<details data-knowledge-key="prompt-versioning">
<summary>（13）这些车型提示词怎么管理和维护？</summary>
</details>
<p>通用模板、车型字段和特殊规则可以分开保存，每次生成记下用了哪个版本。改动后选几种差异大的车型复测，看参数有没有串到别的车上，发现问题可以退回原版本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）这里说的是文本生成的问题，对吧？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里说的是哪一步？如果是把车型资料变成脚本，那就在讨论文本生成。如果关心的是资料从哪来，就得回到数据和检索环节。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）会用懂车帝的数据吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这得看实际的数据清单。直接调用接口、拿到授权数据集和只做过人工参考，三者要分清。用于生成前还要核对允许的用途、可用字段和更新时间。</p>

## 业务适配与效果

<details data-knowledge-key="agent-project-evaluation">
<summary>（16）怎么评估是否需要适配不同的业务场景？</summary>
</details>
<p>先从不同场景各抽一批任务，用同一套流程跑，看看哪些地方反复需要人工改、改多久。针对差异最大的环节做小范围适配，再比较质量和返工时间，判断收益能否抵得上维护成本。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（17）适配不同业务场景的前置分析不是你们做的吧？</summary>
</details>
<p>拿一条需求就能讲清分工。谁最先发现问题，谁收集案例，谁确认验收标准，我会逐个说明。我如果只接手了分析结果，就讲清接手时的输入和自己的后续工作。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（18）是公司其他角色做的，还是你们通过技术分析做的？</summary>
</details>
<p>这两部分可以一起做。比如业务同事说明什么样的文案不能用，技术同事统计这类错误出现在哪些输入里，再一起核对样本。我会按实际参与情况说清是谁得出了哪条判断。</p>

<details data-knowledge-key="llm-vision-app">
<summary>（19）能稳定生成“15 多秒”的视频吗？</summary>
</details>
<p>先确认“15 多秒”允许多大偏差，再拿不同素材重复生成，记录总任务数和符合时长、画面连贯、能正常播放的成片数。一次成功只能说明这次可用，不能据此承诺稳定。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（20）现在方便投屏演示这个项目吗？想看一下实际效果。</summary>
</details>
<p>可以先确认材料能不能公开展示。适合演示时就用脱敏样例从输入走到成片。如果生成耗时太长，也可以展示已经完成的任务，说明哪些是预先生成的，哪些是现场操作。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（21）这个工具还是内部工具吗？</summary>
</details>
<p>这要看谁能开通账号、谁有权提交任务。仅限员工、向合作方受控开放和面向公众使用是不同范围，能投屏演示不能说明外部用户也能使用。</p>

## 外部 API 和调度

<details data-binding-status="pending_semantic_verification">
<summary>（22）整条链路有接入外部 API 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>顺着一次请求看日志，就能把本地处理和外部调用分开。确实接了外部服务，我会选一处讲清发出了什么数据、返回结果给谁用、超时会影响哪一步。还要核对外部接口的认证、配额和成本，并让调用失败时能按实际结果安全重试或降级。</p>

<details data-knowledge-key="llm-api-basics">
<summary>（23）接的是类似 DeepSeek 这样的大模型 API 吗？</summary>
</details>
<p>要看请求的职责。如果传入消息和模型参数，让服务生成文本或提出工具调用，那就是在用模型推理接口。只上传素材或查询视频进度的接口，不能因为在同一条链路上就归为大模型 API。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（24）主要用的是大模型的文本能力，没让它做“设计模式调度”这类更复杂的事，是吗？</summary>
</details>
<p>“设计模式调度”具体指什么，需要先确认。如果问的是谁决定下一步，就看模型只负责写脚本，还是还会按中间结果选择工具。流程由代码预先排好时，即便有多个生成步骤，也可以完全由程序调度。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（25）我看你都是通过工作流来管理的，是吧？</summary>
</details>
<p>判断的关键是步骤和依赖由谁规定。比如脚本审核通过才允许生成视频，失败就退回修改环节。沿着一条任务能看出这些分支是否预先配置，哪些地方还需要人决定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）就这里，你有了解过吗？有什么思路？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果“这里”指工作流里哪些步骤可以交给模型，我会先挑一个结果能复核的环节。比如让模型推荐脚本版本，人来决定是否采用，再用一批旧样例比较选稿时间和误选情况。</p>

## MCP、Agent 与命令行

<details data-knowledge-key="mcp-protocol">
<summary>（27）了解 MCP 怎么和 Agent 交互吗？</summary>
</details>
<p>Agent 所在的应用通过 MCP 客户端连接服务端，获取可用工具，再把允许使用的工具交给模型选择。应用核对调用请求后发给服务端，得到的结果作为下一步判断的依据。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（28）具体来说，Agent 怎么识别 MCP 工具、发出请求并构建参数？</summary>
</details>
<p>客户端可以用 tools/list 发现工具名、说明和输入结构。模型按这个结构给出候选参数，缺必填值就先补问。宿主检查类型和权限，再通过 tools/call 传工具名和参数，服务端也要复核。</p>

<details data-knowledge-key="agent-tool-design">
<summary>（29）把这些工具清单转换成 JSON 描述或者自然语言描述。</summary>
</details>
<p>比如一个查进度的工具，可以写成“输入任务编号，返回当前状态，只能查本人有权访问的任务”。换成 JSON，就分别写出名称、用途和输入结构，把任务编号声明为必填字符串。真正执行时还要查授权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）给你这样一个任务，你会怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果指上一步整理工具清单，可以先从真实接口提取参数和限制，生成对应描述。再用合法输入、缺参数和无权限三种情况逐个对照，检查描述和实现有没有出入。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（31）这种定制要用 CLI，让大模型来调，稳定吗？</summary>
</details>
<p>模型生成参数和程序正确执行要分开测。模型只填约定好的字段，由程序校验后调用固定的可执行文件，不把模型输出直接拼成命令。对同一批输入重复测试，就能区分选错工具、填错参数和环境差异。程序还要限定允许调用的命令、工作目录、时限和网络权限。</p>

<details data-knowledge-key="agent-tool-result-validation">
<summary>（32）那执行结果会稳定吗？</summary>
</details>
<p>要分开看命令执行成功和产物合格。即使退出码是零，也得检查任务有没有真正完成、文件能否读取、时长和内容是否达标。可以对同一组素材重复运行，按同一套标准算通过率。失败后先查原任务状态，再用稳定的幂等标识决定是否重试，不能把部分产物当成成功。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）在 Agent 服务里，遇到过直接调用“节目”中的 CLI 生成视频这类问题吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>“节目”具体指哪套程序，我得先确认。实际接过的话，可以拿一次调用说明参数从哪来、任务状态怎么查、成片怎么验收。只看过文档就说明还没跑过。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（34）这样就需要给 Agent 读取这个服务文件的权限，对吗？</summary>
</details>
<p>不一定。如果服务能按任务号返回所需内容，Agent 就不用直接读文件。确实需要文件时，也只让执行工具读取这次任务获准的素材，服务配置、凭证和其他用户的文件都不在范围内。如果直接读文件，执行端还要解析规范路径，阻断目录穿越和越界符号链接；写入与网络访问分别授权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）据你了解，有什么解法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果问的是文件访问，我会让服务按任务建独立工作区，只把这次需要的输入以只读方式提供给工具，输出写到单独目录。任务结束后回收访问权限和临时文件。</p>

## RAG 与多轮问答

<details data-knowledge-key="rag-pipeline">
<summary>（36）这个 RAG 项目还单独接了一个模型，是吗？</summary>
</details>
<p>要看是哪种模型。向量检索可以用嵌入模型把文本变成向量，最后作答可以沿用已有的生成模型。如果走关键词检索，也未必需要另接嵌入模型。</p>

<details data-knowledge-key="rag-query-rewrite">
<summary>（37）多轮上下文里的问题拆解是怎么进行的？</summary>
</details>
<p>先把当前问题和前面确认过的条件合成一句脱离对话也能看懂的话。再看它需要几类证据，能一次查清就不拆，需要多项事实才分开查。合并答案时还用原来那组条件。</p>

<details data-knowledge-key="rag-query-rewrite">
<summary>（38）上下文里要补全什么？</summary>
</details>
<p>主要补省略的主体、时间和已经确认的限定条件。比如前面问过某款车，下一句说“它的续航”，就把指代换成那款车。前面出现过多款车时得先问清是哪一款。</p>

<details data-knowledge-key="rag-query-rewrite">
<summary>（39）问题拆解的思路是什么？</summary>
</details>
<p>先列出可以单独找证据的部分，再排依赖关系。比如得先确定具体配置才能查参数，就先查配置。互相独立的参数可以并行查，合并时核对是不是同一年款。</p>

<details data-knowledge-key="rag-query-rewrite">
<summary>（40）举例说明，方程豹这辆车能跑多少公里？</summary>
</details>
<p>得先问清方程豹的哪款车、哪一年、哪种动力版本，想问纯电续航还是综合续航。查到对应配置的资料后，还要说清测试工况。给不出这些条件就没有唯一数字，标称值也不能当作实测承诺。</p>

<details data-knowledge-key="agent-planning">
<summary>（41）拆解子问题的工作，都是 Agent 用大模型做的吗？</summary>
</details>
<p>不一定。固定字段可以按规则拆，口语里的多重意图才考虑让模型列出子问题。执行前我会核对有没有遗漏原来的限制、重复查询或弄反先后关系，再限制总调用次数。</p>

<details data-knowledge-key="llm-sse-streaming">
<summary>（42）“试用协议”是 SSE 吗？</summary>
</details>
<p>如果问的是回答怎么推给前端，可以检查 HTTP 响应是不是 text/event-stream，以及是否按 SSE 事件分隔发送。只看到文字逐步出现还不能确定协议，后端调用模型和前端收消息也可能用不同方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）你说的轻量化具体指什么方面？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把“轻”落到一个具体指标上，比如显存占用、每次请求的输入长度或部署所需的组件数。比较改动前后的数据时，还要检查回答质量有没有下降。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（44）轻量化可以举些例子吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如检索回来五段近似内容，可以去重后只放有用的原句，比较输入长度和答案的引用是否完整。要是瓶颈在模型占用，也可以试更小的模型，再拿相同问题对照错误率。</p>

## 大模型工程实践

<details data-knowledge-key="agent-project-portfolio">
<summary>（45）你在大模型相关的工程上做过哪些实践？</summary>
</details>
<p>可以挑一次自己处理过的故障。比如下游读不出模型返回的字段，先查模型是否完整输出，再看解析器是不是用了旧的字段定义。讲清自己的修改和复测结果，只有实验记录就限定在实验环境。</p>

<details data-knowledge-key="agent-role-landscape">
<summary>（46）就是传统的后端工程项目，是吧？</summary>
</details>
<p>鉴权、队列和缓存属于通用后端工作。接入模型以后，还要处理回答缺少依据、调用成本和质量回归。实际只负责其中一部分，就把那部分的输入、输出和责任讲清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（47）如果现在让你设计，你会怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认设计对象、谁来用、输入是什么、结果怎么验收。假如指前面的问答服务，可以先做权限过滤、检索、带来源的回答和证据不足时的提示，再测正确性和耗时。</p>

<details data-knowledge-key="rag-cache">
<summary>（48）假设生成的内容过期了，怎么处理？</summary>
</details>
<p>答案要能追到生成时的资料版本。资料更新、权限变化或答案到期时，先停用旧结果，重新核对来源和访问范围再生成。要是拿不到新依据，就明确说明当前无法确认。</p>

## 算法题

<details data-binding-status="pending_semantic_verification">
<summary>（49）连续一（只记了这三个字）</summary>
<p>关联知识点待核实。</p>
</details>
<p>题目还缺输入、目标和允许的操作。我会请对方补充要找的是长度、位置还是其他结果，能不能改动输入，再用一组样例确认理解。这些没确定前，选算法还太早。</p>
