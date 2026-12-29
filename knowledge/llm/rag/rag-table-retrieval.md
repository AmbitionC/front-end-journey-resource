“在数据库上做 RAG”并不等于把每行转成一句话再做向量检索。结构化数据的价值恰恰在类型、关系、约束与可计算性。正确设计要先判断问题需要精确查询、单元格证据还是文档解释，再在同一权限与语义层下执行。

## 三种问题，三条路径

一套结构化检索系统通常同时支持：

- **SQL 路径**：计数、聚合、排序、连接、时间窗口等可计算问题；
- **Cell / Row 路径**：找到某个产品、订单或指标对应的原始记录；
- **Text 路径**：解释字段定义、业务口径、报表备注和数据字典。

例如“华东区上季度退款最多的三类商品，以及退款率口径是什么？”需要 SQL 计算排名，再从语义层或数据字典检索“退款率”的定义。只做向量召回无法可靠聚合；只生成 SQL 又解释不了口径。

![结构化数据上的检索先过门禁再分流。自然语言问题先经过 Schema 与 ACL 门禁：确认用户能看哪些表、列和行，授权失败直接拒绝，不进入任何查询。通过后由查询路由按问题类型分三条路径：计数、聚合、排序、连接、时间窗口这类可计算问题走 SQL 路径，由数据库计算，并受超时和行数上限约束；找某个产品、订单或指标的原始记录走单元格和行检索路径；解释字段定义、业务口径、报表备注走文本解释路径，查数据字典和语义层。三条路径的结果汇到证据，保留执行过的查询、命中的行、来源文档和数据时间，供回答引用。例子：华东区上季度退款最多的三类商品以及退款率口径，需要 SQL 算排名，再从语义层取退款率定义](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-table-retrieval-query-routing-v2.dark.png)
*图：授权失败在任何查询之前就终止；SQL 路径另受超时和行数上限约束，三条路径的结果都带着查询和来源进入证据。*

## Schema 检索先缩小可见世界

不要把整个生产库 schema 和样例行塞给模型。先用确定性目录筛出当前用户可见的数据集，再按问题检索相关表、字段、指标定义和 join 关系：

```ts
type GovernedSchema = {
  tenantId: string;
  allowedTables: string[];
  columns: Array<{
    table: string;
    name: string;
    type: string;
    description: string;
    sensitivity: 'public' | 'internal' | 'restricted';
  }>;
  approvedJoins: Array<[string, string]>;
  metrics: Array<{ name: string; expressionId: string }>;
};
```

模型看到的 schema 必须是授权后的投影，不是先生成 SQL 再尝试过滤结果。行级与列级策略由数据库、查询代理或策略引擎强制执行；Prompt 里的“不要访问工资表”不构成访问控制。

## Text2SQL 选型：先区分表多、行多和取值复杂

Text2SQL 是把自然语言意图转成可执行查询。它需要找到正确表、字段、关联关系和条件取值，再让数据库计算。这里的“量级”至少有三个维度，不能只报一个行数就决定框架：

| 主要压力 | 合理起点 | 验证重点 |
| --- | --- | --- |
| 授权后只有少量表，Schema 与业务口径能放入上下文 | 明确指定表，给出精简 Schema、指标定义和少量示例 | 字段选择、join 与结果正确性 |
| 表和字段很多，Schema 超出上下文或容易混淆 | 按业务域缩小范围，再检索表、列及允许的 join 邻域 | Schema Recall、遗漏关联表、上下文预算 |
| 表不多但行很多 | 继续由数据库过滤、连接和聚合；检查索引、分区、执行计划与资源上限 | 扫描量、延迟与高成本查询，不是全表向量化率 |
| 字段值与用户叫法不一致，或描述字段需要语义匹配 | 在 Schema 之外按需检索列取值、实体别名或样例行 | 取值命中、更新延迟、敏感数据与索引成本 |

这张表是工程选型框架，没有跨数据库通用的“超过多少行必须向量化”阈值。[LlamaIndex 的 Text-to-SQL 指南](https://developers.llamaindex.ai/python/examples/index_structs/struct_indices/sqlindexdemo/)分别展示指定表、查询时检索表 Schema，以及补充行和列取值的做法；后两者解决的并不是同一个缺口。

### Schema 元数据、过滤元数据和行向量不要混为一谈

Schema 元数据描述“有哪些表列、类型和关联”；检索系统的 metadata filter 描述“当前用户能搜哪个租户、版本或时间范围”。前者帮助生成正确 SQL，后者限制候选范围，都不能仅凭名字推断出业务字段实际存了什么值。

| 检索对象 | 能补什么 | 主要代价与边界 |
| --- | --- | --- |
| 表/列 Schema、描述与关系 | 选表、选列、理解口径；数据行更新时通常无须重建整份 Schema 表示 | 注释可能缺失；无法穷举实际实体别名和取值 |
| 带列名的样例行 | 同时看到多个字段的实际表达，帮助实体和值对齐 | 行量大时昂贵；重复类别被反复编码；宽行可能挤掉关键值 |
| 选定列的去重取值/词典 | 为类别、地区、产品别名等提供紧凑取值候选 | 丢失跨列组合关系；高基数或频繁变化字段仍需成本控制 |

例如用户说“US 的城市数”，Schema 只告诉模型有 `country` 列，样例行或取值词典才能提示库里使用 `United States`。检索出的少数行只是**生成条件的上下文**；最终数量应通过授权范围内的 SQL 计算，不能把向量 top-k 的长度当总数。这个例子与行/列取值检索的差异来自上述官方指南；生产中还应通过已确认的别名和语义层校验，避免把相似但不同的实体强行合并。

![问题先在授权范围内检索Schema，再按需补充行或列取值，校验生成的查询后由数据库计算，样例行不充当全量答案](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-table-retrieval-schema-values-v1.dark.png)
*图：先确定可用结构，再补缺失取值；底部的数据库计算不能被样例向量召回替代。*

行向量化是可选设计，不能替项目作者回答“实际用了哪个 Embedding 模型”。真实介绍需提供模型标识与版本、语言覆盖、query/document 编码约定、维度、距离函数、更新策略，以及业务取值检索的验收结果；对精确主键、数字范围和汇总查询，先比较确定性字典、关键词与 SQL 基线。

### 框架提供入口，正确性仍要分层验收

[LangChain SQL Agent 教程](https://docs.langchain.com/oss/python/langchain/sql-agent)展示查看表与 Schema、生成并检查查询、执行及依据错误修正的工具循环；LlamaIndex 上述指南提供 `NLSQLTableQueryEngine` 与 `SQLTableRetrieverQueryEngine` 等入口。它们是已核验的实现路线，不表示某个项目实际采用，也不表示重试越多越正确。

接入时固定当前依赖版本，并分别检查 Schema 选择、实体取值、SQL 方言、join 基数、时间与 NULL、权限和执行成本。数据库报错只能暴露部分失败，业务口径错误可能返回一个完全合法的结果；用有标准结果的业务题验证执行结果，并设置有界修正、只读权限和查询预算。本文说明机制，未运行这些框架的数据库实验或报告模型成绩。

## 生成的是查询计划，不是任意 SQL

[PostgreSQL Queries 总览](https://www.postgresql.org/docs/current/queries.html)把数据检索拆为表表达式、选择列表、组合、排序、限制和 WITH 等可组合部分。让模型输出受限的结构化计划，再由服务器编译和校验，比直接接受长 SQL 更可控：

```json
{
  "dataset": "sales_daily",
  "dimensions": ["region", "category"],
  "metrics": ["refund_count", "refund_rate"],
  "filters": [
    { "field": "region", "op": "eq", "value": "华东" },
    { "field": "quarter", "op": "eq", "value": "2026-Q2" }
  ],
  "orderBy": [{ "metric": "refund_count", "direction": "desc" }],
  "limit": 3
}
```

上面的季度为教学示例，假设实际业务日期和财务季度口径已确定。服务端校验字段、操作符、聚合、join、时间范围和 limit，从授权允许列表生成标识符并对值做参数绑定。禁止多语句、DDL/DML、注释逃逸、未批准函数和不受限子查询。数据库账户本身只授予最小只读权限。

[PostgreSQL Table Expressions](https://www.postgresql.org/docs/17/queries-table-expressions.html)把 `FROM`、`WHERE`、`GROUP BY`、`HAVING` 描述为逐步生成虚拟表的管线；这提醒我们应在执行记录里保留每个过滤与聚合，而不是只存最终自然语言答案。

## 语义层统一业务口径

同名字段不一定同义，业务指标也不应由模型现场拼公式。语义层为“活跃用户”“净收入”“退款率”等指标保存版本化定义、可用维度、时间粒度和所有者。模型选择 `metric_id`，服务器加载审核过的表达式。

### 业务黑话、同义词与本体映射

Text-to-SQL 不能只靠向量相似度猜字段。应维护一份可版本化的术语目录，把“动销”“GMV”“大盘”“近 7 天”等业务表达映射到规范实体、指标和时间口径；同义词只负责召回候选，最终仍由语义层校验指标、维度与允许的 join。

当领域关系复杂时，可以用轻量本体描述实体类型、上下位关系和可连接路径，例如“门店属于区域”“退款是订单事件”。本体帮助模型缩小 schema 与 join 候选，但不能替代数据库约束和权限校验。遇到一词多义时应返回候选解释并澄清，而不是静默选择一个 SQL 口径。

聚合正确性尤其要防：

- 一对多 join 导致重复计数；
- 比率先按行计算再求平均；
- 时区、自然月和财务季度混用；
- NULL 被当作 0；
- 快照表与事件表重复叠加。

这些问题不一定触发 SQL 错误，却会得到流畅而错误的答案。Golden Set 必须包含已知聚合结果和边界条件。

## Cell / Row 检索保留结构

精确实体、SKU、错误码适合关键词或主键检索；自然语言描述可用向量检索。索引单元可以是行、单元格、表格区域或指标切片，但返回结果要保留：数据集版本、主键、行列坐标、字段类型、权限摘要和时间水位。

表格文档中的单元格也不应被完全扁平化。可以把表头路径拼入检索文本：

```text
REPORT: 2026 Q2
ROW: East / Consumer
COLUMN: Refund / Rate
VALUE: 3.2%
```

同时保存结构化值 `0.032`。模型上下文使用可读表示，计算与校验使用原类型。

## 结果本身就是证据包

最终答案旁应保存：

```ts
type QueryEvidence = {
  queryId: string;
  normalizedPlan: unknown;
  sqlHash?: string;
  datasetVersion: string;
  executedAt: string;
  rows: unknown[];
  truncated: boolean;
  policyDecisionId: string;
};
```

若展示 SQL，优先展示规范化只读版本，隐藏物理表名等敏感实现。`truncated: true` 时，模型不得把样本行描述成全量结果。涉及金额、合规或运营决策时，可把聚合值在服务器侧重新计算并断言类型与范围。

## 资源限制与故障策略

查询代理设置 statement timeout、扫描字节、返回行数、并发和成本上限。先运行 `EXPLAIN` 或使用受控模板估算代价；超限时请求缩小时间窗，而不是偷偷截断后继续回答。

不要将数据库错误原样塞回模型：错误可能泄漏表结构。用结构化类别返回 `UNKNOWN_FIELD`、`POLICY_DENIED`、`QUERY_TOO_EXPENSIVE`、`TIMEOUT`，并标明是否可修正重试。模型可以修复一次字段选择，但权限拒绝与永久错误不得循环重试。

## 评测与监控

分层度量：

- 路由：SQL、行列、文本或组合路径是否正确；
- schema：相关表字段召回和越权字段为零；
- 计划：过滤、聚合、join、limit 是否符合标注；
- 执行：结果值、行数、超时和资源使用；
- 答案：数值一致、单位正确、引用可复查。

按多表 join、时间、NULL、比率、同义字段、精确 ID、权限拒绝和 Prompt injection 切片。监控不能记录未经脱敏的全部行；保存哈希、计数和审计 ID，并按权限提供受控回放。

## 小结

表格检索的核心是“受治理的计算 + 可引用的结构证据”。先由 Schema 与 ACL 确定可见范围，再路由到 SQL、行列或文本路径；查询通过语义层、参数化编译和资源限制执行，结果以带版本与策略决策的证据包交给生成层。

## 练一练

### 高频考点题 1：表格数据怎么做 RAG

问题是「华东区上季度退款最多的三类商品」。下面哪种方式最合适？

- A. 把每行数据转成一句话做向量检索，再让模型对检索结果计数排序
- B. 把整张表塞进提示词，让模型直接统计并排序
- C. 走 SQL 路径做聚合和排序，口径解释再从数据字典里检索
- D. 让模型凭经验回答

**答案：C。** 计数、聚合、排序是可计算的问题，交给数据库算才准。向量检索适合找定义和备注，不适合算数。

### 高频考点题 2：模型生成什么

Text-to-SQL 场景下，下面哪种做法更安全？

- A. 让模型直接生成完整 SQL，只要语法检查通过就执行
- B. 模型只出结构化查询计划，服务端校验后用参数绑定生成只读 SQL
- C. 让模型用管理员账号执行
- D. 把数据库报错原样返回给模型，让它自己修正 SQL 后重新执行

**答案：B。** 服务端授权允许列表和结构校验限制字段、语句及操作范围，参数绑定防止把数据值解释成 SQL；两者不能相互替代。数据库原始报错可能泄露表结构，应转成结构化的错误类别。

### 高频考点题 3：不会报错的错误

下面哪种情况 SQL 能正常执行，但结果是错的？

- A. 字段名拼错，引用了表里不存在的列
- B. 语法错误
- C. 查询的表不存在，或者当前账号没有权限
- D. 一对多 join 导致重复计数

**答案：D。** 重复计数、比率先算后平均、时区混用、NULL 当 0 这些问题都不会触发报错，却会得到流畅而错误的答案。所以语义层要统一口径，Golden Set 要包含已知的聚合结果。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [58同城 Agent 开发一面：MCP、数据查询与后端基础](../../../interview/58tongcheng/ai/58tongcheng-ai-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [PostgreSQL — Queries](https://www.postgresql.org/docs/current/queries.html)
- [PostgreSQL — Table Expressions](https://www.postgresql.org/docs/17/queries-table-expressions.html)
- [LlamaIndex — Text-to-SQL Guide：表 Schema、行与列取值检索](https://developers.llamaindex.ai/python/examples/index_structs/struct_indices/sqlindexdemo/)（滚动文档，2026-11-29 核验）。
- [LangChain — Build a SQL agent](https://docs.langchain.com/oss/python/langchain/sql-agent)（滚动文档，2026-11-29 核验）。
