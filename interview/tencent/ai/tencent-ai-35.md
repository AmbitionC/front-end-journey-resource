腾讯 WXG 公众号与小程序团队 Agent 开发工程师一面记录，时长约一小时，实际面试日期和招聘类型未披露。原作者自述共享屏幕时项目未能启动；本文不补写项目实现、现场回答或个人履历。下文保留 12 条编号内容，短答是编辑整理的备考思路；“第二大”的窗口与重复值语义仍待补。

<details data-binding-status="pending_semantic_verification"><summary>（1）请做自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原文没有具体履历。准备时按真实背景、本人职责和可核验的项目成果说明岗位匹配，不替作者补学校、工作或收益。</p>

<details data-knowledge-key="algorithm-stack-queue"><summary>（2）算法：Hot 100 的滑动窗口最大值。</summary></details>
<p>先按通常题意确认输入数组和窗口长度，再用下标双端队列维护候选：移除窗口外队头，从尾删除不大于当前值的候选后入队，完整窗口的队头就是最大值。每个下标最多入队和出队一次，时间 O(n)、辅助空间 O(k)，相等值可保留较新的下标。原文未给现场约束，以上是编辑整理的常规解题思路。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）如果改成求第二大的值，怎么解决？（窗口与重复值语义待补）</summary><p>关联知识点待核实。</p></details>
<p>需先确认是否仍为同一个滑动窗口、重复值是否分别占名次，以及不足两个不同值时如何返回。原文没有记录这些条件，暂不补成某一道确定题，也不把最大值候选队列的第二项当作第二大。</p>

<details data-knowledge-key="agent-project-deployment"><summary>（4）共享屏幕，项目跑起来看一下？</summary></details>
<p>原文记载作者现场没有成功启动项目，未给出可复现的部署细节。备考时先固定运行时、依赖、配置和外部服务，提前验证启动说明；演示从一条有权限的真实业务请求走完核心链路，展示结果、日志及失败出口。进程存在或端口监听不能单独证明业务就绪。</p>

<details data-knowledge-key="agent-coding"><summary>（5）讲讲你与 AI 协作开发的过程。</summary></details>
<p>可以按一个真实任务说明：先明确需求、验收标准和允许修改的范围，提供相关接口、类型、调用方与已有测试，让 AI 先读代码和形成计划，再小步生成补丁。关键设计、边界条件、Diff 审查和相关测试仍由开发者负责，失败时反馈可复现结果修正；工具、耗时、收益与本人纠错经历只讲有记录的事实。</p>

<details data-knowledge-key="docker-basics"><summary>（6）Docker 是干什么用的？</summary></details>
<p>Docker 把应用及运行所需文件构建为镜像，再运行成隔离的容器进程，以便复现和交付环境。Linux 容器共享所在运行环境的内核，并用 namespace、cgroup 等机制隔离和管理资源；它不是每个实例都有独立内核的虚拟机。同一容器重启会保留可写层，删除容器才失去该层数据；需要跨替换保存的数据放在 Volume 或外部存储。</p>

<details data-knowledge-key="agent-interview-system-design"><summary>（7）讲讲你项目整体的架构设计？</summary></details>
<p>原文没有公开项目架构，不能据此还原作者实现。通用表达可先交代业务目标、用户与权限，再沿一次请求介绍接入、任务或会话状态、编排、模型、检索、工具及结果回传；每条箭头说明数据、状态归属和失败处理，最后用容量、延迟、质量与成本约束解释整体结构。</p>

<details data-knowledge-key="agent-interview-system-design"><summary>（8）谈谈项目每一个模块为什么要这样设计？</summary></details>
<p>原文没有记录各模块的实际职责。准备回答时，可对每个真实模块说明它解决的需求、输入输出、权威状态、权限及故障边界，再解释为什么合并或拆分、如何重试恢复、代价是什么。模块存在应能追溯到业务约束和可验证结果；不能只罗列网关、向量库等组件名称。</p>

<details data-knowledge-key="agent-interview-system-design"><summary>（9）谈谈你项目的技术选型？</summary></details>
<p>原文未给出具体选型。通用方法是先列规模、时延、质量、耐久性与团队运维约束，再比较少数可行替代方案，用真实验证支持选择。例如流式通信按单向或双向交互需要比较 SSE 与 WebSocket，存储按查询和事务边界比较；没有实测时说明假设和待验证项，不能补造作者使用的框架或性能收益。</p>

<details data-knowledge-key="redis-cache"><summary>（10）Redis 和 MySQL 有什么区别？</summary></details>
<p>先比较数据职责，而非只说速度。MySQL/InnoDB 以关系表、SQL、约束和事务表达业务事实；Redis 以 key 和 String、Hash、ZSet 等命令提供访问，可用于缓存、计数或其他状态。MySQL 也利用内存，Redis 也可持久化；事务回滚、恢复和允许丢失窗口要分别说明。是否能替代取决于业务查询、一致性与故障恢复合同。</p>

<details data-knowledge-key="redis-cache"><summary>（11）知道 MySQL 的 Buffer Pool 吗？它是内存读写吗？为什么你会觉得 Redis 比它快很多呢？</summary></details>
<p>InnoDB Buffer Pool 在内存中缓存数据页和索引页，热页可直接从内存访问，未命中才可能读入页；因此不能把 MySQL 等同于每次访问磁盘。都命中内存时，SQL 的执行、索引访问、可见性与关联聚合工作，和 Redis 简单按 key 取已计算结果也可能不同。写入还涉及刷页、日志和确认要求。应在同业务结果、新鲜度、耐久要求、数据量、网络和并发下测延迟，不能无条件认定 Redis 必然快很多。</p>

<details data-knowledge-key="async-job-queue"><summary>（12）项目里使用 MQ 时，如何保证消息端到端的 exactly-once？</summary></details>
<p>先界定“一次”的业务效果和涉及哪些系统。常见可行边界是可靠发布配合 outbox，允许至少一次重投；消费者把稳定事件 ID 的去重记录和业务变更放进同一数据库事务，持久提交后才 ACK。提交后 ACK 丢失会重投，但不能重复改变业务。外部付款、邮件等仍依赖对方幂等、查询或对账，单靠 MQ 确认不保证端到端恰好一次。原文没有披露所用 Broker，不能代作者指定产品方案。</p>

