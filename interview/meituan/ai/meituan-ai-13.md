## 自我介绍与个人博客

美团业务后台秋招综合终面，先技术交流，再和 HR 聊。原文提到的方向是后端工程与 Agent 应用研发，具体日期未公开。旧页提示有四处图片占位，图中内容没有核实，以下只整理文字。原笔记末尾的 38 项清单合并了几次追问，这里按交流顺序分开列，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请介绍自己的经历、项目经验和技术理解。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一段能说明技术选择的经历，先交代当时的任务和自己的职责。再用一次实际取舍说明为什么选这个方案、结果怎么验证，以及今天回头看会改哪里。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）平时有写博客的习惯吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有的话可以挑一篇，讲当时想解决什么问题、怎么验证结论。如果主要写的是私人笔记，就按实际习惯介绍怎么记录和复盘。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）博客地址在哪里，方便分享吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有公开主页就提供自己愿意分享的入口，指出哪篇文章和刚才的项目有关。如果内容只在内部流转，可以说明限制，改讲不涉及内部信息的思路。</p>

## 京东实习项目

<details data-binding-status="pending_semantic_verification">
<summary>（4）详细介绍一下智能面试间。</summary>
<p>关联知识点待核实。</p>
</details>
<p>从一个使用者的操作讲起，说明系统接收什么、完成什么、结果交给谁。再挑一个实际参与的功能讲清技术方案、最容易失败的地方和验收办法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）这个项目有几个人参与？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说统计的是哪个阶段、只算长期参与者还是也算短期协作者。再按实际分工说明谁负责哪部分，记不清精确人数就说明范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）你具体负责什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一项交付物，说清需求是谁定的、哪些决策由自己做、哪部分代码和验证由自己完成。和同事一起做的部分就把双方接口说清楚。</p>

## 本体建模

<details data-knowledge-key="agent-ontology-modeling">
<summary>（7）你们怎么定义本体？</summary>
</details>
<p>本体是给一个领域里的对象、关系和规则下共同的定义。比如把一场面试、一个问题和一次作答分开，明确作答属于哪场面试、对应哪个问题，系统之间才知道说的是不是同一件事。</p>

延伸阅读：[关联知识：agent-ontology-modeling](https://www.agent-journey.cn/knowledge?activeKey=agent-ontology-modeling)

<details data-knowledge-key="agent-ontology-modeling">
<summary>（8）本体在系统和页面开发中应该发挥什么作用？</summary>
</details>
<p>它能让界面、服务和 Agent 对同一对象和状态有一致的理解。比如页面显示“已提交”，后台得清楚是哪份作答、满足了什么条件。至于用户还能不能改，执行时仍要检查权限和当前状态。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）这套本体方案是小组自己选的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按实际过程交代谁提出需求、有哪些已有方案、谁负责比较和最终决定。团队自己做了接入，并不能说明选型也是团队定的。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）这套技术方案还没有大范围使用吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把自己能确认的范围说清楚，比如亲自接入的系统、看到的试点和有正式规范的部分。其他团队是否也在用，如果没核实就不下结论。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）整体分了几层？</summary>
<p>关联知识点待核实。</p>
</details>
<p>层数得看实际设计。可以沿一个业务动作讲清哪里定义对象、哪里描述可做的操作、哪里真正执行，再说明这些职责在项目里是合并还是分开的。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（12）语义规范是什么？</summary>
</details>
<p>先把每种对象的含义、唯一标识和适用范围定清，再约定属性类型、关系方向和状态含义。两个系统用了同一个名字，也要核对它们是不是指同一个对象，转换规则变动时要标版本。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（13）OWL 怎么设定？</summary>
</details>
<p>如果用 OWL 表达本体，可以用类表示概念，用属性表示关系，再用公理约束它们。比如声明技术面试是面试的子类，就能推出某次技术面试也是一次面试。没有记录某个事实，并不自动说明它为假。公理可以用于推理，但 OWL 的开放世界语义不等于业务表字段校验，不能直接替代业务执行约束。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）Action 分为哪些种类？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说清项目里什么算一个 Action，再给出实际分类依据。如果按副作用分，可以举只查状态和修改状态两类，后者还得讲清授权、重复执行和失败怎么处理。</p>

## 方便 Agent 使用的系统

<details data-knowledge-key="agent-tool-design">
<summary>（15）什么样的基础架构对 Agent 友好？</summary>
</details>
<p>让 Agent 能判断该用哪个工具、要传什么、执行后究竟发生了什么。比如提交后超时，要能凭操作编号查状态，分清没执行和已执行但没收到回执。权限和写入限制由服务端把关。</p>

延伸阅读：[关联知识：agent-tool-design](https://www.agent-journey.cn/knowledge?activeKey=agent-tool-design)

<details data-knowledge-key="agent-metrics">
<summary>（16）如何衡量一套系统或软件架构对 Agent 是否友好？</summary>
</details>
<p>可以固定模型和任务集，对比接入前后选错工具、填错参数、遇错恢复和最终完成的比例。再看完成同样任务要多长时间、花多少钱。涉及越权或重复写入的错误要单独看，别让平均分盖过去。</p>

延伸阅读：[关联知识：agent-metrics](https://www.agent-journey.cn/knowledge?activeKey=agent-metrics)

## 评测、成本与性能

<details data-knowledge-key="agent-eval-framework">
<summary>（17）智能面试间里的 Agent 怎么评测？</summary>
</details>
<p>先为每个测试任务写出初始状态、允许操作和合格结果。比如要根据回答追问，就检查追问有没有依据、是否重复，再看记录有没有写对。确定的条件用程序核对，开放问题拿人工评过的例子校准。</p>

延伸阅读：[关联知识：agent-eval-framework](https://www.agent-journey.cn/knowledge?activeKey=agent-eval-framework)

<details data-knowledge-key="agent-metrics">
<summary>（18）除了功能正确性，非功能层面怎么测，关注哪些指标？</summary>
</details>
<p>在同一批任务上逐步增加并发，记录成功吞吐、超时率和端到端延迟，尤其看最慢的那批请求。再模拟下游变慢或失败，观察积压和恢复时间，确认系统能限制重试、及时停止。</p>

<details data-knowledge-key="agent-metrics">
<summary>（19）比如成本方面呢？</summary>
</details>
<p>按任务编号归集模型、检索和工具费用。每次真实重试都要算，同一笔费用重复上报只算一次。想算每个合格结果花多少钱，就用整批总费用除以合格任务数，失败消耗也得计入。一个合格结果都没有时，这个比值无法计算。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）能举一个自己具体解决过的成本或性能问题吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个有前后记录的例子，先讲哪一步花得最多、怎么找到它。再说自己改了什么、同一组任务重跑后哪些指标有变化，还要检查有没有牺牲质量。</p>

## 编程经历与笔试反馈

<details data-binding-status="pending_semantic_verification">
<summary>（21）什么时候开始接触编程？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说第一次动手写程序的大致阶段、当时想解决什么问题。如果最初只是上课接触，后来才独立做项目，把这两个时间点分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）介绍一下不同编程语言的学习经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际学过的语言，各挑一个做过的任务。比如从第一门语言换到第二门时，哪种写法不能沿用，遇到什么问题，最后是怎样弄懂的。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）笔试中数据结构部分答得不太好，是什么情况？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己能确认的失误，再分清是结构没选对、复杂度估错，还是实现时漏了边界。能回忆起题目的话，就拿一个当时没处理好的输入解释现在怎么改。</p>

## DDD 与跨服务一致性

<details data-binding-status="pending_semantic_verification">
<summary>（24）什么时候开始接触 DDD？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把第一次读到领域驱动设计和第一次在项目里实践分开说。如果只做过练习，就挑一个当时建过的模型，说明理解到哪一步。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（25）你怎么理解 DDD 中的领域建模？</summary>
</details>
<p>先和业务人员对齐术语，划清每个概念在哪个范围里成立。比如订单靠编号识别，金额由数值和币种决定。必须一起维护的规则收进一个聚合，让外部通过聚合根修改，避免绕过检查。</p>

延伸阅读：[关联知识：ddd-domain-modeling](https://www.agent-journey.cn/knowledge?activeKey=ddd-domain-modeling)

<details data-knowledge-key="distributed-saga-consistency">
<summary>（26）这些代码库可能对应不同微服务，怎样保证服务间数据一致？</summary>
</details>
<p>先确认数据归谁写、什么条件必须同时成立。能放在同一数据库事务里的就一起提交。允许稍后同步的，可以把业务修改和待发事件一起存下，再可靠投递，消费端去重，定期核对两边状态。</p>

延伸阅读：[关联知识：distributed-saga-consistency](https://www.agent-journey.cn/knowledge?activeKey=distributed-saga-consistency)

<details data-knowledge-key="distributed-saga-consistency">
<summary>（27）除了成本和维护复杂，Saga 还有什么问题？</summary>
</details>
<p>各步会单独提交，别的请求可能看到中间状态。失败时的补偿也是一次新操作，可能失败，也没法收回已经发出去的通知。像扣款超时这种结果不明的情况，先查原操作，再决定补偿还是重试。Saga 需要持久化每步及补偿状态，并按业务标识幂等执行；没有内建全局事务隔离，不能把补偿重试当成回滚原子性。</p>

<details data-knowledge-key="distributed-saga-consistency">
<summary>（28）Saga 适合什么场景？一致性方案怎么选？</summary>
</details>
<p>跨服务流程长、允许暂时处在处理中、每一步都有可靠的补救办法时，可以考虑 Saga。只要求把变更传给下游，可以用可靠消息。如果业务连短暂的不一致都不允许，就先收拢事务边界，必要时再评估各方支持的原子提交机制。</p>

## AI 辅助编程与版本体验

<details data-binding-status="pending_semantic_verification">
<summary>（29）日常写代码时怎么用 AI？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个真做过的任务，从自己先确定的要求讲起。比如改缺陷，可以让 AI 找相关代码、提出小范围改动，再自己复现问题、检查差异、跑回归。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）日常主要用什么工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说自己真正用得最多的一两种就够了。讲清各自在哪一步帮上忙，碰到跨文件改动或敏感代码时，自己又会怎样限制它的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）从什么时候、哪个版本开始用 GPT 等工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以查最早的使用记录，说明时间和当时能确认的版本。编辑器的版本和背后调用的模型可能不同，后台没有显示型号时就把这点讲清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）不同版本模型的编码能力，你自己感觉有哪些提升？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿一次同类任务比较，看看哪个版本能找对文件、少改无关代码、通过原有测试。只凭使用印象时要说明样本有限，工具权限或上下文变了也可能影响表现。</p>

## 求职方向和实习成长

<details data-knowledge-key="agent-role-landscape">
<summary>（33）你的方向更偏 Agent，怎么看系统开发与 Agent 开发的关系？</summary>
</details>
<p>系统开发把接口、权限、数据状态和故障恢复做可靠。Agent 开发还要让模型根据上下文选动作，评测它有没有选对，并限制它能做什么。比如模型能提出修改订单，真正检查权限和提交变更的仍是业务系统。</p>

延伸阅读：[关联知识：agent-role-landscape](https://www.agent-journey.cn/knowledge?activeKey=agent-role-landscape)

<details data-binding-status="pending_semantic_verification">
<summary>（34）京东这段实习给你带来哪些提升和认知变化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一次自己想法改变的经历。讲清一开始怎样看这个问题，什么反馈让自己重新考虑，以及之后碰到同类问题时会怎样做。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）通过实习，发现自己还有哪些地方需要改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一项实际影响过工作的短板，说清在哪个任务里发现、当时有什么影响。再给出一个具体练习和检查办法，区分已经做到的和下一步打算做的。</p>

## 技术交流结束前的地点问题

<details data-binding-status="pending_semantic_verification">
<summary>（36）之前在北方读书，现在在南京，求职会更希望去南方吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说明自己对地点有没有明确偏好。把确定的限制和可以协商的安排分开说，再讲地域、岗位方向和团队机会会怎样权衡。</p>

## HR 交流

<details data-binding-status="pending_semantic_verification">
<summary>（37）除了京东，目前还在和哪些公司聊？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以在方便分享的范围内讲正在接触的公司或岗位方向，说明哪些还在了解、哪些有明确的时间安排。只说自己能确认的进度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）HR 问“对京东不满意”的主要原因是什么？（当事人否认这个前提）</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果这个前提不符合实际，可以先澄清自己没有表达过不满意，再说明还在看哪些机会、希望下一份工作满足什么条件。没必要顺着提问给原团队编一个缺点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）HR 追问住处怎么安排。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说明是否需要搬迁、通勤能否满足要求、预计多久能安排好。说到和到岗有关的信息就够了，无须给出详细住址。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（40）其他公司的面试到哪一步了？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按公司分别说最近完成的环节、是否还有下一轮，以及哪天前需要答复。没有正式结果的就说还在等消息。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（41）这些机会分别对应什么业务线？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把每个机会和自己确认过的业务方向对应起来。只知道岗位大类、团队还没定的，就说到这个程度。</p>

## 提前实习

接下来是两个关于毕业前实习的问题。

<details data-binding-status="pending_semantic_verification">
<summary>（42）明年毕业前能提前来实习吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对课程、毕业安排和学校要求，再说能不能到岗、可以持续多久。需要另行确认的条件讲明白，不先承诺无法保证的时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）大概什么时候能开始实习？</summary>
<p>关联知识点待核实。</p>
</details>
<p>给出最早可以确定的到岗时间或时间段。还要等学校安排的话，可以说清下一次能确认时间的节点。</p>

## 反问与后续流程

原文只列了这一节的标题，没有记下具体反问、答复或结果。
