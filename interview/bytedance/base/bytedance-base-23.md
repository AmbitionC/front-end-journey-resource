## 面试记录与题序

原帖记录的是字节跳动交易与广告业务 AI 全栈开发校招一面，日期写作 9 月 16 日，未注明年份，时长约 65 分钟。问题按原文顺序排列。以下短答由编辑整理，示例用来练习分析方法，项目指标、选型和个人经历要用自己的事实说明。

## 自我介绍与近期实习

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说自己的技术方向，再用一段实习串起业务问题、负责的环节和验收方法。参与过多个环节时，我会把自己做的和团队共同完成的分开讲。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（2）最近一段实习做的 AI Pipeline，主要目的是什么？</summary>
</details>
<p>我会先讲原来谁在做这件事，哪一步最费时间或最容易出错。再说明准备让模型接手哪一段，哪些判断还得由人负责，最后用返工次数或交付时间这类能对照的指标说明目标。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)。

<details data-knowledge-key="agent-quality-gates">
<summary>（3）怎么保证 AI Pipeline 每个节点执行结果的准确性？</summary>
</details>
<p>给每个节点准备一组输入和预期结果，先查数据格式，再按业务规则核对内容。比如时间区间能解析出来，还要看是否真的是用户说的那一周。不符合要求就停在这一层，留下输入和错误原因。</p>

延伸阅读：[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)、[工具结果校验、解析与反馈](../../../knowledge/llm/agent/agent-tool-result-validation.md)。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（4）AI 自由发挥时产生幻觉或偏离任务，怎么解决？</summary>
</details>
<p>把流程顺序和授权范围固定下来，只让模型在需要判断的地方给出候选和依据。下一步由程序对照原始资料和任务约束检查，缺证据就要求补充或转人工。再把出错样例加入回归测试。</p>

延伸阅读：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）怎么想到这套方案的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从最初遇到的失败讲起，说明原来的规则卡在哪，再讲试过的最小改动。比如只有一段文字需要理解语义，就先只换那一个节点，比较前后的错误分布，再决定是否扩大范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）有参考过哪些项目或者文章吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>参考过就说明具体借鉴了哪一步，哪些假设和自己的业务不一样，最后改了什么。没有直接参考就讲自己做过的验证，不必凑项目名。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（7）怎么评估整套 Pipeline 的最终效果？</summary>
</details>
<p>把同一批真实任务交给原流程和新流程，用相同的验收条件看结果能不能直接用。统计端到端通过率、人工修改量、延迟和成本，严重错误单列。不能把各节点的准确率简单相乘当作整体表现。如果评分也用模型，要独立于生成过程、用人工标签校准，不能直接让未经验证的同一判断器给自己打分。</p>

延伸阅读：[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-knowledge-key="agent-coding">
<summary>（8）在 Pipeline 的 generate 步骤，怎么保证生成代码的质量？</summary>
</details>
<p>先给模型接口约束、现有调用示例和验收用例。生成后在隔离环境里跑编译或类型检查、边界测试和已有回归，再看改动有没有绕过权限或破坏调用方。测试没覆盖的关键逻辑还要人工审。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)、[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。

<details data-knowledge-key="agent-quality-gates">
<summary>（9）怎么保证 AI Pipeline 对业务知识的理解准确？</summary>
</details>
<p>把术语、规则和例外连到有版本的业务资料，让模型给出所依据的条目。比如算订单金额时，拿包含退款、跨期和状态变更的样例核对实际口径。规则冲突就先找业务方确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）这个项目里遇到的最大问题是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一个实际影响交付的问题，用一条失败样例讲清最早出错的节点、错误怎么传到下游，以及修复后怎样确认没有引入新的问题。影响不确定就只说观察到的现象。</p>

## 数据漏斗

<details data-binding-status="pending_semantic_verification">
<summary>（11）数据漏斗是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先定统计对象、各阶段进入条件和转化窗口，再按同一对象的事件顺序判断走到了哪一步。每一层都记录进入数、通过数和被过滤的原因，用少量明细回查重复和漏计。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）数据用的是什么存储介质？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里要按实际系统回答。我会分开讲原始记录存在哪、统计结果放在哪、为什么这样放。比如需要重算就要保留能回放的明细，报表常查的汇总可以另存。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）筛选和过滤用了什么方案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把筛选条件写成能复查的规则，按时间范围、有效状态和业务标识分步处理。每一步保留排除原因，再拿重复、迟到和缺字段的记录验证，避免同一条记录被多次扣减。</p>

## 第二段实习与大规模出数

<details data-knowledge-key="sql-index-optimize">
<summary>（14）第二段实习的营销场景里，大规模数据的 SQL 怎么优化？</summary>
</details>
<p>我会先看执行计划和各阶段实际跑了多少行，区分慢在扫描、表连接、聚合还是节点间传输。能提前过滤就先减少分区和读取列，再检查连接是否放大行数。改完用同一份数据对账，再比较耗时。</p>

延伸阅读：[索引、执行计划与查询优化](../../../knowledge/data/sql/sql-index-optimize.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）存储为什么用 Doris，不用 Hive 或 ES？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果主负载是频繁用 SQL 做多维聚合，我会重点测试 Doris。依赖已有离线数仓、大批量定时加工时要比较 Hive 方案，全文搜索为主时要比较 Elasticsearch。最终得看同样数据、并发和新鲜度要求下的实测。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）Doris 的优势在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>对只读少数列、需要分组统计的分析查询，列式存储可以少读无关数据，多个节点也能并行处理扫描和聚合。碰到数据倾斜、跨节点交换或结果太大，优势就得结合实际执行情况看。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）当时是怎么做技术选型的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说明业务接受的响应时间、并发量、数据更新时间和预算。拿有代表性的查询和写入负载做同条件对比，既看高分位延迟和结果正确性，也看导入、维护和迁移成本。实际做过哪几步就讲哪几步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）这段实习对你来说最大的挑战是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一件当时需要自己做判断的事，讲清业务要求和技术限制冲突在哪。再说明比较了哪些做法，为什么接受其中一种代价，后来用什么证据检验决定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）从脚本出数改到自动化流程出数，带来了什么价值？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会看报表能否按时交付，失败后能否从出错步骤恢复，还有人工操作减少了多少。和原来的脚本在同一段数据上对账，确认没少算或重复出数，再谈节省的时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）为什么要做这次改造？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果脚本每次都要人等上游、改日期、再检查有没有跑完，就容易漏跑或重复跑。把依赖、数据日期和重跑规则写进流程，能把这些检查固定下来。低频的一次性任务则要先算维护成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）数据到了几亿、几十亿这个量级，会遇到哪些挑战？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先估算一次要扫多少字节、传多少数据、聚合状态占多少内存。总行数很大但能按分区只查一小段，和每次都要重新扫描全表，压力完全不同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）处理过程中实际遇到过什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会拿一次有运行记录的任务来讲。比如大部分分片都跑完了，只剩几个分片很慢，就对比各分片的输入量、执行时间和落盘情况，先确认有没有数据倾斜。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）当时怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>沿用刚才的例子，如果少数热点键占了大部分数据，又是在做可合并的求和，可以把热点拆开分组，先算局部和再合并。最后核对总数和各组结果，比较最慢分片的时间。去重计数不能直接把局部结果相加。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）除了改 SQL，还有什么技术手段能让出数任务跑得更快？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看是不是每次都在重复处理没变的历史数据。能识别变化范围时，可以只重算受影响的分区，把常用中间结果保存下来复用。要同时处理迟到数据和更正，定期拿全量结果对账。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（25）当时怎么想到给 Doris 加倒排索引？</summary>
</details>
<p>如果经常按某个字段的值或词项筛选，每次都读很多数据却只留下很少的行，我会评估倒排索引。它能从值或词项找到候选行，再读取需要的列。收益要和建索引、写入及存储开销放在一起看。</p>

延伸阅读：[索引、执行计划与查询优化](../../../knowledge/data/sql/sql-index-optimize.md)。

<details data-knowledge-key="sql-index-optimize">
<summary>（26）当时怎么分析和排查瓶颈？</summary>
</details>
<p>我会对照执行计划和运行记录，看读了哪些分区、扫描多少字节、过滤前后各有多少行，再查连接、聚合和传输的耗时。换几组过滤值复测，看看慢在索引没用上，还是用上后仍命中太多。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（27）能讲讲从发现问题到决定优化方案的完整思路吗？</summary>
</details>
<p>我会先说明用户在等哪一步，再给出证据说明主要耗时确实在过滤。接着比较分区裁剪和倒排索引能各自减少多少读取。用相同数据验证结果、延迟和写入开销，达不到目标就回到下一处瓶颈。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（28）不用倒排索引，能否从业务分析或数据分析入手做优化？</summary>
</details>
<p>先看使用方到底要明细还是汇总，再分析常用条件的分布。如果总是按日期范围取数，可以优先裁剪分区。如果只看趋势，按确认过的维度预聚合，就能少读很多明细。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（29）筛选几十亿规模的数据，底表可能达千亿，加索引后仍返回几亿条，怎么继续优化？</summary>
</details>
<p>先确认这几亿条是不是都要交付。只看统计就把聚合放在数据端，只看一部分就按稳定顺序分页。确实要全部明细，就裁掉无关列、分片异步导出并限制并发，同时测序列化和传输时间。索引省不掉必须输出的数据量。</p>

## 场景设计　每个用户最近 20 条通知

<details data-knowledge-key="async-job-queue">
<summary>（30）仿照医院取药屏的轮播，在 PC 页面给每个用户展示各自最近 20 条通知。实时数仓每秒向 MQ 推送消息，后端消费后交给前端轮播，用户之间要隔离，怎么设计？</summary>
</details>
<p>后端按接收人和事件 ID 去重入库，提交成功再确认消息。页面登录后按服务端确认的身份取最近 20 条并订阅变化，推送前也校验接收人。前端按事件 ID 合并轮播，初次连接和重连时用版本号补齐快照之后的变化。</p>

延伸阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（31）这套方案哪一块成本最高、最复杂？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看在线人数、消息频率和一条消息要发给多少人。在线人数多时，连接维护和重连补发可能最重。单个用户写入很密集时，排序和更新热点反而更突出，要量过再判断。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（32）最近 20 条信息怎么筛选？</summary>
</details>
<p>先约定最近按事件发生时间还是接收时间算。假设按事件时间，就先限定当前用户，再按时间从新到旧排列，同一时间按固定的事件 ID 顺序打破平局。去重后最多取 20 条，不足就全部展示。</p>

延伸阅读：[Redis 数据结构与使用场景](../../../knowledge/backend/database/redis-data-structure.md)。

<details data-knowledge-key="redis-data-structure">
<summary>（33）消息一条一条推送，怎么做截断？</summary>
</details>
<p>可以给每个用户维护一个 Redis 有序集合，成员用事件 ID，分数用毫秒时间戳。同分按成员字节序排，数据库最近列表也用同口径打破平局。写入后只保留排在最新一端的 20 个，把插入和删除超额成员放在同一个原子操作里。完整历史如果还要用，就另行保存。</p>

延伸阅读：[Redis 数据结构与使用场景](../../../knowledge/backend/database/redis-data-structure.md)。

<details data-knowledge-key="redis-data-structure">
<summary>（34）从 MQ 只拿到一条带时间戳的新消息，拿到后具体怎么截断？</summary>
</details>
<p>先把它放进该用户已有的有序集合。按时间和事件 ID 升序排，去重后若有 21 条，就删掉最前面的一条。迟到的消息如果比现有记录都早，被裁掉的就可能是它自己。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（35）另外 19 条消息在哪里？</summary>
</details>
<p>它们来自之前一直维护的用户集合，队列每次只送本次变更。集合里可以只放 ID，正文按 ID 在同一用户范围内读取。缓存丢了，就先从持久记录重建最近一批，再继续处理增量。</p>

<details data-knowledge-key="redis-cache">
<summary>（36）前面说把数据放 Redis，再用 MySQL 持久化。为什么要持久化，直接用 Redis 行不行？</summary>
</details>
<p>先看通知能不能丢、丢了有没有地方重放。只做短期展示且能重建，用 Redis 保存最近列表可以满足需求。要查历史或可靠恢复，我会先存权威记录再更新缓存。如果只用 Redis，也得验证持久化、淘汰策略和故障恢复能满足要求。</p>

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)、[数据库备份、恢复与演练](../../../knowledge/backend/ops/backup-restore.md)。

<details data-knowledge-key="redis-cache">
<summary>（37）MySQL 和 Redis 同时用，会有什么问题？</summary>
</details>
<p>两边的写入可能只成功一边。比如数据库已经提交，缓存刷新失败，用户还会读到旧列表。即使删除了缓存，先前发起的慢查询也可能把旧结果再填回来。</p>

<details data-knowledge-key="redis-cache">
<summary>（38）那直接用 MySQL 不就好了吗？</summary>
</details>
<p>可以先试。按用户、时间和稳定的排序键建合适的联合索引，只取最近 20 条，压测后如果响应时间和负载都达标，就不必再维护一份缓存。</p>

<details data-knowledge-key="redis-cache">
<summary>（39）为什么还要用 Redis，有什么好处？</summary>
</details>
<p>很多请求反复读同一个用户的最新列表时，Redis 可以直接返回已经维护好的小集合，减少数据库重复读取。要是每个列表只读一次、写得又很频繁，维护缓存的开销可能比收益还大。</p>

<details data-knowledge-key="redis-cache">
<summary>（40）有哪些办法保证 MySQL 和 Redis 的数据一致性？</summary>
</details>
<p>常见做法是先提交数据库再删缓存，失败要能重试。也可以在同一事务里记下待发送的变更，由消费者按版本刷新缓存，过期更新不能盖掉新值。这些做法仍有短暂不一致，必须立刻看到新结果时就读主库或核对版本再返回。TTL、版本比较与补偿可以帮助收敛，但延迟双删也不是强一致保证。</p>

延伸阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)、[事件存储、Outbox 与状态重建](../../../knowledge/backend/storage/event-store.md)。

<details data-knowledge-key="api-idempotency">
<summary>（41）MQ 连续发来很多条相同消息，怎么保证幂等？</summary>
</details>
<p>让同一次业务事件重投时沿用事件 ID，按接收用户和事件 ID 建非空唯一键，多租户再带租户标识。判重和通知写入一起提交，成功后再确认消息，同键不同内容要查冲突。只按用户去重会吞掉这个人的下一条合法通知。若通知还要触发短信或其它外部写入，本地数据库事务不能涵盖外部效果，要按下游认可的幂等键或结果查询进行重试。</p>

延伸阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)、[API 幂等键与重复请求处理](../../../knowledge/backend/api/api-idempotency.md)。

<details data-knowledge-key="websocket">
<summary>（42）前端轮播为什么采用 WebSocket？</summary>
</details>
<p>如果页面要实时收通知，还要频繁回传确认或修改订阅，WebSocket 可以在一条连接上双向传消息。轮播本身由前端定时切换，单纯展示并不需要双向通道。</p>

延伸阅读：[WebSocket 实时通信](../../../knowledge/backend/api/websocket.md)。

<details data-knowledge-key="sse-server">
<summary>（43）还有什么方案能实现轮播？</summary>
</details>
<p>能接受几秒延迟，可以轮询最新列表，带上版本号减少重复传输。希望服务端及时推送文本事件，可以用 SSE。无论哪一种，页面都要按用户维护列表并去重，切换账号时清掉旧数据。</p>

延伸阅读：[SSE 服务端推送与连接管理](../../../knowledge/backend/api/sse-server.md)。

<details data-knowledge-key="websocket">
<summary>（44）用 WebSocket 还会引发什么问题？</summary>
</details>
<p>网络变化会断线，慢客户端还可能让发送队列越积越多。我会用心跳发现失联，限住排队长度，重连时退避并重新鉴权。按游标补发并去重，游标太旧就重新拉当前用户的最近 20 条。长连接仍然活着不代表用户已经看到了消息；对需要送达确认的业务，应另外定义确认状态。</p>

延伸阅读：[WebSocket 实时通信](../../../knowledge/backend/api/websocket.md)。

## 两表 SQL 手写与追问

<details data-binding-status="pending_semantic_verification">
<summary>（45）两张表的 SQL 手写题（原帖未给出完整题面）</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里只能确认涉及两张表。动笔前要先拿到两表的字段、关联关系和预期输出，再核对筛选条件与重复行的处理方式。缺了这些信息，没法确定一条具体查询。</p>

<details data-knowledge-key="sql-core">
<summary>（46）为什么这么写，具体思路是什么？</summary>
</details>
<p>我会先说明结果里一行代表什么，再解释两表按什么关系匹配。要保留没有匹配项的行，得特别检查外连接和过滤条件的位置。最后用一对多、没有匹配和空值这几种情况核对行数及聚合是否正确。</p>

<details data-knowledge-key="sql-index-optimize">
<summary>（47）这个场景要给两张表加索引，怎么设计？</summary>
</details>
<p>先看各表的过滤条件、连接键和实际访问顺序。对被反复查找的一侧，检查连接键能否配合其他条件用上索引，再用执行计划和实际扫描量验证。表结构和数据分布没给出，不能直接指定列顺序，也不一定两边都要加。</p>

延伸阅读：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

## 反问环节

原帖只记下交流内容。按原帖转述，组内涉及国内广告投放、订单履约、支付结算等业务，也在建设相关的 Agent 能力。培养话题谈到从需求到交付的全栈能力，个人建议是使用 AI 时仍要靠基础知识做判断。原帖没列出具体问句，这里只保留话题。

## 补充阅读（按页面题号）

- 第 11 题的补充阅读：[数据新鲜度、完整性与管道可观测](../../../knowledge/data/pipeline/data-observability.md)。
- 第 13 题的补充阅读：[ETL / ELT 流程设计](../../../knowledge/data/pipeline/etl-design.md)。
- 第 15 题的补充阅读：[批处理、流处理与 Lambda/Kappa 背景学习（不是 SQL 选型原题绑定）](../../../knowledge/data/pipeline/batch-stream-processing.md)。
- 第 19 题的补充阅读：[数据任务编排、依赖与重试](../../../knowledge/data/pipeline/data-orchestration.md)。
- 第 31 题的补充阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)。
- 第 35 题的补充阅读：[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)。
- 第 45 题的补充阅读：[SQL 核心语法与进阶查询](../../../knowledge/data/sql/sql-core.md)。

## 参考资料

- [RabbitMQ Reliability：重投与幂等消费](https://www.rabbitmq.com/docs/reliability)
- [Redis Persistence：RDB与AOF的恢复边界](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/)
- [Doris3.x Inverted Index：过滤与查询应用](https://doris.apache.org/docs/3.x/table-design/index/inverted-index/)
- [MySQL8.4 CREATE INDEX：唯一键和NULL](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/create-index.html)
