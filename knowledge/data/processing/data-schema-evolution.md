Schema 演进不是“新 schema 能否注册”，而是不同版本的读者与写者在滚动发布、回放历史和灾难恢复时能否彼此理解。每次变更都要从两个方向推演：旧读者读新数据，以及新读者读旧数据；只验证当前最新版本，会漏掉最危险的跨版本组合。

![数据 Schema 演进的兼容矩阵，看的是 writer 和 reader 两个版本的组合。旧 writer 配旧 reader、新 writer 配新 reader 是同版本，自然能读。旧 writer 写的数据被新 reader 读，叫后向兼容（backward），通常先升级 reader；新 writer 写的数据被旧 reader 读，叫前向兼容（forward），通常先升级 writer。完全兼容（full）等于前向加后向，滚动发布时两种组合都会出现。另外三点：兼容规则取决于序列化格式，Avro 用 writer schema 和 reader schema 一起解析，Protobuf 看字段编号；Schema Registry 不是全部防线，运行时还要处理未知 schema 和 registry 不可用；确实要破坏性变更时，新增字段或新事件版本，双轨迁移后再停掉旧的。CI 要保存真实历史样本，覆盖旧写新读、新写旧读、未知字段和未知枚举](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/data-schema-evolution-compatibility-matrix-v2.dark.png)
*图：兼容性描述的是 reader/writer 版本关系；部署顺序、历史回放和格式规则必须一起验证。*

## 先明确兼容方向

[Confluent Schema Evolution](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html)把常见模式定义为 backward、forward 和 full compatibility。以“新 schema”作为判断主体：

- backward：新 reader 能读取旧 writer 产生的数据；
- forward：旧 reader 能读取新 writer 产生的数据；
- full：两个方向都成立；
- transitive：新版本要与全部历史版本比较，而不只与上一版比较。

不同团队有时用词方向相反，因此契约里应写出 reader/writer 组合，而不只写“向后兼容”。是否需要 transitive 取决于保留数据、离线重放和消费者升级周期：只要多年历史仍会被新程序读取，就不能只关心相邻版本。

## 兼容性取决于序列化格式

规则不能脱离 Avro、Protobuf 或 JSON Schema 泛化。[Avro 规范](https://avro.apache.org/docs/current/specification/)通过 writer schema 与 reader schema 的解析规则处理字段增加、删除、别名和默认值。增加有默认值的字段常能让新 reader 读取旧数据，但默认值用于读取缺失字段，不会神奇地改写历史记录。

Protobuf 的字段号进入 wire format，删除字段后应保留编号和名称，避免未来误用；JSON 消费者是否忽略未知字段则取决于验证器和代码。`string` 改成 `int`、修改枚举语义或把 optional 变 required 通常都不是安全的小改动。

语法兼容也不等于语义兼容。把 `amount` 单位从元改成分，schema 仍是整数，但消费者结果会错一百倍。字段描述、单位、时区、空值含义、枚举扩展策略和 owner 都属于数据契约。

## 按协议安排发布顺序

假设要新增 `risk_level`。如果旧消费者会忽略未知字段，可以先升级 reader 使其接受缺失字段，再升级 writer 发送新字段；若旧 reader 对未知字段报错，则必须先让所有 reader 宽容，或使用新 topic/API 版本。

典型安全流程：

1. 在 registry CI 中验证目标兼容模式；
2. 发布能同时读取旧新形状的消费者；
3. 等待所有在线和批处理消费者完成升级；
4. 发布新 writer，并逐步放量；
5. 观察反序列化错误与字段使用；
6. 超过回滚窗口后再废弃旧字段。

“所有消费者”包括数据仓库作业、重放工具、移动端和长期离线客户端。没有消费者清单，就无法证明 Contract 阶段安全。

## Schema Registry 不是全部防线

Registry 提供版本、兼容检查和 schema ID，但运行时仍要处理未知 schema、registry 暂时不可用、缓存和权限。消息应携带可解析的 schema 标识；消费者缓存已用 schema，但不能在离线时随意把未知载荷当 JSON 猜测。

权限分离 producer 注册、兼容策略修改和只读获取。默认策略由平台设置，例外需要 owner、原因和过期时间。删除 schema 版本会破坏历史回放，应采用受控弃用，而非为了列表整洁清理。

## 破坏性变更与双轨迁移

确实需要改变类型或语义时，新增字段或新事件版本：同时产生 old/new，消费者迁移后停止 old。对于计算昂贵的历史回填，明确旧记录如何解释，是使用默认值、按事件时间重算，还是标记 unavailable。

不要让双写无限存在。记录旧新字段一致率、仍读取旧字段的消费者和最后使用时间，设置 Contract 日期。若两字段冲突，指定唯一权威来源，避免双向同步。

## 测试矩阵

CI 应保存真实历史 fixture，至少覆盖 old writer → new reader、new writer → old reader、缺失 optional、未知字段、未知枚举、默认值、空值和极端数值。除了 schema 工具的静态判断，还要运行实际生成代码和序列化库，因为库版本与 strictness 会影响行为。

线上监控 schema ID 分布、反序列化失败、未知枚举、默认值命中和各消费者版本。一次演进完成的证据是兼容矩阵全部通过、旧消费者归零、历史回放成功，且旧字段被有计划地移除。

## 练一练

### 高频考点题 1：forward 兼容

forward compatibility 指的是？

- A. 新 reader 能读旧 writer 的数据
- B. 新旧 schema 字段完全一样
- C. 旧 reader 能读新 writer 的数据
- D. 只和上一个版本比较兼容性

**答案：C。** backward 是新读旧，forward 是旧读新，full 是两个方向都成立；契约里最好直接写出读写组合，避免用词方向理解相反。

### 高频考点题 2：单位从元改成分

把 amount 的单位从元改成分，类型仍是整数，schema registry 兼容检查通过了。问题在哪？

- A. 检查通过就安全
- B. 类型没变，消费者不受影响
- C. 语法兼容不等于语义兼容，结果会错
- D. 只要重启消费者就能自动适配

**答案：C。** 消费者算出来的金额会差一百倍；单位、时区、空值含义这类语义变更要新增字段或新版本来迁移。

### 高频考点题 3：发布顺序

新增可选字段，旧消费者会忽略未知字段。比较安全的发布顺序是？

- A. 先发布新 writer，消费者以后再说
- B. 先让消费者兼容新旧，再发布 writer
- C. 生产者和消费者必须同一秒一起发布
- D. 直接删掉旧字段，强制所有消费者升级

**答案：B。** 等所有在线和批处理消费者完成升级，再逐步放量新 writer，超过回滚窗口后才废弃旧字段。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云 Agent Infra 一面：SGX、吞吐与日志写入](../../../interview/alibaba/ai/alibaba-ai-8.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
<!-- interview-source-history:end -->

## 参考资料

- [Confluent：Schema Evolution and Compatibility](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html)
- [Apache Avro：Specification](https://avro.apache.org/docs/current/specification/)
