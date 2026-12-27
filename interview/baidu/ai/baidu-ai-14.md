## 面试记录与题序

百度搜索框架部门，Agent 智能体研发日常实习。记录者说，12 月 30 日投递，1 月 6 日一面约 40 分钟，1 月 16 日二面约 1 小时，没写年份。两轮按原顺序连续编号，题后的短答是编辑整理的练习思路。面试过程和交流内容来自个人回忆。

## 一面 · 两道算法题和 Agent 项目

两题都要求按 ACM 格式读写，自己准备测试样例。记录只留下题名，具体输入输出和规模待补。

<details data-binding-status="pending_semantic_verification">
<summary>（1）二叉树的右视图怎么求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果题意是从上到下列出每层最右边的节点，我会用队列逐层遍历。每层开始记下队列长度，孩子按左、右的顺序入队，只记录这一层最后出队的节点。空树就没有可见节点。每个节点只看一次，队列空间跟最大层宽同阶。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）最长递增子序列怎么求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认要长度还是序列，重复值算不算递增。求严格递增的长度时，给每种长度记下最小的结尾值，二分找第一个大于等于当前数的位置替换，找不到就追加。最后表长就是答案，时间 O(n log n)。要还原序列还得记下每个元素接在谁后面。</p>

<details data-knowledge-key="multi-agent">
<summary>（3）多 Agent 是怎么做的？</summary>
</details>
<p>可以让主 Agent 拆出能独立推进的子任务，把目标、数据范围和权限交代清楚。每个子 Agent 在自己的上下文里处理，只把结论和证据交回来。主 Agent 再核对口径，碰上矛盾就回查原始材料。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）共享上下文里的“哈希冲突”怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先请对方举两个冲突的键，说明哈希用在哪一步。如果是不同键落到同一个桶，查找时要比较完整的键。如果是两个写入者改了同一个键，就要查版本和写入顺序，处理办法不同。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（5）上下文压缩有哪些策略？</summary>
</details>
<p>重复的工具日志可以先去掉，金额、日期和否定条件这类容易改错的内容尽量留原话，较早的讨论可以整理成带出处的摘要。给下一轮留足输出空间，再检查模型还能不能说清任务目标和没做完的事。真正的验收是让压缩后的 Agent 继续完成同一任务并检查约束是否保持，而不仅是复述目标或比较 Token 数。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（6）上下文怎么存储？</summary>
</details>
<p>当前一轮只装需要的消息，原始对话和工具结果按会话留存，任务进度单独做检查点。需要跨会话使用的偏好再按用户和用途保存。下一次读取时先查授权和版本，避免把已撤回的内容带回来。</p>

## 一面 · 黑马点评项目与 MySQL

<details data-knowledge-key="redis-cache">
<summary>（7）Cache Aside 的读写策略是什么？</summary>
</details>
<p>读的时候先查缓存，没命中再读库、回填。写的时候先提交数据库，再让旧缓存失效。要留意一种时序，慢查询先读出了旧值，等写请求删完缓存才把旧值填回去，所以关键判断还得查权威数据。删除缓存失败需要可恢复的失效通知或重试；TTL 可以作为兜底，但不能保证缓存与数据库实时强一致。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）Redisson 有什么作用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>它让 Java 程序能通过对象和并发工具的接口使用 Redis。比如确实用到了分布式锁，就说清哪段操作需要互斥、锁过期后旧请求还能不能写。具体用了哪个组件，要回到项目里的调用点看。</p>

<details data-knowledge-key="async-job-queue">
<summary>（9）为什么用 RocketMQ？</summary>
</details>
<p>我会从业务能不能异步处理讲起。比如下游一时处理不过来，可以先把消息可靠接住，再按消费能力处理。选 RocketMQ 还要说清有没有顺序或延时投递的要求、团队能否维护，以及重复投递时消费端怎么去重。</p>

<details data-knowledge-key="redis-cache">
<summary>（10）多级缓存怎么做？</summary>
</details>
<p>比如先查进程内缓存，再查 Redis，都没命中才读库并逐层回填。改库后让共享缓存失效，再通知各实例清理本地副本。通知断开时要清理可能过期的本地条目。给正在回填的请求做个标记，收到失效通知就撤掉，标记失效的旧结果不能再写回来。</p>

<details data-knowledge-key="mysql-index">
<summary>（11）怎么理解 MySQL 的联合索引？</summary>
</details>
<p>以按 a、b、c 排列的 InnoDB 联合索引为例，先按 a 排，a 相同再按 b 排，最后看 c。固定 a 和 b 后就能在这一段里按 c 找范围。只给 b 时，匹配项可能散在很多段，要看执行计划和实际扫描量。遇到范围条件后，后续列仍可能用于索引条件下推或覆盖读取，不能机械断言范围列后面全部无用。</p>

## 一面 · 候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（12）这个岗位平时做什么工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按记录里的答复，团队做搜索框架，工作方向可能和 Perplexity 一类产品相近。这里说的是大致方向，具体负责检索、生成还是系统工程，还得结合团队实际分工确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）我还有什么需要提升的地方？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里，一面面试官给了肯定的反馈，没点出具体短板。想拿到更有用的建议，可以请对方挑刚才的一道题，说说哪一步还值得讲深一点。</p>

## 二面 · 第一个项目

1 月 15 日电话约二面时，对方还问了为什么没再关注这个岗位。记录者提到，自己在官网看不到那次投递。下面是 1 月 16 日的项目问题。

<details data-knowledge-key="multi-agent">
<summary>（14）这个项目里的多 Agent 是怎么实现的？</summary>
</details>
<p>我会选一个实际任务，讲清谁决定拆分、每个执行者能读哪些信息、结果交给谁。两个分支都要改同一份状态时，可以先让它们分别交回建议，再由负责写入的一方核对版本后合并，避免互相覆盖。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）为什么直接用 Claude Agent SDK？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会拿项目里实际调用的一段流程来比。比如需要反复调工具、读回结果再决定下一步，就看所用版本的 SDK 能替我们维护哪些步骤，哪些权限检查和失败恢复还得自己写。再和自己实现的维护成本、迁移难度一起比较。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）任务调度器怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清调度的是定时任务，还是有依赖关系的步骤。若是后者，我会记录每一步还缺哪些前置结果，就绪后才入队，按并发上限分派。执行者失联后，先确认步骤有没有产生外部影响，再决定能不能重新派发。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）项目里是怎么做 MCP 的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果是接入一个工具服务，我会从客户端和服务端各自负责什么讲起。双方初始化并协商能力，客户端获取工具清单，按声明的参数发起调用。服务端还得校验调用者对目标资源的权限，客户端要区分调用失败和工具返回的业务错误。</p>

<details data-knowledge-key="prompt-context-compression">
<summary>（18）这个项目怎么做上下文压缩？</summary>
</details>
<p>我会先给指令、工具定义和回答留出预算。把旧消息压成有来源的摘要，保留近期对话和成对的工具请求、结果。替换前对照原文检查用户改过的要求和没完成的操作，再拿同一个后续任务比较压缩前后的表现与总耗时。</p>

<details data-knowledge-key="agent-debugging">
<summary>（19）出现 Bug 怎么办？只有重试这一种办法吗？</summary>
</details>
<p>先保存出错的输入、版本和调用记录，在隔离环境找出第一步偏离预期的地方。逻辑错了就修代码、补回归用例。临时故障才考虑有限次重试，写请求超时了要先查是否已经生效。</p>

<details data-knowledge-key="agent-coding">
<summary>（20）给你的 Agent 一个代码重构任务，它会怎么完成？</summary>
</details>
<p>先定清哪些行为必须保持不变，读调用方和已有测试，必要时先补能锁定当前行为的测试。让 Agent 小步改动，每步都看差异、跑相关检查。最后再核对边界输入和外部接口，说明还有哪些行为没验证。</p>

## 二面 · 第二个项目

<details data-knowledge-key="llm-lora-peft">
<summary>（21）LoRA 的原理是什么？</summary>
</details>
<p>经典 LoRA 冻结原来的权重，用两个较小矩阵的乘积表示要学的权重变化。输入经过这条低秩分支，结果按比例加到原层输出上。中间的秩取得较小时，需要训练的参数就少了，实际效果还得测。低秩针对的是权重增量；除了参数，还要考虑冻结基座、激活和优化器等各项显存，不能直接按参数比例推算总显存节省。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）提到的“准确率上升 20%”是怎么测出来的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>得先拿到基线和新模型在同一份独立测试集上的逐条结果，明确什么算答对。举个算例，从 50% 到 60% 是提高 10 个百分点，相对提高 20%。ROUGE、BLEU 衡量的文本重合程度不能直接当作准确率，这里的 20% 缺少可复核的记录。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）Mem0 的架构是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先核对用的是哪个版本和部署方式，再沿着一条记忆讲。写入时从消息里提取候选事实，和已有记忆比较，决定新增还是更新。读取时按用户范围和相关性检索，具体用了哪些存储、有没有图记忆，要看那套实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）“长期上下文”什么时候触发？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认说的是把以前的记忆读回来，还是对太长的对话做压缩。如果是前者，要看当前任务是否需要历史信息、有没有读取权限。如果是后者，就估算下一次调用能否放下输入和预留输出。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（25）Agent 的评估体系怎么设计？</summary>
</details>
<p>先为每类任务定好初始状态、成功条件和禁止动作。跑完后检查环境里到底发生了什么，再看过程有没有违反约束。比较版本时用同一套用例和预算，分场景看成功率、耗时、成本和反复出错的地方。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（26）Function Calling 的调用准确性怎么评？看调用时机还是看调用结果？</summary>
</details>
<p>我会把轨迹和结果分开评。先用该调用和不该调用的样本查漏调、误调和时机，再看工具选得对不对、参数是否有效。最后查环境里的结果，比如该建的记录有没有建好、有没有重复建。不同的调用路径只要满足约束，都可以算成功。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（27）RAG 怎么优化？</summary>
</details>
<p>先拿答错的问题查证据丢在哪一步。候选里就没有时，试着保留实体和限制条件改写查询，或者合并关键词和向量两路召回。证据找到了却排得靠后，再试重排。用同一批问题逐步比较证据命中、答案质量和延迟。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）RAG 怎么分？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里得先问清分的对象。如果是分文档，可以先按标题和段落找边界，用语义变化辅助判断，再查一个完整答案会不会被切断。如果是分查询，重点就变成怎么选检索路径。记录没写清指的是哪一种。</p>

<details data-knowledge-key="embedding-basics">
<summary>（29）你知道哪些 Embedding 模型？</summary>
</details>
<p>比如 Qwen3-Embedding-0.6B 和 OpenAI 的 text-embedding-3-small。实际选的时候，我会用自己的查询和相关文档比较召回效果、延迟和成本。换模型前还要检查新查询和旧文档向量能不能配套，维度一样也未必能直接比较。</p>

## 二面 · 日常工具与手写

<details data-binding-status="pending_semantic_verification">
<summary>（30）平常使用哪些 AI 工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录者提到主要用 Claude Code，也用过 Gemini CLI、Codex CLI 和 Cursor，网页端主要用 Perplexity 和 Gemini。面试时可以挑一次真实使用来讲，比如让工具解释一段代码后，自己怎样对照调用点和测试结果核实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）Claude Code 用的是什么模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这次交流里，记录者说自己用的是 Opus 4.5。要说清某一次请求实际用了什么，我会核对当时的会话设置和可查的调用记录，工具名称本身没法确定模型。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）听说过 Opus 4.5 有“5 小时强制限制”这个说法吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先要分清说的是用量统计窗口、额度重置，还是一次任务能连续跑多久。即使额度按某个时段统计，也推不出单次运行到点就会停止。记录里没有对应的套餐和规则，具体限制还得核实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）屏幕共享，用本地 IDE 写最长回文子串，不能用代码补全。</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果按字符比较并返回一个最长的连续回文，我会分别从每个字符和每个相邻间隙向两边扩展，遇到不同字符或越界就停。只记最长区间，最后一次截取。最坏时间 O(n²)，空串和并列时怎么返回要先确认。</p>

## 二面 · 手写时的沟通与实习安排

手写时，候选人问能不能用记事本，对方表示用 VS Code 就可以。记录没有说明取消了禁用补全的要求。

<details data-binding-status="pending_semantic_verification">
<summary>（34）大二就出来实习，学校不用上课吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会对着课表说清哪些课必须到场，学校对校外实习有什么规定。还没确认的安排就先留出来，不能把有课的时间直接算作能到岗。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）可以实习多久？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按确定的到岗日和最晚结束日算能连续实习的时间，再说明每周能来几天。考试周或下学期的安排还没定，就把能承诺的时间和可能延长的部分分开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）你很想做 Agent 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说明自己的意愿，再举一件确实愿意继续研究的事。比如对搜索里的 Agent 感兴趣，就可以讲自己为什么想研究系统什么时候该继续查资料、什么时候已经有足够证据给出答案。</p>

## 二面 · 候选人反问

<details data-binding-status="pending_semantic_verification">
<summary>（37）我还有什么地方需要提升？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录者得到的建议是补一补 AI 基础设施。作为练习，可以从一次模型请求入手，量一量排队、推理各花了多久，再比较不同并发下的延迟。</p>

## 后续记录

记录者说，过了约两周仍未收到回复，后来看到岗位已撤销。文中没有给出正式的录用或淘汰通知。

## 相关资料

以下资料供查阅技术原理和练习示例，项目实际使用的版本与实现还需另行确认。

- [Anthropic：Agent 架构与工作流取舍](https://www.anthropic.com/research/building-effective-agents)
- [Anthropic：上下文压缩与信息保留](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- [LangGraph：短期状态与跨线程存储](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Microsoft：Cache-Aside 模式与一致性边界](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)
- [RocketMQ 5.0：Topic 与消息类型](https://rocketmq.apache.org/docs/domainModel/02topic/)
- [MySQL 8.4：复合索引](https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html)
- [Hugging Face PEFT：LoRA 权重增量](https://github.com/huggingface/peft/blob/main/docs/source/package_reference/lora.md)
- [Anthropic：Agent 评测中的任务、轨迹与环境结果](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)
- [Qwen3-Embedding 官方模型清单](https://github.com/QwenLM/Qwen3-Embedding)
- [OpenAI：text-embedding-3-small](https://developers.openai.com/api/docs/models/text-embedding-3-small)
