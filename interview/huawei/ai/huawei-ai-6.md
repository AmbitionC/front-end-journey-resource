华为 AI 应用方向秋招一面，线上双机位，最后现场手写代码。作者自述面试官先听经历，再结合项目问技术：Agent 与大模型的区别、实时信息和幻觉治理，Java 集合与进程异常退出排查，回看笔试的 K-Median 聚类题，最后手写最长无重复子串。作者记录了自己在聚类题上没讲清“中心怎样更新”和边界规则；其余问题原帖只列题目。下面的短答是编辑整理的备考思路，不代表作者的现场回答。

## Agent、实时信息与幻觉治理

<details data-binding-status="pending_semantic_verification"><summary>（1）做一下自我介绍，重点讲实习和项目。</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录作者的经历。准备时挑与 AI 应用岗位最相关的一段实习或项目，讲清业务目标、本人职责和可核验结果，为后面的 Agent 追问留好切入点，不补写作者没有公开的经历。</p>

<details data-knowledge-key="agent-architecture"><summary>（2）结合你的 Agent 开发经历，谈谈 Agent 当前能做什么，它与 LLM 有什么区别？</summary></details>
<p>典型的一次 LLM 调用根据输入生成输出；Agent 是围绕目标运行的系统，模型负责决策，外面还有工具调用、状态、权限、预算和终止条件，在“决策—执行—读取结果”的循环里推进任务。所以 Agent 能查资料、调接口、改文件，完成多步任务，但路径固定的流程用普通工作流往往更可靠。</p>

<details data-knowledge-key="rag-pipeline"><summary>（3）模型知识存在时效滞后，问答系统怎样处理实时信息？</summary></details>
<p>不依赖模型参数里的旧知识，而是在回答前检索最新数据：调用搜索或业务接口，或者从持续更新的知识库召回文档，再把结果和时间戳一起放进上下文让模型据此回答。要保证数据源的更新频率和权限，检索不到时明确说明，而不是让模型凭记忆补。</p>

<details data-knowledge-key="rag-citation-grounding"><summary>（4）获取信息和生成回答时，怎样降低模型的幻觉？</summary></details>
<p>获取阶段选可信来源并保留出处和时间；生成阶段要求回答只基于给定证据，关键结论标注引用，证据不足或相互冲突时说明限制或拒答。上线后再用评测集检查回答是否真的被证据支持，不能把检索命中当成结论正确。</p>

<details data-knowledge-key="context-engineering"><summary>（5）平时开发 Agent，是只使用提示词吗？</summary></details>
<p>不只是提示词。模型每次能看到什么由上下文决定：系统指令、工具定义、对话历史、记忆和检索证据都要按任务和预算挑选，长对话还要压缩；此外还要设计工具接口、状态管理和评测。提示词只是其中一部分，更多的工作在于给模型准备对的输入并校验输出。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（6）这些做法有没有固化成框架或标准流程？</summary></details>
<p>可以把稳定的步骤固化成显式的工作流节点和依赖，只在需要判断的地方放受控的 Agent 节点，并统一状态、失败出口和人工接管方式。再配上一套可复用的工具封装、Prompt 模板和回归评测，新场景按同一套流程接入，而不是每次从头写提示词。</p>

## Java 基础与异常排查

<details data-knowledge-key="java-collections"><summary>（7）Java Collection 下面有哪些常用容器？</summary></details>
<p>Collection 下主要是 List（ArrayList、LinkedList）、Set（HashSet、LinkedHashSet、TreeSet）和 Queue/Deque（ArrayDeque、PriorityQueue、LinkedList）；Map 体系（HashMap、TreeMap 等）不继承 Collection，要单独说明。选型按是否有序、能否重复、是否需要排序或按键查找来定，并发场景用 ConcurrentHashMap 等并发容器。</p>

<details data-knowledge-key="java-runtime-memory"><summary>（8）Java 应用运行中突然异常退出（Crash），怎样定位？</summary></details>
<p>先看进程是怎么没的：应用日志里有没有未捕获异常或 OutOfMemoryError，JVM 是否生成了 hs_err_pid 崩溃日志，系统日志里有没有被 OOM Killer 杀掉，退出码是多少。再结合 GC 日志、已留存堆转储或系统崩溃记录分析；jstack、jmap 等现场工具通常需要 JVM 仍在运行，进程已经退出不能再直接 attach，必要时在隔离复现环境提前采集证据；还要排查是否有代码主动调用 System.exit。</p>

## 笔试回看：K-Median 聚类

<details data-knowledge-key="clustering-kmeans-kmedian"><summary>（9）讲一下笔试第一题 K-Median 聚类的核心算法：先取前 K 个样本作为初始中心，用曼哈顿距离分配，再更新中心并迭代。</summary></details>
<p>按题目约定，取前 K 个样本做初始中心，每轮把每个样本分到曼哈顿距离最近的中心，再更新中心，直到所有样本的归属不再变化或达到最大迭代次数。更新是关键：曼哈顿距离下，每个簇的新中心取簇内样本在每一维上的中位数，这样能让簇内距离之和最小。还要按题目规定处理距离相同、空簇和偶数个样本取中位数的规则。</p>

## 现场手写：最长无重复子串

<details data-knowledge-key="algorithm-string"><summary>（10）给定一个字符串，找出其中不含重复字符的最长子串长度。</summary></details>
<p>用滑动窗口：右指针逐个加入字符，用哈希表记录每个字符最近一次出现的位置，窗口内保持没有重复字符，每步用窗口长度更新答案。每个字符只被右指针访问一次，时间复杂度 O(n)，空间与字符集大小相关。</p>

<details data-knowledge-key="algorithm-string"><summary>（11）遇到重复字符时，左边界具体怎样移动？</summary></details>
<p>当右指针遇到的字符上次出现的位置不小于当前左边界时，把左边界移到“上次位置 + 1”。要取 max(左边界, 上次位置 + 1)，因为哈希表里可能存着已经在窗口左边、早就失效的旧位置，直接赋值会让左边界往回退。</p>
