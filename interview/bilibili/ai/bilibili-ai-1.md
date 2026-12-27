## 面试记录与题序

哔哩哔哩 AI 应用岗 Agent 开发一面，面试日期写作 8 月 16 日，未注明年份。下面按可见文字中的 18 个编号整理。原帖是否已完全展开、图片里是否还有题目，都无法确认。短答由编辑整理，供面试练习。

## 背景、Agent 与意图识别

<details data-binding-status="pending_semantic_verification">
<summary>（1）简单介绍一下自己的背景，为什么选择 AI Agent 方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一段跟岗位有关的学习或项目经历，讲清自己具体做了什么。再说哪类问题让我想继续做 Agent，比如只给用户文字建议还不够，还需要把操作执行到位、确认结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）完整的 Agent 系统通常有哪些核心模块？跟传统 LLM Chatbot 最大的区别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>通常有模型和指令、任务状态、规划、工具执行和控制循环。普通问答给出一次回复往往就结束了，Agent 还能根据执行结果选下一步，直到目标完成或触发停止条件。判断时要看谁在控制后续动作，不能只看有没有聊天界面。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）规划、记忆、工具调用和执行模块分别承担什么职责？</summary>
<p>关联知识点待核实。</p>
</details>
<p>规划决定先做什么、哪些步骤有依赖，记忆保留后面还需要的状态和证据。工具调用负责选能力、组织参数。执行模块检查权限和参数，实际运行工具，把成功或失败的结果交回下一轮。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）意图识别有哪些实现方式？规则匹配、小模型分类和 LLM 分类各适合哪些业务场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>固定指令或明确关键词可以先走规则。标签稳定、有足够标注而且请求量大时，小分类模型容易控制延迟。表达变化多、刚开始缺样本时，可以试大模型，碰到同时像两个意图的请求就追问澄清。也可以采用分层路由，规则保护高风险入口、小模型承担高频稳定分类，LLM 处理低置信度长尾；用验证集校准阈值并允许拒识。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）大模型做意图分类时，怎么选 Zero-shot 或 Few-shot？标注数据少时怎么提高稳定性？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把标签定义和拒识条件写清楚，不给例子跑一版，看哪些类别经常混。再给这些类别配少量有对比的例子，比如“查一下退款进度”和“我要申请退款”。保留一批没进提示词的样本反复测，既看错分也看拒识。</p>

## 知识库与检索

<details data-binding-status="pending_semantic_verification">
<summary>（6）RAG 从接收文档到生成答案的完整流程是什么？离线建库和在线检索分别有哪些步骤？</summary>
<p>关联知识点待核实。</p>
</details>
<p>离线先解析和清洗文档，切成能独立理解的片段，带上出处、版本和权限，再建文本或向量索引。在线拿到问题后，先限定能查的范围，再召回、排序，把有用片段装进上下文。模型回答后还得核对引用，没依据就说明缺口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）常见的文档切片策略有哪些？RecursiveCharacterTextSplitter 怎么实现？处理中文文档要注意什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按长度、标题层级或语义切。递归字符切分器按优先级找可用分隔符，先切大段，超长的再用更细的分隔符拆，较短的合并到长度预算内，并尽量保留设定的重叠。中文要把句号、问号等全角标点考虑进去，还要分清长度按字符算还是按 Token 算。表格和代码块应尽量按结构整体处理，避免只按字符数切断行列含义或代码语句；参数要在真实查询集上对照。</p>

<details data-knowledge-key="rag-failure-debugging">
<summary>（8）RAG 召回效果差，怎么定位？Embedding、Chunk、Query Rewrite、Hybrid Search 和 Rerank，优先查哪一项？</summary>
</details>
<p>我会先选一条应当命中的原文，确认它切得完整、进了正确索引，当前用户也能查。看重排前的名单，已经命中却被挤掉就查重排和截断。没命中就对比原问题和改写后的查询，分开跑关键词和向量召回，再查向量模型及两路合并。</p>

延伸阅读：[RAG 失败诊断](../../../knowledge/llm/rag/rag-failure-debugging.md)。

<details data-knowledge-key="rag-failure-debugging">
<summary>（9）Embedding 模型怎么选？不同模型会怎样影响检索效果？</summary>
</details>
<p>我会固定切片、权限和问题集，用每个模型配套的编码方式处理文档和问题，比较前几名里有没有正确证据。按中文、术语、长文本分开看，有的模型能找回同义表达，却容易混淆相近型号。向量空间不兼容就得重新编码文档、重建索引，再比较延迟和成本。</p>

延伸阅读：[Embedding 模型评估](../../../knowledge/data/vector/embedding-models.md)。

## 框架、工具和提示词

<details data-binding-status="pending_semantic_verification">
<summary>（10）LangChain 主要有哪些核心组件？跟传统 Chain 模式比，LCEL 有哪些改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>常用组件有提示模板、模型、检索器、工具和输出解析器。LCEL 用统一的 Runnable 接口把步骤串起来，比如模板接模型再接解析器，也可以组合并行分支。批量、异步和流式调用更容易复用，不过中间步骤要等完整结果时，后面的输出仍得等。涉及有状态循环、分支与检查点可另外评估 LangGraph；无论用何框架，权限、幂等及业务终态仍需独立治理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Function Calling 和 Tool Calling 怎么执行？模型怎样判断要不要调工具、该生成什么参数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>函数可以是一种工具。应用给出可用工具的名称、用途和参数约束，模型结合用户目标、上下文和调用策略，直接回答或生成工具名和参数。执行端独立校验权限和参数，调用后按调用编号把结果送回模型，再决定下一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）Agent 接了大量工具，怎么避免工具描述过长、Prompt 膨胀？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按权限和任务阶段过滤，再用简短描述选少量候选，只给入选工具加载完整参数说明。容易混淆的工具要写清区别，选不出来时允许扩大候选或追问。上线前要一起看节省的 Token 和正确工具被漏掉的次数。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）Prompt 通常怎么设计和组织？System Prompt、Few-shot 示例和 CoT 分别起什么作用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>系统提示写清任务边界和输出要求，少量示例用来展示格式和容易混淆的情况。CoT 指把复杂推理分成中间步骤的思路，遇到多步任务可以拆开检查。验收时我会核对可验证的依据、计算和最终结果，解释写得长也可能出错。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）怎么降低大模型输出的幻觉？除了 Prompt 约束，还有哪些工程办法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>时效性事实从可核对的资料或接口取，计算交给工具做。回答后检查关键数字、单位、引用和适用条件能不能对得上，证据不足时追问或说明无法确认。再用已出错的样本做回归，检查有没有把正确回答也挡掉。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）Agent 重复调工具、无法结束或陷入任务循环，怎么设计保护机制？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会比较连续几轮的动作、参数和任务进度。相同请求反复出现又没有新结果，就暂停重试，换方案或转人工，写操作还要用幂等键防重复。程序另外限制总步数、时间和成本，到上限就明确报告未完成。</p>

## 记忆与手写代码

<details data-binding-status="pending_semantic_verification">
<summary>（16）Agent 的 Memory 通常怎么实现？短期记忆和长期记忆分别解决什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>短期记忆让当前任务能接着做，会话里存最近对话、计划和工具结果，过长时保留摘要和原文位置。长期记忆让获准保留的事实或偏好跨会话复用，可以按用户和用途单独存储。临时要求不能自动变成长期偏好。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）怎么设计记忆检索流程？历史信息怎样筛选、存储和召回？</summary>
<p>关联知识点待核实。</p>
</details>
<p>写入前先筛掉敏感或没有长期用途的信息，保留主体、来源、适用范围和时间。查询时先按用户、权限和有效期过滤，再按相关性找候选。取回相互矛盾的说法时，核对来源和最新决定，不能只选相似度最高的那句。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）手写合并重叠区间（LeetCode 56），并分析算法复杂度。</summary>
<p>关联知识点待核实。</p>
</details>
<p>按这道题的闭区间约定，先按起点排序，逐个跟结果里最后一个区间比较。起点不大于上一个终点就合并，右端取两者最大值，否则追加新区间。若还要支持空输入，就返回空列表。总时间 O(n log n)，结果最多存 n 个区间，排序的额外空间看实现。</p>
