## 实习经历与数据可靠性

这场 MiniMax 平台研发一面从实习经历问到数据可靠性和 Agent 改进，最后是 Go 调度、手写题和业务反问。短答是练习思路，原记录没有展开现场回答。

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请做个自我介绍。</summary>
</details>
<p>用一段和平台研发最相关的经历开场，说清当时服务谁、自己负责什么，再挑一个需要权衡的工程问题。讲到自己做了哪一步，就可以自然接到项目细节。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（2）在蚂蚁实习时做了哪些工作？从头到尾的链路是什么？</summary>
</details>
<p>可以选一条实际处理过的请求，沿着入口、处理、落库和结果交付讲清每一步。再指出哪段是自己改的、依赖哪些上下游，用当时的测试或运行记录说明怎么验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）Codex 如何采集，怎么确保数据不丢失？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认采集的对象、数据从哪来，以及哪一步算接收成功。如果来源能重放，可以给每条记录稳定标识，先持久化再推进读取位置。重启后从最后确认的位置继续，重复记录按标识去重，缺口靠对账发现。</p>

<details data-knowledge-key="async-job-queue">
<summary>（4）在消息队列场景里，除了已经提出的几种方案，还有更好的办法防止数据丢失吗？</summary>
</details>
<p>已有方案没列出来，我会先问它们分别覆盖了哪一段故障。生产端可以把待发记录和业务更新一起提交，检查投递确认和队列持久化，消费端在业务结果落库后再确认。重投要能去重，长时间没完成的记录还得能对账补发。</p>

## Agent 的改进与反馈

<details data-knowledge-key="agent-feedback-loop">
<summary>（5）你们探索的 Agent 进化是怎么做的？讲一下全过程。</summary>
</details>
<p>先把失败任务复现出来，找出问题发生在哪一步。比如两个工具总被混用，可以只调整工具描述，再让同一批用例跑一遍，检查选对工具的比例和最终结果。通过回归后小范围试用，效果变差就退回旧版。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（6）怎么利用 Agent 收到的用户反馈，怎么判断它起了作用？</summary>
</details>
<p>先把反馈和当时的任务、版本、执行结果对上，抽样核实用户究竟在纠正什么。把确认的问题变成测试用例，再用独立样本比较两个版本的任务成功率和返工率。还得看没主动评分的用户，避免只听到少数人的意见。</p>

## Go 调度、手写题和反问

<details data-knowledge-key="go-gmp-scheduling">
<summary>（7）讲讲 Go 的 GMP 调度模型。</summary>
</details>
<p>G 是 goroutine，M 是系统线程，P 管理执行用户 Go 代码所需的资源。M 拿到 P 后，可以从本地或全局队列取就绪的 G，也能从其他 P 偷取工作。遇到阻塞系统调用时，运行时可以把 P 交给别的 M 继续调度。</p>

<details data-knowledge-key="algorithm-linked-list">
<summary>（8）手写 LRU 缓存。</summary>
</details>
<p>先确认容量怎么算、没命中时返回什么。按条数限制的常见做法是用哈希表找节点，双向链表记录使用顺序。读命中或更新就移到表头，插入后超过容量就删掉表尾的数据节点和对应的哈希记录，两种操作平均都能做到 O(1)。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（9）候选人反问业务，具体问法未记录。</summary>
</details>
<p>练习时可以问“平台现在主要服务哪些业务团队？这个岗位刚加入时，最需要解决哪一类问题？”</p>
