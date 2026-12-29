腾讯音乐后台开发秋招一面，面试日期与具体部门未明示。作者提到首道算法未完成后改题；按可见原帖两道算法、流水分片、11八股及4实习主题记录。

经历、岗位与面试过程均来自候选人自述，未独立认证。以下短答、详解与例子为编辑补充，不是候选人的现场答案或企业标准答案；未披露条件会明确列为教学假设。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）算法｜字符串相乘（LeetCode43），原作者未做出。</summary>
<p>关联知识点待核实。</p>
</details>

常见非负十进制字符串题：逐位相乘累积至长度m+n数组的 i+j+1 位并进位，再去前导0；时间O(mn)、额外O(m+n)。实际题目的负号/前导0依题面，不声称作者通过。

<details data-binding-status="pending_semantic_verification">
<summary>（2）算法｜换接雨水（LeetCode42）。</summary>
<p>关联知识点待核实。</p>
</details>

对非负柱高，双指针维护两边最大高度；处理较矮侧时其水量为maxSide-height，推进该侧，O(n)/O(1)空间。也可前后缀最大值数组，空/短数组0。

<details data-binding-status="pending_semantic_verification">
<summary>（3）场景｜海量流水表分库分表。</summary>
<p>关联知识点待核实。</p>
</details>

按主要查询与事务边界选用户/业务键或时间等路由，均衡存储与热点；唯一ID、时间范围归档、跨片聚合及迁移版本，按真实数据量/写量压测，不固定几表。

<details data-binding-status="pending_semantic_verification">
<summary>（4）八股｜线程、进程、协程区别？</summary>
<p>关联知识点待核实。</p>
</details>

进程隔离地址空间与资源，线程共享所属进程资源由OS调度，协程由运行时协作或调度并映射线程，适合I/O等待多的场景而非自动CPU并行。

<details data-binding-status="pending_semantic_verification">
<summary>（5）八股｜如何使用协程，有进程线程为何仍需要协程？</summary>
<p>关联知识点待核实。</p>
</details>

在支持的运行时以异步/挂起调度许多等待任务，降低每个OS线程的栈与切换需求，CPU并行仍受线程/进程与runtime约束；阻塞调用和共享状态需治理。

<details data-binding-status="pending_semantic_verification">
<summary>（6）八股｜僵尸进程和孤儿进程？</summary>
<p>关联知识点待核实。</p>
</details>

僵尸子进程已退出但父进程尚未wait回收退出状态，占进程表项；孤儿的父先退出，子仍运行，通常由init/subreaper收养继而负责回收。

<details data-binding-status="pending_semantic_verification">
<summary>（7）八股｜虚拟与物理内存？</summary>
<p>关联知识点待核实。</p>
</details>

进程看到虚拟地址，页表/MMU映射物理页及访问权限，支持隔离、按需分配、文件映射和swap；页缺失不一定磁盘I/O，实际内存管理依OS。

<details data-binding-status="pending_semantic_verification">
<summary>（8）八股｜Redis常见集群架构？</summary>
<p>关联知识点待核实。</p>
</details>

单节点、主从复制+Sentinel故障发现/切换、Redis Cluster按槽分片与主从；可另有代理层，持久化/复制/分片与一致性边界各不同。

<details data-binding-status="pending_semantic_verification">
<summary>（9）八股｜Redis分片集群存储和读取？</summary>
<p>关联知识点待核实。</p>
</details>

Redis Cluster通常16384哈希槽，通过CRC16(key或hash tag)映射，客户端按槽路由，MOVED/ASK处理迁移；跨键操作受槽位约束，副本读可能陈旧。

<details data-binding-status="pending_semantic_verification">
<summary>（10）八股｜集群可能丢数据及恢复？</summary>
<p>关联知识点待核实。</p>
</details>

异步复制、故障切换和持久化策略均可能丢最近写，WAIT等确认可降低部分窗口不保证强一致及恢复无丢。依据真实备份、AOF/RDB、复制状态和业务权威日志恢复对账，重要事务用权威DB。

<details data-binding-status="pending_semantic_verification">
<summary>（11）八股｜Redis持久化机制？</summary>
<p>关联知识点待核实。</p>
</details>

RDB快照和AOF追加修改日志，可组合；fsync、重写与故障决定实际损失窗口，复制不是备份。

<details data-binding-status="pending_semantic_verification">
<summary>（12）八股｜Redis常见命令？</summary>
<p>关联知识点待核实。</p>
</details>

GET/SET、HGET/HSET、LPUSH/RPOP、SADD/SISMEMBER、ZADD/ZRANGE、EXPIRE/TTL等按数据结构；线上避免KEYS等全量高开销命令，用有界SCAN及权限控制。

<details data-binding-status="pending_semantic_verification">
<summary>（13）八股｜穿透、击穿、雪崩及解决？</summary>
<p>关联知识点待核实。</p>
</details>

无有效数据透过缓存用校验/空值/布隆；单热点失效合并回源；批量失效或缓存不可用用TTL抖动、隔离和降级限流，按权威数据一致性处理。

<details data-binding-status="pending_semantic_verification">
<summary>（14）八股｜MySQL redo log、undo log、binlog？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB redo预写记录帮助崩溃恢复，undo旧版本/回滚/MVCC；binlog服务层逻辑变更用于复制/时间点恢复，真实持久保证受刷盘、日志协调及故障配置。

<details data-knowledge-key="agent-coding">
<summary>（15）实习｜从PRD到上线如何借助AI？</summary>
</details>

短答：先澄清 PRD 歧义，把需求变成可观察的验收标准，固定仓库与依赖基线，再让 AI 按小任务实现。静态检查、相关测试、Diff 审查与上线恢复证据共同验收，模型声称完成不能代替验证。

详解：例如“搜索更快”要先约定查询集、正确性、延迟目标和失败行为，再设计改动与测试。AI 可协助找代码、写补丁和测试，但任务边界、关键业务规则与实际结果仍要核查。测试超时或环境缺失属于未验证；PRD 未定清的部分先澄清或显式记录假设。原文没有代码和上线数据，以上是编辑教学流程，不代表作者已采用这些做法。

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）实习｜保证AI编码质量？</summary>
<p>关联知识点待核实。</p>
</details>

以需求与不变量为独立验收标准，最小范围、review、负例/回归、真实联调及权限安全校验，CI通过和实际部署验证区分。

<details data-binding-status="pending_semantic_verification">
<summary>（17）实习｜PRD需求不清怎样解决？</summary>
<p>关联知识点待核实。</p>
</details>

列出歧义和影响，先查已有规范/源证据，与负责人确认角色、流程及验收；可提出有限原型供验证，未澄清风险不擅自执行或承诺。

<details data-knowledge-key="rag-image-retrieval">
<summary>（18）实习｜图片/视频多模态RAG如何实现？</summary>
</details>

短答：保留原媒体，再建立 OCR、视觉向量和描述等可关联通道。图片引用回到原图与区域；视频还要对齐帧时间、转写片段和来源版本，检索后回查可播放片段。

详解：图像描述和音频转写都是派生观测，不能当作原始事实认证。变帧率视频不能只用帧号除名义帧率定位；稀疏采样漏掉短暂事件，也不能证明事件不存在。按同一权限、版本与时间口径融合候选，必要时提高局部采样密度并核对原片。采样率、模型、语料和指标未给，示例方案仍需在真实任务上验证，不据此声称已有实现或性能结果。

知识导航：[图像、OCR 与多模态检索](../../../knowledge/llm/rag/rag-image-retrieval.md)。



## 延伸阅读（非原题主绑定）

- [SWE-bench：仓库与测试验收](https://www.swebench.com/original.html)
- [Gemini：视频片段与采样边界](https://ai.google.dev/gemini-api/docs/video-understanding)
- [FFmpeg 7.1：帧时间戳](https://github.com/FFmpeg/FFmpeg/blob/n7.1/libavutil/frame.h)
