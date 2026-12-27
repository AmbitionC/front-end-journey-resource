订单页只显示 20 条，数据库就只用看 20 条吗？要是能从一组已经排好序的已付款订单里往前读，找到 20 条就可以停。要是得先找出所有符合条件的订单再排序，同样一页结果，工作量就不同了。索引能把某些查找和排序的工作提前做掉，代价是占用空间，写入时还要维护它。

下文以 MySQL 8.4 的 InnoDB 为例，除非另有说明，都假定表有主键。分页小例子自带四行数据，其余 SQL 片段需要相应的表、列和索引。执行计划里的数字是假设值，文中没有 MySQL 实测耗时。

## 贯穿案例：联合索引怎样处理租户订单

假设 `id` 是主键。查询租户 A 已付款的最近 20 笔订单，按 `created_at DESC, id DESC` 排序。联合索引 `(tenant_id, status, created_at, id)` 先按租户分组，组内再按状态、时间、编号排列。前两列固定为 A 和 paid 时，可以从这组的末尾向前读。同一时刻有多笔订单，用编号排定先后。只取索引中已有的列，还有机会减少对原始行的访问。

再看约束：`UNIQUE(tenant_id,event_id)`可避免同一非空事件身份重复，MySQL可空唯一键允许多个NULL，所以未知event_id不能直接成为可靠去重依据。持久化与消息消费还须把事件账本和业务变更放在同一事务，见[异步任务与幂等](../api/async-job-queue.md)。

只去掉租户条件，A 和 B 的订单仍各排各的。假设 B 组在索引末尾，最新一笔是昨天的，A 组却有今天的订单。继续从末尾取 20 笔，就可能漏掉全站最新的订单。[MySQL 的排序优化说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/order-by-optimization.html)区分了索引能否提供所需顺序和优化器是否选择这条路径。判断实际收益，还要固定数据、参数与返回列，比较执行计划和工作量。

## B+ 树：InnoDB 索引的底层结构

InnoDB 的普通有序索引可以用 **B+ 树（B+ Tree）** 来理解。树的节点对应页，页是数据库成批管理和读取记录的单位。

B+ 树是多路平衡搜索树，与 B 树的核心区别在于：

- **非叶节点保存用于导航的键与子页引用**，不存完整行，扇出与高度取决于页大小、键宽和数据量。
- **顺着导航项到叶页找记录**。聚簇索引的叶页放行记录，二级索引的叶页放索引列和定位行所需的键。实际读多少页，还要看扫描范围、缓存与回表。
- **叶子节点以双向链表相连**，天然支持范围扫描（`BETWEEN`、`ORDER BY`、`>/<`）。

```
                   [60]
                  /    \
           [25|35]      [90]
          /   |   \     /  \
       [10] [25] [35] [60] [90]
        ↔    ↔    ↔    ↔    ↔   ← 叶子页按键顺序连接
```

### B 树与 B+ 树：比较页布局，而不下绝对优劣结论

教科书中的一种 B 树模型允许内部节点保存记录或记录引用，点查可能在内部节点命中；B+ 树把记录入口集中在叶子，内部页主要用于导航。后者在**同样页大小、键宽及引用布局**下，可能容纳更多导航项、降低树高，叶子有序连接也便于范围遍历。这里比较的是具体布局，不是仅凭树名就能算出固定 I/O 次数。[NIST：B 树与 B+ 树](https://www.nist.gov/dads/HTML/bplustree.html)

真实代价还受键宽、页填充率、缓存命中、范围大小、回表与读写负载影响。宽主键会使 InnoDB 二级索引的叶子记录变大；缓存中的上层页也不一定产生物理磁盘读取。因此不能说“B 树必然更慢”或“B+ 树所有查询都走固定三次磁盘”。MySQL 8.4 文档把 InnoDB 普通索引称为 B-tree，并说明记录位于叶子页；本文沿用 B+ 树的教学说法解释这种布局，不把所有存储引擎和索引类型混为一谈。[InnoDB 索引物理结构](https://dev.mysql.com/doc/refman/8.4/en/innodb-physical-structure.html)

### 三层 B+ 树能装多少记录：先给参数，再计算

先约定“三层”包含根页、中间页和叶子页。设每个内部页最多指向 `f` 个子页，每个叶页最多容纳 `r` 条相应索引记录；在各层都达到该容量的简化模型中，根页连接 `f` 个中间页，它们连接 `f²` 个叶页，因此容量约为 **`f²r` 条索引记录**。若根与中间页扇出不同，应改写为 `f_root × f_internal × r`，不能机械套同一个 f。

估算 f，要用页的可用空间除以导航项的平均开销，并核对键、子页引用及页面布局；估算 r，则用叶页可用空间除以相应记录的平均开销。页头、目录槽、记录头、变长字段和实际填充率都需计入。聚簇叶页保存行数据，二级叶页保存索引列和主键，因此同一页大小下两者的 r 通常不同。[MySQL 8.4 的页结构说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-physical-structure.html)给出默认 16 KiB 页及非满页边界；默认页大小本身仍不足以算出容量。

例如**仅作算术教学假设**，若 f=100、r=50，则三层模型为 `100 × 100 × 50 = 500000` 条记录；这不是某张 MySQL 表的实测或通用上限。题目没有页大小、键宽和记录大小时，应返回计算方法及缺失参数，不能回答固定几千万行。记录条数也不是数据字节数，若问存储大小还须给出行与索引的字节口径；三层导航同样不保证三次物理磁盘 I/O。

### 聚簇索引 vs 二级索引

拿一张有主键 `user_id`、还有 `email` 索引的用户表来看。通过邮箱能先找到编号 42，想看这位用户的完整资料，还要看资料存在哪一页。

**聚簇索引（Clustered Index）**按键组织行，叶页存放行记录。InnoDB 每表只有一个聚簇索引。有主键时用主键。没有主键时，用第一个所有键列都声明为 `NOT NULL` 的唯一索引。两者都没有时，引擎用隐藏的行 ID 建聚簇索引。键有序不要求磁盘块连续。[MySQL 8.4 Reference: InnoDB Index Types](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-index-types.html)

**二级索引（Secondary Index）**的叶页存索引列和定位聚簇记录的键。这张表里是邮箱和 `user_id`。按图从左往右看，若选了邮箱索引，查出的编号是 42，而用户资料里还有索引没存的列，就要拿 42 再查聚簇索引。这一步叫**回表（Table Lookup）**。

```mermaid
flowchart LR
    A[查询: SELECT * FROM users WHERE email = 'a@x.com'] --> B[二级索引\nemail → user_id=42]
    B -->|回表| C[聚簇索引\nuser_id=42 → 完整行数据]
    C --> D[返回结果]
```

通过二级索引定位后再访问聚簇记录，会增加查找与可能的页访问。覆盖索引可以减少为获取额外列而做的回表，但不保证省去 MVCC 可见性检查所需的聚簇记录访问。

## LSM Tree 与 B+ 树：以 RocksDB 作比较实例

两者都能组织有序键并支持等值与范围查询，区别主要在怎样吸收更新、组织持久数据和支付维护成本。这里用 **RocksDB 的 LSM 实现**与本文 MySQL 8.4 InnoDB 普通有序索引比较，不把所有 LSM 引擎或全部数据库都当作同一实现。[RocksDB 维护者概览](https://github.com/facebook/rocksdb/wiki/RocksDB-Overview)说明了 MemTable、WAL、SST 与 compaction 的职责。

启用 WAL 的常规 RocksDB 写路径中，同一批写先追加 WAL，再更新 MemTable；追加日志不等于日志已经同步到持久介质。是否在返回前等待同步需核对 `WriteOptions::sync`，`manual_wal_flush` 等设置还会影响日志所处的缓冲层；关闭 WAL 的写入没有对应的日志恢复保证。流水线可以让不同批次的 WAL 与 MemTable 阶段重叠，不能倒置同一批次的基本顺序。[维护者：Pipelined Write](https://github.com/facebook/rocksdb/wiki/Pipelined-Write)、[Basic Operations：同步与非同步写](https://github.com/facebook/rocksdb/wiki/Basic-Operations#synchronous-writes)

MemTable 满后可转为不可变表，由后台 flush 生成有序 SST 文件。Compaction 再合并文件、处理被覆盖或可清理的版本。这样可以批量组织持久写入，却把一部分成本推到后台重写、临时空间与查询合并；后台维护赶不上写入时，前台也可能停顿。InnoDB 则围绕页式有序树更新缓冲页，必要时维护分裂、合并与页布局，再按其日志和刷盘协议持久化；**B+ 树并不等于每次修改都立即随机写磁盘**。[InnoDB 索引物理结构](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-physical-structure.html)

| 比较点 | RocksDB LSM 实例 | InnoDB 页式 B+ 树实例 |
| --- | --- | --- |
| 更新组织 | 内存缓冲后生成 SST，并持续 compaction | 定位和修改树页，维护页内与页间结构 |
| 读取路径 | 可能查 MemTable 与多个有序文件；索引、过滤器和缓存减少无用访问 | 沿树导航到叶页；二级索引可能再访问聚簇记录 |
| 范围输出 | 合并相关有序来源，并处理版本与删除标记 | 定位起点后沿有序叶页扫描，仍受过滤与回表影响 |
| 维护代价 | 关注读、写、空间放大与后台积压 | 关注页访问、填充率、树维护、缓冲与日志成本 |

“放大”应说明测量口径：读了多少候选数据才能满足逻辑读取，写了多少持久字节才能完成逻辑更新，以及物理占用相对存活数据多了多少。Compaction 策略会在这些维度间取舍，不能直接说“LSM 写一定快、B+ 树读一定快”。例如反复更新同一批键，需同时看前台确认条件、后台压缩能否跟上、查询尾延迟与峰值磁盘空间；比较还须固定数据、缓存、读写比例和持久性要求，本文没有运行性能实验。

## 索引类型对比

分类维度可以重叠。聚簇索引与二级索引描述 InnoDB 的存储角色，唯一与非唯一描述约束，单列与联合描述列数，全文与普通有序索引又是不同访问结构。例如一个二级索引可以同时是“联合、唯一”的，不能把下表各行当作互斥分类。

| 类型 | 英文 | 唯一性 | 允许 NULL | 说明 |
|------|------|--------|-----------|------|
| 主键索引 | Primary Key | 是 | 否 | 每表至多一个显式主键，有主键时用它聚簇 |
| 唯一索引 | Unique Index | 是 | 是（多个 NULL） | 约束重复值，可回表 |
| 普通索引 | Normal Index | 否 | 是 | 最常用，无约束 |
| 复合索引 | Composite Index | 可选 | 是 | 多列组合，遵循最左前缀 |
| 全文索引 | Full-Text Index | 否 | 可为空，NULL不产生检索词项 | InnoDB支持，倒排结构，NULL语义见[8.4表15.2](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/create-index.html) |
| 前缀索引 | Prefix Index | 可选 | 是 | 对字符串前缀建索引；非二进制字符串长度按字符，二进制字符串按字节 |

> 对于 Agent 后端：`FULLTEXT` 可在 MySQL 内提供关键词召回。若任务只需词法搜索，可以先评测这条较简单的路径；它不因此具备向量语义检索的能力，数据量小也不能证明可以无损替代向量检索。

## 注册场景：唯一索引如何阻止重复手机号

先把业务规则说清楚：下面假设同一张用户表内，一个有效手机号只能绑定一个账户，注册前已按统一规则把国家或地区码、号码格式转换为相同的规范值。手机号应按字符串处理；数据库只比较存入的键值，不会自动识别两种写法是否代表同一号码。若业务规定的是租户内唯一，则键应包含租户身份，不能把全局唯一和租户内唯一混用。

在这个前提下，为完整的规范手机号建立 `NOT NULL` 唯一键。以下是**未执行的最小教学 DDL**，字段长度为示例选值，实际校验和容量按支持的号码范围确定；它没有表达换绑、号码回收或软删除后的复用规则。

```sql
CREATE TABLE registration_users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    phone_normalized VARCHAR(32) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_registration_phone (phone_normalized)
) ENGINE=InnoDB;
```

[MySQL 8.4 的唯一索引合同](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/create-index.html#create-index-unique)要求重复非空键写入报错，但允许可空列出现多个 `NULL`；唯一前缀索引约束的也只是前缀。因此这里要求非空、有效的完整规范值，不能用可空列、空字符串占位或仅号码前几位表达“每个有效手机号唯一”。`NOT NULL` 本身也不负责号码格式与有效性校验。

应用可以先查是否已注册，以便提前反馈，但**查不到不是写入许可**。例如 A、B 同时查询同一号码，两者都可能看到不存在。最终仍由同一个数据库唯一约束裁决：图中假设 A 插入并提交，B 随后插入相同键时收到重复键错误；这是一种教学交错，不代表 A 总会获胜。若存在未结束事务，也可能先发生锁等待或死锁，调用方仍须按实际错误处理。

![两个注册请求都先查到手机号不存在，A 随后插入并提交，B 再插入相同规范手机号被数据库唯一键拒绝；查询结果不能替代写入约束](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/mysql-index-registration-unique-v1.dark.png)
*图：先查只能改善反馈，最终唯一性由写入处的约束维持；省略其他事务与故障分支。*

应用应识别所违反的手机号唯一键，按接口合同返回冲突或引导已有账户流程；不要把所有数据库错误都当成“已注册”，也不要为消除错误而覆盖既有账户。按 [InnoDB 错误处理文档](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-error-handling.html)，普通重复键错误通常回滚失败语句，死锁则回滚整个事务。注册还写入其他表时，应用应明确回滚整笔注册事务并结束事务上下文，再处理冲突，不能假定一次唯一键报错已经自动撤销全部前序写入。跨库或分片时还须另定义全局唯一性范围，本例不因此获得跨库保证。

## 最左前缀原则（Leftmost Prefix Rule）

复合索引 `(a, b, c)` 按 `a → b → c` 排序。相同 `a` 的记录挨在一起，在里面才能连续找到一段相同的 `b`。下面只判断条件能否确定查找范围，实际选哪条路径要看计划。

```sql
-- 假设建立复合索引：INDEX idx_abc (a, b, c)

-- 下列条件可从最左列开始定位。是否选用 idx_abc 取决于代价
SELECT * FROM t WHERE a = 1;
SELECT * FROM t WHERE a = 1 AND b = 2;
SELECT * FROM t WHERE a = 1 AND b = 2 AND c = 3;
SELECT * FROM t WHERE a = 1 AND b > 2;      -- a定位、b范围；后续列仍可能参与过滤/覆盖

-- 缺少 a，无法按普通最左前缀定位。即使扫描整个索引，也与按键定位不同
SELECT * FROM t WHERE b = 2;
SELECT * FROM t WHERE b = 2 AND c = 3;

-- a可缩小范围，c仍可能用于索引内过滤；是否采用何种路径看plan
SELECT * FROM t WHERE a = 1 AND c = 3;      -- a定位，c可能用于索引内过滤
```

**关键推论**　在 `a = 1 AND b > 2 AND c = 3` 中，先找到 `a = 1` 里 `b > 2` 的一段。每换一个 `b`，`c` 都重新排序，满足 `c = 3` 的记录可能散在多处。`c` 仍能参与过滤或覆盖。缺少前导列时，MySQL 8.4 在单表、只涉及索引列、后续键有范围条件等限制下还可能逐组跳跃扫描（Skip Scan）。上面的 `b = 2` 本身不足以说明能用这种计划。

## 覆盖索引（Covering Index）

当查询所需的列已包含在某个索引中，该索引具备覆盖查询的条件，可以减少为获取缺失列而访问数据行。`EXPLAIN` 的 `Extra: Using index` 表示使用覆盖索引；它不能证明 InnoDB 执行中从不访问聚簇记录。

InnoDB 的二级索引记录没有聚簇记录的完整版本信息。按 [MySQL 8.4 多版本与二级索引](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-multi-versioning.html)，若二级记录被标记删除，或二级索引页被较新的事务更新，引擎仍会查聚簇记录，并可能沿 undo 获取可见旧版本。例如旧快照读取 Alice 的姓名与年龄，另一事务已改动对应二级索引项，即使两列都在索引中，也不能仅据列覆盖断言零回表。列覆盖回答“值在哪里”，MVCC 还要判断“哪个版本可见”。

```sql
-- 表: users(id, name, age, email, bio)
-- 索引: INDEX idx_name_age (name, age)

-- ✅ 覆盖索引：查询列 (name, age) 全在索引里
SELECT name, age FROM users WHERE name = 'Alice';
-- Extra: Using index

-- 若按 idx_name_age 查找，email 不在其中，需要回表
SELECT name, age, email FROM users WHERE name = 'Alice';
-- 也可能改选其他路径。Extra 的具体内容以实际计划为准
```

**高频接口优化技巧**：对 Agent 对话历史表（`session_id, user_id, created_at, content`）中，若频繁按 `session_id` 分页拉取 `user_id` 和 `created_at`，可评估 `INDEX(session_id, created_at, user_id)` 覆盖索引，减少获取这些字段的聚簇记录访问；仍须考虑 MVCC、实际扫描量及索引写入成本。

## 深分页：先固定排序，再比较 OFFSET 与游标

`LIMIT 20 OFFSET 100000` 表示跳过前十万条符合结果顺序的行，再取二十条，不代表引擎能直接定位第十万条。若采用有序索引扫描，仍可能需要经过大量被跳过的索引项；若还需过滤、回表或排序，成本会进一步变化。先看实际扫描行数、过滤、排序及回表，而不是仅比较最终返回的二十行。[MySQL 8.4：SELECT 的 LIMIT 合同](https://dev.mysql.com/doc/refman/8.4/en/select.html)

先看升序翻页。假定只看同一天的订单，时间用固定宽度的 `HH:MM` 表示，时间和唯一编号都非空且不变。四条订单按时间、编号排好，每页两条。第一页是 41、42，末行是 `(09:01, 42)`。同一分钟还有 43，下一页从哪里开始？下面用[公共表表达式](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/with.html)给出全部输入，可整段查询。

```sql
WITH orders (id, created_at, tenant_id, status) AS (
    SELECT 41, '09:00', 'A', 'paid' UNION ALL SELECT 42, '09:01', 'A', 'paid'
    UNION ALL SELECT 43, '09:01', 'A', 'paid' UNION ALL SELECT 44, '09:02', 'A', 'paid'
)
SELECT id, created_at FROM orders
WHERE tenant_id = 'A' AND status = 'paid'
  AND (created_at > '09:01' OR (created_at = '09:01' AND id > 42))
ORDER BY created_at ASC, id ASC LIMIT 2;
```

结果是 43、44。只用 `created_at > '09:01'` 接续，就只剩 44。同一分钟内，43 排在 42 后面，第二个条件正好把它找回来。删去以 `AND (created_at` 开头的整行条件，就能查第一页。换成降序时，两列都改为 `DESC`，两个 `>` 都改为 `<`。这时第一页是 44、43，续页要用新末行 `(09:01, 43)`，才能接上 42、41。真实订单页每次用上页末行的完整时间和编号作游标，绑定租户、筛选条件和顺序，服务端每次都要校验权限。能否用开头的联合索引减少跳过的行数，还要查计划。[MySQL 对并列值与 LIMIT 的说明](https://dev.mysql.com/doc/refman/8.4/en/limit-optimization.html)

游标并不自动提供跨请求的一致快照。并发插入、删除、状态变化或排序字段更新，都可能影响用户能看到的集合；产品需约定按实时列表继续、固定上界，还是使用服务端维护的快照/结果集。游标适合顺序接续，不能免费跳到任意第 N 页。随机页码、总数、向前翻页与长期保存游标各有额外合同；数据量和跳页需求可接受时，OFFSET 仍可能是更简单的选择，没有跨场景的固定提速倍数。

## EXPLAIN 执行计划解读

普通 `EXPLAIN` 展示优化器准备怎么查。看候选索引 `possible_keys`、选中的 `key`，再看预计检查多少行。`EXPLAIN ANALYZE` 会实际运行语句并报告各步骤的耗时和行数，只在适合执行原语句的环境里使用。[MySQL 8.4 EXPLAIN 文档](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/explain.html)

```sql
EXPLAIN FORMAT=TRADITIONAL SELECT * FROM orders WHERE user_id = 100 AND status = 1;
```

```text
假设该例中 status 用数字编码，另有非唯一索引 idx_user(user_id)。示意计划只列关键字段。
type   possible_keys   key        rows   filtered   Extra
ref    idx_user        idx_user   100    5.00       Using where

预计检查 100 行，按 5.00% 估算，约 5 行通过剩余筛选。
```

### type 字段：访问方式不是完整性能排行

以下成本提示均需要结合行数、扫描与返回合同，不作为访问类型的性能次序。

| type 值 | 含义 | 性能 |
|---------|------|------|
| `system` | 表只有一行 | 单行访问 |
| `const` | 例如主键或唯一索引的全部键列与非空常量等值比较，最多一行 | 单行定位 |
| `eq_ref` | JOIN时被驱动表唯一定位 | 成本还与外层行数有关 |
| `ref` | 普通索引等值匹配，可能多行 | 看实际命中量 |
| `range` | 索引范围扫描 | 看范围宽度与回表 |
| `index` | 全索引扫描 | 看索引大小与覆盖成本 |
| `ALL` | 全表扫描 | 输出占多数或表很小时可能合理 |

### Extra 字段关键值

| Extra 值 | 含义 | 应对 |
|----------|------|------|
| `Using index` | 查询列被索引覆盖；MVCC 等情形仍可能访问聚簇记录 | 结合可见性和实际工作量判断 |
| `Using where` | 用 WHERE 条件筛选行；本身不证明使用了索引 | 结合 `type`、`key` 和条件判断 |
| `Using filesort` | 当前计划需要额外排序，不一定写磁盘 | 比较利用索引顺序与另行排序的实际成本 |
| `Using temporary` | 使用了临时表（GROUP BY/DISTINCT） | 优化 SQL 或加索引 |
| `Using index condition` | 引擎先按索引中的字段筛选，再取通过筛选的完整行 | [InnoDB 的索引条件下推（ICP）](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/index-condition-pushdown-optimization.html)仅用于符合条件的二级索引访问，不能当成覆盖索引 |

## 索引失效场景

以下写法可能限制普通索引的定位区间；表达式索引、版本、参数与统计会改变计划，示例不作为绝对失效判据：

```sql
-- 1. 对索引列使用函数或表达式
SELECT * FROM t WHERE YEAR(create_time) = 2024;       -- 普通索引定位可能受限
SELECT * FROM t WHERE create_time >= '2024-01-01'
  AND create_time < '2025-01-01';                      -- 保持原列的范围/等值条件

-- 2. 隐式类型转换（列为 VARCHAR，传入数字）
SELECT * FROM t WHERE phone = 123;      -- 数字比较，'00123' 也可能匹配
SELECT * FROM t WHERE phone = '123';    -- 字符串比较。先确认业务是否要保留前导零

-- 3. LIKE 以通配符开头
SELECT * FROM t WHERE name LIKE '%Alice';              -- 普通索引定位可能受限
SELECT * FROM t WHERE name LIKE 'Alice%';              -- 保持原列的范围/等值条件（前缀匹配）

-- 4. OR 条件中存在未索引列
-- a有索引、b无索引，简单Index Merge受限；实际是否全扫描看成本
SELECT * FROM t WHERE a = 1 OR b = 2;                 -- 是否全扫描由实际成本决定

-- 5. NOT IN 的过滤比例会影响选择，不能仅凭写法断言全表扫描
SELECT * FROM t WHERE id NOT IN (1, 2, 3);

-- 6. 索引列参与计算
SELECT * FROM t WHERE id + 1 = 10;                    -- 普通索引定位可能受限
SELECT * FROM t WHERE id = 9;                         -- 保持原列的范围/等值条件
```

## 复合索引设计原则

```mermaid
flowchart TD
    A[固定过滤、排序和输出合同] --> B[设计过滤优先与排序优先的候选索引]
    B --> C[用真实参数和统计比较扫描、排序、回表成本]
    C --> D[评估覆盖列增加的空间与写入成本]
    D --> E[验证计划与耗时后选择方案]
```

**核心原则总结**：

1. **按真实查询设计前导列**：不同值数量不等于某个参数的过滤比例；是否将user_id放在status前，要结合查询是否提供这些条件、数据倾斜、排序与复用成本。
2. **同时评估过滤和排序**：`WHERE a = ? AND b > ? ORDER BY c` 使用 `(a,b,c)` 可能过滤较好，却不保证c跨不同b全局有序；根据实际plan比较范围读取后排序与按排序索引过滤。
3. **兼顾覆盖**：评估将高频输出列纳入索引的读收益与键宽、写维护成本；覆盖可减少取额外列的回表，不排除 MVCC 所需的聚簇记录访问。
4. **避免冗余**：`(a,b)`可覆盖某些`(a)`查询，但键宽、约束、排序和实际计划不同；确认使用与成本后再删。
5. **控制总数**：没有通用5–6个上限；按实际读写收益、空间、维护与迁移成本管理。

## 应用迁移中怎样保存同一索引合同

ORM实体属性名未必等于数据库物理列名。将候选索引写入迁移前，先核对表、列、顺序、唯一性与NULL语义，再按MySQL8.4在线DDL支持矩阵指定算法与锁要求。无法实际读取维护者版本API时，不给出可直接运行的ORM装饰器示例。

```sql
-- SQL示意，未在数据库执行；物理列须与实际迁移一致
CREATE INDEX idx_user_created ON agent_sessions (user_id, created_at DESC);
```

加索引仍有元数据锁和资源成本，不能因迁移API调用返回就说线上零影响。

## Agent 后端意义：全文检索与向量检索边界

对于 **RAG（Retrieval-Augmented Generation）** 系统，检索层是关键路径：

- **MySQL FULLTEXT 全文索引**基于倒排索引（Inverted Index），可以与向量召回结合做混合检索（Hybrid Search）。下面假设 `content` 是可建全文索引的文本列。默认解析器依赖分隔符，连续中文不能指望它按预期分词。可以预先分词或评估 [ngram 解析器](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/fulltext-natural-language.html)，再用真实查询检查召回。

```sql
-- 创建全文索引
ALTER TABLE knowledge_chunks ADD FULLTEXT INDEX ft_content (content);

-- 使用自然语言模式检索
SELECT id, title, MATCH(content) AGAINST ('Agent workflow 工具调用') AS score
FROM knowledge_chunks
WHERE MATCH(content) AGAINST ('Agent workflow 工具调用' IN NATURAL LANGUAGE MODE)
ORDER BY score DESC
LIMIT 10;
```

- **向量检索要先确认版本与产品形态**。MySQL 8.4 的数据类型中没有 `VECTOR`。本文对照的 MySQL 9.7 虽提供 `VECTOR(N)` 列，但官方文档明确说明该列不能作为任何类型的 key。因此，不能把 `VECTOR INDEX` DDL 当作 MySQL Community Server 的通用能力。需要 ANN 检索时，应按实际部署选择专用向量数据库或具备向量检索能力的云产品，并单独验证版本、版本形态与索引语法。

```sql
-- 假设 id 是主键。先在 MySQL 中筛选候选 ID，再交给向量检索层。
-- 两个 ? 是预处理语句的绑定参数。只在授权范围内按时间与主键截取候选。
CREATE INDEX idx_chunk_scope
ON knowledge_chunks (tenant_id, knowledge_base_id, created_at, id);

SELECT id
FROM knowledge_chunks
WHERE tenant_id = ? AND knowledge_base_id = ?
ORDER BY created_at DESC, id DESC
LIMIT 1000;
```

普通索引可以先执行租户与知识库范围过滤；上例还按时间只保留最近 1000 条，因此检索合同已缩小，不等价于在全部合规文档中寻找最相关结果。是否采用这种候选截断，应同时评测召回损失、延迟和维护成本，不能只以候选数减少证明优化成功。

## 常见误区

**误区一：索引越多越好**
多维护一棵索引就多一份存储和写入成本。改动索引列时要维护相应条目，只改不参与任何二级索引的备注，通常无须重写所有二级索引。逻辑维护也不等于同步刷盘。MySQL 8.4 默认关闭[变更缓冲](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-parameters.html#sysvar_innodb_change_buffering)，启用后，部分符合条件的二级索引页修改可以延后合并。

**误区二：对频繁更新的列加索引**
例如 `last_active_at` 每次请求都更新，在其上建索引会增加索引维护，不是每次都重平衡；是否值得取决于读取收益和实际写入成本。可考虑延迟写入或冷热分离。

**误区三：前缀索引一定节省空间**
`INDEX(email(20))` 只保存邮箱的前缀。值大多很短时，节省可能很小。若要返回完整的长邮箱，仅凭这段前缀无法还原后半截，还要读原记录。若建立唯一前缀索引，两个不同邮箱只要前缀相同也可能冲突。

**误区四：`IN (...)` 一定走 range 扫描**
`IN` 中的值过多时（受分布与优化器资源、成本影响，没有通用条数门槛），优化器可能放弃索引走全表扫描，应限制 `IN` 的列表长度或改写为子查询。

**误区五：`NULL` 列无法建索引**
InnoDB 支持对 `NULL` 列建索引，`NULL` 值会被存储在索引中。但 `WHERE col IS NULL` 是否走索引取决于数据分布和优化器决策。

## 面试常问

### 从 B+ 树一路答到最左前缀和 EXPLAIN

一条完整回答链可以这样组织：InnoDB 用 B+ 树让非叶节点只承担导航、提高扇出；叶子有序，等值、范围和排序都能沿同一结构完成。聚簇索引叶子保存整行，二级索引叶子保存主键，因此查询可能回表；覆盖索引可减少取额外列的访问，但 MVCC 可见性检查仍可能查聚簇记录。

联合索引 `(a, b, c)` 按完整键的字典序排列。查询要从最左列建立连续可用前缀：`a = ? AND b = ?` 可有效缩小范围；缺少 `a` 通常不能利用这棵树的有序起点；某列进入范围后，右侧列通常不能继续用于缩小扫描区间，但仍可能用于索引下推、覆盖或排序，不能机械回答“范围后全部失效”。

最后必须用 `EXPLAIN` 验证，而不是只看是否出现索引名。关注 `key`、`key_len`、`type`、`rows`、`filtered` 与 `Extra`，再结合真实基数和耗时判断。优化器可能因选择性低、统计过期、隐式转换、函数包裹或回表成本选择全表扫描；“建了索引”不等于“应该强制使用”。

**Q：为什么 InnoDB 选择 B+ 树而不是 B 树或哈希索引？**
普通InnoDB索引把数据记录入口放在叶页，内部页用多路导航项定位，叶页有序连接便于范围扫描。教科书B树可在内部节点存记录或引用，因此两者的导航扇出和范围遍历方式不同；这不意味着B树不支持范围。哈希访问按键定位，不提供同一套有序范围路径；实际选择还看页、键宽、缓存和维护成本，不给固定I/O或速度排名。

**Q：聚簇索引和非聚簇索引的区别？**
聚簇索引的叶页按聚簇键组织行记录。其他索引是二级索引，记录索引列及聚簇键，取缺失列时要回表。InnoDB 优先用主键聚簇，没有主键时依次考虑首个所有键列均声明非空的唯一索引和隐藏行 ID。

**Q：什么是回表，如何避免？**
经二级索引中的主键再访问聚簇记录，通常称为回表。让索引覆盖查询所需列，可减少为取缺失列而回表；但二级记录删除标记或较新事务更新索引页时，MVCC 仍可能要求查聚簇记录与 undo，不能承诺完全避免。

**Q：联合索引字段顺序如何确定？**
先固定查询族的过滤、排序和输出合同，比较过滤优先与排序优先的候选；前导等值有利于定位，但范围后列、覆盖和写维护仍参与成本，不能机械按列区分度排序。

**Q：EXPLAIN type = ALL 如何优化？**
先确认扫描是不是主要瓶颈及结果是否占多数；合理的全扫描可以保留。再比较候选索引、条件改写、统计与输出成本，保持相同业务语义后复测。

**Q：大表加索引如何不影响线上服务？**
MySQL 5.6+ 支持 `ALTER TABLE ... ADD INDEX` 的在线 DDL（Online DDL），具体操作能否采用INPLACE/LOCK=NONE须查版本和DDL支持矩阵；仍可能有元数据锁等待、资源争用和开始/结束阶段阻塞。显式提出算法/锁要求并在不支持时失败，迁移工具也有负载、触发器/复制及切换边界，不能承诺零影响。

## 面试口述与教学补充

“InnoDB聚簇叶子保存行，二级索引保存索引键和主键，取额外列可能回表。联合索引按列字典序排列，前导等值通常收窄范围，后续列仍可能过滤或覆盖，缺前导列也要看skip scan条件与成本。最后读计划和实际工作量，而不是背访问类型排行榜。唯一约束的NULL语义、写维护和DDL锁边界都需明确。”

以下为教学模拟追问，不是来源面经原题：

- **查询去掉tenant过滤，仍能直接按created_at取最近20条吗？** 原键先按租户排序，不能自然给出跨租户时间全序；重新比较查询与索引。
- **UNIQUE允许NULL，能拿可空event_id去重吗？** 多个NULL合法；在接入时形成稳定非空事件身份或定义其他明确约束。
- **加索引支持LOCK=NONE，意味着线上没有阻塞吗？** 不意味着；核对DDL矩阵、元数据锁和资源预算，做受控迁移并监控。
- **列都被二级索引覆盖，旧快照就一定不查聚簇记录吗？** 不一定；二级记录的删除标记或较新页更新可能触发 MVCC 版本核对，列覆盖不是版本可见性的证明。

## 慢日志变量：阈值、开关与执行计划

[MySQL 8.4 慢查询日志](https://dev.mysql.com/doc/refman/8.4/en/slow-query-log.html)中 `slow_query_log` 控制启停，`long_query_time` 以秒为单位，默认值 10，故设置 10 不是十毫秒。`log_slow_admin_statements` 控制指定管理语句是否可进入慢日志，不是另一种耗时阈值；`min_examined_row_limit` 与不使用索引等设置也影响记录条件。先核对实际版本与会话/全局变量生效范围。

收集 SQL、耗时、检查行与上下文，再看执行计划和数据分布，区分索引选择、排序、锁等待和网络因素。慢日志是定位入口，不能从“没有用某索引”直接推断索引语义失效；优化器可能按成本选择扫描。开启日志与详细分析都有资源成本，在可控制的窗口取样并验证前后负载，别把记录所有语句当零成本方案。

## 为什么常见 InnoDB 索引不直接换成跳表

先在图中分别追踪 member 查分与 score 顺序路径，再看页内多键、三路导航和叶页范围扫描；两侧成本模型不同，不能只用同为对数复杂度决定替换。

<iframe
  src="https://www.agent-journey.cn/archify/zset-vs-innodb-page-index.html"
  title="Redis ZSet 双索引与 InnoDB 页式索引的结构比较"
></iframe>

*图：Redis 8.4 非紧凑 ZSet 的局部层视图，省略 header、span 等字段；小 ZSet 可整体采用 listpack，这是字典加跳表之外的另一种编码，不能理解成只有 C 成员单独使用 listpack。A、B 为同分 10 的不同教学成员，按 member 字节序排列，C 的分数为 30；字典与各层视图指向同一成员。右侧是 InnoDB 8.4 普通有序索引的独立教学页例：根分隔键 30、50 对应三个子页，范围查询先定位再沿叶页链扫描。图中数字不是原题输入、生产实测或固定性能结论。*

回答前限定为本文的 MySQL 8.4 InnoDB 普通有序索引。MySQL 还有全文、空间和不同引擎的索引，不能把它们都称为同一种 B+ 树。官方文档将普通索引描述为 B-tree，并说明索引记录位于叶子页、默认索引页为 16 KiB；本文用 B+ 树说明其叶子数据与页间导航关系。[InnoDB 索引物理结构](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-physical-structure.html)

跳表与 B+ 树都能有序定位后顺序输出范围，差别不是“能否做范围查询”。页式树把多个键集中到一页，内部页提供多路导航；一次页访问能够检查多个键，页也与缓冲池、持久化及页级维护配合。普通内存跳表则沿多层节点指针前进；若把每个节点直接映射成零散持久访问，节点访问数不能等同于页访问数。这个对比解释了为什么只说两者都是期望或渐进 `O(log N)` 不足以替换存储引擎的数据结构。

这是基于既有结构的工程取舍分析，不是 MySQL 官方宣告“跳表不适合任何数据库”。围绕页布局重新设计的跳表、纯内存系统或另一种存储引擎都需要另算成本；没有相同数据、缓存状态、读写比例与持久性要求的实验，不能报“少几次 I/O”或固定性能倍数。回到项目中，先固定查询与事务约束，再看计划和实际工作量。

教学追问：**数据已在缓冲池，B+ 树的理由是否消失？** 冷读的磁盘访问代价变小，但页内布局、缓存局部性、比较与更新维护仍存在；不能只换一个介质条件就推出跳表必胜。**Redis 能用跳表，是否证明 MySQL 应照搬？** 两者的数据合同不同：Redis 的 ZSet 要同时服务 member 与 score 视图，InnoDB 还承担行与二级索引、持久化和事务的组织。

## 练一练

### 高频考点题 1：B+ 树的特点

InnoDB 使用的 B+ 树，下面哪一项正确？

- A. 数据只在叶子，叶子成链
- B. 每个节点都存完整的行数据，查到即返回
- C. 是一棵二叉树
- D. 不支持范围查询

**答案：A。** 普通有序 B+ 树的非叶节点存导航键和子页引用，叶子链支持 BETWEEN 等范围扫描。

### 高频考点题 2：联合索引顺序

查询「租户 A 已付款订单，按创建时间取最近 20 条」，比较合适的联合索引是？

- A. `(tenant_id, status, created_at)`
- B. `(created_at, status, tenant_id)`
- C. `(status)`
- D. `(created_at)`

**答案：A。** 等值条件在前、排序列在后，是有机会按索引顺序取前 20 条、避免额外排序的候选，仍要核实际计划。若时间相同，稳定分页还需同一排序中的唯一键。

### 高频考点题 3：回表

通过二级索引查询需要「回表」，是因为？

- A. 二级索引有索引列和主键，但缺少所需的其他列
- B. 二级索引损坏了
- C. 查询语句写错了，走错了索引
- D. 表没有主键

**答案：A。** 通过二级索引中的主键再访问聚簇记录，取得缺少的列。列覆盖可减少这种取值访问，但MVCC可见性检查仍可能要求访问聚簇记录，不能保证完全不回表。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../../interview/bytedance/base/bytedance-base-36.md)
- [美团小象超市后端一面：写时复制、并发与消息](../../../interview/meituan/base/meituan-base-1.md)
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [字节 Agent 开发一面：RAG、AI Coding 与高并发系统（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-14.md)
- [网易云全栈一面：评估闭环、异步任务与数据查询](../../../interview/netease/fullstack/netease-fullstack-1.md)
- [腾讯 AI 应用开发日常实习二面：并发模型与索引设计](../../../interview/tencent/ai/tencent-ai-17.md)
- [百度北京后端秋招一面：Agent 安全、检索与存储](../../../interview/baidu/ai/baidu-ai-3.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [小红书与百度 Agent 面试合并记录：LangGraph 子图、Skill 与工程校验](../../../interview/redbook/ai/redbook-ai-2.md)
- [蚂蚁智能体与大模型应用一面：幻觉、Skill 与 RAG](../../../interview/antfin/ai/antfin-ai-5.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [字节二面：MySQL 索引、最大乘积子数组与推送重连](../../../interview/bytedance/base/bytedance-base-75.md)
- [百度大模型研发一面：Context、Harness 与 RAG](../../../interview/baidu/ai/baidu-ai-1.md)
- [腾讯 AI 应用开发实习一面：事务快照与 B+树索引](../../../interview/tencent/ai/tencent-ai-18.md)
- [字节后端实习一面：Agent 取舍、线程池与索引](../../../interview/bytedance/base/bytedance-base-78.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [百度后端二面：Agent 风险、缓存与索引](../../../interview/baidu/ai/baidu-ai-9.md)
- [字节音视频一面：一致性哈希、并发与 MySQL](../../../interview/bytedance/base/bytedance-base-89.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../../interview/bytedance/base/bytedance-base-56.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [蚂蚁暑期面经：线程池、数据来源与多 Agent 评测](../../../interview/antfin/ai/antfin-ai-14.md)
- [小红书 AI 研发一面：观测回放、多智能体与数据库](../../../interview/redbook/ai/redbook-ai-21.md)
- [美团 AI 全栈一面：索引、限流与分片边界](../../../interview/meituan/ai/meituan-ai-12.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [58同城 Agent 开发一面：MCP、数据查询与后端基础](../../../interview/58tongcheng/ai/58tongcheng-ai-1.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
- [美团 AI 应用开发一二面：索引、AQS 与注册唯一性](../../../interview/meituan/base/meituan-base-4.md)
<!-- interview-source-history:end -->

## 参考资料

注册唯一性示例于 2026-12-26 对照 MySQL 8.4 唯一索引与错误处理文档核验；示例未连接数据库执行。

2026-10-16 重新核验了覆盖索引与二级记录 MVCC 边界，并据此修正“完全避免回表”的断言；没有连接数据库执行示例。

本次对普通索引页结构、跳表比较、skip scan、唯一键NULL、在线DDL限制、慢日志与VECTOR限制重新核验于2026-10-16，机制基准MySQL8.4。既有MySQL9.7 VECTOR边界只用于区分产品/版本，不作为本例部署假设；迁移SQL未在数据库运行，不用于证明性能或DDL无阻塞。

- [RocksDB: WAL life cycle and configuration](https://github.com/facebook/rocksdb/wiki/Write-Ahead-Log-%28WAL%29)
- [RocksDB: pipelined write ordering](https://github.com/facebook/rocksdb/wiki/Pipelined-Write)
- [RocksDB: synchronous and non-sync writes](https://github.com/facebook/rocksdb/wiki/Basic-Operations#synchronous-writes)
- [RocksDB 维护者：存储结构、持久化与 Compaction](https://github.com/facebook/rocksdb/wiki/RocksDB-Overview)
- [MySQL 8.4 Reference: InnoDB Multi-Versioning — Secondary Indexes](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-multi-versioning.html)
- [MySQL 8.4 Reference: InnoDB Index Types](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-index-types.html)
- [MySQL 8.4：InnoDB 索引页大小与填充率](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-physical-structure.html)
- [MySQL 8.4 Reference: EXPLAIN](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/explain.html)
- [MySQL 8.4 Reference: EXPLAIN Output — Using where](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/explain-output.html)
- [MySQL 8.4 Reference: Data Types](https://dev.mysql.com/doc/refman/8.4/en/data-types.html)
- [MySQL 9.7 Reference: The VECTOR Type](https://dev.mysql.com/doc/refman/9.7/en/vector.html)

- [MySQL8.4：Range optimization / skip scan](https://dev.mysql.com/doc/refman/8.4/en/range-optimization.html)
- [MySQL8.4：CREATE INDEX与唯一NULL](https://dev.mysql.com/doc/refman/8.4/en/create-index.html)
- [MySQL8.4：Online DDL limitations](https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-limitations.html)
- [NIST：B+ 树定义](https://www.nist.gov/dads/HTML/bplustree.html)
- [MySQL 8.4：LIMIT 与确定性排序](https://dev.mysql.com/doc/refman/8.4/en/limit-optimization.html)
- [MySQL 8.4：SELECT 与 LIMIT/OFFSET](https://dev.mysql.com/doc/refman/8.4/en/select.html)

- [MySQL 8.4：InnoDB 重复键、锁等待与死锁的回滚范围](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-error-handling.html)
