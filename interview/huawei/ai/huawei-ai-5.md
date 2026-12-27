## 自我介绍与方向确认

华为秋招 AI 应用方向三面，线上交流。原文先分节回顾，再列完整问题清单。这里沿用清单的顺序，把回顾里另记的项目追问放回相应段落。记录从自我介绍和方向确认开始，没写自我介绍的具体内容。以下短答为编辑练习。

<details data-knowledge-key="agent-role-landscape">
<summary>（1）在学校主要做模型训练吗？有没有固定课题？</summary>
</details>
<p>可以先说有没有固定课题，再说平时做得最多的工作。训练方向可以讲怎么准备数据、更新参数和比较实验结果，应用方向可以讲怎么接入模型、验证功能。两边都做过，就说明各自做到哪一步。</p>

<details data-knowledge-key="agent-role-landscape">
<summary>（2）实习主要做模型训练，还是 AI 工程开发？</summary>
</details>
<p>用交付物来区分最直观。交付的是训练配置、模型权重和评测结果，就说明参与了哪些训练步骤。如果主要交付接口、业务流程和测试，就讲工程开发，调用现成模型不能算自己训练过它。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（3）选一个真正工程化落地的例子介绍一下。</summary>
</details>
<p>从一个实际使用者的需求讲起，沿一次请求说明数据从哪里来，系统做了什么，结果交给谁。再讲怎么验收，哪些环节有人真正用过，哪些还只在试运行。</p>

## 京东项目与简历

<details data-knowledge-key="agent-resume-interview">
<summary>（4）为什么当前简历附件里没有京东这段经历？</summary>
</details>
<p>先核对对方看到的是哪次投递的附件，再按投递时间和经历的实际起止时间解释。没确认是哪一版时，可以先说明需要核对，之后按对方允许的方式补充材料。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（5）把业务材料整理成结构化总结，业务目标是什么？你负责哪一块？</summary>
</details>
<p>先说这份总结给谁用、要帮对方做什么决定，再讲使用者会怎样判断它合不合格。然后把自己负责的模块放进去，说明接收哪些材料、交出什么结果。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（6）输入已经正确了，为什么还要让代码和大模型分工？</summary>
</details>
<p>输入正确只说明拿到的材料没错，后面仍要理解内容并满足业务规则。比如让模型从不同说法里归纳同一个事实，让代码检查必填项、数值范围和引用位置。归纳结果没有原文支撑时，就留给人核实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）你做的主要是输入前处理吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先直接说主要工作是不是在模型调用之前。比如解析、清洗材料属于前处理，检查生成结果和写入数据库发生在调用之后。按自己真正负责的部分说明，参与过联调和负责整个环节要分开讲。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（8）项目的主要难点是什么？</summary>
</details>
<p>挑一个能复现的问题，先给出期望结果和实际结果的差别。再讲哪个约束让常规做法行不通，自己比较过什么方案，最终用什么样本验证改动。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（9）是模型本身准确度不够，还是输出没有满足业务要求？</summary>
</details>
<p>先把验收要求拆开，分别检查事实、字段和格式。拿同一条失败记录，核对材料有没有送全，再对比模型原始回答和最后交付的内容。如果原始回答正确、转换后才丢字段，就该先查后处理。</p>

<details data-knowledge-key="llm-long-context">
<summary>（10）模型一次能处理多大的上下文？</summary>
</details>
<p>要先看实际模型版本和接口的窗口限制，按它的分词方式计算指令、历史和材料占用，再给输出留空间。能放进去也未必读得准，可以把同一条证据放在开头、中间和结尾，逐步加长材料，看多长时还能稳定提取。</p>

<details data-knowledge-key="prompt-structured-output">
<summary>（11）材料里的信息是怎样获取和抽取的？</summary>
</details>
<p>先说材料从哪个获准访问的入口来，怎样解析并保留原文位置。抽取时给每个字段定好含义和缺失时的写法，再从原文找出候选值，逐一核对出处。字段格式通过了，值也可能和原文不符。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）换到不同领域时，哪些做法可以复用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先对两类材料各走一遍流程，找出相同的步骤。比如记录来源和校验字段类型可以共用，字段含义和业务判断要按领域单独定义，再用各自的样本验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）不同类型的维度、规则和流程会怎么变？（具体类型和维度未说明）</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先请对方举两种要比较的对象，确认这里的维度指什么。再对照要提取的内容、判断条件和处理步骤，分清哪些只要换参数，哪些会改变后续走法。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（14）数据、编排、后处理和落库中，哪些是你负责的？</summary>
</details>
<p>沿一次请求按这四步说，逐步分清自己实现、同事负责和直接复用的部分。挑自己负责最多的一步，说明接口怎么定，出错了由谁处理，怎样确认结果写对了。</p>

## 平台、模型与 AI 编程

<details data-binding-status="pending_semantic_verification">
<summary>（15）内部有没有自己的 Agent 平台和模型？实际用的是哪个模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先分开讲平台和模型。平台可能负责把资料、工具和调用串起来，实际运行的模型可能是自研的，也可能是接入现成服务。只说自己能确认且允许披露的部分，模型来源和版本不清楚就说明。</p>

<details data-knowledge-key="agent-coding">
<summary>（16）代码主要手写，还是用 AI 生成？</summary>
</details>
<p>可以选一次改动来讲，先说明哪部分自己写，哪部分让工具起草。再举一处采纳或改掉生成代码的例子，说明为什么这样判断，最后是谁检查过结果。</p>

<details data-knowledge-key="agent-coding">
<summary>（17）做真实需求时，怎样用 AI，怎样分工和 Review？</summary>
</details>
<p>先由人确认需求、影响范围和验收用例，再把允许提供的代码和约束交给 AI，请它生成小范围改动。审查时对照需求逐段看差异，重点检查边界输入、错误处理和越权风险。最后跑原有测试和这次新增的用例。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）整个 AI 辅助开发框架和流程已经固化了吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿两次不同的需求对照，看看哪些步骤每次都会执行，哪些还得人临时决定。比如模板写了要跑测试，还要确认检查有没有实际运行，失败时能不能阻止合并。</p>

<details data-knowledge-key="agent-coding">
<summary>（19）你怎么看 AI Coding 的发展和下一阶段方向？</summary>
</details>
<p>从能力看，代码补全给出局部建议，对话工具可以解释和修改代码，编程 Agent 还能调用工具跑测试，再根据结果继续改。我更关注下一步能否可靠地完成跨文件修改，可以用同一批任务比较测试通过情况、误改范围和人工返工量。</p>

## 学校、毕业与考研

<details data-binding-status="pending_semantic_verification">
<summary>（20）现在人在南京吗？还在实习吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以分两句说清目前所在的城市和实习状态。如果还在实习，再说明已经确认的结束时间，别把预计时间当成定下来的安排。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）预计什么时候答辩、毕业？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把答辩和毕业两个节点分开讲，先说学校已经公布的安排，再说自己还有哪些要求没完成。时间没定下来就给预计范围，并说明要等哪一步确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）本科在北京，为什么选择到南京读研？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说当时最看重的一两个条件，比如研究方向、培养方式或生活安排。再讲实际比较过什么，哪一点最后影响了选择。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（23）两次考研以及毕业到入学之间的空档是怎么回事？</summary>
</details>
<p>按时间顺序讲两次备考、毕业和入学，说明这段时间具体做了什么。再选一项第二次调整过的做法，讲清为什么改、有哪些收获。没有实习或项目的时段也可以照实说。</p>

## 工作地点、家庭与考公

<details data-binding-status="pending_semantic_verification">
<summary>（24）家乡在哪里，以后希望在哪个城市工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>家乡说到自己愿意分享的范围就够了。工作城市可以给出首选和能接受的范围，再说明工作内容、生活安排等因素怎样影响选择。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）父母在哪里工作，主要从事什么职业？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以只介绍自己愿意分享的大致地区和职业类别，具体单位和地址不必展开。如果对方想了解能否异地工作，直接说明自己的地点选择和实际限制就好。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）有没有考虑过毕业后考公？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说有没有考虑过，再说明现在把什么方向放在前面，以及做这个判断的依据。还在比较就说清考虑的条件，不用给出做不到的承诺。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）近两年实际参加过公务员考试吗？情况怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把了解过、报过名和参加过考试分开讲。如果参加过，可以简要交代大致时间、进展和现在的打算，没有参加就直接说明。</p>

## 工作节奏与岗位理解

<details data-binding-status="pending_semantic_verification">
<summary>（28）怎么看待公司加班？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先分清是突发故障、阶段性交付，还是长期排期都靠延长工时。遇到紧急任务可以说明自己能怎样配合，持续出现时也要讨论优先级、人员安排和可承受的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）京东实习项目组实际的工作节奏和强度怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一段自己经历过的开发周期，分开讲平时的安排和临近交付时的变化。确实遇到过临时任务，就说它出现得多不多、团队怎么协调，别用一个高峰周概括整段实习。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）如果长期维持这种强度，你怎么看？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认讨论的是哪种节奏，再说自己能持续承担的范围和对交付质量的影响。如果超出负荷，可以具体说明会怎样同步风险、调整范围或争取支持。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）对华为产品和应聘部门有哪些了解？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从自己真正了解的一款产品讲起，说清用户和使用场景。再把能确认的部门职责与岗位要求联系起来，没核实的分工单独留作交流。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）前面的面试官是怎么介绍岗位业务的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先复述自己确实听到的内容，比如服务对象、岗位要完成的工作。再把自己的理解单独说出来，记不准的细节请对方确认。</p>

## 交流与反问

<details data-knowledge-key="agent-resume-interview">
<summary>（33）实际工作节奏怎样？工作地点是否考虑上海？</summary>
</details>
<p>聊工作节奏时，可以请对方分别介绍日常安排和交付高峰。说到上海，就表明自己的真实意向，有需要确认的地点条件也一起说明。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（34）候选人反问，这轮大概什么时候能知道结果？</summary>
</details>
<p>可以在交流结束前直接问“请问这轮大概多久会有反馈？”如果对方只给了一个时间范围，就按这个范围理解，不把它当成确定的通知日期。</p>
