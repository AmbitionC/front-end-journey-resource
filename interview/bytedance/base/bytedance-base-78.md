## 实习追问与充值风控

字节跳动后端实习一面先深挖实习，再问 JVM、MySQL 和算法。记录里有几处事后复盘，下面把它们与当时的简短回答分开。其余短答供面试练习，项目的实际规则、模型版本和费用没有披露。

<details data-binding-status="pending_semantic_verification">
<summary>（1）识别恶意充值的 Skill 怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先把要核查的交易、活动规则和可用证据列清楚。Skill 负责说明核查顺序、需要返回的证据和拿不准时交给谁复核。真正能查哪些记录、能不能处置账号，要由执行服务按权限控制。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）封号规则怎么写？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一条规则要能说清适用对象、触发条件、排除条件和处置方式。比如重复到账也可能是系统重试，得先核对交易和发放记录。证据不足时留给人工复核，规则版本也要能追溯。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）为什么会把这类充值判为恶意？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要把异常结果和用户行为分开查。先对照活动规则、支付流水与奖励记录，排除回调重试、延迟入账等系统原因，再看有没有足以支持违规判断的操作证据。光靠金额异常下不了结论。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）为什么让你排查恶意用户，不直接改充值逻辑？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里的现场解释是任务由公司安排，事后更倾向于直接改逻辑。排查可以界定已受影响的交易，改逻辑可以防止同类问题继续发生。先查清是规则漏洞还是执行出错，才能判断该改哪一步。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（5）为什么用 Agent？用代码直接判断并封号不就行了吗？</summary>
</details>
<p>规则稳定、证据可枚举时，代码更容易测试和审计。规则还在探索时，可以让 Agent 归纳疑点，用人工复核的样本比较误判和成本，稳定后再考虑改成定时任务。探索期是事后的设想，不能据此让模型直接封号。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）有没有针对误封采取措施？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录只提到人工处理申诉。要把纠错做完整，可以保留触发规则和关键证据，复核时能还原判断，确认误封就恢复权限，再把误判案例加入回归检查。</p>

## 线程池与奖励发放

<details data-knowledge-key="java-thread-pool">
<summary>（7）拆分线程池是怎么做的？</summary>
</details>
<p>先找出会互相拖慢的任务，比如把等慢接口的任务和要快速返回的短任务分开。每个池都设并发上限、有界队列和拒绝策略，再看总线程数与下游连接数撑不撑得住。拆完要对比排队时间和尾延迟。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）线程池的任务从哪里传来，走 HTTP 还是 RPC？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要沿一条请求追到真正提交任务的地方，看入口、服务回调和执行线程分别是谁。RPC 也可以跑在 HTTP 上，所以要说清调用的是哪个接口、底层用什么传输。记录没有给出实际链路。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（9）如果用 RPC，框架自己就有线程池，为什么还要业务池？</summary>
</details>
<p>先看框架在哪个执行器里跑回调。如果阻塞业务会拖慢其他请求，可以把它交给独立的有界池，给排队留出超时预算。框架已做好隔离时，再转一次队列可能只会增加等待。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（10）动态拆分里的“动态”指什么？</summary>
</details>
<p>一种是在原线程池上改并发参数，另一种是按业务分片建新池，把后续任务切过去。前者要检查参数约束，后者要明确路由、总预算和谁来回收旧池。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（11）分片后会释放线程池吗？</summary>
</details>
<p>要看池是按分片临时创建的，还是跨任务复用的。临时池可以先停止接收新提交，处理好还拿着旧引用的请求，再调用 shutdown 并等待终止。只发出关闭指令，还不能断言任务已经结束。</p>

<details data-knowledge-key="api-idempotency">
<summary>（12）充值送 token，怎么保证幂等、一致性和原子性？</summary>
</details>
<p>同一笔充值的同一种奖励用同一个业务键，在库里加唯一约束，重试时还要核对账户和金额。同库时把赠送流水和余额更新放进一个事务。跨服务则可以用本地事务写待发事件，接收端去重，超时再对账，避免把最终一致当成两边同时提交。</p>

## JEV 判题

<details data-binding-status="pending_semantic_verification">
<summary>（13）JEV 判题怎么优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 JEV 在项目里指什么，再拿一批人工核过的题目区分误判、漏判和耗时问题。固定同一测试集，一次只改一个环节，看哪些题变对、哪些原本正确的题反而出错。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）JEV 的输入和大模型的输入有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要拿两边真实的请求做对照，看题目、待判答案、参考材料和评分规则分别怎么传，哪些由服务端补齐。没有接口定义，就没法断言一边只能传文本，另一边一定要结构化字段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）判题流程是什么样的？需要接知识库吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种做法是先校验题目和答案，再按评分规则核对证据，输出判定和依据。如果题面和标准答案足够判分，可以不检索。需要外部知识时，才按指定版本取资料，找不到依据就交给人工。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）调用的是官方服务、自建部署，还是第三方服务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先查部署记录，再顺着实际请求看它发到哪里。请求如果先到内部网关，还得确认网关最终转给谁、模型实际运行在哪里。只看模型名分不清这三种方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）官方怎么收费，模型费用有多高？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先确定供应方、型号、使用日期和计费单位。如果按输入和输出分别计费，就用各自用量乘对应单价，再算上重试等额外开销。缺少价目和账单，不能报具体金额。</p>

## JVM、MySQL 与算法

<details data-knowledge-key="java-runtime-memory">
<summary>（18）JVM 运行时内存怎样划分？</summary>
</details>
<p>堆和方法区由线程共享，实例和数组逻辑上分配在堆里，运行时常量池属于方法区。每个线程有自己的程序计数器和虚拟机栈，栈帧里有局部变量和操作数栈。实现需要时还会用到本地方法栈。这里讲的是 JVM 运行时数据区，不是 Java 内存模型（JMM）；HotSpot 的元空间是方法区的一种实现，进程占用还可能包括直接内存等区域。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）JVM 的垃圾回收机制是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从活动线程栈里的引用等 GC Roots 出发，沿强引用能到达的对象要保留。对可回收空间，收集器可以清扫，也可以复制或整理存活对象来减少碎片。分代收集里常说的 Minor GC 主要针对年轻代，具体行为得看收集器。</p>

<details data-knowledge-key="mysql-index">
<summary>（20）MySQL 有哪些索引类型？</summary>
</details>
<p>先说按什么分。按约束可以说主键、唯一和普通索引，按列数有单列和联合索引。以 InnoDB 为例，聚簇索引叶页放行记录，二级索引叶页带着用于定位聚簇记录的键。按底层结构还可区分 B+ 树、哈希及倒排索引（常用于全文检索）；具体支持范围要看存储引擎。</p>

<details data-knowledge-key="mysql-index">
<summary>（21）哪些情况会导致索引失效？</summary>
</details>
<p>联合索引建在 a、b 上，只按 b 查，通常很难沿这个顺序直接定位到一小段。给索引列套函数、发生列侧类型转换，也可能妨碍普通索引查找。但优化器仍可能扫覆盖索引，或者因全表扫描更便宜而放弃索引，要看执行计划。</p>

<details data-knowledge-key="mysql-index">
<summary>（22）怎么排查慢 SQL？</summary>
</details>
<p>先拿到慢的是哪条语句、哪些参数，确认时间花在等锁、扫描、排序还是传输。再看执行计划选了什么索引，估算和实际扫描行数差多少。减字段或加索引后，要用相同数据和参数复测。</p>

<details data-knowledge-key="mysql-index">
<summary>（23）应该加什么样的索引？</summary>
</details>
<p>先按这条查询的等值条件、范围和排序需求排候选列顺序。比如按用户查最近的订单，可以试用户编号在前、下单时间在后，观察能否少扫数据、少排序。也要比较索引占用和写入成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）力扣 198《打家劫舍》（只记了题号和题名）</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果按一排房子、相邻两家不能同时选来练，每到一家就比较两种收益。跳过它就沿用上一步的最优值，选它就把这家的金额加到上上步的最优值上。只求最大金额时，保留两个旧值就够了。</p>
