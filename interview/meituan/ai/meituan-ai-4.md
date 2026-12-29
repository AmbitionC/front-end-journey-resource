美团本地核心一面，原文只给4.24，年份和正式岗位未披露。按原帖33个编号问原序。

经历和岗位来自候选人自述，未独立认证；以下短答、详解与例子为编辑补充，不是候选人的现场答案或企业标准答案。未披露条件先澄清，教学假设会单独说明。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）你在本地生活服务项目里实现了两级的缓存架构，这个主要是为了解决什么问题？具体是怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>

进程内L1可降低热点读的跨网络时延，Redis L2跨实例共享；DB为权威。明确容量、TTL、版本和失效传播，关键动态数据走强约束；原文未公开实际实现。

<details data-binding-status="pending_semantic_verification">
<summary>（2）那你有没有比对过 Redis 单机缓存跟多机缓存，在响应时间上有多大的差异呢？</summary>
<p>关联知识点待核实。</p>
</details>

同负载和请求分布对比本机、跨实例Redis、L1/L2的P95/命中、连接与回源成本。多机也需明确是Redis集群还是多个应用实例，原帖无数字。

<details data-knowledge-key="redis-cache">
<summary>（3）那你是如何保证两级缓存和数据库之间的数据一致性的？</summary>
</details>

短答：先区分静态券信息与库存等动态事实，声明允许陈旧时间。写库后失效Redis与各L1，结合可重试通知、版本与回源，但仍要处理迟到旧值回填。

详解：缩短TTL不自动给出端到端陈旧上界：旧L2可能再次填进L1，慢读也可能晚回填。Redis tracking感知Redis键变化，不直接订阅数据库；通知连接断开应清理相关本地缓存。库存、付款等关键动作回到权威状态校验，不能用一句MQ或最终一致代替故障推演。

知识导航：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）你这里查的是优惠券的基础信息，还是优惠券的库存这类动态数据？</summary>
<p>关联知识点待核实。</p>
</details>

基础信息可允许有界陈旧；库存动态且不可超卖应以权威事务/预占状态作为校验依据，不把缓存视图等同真实库存。原项目具体缓存对象未公开。

<details data-binding-status="pending_semantic_verification">
<summary>（5）优惠券的基础信息现在是不太会变动的，那如果有主动更新的场景，你这个方案怎么保证数据一致性呢？</summary>
<p>关联知识点待核实。</p>
</details>

写权威DB并提交，可靠事件让各层失效或更新到已核版本；处理事件重复和晚回填，读到不满足版本/时效需回权威。

<details data-binding-status="pending_semantic_verification">
<summary>（6）你这个方案能保证最终一致性吗？或者说有没有可能还会存在部分数据不一致的情况？</summary>
<p>关联知识点待核实。</p>
</details>

最终一致需要假定故障恢复、事件可追踪和无持续新写后能收敛；删除失败、永久丢消息、旧回填和进程隔离可能造成不一致，不能无条件保证。

<details data-binding-status="pending_semantic_verification">
<summary>（7）你是通过缓存的自动过期时间来保证最终一致性是吧？</summary>
<p>关联知识点待核实。</p>
</details>

TTL能限制旧条目寿命（实际清理/读取依机制），但回填旧数据、权威无法访问和重复写都可能超出假设；不能只靠TTL保证最终一致。

<details data-binding-status="pending_semantic_verification">
<summary>（8）那比如说我想让最终一致性的实时性稍微更高一点，有什么其他的方案？</summary>
<p>关联知识点待核实。</p>
</details>

可靠变更事件/CDC、版本校验和失效重试加速，各层按key订阅、限回源并处理丢事件；更严格路径直接权威读，需权衡开销。

<details data-binding-status="pending_semantic_verification">
<summary>（9）你现在是通过 MQ 去操作缓存来保证数据一致性对吧？</summary>
<p>关联知识点待核实。</p>
</details>

MQ可携带版本和失效事件，业务事务与本地outbox可靠写，消费者幂等、乱序不覆盖新值，对账查漏，原实际架构未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（10）你这里还使用 Redisson 分布式锁和双重检查来解决缓存击穿的问题，这个可以详细讲一讲你的实现逻辑是怎么样的？</summary>
<p>关联知识点待核实。</p>
</details>

热点miss先查询，尝试获有租期的锁，再次查缓存，仍miss才读权威并有界回填；finally原子校验owner释放。锁过期/旧执行，关键写需版本或栅栏，避免延迟旧值回填。

<details data-binding-status="pending_semantic_verification">
<summary>（11）那你在获取分布式锁的时候，用的是哪个方法？是 tryLock 还是 lock？</summary>
<p>关联知识点待核实。</p>
</details>

tryLock可设置等待上限与租期/看门狗条件，lock会等待（具体可中断和版本语义依API）；按真实业务超时与可用降级选择。原文未给实际方法。

<details data-binding-status="pending_semantic_verification">
<summary>（12）你对 Redisson 分布式锁的实现有怎样的了解？有了解过它的具体实现原理吗？</summary>
<p>关联知识点待核实。</p>
</details>

Redisson常用Redis hash记录锁持有者与重入计数，Lua原子修改并设置租期，适用情况下watchdog续约；释放检查持有者，等待/通知机制和主从故障边界按版本，不能代替写端栅栏。

<details data-binding-status="pending_semantic_verification">
<summary>（13）在秒杀业务里，你这里用令牌桶进行限流，那这个令牌桶限流你是怎么实现的？是你自己实现的还是用了开源的实现方案？可以具体讲一讲实现的过程。</summary>
<p>关联知识点待核实。</p>
</details>

令牌桶按时间以速率r补充令牌、上限B，调用消耗若不足拒绝或有界等待，允许合同内突发；集中实现需原子更新时间/余额、多实例时钟/配额约束，原帖未给库。

<details data-binding-status="pending_semantic_verification">
<summary>（14）你的意思是，你的实现不是真的创建了一个桶来存放令牌是吗？这个方案是你自己设计的吗？</summary>
<p>关联知识点待核实。</p>
</details>

可只保存余额和最近补充时刻，在请求时按已逝时间计算补充量并截断到容量，不需实际创建令牌对象；是否自研按真实经历。

<details data-binding-status="pending_semantic_verification">
<summary>（15）你这边完成库存扣减以后，会把消息投递到 RabbitMQ 去消费对吧？那如果 Lua 脚本里库存扣减成功了，但是投递 MQ 失败了，或者 MQ 本身消费没成功，你怎么保证库存扣减数量的一致性呢？</summary>
<p>关联知识点待核实。</p>
</details>

Redis扣减与MQ投递分属不同原子域；预占请求唯一ID及可恢复状态，可靠发送与消费幂等、权威库存检查及对账。发送/消费结果未知先核原订单，补偿只在确认可释放预占状态时执行。

<details data-knowledge-key="async-job-queue">
<summary>（16）我这里假设一种极端场景，就是你 Lua 脚本完成库存扣减以后，服务直接挂了，还没来得及投递到 MQ，那服务重启成功以后，如何去校验这个数据的一致性？有考虑过这种极端情况吗？</summary>
</details>

短答：先定库存事实源并保存稳定操作ID。Redis扣完后才发MQ存在丢事件窗口；事后写数据库outbox不能让此前Redis动作变成同库事务。

详解：若DB权威，可在同库保存预占和outbox；若先Redis预占，库存变化与可恢复操作记录应共享Redis原子边界，再由恢复器转发。转发可能重复，消费端仍需同库去重与业务提交后确认。脚本错误、持久化/复制丢失、同槽、日志保留与跨系统对账都要另验，不能按库存差额猜失去的订单。

知识导航：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（17）你的 Lua 脚本里面会去写数据库吗？</summary>
<p>关联知识点待核实。</p>
</details>

Redis Lua只执行Redis服务端脚本允许的命令，不能把普通脚本当跨DB事务直接写关系库；需外部受控消费者/服务。

<details data-binding-status="pending_semantic_verification">
<summary>（18）那你的 Redis 和数据库，你以哪个的数据为准？你是先扣 Redis 库存，还是先扣数据库库存？</summary>
<p>关联知识点待核实。</p>
</details>

先定义权威库存与预占状态，Redis可挡流，数据库事务为最终订单/库存约束；真实先后和故障合同由项目决定，原文不公开。

<details data-binding-status="pending_semantic_verification">
<summary>（19）那如果 Redis 扣减成功了，数据库这边还没扣减、还没执行就挂了，那你是以数据库的数据为准是吗？</summary>
<p>关联知识点待核实。</p>
</details>

若Redis已预占而DB未扣，不能据缓存报告订单已完成。按唯一预占ID查权威订单，重试投递/履约或经确认幂等释放，防DB实际提交但回执丢。

<details data-binding-status="pending_semantic_verification">
<summary>（20）你还做了一个 Agent 的项目对吧？是基于 ReAct 模式做的，可以详细讲一讲 ReAct 模式是如何实现对话 Agent 的，以及上下文是如何管理的？</summary>
<p>关联知识点待核实。</p>
</details>

ReAct循环以当前目标和观察提出行动，可信宿主校验工具并执行，记录结果再继续，完成由业务后置条件验证；上下文保必要约束、工具证据与状态，明确预算/无进展退出。

<details data-binding-status="pending_semantic_verification">
<summary>（21）你是对工具调用的结果做了截断，还是做了其他处理？这个需要管理的信息具体是指什么？</summary>
<p>关联知识点待核实。</p>
</details>

工具输出先结构解析并按调用ID/来源/版本保留权威结果；大结果按需检索/提炼，精确关键字段与副作用状态不能只截掉，不将模型摘要当证据原件。

<details data-binding-status="pending_semantic_verification">
<summary>（22）你具体是怎么处理上下文的？是直接固定截断保留多少字节，还是会做内容压缩，或者是其他的处理方式？</summary>
<p>关联知识点待核实。</p>
</details>

按token预算、当前任务及证据结构选择裁剪/抽取/摘要，数字/否定/源码等需精确保留，状态版本化，真实失败集验证压缩效果；原帖无固定长度。

<details data-binding-status="pending_semantic_verification">
<summary>（23）那你的 Agent 记忆功能是如何做的？短期记忆以及长期记忆，是如何存储的，以及如何去检索的？</summary>
<p>关联知识点待核实。</p>
</details>

短期任务状态和消息、长期经授权可复用事实分开存，记录主体、来源、版本、用途、有效期和状态；检索按权限及当前有效性，纠正/删除同步索引及缓存。

<details data-knowledge-key="agent-memory">
<summary>（24）我看你这边讲到 token 节约了 50%，这个具体是怎么做到的？做了哪些相关的优化工作？</summary>
</details>

短答：短期状态服务当前任务，长期记忆保留经授权、可复用且带来源的信息。工具大结果可外存，工作上下文保留关键字段、摘要与可回读引用，不能截断掉未知操作状态。

详解：摘要是有损视图，工具请求和结果要可配对，授权、幂等键和未决事项单独保存。验证token节省时固定任务、模型、工具与知识版本，计入输入、输出、摘要生成和重试，再比较质量、成本与延迟。原文的50%没有基线和样本，本文不把它当实测成绩。

知识导航：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（25）你在之前做项目或者学习的过程中，有没有承接过自身职责之外的事情？有的话可以讲一讲。</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实经历说明职责之外贡献与协调、验收结果，无真实例子不编。

<details data-binding-status="pending_semantic_verification">
<summary>（26）在 AI 相关领域，你主要用过哪些工具？或者学习过哪些相关的技能？可以讲一下你用得最多的一个。</summary>
<p>关联知识点待核实。</p>
</details>

以本人实际使用的AI工具、技能、版本和任务说明，不代填清单。

<details data-binding-status="pending_semantic_verification">
<summary>（27）你一般会怎么使用这些 AI 工具？比如用它帮你实现功能这类的场景？</summary>
<p>关联知识点待核实。</p>
</details>

从需求/contracts、最小上下文、候选实现、代码review、真实测试/联调、权限及回退展开，模型自评不能当验收。

<details data-binding-status="pending_semantic_verification">
<summary>（28）你可以讲一讲你实现过的、觉得效果还不错的某一个 Skill。</summary>
<p>关联知识点待核实。</p>
</details>

用本人实际Skill说明场景触发、必要资源/步骤、输入输出与失败验收，举真实成功/失败对照，原帖无例子。

<details data-binding-status="pending_semantic_verification">
<summary>（29）这个 Skill 是你安装了别人开发的，还是你自己写的？</summary>
<p>关联知识点待核实。</p>
</details>

据实际是自研/安装/修改及许可来源说明，不能把他人作品算个人全部贡献。

<details data-binding-status="pending_semantic_verification">
<summary>（30）那你觉得有哪个 Skill 给你的影响比较深？</summary>
<p>关联知识点待核实。</p>
</details>

选择实际使用较深且有可核验证据的Skill，解释如何减少重复工作及限制，不编。

<details data-knowledge-key="mcp-protocol">
<summary>（31）那你对 Skill、MCP 这类技术的理解是什么？为什么需要 MCP？Skill 用起来有什么样的优势？它们分别是为了解决什么问题？</summary>
</details>

短答：Skill组织任务说明和资源，Function Calling让模型提出结构化调用，MCP约定应用与外部能力的发现和交互。它们可组合，不能按名字当作互相替代的同一层。

详解：一个Skill可以指导使用多个MCP工具，应用也可由确定性代码直接调用MCP能力。加载Skill或发现工具都不授予权限，执行层仍校验输入、身份和结果。Skill的具体结构与MCP协议版本需明确，不能把某一产品的用法当成所有系统的统一实现。

知识导航：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（32）那 MCP 和 Function Calling 会有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

Function Calling帮助模型表达具体工具调用提议及参数，MCP规范客户端/服务端发现和调用；模型调用可由宿主直接实现不必须MCP，权限都需可信校验。

<details data-binding-status="pending_semantic_verification">
<summary>（33）那你觉得 MCP 和 Skill 是同一个维度上的东西吗？Skill 可以替代 MCP 吗？</summary>
<p>关联知识点待核实。</p>
</details>

Skill是任务指导和资源，MCP是接入协议；Skill可说明调用MCP工具，也可直接用已有工具，不同抽象维度、不应简单替代。



## 延伸阅读（非原题主绑定）

- [Redis：客户端缓存竞态与断线](https://redis.io/docs/latest/develop/reference/client-side-caching/)
- [Redis：脚本原子执行](https://redis.io/docs/latest/develop/programmability/)
- [Redis：Streams](https://redis.io/docs/latest/develop/data-types/streams/)
- [Redis：事务错误边界](https://redis.io/docs/latest/develop/using-commands/transactions/)
- [RabbitMQ：发布与消费确认](https://www.rabbitmq.com/docs/confirms)
- [LangGraph：短期checkpointer与长期store](https://docs.langchain.com/oss/python/langgraph/persistence)
- [LangGraph：恢复与幂等](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [Agent Skills：渐进加载](https://agentskills.io/specification)
- [MCP：工具校验与访问控制](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- [MCP 2026-07-28：无状态发现](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)
