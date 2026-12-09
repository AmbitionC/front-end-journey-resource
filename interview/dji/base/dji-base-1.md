大疆后端开发一面，时间是 11 月下旬。整场围绕作者做的一个 AI 生成测试用例的 Agent 项目连续追问：背景和用户、数据来源、产出占比、准确率和采纳率、模型选型、技术难点，最后是一道上传架构设计题和 AI 写代码的经验。原帖只记录了问题，没有现场回答；下面的短答是编辑整理的备考思路，不代表作者的实际回答或项目实现。

## 项目深挖

<details data-knowledge-key="agent-project-portfolio"><summary>（1）先讲讲这个项目的背景：要解决什么问题、服务哪些人、整体怎么做的？</summary></details>
<p>先用一两句话说清痛点和使用者，比如测试同学手写用例耗时、覆盖不全；再讲输入是什么、经过哪些步骤、输出给谁用，以及自己负责哪一段。面试官后面会追问数字和细节，开头不要铺太多技术名词。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）这套系统是针对老业务做回归吗？新功能的语料从哪里来？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有给出项目的数据来源，这题只能按真实情况回答。准备时说清楚：老业务可以从已有用例、缺陷记录和接口文档里提取；新功能没有历史数据，通常依赖需求文档、接口定义和设计稿，以及人工补充的示例。还要说明这些材料怎么处理过、有没有敏感信息。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（3）这套系统产出的用例占全量用例的多少？</summary></details>
<p>先说清分母：是某条业务线还是全部模块、是新增用例还是存量用例、统计的时间段。再给出真实比例，并说明这个比例能说明什么、不能说明什么，比如占比高不等于质量高。没有统计过就如实说，并讲打算怎么统计。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（4）Agent 生成用例的准确率和最终采纳率大概是多少？</summary></details>
<p>准确率和采纳率要分开定义：准确率是生成内容与需求一致、能执行的比例，需要抽样人工核对；采纳率是测试同学最终保留或稍作修改后使用的比例。两个数字都要说明样本量、评审标准和对比的基线，不能只报一个百分比。</p>

<details data-knowledge-key="agent-feedback-loop"><summary>（5）没被采纳的用例，原因是什么？</summary></details>
<p>把不采纳的样本归类统计：理解错需求、遗漏边界条件、步骤不可执行、和已有用例重复、格式不符合规范等。每类对应不同的改进办法，比如补充上下文、加规则校验、去重。说明这些反馈怎么回流成评测样本，改动后再验证有没有改善。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）这个项目是你一个人独立做的吗？</summary><p>关联知识点待核实。</p></details>
<p>如实说明团队分工和自己负责的部分，比如 Prompt 和流程设计、后端服务、评测脚本。面试官问这个是在判断后面的回答有多少是你本人的经验。</p>

<details data-knowledge-key="agent-project-portfolio"><summary>（7）做好这个项目，你觉得关键点是什么？</summary></details>
<p>可以从三方面答：输入质量（需求文档是否完整、上下文是否给够）、输出可控（格式约束、规则校验、去重）、效果可衡量（有固定评测集和采纳率统计）。最好结合一个具体例子，说明某个关键点没做好时出过什么问题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（8）项目过程中踩过哪些坑？</summary><p>关联知识点待核实。</p></details>
<p>选一两个真实的坑，讲现象、怎么定位的、怎么解决的、结果如何。常见的方向有：长文档超出上下文、模型输出格式不稳定、生成内容重复、接口超时。不要编造没遇到过的问题。</p>

<details data-knowledge-key="llm-model-selection"><summary>（9）为什么选用这个大模型？</summary></details>
<p>说明选择依据：数据能否出公司、在自己的任务样本上的效果、响应速度和成本、是否支持需要的上下文长度和结构化输出。最好有在同一批样本上对比几个模型的记录；如果是公司指定的，就说明在这个前提下做了哪些适配。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（10）这个 Agent 整体是解决什么问题的？</summary></details>
<p>这题是在确认你对业务目标的理解，而不是让你重复技术方案。用一句话说清：在什么场景下、帮谁、省了什么或提高了什么，再说衡量这个目标的指标。如果和第一题重复，要换一个角度说得更精炼。</p>

<details data-knowledge-key="agent-interview-system-design"><summary>（11）这个系统的技术复杂度在哪里？</summary></details>
<p>不要堆框架名称，要讲具体难题和取舍：比如长需求文档怎么拆分并保持上下文、生成结果怎么校验和去重、多步流程失败后怎么恢复、并发请求下的耗时和成本怎么控制。每个难点都说清当时比较过的方案和选择理由。</p>

<details data-knowledge-key="websocket"><summary>（12）项目里 WebSocket 用在哪里？如果让你选，WebSocket 和 SSE 怎么取舍？</summary></details>
<p>先说项目中实际用途，比如推送生成进度和流式结果。取舍上：只需要服务端单向推送文本时，SSE 基于普通 HTTP，实现简单，浏览器自带断线重连；需要客户端频繁发消息、双向实时交互时用 WebSocket。两者都要自己处理鉴权、心跳和断线后的数据补发。</p>

<details data-knowledge-key="agent-feedback-loop"><summary>（13）这个系统后续还有哪些可以提升的方向？</summary></details>
<p>从数据出发说：根据未采纳原因的统计找最大的问题，比如需求理解错误多就补充上下文和澄清步骤；把线上反馈整理成评测集，每次改动先离线验证再小范围发布；再考虑和测试平台打通，让用例能自动执行并回收结果。</p>

## 系统设计与工程经验

<details data-knowledge-key="file-upload-service"><summary>（14）设计一个手机端素材上传到云端的架构。</summary></details>
<p>手机先向服务端申请上传，服务端校验权限后创建上传记录并返回对象存储的临时签名地址；大文件分片直传对象存储，支持断点续传，不经过应用服务器；全部分片上传完后客户端通知服务端，服务端校验完整性和文件类型，再把记录标记为可用，后续处理如转码、缩略图放到异步任务。还要考虑弱网重试、重复上传去重和上传过期清理。</p>

<details data-knowledge-key="agent-coding"><summary>（15）用 AI 写代码时，有什么经验能保证生成的代码质量高？</summary></details>
<p>先把需求和约束说清楚，让它先给方案再动手；在项目里写好说明文件，告诉它代码规范、目录结构和测试命令；每次只改一个小范围，改完必须跑测试和静态检查，自己审一遍差异再提交。关键是有可执行的验证，不能只凭“看起来对”。</p>
