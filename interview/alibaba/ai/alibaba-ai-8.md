阿里云 Agent Infra 一面，8 月 31 日。先用约 30 分钟做自我介绍、介绍项目并聊实习经历。接下来是 SGX 多租户计算、字符串手写题和反问，最后的 AI 编程题要求实现日志写入系统。

题目按面试回忆的顺序编号。短答和练习为编辑整理，日志写入题没有记录具体实现和验收结果。

## 业务题 · 约 10 分钟

<details data-binding-status="pending_semantic_verification"><summary>（1）平台只有一台 Intel SGX 机器，要为多个租户提供计算服务，用户数据量约 1 GB，怎么设计？</summary>关联知识点待核实。</details>
<p>先看计算能否分块，估算同时要留在受保护执行环境里的数据和中间状态有多大。能分块时就逐块验证、计算，限制各租户的并发量。按租户隔离密钥和数据，用远程证明核验执行环境，再按权限发放密钥，结果也只能交给获授权的对象。</p>


<details data-binding-status="pending_semantic_verification"><summary>（2）如果受保护的页缓存 EPC 只有 512 MB，计算时需要反复把页换出、换入，怎么保证安全？</summary>关联知识点待核实。</details>
<p>系统换出 EPC 页时，处理器会加密页内容、生成认证信息，装回时还要核对认证信息和版本。应用自己写到外部存储的数据要另外做认证加密，按可信清单核对租户、版本和块序号，确认没有缺块。页保护也不能消除拒绝服务和所有侧信道风险。</p>


<details data-knowledge-key="logging-monitoring"><summary>（3）用户数据量增大，PV 变成原来的 4 倍，吞吐量却没上升，可能是什么原因？这个场景有哪些瓶颈？</summary></details>
<p>先核对 PV 是访问量、提交量还是完成量。如果两个指标都统计同一窗口内的完成请求数，PV 翻四倍却平均吞吐不变，口径就有矛盾。再分别看每秒完成的任务数和处理的字节数。机器如果已经满载，新增请求可能只让队列变长，每次处理的数据变多也会拉长执行时间。固定输入逐步加并发，再固定并发改变工作集，对照 CPU、EPC 换页、I/O 和锁等待，才能判断瓶颈在哪里。</p>

延伸阅读：[SGX 多租户计算：EPC、分页保护与吞吐边界](../../../knowledge/backend/auth/sgx-multitenant-compute.md)、[日志、指标、Tracing 与告警](../../../knowledge/backend/devops/logging-monitoring.md)。

## 手写题 · 约 20 分钟

<details data-knowledge-key="algorithm-loop"><summary>（4）按重复次数和方括号解析嵌套字符串，例如把 3[ab2[c]] 展开成 abccabccabcc，怎么实现？</summary></details>
<p>用一个游标往后读，遇到数字就累计次数，碰到左括号就递归解析，读到右括号再返回这一层的字符串。里面的 2[c] 先变成 cc，外层再把 abcc 重复三次。要检查括号配对，并限制嵌套深度和展开后的总长度，避免很短的输入占满内存。次数累积要防整数溢出，复杂度不能只按输入长度估算，还要计入实际展开及中间字符串复制。</p>

延伸阅读：[递归、分治与搜索](../../../knowledge/data-structure/algorithm/algorithm-loop.md)、[栈、队列与任务调度](../../../knowledge/cs/algorithm/algorithm-stack-queue.md)。

## 反问

反问时聊到的业务方向是 Agent Infra 中的数据基础设施，涉及数据处理、状态持久化和后训练。

## AI Coding · 约 120 分钟

<details data-knowledge-key="async-job-queue"><summary>（5）实现一个从阿里云 SLS 到 MySQL 的动态写入系统，怎么处理各种异常？</summary></details>
<p>表名和列名按允许的映射配置选择，字段值用参数绑定。每个分片先在同一个 InnoDB 事务里登记事件并写业务数据，提交后只推进连续完成的消费进度。重读时按租户和事件 ID 组成的唯一键查记录，内容一致才复用结果。临时故障限次重试，坏数据可靠隔离后留待重放。去重表和业务表都应使用事务表，在同一 MySQL 会话、同一事务提交；提交到保存 checkpoint 之间仍可能重读，两个系统并没有自动组成分布式原子事务。</p>

延伸阅读：[消息队列、异步任务与后台 Job](../../../knowledge/backend/api/async-job-queue.md)、[ETL / ELT 流程设计](../../../knowledge/data/pipeline/etl-design.md)、[数据 Schema 演进与兼容性](../../../knowledge/data/processing/data-schema-evolution.md)、[SQL 注入与参数化查询](../../../knowledge/backend/auth/sql-injection.md)。

## 编辑示例 · 提交后进程崩溃

假设租户 A 的事件 e7 要把金额 100 记入订单表。处理记录和订单写入共用一个数据库连接和事务，处理记录对非空的租户与事件 ID 组合设唯一约束。

如果 MySQL 已经提交，进程却在保存 SLS 消费进度前退出，重启后可能再读到 e7。确认已提交的记录和这次事件内容相同，就沿用原结果，金额只记一次。两套系统之间仍有重读的窗口。

## 编辑练习（非面试原题）

- **重读 e7，金额变成 200，还能忽略吗？** 先隔离冲突并核对来源。若允许更正金额，还需要独立的版本和更新规则。
- **数据库没写成功，能先保存消费进度吗？** 如果还没有可靠的恢复记录，越过这一批可能造成漏写。后面的批次即使成功，也要等前面的缺口处理完。
- **每一块都通过认证，但主机提前结束了输入，能输出结果吗？** 不能只看已收到的块。还得和可信清单核对预期块数、总长度和版本。

## 技术参考

- [SLS 消费组官方指南](https://www.alibabacloud.com/help/en/sls/developer-reference/consumer-group-consumption)
- [ConsumerGroupUpdateCheckPoint](https://www.alibabacloud.com/help/en/sls/developer-reference/api-sls-2020-12-30-consumergroupupdatecheckpoint)
- [MySQL 8.4 PREPARE](https://dev.mysql.com/doc/refman/8.4/en/prepare.html)
- [MySQL 8.4 事务提交与回滚](https://dev.mysql.com/doc/refman/8.4/en/commit.html)
- [唯一约束](https://dev.mysql.com/doc/refman/8.4/en/constraint-primary-key.html)

## 补充阅读（不是题目主绑定）

- 第 1 题：[SGX 多租户计算：EPC、分页保护与吞吐边界](../../../knowledge/backend/auth/sgx-multitenant-compute.md)、[内存、虚拟内存与分页](../../../knowledge/cs/os/os-virtual-memory.md)。
- 第 2 题：[SGX 多租户计算：EPC、分页保护与吞吐边界](../../../knowledge/backend/auth/sgx-multitenant-compute.md)。
