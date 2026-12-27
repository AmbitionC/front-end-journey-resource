## 面试记录与题序

8 月 26 日，淘天 AI 应用研发一面。原记录按时段写，未逐题编号。页面第 1、2 题对应约 30 分钟的自我介绍和项目交流，第 3、4 题是约 5 分钟的业务题，第 5、6 题是约 30 分钟的 AI Coding 环节。短答为编辑整理，供练习参考。

## 自我介绍和项目交流

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍，再介绍一下项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从自己的技术方向讲到一个具体项目，先说用户要解决什么问题，再说明我负责哪一段。拿一条真实请求走一遍，讲清我改了什么、怎样验证，团队做的部分单独交代。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（2）华为项目中追问了模型调优和 RAG（具体问法未记录）。</summary>
</details>
<p>拿一个答错的例子，先检查正确材料有没有被召回，关键句有没有送进模型。材料齐了还答错，再固定这批材料，对比改提示词和调模型参数各自的效果。最后在没参与调优的样本上核对答案和引用，把收益对到具体改动。整个 RAG 链路还要依次检查数据清洗、切块、索引、召回、重排和上下文组装；分别测召回命中、回答正确性、延迟和成本。</p>

延伸阅读：[RAG 检索增强生成全流程](../../../knowledge/llm/rag/rag-pipeline.md)、[RAG 评测体系](../../../knowledge/llm/rag/rag-evaluation.md)。

## 限流与销量排行

<details data-knowledge-key="rate-limit-circuit">
<summary>（3）某个 URL 一秒内涌入大量请求，但只能处理 100 个，选什么数据结构？</summary>
</details>
<p>100 指一秒内最多放行的数量，还是同时处理的数量？要限制任意一秒，就按 URL 用队列存放行时间，移除已满一秒的记录，不足 100 条才放行入队。清理、判断和入队要原子执行，多实例共享配额。若限制在途并发，就用 100 个许可的信号量。若允许受控突发，也可考虑令牌桶；它不同于严格的任意一秒上限，不能直接替代上述滑动时间窗。</p>

延伸阅读：[AI 系统限流与并发控制](../../../knowledge/llm/production/ai-rate-limiting.md)。

<details data-knowledge-key="algorithm-heap">
<summary>（4）要实时维护商品销量 Top 10，适合用什么数据结构？</summary>
</details>
<p>销量只增时，可以用哈希表汇总销量，再用带位置索引的小顶堆保留前十。榜内更新后调堆，榜外商品在堆未满时直接入堆，满了就和堆顶比，排得更高才替换。如果退货会扣销量，我会用全量有序集合，方便榜外递补，同销量按约定的商品 ID 顺序排。分布式时要先约定分片方式：同一商品的销量先合并成全局值再排榜；只有按商品归属唯一分片时，才可以直接合并各片前十。</p>

延伸阅读：[堆与优先队列](../../../knowledge/cs/algorithm/algorithm-heap.md)。

## AI Coding 与工具使用

<details data-binding-status="pending_semantic_verification">
<summary>（5）写一个商品计价系统，能随时更新会员价、满减等优惠策略。</summary>
<p>关联知识点待核实。</p>
</details>
<p>会员价和满减各写成独立规则，先定计算顺序、能否叠加和舍入方式。规则可以随时发新版，但同一次计价只读一个版本，返回实付金额和逐项优惠。金额用分表示时，刚好满额、差一分和途中切换版本都要测。</p>

<details data-knowledge-key="agent-coding">
<summary>（6）平时用 AI Coding 有什么心得，遇到过哪些问题？</summary>
</details>
<p>我喜欢先写能验收的例子，再让工具小步改代码。比如计价程序即使能跑，也可能把“满额”写成“超过门槛”，用刚好达标的订单就能发现。修完我还会看代码差异，确认没顺带改变其他优惠的计算顺序。</p>

延伸阅读：[Agent Coding](../../../knowledge/llm/agent/agent-coding.md)。

## 反问业务

最后聊到团队的业务，涉及把商家平台和用户侧的需求做成 Agent 应用。
