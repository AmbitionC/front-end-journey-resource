问题选自作者自述的字节一面记录。以下短答用于备面讲解，不代表作者当场作答。原记录标注10.10，未明确岗位与面试年份。原帖图片未核验，本文仅选录已见文字题；未披露的Agent场景深挖不补写。

<details data-binding-status="pending_semantic_verification">
<summary>（1）关于 Agent 的场景题深挖（详细题面未记录）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文只记录这一组场景题，没有场景、目标或具体追问，不补猜题。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（2）线程池优化之前，应看什么指标再调整配置？</summary>
</details>

区分排队与执行耗时，观察p95/p99、活跃线程、队列长度、拒绝、CPU、锁竞争和下游连接容量。固定负载后分步调整核心数、最大数和有界队列，解释代价；无界队列下把最大线程数调高，通常不能解决持续排队。

<details data-binding-status="pending_semantic_verification">
<summary>（3）说一下你们的链路，怎么保证一致性？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先说实际链路与一致性契约：权威数据、事务边界、异步消息及失败处理。以事务发件箱或状态版本为例，确认每个操作的幂等、未知结果对账和修复条件；原帖没有具体链路，不能宣称使用某方案。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（4）Redis 主从切换导致锁丢失，Redlock 就能消除问题吗？</summary>
</details>

异步复制下主节点写锁后宕机可能让新主再次授锁。Redis锁是租约，续期或多数派锁也不能自动阻止过期持有者晚写。权威资源端需版本/CAS或可验证的fencing来拒绝陈旧操作；业务幂等键另用于同一业务操作去重。应按故障模型和一致性要求选型，不能把锁库API当端到端正确性证明。

<details data-binding-status="pending_semantic_verification">
<summary>（5）其他八股：有没有布置异地多活、数据库用过哪些等？（仅记大概）</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实说明真实部署及使用过的数据库。异地多活需要明确站点、冲突与数据一致性、流量切换和演练；原文没有详细追问，不推断系统方案。</p>

<details data-knowledge-key="algorithm-backtracking">
<summary>（6）用给定数字构造不超过上界的最大数，怎样先明确题目条件？</summary>
</details>

先确认数字能否重复使用、0和前导零、可用位数和无解表示；原文明确允许等于上界。允许重复的常见版本可从高位选择不超过上界当前位的最大可用数字，走不通时回退并将后缀填到最大；但原帖没给其他完整约束，不提供声称适配所有版本的代码或复杂度。


候选人反问：面试是否有提升的地方？具体反馈未公开。
