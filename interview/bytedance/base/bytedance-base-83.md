## 自我介绍与实习分工

这场字节跳动后端与 Agent 开发秋招 HR 面，围绕招聘产品、个人贡献、日常 AI 使用和择业考虑展开。线上交流的记录用 xx 隐去了实习工作和系统领域，下面用双星号标出这些空缺。只按可见文字整理，短答供练习，个人信息已作概括。

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请简短地做个自我介绍，突出重点经历。</summary>
</details>
<p>选一段最能说明岗位匹配度的经历，开头就讲解决了谁的什么问题。接着交代你做的关键决定、实际交付的东西和验证结果。留一个值得继续聊的细节就好。</p>

延伸阅读：[AI / Agent 岗位简历与面试](../../../knowledge/career/agent-resume-interview.md)

<details data-binding-status="pending_missing_keyword">
<summary>（2）京东实习是在相关体系下，主要做 ** 相关工作，对吗？</summary>
</details>
<p>工作关键字被遮蔽，原记录只写了 xx。可以先确认对方指哪个模块，再把团队的工作和自己每天负责的事各讲一句，范围有出入就当场更正。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）从招聘全流程看，整个体系有哪些 AI 产品或模块？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以顺着用户完成一次招聘任务的过程讲，每一步谁在用、需要什么输入、AI 帮忙做了什么、最后由谁确认。只接触过其中一段，就说清自己知道的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）这些产品的升级大致怎么规划？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说哪个环节最影响用户完成任务，再讲为什么优先改它、需要哪些团队配合、用什么结果验收。已上线的改动、已经排期的计划和个人建议要分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）实习中具体沉淀了哪些能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个确实被复用过的能力，讲清以前每次接入要重复做什么，现在调用方只要提供什么。还只有一个项目在用，就说它目前解决了哪一处重复工作，别把设想当成采用情况。</p>

<details data-knowledge-key="agent-api-gateway">
<summary>（6）哪些能力能让各个功能不用各自对接模型？</summary>
</details>
<p>可以把身份校验、配额、模型路由和请求记录放到统一接入层，对业务提供稳定接口。这样更换供应方时，通用适配只用改一处。特殊能力和业务权限仍要逐项确认，不能靠一个接口抹平差异。</p>

延伸阅读：[Agent Gateway 与统一接入层](../../../knowledge/llm/production/agent-api-gateway.md)

<details data-binding-status="pending_semantic_verification">
<summary>（7）哪些能力能在当前项目之外复用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>找一个不同业务试着接入，看哪些地方只要换配置，哪些地方还得重写。比如调用用量统计可以共用，招聘流程里的判断标准却未必能搬过去。没接过第二个业务时，最多说明复用条件。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（8）这些工作里，你具体参与了哪一块？</summary>
</details>
<p>从接手时已经有的功能讲起，再点出自己写了什么、做了什么判断、拿什么验证。别人提出的方案、团队完成的发布都可以交代清楚，重点放在自己能解释和复现的那部分。</p>

## 项目挑战、主动性与产品判断

<details data-knowledge-key="agent-resume-interview">
<summary>（9）哪些挑战是过去没经历过的，哪一项对成长帮助最大？</summary>
</details>
<p>选一件原来的办法行不通的事，讲清卡在哪里，后来怎样找到证据、换了做法。最后用下一次遇到类似问题时做得不同的一步，说明自己真正学到了什么。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（10）哪些问题是你主动发现、主动推进解决的？</summary>
</details>
<p>先说最早是什么现象引起你的注意，再说怎么排除偶然情况、找谁确认影响。把自己提出的建议、实际落实的改动和最后的验证分开讲，哪一步还没做就停在哪一步。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（11）你怎么评价自己参与开发的产品？</summary>
</details>
<p>先选用户最想完成的一件事，和原来的做法比较完成质量、花费时间以及还要人工处理多少。再讲一个产品仍然不擅长的场景。只有几次试用反馈时，就把判断限定在这些试用里。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)

## 日常 AI 使用与消耗

<details data-binding-status="pending_semantic_verification">
<summary>（12）工作以外，日常还在哪些场景用 AI？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个自己经常做的任务，讲原来最花时间的是哪一步、现在把哪一步交给 AI，最后自己还要检查什么。偶尔试用和长期在用的场景分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）有没有使用 AI 的小技巧？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一个实用的办法是先给一份脱敏输入和期望的输出样式，再给一个容易弄错的反例。比如整理笔记时，约定原文没写的日期就留空，试一次就能看出它会不会自行补全。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（14）日常使用 AI 遇到幻觉怎么处理？</summary>
</details>
<p>先把要核实的结论拆出来，引用就回原文核对，计算就独立重算，代码就跑一个能区分对错的测试。找不到支持材料的部分保留为未知，不能因为模型重复说了几次就采信。</p>

延伸阅读：[大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)

<details data-knowledge-key="llm-cost-optimize">
<summary>（15）AI 用量消耗太快，怎么控制？</summary>
</details>
<p>先看同一项任务花在哪儿，是重复发送长历史、工具返回太长，还是失败后一直重试。可以只保留必要证据，限制无效循环。调整后要一起看任务成功率，免得省了一轮输入却多了好几次返工。</p>

延伸阅读：[Token、延迟与成本优化](../../../knowledge/llm/production/llm-cost-optimize.md)

<details data-binding-status="pending_semantic_verification">
<summary>（16）平时用 Claude、Cursor 更多，还是其他产品？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际任务说会更清楚，比如写代码和读资料分别用哪个工具，选择它是因为能读到所需上下文，还是修改和检查更方便。只用过其中一个，也可以说明没比较过的部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）大概用了多少？Plus 够用吗，还需要别的资源吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明是哪款产品、哪个统计周期，再给出能查到的使用量和触及限制的次数。要是某类任务仍然做不完，就讲清缺的是额度、工具能力还是别的资源。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）实际开发时 Pro 够用吗？大致会消耗到什么程度？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一个正常开发周和一个集中改代码的高峰期，对照用量记录讲哪些任务会受限、有没有因此中断。只有订阅页面的用量提示时，就按提示说明，别换算成没有依据的 API 费用。</p>

## 个人作品与开源

<details data-knowledge-key="agent-project-portfolio">
<summary>（19）刚才提到的小工具具体是什么？</summary>
</details>
<p>先说它省掉了哪一步麻烦，再拿一次真实使用过程说明输入、操作和看得见的结果。能演示的部分和还停留在想法里的功能分开介绍。</p>

延伸阅读：[Agent 项目与作品集设计](../../../knowledge/career/agent-project-portfolio.md)

<details data-binding-status="pending_semantic_verification">
<summary>（20）桌面专注工具大概是怎样的产品？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从使用者什么时候打开它讲起，接着说明一次专注过程怎样开始、被打断后怎么办、结束时能看到什么。只讲已有功能，更容易让人理解产品现在能解决多大的问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）还有别的有意思的小项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有的话，可以挑一个和专注工具解决不同问题的作品，用一处意外发现解释为什么值得做。没有第二个成品，也可以谈正在验证的想法，说明目前做到哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）这些项目会放到 GitHub 开源吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说现在是否公开，再讲哪些部分有权分享、哪些受数据或依赖许可限制。计划开源时，可以说明还要做的清理和文档工作，没确定的时间就先不承诺。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）这些工具的关注度怎么样，有多少 Star？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按具体仓库和查看日期说实际数字，没公开的项目就说明没有这项统计。Star 能反映一部分关注度，想说明是否真有人用，还要看使用反馈或其他有依据的记录。</p>

## 非研发同学如何开始

<details data-binding-status="pending_semantic_verification">
<summary>（24）对没有开发背景、想用 AI 做工具的人，有什么建议？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先选一件自己熟悉、做错也容易发现的小事。把输入、希望看到的结果和不能做的操作写清楚，先用虚构数据试。能自己判断好坏，比一下子做出很多功能更重要。</p>

<details data-knowledge-key="agent-learning-roadmap">
<summary>（25）以前有想法也很难做出来，现在怎么动手？</summary>
</details>
<p>比如想做一个清单整理工具，先给三行样例，让 AI 把它们整理成一张表。再放进一行缺日期的数据，看它能不能按约定留空。能稳定处理这两种情况，再试着把步骤做成可重复使用的小工具。</p>

延伸阅读：[从零到 Agent 工程师的学习路线](../../../knowledge/career/agent-learning-roadmap.md)

<details data-binding-status="pending_semantic_verification">
<summary>（26）平时会帮非研发同学学 AI，或做些分享吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过就讲一次具体帮助，对方想完成什么，你示范了哪一步，换个例子后对方能否独立操作。只做过零散答疑也可以照实说，别把一次交流说成长期培训。</p>

## 方向与学习成本

<details data-binding-status="pending_missing_keyword">
<summary>（27）团队更偏 ** 系统，对这个方向感兴趣吗？</summary>
</details>
<p>系统名称的关键字被遮蔽，原记录写作 xx。可以先问清系统服务谁、新人会接手哪部分，再结合做过的项目说自己感兴趣的实际工作。</p>

<details data-binding-status="pending_missing_keyword">
<summary>（28）** 领域的知识比较垂直，学习成本高，能接受吗？</summary>
</details>
<p>领域关键字被遮蔽，先了解需要补哪些知识，再如实说明能否接受。愿意尝试的话，可以从一条典型业务流程入手，跟着案例补术语和规则，再请业务同学检查理解。</p>

## 学业与个人优势

<details data-binding-status="pending_semantic_verification">
<summary>（29）目前是研几？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说当前在读年级就够了。如果对方想确认时间安排，可以补充已确定的毕业节点，还没定下来的时间单独说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）读研是通过考研进入现在这所学校的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际录取方式回答。若提问里的前提和经历不同，先更正，再简要说明当时走的是哪条升学路径。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）本科成绩怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选能核对的成绩口径，交代满分和统计时间。如果只掌握课程均分，就报均分，别把它换算成没公布的年级排名。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）当时没选择保研，和成绩有关吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对这个前提是否成立，再把有没有资格和自己怎么选择分开说。确实受成绩影响就讲清当时的条件，另有原因也只说真实考虑。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）硕士阶段成绩和排名怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说明成绩覆盖哪些学期，排名是按专业还是年级统计。如果学校只给成绩没有正式排名，就直接说明目前能确认的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）有没有发表论文？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先明确有没有已经发表的论文，再区分在写、已投稿、已录用和正式发表。合作成果可以补充自己负责的实验或分析，没发表的工作就按实际进度介绍。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）还有哪些自己觉得有意思、值得介绍的亮点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一件前面没讲过、自己愿意深挖的事。用一个遇到意外后调整做法的小片段，说明当时为什么坚持做下去，以及后来有什么新发现。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（36）作为校招生，团队为什么选择你？你有哪些强项？</summary>
</details>
<p>先找岗位确实需要的一项能力，再用自己独立做过的决定和能核验的结果来支撑。最后讲清这项能力能用到团队的哪类任务，哪些领域还需要别人带着熟悉。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（37）做过 MBTI 测评吗？是什么类型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过且愿意分享就说实际结果，没做过也可以直接回答。谈协作时，可以举一个自己怎么听取不同意见、推动任务往前走的事例，让对方知道你实际会怎么做。</p>

## 反问与收尾确认

<details data-knowledge-key="agent-resume-interview">
<summary>（38）候选人反问的主题是团队期待与融入方式。</summary>
</details>
<p>我想了解一下，新人入职后最先需要独立完成什么任务？刚开始不熟悉业务时，通常会和谁一起做，怎样知道自己已经达到团队的要求？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）岗位的工作地点可以接受吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说能否接受这个城市和办公安排。有条件限制就具体说明，例如要先确认到岗时间，能确定的部分和还需商量的部分分开说。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（40）近期校招进展如何？已经拿到哪些意向？</summary>
</details>
<p>按实际阶段回答，分清还在面试、收到口头意向、拿到书面意向和正式录用通知。确有决定期限就说明时间，没有明确结果的机会仍按进行中算。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（41）还在推进哪些公司的机会？有没有特别想去的？</summary>
</details>
<p>可以说自己愿意透露的公司和进度，再讲最影响选择的一两个因素，比如实际职责和成长支持。对某个机会有偏好，就说具体吸引你的地方，仍在了解的条件也可以说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（42）从学生视角看，今年校招市场和竞争情况怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把观察范围限定在自己投过的岗位和接触的同学。可以拿一次投递或面试里的变化举例，再说它怎样影响了自己的准备。样本有限，就把结论留在这个范围内。</p>
