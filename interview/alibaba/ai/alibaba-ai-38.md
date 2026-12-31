淘天 Agent 优化方向实习二面，作者背景偏算法，自述面完感觉发挥不错但第二天收到未通过的结果。整场主要在深挖第一个项目：数据、准确率、为什么没用 Agent、Prompt 和 few-shot 怎么设计、意图怎么定义；之后问了算法和 Agent 应用的区别，以及一道现场设计购物 Agent 的场景题。原帖只记录了问题，没有现场回答；下面的短答是编辑整理的备考思路，不代表作者的实际回答或项目实现。

## 项目一深挖

<details data-binding-status="pending_semantic_verification"><summary>（1）自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>用一两分钟讲清背景、和岗位最相关的项目、自己负责的部分，把话题引到准备最充分的项目上。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（2）项目具体怎么做的？数据是什么样的？现在准确率在什么水平？</summary></details>
<p>先说明输入数据的来源、规模和标注方式，再讲处理流程。报准确率时要说清评测集怎么来的、样本量多少、和什么基线比较，以及按类别拆开后哪类最差。只给一个总的百分比，面试官很难判断它说明了什么。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（3）有没有考虑过用 Agent 来做？如果让你用 Agent 的方式重新做这个项目，会怎么考虑？</summary></details>
<p>先判断哪些环节确实需要模型自主决策：规则稳定、要求结果一致的步骤保留确定性流程；需要根据中间结果决定下一步、调用不同工具的环节才交给 Agent。重做时说清 Agent 能调用哪些工具、怎么限制步数和成本、输出怎么校验，并用同一批评测样本和原方案比较，有提升才值得换。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）你是怎么和团队讨论的？这个模块是你一个人完全负责吗？结果怎么定的？上下游是什么情况，你和上下游交流过吗？</summary><p>关联知识点待核实。</p></details>
<p>原帖没有记录项目分工和协作细节，只能按真实情况回答。说清自己负责的边界、方案是怎么讨论和拍板的、验收标准由谁定，以及上游数据和下游使用方的需求是怎么对齐的。</p>

<details data-knowledge-key="prompt-few-shot"><summary>（5）Prompt 是怎么写的？具体展开说说。few-shot 的示例是怎么考虑的？</summary></details>
<p>先讲 Prompt 的结构：任务说明、每个类别的定义和判断边界、输出格式、示例。few-shot 的示例要覆盖每个类别和容易混淆的边界情况，数量和顺序会影响结果，要用评测集比较不同组合；示例过多会占用上下文，也可能让模型照抄示例的格式或倾向。改动 Prompt 后要在固定样本上回归测试。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（6）你怎么理解这里的意图识别？三种意图是怎么定下来的？</summary></details>
<p>意图识别是判断用户这句话想完成什么，再把请求分到对应的处理流程。类别要从真实数据出发：先抽样看用户实际在说什么，归纳出互不重叠、各自有明确后续动作的类别，写清每类的定义和反例；分不准或低置信时要有兜底，比如反问或转人工。类别定下后还要看各类样本占比和混淆情况，必要时拆分或合并。</p>

<details data-knowledge-key="llm-user-feedback"><summary>（7）看过用户反馈数据吗？有什么想法？</summary></details>
<p>说明看过哪些反馈信号，比如用户纠正、重复提问、转人工、点踩，以及从中发现了什么问题。更重要的是怎么用：把典型的错误案例整理进评测集，按问题类型分类统计，改动后先在评测集上验证，再小范围上线观察。</p>

## 项目二与开放题

<details data-binding-status="pending_semantic_verification"><summary>（8）项目二：你刚进来就做了这么多工作吗？两个项目的时间是怎么安排的？</summary><p>关联知识点待核实。</p></details>
<p>面试官在核实简历内容和个人贡献。如实说明每个项目的时间段、投入比例和自己具体做的部分，不要夸大。</p>

<details data-knowledge-key="agent-skill-map"><summary>（9）你的简历主要是算法方向的，你怎么看算法和 Agent 应用的区别？</summary></details>
<p>算法方向更关注模型本身：数据、训练、指标在固定评测集上的提升。Agent 应用更关注把模型放进系统里稳定完成任务：工具调用、上下文和状态管理、失败恢复、权限、延迟和成本、线上评测。两者的连接点是评测：算法背景的优势在于会设计数据和指标，转向应用时要补的是工程和系统设计能力。</p>

<details data-knowledge-key="agent-interview-system-design"><summary>（10）场景题：思考五分钟，设计一个帮用户购物的 Agent，需要规定哪些方式？自己编排流程。</summary></details>
<p>先澄清范围：是帮用户找商品比价，还是能直接下单。然后拆流程：理解需求并在缺少预算、品类等关键条件时反问；调用搜索、商品详情、价格和评价等工具；按用户条件筛选比较并给出推荐理由；涉及下单、支付必须由用户确认。还要说明工具权限、价格和库存以实时接口为准不能靠模型编造、失败怎么处理，以及用推荐采纳率和转化率评估效果。</p>
