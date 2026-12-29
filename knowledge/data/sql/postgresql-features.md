![PostgreSQL 中关系列和 JSONB 列的混合建模。同一行记录里，稳定、要约束的字段放关系列，比如 id、user_id、status、created_at，有类型、非空、外键约束；经常变化、各条不同的属性放 JSONB 列，比如偏好、标签、模型参数。关系列用 B-tree 索引，支持等值、范围和排序；JSONB 用 GIN 索引，支持 @> 包含查询和 ? 键存在查询。其他常用特性：全文搜索 tsvector、声明式分区、WITH RECURSIVE 递归查询图结构、LISTEN 和 NOTIFY 做轻量事件通知。JSONB 不能替代关系建模，需要约束、外键或频繁单独更新的字段应该放进列](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/postgresql-jsonb-relational-hybrid-v2.dark.png)
*图：稳定、要约束的字段放关系列配 B-tree，变化的属性放 JSONB 配 GIN；JSONB 不替代关系建模。*

---

PostgreSQL 在关系型能力之上提供 JSONB、全文搜索、递归查询、LISTEN/NOTIFY，并可通过扩展加入向量检索。这些能力有时能减少组件数量，但 LISTEN/NOTIFY 不是持久消息队列，向量扩展也不能自动替代专用检索系统；选型仍取决于规模和可靠性要求。

## JSONB：半结构化数据存储

JSONB 仍是 PostgreSQL 行中的列，其读写服从数据库的 [MVCC 与事务可见性](https://www.postgresql.org/docs/current/mvcc-intro.html)；使用半结构化字段不会绕开并发控制或自动合并并发更新。


PostgreSQL 提供两种 JSON 类型，底层实现截然不同。（参见 [PostgreSQL JSON types](https://www.postgresql.org/docs/current/datatype-json.html)）

| 类型 | 存储方式 | 写入开销 | 查询性能 | GIN 索引 | 保留原始格式 |
|------|----------|----------|----------|----------|--------------|
| `json` | 原始文本 | 低 | 每次解析，较慢 | 不支持 | 是 |
| `jsonb` | 二进制分解 | 略高 | 直接访问，快 | 支持 | 否（去重、排序键） |

**结论：除非需要精确还原原始 JSON 格式（含重复键、空白字符），否则一律选 `jsonb`。**

在 AI/Agent 场景中，JSONB 天然适合存储 LLM 元数据（模型名、温度、token 用量）和工具调用记录（tool_calls 数组），这些数据结构不固定但需要灵活查询。

### 操作符全览

| 操作符 | 返回类型 | 语义 | 示例 |
|--------|----------|------|------|
| `->` | `jsonb` | 按键或数组下标取值 | `data->'name'` |
| `->>` | `text` | 按键或数组下标取值（文本） | `data->>'name'` |
| `#>` | `jsonb` | 按路径数组取值 | `data#>'{address,city}'` |
| `#>>` | `text` | 按路径数组取值（文本） | `data#>>'{address,city}'` |
| `@>` | `boolean` | 左侧是否包含（containment）右侧 | `data @> '{"role":"admin"}'` |
| `?` | `boolean` | 顶层键是否存在 | `data ? 'email'` |
| `?｜` | `boolean` | 任意键存在即为真 | `data ?｜ ARRAY['email','phone']` |
| `?&` | `boolean` | 全部键存在才为真 | `data ?& ARRAY['name','age']` |

```sql
CREATE TABLE agent_calls (
    id         BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL,
    metadata   JSONB NOT NULL,   -- 存储 LLM 元数据与工具调用记录
    created_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO agent_calls (session_id, metadata) VALUES
('sess_001', '{
    "model": "claude-opus-4",
    "usage": {"input_tokens": 512, "output_tokens": 128},
    "tool_calls": [{"name": "web_search", "status": "ok"}],
    "tags": ["rag", "search"]
}'),
('sess_002', '{
    "model": "claude-sonnet-4",
    "usage": {"input_tokens": 1024, "output_tokens": 256},
    "tool_calls": [{"name": "code_exec", "status": "error"}],
    "tags": ["coding"]
}');

-- 取模型名（返回 text，可直接比较）
SELECT metadata->>'model' FROM agent_calls;

-- 嵌套路径：取 input_tokens
SELECT metadata#>>'{usage,input_tokens}' AS input_tokens FROM agent_calls;

-- 包含查询：找出调用了 web_search 工具的记录
SELECT session_id
FROM agent_calls
WHERE metadata->'tool_calls' @> '[{"name":"web_search"}]';

-- 键存在检测：有 tags 字段的记录
SELECT * FROM agent_calls WHERE metadata ? 'tags';

-- 任意标签匹配
SELECT * FROM agent_calls WHERE metadata->'tags' ?| ARRAY['rag','coding'];
```

### GIN 索引（广义倒排索引）

默认 jsonb_ops GIN 支持 @>、?、?|、?& 和现代版本中的 @?、@@；查询表达式必须匹配索引键且成本估计合适，不能保证总会选择索引。

```sql
-- 默认 GIN jsonb_ops：支持指定的包含、存在、jsonpath 查询
CREATE INDEX idx_agent_calls_meta ON agent_calls USING GIN (metadata);

-- jsonb_path_ops：支持 @>、@?、@@，不支持键存在操作符；通常更小
CREATE INDEX idx_agent_calls_meta_path
    ON agent_calls USING GIN (metadata jsonb_path_ops);
```

对高频访问的固定字段，用表达式索引（Expression Index）代价更低：

```sql
-- 对 model 字段建 B-tree 索引，支持等值与排序
CREATE INDEX idx_agent_calls_model ON agent_calls ((metadata->>'model'));

SELECT * FROM agent_calls WHERE metadata->>'model' = 'claude-opus-4';
```

---

## 全文搜索（Full-Text Search）

PostgreSQL 内置全文搜索通过两种数据类型实现：`tsvector`（文档向量，预处理后的词位列表）和 `tsquery`（查询表达式，支持布尔组合）。

```sql
CREATE TABLE documents (
    id    BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    body  TEXT NOT NULL,
    -- 生成列自动维护 tsvector，写入时自动更新
    tsv   TSVECTOR GENERATED ALWAYS AS (
              to_tsvector('english', title || ' ' || body)
          ) STORED
);

CREATE INDEX idx_documents_tsv ON documents USING GIN (tsv);

-- 全文查询：title 或 body 包含 "vector" 且包含 "search"
SELECT title
FROM documents
WHERE tsv @@ to_tsquery('english', 'vector & search');

-- ts_headline：高亮匹配片段，适合 RAG 结果展示
SELECT title,
       ts_headline('english', body,
                   to_tsquery('vector & search'),
                   'MaxWords=30, MinWords=15') AS snippet
FROM documents
WHERE tsv @@ to_tsquery('english', 'vector & search')
LIMIT 10;
```

**在 RAG（Retrieval-Augmented Generation）管道中**，向量相似度（pgvector）负责语义召回，全文搜索作为混合检索（Hybrid Retrieval）的关键词回退策略，两者分数可通过 RRF（Reciprocal Rank Fusion）融合后再排序，显著提升召回率。

中文全文搜索需安装 `pg_jieba` 或 `zhparser` 扩展，并指定相应的文本搜索配置（Text Search Configuration）。

---

## 表继承与声明式分区

### 表继承（Table Inheritance）

表继承是 PostgreSQL 的面向对象特性，子表自动获得父表所有列。

```sql
CREATE TABLE events (
    id         BIGSERIAL PRIMARY KEY,
    session_id TEXT NOT NULL,
    occurred_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE tool_events (
    tool_name TEXT,
    duration_ms INT
) INHERITS (events);

-- 查父表时自动包含子表数据
SELECT * FROM events;          -- 返回 events + tool_events 所有行
SELECT * FROM ONLY events;     -- 只查父表本身
```

### 声明式分区（Declarative Partitioning）

PostgreSQL 10+ 引入声明式分区（Declarative Partitioning），按范围、列表或哈希将大表拆分为多个物理子表，查询时由优化器自动修剪（Partition Pruning）无关分区。

```sql
-- 按月分区的 Agent 调用日志表
CREATE TABLE agent_logs (
    id         BIGSERIAL,
    session_id TEXT NOT NULL,
    log_time   TIMESTAMPTZ NOT NULL,
    payload    JSONB
) PARTITION BY RANGE (log_time);

CREATE TABLE agent_logs_2025_01
    PARTITION OF agent_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE agent_logs_2025_02
    PARTITION OF agent_logs
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

-- 查询自动只扫描 2025-01 分区
SELECT * FROM agent_logs
WHERE log_time BETWEEN '2025-01-10' AND '2025-01-20';
```

新项目可优先评估声明式分区。父表索引是虚拟定义，实际为各子表索引，没有一般意义的单一全局索引；跨分区 UNIQUE/主键须包含全部分区键，外键等能力按实际 PostgreSQL 版本和约束核对。

---

## WITH RECURSIVE：知识图谱遍历

`WITH RECURSIVE`（递归公用表表达式）允许查询引用自身结果，适合处理树形或图形结构，如组织架构、分类树或知识图谱（Knowledge Graph）中的关系链。

```sql
-- 知识图谱：实体节点与有向关系边
CREATE TABLE kg_nodes (
    id   INT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT            -- 'concept' | 'entity' | 'document'
);

CREATE TABLE kg_edges (
    from_id INT REFERENCES kg_nodes(id),
    to_id   INT REFERENCES kg_nodes(id),
    rel     TEXT NOT NULL  -- 关系类型，如 'relates_to' / 'part_of'
);

-- 从节点 1 出发，沿简单路径最多遍历 8 层；path 去环，深度限制控制扩展
WITH RECURSIVE reachable AS (
    -- 锚点（Anchor）：起始节点
    SELECT id, name, 0 AS depth, ARRAY[id] AS path
    FROM kg_nodes
    WHERE id = 1

    UNION ALL

    -- 递归部分：沿边向外扩展
    SELECT n.id, n.name, r.depth + 1, r.path || n.id
    FROM kg_nodes n
    JOIN kg_edges e ON e.to_id = n.id
    JOIN reachable r ON e.from_id = r.id
    WHERE n.id <> ALL(r.path)   -- 避免循环
      AND r.depth < 8
)
SELECT id, name, depth, path FROM reachable ORDER BY depth, id;
-- 可能同一节点有多个不同路径；若只要去重节点，另按语义聚合。
```

PostgreSQL 14 起支持 `CYCLE` 子句，可声明式检测并中断循环：

```sql
WITH RECURSIVE reachable AS (
    SELECT id, name, 0 AS depth FROM kg_nodes WHERE id = 1
    UNION ALL
    SELECT n.id, n.name, r.depth + 1
    FROM kg_nodes n
    JOIN kg_edges e ON e.to_id = n.id
    JOIN reachable r ON e.from_id = r.id
) CYCLE id SET is_cycle USING cycle_path
SELECT * FROM reachable WHERE NOT is_cycle;
```

---

## LISTEN / NOTIFY：Agent 事件总线

`LISTEN`/`NOTIFY` 是 PostgreSQL 内置的发布-订阅（Pub/Sub）机制，基于数据库连接传递通知，无需部署 Redis 或 Kafka，是构建轻量级 Agent 事件总线的最简方案。

```sql
-- Agent 编排层（Orchestrator）订阅任务完成事件
LISTEN agent_task_done;

-- 工具执行层（Tool Runner）完成任务后发送通知
-- 默认 payload 必须小于 8000 字节；仅传非敏感任务引用，不传凭据或原文
NOTIFY agent_task_done, '{"task_id":"t_42"}';

-- 本节示例扩展前文 agent_calls 表；实际迁移按项目 schema
ALTER TABLE agent_calls ADD COLUMN status TEXT;
-- 触发器自动通知：工具调用状态变更时触发
CREATE OR REPLACE FUNCTION notify_tool_done() RETURNS TRIGGER AS $$
BEGIN
    PERFORM pg_notify(
        'agent_task_done',
        json_build_object(
            'task_id', NEW.id
        )::text
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tool_done
AFTER UPDATE OF status ON agent_calls
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status IN ('ok', 'error'))
EXECUTE FUNCTION notify_tool_done();
```

Node.js 中使用 `pg` 库接收通知：

```sql
-- 伪代码逻辑等价的 SQL 视角：客户端保持长连接并监听
-- client.query('LISTEN agent_task_done')
-- client.on('notification', msg => handleTaskDone(msg.payload))
```

适用场景：Agent 子任务完成后通知编排层推进下一步、数据库写入后触发缓存失效、低吞吐任务队列。没有普适吞吐界线；默认通知对能监听该数据库频道的连接可见，不能携带敏感内容。可靠业务需要持久任务/Outbox 与断线补查，通知只作唤醒信号。

---

## 扩展生态（Extension Ecosystem）

PostgreSQL 通过 `CREATE EXTENSION` 加载扩展，核心能力通过社区扩展大幅拓展。

| 扩展 | 功能 | AI/Agent 场景 |
|------|------|---------------|
| `pgvector` | 向量类型与 ANN 搜索 | 存储 embedding，语义检索 |
| `PostGIS` | 地理空间类型与函数 | 地理围栏、位置感知 Agent |
| `pg_trgm` | 三元字符组（Trigram）相似度 | 模糊匹配、LIKE 索引加速 |
| `pg_stat_statements` | SQL 执行统计 | 慢查询分析、性能调优 |
| `uuid-ossp` | UUID 生成（v14+ 内置 `gen_random_uuid()`） | 分布式主键 |

### pgvector：向量相似度搜索

`pgvector` 为 PostgreSQL 添加 `vector` 类型和近似最近邻（ANN，Approximate Nearest Neighbor）索引，是在关系库中实现语义检索的核心扩展。

```sql
CREATE EXTENSION vector;
CREATE EXTENSION pg_trgm;  -- 用于全文模糊回退

-- Agent 记忆存储（Memory Store）完整 Schema
-- 单表同时存储文本块、元数据 JSONB 和 embedding 向量
CREATE TABLE agent_memory (
    id           BIGSERIAL PRIMARY KEY,
    session_id   TEXT        NOT NULL,
    chunk_text   TEXT        NOT NULL,              -- 原始文本块
    metadata     JSONB       NOT NULL DEFAULT '{}', -- LLM 元数据、来源、标签
    embedding    vector(1536),                      -- text-embedding-3-small 维度
    tsv          TSVECTOR GENERATED ALWAYS AS (
                     to_tsvector('english', chunk_text)
                 ) STORED,                          -- 全文搜索向量
    created_at   TIMESTAMPTZ DEFAULT now()
);

-- IVFFlat 应先装入具有代表性的非空向量再建索引；lists 按真实数据和实验设置
CREATE INDEX idx_memory_vec
    ON agent_memory USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

-- 或使用 HNSW 索引（查询更快，构建较慢，适合大规模）
-- CREATE INDEX idx_memory_vec_hnsw
--     ON agent_memory USING hnsw (embedding vector_cosine_ops);

-- 全文搜索 GIN 索引（关键词召回兜底）
CREATE INDEX idx_memory_tsv ON agent_memory USING GIN (tsv);

-- JSONB GIN 索引（按元数据过滤）
CREATE INDEX idx_memory_meta ON agent_memory USING GIN (metadata);

-- 向量相似度检索：找出与查询 embedding 最接近的 5 条记忆
-- $1 为查询 embedding，$2 为 session 过滤
SELECT id,
       chunk_text,
       metadata,
       1 - (embedding <=> $1::vector) AS cosine_similarity
FROM agent_memory
WHERE session_id = $2
  AND metadata @> '{"source":"web"}'   -- 按元数据过滤
ORDER BY embedding <=> $1::vector
LIMIT 5;
```

### pgvector + JSONB 构建 RAG 管道

下图展示向量检索与 JSONB 元数据过滤如何在同一张表内协同，为 RAG 管道提供语义召回与精确过滤双重能力。

```mermaid
flowchart TD
    U["用户问题 (User Query)"] --> E["Embedding 模型\n生成查询向量"]
    E --> VQ["pgvector\n向量 ANN 查询\n(embedding <=> query_vec)"]
    U --> FT["关键词提取\nto_tsquery()"]
    FT --> FTQ["全文搜索\n(tsv @@ tsquery)\n关键词回退召回"]

    META["元数据过滤条件\n(session_id / source / tags)"] --> FILTER["JSONB 过滤\n(metadata @> '{...}')"]

    VQ --> MERGE["结果合并 & RRF 排序\n(Reciprocal Rank Fusion)"]
    FTQ --> MERGE
    FILTER --> MERGE

    MERGE --> TOP["Top-K 文本块\n(chunk_text + metadata)"]
    TOP --> PROMPT["拼接 Prompt\n注入 LLM 上下文"]
    PROMPT --> LLM["LLM 生成回答"]

    subgraph "agent_memory 表 (PostgreSQL)"
        direction LR
        COL1["chunk_text\nTEXT"]
        COL2["metadata\nJSONB"]
        COL3["embedding\nvector(1536)"]
        COL4["tsv\ntsvector"]
    end

    VQ -.->|"IVFFlat/HNSW 索引"| COL3
    FTQ -.->|"GIN 索引"| COL4
    FILTER -.->|"GIN 索引"| COL2
```

---

## 常见误区

**误区一：在需要索引的列上使用 `json` 类型。**
`json` 类型不支持 GIN 索引，`json` 不提供这组 jsonb 包含/存在操作符；需要时转换到 jsonb，并选匹配的索引。若要保持原文本格式，json 仍有用途。

**误区二：混淆 `->` 与 `->>` 的返回类型。**
`->` 返回 `jsonb`，在 `WHERE` 中直接与字符串比较会报类型错误或行为不符预期。应使用 `->>` 返回 `text` 后再做比较，或显式转型：`(metadata->>'age')::int > 25`。

**误区三：对 `@>` 包含语义理解不足。**
`@>` 是"超集"语义：左侧必须包含右侧所有内容。`'["a","b"]'::jsonb @> '["a"]'` 为真，但 `'["a"]'::jsonb @> '["a","b"]'` 为假。对数组而言，是子集关系，而非元素存在性检测。

**误区四：对 pgvector IVFFlat 索引在冷启动时不准确。**
IVFFlat 先用有代表性的向量装载后建索引。pgvector 文档建议 lists 起点为不超过100万行 rows/1000、更多时 sqrt(rows)，并调 probes。ANALYZE 更新 planner 统计不替代聚类训练；近似检索的召回、过滤后的结果数和延迟用真实数据测，少量数据或强选择性过滤可优先精确检索。

**误区五：LISTEN/NOTIFY 当作持久化消息队列使用。**
通知在连接断开期间会丢失，不具备持久性。适合低频、容忍丢失的实时通知，不适合需要 At-Least-Once 保证的任务队列。

**误区六：WITH RECURSIVE 忽略循环防护。**
在图结构数据中若不加 `WHERE id <> ALL(path)` 或 `CYCLE` 子句，循环引用会导致无限递归直至内存耗尽。

---

## 最佳实践

1. **JSONB 列配 GIN 索引，表达式列配 B-tree 索引。** 对整列 JSONB 建 GIN 满足通用过滤；对高频等值/范围查询的固定字段额外建表达式 B-tree，两者互补。

2. **RAG 表结构三合一设计。** 将 `chunk_text`、`metadata JSONB`、`embedding vector` 放在同一张表，避免 JOIN。索引分三层：IVFFlat/HNSW 用于向量召回，GIN 用于全文搜索，JSONB GIN 用于元数据过滤。

3. **向量索引与数据量匹配。** 按延迟、召回、构建时间、内存和过滤选择性基准对比精确检索、IVFFlat、HNSW，不能仅按行数选。ANN 通常先近似扫描再过滤，可能少于 LIMIT；可按所用 pgvector 版本使用 iterative scans、增大搜索预算或纯精确分区检索。

4. **分区表管理时序日志。** Agent 调用日志按月 RANGE 分区，历史分区可通过 `DETACH PARTITION` 后归档，不影响在线查询性能。

5. **LISTEN/NOTIFY payload 保持轻量。** 只传递 ID 或事件类型，完整数据从数据库按需读取，默认必须小于 8000 字节，不发敏感内容。

6. **使用 `pg_stat_statements` 监控慢查询。** 在生产环境启用该扩展，定期查询 `pg_stat_statements` 视图找出高频慢查询，有针对性地加索引或重写 SQL。

7. **WITH RECURSIVE 必须有终止条件。** 始终在递归部分加深度限制列或使用 `CYCLE` 子句，并在测试环境用小数据集验证终止行为。

---

## 面试常问要点

**Q：`json` 和 `jsonb` 的核心区别是什么？**
A：`json` 以原始文本存储，每次查询重新解析，不支持 GIN 索引；`jsonb` 以二进制分解格式存储，查询直接读取，支持 GIN 索引，会去除重复键并对键排序。除需精确保留原始格式外，所有场景应选 `jsonb`。

**Q：JSONB GIN 索引的两种操作符类有什么区别？**
A：jsonb_ops 支持包含、存在、jsonpath 的相关操作符；jsonb_path_ops 支持 @>、@?、@@ 而不支持键存在，通常更紧凑高效，但取决于数据与查询。

**Q：pgvector 的 IVFFlat 和 HNSW 索引如何选择？**
A：IVFFlat 基于倒排文件（Inverted File），构建快、内存占用小，但查询需要扫描多个聚类（`probes` 参数控制精度与速度权衡），适合中等规模；HNSW（Hierarchical Navigable Small World）是图索引，查询更快、精度更高，但构建慢、内存占用大，适合大规模生产环境。

**Q：PostgreSQL 全文搜索与向量搜索如何配合？**
A：两者互为补充。向量搜索（pgvector）负责语义相似性召回，能找到语义相关但关键词不同的文档；全文搜索（`tsvector`/`tsquery`）负责精确关键词匹配，作为回退或补充。混合检索使用 RRF（Reciprocal Rank Fusion）融合两路排序结果，可能改善召回但不保证，应在标注集上与两路单独召回对照。

**Q：WITH RECURSIVE 有哪些风险点？**
A：主要风险是循环引用导致无限递归。应对措施：① 在递归部分维护已访问节点数组（`path`），用 `WHERE id <> ALL(path)` 剪枝；② PostgreSQL 14+ 使用 `CYCLE id SET is_cycle` 声明式检测；③ 始终加 `depth < N` 作为兜底深度限制。

**Q：LISTEN/NOTIFY 适合用于 Agent 事件总线吗？有什么限制？**
A：适合低吞吐、容忍消息丢失的场景，优势是零额外依赖、与事务集成（在事务提交后才发送通知）。主要限制：① 通知不持久化，连接断开期间的通知丢失；② 默认 payload 必须小于 8000 字节；③ 不支持消息确认（ACK）和重试。需要可靠性保障时，应升级为 pg_boss 或外部消息队列。

## 练一练

### 高频考点题 1：json 还是 jsonb

PostgreSQL 存半结构化数据，什么情况下才选 json 而不是 jsonb？

- A. 需要建 GIN 索引时
- B. 需要按 JSON 里的字段频繁查询时
- C. 数据量很大时
- D. 需要精确保留原始文本时

**答案：D。** jsonb 以解析后的二进制格式存储，支持索引和高效查询；除非要精确还原原文，一般选 jsonb。

### 高频考点题 2：JSONB 包含查询加速

经常用包含操作符查询 jsonb 列，应建哪种索引？

- A. GIN 索引
- B. B-Tree 索引
- C. Hash 索引
- D. 不需要索引

**答案：A。** GIN 是广义倒排索引，包含、键存在等操作符都能走它；高频访问的固定字段用表达式索引代价更低。

### 高频考点题 3：中文全文搜索

PostgreSQL 内置全文搜索直接用于中文，效果通常不好，原因是？

- A. PostgreSQL 不能存中文
- B. tsvector 最多只能存 100 个字
- C. 全文搜索只支持数字
- D. 中文没有空格分词，需要装中文分词扩展

**答案：D。** 需要 pg_jieba 或 zhparser 等扩展并配置相应的文本搜索配置；在 RAG 中全文搜索常和向量检索组成混合检索。

## 参考资料

- [PostgreSQL JSON types](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL MVCC introduction](https://www.postgresql.org/docs/current/mvcc-intro.html)
