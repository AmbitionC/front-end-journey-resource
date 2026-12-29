### 飞猪秋招一面：并发任务调度与 Agent 故障定位

原帖标题自述为飞猪秋招一面，并带有阿里标签；具体岗位、部门与面试日期未披露。

面试经历与轮次来自候选人自述，未独立认证。本文记录公开原帖18组提问，短答和教学例子由编辑补充，不代表候选人现场回答或企业标准答案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用真实方向、代表经历、个人职责和岗位动机，原帖没有实际自我介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）模型上下文长度受限，如何管理上下文？</summary>
<p>关联知识点待核实。</p>
</details>

先分配系统约束、工具证据、当前任务和输出预算；按相关性与有效版本选择历史，摘要需保关键决定、来源和未完成副作用，外部状态作为权威。

<details data-binding-status="pending_semantic_verification">
<summary>（3）KV cache 是什么，什么场景使用？</summary>
<p>关联知识点待核实。</p>
</details>

自回归推理保存先前 token 各层的 Key/Value，生成下一个 token 时复用而无需重算前缀 K/V；仍需计算新 token 与已有键的 Attention，缓存占用随序列与并发增长。

<details data-binding-status="pending_semantic_verification">
<summary>（4）超过上下文窗口时，截断、压缩、滑动窗口各牺牲什么？</summary>
<p>关联知识点待核实。</p>
</details>

截断可能丢前后关键约束；压缩以细节和精确性换长度，必须核验事实；滑窗偏重近期历史，可能失去长程依赖。结合任务、来源、预算、失败回放选择。

<details data-binding-status="pending_semantic_verification">
<summary>（5）在小红书主要做了什么？</summary>
<p>关联知识点待核实。</p>
</details>

只按本人实际业务、职责、实现和验证说明，原文未披露具体工作。

<details data-binding-status="pending_semantic_verification">
<summary>（6）DB 状态机 + CAS，CAS 原理、ABA 问题及解决方案？</summary>
<p>关联知识点待核实。</p>
</details>

CAS 比较当前值与期望值，匹配才原子更新；A→B→A 会让只比值的操作误判未变化。附加单调版本或标记，数据库用 WHERE id=? AND version=? 检查版本并在同一原子更新递增，确认影响行数。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Java 线程有哪几种状态？</summary>
<p>关联知识点待核实。</p>
</details>

Thread.State 六种：NEW、RUNNABLE、BLOCKED（等待监视器锁）、WAITING、TIMED_WAITING、TERMINATED；RUNNABLE 包括可运行或正在运行，不直接等同 OS 调度状态。

<details data-binding-status="pending_semantic_verification">
<summary>（8）线程池核心参数怎么配，IO/CPU 密集型有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

说明 core/max、keepAlive、workQueue、拒绝策略、线程工厂，容量依据 CPU、等待/计算比例、内存及下游限流实测；有界队列和并发限制防过载，CPU型通常接近核数，I/O型可更高但非固定公式。

<details data-knowledge-key="agent-parallel-tools">
<summary>（9）工单分析 Skill 怎样设计并发子任务调度，有哪些坑？</summary>
</details>

<p>先按数据依赖与共享副作用拆任务，输入已固定且互不冲突的分支才并行。设置有界并发、队列和整体及单任务截止时间，并让父任务收口子任务状态。汇合时校验任务ID、输入版本、状态与证据，预先约定必需分支失败和部分成功策略。重点检查竞态、迟到结果、遗漏取消与盲目重试；同时发出请求不会自动提供取消和重复安全。</p>

<p>教学例子（非原项目实现）：读取两份独立日志可以并行，故障结论要等待必需证据齐全；其中一份超时就按预定策略失败或标明缺口，不能把已返回的一份当成整个排查已经完成。</p>

技术核对：[Python：任务组与取消](https://docs.python.org/3/library/asyncio-task.html#task-groups)、[LangGraph：执行与更新屏障](https://docs.langchain.com/oss/python/langgraph/pregel)。

知识导航：[并行工具调用与依赖调度](../../../knowledge/llm/agent/agent-parallel-tools.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）工单分析 Skill 有真实解决线上问题吗？</summary>
<p>关联知识点待核实。</p>
</details>

按真实事件、影响、证据、本人动作和复盘回答；没有上线证据应明确仅离线验证。

<details data-binding-status="pending_semantic_verification">
<summary>（11）如果有人质疑 Skill 结论失真，怎么排查？</summary>
<p>关联知识点待核实。</p>
</details>

冻结源证据、模型/技能/工具版本和执行轨迹，分源错、检索缺、参数错、生成误判及输出校验；抽样人工或确定性复算后隔离重放，不用模型自评替代事实。

<details data-binding-status="pending_semantic_verification">
<summary>（12）考虑拆分 Skill 吗，哪些问题应该工程化，哪些由模型解决？</summary>
<p>关联知识点待核实。</p>
</details>

可确定、权限、契约、去重和业务不变量由工程执行；开放语义、证据归纳可由模型提出候选，结果可校验且失败有降级。按职责、复用和依赖拆分，不按提示词长度决定。

<details data-binding-status="pending_semantic_verification">
<summary>（13）老年代持续90%、频繁 Full GC、CPU 满，先止血还是定位？</summary>
<p>关联知识点待核实。</p>
</details>

先看影响与SLO、分代/GC日志、暂停及分配速率、CPU线程栈与对象保留趋势；高影响先安全限流、降级或回退，同时保存诊断证据，再在低风险环境重现、分析 retained heap 与泄漏。不同GC实现下指标含义不同，不直接调大堆或重启代替诊断。

<details data-knowledge-key="agent-debugging">
<summary>（14）入驻 Agent 填错商户资料并提交，如何定位？</summary>
</details>

<p>先控制后续错误提交并保全脱敏证据，明确哪个字段偏离了正确来源。冻结输入、提示词、模型与工具版本、状态和最终提交数据，用关联ID串起取数、生成、字段映射、校验、提交与落库，查找最早偏离证据的环节。分别验证模型、工具契约、陈旧或并发状态和下游写入等假设；日志时间或模型自报不能单独定责。在隔离环境用工具桩或受控结果重放，避免再次真实提交，最小修复后回归；证据不足时保留未知。</p>

<p>教学例子（非原项目故障）：同一字段的模型结果为A、发出的提交参数却为B，先检查两者之间的字段映射和状态读取，再核对后台最终写入。模型调用成功或商户投诉都不能单独证明错误由模型造成。</p>

技术核对：[W3C：跨组件追踪上下文](https://www.w3.org/TR/trace-context/)、[NIST：测量任务与方法局限](https://www.nist.gov/si-measurement-and-evaluation)。

知识导航：[Agent 调试方法与失败复现](../../../knowledge/llm/production/agent-debugging.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）缓存击穿、雪崩、穿透及应对？</summary>
<p>关联知识点待核实。</p>
</details>

击穿为单热点失效，可单飞/锁重建；雪崩为大批失效或不可用，分散TTL、限流降级及回源保护；穿透为长期无有效数据的查询，输入校验、短TTL空值或 Bloom filter，注意误判和权限隔离。

<details data-binding-status="pending_semantic_verification">
<summary>（16）Redis 分布式锁有哪些坑，如何避免？</summary>
<p>关联知识点待核实。</p>
</details>

随机唯一持有者标识 SET NX PX，释放/续约原子校验持有者；租期耗尽、网络分区和主从故障可能令旧执行者继续，关键资源写端须验证递增 fencing token 或业务事务/幂等条件。

<details data-binding-status="pending_semantic_verification">
<summary>（17）设计规范驱动 CLI/SDK 生成平台（OpenAI、Arazzo，多语言，不覆盖手写代码、多人协作）。</summary>
<p>关联知识点待核实。</p>
</details>

原题写 OpenAI，不假定为 OpenAPI；分别定义真实输入适配器。Arazzo描述 API 调用组成的工作流，解析/校验后转统一IR，分语言后端、模板与确定性生成；生成区与手写扩展分离，旧生成器版本/输入锁定，差异及冲突由CI、审阅、合并规则处理，不直接覆盖用户文件。

<details data-binding-status="pending_semantic_verification">
<summary>（18）平时用哪个 AI 工具多，Codex 对比其他工具优势？</summary>
<p>关联知识点待核实。</p>
</details>

用实际版本与相同仓库任务，比较理解、改动、测试、恢复、权限和总成本；说明自己实际使用的能力及失败例，不把品牌或宣传当全面优势。

## 其他环节

原帖自述当晚挂。

