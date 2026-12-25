MySQL 的 SQL 接口下面可以使用不同存储引擎；引擎决定数据和索引怎样组织，以及事务、锁与恢复等能力。比较 InnoDB 与 MyISAM，先看业务是否需要这些正确性保证，再在真实读写负载下测性能。

## 一张表说明核心区别

以下依据 [MySQL 8.4 官方存储引擎说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/storage-engines.html)和 [MyISAM 特性表](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/myisam-storage-engine.html)：

| 维度 | InnoDB | MyISAM |
| --- | --- | --- |
| 事务 | 支持提交、回滚与事务恢复 | 不支持事务回滚 |
| 并发控制 | 支持行级锁和一致性非锁定读；具体加锁范围受索引、语句与隔离级别影响 | 主要是表级锁，不支持 MVCC |
| 外键约束 | 支持 | 不支持 |
| 数据组织 | 记录组织在聚簇索引中，二级索引记录包含主键值 | 数据与索引分别保存在 `.MYD`、`.MYI` 文件中 |
| 故障恢复 | 利用日志完成崩溃恢复 | 有检查与修复工具，但不等于事务级崩溃恢复 |
| 常规新业务选择 | MySQL 8.4 默认引擎，通常用于需要事务和并发写的业务 | 更常见于遗留系统或经验证的特殊需求 |

两者都可以支持全文索引，不能再用“MyISAM 才有全文检索”作为当代选型理由。对行级锁也要避免绝对化：没有合适索引、范围条件或不同隔离级别，都会改变 InnoDB 扫描与锁定的范围，并非所有语句都只锁一条记录。

## 用转账解释事务差异

从账户 A 扣款，再给 B 加款，是一个需要原子完成的业务单元。在 InnoDB 表上，可以在同一事务内完成校验与两次更新，任何一步失败就回滚，并考虑并发更新的锁定条件。在 MyISAM 表上，即使代码写了 `BEGIN`，也不能把这个引擎不支持的回滚能力补出来；第一步已写入后，第二步失败就需要额外恢复业务状态。

应用层的一段同步代码、一个分布式锁或一次接口调用，都不等同于存储引擎事务。一个事务若混用事务表和非事务表，也不能期待全部修改都被回滚。

## 崩溃恢复和备份不同

[InnoDB 官方优势说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-benefits.html)指出，崩溃恢复会处理已提交与未提交变更，帮助数据库重新进入可用状态。实际持久性仍受日志刷盘、操作系统和存储故障假设影响，不能把“支持 ACID”读成任意断电都不丢任何响应成功的写入。

备份解决误删、逻辑错误或整机与区域损失后的恢复，主从复制解决其他可用性目标，都不能由存储引擎崩溃恢复替代。MyISAM 的表修复也不保证恢复业务事务的原子性。

## 为什么不能背“MyISAM 读快、InnoDB 写快”

读写比例不足以决定结果，还要看是否有并发写、查询索引、缓存命中、事务长度与数据规模。比如无条件 `COUNT(*)` 与带过滤条件的计数是不同访问方式；不能用一个特殊查询的性能概括所有读取。InnoDB 的主键查询和二级索引回表成本，也要结合数据布局分析。

对新业务，先确认事务、约束和恢复要求，再以 InnoDB 为常规起点。遗留 MyISAM 表迁移时，要核对索引、主键、锁等待、磁盘空间和回滚方案，先用生产相近负载验证；切换引擎不是一条无需评估的 DDL。

## 练一练

“单表没有外键，所以可以直接改用 MyISAM”缺少哪些信息？至少还缺事务需求、并发修改、故障恢复目标和实际性能证据。即使没有外键，也可能强烈依赖原子更新与回滚。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
<!-- interview-source-history:end -->

## 参考资料

- [MySQL 8.4：Alternative Storage Engines](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/storage-engines.html)
- [MySQL 8.4：Benefits of Using InnoDB Tables](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-benefits.html)
- [MySQL 8.4：The MyISAM Storage Engine](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/myisam-storage-engine.html)
