### 小红书产品工程师 Agent 一面：线程池与幻觉控制

公司为小红书，原记录标题标注产品工程师、Agent 开发、一面；没有明确面试日期或部门。按原帖算法、实习追问及八股公开子问题记录；以下短答为编辑教学补充，未知实际技术栈/结果不猜。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）算法｜N台阶，每次走3/5/7，上一步7时下一步只能3，走法数？N=2答案0。</summary>
<p>关联知识点待核实。</p>
</details>

按原题：每次走3/5/7步，若上一步是7且仍要继续，则下一步只能3，精确到N。设 dp[i][0/1] 表示到i且上一步非7/是7的走法数，起点dp[0][0]=1；从状态0可转3、5、7，从1仅走3，终点两状态相加（若另要求最后一步不能7，需改终止条件）。

```python
def ways(n):
    if n < 0:
        return 0
    dp = [[0, 0] for _ in range(n+1)]
    dp[0][0] = 1
    for i in range(n+1):
        for last7 in (0, 1):
            for step in ((3,) if last7 else (3,5,7)):
                if i + step <= n:
                    dp[i+step][int(step==7)] += dp[i][last7]
    return sum(dp[n])
```

时间、空间O(N)，N=2为0，N=7为1，N=10时3+7、7+3、5+5共3；允许N=0的空走法作为教学边界。

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习｜团队业务背景，参与哪一环节？</summary>
<p>关联知识点待核实。</p>
</details>

按真实业务、本人职责与证据回答。

<details data-binding-status="pending_semantic_verification">
<summary>（3）实习｜分布式缓存和锁怎样设计、作用？</summary>
<p>关联知识点待核实。</p>
</details>

缓存按允许陈旧时间及权威数据设计失效/回源；锁基于唯一owner、租期及原子释放，关键写需fencing/事务或业务幂等，不能以缓存锁承诺跨服务强一致。

<details data-knowledge-key="java-thread-pool">
<summary>（4）实习｜异步转存线程池怎样设计？</summary>
</details>

先确定任务是计算、阻塞 I/O 还是混合负载，测量服务时间、到达率和下游容量。以 ThreadPoolExecutor 为例，把核心数、最大数、队列、空闲回收、线程工厂与拒绝策略一起设计；任务被接纳不等于已经完成，无界排队也不能解决持续过载。

在正常运行的简化接纳路径中，先在核心数内创建线程，之后优先入队，队列无法接纳时才尝试扩容到最大数，仍不能接纳就按策略拒绝。无界队列通常让最大线程数难以发挥扩容作用；真实实现还复核并发关闭等状态。[JDK 21：ThreadPoolExecutor](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)。

教学例子：转存对象先持久化为带任务 ID 的待办，再用有界线程池执行，并记录成功、失败或结果未知。提交被拒绝时应明确延后或失败，不能先向用户返回“转存完成”；请求超时后也应先查任务状态，避免重复写。监测排队等待、执行耗时、拒绝率、CPU 和下游错误，再按同一负载调整参数。这个方案是编辑示例，不是原项目架构。

知识导航：[Java 线程池参数、排队与拒绝](../../../knowledge/backend/java/java-thread-pool.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）实习｜Agent参与部分及踩坑？</summary>
<p>关联知识点待核实。</p>
</details>

据真实工作、工具/状态权限、失败轨迹、修复与回归答，不补项目。

<details data-binding-status="pending_semantic_verification">
<summary>（6）八股｜大模型的自注意力机制？</summary>
<p>关联知识点待核实。</p>
</details>

Q/K点积缩放并mask/Softmax形成权重聚合V，多头组合表示；标准注意力全量交互成本随长度平方增长，权重不是完整因果解释。

<details data-binding-status="pending_semantic_verification">
<summary>（7）八股｜LLM与传统NLP区别以及训练过程？</summary>
<p>关联知识点待核实。</p>
</details>

传统NLP涵盖规则、统计、监督模型及深度模型；LLM通常大规模预训练获得通用表示/生成能力，再按任务用SFT/偏好或其他后训练适配。训练目标、输入模板和部署/评测依模型版本，非二者完全对立。

<details data-knowledge-key="llm-capability-boundaries">
<summary>（8）八股｜如何防止大模型幻觉？</summary>
</details>

先区分缺少证据、检索漏召回、证据误读与无依据推断，再分别改进数据、检索、提示与结果校验。可验证事实交给可信来源或确定性工具，缺证据时保留未知或拒答；RAG、长上下文和模型自报置信度都不能保证零幻觉。

教学例子：产品资料没有保修期限时，模型不能凭同类产品补一个数字。检索应在用户权限内保留文档版本和原文引用，回答再检查数字、单位与引用是否真的支持结论；未命中就说明信息缺失。格式正确的 JSON 也可能装着编造事实。

改进后在冻结样本上分别检查有答案、无答案、冲突资料、过期信息和诱导输入，人工复核关键事实与拒答，报告错误类型和失败样本。降低一次错误不代表整个任务集已可靠；需要同时观察答案质量、覆盖率、延迟与成本。这些验收步骤是教学展开，并非原帖记录的额外面试追问。

知识导航：[大模型能力与事实边界](../../../knowledge/llm/basics/llm-capability-boundaries.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）八股｜线程池核心参数及设置经验？</summary>
<p>关联知识点待核实。</p>
</details>

核心/最大线程、任务队列、keepAlive、拒绝策略、线程工厂；根据CPU/I/O、实际负载、下游限制和内存设有界容量，压测队列等待、任务成功、P95及拒绝。

## 其他环节

候选人自述次日未通过及个人体验，不将主观KPI解释当事实。

