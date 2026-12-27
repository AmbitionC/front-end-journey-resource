## 面试记录与题序

阿里云后端开发与 Agent 开发方向秋招二面，日期未披露。页面第 1 至 74 题对应原记录第十四节清单的同号条目。前文分节补充的条件并回相应问题，开场还介绍了平台分层和团队职责。数据处理时长是提问中的数字，未核实为优化成果。这里只整理可确认的文字，图片内容未核实。

问题按记录转述，短答为编辑整理，供练习时参考。

## 平台与个人背景 · 原题 1 至 12

<details data-binding-status="pending_semantic_verification">
<summary>（1）你了解阿里云吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从计算、存储、网络和模型服务几类能力讲。选一项真正接触过的服务，解释它替应用解决什么问题，以及容量、权限和可用性还要由谁负责。</p>

<details data-knowledge-key="control-data-plane">
<summary>（2）你怎么理解模型服务层、AI 开发工具层和上层应用层？</summary>
</details>
<p>拿知识问答举例，模型服务负责提供推理接口，开发工具用来组织数据、编排流程和评测，应用负责理解用户任务、控制可见范围并交付答案。这样的分层讲的是能力边界，实际团队怎样划分还要看接口和职责。</p>

<details data-knowledge-key="control-data-plane">
<summary>（3）管控面和数据面有什么区别？</summary>
</details>
<p>管控面定义配置和策略，数据面按已生效的策略处理请求。比如更新限额，管理接口返回成功后还要看各执行节点用的是哪个版本，才能确认新限额生效。控制面暂时失联时，是沿用缓存策略还是拒绝执行，要按策略有效期与授权风险设计。</p>

延伸阅读：[关联知识：control-data-plane](https://www.agent-journey.cn/knowledge?activeKey=control-data-plane)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）可以做个自我介绍吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从当前技术方向说起，再挑一项能体现个人判断的项目。讲清当时的限制、自己改动的部分和验证结果，留出可以继续追问的细节。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）在实习单位属于哪个团队？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用能公开的业务范围说明团队服务谁、负责链路中的哪一段。再讲自己所在的小组和上下游怎样协作。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）团队大概有多少人？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说统计的是直接协作的小组还是整个部门，再按实习时的情况报大致规模。只了解小组就把范围说清。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）团队成员主要是后端研发吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际分工回答，说明日常主要和哪些角色合作。有人兼任多种职责时，可以用一次功能交付解释谁负责服务、数据和验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）转正答辩结束了吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按已经发生的节点说明是否完成答辩。答辩结束和正式通知之间可能还有流程，分开说更准确。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）留用结果怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>只说已经收到的明确反馈，区分意向、正式结果和还在确认的事项。没有正式通知时就说明目前的进度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）如果已经通过留用，为什么还在看其他机会？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认前提是否成立，再结合真实职业目标讲取舍。比如更看重长期承担哪类系统的设计，就说明还想核实哪些岗位职责。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）目前还有哪些 offer 或招聘流程？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把已收到的录用通知、面试中和等待反馈的流程分开说，再说明影响决策的时间安排。只谈能确认且方便披露的部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）MapTracker 是自己训练的模型，还是开源模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认具体版本和权重来源，再区分从头训练、拿开放权重继续训练和直接使用现成模型。开源与是否自己训练是两个维度，单靠名字判断不了。</p>

## Ontology 与柔性引擎 · 原题 13 至 25

<details data-binding-status="pending_semantic_verification">
<summary>（13）选一个你认为做得最好的项目，能介绍它的架构和个人工作吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先讲它解决了谁的什么问题，再沿一次真实请求说明各模块怎样协作。把自己负责的接口、关键决策和可以核对的交付物标出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）这段实习项目的背景是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从改造前的一次业务操作讲起，指出原来的哪一步容易出错或需要重复劳动。再说明系统要改善什么，哪些上游条件暂时不能改变。</p>

<details data-knowledge-key="agent-tool-design">
<summary>（15）为什么不能直接把已有 HTTP 或 JSF 接口交给 Agent？</summary>
</details>
<p>先看接口有没有说清业务意图、参数限制、权限、错误和副作用。比如一个更新接口能改很多字段，直接暴露就容易让模型提交多余改动。可以封成范围更窄的工具，已有接口满足条件时也能复用。</p>

延伸阅读：[关联知识：agent-tool-design](https://www.agent-journey.cn/knowledge?activeKey=agent-tool-design)。

<details data-knowledge-key="agent-ontology-modeling">
<summary>（16）Ontology 解决什么问题？</summary>
</details>
<p>它把业务对象、关系和术语的含义显式写出来。比如两个系统都叫“客户”，先分清指账号还是签约主体，再约定怎样关联。统一概念后，动作是否获准仍要由执行端判断。</p>

延伸阅读：[关联知识：agent-ontology-modeling](https://www.agent-journey.cn/knowledge?activeKey=agent-ontology-modeling)。

<details data-knowledge-key="agent-tool-design">
<summary>（17）Action 和普通接口方法有什么区别？</summary>
</details>
<p>Action 通常围绕一个业务目标说明谁能做、什么条件下能做、结果代表什么。比如申请退款要区分已受理和已到账。普通接口也可以表达这些约束，区别要看实际定义。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）柔性引擎在这里承担什么角色？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以跟着一次调用看它接收什么、做了哪项决定、把结果交给谁。尤其要分清规则由谁解释、状态由谁保存、最终写入由谁执行。缺少这些信息，不能仅凭名称确定职责。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）你本人主要负责哪些工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一项能追溯到自己提交或设计记录的改动。把已有平台提供的能力、自己实现的逻辑和其他团队负责的部分分开，再讲交付时怎样验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）这个项目真正的技术挑战是什么？是不是主要做业务梳理和协议转换？</summary>
<p>关联知识点待核实。</p>
</details>
<p>对照改造前后的调用路径，找出只换协议解决不了的约束。比如同一操作超时后能不能重试，就要看业务状态和幂等设计。如果实际工作只涉及映射和适配，也要据实界定。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（21）不同系统里的同名异义和异名同义，怎么处理？</summary>
</details>
<p>先给概念加上所属业务范围，核对标识、单位、状态含义和生命周期。同名但规则不同的分开建模，异名却确实等价的映射到同一概念。映射要有版本，用反例验证边界。</p>

<details data-knowledge-key="agent-tool-design">
<summary>（22）Action Schema 太宽或太严，分别会有什么问题？</summary>
</details>
<p>太宽会放过错误类型和多余字段，太严会拒绝合法组合，旧调用方也可能无法升级。用成功、缺参和边界样本校验规则，权限和当前业务状态还要单独检查。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）HTTP 改成 JSF 只是协议转换吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果只换调用方式和序列化，业务含义与处理结果都不变，可以算协议适配。如果连超时重试、鉴权或错误含义都变了，就要逐项验证调用方行为。具体范围得看前后接口。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（24）Ontology、Action 和 MCP 有什么区别？</summary>
</details>
<p>Ontology 解释对象与关系，Action 说明可执行的业务操作和条件，MCP 约定应用怎样发现和调用外部能力。可以把一个业务动作封装成 MCP 工具，业务含义和授权仍要自己定义。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）为什么没有直接使用标准 MCP？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先列出当时需要的能力和系统限制，对照实际协议版本，分清哪些能力已有、哪些需要适配。再比较接入成本、已有鉴权和运维要求。没有选型记录就不能把原因归结为协议缺陷。</p>

## 传感器数据优化 · 原题 26 至 31

<details data-binding-status="pending_semantic_verification">
<summary>（26）传感器数据为什么处理了 12 小时？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先固定数据量和机器配置，把读取、解析、计算和写出分别计时。结合 CPU 利用率、磁盘吞吐和队列等待，才能看出时间耗在哪里。总时长本身说明不了瓶颈。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）处理时的 OOM 是怎么产生的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看是进程触到内存限制，还是某次分配失败。把内存峰值和读入批次、并发任务数、写出积压放在同一条时间线上，再查哪些对象还被持有。缺少这些证据，不能直接断定是泄漏。</p>

<details data-knowledge-key="bounded-data-processing">
<summary>（28）你是怎么优化内存的？为什么先解决内存问题，再增加并行度？</summary>
</details>
<p>先限制每批数据的字节数、同时在处理的任务数和输出缓冲，处理完就释放不再需要的对象。每个进程都有自己的工作集，盲目加进程还会放大复制和排队开销。测出峰值有余量后再逐步加并发。</p>

延伸阅读：[关联知识：bounded-data-processing](https://www.agent-journey.cn/knowledge?activeKey=bounded-data-processing)。

<details data-knowledge-key="bounded-data-processing">
<summary>（29）流式读取和分块处理怎么实现？</summary>
</details>
<p>按记录边界分批读，控制待处理队列长度，下游忙时暂停读取。跨块的记录要保留未读完的部分，聚合要合并必要状态。比如算总平均值要累计总和和总条数，不能直接平均各块均值。</p>

<details data-knowledge-key="os-process-thread">
<summary>（30）Python 为什么选多进程而非多线程？</summary>
</details>
<p>在启用 GIL 的常规 CPython 中，主要耗时在纯 Python 计算时，多进程更容易利用多核。若主要等网络、磁盘，或计算库会释放 GIL，也可以评估线程。进程之间搬运数据和序列化的成本要一起测。</p>

延伸阅读：[关联知识：os-process-thread](https://www.agent-journey.cn/knowledge?activeKey=os-process-thread)。

<details data-binding-status="pending_semantic_verification">
<summary>（31）怎么把处理时间从 12 小时降到 2 小时？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要把两次运行的数据量、资源和输出要求对齐。然后分别记录分块、并发度和读写方式每次变化带来的耗时及内存峰值，核对输出没有漏算或重复。仅凭两个时间点不能判断哪项改动贡献最大。</p>

## 领域建模 · 原题 32 至 38

<details data-knowledge-key="ddd-domain-modeling">
<summary>（32）从业务需求到 DDD 领域模型，再到代码，一般怎么推进？</summary>
</details>
<p>先和业务方走通一个用例，统一术语，列出必须始终成立的规则。再确定哪些对象一起维护这些规则，把操作落到领域方法和应用服务里。最后用正常流程与反例测试模型边界。</p>

延伸阅读：[关联知识：ddd-domain-modeling](https://www.agent-journey.cn/knowledge?activeKey=ddd-domain-modeling)。

<details data-knowledge-key="ddd-domain-modeling">
<summary>（33）什么是限界上下文？</summary>
</details>
<p>它划定一套业务语言和模型适用的范围。例如“商品”在目录里关心展示信息，在库存里关心可售数量。跨边界时要明确怎样对应，不能只按名字共用一个对象。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（34）怎么识别聚合根、实体和值对象？</summary>
</details>
<p>需要靠持续身份追踪的是实体，只看属性值是否相等的可以做值对象。把必须一起维护一致性的对象放进同一个聚合，负责对外接受修改并维护规则的实体就是聚合根。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（35）ACL 防腐层解决什么问题？</summary>
</details>
<p>它把外部系统的表达翻译成本领域的语言。比如旧系统用数字表示状态，防腐层负责解释编码、转换单位并处理无法映射的值，避免旧规则散落在新模型里。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（36）Application、Domain、Infrastructure 分别负责什么？</summary>
</details>
<p>应用层编排一次用例，领域层判断业务规则，基础设施层负责数据库和外部服务等具体接入。比如取消订单，应用层加载订单，领域对象判断能否取消，存储适配器保存变化。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（37）什么适合成为领域对象？</summary>
</details>
<p>看这个概念在业务里有没有独立含义、身份或需要维护的规则。金额要带币种，订单要限制状态变化，都值得在模型里表达。只为页面拼接的展示字段通常留在视图里。</p>

<details data-knowledge-key="ddd-domain-modeling">
<summary>（38）贫血模型和充血模型有什么区别？</summary>
</details>
<p>贫血模型主要保存数据，行为集中在外部服务。充血模型让对象自己维护状态变化和相关约束。简单增删改查可以保持简单，规则复杂且容易被绕过时，把规则收回对象更好维护。</p>

## 模型架构、推理和训练 · 原题 39 至 45

<details data-knowledge-key="llm-training-overview">
<summary>（39）对大模型架构、训练和推理了解多少？</summary>
</details>
<p>以常见的生成式语言模型为例，架构决定怎样把上下文变成预测。训练通过损失和梯度更新参数，推理时通常固定参数，先处理输入再逐步生成。参与过哪一段，就用该段的实际工作说明深度。</p>

延伸阅读：[关联知识：llm-training-overview](https://www.agent-journey.cn/knowledge?activeKey=llm-training-overview)。

<details data-knowledge-key="transformer-arch">
<summary>（40）Transformer 和 Self-Attention 的核心作用是什么？</summary>
</details>
<p>Transformer 通过注意力、前馈网络和残差连接等结构逐层更新表示。自注意力让每个位置拿自己的查询向量和可见位置的键做匹配，再按权重汇总值向量，从上下文取出相关信息。</p>

延伸阅读：[关联知识：transformer-arch](https://www.agent-journey.cn/knowledge?activeKey=transformer-arch)。

<details data-knowledge-key="transformer-arch">
<summary>（41）大模型为什么采用自回归生成？</summary>
</details>
<p>一段文本的联合概率可以拆成每个词元在前面内容已知时的条件概率，这样模型就能用同一种预测任务生成变长序列。训练时可以用掩码并行算多个位置，生成时则要等新的前缀。并非所有模型都用这种生成方式。</p>

<details data-knowledge-key="llm-token-context">
<summary>（42）KV Cache 是什么？</summary>
</details>
<p>自回归解码时，把每层历史位置已经算好的键和值保存起来。下个词元只需新增当前的键和值，再读取历史缓存做注意力计算。少了重复投影，但缓存会占显存，读取也要带宽。</p>

延伸阅读：[关联知识：llm-token-context](https://www.agent-journey.cn/knowledge?activeKey=llm-token-context)。

<details data-knowledge-key="llm-token-context">
<summary>（43）KV Cache 为什么会影响请求迁移？</summary>
</details>
<p>迁移一个正在生成的请求，新节点要拿到相匹配的历史状态，或者用原来的前缀重新计算。上下文越长，传输量或重算量通常越大。要比较可用带宽和重算耗时，还要核对模型版本、位置和缓存布局。迁移还须校验缓存属于同一请求及授权范围，不能把不同租户的缓存混用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（44）数据并行和张量并行有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>经典复制式数据并行让各设备保存模型副本，处理不同样本并同步梯度。张量并行把同一层的矩阵等拆开，让多个设备合做一次计算，需要层内通信。分片式数据并行还会分摊训练状态。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（45）张量并行和流水线并行有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>张量并行切同一层里的计算，流水线并行把不同层分到不同阶段。多个微批次可以在各阶段交错运行，但阶段速度不均和流水线填充、排空都会带来空等。两者可以组合。</p>

## Redis 与一致性哈希 · 原题 46 至 54

<details data-knowledge-key="redis-distributed-lock">
<summary>（46）你的分布式锁是怎么实现的？</summary>
</details>
<p>以单个 Redis 实例上的租约为例，按争用资源选锁键，用带 NX 和过期时间的 SET 写入唯一持有标识。拿到锁才进入临界区，结束时原子比较标识再删锁。关键写入还要防租约过期后的旧请求。</p>

延伸阅读：[关联知识：redis-distributed-lock](https://www.agent-journey.cn/knowledge?activeKey=redis-distributed-lock)。

<details data-knowledge-key="redis-distributed-lock">
<summary>（47）为什么选择 Redisson？</summary>
</details>
<p>如果 Java 项目需要可重入锁、等待控制和续期，复用客户端能减少自己维护这些细节的成本。选型时还要核实锁类型、版本和故障切换时的行为，关键业务约束仍要落在资源端。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（48）Watchdog 解决什么问题？</summary>
</details>
<p>任务时长不稳定时，启用看门狗可以在仍持有锁时续租，降低提前过期的风险。显式指定固定租期时不要假定仍会自动续期。长时间暂停或网络中断仍可能让锁过期。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（49）怎么保证分布式锁加锁操作的原子性？</summary>
</details>
<p>用 Redis 的一条 SET 同时指定 NX 和 PX，让不存在才写入与设置租期一起完成。分成两条命令时，客户端可能在写完锁还没设置过期时间时崩溃。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（50）怎么保证谁加锁谁解锁？</summary>
</details>
<p>每次获取租约都生成新的持有标识，释放时由服务端在一次原子操作里比较标识并删除。不能先在客户端读出来判断，再单独发删除命令。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（51）怎么避免 A 请求误删 B 请求的锁？</summary>
</details>
<p>A 超时后 B 拿锁，锁里的标识已经变成 B 的。A 再释放时，原子比较发现不匹配就什么也不删。若还要防 A 晚到的业务写入，资源端得检查版本或单调递增的令牌。权威写入端还须登记并核对当前有效令牌及租期；只比较曾见过的旧令牌无法拦住尚未观察到新令牌时的过期写。</p>

<details data-knowledge-key="consistent-hashing">
<summary>（52）什么是一致性哈希？解决什么问题？</summary>
</details>
<p>把节点位置和键映射到同一个哈希环，按环上的相对位置确定归属。增删节点时通常只要迁移受影响的区间，能减少大范围重新分配。它本身不保证副本一致。</p>

延伸阅读：[关联知识：consistent-hashing](https://www.agent-journey.cn/knowledge?activeKey=consistent-hashing)。

<details data-knowledge-key="consistent-hashing">
<summary>（53）一致性哈希环怎么分配 Key？</summary>
</details>
<p>先把节点的哈希位置排好序。对一个键求哈希，沿顺时针找到第一个大于等于它的位置，归给对应节点。超过最后一个位置就绕回第一个。</p>

<details data-knowledge-key="consistent-hashing">
<summary>（54）为什么需要虚拟节点？</summary>
</details>
<p>一台机器在环上放多个位置，可以把大区间拆散，让负载和节点变化时的迁移量更均匀。同一个热点键仍可能压到一台机器，同机的多个虚拟节点也不能当成独立副本。</p>

## Java 动态代理和 JVM · 原题 55 至 63

<details data-knowledge-key="java-dynamic-proxy">
<summary>（55）JDK 动态代理和 CGLIB 有什么区别？</summary>
</details>
<p>JDK 代理生成实现指定接口的类，把方法调用交给 InvocationHandler。CGLIB 常靠生成目标类的子类，覆写可拦截的方法加入额外逻辑。先看调用方通过什么类型访问，以及调用有没有经过代理。对象内部通过 this 自调用通常不经过外部代理，因此可能绕过拦截逻辑。</p>

延伸阅读：[关联知识：java-dynamic-proxy](https://www.agent-journey.cn/knowledge?activeKey=java-dynamic-proxy)。

<details data-knowledge-key="java-dynamic-proxy">
<summary>（56）JDK 动态代理为什么要求接口？</summary>
</details>
<p>标准 JDK 代理类已经继承 Proxy，通过实现指定接口暴露方法。调用方拿到的是接口实现，处理器可以再把调用委托给真实对象。它不需要继承那个目标类。</p>

<details data-knowledge-key="java-dynamic-proxy">
<summary>（57）CGLIB 为什么不能代理 final 方法？</summary>
</details>
<p>子类不能覆写 final 方法，所以不能靠覆写插入拦截逻辑。final 类更是无法生成子类。如果改走接口代理，仍可能在委托给目标前后加逻辑。</p>

<details data-knowledge-key="java-dynamic-proxy">
<summary>（58）有哪些动态生成类或字节码的工具？</summary>
</details>
<p>ASM 能直接生成或改写类文件，Byte Buddy 提供更高层的类型和方法定义接口。要做子类代理还可以考虑 CGLIB，选择时检查目标 JDK 和库版本是否兼容。</p>

<details data-knowledge-key="java-dynamic-proxy">
<summary>（59）CGLIB 底层通常使用什么字节码框架？</summary>
</details>
<p>通常使用 ASM。CGLIB 封装代理和拦截逻辑，底层通过 ASM 生成相应的类字节码。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（60）JVM 运行时数据区有哪些？</summary>
</details>
<p>按 JVM 规范看，有程序计数器、虚拟机栈、堆、方法区，以及实现可能使用的本地方法栈。运行时常量池属于方法区，具体内存布局要看虚拟机实现。</p>

延伸阅读：[关联知识：java-runtime-memory](https://www.agent-journey.cn/knowledge?activeKey=java-runtime-memory)。

<details data-knowledge-key="java-runtime-memory">
<summary>（61）哪些区域是线程私有的，哪些是共享的？</summary>
</details>
<p>程序计数器和虚拟机栈跟着线程走，若虚拟机使用本地方法栈，通常也按线程分配。堆和方法区由线程共享。局部变量里的引用可以在线程自己的栈帧中，指向的对象却可能被多个线程访问。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（62）StackOverflowError 是怎么产生的？</summary>
</details>
<p>线程执行时需要的栈深度超过允许上限就可能抛出这个错误。比如递归没有正确结束，每次调用都保留一个栈帧。排查先看重复的调用链和终止条件。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（63）Java heap space OOM 是怎么产生的？</summary>
</details>
<p>堆无法满足新的对象分配，回收或扩展后仍没有足够空间，就可能出现这个错误。先核对堆上限、分配峰值和回收后的存活量，再查大对象和持有路径。一次大分配也可能失败，不能直接判成泄漏。</p>

## 口述算法 · 原题 64 至 68

<details data-knowledge-key="algorithm-array">
<summary>（64）一亿或十亿个无序整数能放进内存，怎么用尽量低的时间复杂度找中位数？</summary>
</details>
<p>先确认偶数长度取较小值、较大值还是两者均值，以及能否修改原数组。允许原地划分时，用随机化三路 Quickselect 找目标位置。取均值时找中间两个数，用足够宽的类型求和并保留小数。不能改输入时还要问额外空间有多少。</p>

延伸阅读：[关联知识：algorithm-array](https://www.agent-journey.cn/knowledge?activeKey=algorithm-array)。

<details data-knowledge-key="algorithm-array">
<summary>（65）完整快速排序的复杂度是多少？</summary>
</details>
<p>用随机枢轴并妥善处理相等元素时，完整快排的期望时间是 O(n log n)。如果每次都只排除一个元素，最坏会到 O(n²)。</p>

<details data-knowledge-key="algorithm-array">
<summary>（66）需要把所有数据完全排序吗？</summary>
</details>
<p>不用。只要确定中间那个或那两个位置的值，两边内部谁先谁后都不影响答案。找到目标所在的区间后，其他区间可以不再处理。</p>

<details data-knowledge-key="algorithm-array">
<summary>（67）Quickselect 的原理是什么？</summary>
</details>
<p>选一个枢轴，把当前区间分成小于、等于和大于它的三段。目标下标落在中间就返回，否则只在包含目标的那边继续。重复值多的时候，一次就能跳过整段相等元素。</p>

<details data-knowledge-key="algorithm-array">
<summary>（68）Quickselect 平均和最坏时间复杂度各是多少？</summary>
</details>
<p>随机选枢轴并做三路划分，期望时间是 O(n)，因为每轮扫描的区间总体上会逐步缩小。连续选到极端枢轴时，最坏是 O(n²)。若必须保证最坏线性，可以采用中位数的中位数方法选枢轴。</p>

## 职业方向与团队 · 原题 69 至 74

<details data-binding-status="pending_semantic_verification">
<summary>（69）未来希望往哪个技术方向发展？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个真正愿意长期研究的问题，说明兴趣来自哪次具体实践。再讲下一步想负责什么、会用什么成果检查自己的进步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（70）准备长期走技术路线吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说现阶段的选择和理由。可以结合自己更喜欢解决哪类难题、希望承担多大的技术责任来解释，长期计划还不确定的部分也可以说清。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（71）如果希望成为架构师，需要做哪些准备？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先练习把一个需求从设计带到运行，跟踪性能、成本和故障。再参与跨团队接口设计和迁移，记录备选方案、取舍和回退条件，项目结束后复盘哪些判断经得起验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（72）大家基础都不差，为什么你能比别人做得更好？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一件自己主动发现并解决的问题，讲清怎么沿上下游找到原因，推动了哪些改动。用可以复核的结果和后来仍能复用的方法说明优势，不需要猜其他人的表现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（73）作为负责人，应该具备哪些能力？</summary>
<p>关联知识点待核实。</p>
</details>
<p>能把目标拆成可验收的结果，安排分工并找出最可能拖慢交付的依赖。遇到风险时及时组织取舍，出问题后能带队恢复、复盘并跟踪改进。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（74）进入团队后还需要重点提升什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先对照团队要交付的任务，选一个自己最欠缺的环节。比如对运行故障不够熟，就从复现一次历史故障、补监控和做恢复演练开始，用能否独立定位和处理来检验。</p>

## 补充阅读（按页面题号）

- 第 44 题的延伸阅读：[关联知识：distributed-training-parallelism](https://www.agent-journey.cn/knowledge?activeKey=distributed-training-parallelism)。
