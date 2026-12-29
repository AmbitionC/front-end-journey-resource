字节 AI 应用开发暑期实习二面，作者自述未通过。除了开头的项目追问，整场几乎都在聊 Agent：不同架构的取舍、模型怎样生成下一个词、文件系统和 Skills 在 Agent 里的作用、当时热门的开源 Agent 产品和 Harness Engineering，最后是对 Agent 未来发展的看法。原帖只记录了问题，部分题目只有标题没有展开；下面的短答是编辑整理的备考思路，不代表作者的实际回答。

## 项目与 Agent 架构

<details data-knowledge-key="agent-project-portfolio"><summary>（1）项目拷打。</summary></details>
<p>原帖没有写具体追问了什么。准备时按“要解决的问题、自己负责的部分、关键取舍、可以核验的结果”讲清楚，并准备好被问数据来源、效果怎么评估、遇到过哪些失败。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）比较不同 Agent 架构的差别。</summary><p>关联知识点待核实。</p></details>
<p>原帖这一题没有展开，作者补充说面试官随后根据他的背景具体问了下一题的三种形态。准备时可以先按“谁决定下一步、上下文怎么管理、失败怎么恢复”这几个维度建立比较框架。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（3）Agent Flow（固定工作流）、ReAct 和 Multi-Agent 三者有什么差别？</summary></details>
<p>关键看谁决定下一步：固定工作流由代码决定步骤和分支，稳定、可测，但难覆盖长尾；ReAct 是单个模型循环地思考、调用工具、看结果再决定下一步，灵活但步数和成本不可预知，需要步数上限和终止条件；多 Agent 让多个这样的循环分工，能隔离上下文、并行探索，代价是通信和汇总会丢信息、出错难归因。常见做法是外层固定流程，需要探索的节点交给单 Agent，子任务确实能独立并行时才拆多 Agent。</p>

<details data-knowledge-key="llm-inference-params"><summary>（4）大模型是怎么预测下一个词的？</summary></details>
<p>输入先切成 token 并转成向量，经过多层 Transformer 计算后，最后一个位置的输出映射成整个词表上的分数（logits），再经 softmax 变成概率分布。解码时按策略选出一个 token：贪心取概率最大的，或者按 temperature、top-k、top-p 调整后采样。选出的 token 拼回输入，重复这个过程直到生成结束标记或达到长度上限。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）现有的 Agent 实践。</summary><p>关联知识点待核实。</p></details>
<p>原帖这一题没有写具体问法。准备时整理自己真正用过或做过的 Agent，说明用在什么任务、效果如何、遇到过什么问题，不要罗列没用过的产品。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）不同 Agent 的使用体感差别在哪里？各有哪些优势和不足？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有说明比较的是哪些 Agent 产品。回答时基于自己的真实使用经历，从几个固定维度比较：完成同一类任务的成功率、需要人工纠正的次数、速度和成本、权限与安全控制、上下文和记忆的处理方式。用具体任务举例，比泛泛说“好用”更有说服力。</p>

## 文件系统、Skills 与热门产品

<details data-knowledge-key="context-engineering"><summary>（7）File System 是什么？在 Agent 里起什么作用？用它比其他传统 Agent 好在哪里？</summary></details>
<p>这里指让 Agent 把文件系统当工作区：大文件和冗长的工具输出写进文件，上下文里只留必要路径和摘要，需要时再搜索、读取；文件存储容量与权限仍受部署约束，读取内容仍占用窗口。计划和进度按持久化合同写成文件并记录版本，会话重启或换子代理后可在有权限且状态一致时接续；人能直接查看，配合版本控制还能回滚；读写、搜索、执行这几个工具就能覆盖大量任务。代价是要有沙箱和权限控制，并处理并发写冲突。</p>

<details data-knowledge-key="agent-skill-design"><summary>（8）Skills 相比传统 Agent 好在哪里？工具类 Skill 和产品类 Skill 怎么理解，有什么差别？</summary></details>
<p>Skill 把某类任务的说明、脚本和资源打包，平时只把名称和简介放进上下文，需要时才加载完整内容，所以能装很多 Skill 而不撑爆上下文，也能单独更新和下线。工具类、产品类的划分不是统一标准，可以这样理解：偏工具的 Skill 封装一个可复用的操作，比如处理某种文件格式；偏产品的 Skill 封装一条完整的业务流程和规范，比如按团队要求写周报。回答时说明自己采用的定义。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）用过 OpenClaw 吗？它为什么会火？技术或架构上做对了什么？</summary><p>关联知识点待核实。</p></details>
<p>这类问题考的是对行业动态的关注和判断。只说自己确认过的事实：用过就讲实际体验，没用过就说明了解到的设计特点和信息来源，再给出自己的判断依据，比如上手门槛、能接入的渠道、记忆和扩展机制。不要复述未经核实的说法。</p>

<details data-knowledge-key="context-engineering"><summary>（10）知道最近的 Harness Engineering 吗？</summary></details>
<p>可以按层次讲：提示工程关注一次调用怎么写提示，上下文工程关注每一步把什么信息放进窗口，Harness Engineering 关注模型外面的整套运行框架，包括工具、权限、上下文管理、状态保存、重试与终止条件、评测和日志。模型相同，外部框架不同，Agent 的表现可以差很多。</p>

## 一致性与未来判断

<details data-knowledge-key="agent-intent-clarification"><summary>（11）由于任务表述不清晰，不同 Agent 对同一任务的表现不一致，怎么处理？</summary></details>
<p>先在入口处理含糊：识别缺失的关键条件，必要时向用户反问确认，或者把任务改写成带明确目标、约束和验收标准的结构化描述再交给 Agent。同时用固定的任务集评测，比较不同 Agent 和不同提示的结果，对关键输出加校验，不能只靠单次运行判断好坏。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）对未来工程架构的理解。</summary><p>关联知识点待核实。</p></details>
<p>原帖这一题没有展开。准备时可以结合自己做过的项目，谈谈哪些部分适合交给模型、哪些必须保留确定性代码，以及评测、权限、成本控制这些工程问题会怎样变化。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）Agent 未来在面向个人用户和面向企业两个方向上，技术和架构可能有什么发展？</summary><p>关联知识点待核实。</p></details>
<p>开放题，没有标准答案，重要的是给出理由。可以从两边的不同约束出发：面向个人更看重上手门槛、个性化记忆和响应速度；面向企业更看重权限、审计、数据不出域、和现有系统集成以及结果可评估。再说明这些约束会怎样影响架构选择。</p>
