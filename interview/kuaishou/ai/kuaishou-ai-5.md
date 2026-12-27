## 一面 · 智能分配

快手主站 SRE 运维开发春招。原文记的是 4 月，约每周一面，没写年份。下面按三轮的顺序整理。短答是编辑练习，原记录里零散的回答和面后想法会单独说明。

<details data-binding-status="pending_semantic_verification">
<summary>（1）智能分配时，怎么用数学模型优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以给每笔订单和每个候选实验室设一个取值为 0 或 1 的变量，表示这笔单分不分给它。先写出每单只能分一次、不能超出产能等条件，再在满足条件的方案里找总费用低的。允许拆单时，还可以用分配量表示每家接多少。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）这里面你负责什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>沿着输入准备、约束建模、求解和结果落地讲一遍，点出哪部分是自己完成的。选一条亲自处理过的规则，说清是谁提出、怎么实现、最后怎么验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）为什么不用传统的算法工程做法？选择现在的实现有什么考量？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认这里的传统做法指什么。比如逐单按规则分配，单笔判断很快，但前面选走了稀缺产能，后面可能就没法分。可以拿同一批订单，对比两种方案的可行性、总成本和求解时间，再说是否值得换。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）方案设计主要考虑哪些点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先列清绝对不能违反的条件，再排好成本、时效和负载均衡的优先级。还得定一个计算时限，说明没算完怎么办、分配后产能变化怎么校验，避免算出来却不能执行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）分配失败有降级方案吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先区分算超时了，还是根本没有可行解。超时但已经找到合规方案，可以按事先约定的质量底线决定是否采用。没有可行方案时，保留未分配状态，等补充产能或交给人处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）怎么保证分配效果最优？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把“最优”落实到目标和约束上。最小化成本时，如果能证明当前可行解的成本已经等于有效下界，才证明了全局最优。只有启发式搜索结果时，可以报告与小规模精确解或下界的差距，不能直接宣称最优。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么说原来的分配逻辑粗糙？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以找一笔旧规则做得不好的分配，把当时可用的资源、规则检查了什么、忽略了什么说清楚。再演示把遗漏的条件考虑进去后，分配结果会怎样变化。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）有详细的指标或具体描述吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用同一批历史订单回放，分别统计有多少单成功分配、多少单需要人工改派，完成相同任务的总成本是多少。没有完整数据时，就把一笔能复核的分配前后差异讲透。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）详细讲讲模型里的硬约束和软约束。</summary>
<p>关联知识点待核实。</p>
</details>
<p>硬约束决定方案能不能用，比如没有资质的实验室不能接某类质检单。软约束表达偏好，比如希望各家负载接近，偏得越远就给越大的代价。缺少可行解时，调低偏好权重也解决不了硬条件冲突。</p>

## 一面 · gRPC 改造和 Skill 复用

<details data-knowledge-key="grpc-basics">
<summary>（10）gRPC 改造时遇到了什么问题？</summary>
</details>
<p>可以选一个改造前后行为不同的接口来讲。比如旧的鉴权过滤器没在新调用路径上生效，就要检查元数据有没有传到服务端、拦截器有没有注册，再用有权限和没权限的请求分别验证。</p>

延伸阅读：[gRPC 与 Protocol Buffers](../../../knowledge/backend/api/grpc-basics.md)

<details data-knowledge-key="grpc-basics">
<summary>（11）为什么换成 gRPC 后响应会变快？</summary>
</details>
<p>连接复用可能省去反复建连的时间，换用 Protobuf 也可能减少传输量和编解码开销。要在相同请求、并发和连接复用条件下拆开测，看看时间到底省在哪一段。换了协议本身并不能保证提速。gRPC 常基于 HTTP/2 的分帧、多路复用和流控，但并不保证每种负载都更快。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）这条链路还做了哪些优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把缓存命中、反射调用和序列化分别计时，每次只改一个因素再压测。还要跑一遍原有功能，确保延迟下降没有伴随校验遗漏或自定义逻辑失效。</p>

## 一面 · 从通用流程到例外情况

记录还提到了缓存、反射、字节码增强，以及过滤链和部分自定义功能失效，没写清每项的改动和效果。

<details data-knowledge-key="agent-skill-design">
<summary>（13）把流程做成可复用的 Skill 时，有考虑通用情况和特殊情况吗？</summary>
</details>
<p>可以把每次都要做的检查写进主流程，把不同环境的参数单独传进来。碰到缺少权限、材料不全这类情况，就明确什么时候暂停、要补什么。还要拿一条看起来相似但不适用的请求，验证不会误触发。</p>

延伸阅读：[Agent Skill 设计与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)

<details data-knowledge-key="agent-skill-design">
<summary>（14）你选了什么模式，交互型还是工作流型？</summary>
</details>
<p>输入完整、顺序稳定、结果容易验收的任务，适合按工作流执行。要根据中间结果追问用户或调整目标，就需要交互。也可以先交互补齐条件，再进入固定流程。</p>

## 一面 · 内存、网络与协议

<details data-binding-status="pending_semantic_verification">
<summary>（15）介绍几个在企业里遇到的 OOM，各是什么原因？怎么排查和解决？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要用亲历案例，下面只举两类排查思路。堆内存不够时，查回收后占用是否持续增长，再从对象引用链找无界缓存或队列并限制容量。直接内存耗尽时，查堆外缓冲区的申请和释放是否配对，修复后在同样负载下看内存能否稳定。还要排除 Metaspace、线程资源和容器 OOMKilled 等不同故障；结合 GC 日志、Heap Dump 或线程转储，并核对容器 cgroup 限额和堆外占用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）HTTP 1、2、3 的优化（原记录只写了主题）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>按版本演进来讲，HTTP/1.1 可以复用连接，HTTP/2 通过分帧和多路复用让多个请求在一条连接上交错传输。HTTP/3 改用 QUIC，让不同流能独立交付数据。是否提速还取决于网络和连接复用情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）为什么说 QUIC 能解决前面的问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果指 HTTP/2 共用一条 TCP 连接时的队头阻塞，TCP 有一段数据没到，后面的字节就得等。QUIC 按流维护数据偏移，一个流缺数据时，其他已收齐的流仍能交付。流内仍要等缺口，共用的拥塞控制也会影响其他流。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）QUIC 的底层是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>QUIC 把数据装在 UDP 数据报里，自己管理连接、多个流、丢包恢复和拥塞控制。它把 TLS 1.3 握手接到连接建立过程中，还能用连接 ID 识别连接，不只靠地址和端口。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）QUIC 怎样保证可靠性？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以可靠流为例，接收端确认收到的包号范围，发送端结合确认和时间判断哪些包可能丢了。还需要交付的数据会装进有新包号的包里重发，接收端按流内偏移去重、排序。可选的 DATAGRAM 帧没有这种可靠交付保证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）知道 OSPF 和 BGP 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>OSPF 常在一个自治系统内部用，路由器根据链路状态和开销计算最短路径。BGP 用来交换网段的可达信息，既能在自治系统间交换，也能在内部传播。选路会看策略和路径属性，不一定挑跳数最少的那条。</p>

## 一面 · 服务排障与系统基础

<details data-binding-status="pending_semantic_verification">
<summary>（21）接口或部分服务响应变慢，怎么排查？可能有哪些原因？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看变慢的是哪些接口、实例和时间段，把高分位延迟和近期变更对齐。再沿一条慢请求对照正常请求，找出时间花在排队、本地执行还是下游调用。排队就查线程和连接池，执行慢再看锁、垃圾回收或慢查询。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）CPU 飙升怎么查？常见原因是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看是用户态还是内核态时间涨了，再找占用高的进程和线程。用户态高可以查热点计算、自旋和频繁垃圾回收，内核态高可以查系统调用和网络处理。还得对照请求量，看是流量涨了，还是每个请求更费 CPU。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）怎么用 top 等 Linux 命令定位高 CPU 的 Java 线程，再找到热点方法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用 top 找到 Java 进程，假设进程号是 1234，用 top -H -p 1234 找到高占用线程。把线程号转成十六进制，在同一 PID 命名空间用 jcmd 1234 Thread.print 取 HotSpot 线程栈，按 nid 找对应的平台线程。重复取样，看看哪个方法反复出现，必要时再用性能采样确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）free -h 里的 buff 和 cache 是什么？为什么两个值不一样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>buffers 常反映内核的块设备缓冲，cache 主要包括文件页缓存和部分可回收的内核缓存。两类内存的用途和增长条件不同，数值没有相等的要求。很多版本默认合并显示 buff/cache，要分开看可以用 free -w -h 或对照 /proc/meminfo。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）介绍一下 BIOS。</summary>
<p>关联知识点待核实。</p>
</details>
<p>BIOS 是计算机开机时最先运行的一类固件，负责初始化硬件、做上电自检，再按启动顺序把控制权交给引导程序。现在很多机器用的是 UEFI，大家口头上也常把固件设置界面叫 BIOS。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）介绍一下 GPU。</summary>
<p>关联知识点待核实。</p>
</details>
<p>GPU 适合把同一种运算并行地用在很多数据上，像处理画面中的像素、计算矩阵乘法。能否更快取决于并行度和数据搬运成本，任务很小或者步骤之间依赖很重时，用 CPU 可能更合适。</p>

<details data-knowledge-key="redis-cache">
<summary>（27）保证缓存一致性有哪些常见办法？分别讲一下。</summary>
</details>
<p>常见做法是先提交数据库修改，再删缓存，删除失败要重试。也可以订阅数据库变更来补发失效通知，但消息会有延迟，慢读还可能把旧值写回。要求更严时，可以在写回时原子核对版本，必须读到最新值的请求直接查权威数据源。</p>

延伸阅读：[Redis 缓存与一致性](../../../knowledge/backend/database/redis-cache.md)

<details data-knowledge-key="algorithm-loop">
<summary>（28）手写最长公共子序列（只记题名）。</summary>
</details>
<p>先确认要长度还是序列本身。以两个序列为例，一张表记录各对前缀的最长公共子序列长度，空前缀对应 0。末尾相同就取左上角加 1，不同就取上方和左方较大值。要输出序列时，再从右下角回溯匹配项，最后反转。两序列长度为 m、n 时，二维动态规划时间和空间都是 O(mn)，只需长度可滚动保存一行。</p>

延伸阅读：[递归、动态规划与 Memoization](../../../knowledge/data-structure/algorithm/algorithm-loop.md)

## 二面 · 手写题和项目复用

<details data-knowledge-key="algorithm-loop">
<summary>（29）手写斐波那契数（只记题名）。</summary>
</details>
<p>先确认从哪一项开始编号、要不要取模。如果第 0 项是 0、第 1 项是 1，就保存相邻两项，每次用后一项和两项之和更新这一对数，走到目标下标。只用常数个变量，数值很大时还得考虑溢出。在定长整数运算的通常模型下，迭代时间 O(n)、额外空间 O(1)，避免朴素递归重复计算。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（30）项目里应用了哪些 Agent Skill？它们各有什么模式？</summary>
</details>
<p>拿自己实际用过的一项任务，说明什么需求会触发它、要读取哪些材料、最后交什么。再沿执行过程讲哪些步骤能固定下来，哪些分支需要和用户交互，哪些动作要先确认权限。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（31）这些 Skill 最后效果怎么样？</summary>
</details>
<p>可以拿同一批任务比较使用前后，先看需要时能否选中、不需要时会不会误选。再看交付物通过验收的比例、人工返工次数和耗时，说明哪些任务有改善、哪些仍然容易出错。</p>

## 二面 · 数据库调优

<details data-knowledge-key="sql-index-optimize">
<summary>（32）谈谈对数据库调优的理解，往底层展开讲。</summary>
</details>
<p>先从慢查询和执行计划看读了多少行、做了多少次回表和排序，再查锁等待和磁盘读写。比如深分页要跳过大量记录，有稳定的排序键和配套索引时，可以从上次的末条记录继续查。如果主要压力来自读流量或容量，就再权衡读写分离、分片和归档的代价。</p>

延伸阅读：[SQL 索引与执行计划优化](../../../knowledge/data/sql/sql-index-optimize.md)

## 二面 · 记录里的调优提纲

这道开放题下面还列了两组方向。第一组依次是 SQL、慢查询、缓存、字段、深分页和“范型设计优化”。最后一项是原记录的写法，具体含义没展开。

架构层依次列了主从集群、读写分离、分库分表、冷热分离、实时与离线数仓、文件压缩存储、压缩文件归档、集群同步监听与监控。

## 二面 · 优雅关闭与岗位选择

<details data-binding-status="pending_semantic_verification">
<summary>（33）做优雅关闭时，和运维是怎么沟通的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先跟运维把退出时间线对齐，约定谁来摘流、应用怎么通知停止接单、旧请求最多能等多久。再用一次滚动更新核对中断请求数、剩余任务和实际退出时间，明确超时谁处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）怎样配合 Kubernetes 的操作实现优雅关闭？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Pod 进入终止流程时，流量摘除和应用退出可能同时发生，不能假设路由已经全部更新。可以用 preStop 配合应用停止接单，收到终止信号后等在途任务到安全点，再释放连接。钩子也占用终止宽限时间，超时可能被强杀，要能恢复未完成的任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）大模型让生成代码更容易，开发开始做全栈和平台工作，部分任务可能被替代，你怎么看？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把工作拆开看。生成常见接口和测试样例能快不少，但把需求拆清楚、定义跨端接口、判断改动能否安全上线，仍需要人做决定。往平台方向发展时，我会更重视把反复出现的问题做成可复用、有验证的能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）从广东到北京工作，你怎么看？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明自己是否愿意到北京，再讲最影响选择的条件，比如岗位内容、生活安排和到岗时间。已经能确定的安排和还要协调的事情分开说。</p>

## 三面 · 实习经历和算法选型

<details data-binding-status="pending_semantic_verification">
<summary>（37）这几段实习分别是怎么找到的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按时间顺序逐段讲，通过什么渠道知道岗位，当时为什么去投，做了哪些准备。只讲实际经历，不用把每段都说成规划好的选择。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）每段实习分别学到什么，带来了什么成长？</summary>
<p>关联知识点待核实。</p>
</details>
<p>每段挑一件后来做法发生变化的事。讲清原来碰到什么困难、得到什么反馈，下一次独立处理时能多做哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）之前在项目中做过哪些算法优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一次自己实际做过的改动，先解释原来的输入、输出和主要开销，再说改了哪个步骤。最后拿同一批输入检查结果质量和耗时，不能只报换了一个算法名。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（40）原来的分配具体粗糙在哪里？新方案为什么更细致？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用一个反例说明。假设两笔单中只有第二笔必须交给某家实验室，按顺序给第一笔挑最低价，可能先把这家的产能占完。新方案如果能同时考虑两笔单的可选范围，就有机会把稀缺产能留给第二笔。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（41）这个模型主要用了什么算法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先分开说模型定义了哪些变量和约束，求解程序又是怎么找方案的。比如用了局部搜索，就讲初始方案怎么来、一次可以移动哪些订单、什么时候停止。实际算法要按实现回答。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（42）算法是怎么选的？要价格最优，为什么不在代码里直接写判断，按价格分配？</summary>
<p>关联知识点待核实。</p>
</details>
<p>每单互不影响、成本能直接相加时，逐单选最低价就够了。有共享产能、最低开工量或整批折扣时，前一笔的决定会改变后一笔能选什么。可以先写规则做基线，再检查联合求解能否降低整批成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）贪心看起来也能做。选其他算法时比较过吗？效果和性能怎样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用同一批输入跑贪心，再和候选算法比可行率、费用和耗时。比如爬山法可以从贪心解出发，尝试交换两笔订单，保留成本更低且仍可行的方案。只接受眼前改进可能困在局部最优，要用小规模精确解核差距。</p>

## 三面 · 分单收益、压测与产能约束

原记录在算法比较后提到爬山法及其适用场景，没给出实测对比结果。

<details data-binding-status="pending_semantic_verification">
<summary>（44）除了单点故障下降率等技术指标，方案给团队带来了多少实际收益？有关注落地效果吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问团队原来最费时间的工作是什么。比如想减少手工改派，就对照相似批次的改派次数和处理工时，还要扣掉排查异常、维护规则花的时间。只有代码层面的故障指标时，没法直接算出团队节省了多少工时。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（45）在不同核心数的服务器上怎样压测计算并发度？具体怎么跑，最后怎么选？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先固定订单样本、求解时限、内存和运行环境，每种 CPU 配额都从低并发逐档往上加。预热后重复测吞吐、尾延迟、解的质量和上下文切换。吞吐不再增加而尾延迟明显上涨时，就在这个点之前留出余量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（46）分单具体是怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种做法是先给批次编号，固定这批订单和可用产能的版本，再求一份候选分配。真正落单前重新核对容量，预占和写入要能处理并发冲突。重复收到同一批请求时，按批次和订单编号查已有结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（47）大量质检单成批发到 Kafka，集中计算会占很多内存和 CPU，考虑过怎么控制吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以限制每次拉取量、同时在算的批次数和等待队列的大小，处理不过来就降低拉取速度，同时维持消费组所需的轮询。如果不同批次共享产能，拆批后还要统一核算，不能让每批都以为自己能用全部容量。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（48）实验室至少有 5k 才开工，这批总共只有 3k，分过去也不开工。考虑过这种情况吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果 5k 是不可放宽的启动门槛，当前这批单独交给它就不可行。模型可以规定这家实验室要么分到 0，要么至少分到 5k，同时还得满足产能上限。不能靠调低价格让 3k 达到开工条件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（49）这种达不到开工门槛的情况，实际是怎么处理的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要按真实规则回答。交期允许、批次兼容时可以等后续订单凑够门槛，也可以找资质合适且接得下的其他实验室。都不满足就明确报出缺口，交给调度人员决定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（50）怎么判断这个方案落地后的效果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拿同一组订单和同一份产能快照回放，检查约束有没有被违反，再比较履约和成本。上线评估时还要看订单结构、实验室负荷有没有变化，不能把淡季的改善全算给算法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（51）把权重分配换成智能求解后效果怎样？给出最终落地的详细指标。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按同一统计窗口列出成功分配单数占比、每笔完成订单的成本、人工改派率，再给出求解耗时的高分位值。每项都要说明分母、样本量和旧方案的基准值，没留数据就不能报提升幅度。</p>

## 三面 · 三个排障场景

<details data-binding-status="pending_semantic_verification">
<summary>（52）Kafka 消费突然变慢，怎么排查？可能有哪些原因？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先对照生产速度、消费速度和各分区的积压，看是流量突然增大，还是处理能力下降。再查单条处理耗时、下游超时、CPU、内存和消费组重平衡次数。普通消费组如果只有一个热点分区，光加消费者也分不掉这一个分区的负载。</p>

<details data-knowledge-key="redis-cache">
<summary>（53）Redis 查询和操作变慢可能是什么原因？怎么排查和解决？</summary>
</details>
<p>先拆开客户端排队、网络时间和服务端执行时间。查慢日志和命令统计，确认有大键或昂贵操作再拆分数据、限制单次返回量。慢日志看不出网络等待，还要对照连接池、内存压力和系统换页记录，不能仅凭内存紧张就认定发生了换页。还需核对持久化 fork、AOF 重写、内存碎片和 rehash 等时段是否与慢请求吻合，不能见到大键就认定它是唯一根因。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（54）数据库集群日志量很大，经 Kafka 落到 ClickHouse（CK）消费太慢，业务又要实时查询，怎样改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先量一条变更从产生到能查到要多久，分别记下采集、排队、消费和写入的时间。消费处理慢就看分区和并行度，写入批次太碎就合并小批次，同时设最长等待时间。最后既看吞吐，也看最新一条数据落后了多久。ClickHouse 小批次写入会产生大量 part，后台 merge 也可能争用资源，因此要同时核对 part 数量及合并负载。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（55）确认 CK 查询很快，瓶颈在 Canal 加 Kafka 同步。怎样加快同步，或换一种处理方案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看采集位点落后多少，再看 Kafka 各分区积压和消费批次耗时，确定该优化哪一段。如果需要有状态的转换和故障恢复，可以把 Flink CDC 作为候选，用同一份变更流比较可见延迟、吞吐和恢复后的重复数据。换工具前还得验证快照切换和下游写入能力。</p>

## 三面 · 现场笔记和面后复盘

记录里，Kafka 那题还谈到应急处理、扩容和频繁重平衡，Redis 那题提到 rehash 和换页的可能性。同步题的现场思路包括压缩、零拷贝、扩容、消费线程调优，以及用缓存或 Roaring Bitmap 去重。去重得先定义事件身份，不能把同一条记录的不同更新当成重复消息。

据作者转述，面试官认为这些办法可用，但没有说到关键。Flink CDC 是作者面试后想到的方向。记录没有证实面试官指定了某套工具，也没有给出更换后一定更快的测试结果。

## 三面 · 采集系统和 AI 辅助运维

<details data-binding-status="pending_semantic_verification">
<summary>（56）用过爬虫吗？面对网站的访问限制，怎样设计高可用的采集系统，兼顾信息质量和性能？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明自己做过的范围，只用获准的接口和数据源，按配额限制并发，遇到拒绝访问就停下核实。任务分片后保存进度，临时故障限次重试，写入按记录标识和版本去重。用字段完整率、抽样准确率和单位时间有效记录数一起验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（57）运维平台有大量指标和日志，怎样用 AI 提高排查效率，甚至自动定位问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按服务和异常时间把指标、脱敏日志和最近的发布变更对齐。让模型列出几个可能原因，给每个原因附上证据，再用受限的只读查询验证。证据冲突就标明不确定，涉及改配置或重启的动作单独审批。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（58）介绍一下实战中用 AI 排查故障的经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一次自己确实参与的排障，按告警、模型建议、人工验证和最终结论来讲。尤其说清模型帮忙找出了哪条线索、哪一步还得人来确认。如果只做过演练，就说明是演练。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（59）你觉得这种排查工具应该做成什么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先做成能从告警进入的排查助手，按时间列出异常证据、候选原因和下一条可运行的检查。让值班人员能回看原始依据、纠正误判，再按历史故障回放结果决定哪些只读步骤适合自动跑。</p>

## 三面 · RAG、MCP 和 Skill

<details data-binding-status="pending_semantic_verification">
<summary>（60）RAG 和 MCP 有什么区别？分别适合什么场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>RAG 是先检索材料，再让模型依据材料回答，适合查手册或故障记录。MCP 定义应用怎样发现和调用外部工具、读取资源，适合接入监控查询之类的能力。两者可以一起用，比如通过 MCP 调用检索工具，再用查到的材料生成回答。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（61）知道什么是多 MCP 架构吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果指一个应用接入多个 MCP 服务，就由宿主分别管理连接和可用能力。比如日志查询与工单查询分属两个服务，调用时要区分同名工具、各自的凭据和能访问的数据范围。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（62）为什么说 Skill 能优化甚至解决多 MCP 架构里的问题？</summary>
</details>
<p>多个服务一下暴露很多工具，模型可能不知道先用哪个。Skill 可以按任务提供必要的步骤、选择条件和验收办法，宿主再按需提供相应工具。它能减少选择困难，但连接、鉴权和工具执行仍要由接入层处理。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（63）你觉得可以怎样用 Skill 改变刚才接入多个 MCP 的做法？具体好处是什么？</summary>
</details>
<p>比如把排障写成一套步骤，先查故障时间段的指标，需要进一步定位时才加载日志查询说明。这样能减少无关说明和误选工具的机会。要用相同任务比较选错工具的次数、上下文用量和定位成功率，才知道有没有收益。</p>

## 面试之后

按作者自述，三轮面试推进较快，三面后等待排序 13 天，最终在横向比较后未通过。

## 按题号查阅的补充资料

第 54 题　[ClickHouse 核心原理](../../../knowledge/data/sql/clickhouse-intro.md) · [批处理与流处理](../../../knowledge/data/pipeline/batch-stream-processing.md)

第 57 题　[Agent 可观测性与全链路 Tracing](../../../knowledge/llm/production/ai-observability.md)

第 60 题　[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)
