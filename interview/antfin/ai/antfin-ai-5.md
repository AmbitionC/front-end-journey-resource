## 面试记录与题序

5 月 20 日，蚂蚁智能体与大模型应用一面，记录没有注明面试年份。自我介绍之后聊到幻觉，接着追问微调。以下按提问顺序连续编号，短答是编辑整理的练习思路。涉及具体工具的说法沿用提问时的语境，记录没有提供版本或源码出处。

## 开场、幻觉和微调

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从自己的学习或工作方向说起，挑一段跟大模型应用相关的经历，讲清用户遇到什么问题、自己负责哪部分、怎样检查结果。最后说明接下来想深入做的事。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（2）怎么解决大模型幻觉？</summary>
</details>
<p>我会拿一条具体错答，查资料里有没有依据、检索有没有找到、模型有没有曲解原文。事实要能追到出处，计算可以交给工具，证据不足时允许追问或说无法确认。再用容易答错和本来就答不了的问题复测，不能保证完全消除幻觉。工具结果还需按 Schema 和业务合同检查；高风险结论可由规则或人工独立验收，而不只依赖模型自述。</p>

延伸阅读：[大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）刚才谈到模型微调，你了解哪些微调算法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>SFT 用输入和示范答案训练模型，DPO 则利用同一问题下的偏好对，让模型更倾向较好的回答。LoRA 说的是更新哪些参数，通常冻结原权重，只训练低秩增量，可以跟前两种方法配合。若错在资料过期，先解决资料更新问题。如果问题来自流程或动作约束，应优先修执行层、工具合同和校验，不宜把全部失败都归为微调目标。</p>

## Skill 与 Claude Code

<details data-knowledge-key="agent-skill-design">
<summary>（4）项目里的 Skills 是怎么实现的？</summary>
</details>
<p>我会沿一次调用讲。比如宿主先读名称和描述，命中任务才加载具体步骤，需要模板时再去取文件。要运行脚本，还得由宿主检查权限、拿到结果，最后按约定验收。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（5）你是怎么写 Skills 的？</summary>
</details>
<p>先写清什么时候应该用、什么时候别用，再写需要哪些输入、每一步做什么、缺材料时在哪儿停。比如整理报表时要求保留金额出处，就拿一份有出处和一份缺出处的报表分别试，再检查普通问答会不会误触发。修改 Skill 时保留版本与可回归样例，新版按相同任务验证不会丢掉旧能力。</p>

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Spring AI 框架里的 Skill 调用更像 Claude Code，还是其他 Agent Harness？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认 Spring AI 的版本、接入的组件和要比较的另一套运行环境。拿同一个任务看，谁发现 Skill、谁决定读取正文、工具调用后由谁继续执行。只知道用过同一份说明文件，还判断不了两边的调用机制有多像。</p>

<details data-knowledge-key="agent-coding">
<summary>（7）你提到看过 Claude 源码，能总结一下学习 Claude Code 的经验吗？</summary>
</details>
<p>我会选一个能复现的小修改，跟着它看怎么找文件、选工具、读测试结果，再决定要不要继续改。比如文件写入成功，还得确认相关测试真的跑过。能从代码确认的部分和只从运行现象推测的部分要分开讲。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）题中说 Claude Code 给模型用 grep 搜索，没有用 RAG 检索。这两种方式有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>grep 按文本或正则表达式找匹配，知道函数名时很直接。RAG 描述的是先取资料再据此生成答案的过程，里面可以用 grep，也可以用向量检索。若想找含义接近但用词不同的代码，语义检索能补上部分字面匹配找不到的结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）那为什么没用 RAG 检索？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果这里是问为什么没预建向量索引，一种可能是本地代码改得快，精确搜索直接就能查当前文件，也省去维护索引的成本。只知道症状、不知道符号名时，语义检索又可能更合适。具体产品当时怎么选，得有版本和设计依据。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（10）讲讲 RAG 的混合召回。</summary>
</details>
<p>搜报错时，关键词一路能抓住错误码，向量一路能找到描述相近的排障记录。两路都按权限和版本筛选，路内去重，再按同一个文档或分块标识合并。比如用 RRF，把每路的名次加上同一个正数后取倒数，再把各路贡献相加，没入榜的那路记零。重排只能调整已召回的候选。</p>

延伸阅读：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

## 网络、数据库、Spring 和日常开发

<details data-binding-status="pending_semantic_verification">
<summary>（11）讲讲 URL 的解析过程。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认问的是拆地址还是查域名。拆地址时，相对地址要结合基准地址解析，常见 HTTPS 地址能分出协议、主机、端口、路径、查询和片段。片段通常由浏览器自己处理，不进入 HTTP 请求目标。需要建立新连接时，域名到 IP 的解析是后续另一步。</p>

<details data-knowledge-key="tcp-handshake">
<summary>（12）讲讲 TCP 的三次握手和四次挥手。</summary>
</details>
<p>建立连接时客户端发 SYN，服务端回 SYN 加 ACK，客户端再回 ACK，双方确认彼此的初始序号。关闭时两个方向可以分开停，一端发 FIN，对端先确认，等剩余数据发完再发自己的 FIN，最后由另一端确认。确认和自己的 FIN 也可能合在一个报文里。</p>

延伸阅读：[TCP 建连、断开与连接状态](../../../knowledge/network/tcpIp/tcp-handshake.md)。

<details data-knowledge-key="mysql-index">
<summary>（13）谈谈 MySQL 的数据结构，具体讲讲 B+ 树。</summary>
</details>
<p>以 InnoDB 常见的有序索引为例，B+ 树的非叶页放导航键和子页指针，一页能指向很多子页，树通常比较矮。叶页按键有序相连，找到起点就能往后做范围扫描。聚簇索引的叶子存行数据，普通二级索引通常还带主键，需要别的列时可能要回表。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（14）讲讲 Spring 的控制反转和 AOP。</summary>
<p>关联知识点待核实。</p>
</details>
<p>控制反转把对象的创建和依赖装配交给容器，比如把订单仓库通过构造方法传给订单服务。AOP 可以把事务、日志这些共用逻辑放在方法调用前后。用 Spring 常见的代理方式时，同一个对象内部直接调用自己的方法会绕过代理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）你平时用什么做 AI Coding？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会报出自己实际用的工具，再拿最近一次任务说明用到了哪项功能。比如只让它补全一个函数，还是让它跨文件修改、运行测试。最后说自己怎么审查改动，哪些文件和命令不给它碰。</p>

## 补充阅读（按页面题号）

- 第 3 题的补充阅读：[模型对齐：SFT、偏好数据与安全](../../../knowledge/llm/basics/llm-alignment.md)。
