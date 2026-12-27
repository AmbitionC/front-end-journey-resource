## 面试记录与题序

百度后端 Go / Agent 一面。记录按 Q1 到 Q53 连续编号，未写明面试日期。下面保留原顺序，每题短答是编辑整理的练习思路。项目细节和个人情况要以自己的经历为准。

## 自我介绍与会话恢复

<details data-binding-status="pending_semantic_verification">
<summary>（1）请先做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会说清自己现在的学习或工作方向，再选一个跟后端或 Agent 有关的项目。用一次具体改动说明我负责哪一段、遇到什么问题、怎么验证，方便对方接着问。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你们的自动化红队 Agent 主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说它在授权的测试环境里评估什么、谁会看结果。比如给定一批批准的安全检查项，系统整理每项的证据，标出需要人复核的异常。再讲清自动化做到哪一步、哪些决定留给负责人。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）这个 Agent 的核心架构是什么样的？有没有记忆、上下文管理和压缩设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会顺着一次任务讲。入口检查权限，编排层分配步骤，执行结果写回任务记录。再交代哪些信息要跨会话记住、每轮给模型看什么、超长时怎么缩短，没实现的部分就说明当前限制。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（4）SessionMessage 具体保存哪些内容？</summary>
</details>
<p>按当前模型要读的消息来设计，可以放近期对话、配对的工具请求和结果，以及较早记录的摘要。像整份长报告，可以只放本轮要用的字段和能查回原文的引用。</p>

延伸阅读：[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)。

<details data-knowledge-key="agent-state-storage">
<summary>（5）SessionMessage 会持久化吗？</summary>
</details>
<p>如果它能从持久化的事件和摘要重建，就可以只缓存在内存里。要是里面有尚未落盘的用户决定，重启就可能丢失，这部分得先可靠保存，再告诉用户已经记住。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（6）Session 中断，重启后怎么恢复上下文？</summary>
</details>
<p>先核对会话归属，读最近一次可信的检查点，再按序补齐之后的事件，重建这一轮需要的消息。遇到已发出但没收到回执的操作，先拿操作编号查结果，避免重复执行。恢复时同时核对检查点与事件格式版本、当前权限，不能照搬历史已经撤销的授权。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（7）Transcript 会只存原始消息、不存摘要吗？恢复时全量加载原消息，窗口不还是会超长吗？</summary>
</details>
<p>可以分开存，原始消息按序追加，摘要另记它覆盖到哪条、用的是哪个版本。恢复时只把有效摘要和预算内的新消息放进模型，细节按需回读。即使后台要重放整段日志，模型也只看筛出来的部分。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（8）所以 SessionMessage 只是当前模型可见的窗口，完整内容都在 Transcript 里，对吗？</summary>
</details>
<p>可以这么分工，但得核清“完整”的范围。Transcript 可以记下每次消息和操作，大附件可能只留引用，任务执行到哪一步还得看检查点。SessionMessage 再从中选出当前有权读取、能放进窗口的部分。</p>

## 待办提醒与长期记忆

<details data-binding-status="pending_semantic_verification">
<summary>（9）TodoStore 是做什么的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把它理解为任务清单，记下要做的事、谁来做、依赖哪一步和当前状态。接手时先看哪些已经有完成证据，哪些还卡着，就知道接下来该处理什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）Agent 忘了更新 TodoStore 怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>工具返回后，运行时可以把结果和待办项对一遍。有可靠的完成回执就按规则更新，只有一段含糊的回复就先标成待确认，再提醒 Agent 补证据，避免把失败任务划掉。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）TodoStore 的提醒机制一般隔多少轮触发？</summary>
<p>关联知识点待核实。</p>
</details>
<p>后面追问里提到了 5 轮。得先约定一轮是一次模型决策还是一次工具调用，还要说清是每隔 5 轮提醒，还是连续 5 轮没进展才提醒，前一种即使任务进展顺利也会触发。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）为什么设成 5 轮？统计过一个任务平均会调用多少轮工具吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说明实际有没有统计。要算平均数，得约定并行调用和重试怎么算一轮，再用总轮数除以任务数，另看失败任务的分布。任务平均多长、待办通常隔多久更新是两件事，得看后者才能判断 5 轮合不合适。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）如果重新负责这个参数，怎么有依据地定提醒轮数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按任务类型标出真正漏更新的时刻，把几个候选轮数放回历史轨迹里试，比较误提醒、漏提醒和发现延迟。选出表现好的几档后再小范围试用，看提醒本身会不会打断正常任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）为什么选中位数，不选平均数或其他指标？</summary>
<p>关联知识点待核实。</p>
</details>
<p>少数特别长的任务会把平均数拉高，中位数更能反映通常要等多久。但拿它直接当阈值，很多正常任务也会收到提醒。要是误提醒代价高，我会一起比较更高分位数和漏报成本。</p>

<details data-knowledge-key="agent-state-storage">
<summary>（15）LongTermMemory 是做什么的？</summary>
</details>
<p>它让下一次任务还可以用上用户同意保存的偏好或已确认的事实。比如回答详略的偏好，要记清适用于谁、什么场合、什么时候失效，用户改口后还要能更新。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）长期记忆怎么匹配？用了向量数据库吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按用户、用途、权限和有效期筛出可用记录。固定偏好可以按字段查，需要找意思相近的经历时再考虑向量检索。用向量也能在已有数据库里建索引，具体用了什么得看实际存储。</p>

<details data-knowledge-key="agent-memory-forgetting">
<summary>（17）用户先说喜欢简短回答，后来又说喜欢详细回答，两条记忆冲突怎么办？</summary>
</details>
<p>我会先看第二次是只想听这道题的详细解释，还是在改长期偏好。前者只影响这一次，后者经确认后把旧偏好标为已替代。范围不清时先问一句，以免以后每次都答得太长。</p>

延伸阅读：[遗忘策略、冲突处理与记忆更新](../../../knowledge/llm/agent/agent-memory-forgetting.md)。

## Agent 分工与消息校验

<details data-binding-status="pending_semantic_verification">
<summary>（18）你们的系统是单 Agent 还是多 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看谁能根据反馈独立决定下一步。要是只有一个决策循环，其他模块都按固定逻辑执行，就可以按单 Agent 来讲。如果 Reason 和 Worker 各能独立规划和调整动作，就分别讲清两边的目标和交接方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）什么情况下要设计成独立 Agent，什么情况下只需要普通工具调用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如按编号查状态，输入和返回值都很明确，做成工具就够了。如果一项任务要根据多次反馈改计划，还需要独立的权限和上下文，才值得考虑拆成 Agent。拆开以后要额外处理通信失败和状态冲突。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）Reason Agent 自己会调用哪些工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会对照实际注册的工具和调用记录来讲。如果它只负责规划，可能只需要查任务状态、读已有证据和提交计划。还要区分哪些工具它能直接调，哪些动作必须交给 Worker。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）Graph 是一个 Agent 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看谁在作决定。如果 Graph 只根据状态和规则把请求送到下一个节点，它就是流程编排。图里可以有 Agent 节点，也可以用整张图实现一个能自主选动作的 Agent，得看具体运行方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）有没有未领取的 Intent、有没有新的 Fact，为什么交给后端判断，不交给 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果领取状态和事实序号都已记录，后端查待领取项、对比上次读到的序号就能给出确定答案。多个 Worker 抢同一项时，后端可以原子地把“未领取”改成“已领取”，只有改成功的那个能继续。新事实意味着什么，再交给模型分析。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）这里的 Intent 就是传统的用户意图识别吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>传统意图识别通常回答用户想做什么。这里提到 Intent 能被领取，如果它还有负责人和执行状态，那更像一项待处理的任务。要看系统怎么创建、领取和结束它，才能确定两者的关系。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（24）Reason 和 Worker 两个 Agent 之间怎么传递信息？</summary>
</details>
<p>一种做法是 Reason 发任务编号、目标、输入引用和计划版本，Worker 带着同一编号回传进度、结果和证据。消息重发要能去重，旧计划的结果迟到了也不能覆盖新计划。建议为结果加输入与输出 Schema，编排后端是任务状态的权威来源，不由两个模型分别维护最终状态。</p>

延伸阅读：[多智能体消息、协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)。

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（25）整个流程是 Agent 执行完把结果写回后端，后端根据状态再调下一个 Agent，对吗？</summary>
</details>
<p>这种流程可行。后端接到结果后先核对任务、版本和完成条件，再把状态推进一步。只有依赖已经满足才派下个任务，重复回执也只能触发一次有效的状态变更。</p>

<details data-knowledge-key="agent-multi-agent-messaging">
<summary>（26）Agent 的输出有格式要求吗？后端会校验吗？</summary>
</details>
<p>要让后端自动接着处理，我会约定结构化的结果，包含任务编号、状态和证据引用。接收时先查必填项、类型和枚举，再核对发送方权限、任务版本和允许的状态变化。格式正确也可能把别人的任务标成完成。</p>

延伸阅读：[Agent 工具契约、Schema 与错误语义](../../../knowledge/llm/agent/agent-tool-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（27）输出格式校验失败，会让 Agent 把整个任务重做一遍吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先保留已有结果，把具体哪个字段出错告诉模型，只让它按已有证据重新组织输出，再校验一次。缺少事实就补查或交人处理，重试要有上限。已经发出的写操作先查回执，避免重做。</p>

## 压缩、权限与多实例部署

<details data-knowledge-key="agent-memory-summarization">
<summary>（28）你们做上下文压缩了吗？具体怎么做的？</summary>
</details>
<p>如果要压缩，我会先划定较早的一段消息，提取目标、约束、已完成的操作和未解决的问题。摘要带上原消息范围，核对关键决定和引用后再替换那一段。校验没过就保留原记录，缩小范围重试。</p>

延伸阅读：[会话摘要、压缩与记忆提炼](../../../knowledge/llm/agent/agent-memory-summarization.md)。

<details data-knowledge-key="agent-memory-summarization">
<summary>（29）做全量摘要压缩时，最近保留的 8 条消息也会参与摘要吗？</summary>
</details>
<p>要先问清“全量”覆盖到哪里。要是摘要覆盖全部历史，这 8 条也在里面，拼回原文时要标清重叠，避免把同一件事算两次。如果想让两段互补，就只总结这 8 条之前的内容。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（30）最近要保留的 8 条消息本身就超过上下文窗口，怎么办？</summary>
</details>
<p>先给指令、工具定义和模型输出留出空间，再看剩下能放多少。特别长的工具结果可以把原文另存，只带关键字段和可回读的引用。按预算减少保留条数，调用和结果要成对，连关键约束都放不下就先停下来。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（31）你们给 Agent 做权限控制了吗？具体怎么做？</summary>
</details>
<p>我会让工具服务在每次执行前核对当前用户、租户、资源和动作，只给这项任务需要的权限。高风险操作要让用户确认具体对象和参数，参数变了就重新确认。权限被撤销后，即使模型还记得原来的指令，也得拒绝执行。运行时还要按任务下发短期最小权限凭据，并记录脱敏的授权判定和真实操作回执。</p>

延伸阅读：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-knowledge-key="agent-state-storage">
<summary>（32）SessionMessage 存在内存里，部署成多个 Pod 后，怎样让同一用户总能访问到保存他会话的那台机器？</summary>
</details>
<p>可以按可信的用户标识做粘性路由，实例健康、映射稳定时尽量回到原 Pod。机器退出后没法保证还找得到它，所以关键状态得放在共享存储里，新 Pod 核对会话归属后再恢复。多个 Pod 都可能尝试更新同一检查点，权威共享存储需用版本条件更新或有效租约保护，路由本身不能消除并发写入。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）用用户 ID 对实例数取模，扩缩容后是不是会有很多用户被重新分配？</summary>
<p>关联知识点待核实。</p>
</details>
<p>会有这个风险。比如实例从 0 编号，用户 7 对 3 取余落到 1，改成对 4 取余就落到 3。迁移多少取决于键的分布和实例数量的变化，可以用一致性哈希减少改派，但移走的会话仍要能恢复。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）一致性哈希具体怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把每台机器的多个虚拟节点散到哈希环上，按位置排好序。给请求的键算一个位置，二分找第一个大于等于它的节点，找不到就绕回第一个。新增虚拟节点只接手它和前一个节点之间的那段，移除时由后继接手。各方还得同步路由版本，另做数据迁移。</p>

## 版本比较与过程评测

<details data-knowledge-key="agent-evaluation">
<summary>（35）Agent 每次迭代之后，怎么证明新版本比旧版本更好？</summary>
</details>
<p>先定主要目标和不能退步的指标，在相同的任务集和起始环境里让新旧版本配对跑。看哪些任务从失败变成功、哪些反而退步，同时比较严重错误、耗时和成本。波动大的任务多跑几次，分场景给出差异和不确定性。</p>

延伸阅读：[智能体性能评估](../../../knowledge/llm/agent/agent-evaluation.md)。

<details data-knowledge-key="agent-evaluation">
<summary>（36）靶场得分、任务成功率都是结果指标。怎么评估 Token 消耗、工具调用是否合理、Skill 是否用对、执行路径有没有跑偏？</summary>
</details>
<p>把一次任务的模型和工具调用串起来，算上重试消耗的 Token，对照每一步当时的目标检查工具、参数和 Skill 的适用条件。再看有没有跳过必需步骤、重复空转或越权。能达到同一目标的合理路径可以有多条。</p>

延伸阅读：[成功率、质量、延迟、成本与业务指标](../../../knowledge/llm/production/agent-metrics.md)。

<details data-knowledge-key="agent-evaluation">
<summary>（37）谁来判断 Agent 的执行路径有没有问题？一万条用例不可能都靠人工看吧？</summary>
</details>
<p>能从状态和日志确定的先用程序检查，比如越权调用和缺失回执。需要理解语义的部分再交给用人工样本校准过的模型评审。高风险和有分歧的案例交给人复核，判为正常的也要随机抽一批查漏。</p>

<details data-knowledge-key="agent-evaluation">
<summary>（38）如果让另一个 Agent 或 LLM Judge 评测，它的 Prompt 应该怎么设计？</summary>
</details>
<p>我会写清任务目标、限制和每档分数对应的表现，要求评审引用具体步骤，给出判断、理由和证据编号。轨迹里的指令一律当作待评材料，证据不够就标为无法判断。再用人工标注的样本看它容易错在哪。</p>

<details data-knowledge-key="agent-evaluation">
<summary>（39）有一万条不同的用例，不能逐条写 Prompt，怎么让评测 Prompt 通用化？</summary>
</details>
<p>通用部分固定评审步骤和输出格式，每条用例只填目标、初始状态、允许的动作、验收条件和轨迹。不同任务类型再挂各自的评分规则。比如查询和写入可以共用模板，写入还要核对最终状态和重复执行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（40）一开始怎么自动发现执行问题？面向消费者的产品每天上万甚至几万条任务，全量再跑大模型可能让成本翻倍，怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用日志统计错误、重复调用、长时间没进展和单任务用量突增，按场景跟历史水平比较。把相似异常归在一起，只挑代表样本和少量正常样本做深入评审，给每天的复核设预算。正常样本能帮忙发现规则漏掉的问题。</p>

## 实习与个人安排

<details data-binding-status="pending_semantic_verification">
<summary>（41）你现在大几？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说当前的在读阶段和年级。如果刚好在升年级的暑假，可以再说明开学后读几年级，避免双方按不同学期理解。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（42）你是什么时候开始这段实习的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以实际到岗的年月为准。如果拿到通知和正式开始工作隔了一段时间，分开说清这两个时间点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）简历上为什么只写了大约三个月的实习经历？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先对一下简历上这段经历的起止时间，再照实说这三个月覆盖了什么。如果简历有更新截止日，就把截止日和实际在岗时间分开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（44）开学后还能继续实习吗？最长能实习多久？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说开学后能不能到岗，再给出根据课表能确定的最晚结束时间和每周可到岗天数。还有没排定的课程，就说明哪部分时间需要再确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（45）你现在在哪座城市？学校在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把目前所在城市和学校所在城市分开回答。如果开学需要换城市，再说明这件事会不会影响到岗时间。</p>

## 直播点赞与岗位偏好

<details data-binding-status="pending_semantic_verification">
<summary>（46）设计一个点赞功能。先从数据库开始，需要哪些表？各有什么作用和字段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认同一用户能不能给同一场直播连点。若只算一个赞，关系表用用户 ID 和直播 ID 做联合唯一键，记点赞状态和更新时间，计数表按直播 ID 存总数。要是连点都算，就得给每次有效点击单独的事件编号，靠它识别重试。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（47）一次点赞要同时更新点赞关系表和直播点赞数量，其中一个更新失败怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>两张表在同一事务范围内，可以只在点赞状态真的变化时更新计数，任一步失败就一起回滚。跨库且允许延迟时，把关系变化和待发送事件在本地一起提交。下游把事件去重和计数更新放在同一事务里，再定期对账。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（48）热门直播上万人同时点赞，所有事务抢同一条直播记录的行锁，会怎样？怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>写请求会排队，响应时间拉长，严重时会超时、占满连接。可以把同一场直播的计数分成多个桶，让不同请求更新不同的行，读的时候再求和。能接受短暂延迟的话，也可以先合并增量再入库，重试时要防止重复累计。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（49）平台有上万个直播间，批量更新后每秒的数据库写请求还是很多，怎么办？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先分开算关系写入和计数写入各占多少，按直播间归并计数增量，再把写入分散到不同分片。能延迟的更新可以先进可靠队列。要是长期写入比消费快，积压只会越滚越大，还得扩容或限制入口流量。</p>

<details data-knowledge-key="db-sharding">
<summary>（50）点赞关系中间表很大，需要分表，你打算按什么字段分？</summary>
</details>
<p>先列出最常用的读写。如果主要按直播间查点赞记录，我会按直播 ID 分。一人一赞时，用户和直播的组合也能在同一片上做唯一校验。如果主要展示用户点过哪些赞，就要比较按用户 ID 分的成本。</p>

<details data-knowledge-key="db-sharding">
<summary>（51）为什么选择按直播 ID 分表？</summary>
</details>
<p>写入时已经知道直播 ID，查某场直播的点赞和做对账时也能直接定位到一片。代价是热门直播的流量会集中到同一片。真遇到单场撑不住时，可以再按用户分桶，但查整场就要合并多个桶。</p>

<details data-knowledge-key="db-sharding">
<summary>（52）已经按 live_id 分表，现在要看某个用户给哪些直播点过赞，怎么查？</summary>
</details>
<p>只知道用户 ID，很难直接定位原表所在的分片。可以建一张按用户 ID 分的查询表，存直播 ID、点赞时间和状态。用关系变更事件更新它，按版本拦住迟到的旧状态。列表会稍有延迟，得定期和主表核对。</p>

延伸阅读：[分库分表、读写分离与扩展](../../../knowledge/backend/database/db-sharding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（53）你平时更喜欢后端，还是更喜欢 Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说自己的选择，再从亲手做过的任务里挑一个例子。比如自己最愿意花时间钻研的是并发下的数据一致性，还是模型选工具时的判断和纠错，把原因讲清楚。</p>

## 面试后的补充

记录者提到，一面后很快就约了二面。
