### 腾讯 AI 应用开发日常实习二面：并发模型与索引设计

腾讯AI应用开发日常实习二面记录，部门和面试年月未注明。按原帖可见次序记录问题；两个并发选型例子未披露，保留题名不复原其题面。

以下短答、详解和示例均为编辑教学补充，不代表候选人现场回答、实际项目实现或企业标准答案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖没有披露首组具体追问，仅记环节，不编。

<details data-knowledge-key="os-process-thread">
<summary>（2）进程与线程区别？</summary>
</details>

以常见 Linux/POSIX 线程为例，进程提供独立地址空间，进程内线程共享堆与全局数据，但各有栈和执行状态。需要故障隔离时可选进程，需要频繁共享数据时可评估线程；能否利用多核、通信成本和同步成本，还取决于语言运行时及任务的 CPU/IO 特征。

**详解**

区别不能只背“进程重、线程轻”。同一进程里的线程能直接访问共享对象，传递大块数据较方便，但并发修改要用锁、原子操作或明确所有者。不同进程通常用管道、套接字或显式共享内存通信；共享内存仍要同步，不是天然安全。[POSIX 线程手册](https://man7.org/linux/man-pages/man7/pthreads.7.html)列出了共享的全局内存、文件描述符及各线程独有状态。

用两个编辑设定的场景比较：解码不可信文件的工作单元可以放进独立进程，缩小内存破坏的影响；一个原生并行计算程序的多个任务反复读取同一份大数组，则可比较线程共享与进程间传输的实际成本。这些都不是原文未保留的两个现场例子。

隔离程度仍取决于部署：进程共享磁盘、数据库或外部队列时，一个进程出错仍可能破坏公共数据。线程也不是“通信零成本”，缓存一致性、内存竞争和同步都会消耗资源。对同一个内核线程上的多个协程，某一时刻只有一个执行；运行时若把协程调度到多个内核线程，则可以并行。语言全局锁、原生扩展和运行时版本都须单独核对，不凭“线程/协程”名称直接推断多核表现。

知识导航：[进程、线程与协程](../../../knowledge/cs/os/os-process-thread.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）给了两个例子，决定用进程还是线程。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未披露两个实例条件。按故障/权限隔离、共享数据、CPU 或 I/O、运行时和部署成本判断；不要将上题教学示例误作原题。

<details data-knowledge-key="mysql-index">
<summary>（4）创建 SQL 表如何设计索引？</summary>
</details>

索引应由实际的过滤条件、连接、排序和返回列共同决定，再用真实参数和执行计划验证。可先把常见等值条件组织成联合索引前缀，再考虑范围、排序与覆盖；每个索引同时增加空间和写维护成本，不能简单给每一列都建索引。

**详解**

下面以 MySQL 8.4/InnoDB 为教学假设，原文没有给出数据库产品或表结构。设文档列表查询为：

```sql
SELECT id, updated_at
FROM documents
WHERE owner_id = ? AND status = ?
ORDER BY updated_at DESC, id DESC
LIMIT ?;
```

可以比较 `(owner_id, status, updated_at, id)` 等候选组合：前两列等值限定一个子范围，后两列提供有确定并列顺序的时间排序；查询只需索引中已有的字段时，具备覆盖的条件。联合索引按组合键顺序组织，因此只按 `status` 查询时，不能照搬同一条前缀定位路径。[MySQL 联合索引说明](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/multiple-column-indexes.html)解释了这种顺序关系。

这仍只是候选，数据分布会改变选择。若某个 owner 占了大部分数据，或绝大多数记录都是同一 status，实际扫描量可能很大；若常常读取正文等大字段，回表成本也不同。索引变宽还会占用更多页，并提高插入、更新和删除的维护开销。[InnoDB 二级索引](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-index-types.html)会携带主键，因此主键过宽也影响多个二级索引。

验证时用代表性参数观察实际选中的键、扫描量和排序方式，比较读收益与写代价；小表或低选择性查询可能采用扫描。“语法上可用索引”“优化器选了它”和“真的更快”应分别证明。此示例没有在数据库运行，不提供虚构的查询耗时。

知识导航：[数据库索引原理与查询优化](../../../knowledge/backend/database/mysql-index.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）上一段实习具体做了什么？</summary>
<p>关联知识点待核实。</p>
</details>

按真实项目职责、关键实现、问题和证据回答，不代编个人经历。

<details data-binding-status="pending_semantic_verification">
<summary>（6）有用什么 AI 编程工具辅助？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际使用及核验流程回答，区分补全、查找、修改与测试，不填原帖未公开的工具。

<details data-binding-status="pending_semantic_verification">
<summary>（7）电子信息工程专业为什么转计算机？</summary>
<p>关联知识点待核实。</p>
</details>

据真实课程、兴趣、项目能力和岗位需求说明动机，原帖无候选人回答。

<details data-binding-status="pending_semantic_verification">
<summary>（8）实习与学习时间怎么分配？</summary>
<p>关联知识点待核实。</p>
</details>

讲真实优先级、时间约束和交付安排，不套固定工时或编故事。

<details data-binding-status="pending_semantic_verification">
<summary>（9）是否接触线上业务，如何与同事沟通？</summary>
<p>关联知识点待核实。</p>
</details>

用真实请求链路、职责和协作例说明确认问题、复现、同步与升级，不把未接触的业务说成上线。

<details data-binding-status="pending_semantic_verification">
<summary>（10）现在完全借助 AI 写代码吗？</summary>
<p>关联知识点待核实。</p>
</details>

区分 AI 辅助环节与本人职责，验证边界、测试、审阅和失败例；原帖未披露比例。

<details data-binding-status="pending_semantic_verification">
<summary>（11）如何排查 Linux 服务器负载很高？</summary>
<p>关联知识点待核实。</p>
</details>

先确认 load average 与 CPU 核数、runnable 和不可中断 I/O 任务；top/vmstat 看 CPU、运行队列、内存换页，iostat 看磁盘队列，按进程和服务的延迟、连接、日志进一步定位，避免直接重启或杀进程。

<details data-binding-status="pending_semantic_verification">
<summary>（12）银行系统千万 QPS，怎样保证用户资金安全？</summary>
<p>关联知识点待核实。</p>
</details>

先明确交易正确性和可用性而非只追吞吐：双分录账本与不变量、事务原子持久化、请求幂等和防重、鉴权审计、故障恢复与对账；分片的跨账户事务需有明确一致性协议，不以缓存余额或队列 ACK 证明实际扣款成功。规模需实际压力测试及容灾演练。

<details data-binding-status="pending_semantic_verification">
<summary>（13）了解灰度测试吗，怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

先有基线、代表流量、分批策略、质量/错误/时延门禁和可回滚版本；从一致的小比例开始，监控分群指标、对照与退出条件，不把测试环境成功当生产放行。

<details data-binding-status="pending_semantic_verification">
<summary>（14）服务器异常怎样用自动化工具通知开发人员？</summary>
<p>关联知识点待核实。</p>
</details>

指标/日志/探针按 SLO 与故障特征触发，去重、聚合、持续窗口与升级到值班人，附服务、影响、时间和可操作证据。避免报警风暴或把未经核实异常称为事故。

<details data-binding-status="pending_semantic_verification">
<summary>（15）快排之外还接触过哪些排序？</summary>
<p>关联知识点待核实。</p>
</details>

归并排序典型 O(n log n)、额外数组空间且可稳定；堆排序 O(n log n) 且原地不稳定；计数排序适合值域有限的整数，复杂度与值域有关。根据稳定性、数据规模和内存选。

