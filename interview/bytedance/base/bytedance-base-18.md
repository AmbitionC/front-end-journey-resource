## 面试记录与题序

字节跳动 App Infra，Agent 开发秋招一面。记录发表于 2026 年 8 月，未写具体面试日期。开场由面试官介绍岗位，随后是自我介绍和项目交流。记录里 TCP 和 MySQL 都排在第 6 项，下面按出现顺序连续编号。短答是编辑整理的练习思路。

## 经历与模型推理

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说自己主要做过哪类开发，再选一次和这个岗位相关的实践，讲清遇到的问题、自己负责的部分和检查结果的方法。对方想继续问时，就能沿着这段经历往下聊。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）聊聊项目和实习经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会各挑一件自己做过的事。比如项目里有个请求变慢，就讲当时怎么查出哪个步骤最耗时。实习部分讲我改了哪些代码、怎么验证影响。没有量过的数据就不报数字。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）了解 KV Cache 吗？它有什么作用，为什么能加速大模型推理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>自回归生成时，前面位置在因果注意力下看不到后来的内容。把它们每层算好的键和值缓存起来，下一步就只需为新位置算新的键和值。新查询仍要读历史缓存，序列越长，占用的显存通常也越多。缓存随层数、序列长度、并发和数值精度增长，工程上可限制上下文、采用分页或块化管理并监控显存、排队延迟。</p>

## 从点击到连接关闭

<details data-binding-status="pending_semantic_verification">
<summary>（4）网页上的一次点击是怎么传到服务器并返回的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要看点击有没有触发请求。比如提交表单，浏览器构造 HTTP 请求，复用已有连接，或者先解析域名、建立连接。服务端校验请求、执行业务逻辑，把结果放进响应。浏览器收到后再按状态和内容更新页面或显示错误。实际链路还可能包含跨域预检、TCP/TLS 或 QUIC、CDN、网关和负载均衡；排查慢点击要把 DNS、连接、TTFB、传输和主线程渲染分开测。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）TCP 为什么要三次握手，关闭时又常说四次挥手？</summary>
<p>关联知识点待核实。</p>
</details>
<p>建连时双方都要给出自己的初始序号，让对方确认。服务端可以把确认和自己的 SYN 一起发，客户端最后再回 ACK。关闭时两个方向可以分别结束，收到 FIN 的一方往往先确认，等自己的数据发完再发 FIN，对方再确认。最后的 ACK 让服务端确认客户端已经收到服务端的序列号，也避免仅凭旧的延迟 SYN 就建立连接。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）关闭 TCP 连接一定要四次挥手吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>不一定。如果被动关闭的一方收到 FIN 后也准备好了关闭，就可以把 ACK 和自己的 FIN 放进同一个报文，正常关闭可能只看到三个报文。发生重传时，抓到的报文又可能更多。异常关闭还可能出现 RST，不能把四次挥手视作所有关闭情况的硬规则。</p>

## 数据库、缓存与发号

<details data-binding-status="pending_semantic_verification">
<summary>（7）了解 MySQL 吗？数据用什么结构存，为什么这么选？B+ 树有什么优点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 InnoDB 为例，聚簇索引按键组织成 B+ 树，叶子页存行记录，大字段可能另存到溢出页。内部页主要存键和子页指针，一页能指向很多子页，查一行通常只需经过少数几层。范围查询找到起点后，可以沿叶子页顺序读取。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）索引的最左匹配是什么意思？</summary>
<p>关联知识点待核实。</p>
</details>
<p>联合索引按列的先后顺序排列。比如索引是甲、乙、丙，固定甲和乙就能在连续的一段里找丙。只给乙时，符合条件的记录可能散落在不同的甲下面，通常不能直接定位成一段，实际怎么扫还要看执行计划。前导列的函数变换或前导模糊匹配也可能影响有效范围扫描，仍须以实际执行计划与选择性为准。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）了解 Redis 吗？缓存击穿、穿透、雪崩分别是什么，怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>击穿是一个热点键失效后很多请求同时回源，可以让一个请求重建，其余复用结果。穿透是反复查不存在的数据，可以校验输入、短暂缓存空结果，新建数据时记得清掉它。雪崩是大量键同时失效或缓存服务不可用，要错开过期时间，配合限流和降级保护数据库。高并发穿透可加布隆过滤器作为预筛，热点还可用逻辑过期和后台刷新；数据库保护及写路径一致性不能省略。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）多台机器怎么生成唯一 ID？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以让一个可靠的分配器原子地划出互不重叠的号段，每台机器只在领到的范围里发号。接近用完时再申请下一段。机器重启后如果不能确认发到哪里，就放弃剩余号段，避免重复。也可比较 UUID、时间戳加机器号和序列的方案；后者要考虑时钟回拨、序列耗尽及机器标识冲突。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）如果还要求这个 ID 自增呢？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先确认是单机递增，还是按全局分配顺序递增。两台机器各拿一段，后领的机器可能先发出大号。要求全局按分配顺序递增，就要把发号操作排成一个确定的顺序，比如共用一个可靠的原子计数器。它也不保证业务提交顺序或号码无空洞。</p>

## 手写

<details data-binding-status="pending_semantic_verification">
<summary>（12）手写排序。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认数据规模、排序方向、稳定性和能用多少额外空间。如果要稳定升序又允许额外数组，可以把数组对半分，递归排好后用两个指针合并。遇到相等的元素先取左边，保留原来的相对次序。时间 O(n log n)，辅助数组占 O(n) 空间。</p>

## 补充阅读（按页面题号）

- 第 4 题的补充阅读：[前端性能诊断](../../../knowledge/frontend/engineering/frontend-performance-diagnostics.md)。
- 第 5 题的补充阅读：[TCP 建连、断开与连接状态](../../../knowledge/network/tcpIp/tcp-handshake.md)。
- 第 8 题的补充阅读：[MySQL 索引与执行计划](../../../knowledge/backend/database/mysql-index.md)。
- 第 9 题的补充阅读：[Redis 缓存策略与一致性](../../../knowledge/backend/database/redis-cache.md)。
- 第 11 题的补充阅读：[分布式 ID 生成](../../../knowledge/backend/storage/distributed-id.md)。
- 第 12 题的补充阅读：[排序算法](../../../knowledge/cs/algorithm/algorithm-sorting.md)。
