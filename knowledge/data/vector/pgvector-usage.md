![pgvector 过滤查询由规划器按代价选择精确或近似路径。精确路径可以是顺序扫描，也可以先用关系索引筛选再算距离；HNSW 和 IVFFlat 走近似路径，过滤可能淘汰候选。1.0.0 默认开启 HNSW 迭代扫描，仍受扫描预算约束，不能保证足够 k 条。通过 EXPLAIN ANALYZE 检查真实行数、过滤和耗时，统计信息影响基数估计，过滤索引提供访问路径。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/pgvector-filter-ann-query-plan-v3.dark.png)
*图：精确路径也能先走关系索引；ANN 过滤后即使继续扫描，仍可能因预算耗尽而不足 k 条。用真实计划与固定数据验证取舍。*

---

pgvector 是 PostgreSQL 的开源向量扩展（vector extension），让已有的关系型数据库原生支持高维向量的存储、索引与相似度检索，为 AI/Agent 工程师在现有 PostgreSQL 基础设施上构建检索增强生成（RAG，Retrieval-Augmented Generation）系统提供了一条可复用存储与运维的路径。

## 先固定版本与性能目标

本文的参数与默认行为按 **pgvector 1.0.0** 核验（2026-12-23），该版本支持 PostgreSQL 15+。先用 `SELECT extversion FROM pg_extension WHERE extname = 'vector';` 检查实际扩展版本；装了新包不代表数据库已升级。1.0.0 将 HNSW 迭代扫描默认开启，并把 IVFFlat 的默认 `probes` 从旧版的 1 改为 `sqrt(lists)`；旧教程里的默认值不能直接套用。[1.0.0 变更记录](https://github.com/pgvector/pgvector/blob/v1.0.0/CHANGELOG.md)

优化先确定数据量、维度、过滤分布、更新频率、并发、延迟和召回预算，再比较精确查询与 ANN。数据库索引的 Recall@K 是“相对于精确近邻找回多少”，业务证据召回则需要相关性标签；两者不能互相替代。以下参数是可测的起点，不是生产收益承诺。

## 安装与启用

### 系统层安装

pgvector 的安装方式取决于宿主机环境。生产环境推荐使用包管理器，CI/CD 或自定义编译版本时使用源码编译。

```sql
-- 方式一：包管理器（Ubuntu/Debian，以 PostgreSQL 15 为例）
-- 先在 Shell 执行：
-- sudo apt install postgresql-15-pgvector

-- 方式二：从源码编译（需要 pg_config 在 PATH 中）
-- git clone https://github.com/pgvector/pgvector.git
-- cd pgvector && make && sudo make install
```

两种方式都会将共享库和控制文件复制到 PostgreSQL 的扩展目录，之后在目标数据库中执行一次即可激活：

```sql
-- 在需要使用向量功能的数据库中执行
CREATE EXTENSION IF NOT EXISTS vector;
```

`IF NOT EXISTS` 只避免重复创建已存在扩展，不验证其版本、schema 或可升级性；迁移仍须明确版本与权限。

### 向量列类型与维度约束

pgvector 引入了 `vector(n)` 数据类型，`n` 为向量维度（dimension），最大支持 16000 维，但这不是所有 ANN 索引的维度上限：1.0.0 的 `vector` HNSW/IVFFlat 索引支持最多 2000 维；更高维需评估半精度索引等方案及其召回影响。[类型与索引限制](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#hnsw)维度在列定义时固定，插入时维度不匹配会直接报错，不会静默截断或补零。

```sql
-- Agent 记忆表：同时存储向量嵌入（embedding）、JSON 元数据与全文检索列
CREATE TABLE agent_memory (
    id            BIGSERIAL PRIMARY KEY,
    session_id    TEXT        NOT NULL,          -- Agent 会话标识
    memory_key    TEXT        NOT NULL,          -- 调用方提供的会话内稳定记录键
    role          TEXT        NOT NULL CHECK (role IN ('user','assistant','tool')),
    content       TEXT        NOT NULL,          -- 原始文本
    embedding     vector(1536) NOT NULL,                  -- 嵌入向量，维度与模型对齐
    metadata      JSONB       NOT NULL DEFAULT '{}'::jsonb,  -- 任意扩展字段
    fts           TSVECTOR GENERATED ALWAYS AS   -- 全文检索列（自动生成）
                    (to_tsvector('pg_catalog.simple', content)) STORED,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (session_id, memory_key)
);

-- 为全文检索列单独建 GIN 索引
CREATE INDEX agent_memory_fts_idx ON agent_memory USING gin(fts);
-- JSONB 索引适用于其操作符类支持的查询；具体过滤仍要看执行计划
CREATE INDEX agent_memory_meta_idx ON agent_memory USING gin(metadata);
```

这里使用内置 `pg_catalog.simple` 演示 FTS 管线，适合先用英文或已验证的分词输入检查端到端流程，**不声称它能完成中文分词**。中文应安装并验证合适的解析器/词典配置，确认建索引与查询使用同一配置；可用 `ts_debug` 检查实际词项。不能假设数据库内置名为 `chinese` 的配置。`ts_rank` 也不等同于 BM25。[PostgreSQL 全文检索配置](https://www.postgresql.org/docs/current/textsearch-configuration.html)

这张表将关系型查询（`session_id`、`role`、时间范围）、向量语义检索与全文关键字检索（FTS，Full-Text Search）集中在同一张表，避免跨库联接（JOIN）的数据一致性风险。

## 距离运算符

以下列出向量检索常用的三种运算符（distance operator）；扩展还支持 L1 等度量，并非只有这三种。它们都可按结果升序寻找近邻，但负内积不属于数学上的距离度量。[官方运算符定义](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#vector-operators)

| 运算符 | 距离类型 | 数学定义 | 适用场景 |
|--------|----------|----------|----------|
| `<->` | L2 欧氏距离（Euclidean distance） | $\sqrt{\sum(a_i - b_i)^2}$ | 坐标型向量、图像特征 |
| `<#>` | 负内积（negative inner product） | $-\sum a_i b_i$ | 单位向量时与余弦距离排序等价 |
| `<=>` | 余弦距离（cosine distance） | $1 - \frac{a \cdot b}{\|a\|\|b\|}$ | 采用余弦协议的文本嵌入 |

余弦距离值域为 `[0, 2]`，对非零向量，结果为 0 表示方向相同（长度可以不同），为 2 表示方向相反。零向量的余弦语义不成立，且不会进入余弦 ANN 索引，应在写入验收中拒绝或单独处理。若模型约定文档与查询都归一化为单位向量，则 `<#>` 为负余弦相似度，`<=>` 为它加 1，两者排序等价，数值不同。距离与索引操作符类应遵守实际模型协议，不能假定所有文本向量已归一化，也不应为 RAG 统一指定一种最优距离。

## 相似度检索 SQL

### 基本向量查询

```sql
-- 以下全表查询仅限隔离教学数据；产品必须加真实服务端授权/租户条件
SELECT
    id,
    session_id,
    content,
    embedding <=> $1::vector AS distance
FROM agent_memory
ORDER BY distance
LIMIT 5;
```

`$1` 表示通过驱动或预备语句绑定的完整 1536 维非零向量，不是可直接粘贴到无参数 SQL 会话的字面量；后文 Python 使用驱动的 `%s` 占位符。

ANN 索引需要按距离操作符的结果**升序**排序并带 `LIMIT`，且操作符要匹配索引的 operator class。不要改为 `ORDER BY 1 - distance DESC` 再期待同一索引路径；满足查询形状只是可选用的前提，规划器仍按代价决定。[索引查询条件](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#why-isnt-a-query-using-an-index)

### 带元数据过滤的混合查询

```sql
-- 仅在当前会话的 assistant 消息中做语义检索
SELECT
    id,
    content,
    metadata->>'source' AS source,
    embedding <=> $1 AS distance
FROM agent_memory
WHERE session_id = $2
  AND role = 'assistant'
  AND created_at > now() - interval '7 days'
ORDER BY distance
LIMIT 10;
```

混合查询（hybrid query）将元数据过滤（WHERE 子句）与向量排序结合。关键认知：**过滤条件的选择性（selectivity）决定查询规划器（query planner）的走向**——当 WHERE 条件过滤掉绝大多数行时，规划器可能判断顺序扫描（seq scan）比索引扫描更划算，直接跳过向量索引。这不是 Bug，而是基于代价的优化（CBO，Cost-Based Optimization）的正常行为。

### 用 EXPLAIN ANALYZE 验证索引命中

```sql
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT id, content, embedding <=> $1 AS distance
FROM agent_memory
WHERE session_id = 'sess-001'
ORDER BY distance
LIMIT 10;
```

比较估计/实际行数、扫描与过滤行数、排序、缓冲区读写和总时长。精确查询既可能顺序扫描，也可能先用关系索引缩小候选再计算距离；不能把所有精确路径都叫作 Seq Scan。过滤很强时，精确路径可能更快。

先检查统计信息并按需 `ANALYZE agent_memory`，再根据实际查询设计过滤列索引。B-tree 提供访问路径，不保证基数估计准确；相关列还可能需要扩展统计信息。不要把关闭顺序扫描或 `random_page_cost = 1.1` 当成通用修复。需要对照计划时，可在隔离事务里用 `SET LOCAL enable_seqscan = off` 做诊断，不能用它证明生产应强制走 ANN。[PostgreSQL 规划器统计](https://www.postgresql.org/docs/current/planner-stats.html)

ANN 扫描中的过滤可能淘汰候选，导致不足 k 条。1.0.0 默认 HNSW 迭代扫描会继续寻找候选，但仍受扫描量和内存等上限约束，不保证返回足够结果。按当前版本核对参数，比较扩大候选、关系索引精确查找、部分索引或分区；租户/权限条件必须始终生效。[过滤与多租户](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#filtering)

## 索引

[pgvector 维护者文档](https://github.com/pgvector/pgvector) 区分默认的 exact search 与 HNSW/IVFFlat approximate indexes，并定义距离操作符、过滤和索引参数；近似索引用召回率换取查询性能，必须在目标数据上验证。

pgvector 的 HNSW/IVFFlat 是扩展提供的向量索引，不应与 PostgreSQL 核心的 [B-tree、Hash、GiST、SP-GiST、GIN、BRIN](https://www.postgresql.org/docs/current/indexes-types.html) 混为一类；元数据过滤通常仍依赖合适的关系索引。


### IVFFlat 索引

IVFFlat 将向量划分到多个倒排列表，查询只扫描较近的若干列表；Flat 指保留列表内的完整向量，并不是一种“平坦压缩”。构建时需要代表性数据训练聚类中心。官方给出的 `lists` 起点是：不超过 100 万行时约 `rows / 1000`，更大时约 `sqrt(rows)`，再通过本地评测调整，而不是按一个公式覆盖所有规模。

```sql
CREATE INDEX agent_memory_ivf_idx
    ON agent_memory USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

BEGIN;
SET LOCAL ivfflat.probes = 10;
-- 在此事务中执行带 ORDER BY 距离和 LIMIT 的查询
COMMIT;
```

1.0.0 的默认 `probes` 是 `sqrt(lists)`；增大通常提高召回并增加扫描成本。扫描全部列表可成为精确搜索，此时规划器可能不采用该 ANN 索引。IVFFlat 支持后续 INSERT，**不是每次增量写入都要重建**；但分布显著漂移或实测召回退化时，需要评估调整参数或重建以重新训练中心。[IVFFlat 官方建议](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#ivfflat)

### HNSW 索引

HNSW 构建分层近邻图，不需要 IVFFlat 的聚类训练步骤，因此可以在空表建索引，也能增量插入。官方文档描述其速度—召回权衡通常优于 IVFFlat，但构建更慢、内存更多；这不是任意机器和负载下都更快的保证。[HNSW](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#hnsw)

```sql
CREATE INDEX agent_memory_hnsw_idx
    ON agent_memory USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

BEGIN;
SET LOCAL hnsw.ef_search = 100;
-- 在此事务中执行查询
COMMIT;
```

| 参数 | 控制什么 | 应怎样验证 |
| --- | --- | --- |
| `m` | 每层最大连接数，1.0.0 默认 16 | 图质量、构建成本与内存 |
| `ef_construction` | 构建候选列表，默认 64 | 构建时间与后续召回 |
| `hnsw.ef_search` | 查询候选列表，默认 40 | 固定题集上的召回—延迟曲线 |
| `hnsw.max_scan_tuples` 等 | 迭代扫描的资源上限 | 强过滤时返回数量、召回、资源消耗 |

### IVFFlat vs HNSW 对比

| 维度 | IVFFlat | HNSW |
| --- | --- | --- |
| 构建 | 需要现有代表性数据训练聚类 | 无聚类训练，可空表建立 |
| 增量插入 | 支持；分布变化后评估中心是否仍适合 | 支持；写入维护图结构 |
| 资源倾向 | 构建较快，内存较少 | 构建较慢，图通常占更多内存 |
| 查询调参 | lists、probes 与数据分布 | 图参数、ef_search 与扫描预算 |
| 选择依据 | 实测召回、延迟、写入与资源预算 | 同一数据、过滤与负载下作比较 |

## RAG 数据流架构

写入时，原始文档或已提交对话先解析、分块，再由 Embedding 模型编码并保存到 `agent_memory`。检索时，查询按兼容的模型协议编码，在当前会话、权限和版本范围内按向量距离取候选；规划器的精确与近似路径见文首配图。候选经过筛选、去重和预算控制后带来源拼入上下文，生成模型再依据这些证据回答。

文档与查询两条编码路径必须兼容；查到近邻不等于证据充分，仍需检查引用支持、无答案情况与越权边界。

## Python 集成示例

### 带稳定键的 Upsert 与事务内检索

下面是 Python、psycopg2 与 pgvector-python 的教学实现（运行时版本以所安装包的支持范围为准），假设已创建前面的表。`memory_key` 由应用为同一逻辑记录稳定生成；重复写入同一 `(session_id, memory_key)` 才会更新。向量需已校验维度、有限值和非零范数；这些函数仅供服务端已完成会话所有权校验的内部调用，不能直接把客户端传入的 session_id 当权限。三个函数各自拥有事务，调用时使用空闲连接，不要嵌入调用方尚未完成的事务；生产系统可以把事务所有权上移，再统一调整函数边界。

```python
import psycopg2
import psycopg2.extras
import numpy as np
from typing import Optional

# psycopg2 原生不认识 numpy array，需要手动适配或注册 pgvector 适配器
# 推荐安装：pip install psycopg2-binary pgvector
from pgvector.psycopg2 import register_vector

def get_connection(dsn: str) -> psycopg2.extensions.connection:
    conn = psycopg2.connect(dsn)
    try:
        # 注册会查询类型信息；在独立事务中完成，返回空闲连接
        with conn:
            register_vector(conn)
    except Exception:
        conn.close()
        raise
    return conn


def upsert_memory(
    conn: psycopg2.extensions.connection,
    session_id: str,
    memory_key: str,
    role: str,
    content: str,
    embedding: np.ndarray,
    metadata: Optional[dict] = None,
) -> int:
    """插入或更新 Agent 记忆，返回记录 ID。"""
    metadata = metadata or {}
    with conn, conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO agent_memory (session_id, memory_key, role, content, embedding, metadata)
            VALUES (%s, %s, %s, %s, %s, %s)
            ON CONFLICT (session_id, memory_key) DO UPDATE
                SET role      = EXCLUDED.role,
                    content   = EXCLUDED.content,
                    embedding = EXCLUDED.embedding,
                    metadata  = EXCLUDED.metadata
            RETURNING id
            """,
            (session_id, memory_key, role, content, embedding, psycopg2.extras.Json(metadata)),
        )
        row = cur.fetchone()
    return row[0]


def search_memory(
    conn: psycopg2.extensions.connection,
    query_embedding: np.ndarray,
    session_id: str,
    top_k: int = 5,
    ef_search: int = 100,
) -> list[dict]:
    """在指定会话内按余弦相似度检索最相关的 K 条记忆。"""
    with conn, conn.cursor() as cur:
        # true 表示事务局部配置，提交/回滚后恢复
        cur.execute("SELECT set_config('hnsw.ef_search', %s, true)", (str(ef_search),))
        cur.execute(
            """
            SELECT
                id,
                role,
                content,
                metadata,
                embedding <=> %s AS distance
            FROM agent_memory
            WHERE session_id = %s
            ORDER BY distance
            LIMIT %s
            """,
            (query_embedding, session_id, top_k),
        )
        rows = cur.fetchall()
    return [
        {
            "id": r[0],
            "role": r[1],
            "content": r[2],
            "metadata": r[3],
            "distance": float(r[4]),
        }
        for r in rows
    ]


def hybrid_search(
    conn: psycopg2.extensions.connection,
    query_embedding: np.ndarray,
    query_text: str,
    session_id: str,
    top_k: int = 5,
) -> list[dict]:
    """结合向量语义检索与全文关键字检索（RRF 融合排序）。"""
    with conn, conn.cursor() as cur:
        cur.execute(
            """
            WITH vector_candidates AS MATERIALIZED (
                SELECT id, content, embedding <=> %s AS distance
                FROM agent_memory
                WHERE session_id = %s
                ORDER BY distance
                LIMIT 50
            ),
            vector_ranked AS (
                SELECT id, content,
                       ROW_NUMBER() OVER (ORDER BY distance, id) AS v_rank
                FROM vector_candidates
            ),
            fts_candidates AS MATERIALIZED (
                SELECT id, content, ts_rank(fts, query) AS score
                FROM agent_memory,
                     plainto_tsquery('pg_catalog.simple', %s) AS query
                WHERE session_id = %s AND fts @@ query
                ORDER BY score DESC, id
                LIMIT 50
            ),
            fts_ranked AS (
                SELECT id, content,
                       ROW_NUMBER() OVER (ORDER BY score DESC, id) AS f_rank
                FROM fts_candidates
            )
            SELECT
                COALESCE(v.id, f.id) AS id,
                COALESCE(v.content, f.content) AS content,
                -- RRF（Reciprocal Rank Fusion）融合得分
                COALESCE(1.0 / (60 + v.v_rank), 0) +
                COALESCE(1.0 / (60 + f.f_rank), 0) AS rrf_score
            FROM vector_ranked v
            FULL OUTER JOIN fts_ranked f ON v.id = f.id
            ORDER BY rrf_score DESC, id
            LIMIT %s
            """,
            (query_embedding, session_id, query_text, session_id, top_k),
        )
        rows = cur.fetchall()
    return [{"id": r[0], "content": r[1], "rrf_score": float(r[2])} for r in rows]
```

候选 CTE 先显式排序、截取，再对实际候选池编号；这保留了向量查询可选 ANN 的形状，不能仅靠窗口函数里的 `ORDER BY` 保证外层 `LIMIT` 取到所需 top-k。池内并列按 id 排名，ANN 近似结果和截断边界上的并列仍不保证跨运行完全一致。两路保持相同的会话条件；实际产品还需加入同一套租户、权限和版本过滤。50 与 RRF 的 60 都只是教学参数，需评测选择，FTS 这一支不是 BM25 实现。

`with conn` 成功时提交、异常时回滚；只退出 cursor 不结束事务。事务局部 `set_config(..., true)` 避免普通 `SET` 的会话状态留给连接池中的下一位使用者。上下文管理器不关闭连接，连接仍需由调用方关闭或归还池。[Psycopg 事务上下文](https://www.psycopg.org/docs/usage.html#with-statement)、[PostgreSQL SET LOCAL](https://www.postgresql.org/docs/current/sql-set.html)

`register_vector` 由 `pgvector` Python 包提供，调用后 psycopg2 可直接传递 `numpy.ndarray`，无需手动调用 `.tolist()`，序列化由适配器负责。注册实现会查询 PostgreSQL 类型信息，因此连接工厂用独立事务完成注册，再把空闲连接交给后续函数。[官方注册实现](https://github.com/pgvector/pgvector-python/blob/master/pgvector/psycopg2/register.py)

## pgvector 与专用向量数据库怎样比较

已有 PostgreSQL、需要关系联查和事务时，pgvector 能复用一套存储与运维体系。专用向量服务则可能提供不同的过滤、量化、分片与扩缩容能力，具体支持什么要按产品与版本核对，不能概括成“都没有事务”或“都能轻松处理亿级”。

不要按“百万以内可以、千万以上必须迁移”划硬线。同样数量的向量，维度、内存、过滤分布、并发、写入与召回要求不同，容量和尾延迟会差很多。先以真实数据、目标负载、备份恢复与更新删除要求做对照测试，只有当前方案无法满足目标且替代方案收益明确时才讨论迁移。`vector` 单条原始存储约为 `4 × 维度 + 8` 字节，索引、行、文本、备份和重建空间还要另算。[向量存储格式](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md#vector-type)

## 常见误区与检查清单

- **IVFFlat 空表训练、增量必重建**：构建前需有代表性数据；建成后支持插入。是否重建看分布与实测质量，HNSW 则不需聚类训练。
- **默认参数一定召回低**：默认值依版本变化，质量取决于数据；在固定样本上画召回—延迟曲线，不凭默认数值下结论。
- **维度越高一定越好**：维度由模型与编码协议决定，不能随意拼接或补零；增加维度的收益和成本都需评测。
- **NULL 与零向量没区别**：它们都不会进入对应的余弦 ANN 索引；NULL 在精确排序时还可能出现在不足 k 条的尾部。建模时明确未编码记录是否可检索，余弦检索单独检查零向量。
- **建过滤索引就一定估准或走 ANN**：索引提供访问路径，统计信息影响估计；以实际计划和时长为准，不强制消灭 Seq Scan。
- **JSONB 代替所有列**：稳定且高频过滤字段可保留类型列，JSONB 适合可变元数据；按操作符和查询设计索引，避免无收益的写入成本。
- **`.tolist()` 必然损失精度**：不能作此断言。使用官方适配器是为正确映射数据库类型与序列化；向量类型本身的浮点精度需要另行核对。[pgvector-python 的 Psycopg2 用法](https://github.com/pgvector/pgvector-python#psycopg-2)
- **连接池会自动清理任意 SET**：按池模式核对事务/会话能力；查询参数放在完整事务内局部设置，不依赖某种池默认替应用重置。

## 面试回答怎样落到可验证的优化

先固定扩展与模型版本，按目标维度存储向量，保留来源、稳定键与过滤字段；用精确查找建立近邻基线。再比较 HNSW/IVFFlat 的索引大小、构建/写入成本、不同过滤切片的召回和 p95/p99 延迟，通过 `EXPLAIN (ANALYZE, BUFFERS)` 检查真实计划。查询保持匹配距离的升序 top-k 形状；强过滤时比较精确关系路径与扩大 ANN 扫描预算。最后把参数作用域、更新删除、重复 upsert 和连接池复用纳入回归。这是优化方法，不是未经压测的容量承诺。

## 练一练

### 高频考点题 1：余弦距离值域

两个非零向量在 pgvector 中的余弦距离值域是？

- A. [-1, 1]
- B. [0, 2]
- C. [0, 1]
- D. [0, ∞)

**答案：B。** 0 表示方向完全相同，2 表示完全相反。

### 高频考点题 2：启用扩展

迁移脚本里启用 pgvector，推荐写法是？

- A. `CREATE EXTENSION vector WITH SCHEMA public;`
- B. `CREATE EXTENSION IF NOT EXISTS vector;`
- C. `CREATE OR REPLACE EXTENSION vector;`
- D. `ENABLE vector;`

**答案：B。** `IF NOT EXISTS` 保证脚本幂等，在扩展已经存在时省略重复创建；仍需核对实际版本、schema 和权限。

### 高频考点题 3：pgvector 的优势

已有 PostgreSQL 的团队选 pgvector，最大的好处是？

- A. 向量检索速度一定比专用向量库快
- B. 不再需要嵌入模型
- C. 不需要建任何索引，查询就已经足够快
- D. 关系过滤和向量检索写进一条 SQL

**答案：D。** 比如按 session_id、角色和时间过滤后再做语义检索，并复用已有的事务和备份。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
<!-- interview-source-history:end -->

## 参考资料

- [pgvector 1.0.0：类型、索引、过滤与查询调优](https://github.com/pgvector/pgvector/blob/v1.0.0/README.md)
- [pgvector 1.0.0：默认值与兼容性变更](https://github.com/pgvector/pgvector/blob/v1.0.0/CHANGELOG.md)
- [PostgreSQL：全文检索配置](https://www.postgresql.org/docs/current/textsearch-configuration.html)
- [PostgreSQL：规划器统计](https://www.postgresql.org/docs/current/planner-stats.html)
- [PostgreSQL：SET / SET LOCAL](https://www.postgresql.org/docs/current/sql-set.html)
- [Psycopg：事务上下文管理](https://www.psycopg.org/docs/usage.html#with-statement)
- [pgvector-python：Psycopg2 注册实现](https://github.com/pgvector/pgvector-python/blob/master/pgvector/psycopg2/register.py)
- [pgvector-python：Psycopg2 类型适配](https://github.com/pgvector/pgvector-python#psycopg-2)
- [PostgreSQL index types](https://www.postgresql.org/docs/current/indexes-types.html)
