一致性哈希解决节点集合变化时，怎样减少键到节点映射的变化。学习目标是手算一次后继查找与加节点迁移，解释虚拟节点改善什么，再区分路由、复制和数据一致性。

## 普通取模为什么难以扩容

使用 `hash(key) % N` 分配节点时，N 改变会让许多键的结果变化，需要重新安置大量数据。一致性哈希把键和节点位置放到固定哈希空间；节点变化时只改变相关位置的归属。[Apache Cassandra 的 Dynamo 架构说明](https://cassandra.apache.org/doc/stable/cassandra/architecture/dynamo.html#dataset-partitioning-consistent-hashing)把这一做法与普通取模区分。

## 沿环找到后继

将固定哈希范围首尾相连。把节点 Token 排序，对键计算哈希，找到不小于它的第一个 Token；超过最大 Token 时回到最小 Token。这里选择顺时针后继规则作为教学合同；实际系统的区间端点约定要保持一致。

![一致性哈希环示例：环为 0 到 100，节点 A、B、C 的 Token 为 10、40、80，键顺时针找第一个不小于自身哈希的 Token，25 归 B，90 绕回 A；新增 D=30 后只有原属 B 的区间 10 到 30 改归 D，键 25 迁到 D，35 仍归 B](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/consistent-hashing-ring-v1.dark.png)
*图：左右两个环只差一个 D；右边高亮的那段弧就是新增节点后唯一要搬的区间。*

假设教学环为 `[0,100)`，A、B、C 的 Token 分别为 10、40、80。哈希为 25 的键归 B，90 的键绕回 A。新增 D=30 后，仅原先由 B 持有的 `(10,30]` 改归 D；25 迁到 D，35 仍归 B。数字只解释规则，不代表某数据库的真实 Token 范围。

## 虚拟节点为什么有帮助

让一个物理节点拥有多个分散 Token，可以把其负载拆成多个小区间，让增减节点的迁移涉及更多旧节点，并减少少量随机 Token 带来的不均。不同节点可有不同数量或不同权重安排，但实际收益依赖 Token 分配、数据分布与容量。

虚拟节点不是新增硬件，也不是副本。多个 Token 指向同一机器，不能把它们当作独立故障域；选副本时还要保证物理节点与机架等约束。[Cassandra 文档](https://cassandra.apache.org/doc/stable/cassandra/architecture/dynamo.html)对此分别讨论路由、虚拟节点与复制。

### 节点权重与每次请求加权随机有什么区别

带权 Token 环把容量权重落实为环上的位置安排。例如 [Envoy 1.36 的 Ring Hash](https://www.envoyproxy.io/docs/envoy/v1.36.0/intro/arch_overview/upstream/load_balancing/load_balancers#ring-hash)按权重比例放置多个环条目：A 权重为 1、B 为 2，可分别放 100、200 个条目，比只放 1、2 个更能减小随机位置造成的区间份额偏差。这些条目在处理请求时已经确定；同一键、相同环配置和可用节点集合下，后继查找仍得到同一归属。

每次请求独立按 A、B 的权重随机抽取节点，则是在分配请求概率：同一个键的两次请求也可能去不同机器。它可以用于无需键亲和性的负载分配，但不能仅凭“权重为 1:2”就推导出一致性哈希的稳定映射。随机生成 Token 位置与每次请求重新随机选节点，是两个不同的随机发生时机。

100、200 是上述实现的示例，不是通用配置值，也不保证请求量精确为 1:2；区间长度、键分布和热点都会影响实测负载。增加虚拟节点主要改善环划分的粒度，不能自动消除请求随机波动或单个热点键。调整权重也可能改变键归属，需连同路由版本与迁移计划验证。

## 它没有解决什么

一个极热的键仍映射到同一主归属范围，虚拟节点不自动拆开该键的请求。复制、读写一致性、故障检测、迁移期间双写/转发与旧路由失效也需要独立协议。名称中的“一致性”描述映射的变化性质，不等于数据库强一致、共识或分布式事务。

扩容计划要校验新旧路由、迁移字节、限速、容量与失败恢复，说明什么时候切流、如何处理迁移中的读写。路由计算正确还不能证明数据已经搬完或副本收敛。

## 检查理解

在上述环中删除 D 后，25 回到谁？回到 B。若 A 负责多个 Token，能把它们当多个可同时宕机的独立副本吗？不能，它们仍属同一物理故障域。若只有一个键占流量大半，需要另评估缓存复制、请求合并或业务拆分，不能只增加 Token 数。

## 练一练

### 高频考点题 1：取模的问题

用 `hash(key) % N` 分配节点，扩容时的主要问题是？

- A. 哈希计算变慢
- B. 新节点无法加入集群
- C. N 变了，多数键要搬家
- D. 只有新写入的键会受影响，老键不变

**答案：C。** 一致性哈希只让新节点接管环上相邻的一段，大部分键不动。

### 高频考点题 2：沿环找后继

环为 `[0,100)`，A、B、C 的 Token 是 10、40、80。键的哈希为 25，归属哪个节点？

- A. A
- B. B
- C. C
- D. 随机

**答案：B。** 顺时针找第一个大于等于 25 的 Token，即 40 对应的 B。

### 高频考点题 3：虚拟节点

关于虚拟节点，下面说法正确的是？

- A. 一台机器多个 Token，负载更均匀
- B. 虚拟节点就是数据副本
- C. 虚拟节点可以自动把单个热点键拆开分散
- D. 虚拟节点需要增加新的物理机器

**答案：A。** 它不是新硬件也不是副本；一个极热的键仍落在同一节点上，要另外处理。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [字节音视频一面：一致性哈希、并发与 MySQL](../../../interview/bytedance/base/bytedance-base-89.md)
<!-- interview-source-history:end -->

## 参考资料

- [Apache Cassandra：Dynamo 与 Token Ring](https://cassandra.apache.org/doc/stable/cassandra/architecture/dynamo.html)
- [Envoy 1.36：Ring Hash 的权重与环条目](https://www.envoyproxy.io/docs/envoy/v1.36.0/intro/arch_overview/upstream/load_balancing/load_balancers#ring-hash)
