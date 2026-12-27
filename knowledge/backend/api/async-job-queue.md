日志已经写进 MySQL，页面却还显示「导入中」。这时再点一次提交，会不会多算一笔？拿到 `202` 和 `jobId`，先用这个编号查任务。`202` 只说明受理了请求。即使后台又读到同一条日志，只要写库时能认出它已经入账，就不用再加一次。

如果一次 HTTP 请求等不完，可以把这次导入做成异步任务（Job）。消息代理（Broker）通过队列通知后台进程（Worker）来执行，任务表记录进度，Worker 在约定的时间内持有执行权，这段时间叫租约。

## 贯穿案例：SLS 日志写 MySQL，崩溃后怎么继续

假设租户 A 的一条日志事件 `e17` 要写入订单分析表。先由接入系统建立稳定事件身份，例如保留的生产端 eventId，或在可复查源位置上构造身份；不能拿用户 ID 当事件 ID，因为同一用户有多条合法日志。输入同时携带 Schema 版本，表名和列名通过允许的映射决定，字段值使用参数化查询。

这次只导入一段日志。服务校验 POST 请求后，在同一个数据库事务中写入 Job 和一条待发送的通知（outbox）。发布器把通知发到队列，Worker 拿到租约再去读日志。通知里有任务编号，日志本身还在 SLS。任务结束后，Worker 保存终态，再向队列确认这条通知已处理（ACK）。客户端随时可以通过 GET 查任务。

1. 阿里云日志服务（SLS）的消费组把日志分片（shard）分给消费者。Worker 读取批次与当前位置，校验数据，把脏记录隔离并保存可定位的原因，避免无限重试拖住整个分片。
2. MySQL 一个事务同时插入 `(tenant_id,event_id)` 唯一的处理账本与业务数据。只有首次插入成功才执行该事件的业务变化；重复事件按已保存结果处理。这里只说同一数据库事务内的幂等，跨库与外部调用另有边界。
3. 事务提交后，再把这个 shard 的消费位置（checkpoint）推进到连续处理完的地方。若 MySQL 刚提交就崩溃，重启时可能再读到 `e17`。账本里已有这条记录，业务计数不再加一。
4. 如果先推进进度再写库，崩溃后就可能跳过未落库数据。若记录账本和业务写入分成两个事务，也会出现“账本已处理，业务没写入”的丢失窗口。

再换个顺序。若同一 shard 中排在后面的 `e18` 先写好了，`e17` 还在等写入，此时把位点推过 `e18`，重启后就可能跳过 `e17`。应等这段缺口补齐，再一起推进。

[SLS 消费组文档](https://help.aliyun.com/en/sls/developer-reference/use-consumer-groups-to-consume-data)说明消费组、shard 和 checkpoint；[更新消费进度](https://help.aliyun.com/en/sls/developer-reference/update-consumption-progress-sls)说明位置的持久记录。上面的跨系统提交顺序与事件账本是工程方案，官方 checkpoint 接口不承诺 MySQL 写入恰好一次。

动态 Schema 变更时，先验证新版本映射与目标表迁移，无法解释的字段进入隔离状态。只用 `INSERT ... ON DUPLICATE KEY UPDATE count=count+1` 并不能吸收重复，反而可能重复累加；根据业务选择“同一事件仅应用一次”或“可幂等覆盖同一事实”，不要把 upsert 命令名当作语义证明。

## HTTP 提交契约

提交接口校验输入、权限、幂等键和预算。下面只摘出请求和响应的关键字段，省略了请求体等细节。

~~~http
POST /jobs
Idempotency-Key: 8d6c...

HTTP/1.1 202 Accepted
Location: /jobs/job_01J...
Retry-After: 2
~~~

响应体包含 jobId、statusUrl、eventsUrl、createdAt 和当前 state。[RFC 9110 §15.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3) 规定 `202` 表示已受理，后续仍可能失败。这里还约定客户端等 2 秒再查。**同一调用方在幂等记录有效期内**用同一键重试相同请求，服务重新鉴权后返回同一 Job。若换了文件却沿用旧键，请求指纹不符，返回冲突。换新键重建 Job 时，防止 `e17` 重复入账仍要靠事件账本。

大型输入写入对象存储，Job 只保存引用、摘要、所有者和数据分类。Job 和 outbox 一起提交后，即使发布前进程崩溃，发布器重启也能找到待发通知。若消息发出后还没来得及记下已发送，恢复时可能再发一遍。

## 案例：PDF 解析后调用模型，再执行方法

假设需求给定“PDF 解析约十几秒，再调用模型 API，最后执行一个方法”。十几秒只是题设中的解析耗时，不能当成整个任务的响应时间或实际系统的性能数据。先确认 PDF 大小、页数、是否要 OCR、方法的副作用和允许等待时间；下面是一种教学方案，不代表任何候选人的项目实现。

接入层校验文件与权限，把原文件保存为受控引用，持久建立 Job 和待发布通知后，返回 `202`、jobId 与状态地址。[RFC 9110 的 202 语义](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)仅表示已受理，最终结果须另查。Worker 按解析、模型处理、方法执行三个阶段推进，每阶段保存输入版本、产物引用、状态和错误，客户端轮询状态或订阅事件；前端断线不取消已受理任务。

![PDF 异步任务先由接入层校验上传并建立持久 Job，再由 Worker 依次解析、调用模型和校验受控动作，最后执行允许方法并保存终态；客户端凭 jobId 查询任务，副作用请求超时后先查账而不是直接重放](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/async-job-queue-pdf-model-action-v1.dark.png)
*图：长任务的状态独立于浏览器连接；模型提出动作后，应用仍负责验证和执行。*

| 阶段 | 保存什么 | 失败时如何恢复 |
| --- | --- | --- |
| 解析 PDF | 文件摘要、解析器版本、页码和文本产物 | 限制页数、内存与解析时间，坏文件终止；已验证产物可复用 |
| 模型 API | 输入与提示版本、输出和调用状态 | 对可重试错误设置总预算；文本视为不可信数据，输出必须校验 |
| 执行方法 | 允许的方法名、已校验参数、操作 ID 和真实结果 | 重新鉴权；重复调度走幂等；结果未知先查询、对账或人工复核 |

若方法由模型选择，应只暴露允许的动作与参数 Schema。模型返回的是调用建议，由应用在验证参数、资源权限和必要确认后执行，不能把输出拼成任意代码或反射调用。若方法本来固定，模型只需给出受校验数据，不必额外增加自主选工具。[官方工具调用说明](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)区分模型生成结构化调用和应用执行 client tool；这里的授权与幂等仍是系统自己的职责，并不要求使用某个模型厂商。

阶段重试必须看副作用边界：解析或模型输出丢失通常可以重新计算，但方法可能已经执行成功、只是响应丢失。[RabbitMQ 确认文档](https://www.rabbitmq.com/docs/confirms)说明未确认交付在断连后可能重投，因此不能把队列 ACK 当成端到端一次效果。使用稳定操作 ID、下游支持的幂等键与可查询结果，持久保存终态后再确认消息；不支持幂等或查询的外部方法，结果不明时进入复核，不能宣称任意重试都安全。

分别观察排队、解析、模型和动作耗时及错误，才能判断慢在哪里。并发受解析资源、模型配额和下游容量共同限制，取消则在阶段安全点生效；已执行的业务动作需要独立补偿合同。验收应覆盖解析失败、模型超时或非法输出、重复投递、执行成功但响应丢失，以及刷新后仍能查询终态。

## 状态机

下面列出常见的状态变化。遇到可恢复的错误，Worker 可以重试，所以 `running` 可以出现多次。每次更新都要检查旧状态和版本，成功写入就递增版本号。终态不能被迟到的更新覆盖。

~~~text
queued -> running -> succeeded
                 -> retrying -> running
                 -> failed
queued/retrying -> cancelled              （本轮尚未开始且没有待核实的动作）
running + cancelRequested -> cancelled   （已确认安全停止）
                          -> succeeded   （已完成，取消来晚了）
queued/retrying -> expired                （到期且没有待核实的动作）
~~~

进度用已完成的阶段或单位表示，例如 10 个文件中已有 3 个写库成功。终态保存 resultRef、errorCode、finishedAt 和状态版本。客户端可用 `ETag` 配合 `If-None-Match` 发起[条件查询](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2)，内容没变时服务端可返回 `304`。如果想只取某版本之后的变化，还得另行约定 `sinceVersion` 和变更记录。

## 消息信封与关联

通知可以携带 jobId、tenantId、attempt、deadline、priority、messageId、trace context 和 schemaVersion，Worker 按权限从数据库读任务内容。用 correlationId 关联同一次提交的状态事件和结果。同一消息重投时保留 messageId 才能据此识别重复，重新发布若换了消息编号，仍要用稳定的业务事件 ID 去重。

[AsyncAPI 3.0.0](https://www.asyncapi.com/docs/reference/specification/v3.0.0) 用 channels、operations、messages 和 correlationId 等描述通道、操作、消息及其关联。这里可以写明 submit、started、progress、completed、failed 和 cancelled 消息及其 Schema。具体协议支持的队列、路由等设置放在相应的 bindings 中。领域契约无需向所有客户端暴露临时的 Broker 拓扑。

## ACK 不是 exactly-once

### RabbitMQ 可靠性沿发布、路由、保存与消费分别检查

先区分两个方向：**publisher confirm** 告诉生产者 Broker 对发布承担了什么责任；**consumer ACK** 告诉 Broker 这次投递已处理。两者不能互相代替，发布端拿到确认并不表示业务已经消费完成。业务数据库与发布之间的缺口先由前述同库 outbox 和可恢复发布器衔接，消息携带稳定的业务事件 ID。

发布器还要检查消息是否进入预期队列。[RabbitMQ 的确认时机](https://www.rabbitmq.com/docs/confirms#when-publishes-are-confirmed)说明，无法路由到任何队列的消息也可能收到发布确认；使用 AMQP 0-9-1 的 `mandatory` 发布时，应同时处理 `basic.return`，不能只见 `basic.ack` 就把任务记作已入队。权限、交换机和绑定配置同样需要验证；发送 API 返回或写入客户端缓冲区也不是 Broker 确认。

如果目标是跨重启保存消息，要核对队列的持久属性与消息的 persistent 发布方式，并等待对应发布确认。对路由到 durable 队列的 persistent 消息，官方确认合同涉及落盘；对 quorum 队列，确认涉及法定数量副本接受。是否采用复制队列要根据节点故障目标决定，“部署了多个集群节点”不能单独证明队列内容已复制。[Reliability Guide](https://www.rabbitmq.com/docs/reliability#clustering)把拓扑冗余和消息内容复制分别说明。[TTL](https://www.rabbitmq.com/docs/ttl)、[队列长度与溢出策略](https://www.rabbitmq.com/docs/maxlength)也可能按配置移除或拒绝消息，可靠性合同必须同时说明这些边界。

消费端关闭自动确认，校验消息并完成受约束的业务处理，在业务结果与幂等记录持久提交之后再 ACK。比如事件 `job42` 已在队列中，但发布确认在网络中丢失，发布器可能重发；如果业务已提交而消费 ACK 丢失，也可能重投。两个窗口都需要稳定事件身份与幂等，不可把新重试 ID 当作新的业务事件。失败按可恢复性有限重试或隔离，断连后恢复消费；“不丢失”须以已约定的保存、复制、重试和故障范围说明，不能承诺任意故障下端到端恰好一次。

### Redis 已预扣，发消息前崩溃怎么办

不能把“Redis Lua 扣减成功”直接写成“业务已可靠受理”。若随后应用崩溃、尚未发送 MQ，消费者看不到这次操作；事后在数据库写 outbox 也不能回头让 Redis 与数据库成为同一事务。先定义库存事实源、预占状态与唯一操作 ID，再选择恢复路径。

若数据库保存权威库存，可在同库事务中保存预占/订单状态和 outbox，由可靠发布器投递，Redis 只作可重建视图。若确实先在 Redis 预占，至少要让库存变化与可恢复的操作记录共享 Redis 内的原子边界；例如在受控脚本中校验后写预占记录及待转发 Stream，再由转发器恢复发布。这个方案仍须处理脚本错误、同槽约束、AOF/复制的丢失窗口，以及 Stream 正文和待确认记录的保留，不能承诺故障后永不丢失。

[Redis 脚本](https://redis.io/docs/latest/develop/programmability/)提供服务器内的原子执行边界，[Streams](https://redis.io/docs/latest/develop/data-types/streams/)提供追加日志和消费组能力；将它们组合为库存恢复协议是这里的教学设计。转发器投递成功后、保存进度前崩溃可能重发，所以消费者仍以稳定操作 ID 做同库去重与业务更新，提交后再确认。恢复器按操作记录和权威库存对账，不能仅从“当前 Redis 总库存减了多少”猜出丢失的是哪些订单。

[RabbitMQ Reliability Guide](https://www.rabbitmq.com/docs/reliability) 解释了两种确认各自转移的责任。采用手动确认时，如果 Worker 已提交业务，连接关闭时 Broker 仍没收到 ACK，未确认消息会重新入队，其他消费者可能再收到它。

[RabbitMQ Confirms](https://www.rabbitmq.com/docs/confirms)进一步说明消费者确认和重投机制。Worker 按“读取任务 → 获取租约 → 执行 → 持久化终态 → ACK”顺序。重复消息看到任务已终态便 ACK。同一数据库内的业务变更与幂等账本要在同一事务提交；外部副作用还需要对方支持幂等键、查询或补偿，单独记录 operationId 不能保证它不会重复。

收到通知就 ACK、随后只靠进程内存执行，进程崩溃就可能丢掉这次执行机会。反过来，若要等整份 PDF 处理完再 ACK，也要核对[消费确认超时](https://www.rabbitmq.com/docs/consumers)。以 RabbitMQ 4.4 的 quorum 队列为例，超时后消息会重新入队，即使原 Worker 还在运行。

## 保序先定义范围，再约束提交效果

“消息按序”要说明是一个生产通道的入队顺序、消费者收到的顺序，还是业务变更最终提交的顺序。[RabbitMQ 的消息排序说明](https://www.rabbitmq.com/docs/queues#message-ordering)指出，单通道发布的消息按发布顺序入队；多个通道会交错，优先级和重投会影响实际交付。即使按序收到，两条消息交给并行任务后，耗时不同也可能让后收到的任务先提交。

若要求同一订单的变更按序生效，可按订单 ID 分区，并让同一分区串行处理到持久提交；不同订单仍可并发。教学例子中，订单状态已应用到版本 7，事件 9 先到而 8 未到，不能只因 9 是新消息就直接应用：按业务合同等待或补查缺口，再用条件更新检查预期版本。重复的旧事件也应结合事件账本处理，而非再次改变状态。这里的版本约束是应用方案，不是 Broker 自动提供的保证。

重试队列、DLQ 重放与分区迁移也要遵守相同范围。前一事件失败时，是阻塞该实体、核对权威状态后跳过，还是补偿后继续，应有明确规则；把失败事件移走后立即执行后续事件，可能破坏依赖。保序、幂等与防丢失分别解决不同问题，只有在约定的范围内一起验证，才能说明业务效果符合要求。

## RocketMQ 5.x：消息类型与组内顺序

### 先说明消息要表达哪种合同

[RocketMQ 5.x 的 Topic 领域模型](https://rocketmq.apache.org/docs/domainModel/02topic/)区分以下四类消息。它们表达的投递或一致性要求不同，不能把“异步发送”“广播消费”等调用方式或消费模式混进同一张消息类型清单。

| 类型 | 主要合同 | 需要另行保证的事 |
|---|---|---|
| Normal，普通消息 | 普通异步通知，不附加 FIFO 或指定时刻可见的语义 | 业务幂等、失败恢复与保存范围 |
| FIFO，顺序消息 | 在满足生产与消费条件时保证同一 MessageGroup 内的顺序 | 业务顺序来源、同组串行处理和失败后的处置 |
| Delay，定时/延时消息 | 在有效的指定时间到达后变为消费者可见 | 到期业务校验；可见不等于立即执行，也不自动生成下一周期 |
| Transaction，事务消息 | 协调消息发布与生产端本地事务的最终一致性 | 下游正确处理、重试与幂等，不提供任意下游数据库的全局原子提交 |

事务消息先保存暂不可投递的半消息，再根据本地事务结果提交或回滚；结果不明时由事务检查器回查本地事务事实。[官方事务消息流程与使用限制](https://rocketmq.apache.org/docs/featureBehavior/04transactionmessage/)明确区分生产与本地事务的一致性、下游消费结果以及异步中间状态。不能因为使用 Transaction 类型，就跳过本地事务状态记录或消费者幂等。

5.x 按 Topic 规划消息类型，发送消息与 Topic 类型应一致，FIFO 消息应发往 FIFO Topic。还应核对 Broker 的 `enableTopicMessageTypeCheck`、实际 SDK 和部署版本，不能只凭文档名称推断运行中的类型校验开关。下面讨论的是 5.x 的 MessageGroup 合同，不能直接套成旧版客户端的选队列代码。

### FIFO 要让生产顺序、存储顺序与处理完成顺序接起来

[官方顺序消息文档](https://rocketmq.apache.org/docs/featureBehavior/03fifomessage/)以 MessageGroup 确定保序范围。同组消息进入同一队列；多个组可以共用一条队列，但跨组没有全局先后保证。把 `orderId` 作为组标识，是“同一订单有序、不同订单可并行”的教学选择，不意味着所有订单共用一个串行组。

1. **生产端先有确定的顺序。** 官方生产顺序条件是单生产者串行发送。同一个组名无法替多个进程或多个竞争线程判断“创建、支付、取消”哪个业务事件先发生。若来源本身并发，应用须先建立顺序来源，不能靠到达 Broker 后再猜。
2. **消费组使用有序投递，处理后才提交结果。** 只配 FIFO Topic 和 MessageGroup，却使用并发乱序消费，仍不足以保证效果顺序。PushConsumer 应在监听处理完成后返回结果；SimpleConsumer 即使一次取得多条，也要遵守同组的接收、处理、确认顺序。收到后马上确认，再把业务丢给无序线程池，会让后一个事件先提交。
3. **失败与重投仍有业务边界。** 顺序消息重试可能阻塞后继，重试也有上限。前一事件被隔离或重试耗尽后，不能把“后继可以继续”理解为前一业务变化已经成功；应按实体版本、缺口复核或补偿合同决定是否继续。同一事件重投仍需幂等。

教学例子是订单 A 的 `A1 创建 → A2 支付 → A3 发货` 使用一个组，订单 B 使用另一个组。A2 失败时，不能为了加速直接让 A3 完成；B 的工作则可在可用队列、Worker 和下游容量允许时并行。这里的业务状态约束需要应用实现，消息类型不会替业务做校验。

### 保序会约束并行度，具体吞吐仍要测量

同组串行处理减少了可同时执行的工作，慢消息、反复重试和热点组会增加后续等待；把所有事件塞进一个组，往往把本可并行的业务也串行化。细分为真正需要共同顺序的实体组可扩大并行空间，但扩容消费者不能消除某一个热组内部的顺序依赖。官方也建议避免把大量消息集中到一个组。

| 分组方式 | 可以保住的顺序 | 并行与等待的代价 |
|---|---|---|
| 所有订单同一组 | 在生产、消费条件都满足时覆盖整个组 | 全组受同一串行路径和慢事件影响 |
| 每个订单一组 | 各订单内部；订单之间没有全局顺序 | 可跨组并行，仍受队列分布、热订单和下游容量限制 |
| 把同一订单随意拆成多个组 | 只能各组内部有序 | 增加并行会失去原先要求的订单内顺序 |

例如每条消息持久处理需 10 ms，且某组只能串行完成、没有重试时，该路径理想上限约为每秒 100 条；这是忽略网络和调度成本的教学估算，不是 RocketMQ 基准测试。实际应比较组分布、队列数量、消费者模式、处理耗时和重试率，再观察吞吐与尾延迟，不能承诺固定的性能下降比例，也不能说顺序消息只能有一个消费者。

## 扫表与 Kafka 双 Topic 怎样管理长任务

先分清状态存放在哪里，以及谁触发执行。“扫表”应指按 `state/nextRunAt` 等索引分批找候选，而不是每轮读取整表；找到候选后仍要条件领取或取得租约。以 PostgreSQL 为例，[SELECT 锁定子句](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)说明 `SKIP LOCKED` 可供多个消费者避免争抢已锁行，也提醒它产生不一致视图，适用于队列式访问而非一般查询。领取事务要短，长时间业务执行不能一直占着数据库行锁。

| 方案 | 主要收益 | 需要承担的成本与故障处理 |
| --- | --- | --- |
| 持久任务表 + 周期扫描 | 状态、取消和到期查询集中；可以重新找到遗漏任务 | 扫描频率影响唤醒延迟；索引、批大小、竞争和数据库负载要受控 |
| 任务 Topic + 结果/状态 Topic | 执行通知与结果流解耦；多类订阅者可分别处理 | 要关联 jobId/attempt/version，处理重复、乱序、丢确认、保留期与状态投影恢复 |
| 任务表 + 事件通知 + 补偿扫描 | 通知加快唤醒，任务表保留可查询真相，扫描找回长期未推进项 | 组件更多，需要 outbox、幂等领取和对账；不能把双写当成原子事务 |

“双 Topic”只是应用对通道职责的划分，不是 Kafka 自动提供的长任务状态机或延迟调度功能。例如任务 Topic 发出 `job-7/attempt-2`，结果 Topic 回报同一任务的状态版本；结果消费者按版本幂等更新查询视图，旧 attempt 的迟到消息不能覆盖新状态。任务被消费也不表示已完成，业务终态仍须持久确认。

工程选型从可容忍唤醒延迟、积压任务数、事件扇出、恢复时限和现有运维能力开始。低频任务可以先用有界索引扫描；需要事件分发时引入消息通道，但仍保留找回卡住任务的途径。以上是可比较的设计方案，不表示来源项目已经采用其中某一种。

## 租约、重试与 DLQ

任务表用 leaseOwner、leaseUntil 和 fencingToken 记录谁能执行、有效期到哪、这是第几次授权。心跳为当前持有者续租。假设 A 暂停到租约过期，B 接手时把令牌从 7 升到 8。A 恢复后带 7 写结果，数据库要检查当前令牌和租约，拒绝这次写入。只在日志里记下 7，拦不住旧写入。外部调用也要单独核对下游能否拒绝旧请求或按操作 ID 去重。租约过期后，还要靠重投或扫描器找到待接管的任务。

重试只用于瞬态错误，使用指数退避、jitter、maxAttempts 和总 deadline。参数、权限、策略和永久业务错误直接失败。Retry-After 超过剩余 deadline 时不再重试。每次 attempt 记录错误类别与依赖。

DLQ 是隔离区，不是垃圾桶。消息进入原因、原队列、最后错误、attempt 和对应 Job 可查询；重放先修复根因、验证幂等，并通过受审计工具生成新调度事件。无限自动把 DLQ 倒回原队列会制造循环事故。

## 状态查询与事件流

每次查询 `GET /jobs/{id}` 或订阅进度都要核对调用方的权限。结果含敏感内容时可按[缓存规则](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.5)返回 `Cache-Control: no-store`。允许客户端保存的状态可用条件查询。

[WHATWG SSE §9.2.4](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header) 规定，EventSource 重连时，若记住的事件 ID 非空，会用 `Last-Event-ID` 把它传回服务端。服务端还得保留可重放的事件，游标太旧就重新查任务快照。WebSocket 需要自行约定重连游标。

客户端即使错过 progress 也能查到终态。若约定终态事件至少投递一次，就得约定客户端如何确认收到事件，服务端持久保存并重发未确认的事件，消费者按 jobId + stateVersion 去重。仅靠 SSE 重连没有这项保证。

## 取消、过期与保留

这里用 `POST /jobs/{id}/cancel` 请求取消，保留 Job 供客户端查结果。尚未开始时，取消和开始竞争同一条记录。已经运行时先记 `cancelRequested`，等 Worker 在安全点确认停止。已提交的业务变化要保留记录，需要撤销时再判断能否补偿。

到了 deadline 就不再发起新的业务动作。还在排队的任务可以标为 `expired`。如果 PDF 流程的最后一个方法已经发出，响应却没回来，此时只能确定等待超时。先按操作 ID 查结果，查不到就转人工复核，不能靠过期或取消推断它没执行。执行时限与数据保留期分开，保留足够的查询、幂等重试和审计时间后，再按策略清理输入、结果、事件和备份。

## 测试和观测

测试覆盖数据库提交后发布前崩溃、重复消息、终态保存后 ACK 前断线、双 Worker 租约竞争、429 退避、永久错误、取消竞争、事件流断线、DLQ 重放和 Broker 故障。断言状态版本递增、终态不被覆盖、满足已约定幂等合同的效果不重复、终态可查询。以下讨论为设计说明，没有声称这些故障试验已在本系统执行。

指标包括提交率、队列深度、最老年龄、排队与执行分位数、active lease、redelivery、retry、DLQ、取消延迟和每租户公平性。通过 jobId、messageId、traceId 和 operationId 可以从 HTTP 一直追到副作用。

## 面试口述与教学补充

可以这样说：“队列解决可靠通知、缓冲和解耦，不代替业务状态。业务提交后再 ACK 或推进 checkpoint，崩溃可能导致重投，所以同库变更和事件去重要在同一事务完成。租约与版本防止旧 Worker 覆盖新状态，外部效果仍取决于对方的幂等合同。202 只说明受理，客户端还需能查到持久终态。”

以下为教学模拟追问，不是来源面经原题：

- **MySQL 已提交但 SLS 进度未更新怎么办？** 再读同一事件，唯一事件账本阻止重复业务变更，再推进进度。
- **下游 HTTP 不支持幂等，而且请求超时了，能直接重试吗？** 超时不证明未执行；先查询或对账，无法判断时进入复核/补偿，不能承诺一次效果。
- **取消发生在写库之后，还能返回已取消吗？** 保留已提交事实，按合同区分停止后续工作与撤销已有结果；不能靠删除 Job 擦掉副作用。

## 小结

再看开头的重复提交。同一调用方在有效期内用同一幂等键重试原请求，重新鉴权通过后，查到的仍是同一个 Job。队列重投通知时，Worker 先查 Job 的状态和租约。若 SLS 重放的是日志 `e17`，就查同库事务写入的事件账本。这三处各有自己的去重依据，任何一个 ACK 都回答不了全部问题。

## 延时消息、死信与周期任务分开设计

RocketMQ 5.0 的[延时消息文档](https://rocketmq.apache.org/docs/featureBehavior/02delaymessage/)描述先存入定时存储、到指定时刻转为可投递消息的机制；该文档给出默认最大 24 小时的时间范围，其他部署参数需另核对。投递到期不保证消费者立即执行，也不表示自动周期重复。旧版本的延时级别接口不能与 5.x 的时间戳方式混写。

RabbitMQ 的 TTL 限制消息存活期，死信交换机路由过期、拒收等条件下的消息；配合可形成某些延迟模式。但[TTL 文档](https://www.rabbitmq.com/docs/ttl)说明了过期处理与队头等边界，不能把它当精确计时器，也不能把死信本身说成周期调度。

若需求是“每 30 天更新”，先确定固定时长还是按日历周期，再保存 scheduleId、nextRunAt 和已生成周期。持久调度器查到期任务，生成带 periodId 的幂等 Job；成功或按约定失败策略推进下一期。漏跑如何补、重复扫描如何去重、远端故障如何恢复，都属于周期合同。仅一条 30 天延时消息没有表达下一周期和恢复规则。

## 到期是业务事实，延迟消息只是触发器

优惠券等权益是否可用，应由权威状态和可信时间下的截止时间决定，而不是由“过期消息是否已被消费”决定。[RocketMQ 延迟消息文档](https://rocketmq.apache.org/docs/featureBehavior/02delaymessage/)明确说明故障重启和同一时间大量消息等因素可能导致投递延迟；这不是业务可忽略到期校验的理由。

教学上可在使用权益时检查当前有效期与状态，并在真正核销的事务或条件更新中再次保护这些条件。到期消费者只对仍符合条件的状态执行幂等变更；旧版本消息不能无条件覆盖续期或已核销的新状态。时间单位、时钟来源、状态版本和并发写入边界要形成明确合同。

补偿扫描可以依据权威到期索引与水位查找漏处理项，并通过同一幂等路径收敛。它不替代实时使用时的判断。积压治理则另查生产速率、消费耗时、重试与下游容量，避免为了消化过期任务继续制造无意义重试；消息已到达或已 ACK 都不能单独证明业务终态正确。

## 高提交率的可取消延迟任务怎样设计

延迟任务比普通后台 Job 多一个条件：即使 Worker 有空，也不能早于 `dueAt` 开始。先约定延迟范围、允许的到期误差、受理后是否允许丢失，以及取消到底承诺“未开始”还是“尽力停止”。每秒约一万次提交只是接入负载；到期速率、任务停留时长和同一时刻集中到期的分布，才共同决定索引规模和调度容量。下面是一种教学设计，不代表任何来源项目采用了它，也不是该提交量下已经压测通过的方案。

### 时间索引找候选，任务状态决定执行权

任务记录至少关联 `jobId`、`dueAt`、参数或参数引用、主体、状态、版本及租约。提交先校验时间范围与幂等键，再按已约定的耐久性边界保存记录；时间索引只是可重建的候选入口，不是额外一份可独立决定执行的业务事实。

一个选择是以关系库保存任务事实，并建立支持 `state + dueAt + jobId` 条件的索引；实际索引顺序与查询计划须按目标数据库和数据分布验证。另一个选择是用 Redis Sorted Set 按 `dueAt` 分数找候选，另存参数与权威状态；[Redis 有序集合文档](https://redis.io/docs/latest/develop/data-types/sorted-sets/)提供按分数排序、范围读取与成员删除的能力。范围读取后再单独删除仍有竞争，不能把“读到了同一批”当成某个实例已取得执行权；跨 Redis 与数据库写入也没有天然共同事务。

到期扫描按 `(dueAt, jobId)` 等稳定顺序读取至多 B 条候选，再以状态、版本和租约条件原子领取，写入当前 owner 与 fencing token。只有领取成功且执行前状态仍允许的 Worker 才能开始。关系库的一种实现手段是行锁配合跳过已锁行；[PostgreSQL 的 SELECT 文档](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)明确指出 `SKIP LOCKED` 可用于多个消费者访问类似队列的表，但会提供不一致视图，不适用于一般查询。这里是说明可选机制，不把 PostgreSQL 语法当成所有数据库的通用 API，也不应持有数据库事务直到耗时任务执行结束。

### 取消与开始必须竞争同一个状态

任务尚未开始时，取消接口条件更新为 `cancelled`，开始接口条件更新为 `running`；两者在同一权威状态和版本上竞争，只有一个能从同一旧版本成功。若 Worker 已领取但未开始，取消仍必须影响这份权威记录，Worker 执行前重新检查；只从 Sorted Set 移除成员，无法阻止已读取候选的 Worker。

下图把待执行记作 `pending`，把领取后成功切到 `running` 的那一步简写成「Worker 领取」。若领取和开始分开实现，拿到租约后仍须通过开始时的条件更新。下排的停止请求也要等 Worker 确认，才知道任务最终停下了没有。

![延迟任务的开始与取消：待执行（含已领取未开始）时 Worker 条件开始与用户取消竞争，只有一方成功；已经运行时取消只记录停止请求，Worker 在安全点停下并确认后才算已取消，若来不及已经做完则保留已完成，不被取消覆盖](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/async-job-queue-cancel-states-v2.dark.png)
*图：上排是正常路径；左边的取消只在任务还没开始时生效，运行中的取消要等 Worker 确认停下，来不及就保留已完成。*

如果已进入 `running`，接口只能按合同请求停止，并返回“请求已记录”“停止处理中”或“已完成”等真实状态。Worker 在安全点停止新工作；外部调用已经发出时还要查询或对账，不能把中断线程、关闭连接或删除记录当成撤销副作用。租约过期可能让另一个 Worker 接管，所以条件领取只限制当前所有权，不单独保证外部效果恰好一次；稳定操作 ID 与下游幂等合同仍然必需。

### 每次取多少、多久轮询

设一轮最多领取 B 条、每轮间隔为 T 秒，单个扫描器的理想领取上限约为 B/T 条每秒；这只是忽略查询、竞争、空批和失败的容量估算。若实际到期速率是每秒一万条，B=1000、T=0.1 秒恰好达到这一理想值，已经没有现实余量，不能因此宣布满足负载。还要分开验证领取能力与 Worker 真正完成任务的能力。

空闲时可根据最早到期时间唤醒，并设最大休眠间隔处理新插入的更早任务或漏通知；繁忙时以有限批次持续领取，受可用 Worker 和下游容量背压。固定轮询还会增加至多约一个轮询周期的基础等待，实际尾延迟还包含存储、竞争和排队。分片可以分散负载，但要保留每个分片的公平处理、状态一致性与恢复路径，不能让一个热门时间点饿死其他到期任务。

观察到期积压数、最老到期延迟、批次填充率、领取冲突、空扫比例、执行耗时、取消生效延迟与租约恢复次数，再调整 B、T、分片和并发。任务在同一时刻集中到期时，平均提交 QPS 无法替代这一突发场景的测试。

### 要不要数据库，先问什么必须在故障后保留

若任务可丢失且可重建、只在单进程内短暂停留，内存堆与 `jobId` 索引可能足够；跨重启恢复、可查询终态、长延迟、取消审计或跨实例状态竞争则需要相应外部事实源。外部事实源不只指关系库，选择仍须核对写入确认、持久化、复制和恢复的实际合同，不能只凭产品名作保证。

任务存续量可先用“提交速率 × 平均等待时长”估算：若持续每秒一万条、平均等待一小时且尚未执行，等待任务约为三千六百万条。这是稳定流量下的教学估算，尚未计入参数大小、索引开销、重试、结果与保留期；它说明延迟跨度与数据体积可能比单一 QPS 更影响选型。最后用故障试验验证受理后崩溃、到期扫描双实例、领取后崩溃、开始与取消同时到达、租约过期和副作用结果未知，不能用正常路径跑通代替恢复证据。

## 为什么选 RocketMQ，而不是 Kafka

应从消息合同和团队已有能力解释选型，而不是背某产品“更快”。[RocketMQ 的 Topic 模型](https://rocketmq.apache.org/docs/domainModel/02topic/)区分普通、顺序、延时和事务等消息类型；[Kafka 的官方介绍](https://kafka.apache.org/40/getting-started/introduction/)强调持久事件流、按分区顺序读取、保留历史和多消费者独立处理。两者都有持久化、重试和顺序边界，可靠性仍依赖部署与应用协议。

| 主要需求 | 可优先评估的方向 | 还需验证 |
| --- | --- | --- |
| 订单等业务事件，需要既有延时、事务消息和失败处理流程 | 团队熟悉的 RocketMQ 消息模型与客户端 | 当前版本、投递延迟、回查与重试语义 |
| 日志或行为事件，多个下游独立订阅，保留后重放和流处理 | Kafka 的分区日志及生态 | 分区键、保留期、消费位点、积压恢复 |
| 两者都能满足的普通异步任务 | 优先已有成熟运维、监控和故障演练的一方 | 端到端成本与业务基准压测 |

RocketMQ 事务消息协调的是本地事务结果与消息可投递状态，仍需要事务回查，不能自动原子提交所有消费者的数据库。Kafka 的事务也有自己的参与范围，不能由名称推出跨任意外部系统的 exactly-once。具体业务写入仍需幂等、outbox 或对账等机制。

引入队列主要换取解耦、削峰和独立扩缩容，同时把同步失败转成需要追踪的异步状态。必须增加消息键与状态查询、失败重试和死信处理、积压告警、数据保留、容量与运维成本。对低吞吐、必须立即返回结果的简单调用，队列未必比带超时的直接调用更合适；队列积压也只是延后压力，不会凭空增加下游处理能力。

## 练一练

### 高频考点题 1：位点和落库的顺序

Worker 从 SLS 消费日志写 MySQL，应该先做哪一步？

- A. 先推进消费位点，再写库
- B. 两步并行执行，谁先完成都可以，结果一样
- C. 事务内写库和账本，提交后推位点
- D. 不推进位点，每次都从头开始读

**答案：C。** 先推进位点再写库，崩溃后会跳过未落库的数据；账本用唯一键去重防止重复写。

### 高频考点题 2：提交接口返回什么

异步 Job 的提交接口，响应里最应该包含什么？

- A. 任务的最终结果
- B. jobId、状态查询地址和当前状态
- C. 一个预计完成的百分比数字
- D. 只返回 200 OK，不带任何信息

**答案：B。** 常用 202 Accepted。大型输入本体单存，Job 保留引用、摘要、所有者及权限等元数据。

### 高频考点题 3：进度怎么表示

异步任务的进度应该怎样表示？

- A. 让模型随便估一个百分比
- B. 不提供进度，完成时再通知
- C. 按已经运行的时间估算百分比
- D. 用有证据的阶段或已完成单位

**答案：D。** 进度要能被验证，比如已处理 3/10 个文件，而不是编造的数字。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团小象超市后端一面：写时复制、并发与消息](../../../interview/meituan/base/meituan-base-1.md)
- [快手 AI 全栈一面：分布式锁、线程池与 AI 编码](../../../interview/kuaishou/ai/kuaishou-ai-20.md)
- [美团容器平台 JAVA 一二面：消息一致性、MCP 权限与代码审查](../../../interview/meituan/ai/meituan-ai-5.md)
- [阿里云 Agent Infra 一面：SGX、吞吐与日志写入](../../../interview/alibaba/ai/alibaba-ai-8.md)
- [MiniMax 平台研发一面：数据可靠性、反馈闭环与 GMP](../../../interview/minimax/ai/minimax-ai-1.md)
- [美团一面：消息保序与双跑边界](../../../interview/meituan/ai/meituan-ai-10.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [腾讯 WXG 一面：跨语言 RAG、消息幂等与算法](../../../interview/tencent/base/tencent-base-3.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [快手 AI 应用实习面试：模型服务、RAG 与分类评估](../../../interview/kuaishou/ai/kuaishou-ai-15.md)
- [字节后端与 Agent 开发二面：本体平台、延迟任务与注意力](../../../interview/bytedance/base/bytedance-base-81.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../../interview/tencent/ai/tencent-ai-35.md)
- [拼多多提前批一面：Agent 超时、消息可靠性与线上排障](../../../interview/pinduoduo/ai/pinduoduo-ai-2.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [阿里国际 AI 应用研发一面：JDK 8、消息可靠性与 RAG](../../../interview/alibaba/ai/alibaba-ai-25.md)
- [美团本地核心一面：缓存一致性、库存故障与 Agent 记忆](../../../interview/meituan/ai/meituan-ai-4.md)
- [蚂蚁大模型应用秋招一面：记忆评测、事务日志与消息积压](../../../interview/antfin/ai/antfin-ai-11.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [腾讯混元后台开发二面：推理调度、队列与缓存故障](../../../interview/tencent/ai/tencent-ai-30.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [快手效果营销实习一面：意图路由、模型容错与业务校验](../../../interview/kuaishou/ai/kuaishou-ai-18.md)
- [美团服务零售二面：RAG 评测、短链与学习复盘](../../../interview/meituan/base/meituan-base-3.md)
- [字节后端与 Agent 开发一面：Java、数据库治理与系统设计](../../../interview/bytedance/base/bytedance-base-82.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
- [美团 AI 应用开发一二面：索引、AQS 与注册唯一性](../../../interview/meituan/base/meituan-base-4.md)
<!-- interview-source-history:end -->

## 参考资料

本次核验于 2026-10-02：AsyncAPI 使用 3.0.0；RabbitMQ 与 SLS 为滚动文档。代码和 HTTP 信封是未在完整服务运行的示意。

- [AsyncAPI Specification 3.0.0](https://www.asyncapi.com/docs/reference/specification/v3.0.0)
- [Anthropic：Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)（用于区分模型的结构化调用建议与应用执行，PDF 示例并不限定厂商）
- [RabbitMQ：Reliability Guide](https://www.rabbitmq.com/docs/reliability)
- [RabbitMQ：Consumer Acknowledgements and Publisher Confirms](https://www.rabbitmq.com/docs/confirms)
- [RabbitMQ：消息与队列 TTL](https://www.rabbitmq.com/docs/ttl)
- [RabbitMQ：队列长度与溢出策略](https://www.rabbitmq.com/docs/maxlength)
- [SLS：消费组与 shard 消费](https://help.aliyun.com/en/sls/developer-reference/use-consumer-groups-to-consume-data)
- [SLS：更新消费进度](https://help.aliyun.com/en/sls/developer-reference/update-consumption-progress-sls)

- [RFC9110：202 Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)（2022）
- [WHATWG HTML：Last-Event-ID](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header)（滚动文档，核验于2026-10-02）

- [Redis — Programmability](https://redis.io/docs/latest/develop/programmability/)
- [Redis — Streams](https://redis.io/docs/latest/develop/data-types/streams/)
- [RocketMQ 5.x：Topic 消息类型与类型校验](https://rocketmq.apache.org/docs/domainModel/02topic/)（消息类型和 FIFO 补充核验于 2026-11-06；运行配置需单独核对）
- [RocketMQ 5.x：Ordered Message 与 MessageGroup](https://rocketmq.apache.org/docs/featureBehavior/03fifomessage/)
- [RocketMQ 5.x：Transaction Message 的流程与边界](https://rocketmq.apache.org/docs/featureBehavior/04transactionmessage/)

- [Redis：有序集合、按分数读取与成员删除](https://redis.io/docs/latest/develop/data-types/sorted-sets/)（延迟任务候选索引补充核验于 2026-11-16）
- [PostgreSQL：SELECT 行锁与 SKIP LOCKED 的队列表场景](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)（滚动文档，核验于 2026-11-16）
- [Kafka 4.0 官方介绍：事件保留与分区消费](https://kafka.apache.org/40/getting-started/introduction/)
