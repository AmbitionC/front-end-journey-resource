## 项目深挖 · Agentic RAG

快手电商事业部无线开发中心一面。正文记载面试日期为 2026 年 9 月 1 日，总时长约 68 分钟，项目部分约 22 分钟。以下按原来的三个环节整理，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）最有难度的项目是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个自己确实负责过关键部分的项目，先说它要帮谁解决什么问题。重点讲一个难以兼顾的要求、试过哪些办法、为什么最后这样选，再给出验证效果的依据。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（2）竞品分析是面向产品，还是做技术调研？</summary>
</details>
<p>看要用分析结果做什么决定。产品侧看同一类用户完成任务要走几步、哪里容易卡住，技术侧用同一批问题对比检索效果、延迟和成本。两边都做过，就分别讲各自影响了哪个决定。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（3）详细介绍 RAG 的职责、分块、Embedding、混合检索、融合和生成链路。</summary>
</details>
<p>RAG 的作用是给模型找到可核实的依据，讲项目时还要说清自己负责哪一段。离线按标题或语义边界切块，记录来源和版本，用 Embedding 模型把文本变成向量。在线按权限做关键词和向量检索，可以按两份名单里的名次融合、去重，再把相关片段交给模型生成回答，逐条检查引用。稀疏和稠密召回融合去重后，可用重排比较问题与候选的细粒度相关性，再装配有来源的上下文。重排无法找回两路都漏掉的证据。</p>

<details data-knowledge-key="rag-routing">
<summary>（4）直出、普通 RAG、ReAct 三种任务怎么分类和路由？</summary>
</details>
<p>先看有没有外部信息缺口。简单问候可以直接答，查一条明确的制度可以走普通 RAG。要根据上一步查到的内容再决定下一步查什么、用什么工具时，可以走 ReAct，每次都要守住权限和步数限制。</p>

<details data-knowledge-key="rag-routing">
<summary>（5）为什么不都用 Agent Loop？</summary>
</details>
<p>简单问题多走一轮，就多一次模型调用、一次等待，也多一次走错分支的机会。只有中间结果真会改变后续动作时，循环才有用。拿不到新证据或用完预算，就该停下来澄清或说明答不了。</p>

<details data-knowledge-key="rag-testing">
<summary>（6）怎么构建测试集，评估各模块和最终回答的效果？</summary>
</details>
<p>用获准使用并脱敏的真实问题打底，加上歧义、没答案和权限边界的例子，标好支持材料和可接受答案，另留一份不参与调参。分别检查分块有没有切断关键句、路由选得对不对、检索能不能找回证据、重排能不能把它放到前面。最后核对答案、引用和该拒答时有没有拒答。还需固定知识快照，并同时记录端到端质量、尾延迟与成本分布，避免只优化召回一个环节。</p>

<details data-knowledge-key="rag-index-versioning">
<summary>（7）知识不断增长，怎么避免效果退化？</summary>
</details>
<p>新资料可能挤掉原来排得靠前的证据。先把资料、切分方法和模型版本记清，在新索引上同时测老问题和新问题，看证据排名和回答有没有变差。切换前追平增量，保留回退办法，回退时也要遵守现在的权限和删除要求。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（8）怎么沉淀人工纠错经验，让 Agent 持续提高准确率？</summary>
</details>
<p>把原问题、当时能看到的证据和纠正理由放在一起复核，分清是资料错了、没检索到，还是有证据却答错。经授权和脱敏后，把确认的错例变成回归题，针对原因改一处。再用独立样本看同类错误有没有减少，别让某一次反馈改坏其他场景。</p>

## 计算机基础与手撕算法

这一段记录为约 12 分钟。

<details data-knowledge-key="os-process-thread">
<summary>（9）进程、线程、协程有什么区别？</summary>
</details>
<p>进程提供地址空间和资源隔离。同一进程里的线程共享大部分资源，各有自己的栈和执行状态，内核线程由操作系统调度。协程可以在运行到一半时挂起，稍后由运行时恢复，多个协程也能在同一个线程上轮流跑。</p>

<details data-knowledge-key="os-process-thread">
<summary>（10）进程切换为什么通常更贵？</summary>
</details>
<p>和同一进程里的线程切换相比，跨进程除了保存和恢复执行状态，还可能要切换地址空间。之前缓存的地址映射和数据未必还能用，接下来访问内存可能更慢。具体代价跟硬件和工作负载有关。</p>

<details data-knowledge-key="os-process-thread">
<summary>（11）协程切换为什么通常更便宜？</summary>
</details>
<p>如果两个协程在同一线程上切换，运行时可以记下暂停位置和必要的局部状态，继续执行另一个协程，通常可以省掉一次内核线程切换。要是线程本身被阻塞了，或者还要跨线程调度，就不能只算这点开销。</p>

<details data-knowledge-key="tcp-handshake">
<summary>（12）TCP 拥塞控制有什么用，怎么实现？</summary>
</details>
<p>发送方用拥塞窗口控制还没被确认的数据量，避免把网络挤满，接收方另有接收窗口。以经典 Reno 为例，慢启动先较快扩大窗口，到阈值附近转入拥塞避免，增长变慢。收到三个重复确认时通常会快速重传并进入快速恢复，超时则更保守地缩小窗口，重新慢启动。慢启动在每个 RTT 内近似指数扩大拥塞窗口，而不是每收到一个 ACK 就翻倍；实际算法及增减策略需要区分版本。</p>

<details data-knowledge-key="algorithm-loop">
<summary>（13）LeetCode 1143 最长公共子序列，用动态规划实现并解释状态转移。</summary>
</details>
<p>设 dp[i][j] 是两个串前 i 个和前 j 个字符的最长公共子序列长度，首行首列置零。末字符相同，就把它接到两个更短前缀的答案后，取 dp[i-1][j-1] 加一。不同就得至少舍掉一边的末字符，取上方和左方的较大值。逐行填到右下角，时间和二维表空间都是 O(mn)。只求长度可用滚动数组节省空间；子序列允许跳过字符，不要求连续。</p>

## 现场 AI 编程与工程实践

这一段记录为约 25 分钟。平台题没有录入完整题干，后续的工程问题按记录顺序列出。

<details data-binding-status="pending_semantic_verification">
<summary>（14）用自己熟悉的 Coding Agent 完成平台编程任务并提交（题干缺失）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿到题目先确认平台允许的工具、输入输出、限制和提交格式。让 Agent 先解释要改哪些地方，再看实际代码，自己跑样例和边界用例，最后按平台要求核对提交内容。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（15）日常用过哪些 Skill？</summary>
</details>
<p>可以选一个真正反复用过的 Skill，讲它在什么任务下触发、需要哪些输入、最后交付什么。再讲一次它本来不该触发的情况，说明怎么发现并调整使用范围。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（16）对比 Superpowers 和自用方案，谈谈怎么设计 Skill。</summary>
</details>
<p>先选同一个任务，对照实际版本看两边怎样触发、什么时候要确认、做完怎么验收。自己设计时，把适用范围写清，正文保留关键步骤，长示例和脚本按需加载。再用该触发和不该触发的例子各跑一遍。</p>

<details data-knowledge-key="agent-coding">
<summary>（17）方案完成后，怎么落实到实现和验收？</summary>
</details>
<p>我会把每个要求配上一个可观察的结果，再分小步实现。每次都看实际改动、跑相关测试，最后对同一个版本检查主流程、边界和不该受影响的功能，交代哪些通过了、哪些还没验证。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（18）怎样确保 Agent 严格遵循 SOP？</summary>
</details>
<p>把不能跳过的步骤交给运行程序检查。比如进入验收前必须有对应版本的代码，验收通过后又改了代码，就得重新检查。材料不全或权限不够时，程序要挡住下一步并给出原因。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（19）只写 Prompt 或 Skill 够吗？</summary>
</details>
<p>不够。文字能告诉模型应该怎么做，但模型说“已经检查过”不能证明检查真的跑了。关键动作要由工具入口核对当前权限、产物和检查记录，不能靠模型自己决定放行。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（20）怎么理解动态生成脚本和用 LangGraph 等做确定性编排这两种方案？</summary>
</details>
<p>临时的数据处理可以让模型生成脚本，先审查，再限制它能读写的范围和运行时间。步骤和失败处理都很明确时，可以用图把允许走的路径写好，只让模型在指定节点给出候选参数。两种做法能组合，固定流程也不保证每次模型输出相同。</p>

## 面试反馈

据记录转述，面试官认为表达清晰，传统算法题完成得比较快。
