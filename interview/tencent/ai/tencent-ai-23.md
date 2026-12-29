腾讯 CSIG 腾讯云技术与产品方向后台开发日常实习一面，未注明面试日期。原记录在算法环节后标注约 60 分钟；本页选 Skill/MCP 与有序查找两组，分布式 LRU 因合同不完整不展开。

经历、岗位与面试过程均来自候选人自述，未独立认证。以下短答、详解与例子为编辑补充，不是候选人的现场答案或企业标准答案；未披露条件会明确列为教学假设。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

<p>说明真实相关项目、本人工作和可核验结果，不补造背景。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍缓存项目：现在单机还是多机，改成多机怎样做，最大的难点？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先说明真实缓存一致性、容量和访问模式；多机可按稳定key分片，通过目录或一致性哈希定位节点，再考虑复制、失效、故障与热点。单机LRU不能代表全局LRU，选择取舍需按实际测试。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）介绍容器运行时项目，容器网络怎么配的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实说明进程隔离与网络组件：通常容器借网络命名空间、veth、bridge或其他网络插件提供接入，具体网段、路由和地址分配依实际实现。网络隔离或连通测试不能代替完整安全性验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）了解 iptables 吗，大概什么原理？</summary>
<p>关联知识点待核实。</p>
</details>

<p>iptables管理Linux Netfilter规则，在不同hook及链上按条件匹配并执行过滤、地址转换等动作。实际后端可能使用nftables兼容层，规则、连接跟踪和网络命名空间需按版本确认；这里不假定候选人的实际规则。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）与 Docker 比较一下。</summary>
<p>关联知识点待核实。</p>
</details>

<p>Docker提供镜像、运行时、网络、存储和生命周期管理等完整使用链路；项目若只实现部分容器执行、隔离或网络，应说明实际范围与测试。不凭容器同样共享内核就宣称拥有Docker全部能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）进程与线程区别，听过协程吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>进程提供地址空间和资源边界，线程共享进程资源且各有执行状态；协程由运行时组织可暂停恢复的任务，并不自动拥有内核线程或独立进程隔离。比较通信、调度与阻塞行为。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）知道死锁吗？所举例子怎样解决？</summary>
<p>关联知识点待核实。</p>
</details>

<p>经典资源死锁需要互斥、持有并等待、不可抢占及循环等待。用固定锁顺序消除循环，或避免持有时等待；原文没有具体例子，不能推断实际修法。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）用了 VLAN 做什么，VLAN 本身是什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>VLAN把同一物理网络的二层广播域逻辑划分，802.1Q可在链路上传递VLAN标识。不同VLAN间的通信需路由或策略；不等于应用身份授权，原文未披露具体网络配置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）了解 AI Coding 吗，例如 Codex？</summary>
<p>关联知识点待核实。</p>
</details>

<p>说明真实使用经验、任务范围、代码与测试如何校验。没有实践的工具不宣称掌握，AI输出不自动获得文件或生产操作权限。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（10）Skill 与 MCP 各承担什么职责，使用时怎样组合？</summary>
</details>

短答：Skill 组织完成任务所需的说明、脚本和资源；MCP 约定应用与外部能力的发现和交互。Skill 可以指导使用允许的 MCP 工具，宿主仍负责参数、权限和结果校验。

详解：例如“分析日志”的 Skill 可以提供步骤和辅助资源，MCP 服务暴露受控读日志能力；确定性代码也能调用该能力，并不要求每次由模型决策。工具可见不等于获得授权，加载说明也不等于任务已成功。实际协议版本与产品实现须明确；原文只给提问，没有说明候选人的 AI Coding 项目是否已实施，不能补成已完成经历。

知识导航：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）AI Coding 项目是开始写了，还是在准备？</summary>
<p>关联知识点待核实。</p>
</details>

<p>如实区分需求设计、原型、实际实现和验证，列出真实代码或测试证据；未完成项明确保留。</p>

<details data-knowledge-key="algorithm-array">
<summary>（12）有序数组中，怎样找出 target 首次和末次出现的位置？</summary>
</details>

短答：先约定非降序输入、索引和未命中结果。分别二分求第一个大于等于 target 的位置 l、以及第一个大于 target 的位置 r；确认 l 确实命中后，首末为 [l, r−1]。

详解：教学约定采用从 0 开始的闭区间索引，不存在返回 [-1, -1]：[1,2,2,2,4] 查 2 得 [1,3]，空数组也能安全退出。半开搜索区间持续缩小，比较条件区分两种边界；不能找到任意相等项就停，也不用 target+1 替代 upper bound。前提是输入有序、比较稳定且查找期间不被修改；查找 O(log n)、额外空间 O(1)，若先全量验序还需计 O(n)。实现时还应覆盖全部重复、目标缺失、目标位于端点和空数组等情况。

知识导航：[数组、字符串与双指针](../../../knowledge/data-structure/algorithm/algorithm-array.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）实现分布式缓存系统，支持并发访问并自动移除最久未使用项。</summary>
<p>关联知识点待核实。</p>
</details>

<p>节点内可用哈希表加双向链表实现平均O(1)的LRU，通过互斥或分片保护访问和淘汰。多节点按key分片、处理节点变化、复制/失效和热点，明确LRU是每分片近似还是全局精确；后者需要全局协调且代价高。原文没给完整一致性与接口约束，不宣称单机LRU已实现分布式。</p>

候选人反问：可能存在的问题，原文未记录答复。

## 参考资料

- [Agent Skills：说明与资源结构](https://agentskills.io/specification)

- [MCP 2025-11-25：工具合同](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)

- [Python：左右插入边界](https://docs.python.org/3/library/bisect.html)
