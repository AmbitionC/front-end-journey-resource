## AI 编程与现场复盘

美团暑期后端二面。记录写的是 4 月 3 日上午 11 点，约 40 分钟，没有写年份。开场时编程题还没写完，面试官多给了几分钟。按当时的介绍，通常有两轮技术面和一轮 HR 面，实习生一般不面 HR。以下短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）AI 编程题，用 AI 处理违规评论（只有任务名称）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先问清违规标准，模型是只标记风险，还是要触发处置。先拿正常、明确违规和容易误判的评论各试一条，检查返回的类别和依据。规则不明确或模型超时时，先交给人工判断，避免误删。</p>

## 作业追问

当事人提到生成很慢，AI 写入 pom.xml 后又删掉了它，项目里出现了很多报错。随后向面试官讲了思路。谈及类似经历，当事人说没做过这个功能，平时常用社交媒体，对场景比较熟悉。

<details data-binding-status="pending_semantic_verification">
<summary>（2）之前做过类似的功能吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果只在社交平台上接触过这个场景，可以直接说没实现过，再举一个自己观察到的误判难点。做过的话，就说自己负责了判定、复核还是处置中的哪一步。</p>

<details data-knowledge-key="agent-coding">
<summary>（3）刚才的 AI 编程过程存在哪些问题？</summary>
</details>
<p>生成速度慢是一点，更值得查的是文件为什么被删、哪一步开始报错。我会先看修改前后的差异和第一条构建错误，确认 pom.xml 的变化有没有影响依赖解析。以后每改一小步就跑一次最小检查，出错时能马上缩小范围。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-coding.md">知识详解</a>

<details data-knowledge-key="agent-coding">
<summary>（4）怎么看 AI 编程，是机会还是挑战？</summary>
</details>
<p>我觉得机会在于试方案更快，难处在于判断哪些改动值得留下。比如 AI 很快写完一批测试，如果预期值也照搬了有问题的实现，测试全过也发现不了错。我会独立核对关键样例，再把审查和返工时间一起算进去。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-coding.md">知识详解</a>

## 自我介绍与项目

自我介绍里简述了项目流程和功能。一面已经聊过项目细节，这次面试官逐个提到简历上的项目，主要聊了做 RAG 项目的动机。

<details data-binding-status="pending_semantic_verification">
<summary>（5）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个项目，按输入、主要处理步骤和用户最后看到的结果讲一遍。只展开自己做的那部分，说明哪个功能已经能演示、哪些还在尝试。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（6）做这些项目的背景和动机是什么？</summary>
</details>
<p>可以先讲兴趣从哪里来，再说想帮谁解决哪件事。拿检索问答举例，先看人原来怎么找资料、哪一步最耗时，再用同一批问题比较查证时间和答对的比例。还没接触真实用户，就把应用场景说成待验证的设想。</p>

延伸阅读：<a href="../../../knowledge/career/agent-project-requirements.md">知识详解</a>

<details data-knowledge-key="agent-memory-architecture">
<summary>（7）项目中遇到过什么困难？（聊到了会话记忆选型和 Claude Code）</summary>
</details>
<p>选记忆方案时，我先分清三个需求。这一轮要用的内容放进上下文，中断后要继续就保存运行状态，跨会话复用的事实还得核对来源、有效期和读取权限。拿 Claude Code 来说，保存在文件中的内容也要实际读进来，才会成为这次回答的依据。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-memory-architecture.md">知识详解</a>

<details data-knowledge-key="rag-evaluation">
<summary>（8）项目里有哪些地方没达到预期？（还没有量化评估）</summary>
</details>
<p>要补评估，我会先为每道题列出参考答案和相关资料。忠实度看回答里的事实有没有证据，相关度看有没有答到点上。回答准确率可以用答对题数除以总题数，检索召回率则看每题的相关资料在前 K 条里找回了几成。没有相关资料的题单独看能否正确拒答。</p>

延伸阅读：<a href="../../../knowledge/llm/rag/rag-evaluation.md">知识详解</a>

<details data-binding-status="pending_semantic_verification">
<summary>（9）做完这个项目，最大的收获是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以讲自己对 Agent 哪个环节的理解变了。比如以前只看最后回答，后来学会沿着检索结果和工具返回值往前找，判断是没拿到证据，还是拿到了却用错了。</p>

## 学习项目与动态线程池

讲完 RAG，当事人确认另外两项都是学习项目。面试官提到动态线程池时，当事人顺着这个话题提了一个问题。

<details data-binding-status="pending_semantic_verification">
<summary>（10）后面两个项目都是学习项目吧？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果确实是学习项目，直接说明学习目标、参考了什么、自己重新实现和验证了哪些部分。只做过本地实验，就把测试环境和规模交代清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）美团有专门的技术专家研发动态线程池吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“动态线程池主要由专门的团队研发，还是业务团队也会参与？比如调参数和处理异常分别由谁负责？”这样能进一步了解实际分工。</p>

## 学业和实习安排

面试官介绍了动态线程池主要解决的问题，具体内容没有记下来。之后聊到个人安排。

<details data-binding-status="pending_semantic_verification">
<summary>（12）从成绩看有保研的可能，考虑保研吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按自己的计划说清是否考虑、什么时候能确定。如果还在权衡，讲明哪些安排已经确定，哪些要等学校通知。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）老家在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说到家乡所在的地区。要是对方关心异地实习，就补充自己能否按时到岗，详细住址可以不谈。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）什么时候能入职？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说最早能到岗的时间，再说明它是否取决于考试、离校手续或搬迁。日期还没定，就给出最晚能确认的时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）实习时间怎么安排？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认对方想了解每周能来几天，还是总共能实习多久。把能稳定出勤的时段和提前知道的缺勤时间分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）毕业设计是什么时候？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按学校已定的安排说明开题、提交和答辩的大概时间，重点说哪些阶段需要返校。还没公布的时间就说明是预估。</p>

## 正式反问

<details data-binding-status="pending_semantic_verification">
<summary>（17）团队具体做什么业务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“团队主要服务哪些用户，他们用这个产品解决什么问题？”先弄清服务对象，再听团队负责业务流程里的哪一段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）如果有机会入职，我会负责什么工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“实习生通常先接手哪一类任务，第一项工作做到什么程度算完成？”这样更容易判断需要提前准备哪些能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）这次面试表现怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以请对方挑一个回答具体说说，哪些地方有依据，哪些地方还缺一个例子或验证结果。拿到反馈后，再针对那道题练习。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）面试结果大概什么时候出来？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“大概多久会收到下一步通知？如果过了这个时间还没收到消息，方便通过什么渠道确认？”</p>

## 反馈与后记

面试官提到，有些问题可能准备得不够，但临场反应不错。关于结果，当时给的时间是一周内，如有问题 HR 会再联系。

记录还提到，4 月 9 日再次询问什么时候出结果，得到的答复是已有结论、还要等一等。当事人后来在正文更新中说收到了录用邮件。
