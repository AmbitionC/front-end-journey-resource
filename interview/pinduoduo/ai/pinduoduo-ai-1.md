## 一面 · 会议转写与系统设计

原记录两轮各有 18 个编号，第二轮从头计数。这里按两轮的先后连续编号。短答是面试练习，项目分工、测量数据和实际选型需要依据自己的经历回答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍，重点聊聊实习经历和 AI Agent 相关项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说实习中接触了什么业务，再挑一个自己做过的 Agent 任务，讲清输入、能调用的工具和最后交付的结果。把自己负责的那一步说具体，方便接着聊实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍会议转写项目的完整流程，你主要负责哪些模块？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一次会议开始，沿着音视频接入、语音识别、转写校对、纪要生成和交付讲一遍。再圈出自己负责的模块，用它的输入、输出和一次处理过的问题说明责任范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）音视频流进入系统后，怎么一步步生成转写文本和会议纪要？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先取出音轨，按时间戳切成语音段，交给 ASR 识别。把修订过的片段按时间拼回去，有说话人信息就一并对齐。最后按议题整理决策和待办，给每项留一个能回听的位置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么选阿里云 ASR？对比过其他云服务或开源语音识别模型吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选型时可以让几套方案识别同一批含噪声、口音和行业词的录音，比较字错率、出字延迟和每小时成本。自建方案还要算推理资源和维护投入。只调研过的方案就说明没有实测，别给它排精度名次。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）怎么评估 ASR 的识别效果？专有名词、同音字和错别字怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会用人工校对的转写做参照，把替换、删除、插入的字数相加，再除以参照字数，另看专名识别准确率。识别前可以给热词，识别后结合上下文挑选同音候选。人名和金额拿不准时保留原文，标出来让人回听。说话人归属、时间戳误差及行动项遗漏也应单列，转写字错率并不能证明摘要忠实于原录音。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）视频通话、语音和转写文本怎样保证传输、存储和访问安全？</summary>
<p>关联知识点待核实。</p>
</details>
<p>传输用加密通道，媒体和文本落盘也加密，密钥与数据分开管理。读取、下载和分享时都按租户和会议成员权限校验，短期链接要能失效。原始录音、转写和衍生索引各自设保留期，访问日志尽量不留正文。给外部 ASR 或模型仅传授权且必要的信息，访问和导出保留脱敏审计；评测样本另核使用授权或匿名化条件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）项目是中心化还是去中心化架构，为什么这样设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看谁维护会议状态、谁负责分派任务。要统一处理重试和权限时，集中协调比较容易追踪，但协调服务要考虑故障切换。如果各节点需要独立工作，就得说明它们怎样同步状态、处理冲突。</p>

## 一面 · 检索、记忆和工具

<details data-binding-status="pending_semantic_verification">
<summary>（8）项目里的 RAG 怎么走，离线建库和在线检索各做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>离线先解析资料、去重切块，把来源、权限和版本连同索引保存起来。在线根据问题和访问范围找候选，重排后选出能支撑回答的片段。生成后再核对引用，找不到依据就说明还缺什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）文档怎么切块？Chunk 大小和重叠窗口怎么定？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会沿标题、段落和表格边界切，尽量让结论和条件留在一起。块长受检索粒度和上下文预算限制，跨边界容易漏信息时再加重叠。重叠太多会让重复片段挤掉别的证据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）为什么选当前的切块策略？用 Recall@K、MRR 做过实验吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以固定问题集、检索器和 K，用同一批原文证据比较不同切法。Recall@K 看前 K 条找回的相关项占全部已知相关项的比例，MRR 是各题首个相关项排名倒数的平均值，没命中记零。没做过实验就只讲验证方案。</p>

<details data-knowledge-key="agent-memory">
<summary>（11）短期记忆和长期记忆分别怎么设计？历史对话什么时候摘要，什么时候召回？</summary>
</details>
<p>短期保留当前目标、约束和最近的工具结果，接近窗口上限时把已完成的步骤压成带出处的摘要。跨会话仍有用、获准保存的事实才写入长期记忆。新问题确实依赖历史时，再按权限和有效期召回核对。</p>

延伸阅读：[短期与长期记忆](../../../knowledge/llm/agent/agent-memory.md)

<details data-binding-status="pending_semantic_verification">
<summary>（12）Agent 工具调用成功率怎么定义？项目最初的数据是多少，后来怎么提升？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如把同一次调用的重试合起来，用结果正确且可用的逻辑调用数除以发起总数。先从日志算出基线，再针对常见失败改工具描述、补参数校验，最后用同一组任务复测。基线和提升幅度都要有实际记录。诊断时把工具选错、参数校验失败、实际执行失败以及结果被错误使用分别计数，才能知道该改哪一段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）工具调用超时、返回脏数据或重复执行时，怎么重试和兜底？</summary>
<p>关联知识点待核实。</p>
</details>
<p>临时超时可以在总时限内退避重试，有副作用的操作先拿业务单号查执行状态，重试沿用同一个幂等键。结果还得过结构和业务校验，脏数据先隔离。无法确认是否生效就返回待核实，交给人工或后续对账。</p>

## 一面 · 进程、调度和手写题

<details data-binding-status="pending_semantic_verification">
<summary>（14）进程、线程和协程有什么区别？各适合什么任务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>进程有独立的地址空间，适合隔离故障。一个进程里的线程能共享内存，适合协同处理任务。协程可以在等待时挂起，把执行机会让给其他任务，适合大量可异步等待的网络请求。协程并不等于多核并行，阻塞所在的执行线程仍会影响其他协程，应区分语言运行时和操作系统调度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）有了进程，为什么还需要线程？为什么进程创建和上下文切换通常更重？</summary>
<p>关联知识点待核实。</p>
</details>
<p>同一进程的线程共享地址空间和许多资源，传数据比较直接。新建进程通常要准备独立的地址空间和页表，跨地址空间切换也可能影响地址转换缓存。写时复制等优化会减小差距，实际开销要看系统和负载。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）并发和并行有什么区别？任务看似同时运行，CPU 就真的在并行吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>并发说的是一段时间内多个任务都在推进，并行要求同一时刻有多个任务在执行。一个逻辑处理器轮流跑几个线程，看起来也像同时工作。要确认是否并行，可以看各线程在不同核上的运行时间线。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）分别举一个适合进程隔离和多线程的场景。</summary>
<p>关联知识点待核实。</p>
</details>
<p>解码外部媒体文件可以放进权限受限的独立进程，解码器崩溃时主服务还能继续。对一大块只读像素做分区计算时，可以让多个工作线程共享输入，各写一块互不重叠的结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）手写 LRU Cache，支持 get 和 put。原记录的两项时间复杂度要求都只写到了 O。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认复杂度要求。常见做法是用哈希表找节点，用双向链表维护访问顺序。get 命中和 put 更新都把节点移到头部，新增时放在头部，超过容量就淘汰尾节点。哈希操作平均为常数时间时，两者平均都是 O(1)。</p>

## 二面 · Agent 与模型原理

<details data-binding-status="pending_semantic_verification">
<summary>（19）请做个自我介绍，再选一个最熟悉的 Agent 项目深入讲讲。</summary>
<p>关联知识点待核实。</p>
</details>
<p>用几句话交代自己的经历，再选一条能从头讲到尾的任务。说清模型在哪里做决定、工具能改哪些东西，最后用一个真实失败案例解释自己怎么发现和修正问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）怎么看 Agent 技术的发展？现阶段适合落地在哪些场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我更看重系统能不能根据工具反馈改计划，以及最后的结果能不能验证。资料核对、工单分流、带测试的代码修改都适合先在受限范围里试。涉及付款或删数据时，我会把审批留在人能控制的环节。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）相比传统工作流，Agent 有什么优势？进生产环境会遇到哪些工程问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>固定流程适合步骤和分支都已知的任务。遇到中途才知道下一步该查什么的情况，Agent 可以根据返回结果调整路线。代价是耗时和成本更难预估，还要限制工具权限、处理重复执行，并能回看每一步为什么失败。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）Token 怎么划分？为什么有些模型把 strawberry 拆成多个 Token？</summary>
<p>关联知识点待核实。</p>
</details>
<p>编码器按自己的词表和切分规则把文本转成一串 ID。以 BPE 为例，它按学到的合并顺序组合小片段，如果这次编码没合成整个单词，就会留下多个 Token。分词器和前导空格都会影响结果，要看实际编码。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）为什么大模型常用子词 Token，而不直接按字符或完整单词处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按字符处理时序列往往更长，注意力计算更贵。只收完整单词又需要很大的词表，生词也难处理。子词让常见片段合在一起，少见词还能拆开表示，兼顾词表规模和序列长度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）讲讲 Transformer 和 Self-Attention。Q、K、V 各有什么用，具体怎么算？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Transformer 用自注意力汇集不同位置的信息，再用前馈层处理各位置的表示。单头自注意力把同一输入分别乘三组权重，得到查询 Q、键 K 和值 V。用 Q 和 K 的点积除以键维度的平方根，按需加掩码后逐行做 softmax，得到权重再对 V 加权求和。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）什么是 Lost in the Middle？长上下文里为什么容易漏掉重要信息？</summary>
<p>关联知识点待核实。</p>
</details>
<p>同一条证据放在开头或结尾时模型能答对，挪到中间时表现却可能变差，这就是常说的中间信息丢失。位置偏好和大量相似干扰项都可能影响取证。可以固定问题和材料，只移动证据位置来验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）上下文窗口越大越好吗？对显存、延迟、成本和效果分别有什么影响？</summary>
<p>关联知识点待核实。</p>
</details>
<p>上限大只是能装得更多，开销主要看实际输入和缓存方式。常规全注意力下，输入越长，预填充的注意力计算量按长度平方增长，KV 缓存也随长度增加。首字等待和按量费用往往更高，混入干扰信息还可能答得更差。</p>

<details data-knowledge-key="agent-memory">
<summary>（27）对话超过上下文限制怎么办？滑动窗口、摘要压缩和向量召回怎么选？</summary>
</details>
<p>最近几轮直接影响下一步，就用滑动窗口保留原话。已经定下的结论和待办压成摘要，关键约束单独保留。偶尔才需要的旧细节可以从有权限的历史里按语义召回，再用原文核对人名、数字和否定条件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）简述 SFT 的训练流程，再比较 PPO、DPO 和 GRPO。</summary>
<p>关联知识点待核实。</p>
</details>
<p>SFT 先清洗并划分示范数据，用目标回答的预测损失训练，再用留出数据评估。PPO 通常在线采样，结合奖励与价值估计更新策略，并限制更新幅度。DPO 用偏好对直接训练，拉大优选和劣选回答相对参考模型的对数概率差。GRPO 用同题多份回答的组内相对奖励估计优势，通常能省去价值网络。</p>

## 二面 · 多 Agent 协作

<details data-binding-status="pending_semantic_verification">
<summary>（29）项目为什么用多 Agent？改成单 Agent 会遇到什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果几项任务能并行、需要的资料和工具权限又不同，拆开后每个角色只拿自己要用的部分。都交给一个 Agent 时，可能上下文互相干扰、权限也过宽。任务很短或依赖很强时，单个 Agent 反而能省下协调成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）子 Agent 怎么分工、分派任务和合并全局状态？为什么没用去中心化协作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以由协调者按依赖关系发任务，写清输入、权限和交付格式。子任务返回带版本和来源的结果，协调者检查冲突后再合并。全局状态需要统一验收时，这样比各节点相互协商更容易追踪，但协调者也要能恢复。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）两个 Agent 的结论冲突，怎么仲裁？什么情况要人工介入？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对它们用的是不是同一份数据、同一时间和同一套定义。能复算就跑同一个校验程序，不能复算就比较原始证据。证据仍有矛盾，或者决定涉及资金、权限等高风险操作时，暂停执行并把争议交给有权确认的人。</p>

## 二面 · 系统诊断和算法

<details data-binding-status="pending_semantic_verification">
<summary>（32）知道哪些进程和内存监控工具？线上 CPU 飙高或内存持续增长怎么排查？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在 Linux 上可以先用 top、pidstat 找到异常进程和线程，对照流量与发布时间。CPU 高就用 perf 或运行时采样看热点栈。内存持续涨要把 RSS、堆快照和映射明细对起来，分清是存活对象增加、堆外分配还是文件映射。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）mmap 是什么？解决了什么问题，适合哪些文件访问或进程通信场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>mmap 把文件的一段映射进虚拟地址空间，程序可以像读内存那样访问，常用于随机查大文件，减少反复调用 read 和中间拷贝。进程间也能用共享映射交换数据，但要自己同步。首次访问仍可能缺页并触发磁盘读取。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）writev 是什么？它怎么把多个缓冲区合在一次系统调用里写出？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把每段数据的地址和长度放进 iovec 数组，调用一次 writev 就能按顺序写出多段数据，比如消息头和正文，省去逐段调用和手工拼接。返回值是实际写入的总字节数，遇到短写要跳过已写部分，从剩下的位置继续。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）海量数据里找最大的 K 个数有哪些方案？为什么用容量为 K 的小根堆，过程和复杂度是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>内存够可以排序或快速选择，流式输入用小根堆只需 O(K) 空间。前 K 个数建堆，堆顶是当前入选的最小值，后来的数比它大才替换并调整。对 n 个数，K 至少为 2 时总时间 O(n log K)，K 为 1 时扫一遍就行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）手写题二选一，将扁平 JSON 列表恢复成树形结构，或者实现二叉树的锯齿形层序遍历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>还原树先确认节点标识、父标识和根的约定，再建标识到节点的映射，第二遍把孩子挂到父节点，遇到缺父或环要按约定处理。锯齿遍历则用队列逐层取节点，孩子始终先左后右入队，当前层的结果交替从左或从右填写。</p>

## 按题号查阅的补充资料

第 13 题　[工具结果校验](../../../knowledge/llm/agent/agent-tool-result-validation.md)
