## 从项目架构到最长回文

这份字节跳动中国交易与广告方向的 AI 全栈实习一面记录发表于 2026 年 11 月 7 日，未注明面试日期。原文有 8 组问题，从项目架构追到工具和 Skill 的开销，最后考最长回文子串。以下短答供练习，项目分工、框架版本和面试结果均未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目整体架构是什么？为什么选择这些技术和框架？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一条真实请求，讲清输入交给谁、下一步由谁决定、状态存在哪儿，失败后从哪一步恢复。再挑一个选型，讲当时最难满足的要求、比较过的方案，以及最后接受了什么代价。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）Spring AI 和 pi 的职责有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 pi 指的是哪个包或服务，再顺着同一次调用看谁发模型请求、谁执行工具、谁决定结束。即使两边都能调用模型，也要看项目实际用了哪一层，光凭名字分不出职责。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（3）上下文和项目记忆做了哪些建设？</summary>
</details>
<p>可以把一次任务分成三层。当前轮只带目标和必要证据，中断后靠检查点接着做，跨会话才要保存带来源的项目事实。取回旧事实时先核对版本和访问权限，过期的决定别再传给模型。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-memory-architecture.md">知识详解</a>

<details data-binding-status="pending_semantic_verification">
<summary>（4）多 Agent 之间如何协作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以让各个 Agent 在同一份数据快照上分头查证，交回结论和证据，再由一个负责人合并。若两边都能写同一份状态，提交时要检查版本，防止晚到的旧结论覆盖新决定。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（5）MCP 是怎么接入的？</summary>
</details>
<p>先确认客户端和服务端支持的协议版本与传输方式，再按这个版本发现可用工具。拿一个只读调用走通参数校验、授权和结果处理，再用越权参数确认会被拒绝。也要核对服务端身份和能力声明，不能仅凭同名协议认定版本兼容。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/mcp-protocol.md">知识详解</a>

<details data-knowledge-key="mcp-protocol">
<summary>（6）MCP 和 A2A 有什么区别？</summary>
</details>
<p>要让应用读取资源、调用工具，可以用 MCP。要把一项工作委托给另一个智能体，由它决定怎么做、必要时回报任务进度，可以用 A2A。接到任务的智能体内部也可以再用 MCP。</p>

<details data-knowledge-key="agent-tool-selection">
<summary>（7）MCP 暴露的工具太多有什么影响？注册阶段能处理吗？</summary>
</details>
<p>把所有工具说明都塞给模型会占用上下文，名字和参数相近还容易选错。注册时可以标明用途、参数和权限范围，去掉重复定义，运行时再按用户权限和当前任务筛出少数候选。执行前仍要核准具体资源和操作。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-tool-selection.md">知识详解</a>

<details data-knowledge-key="agent-skill-design">
<summary>（8）有了 MCP 和 A2A，为什么还需要 Skill？Skill 怎么实现？</summary>
</details>
<p>MCP 能接工具，A2A 能委托任务，具体按哪些步骤做、怎样验收，可以写进 Skill 复用。以 Agent Skills 为例，宿主先读名称和描述，命中后再读 SKILL.md 和必要资源，执行权限仍由宿主控制。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-skill-design.md">知识详解</a>

<details data-knowledge-key="agent-skill-design">
<summary>（9）有几百个 Skill，怎么减少上下文占用？</summary>
</details>
<p>先在模型上下文之外检索目录，只给模型少量候选的简短说明。选定后再读正文，用到哪份参考资料才加载哪份。目录描述也会消耗 token，要一起计入预算。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-skill-design.md">知识详解</a>

<details data-knowledge-key="agent-skill-design">
<summary>（10）领域划分不清、选错领域或任务跨领域时怎么办？</summary>
</details>
<p>边界模糊时给 Skill 打多个标签，让不同领域的候选一起参与选择。选错了就保留进度，在授权目录里扩大一次搜索，仍拿不准就澄清。跨域任务按依赖拆开，换 Skill 前先确认已完成的写操作，避免重复。</p>

<details data-knowledge-key="llm-cost-optimize">
<summary>（11）Agent 任务轮次多、消耗的 token 多，面对几百上千用户怎么降成本？</summary>
</details>
<p>先算每个成功任务花了多少钱，把重复输入、过长的工具返回和无效重试拆开看。历史反复发送就只保留关键状态和证据，循环没进展就及时停。用同一批任务复测成功率和高分位延迟，缓存也要按用户权限隔离。按任务记录输入、输出、缓存和重试用量，分清单任务成本和并发总量；可比较小模型路由、稳定前缀缓存及适合离线任务的批处理，也要计入摘要或检索自身开销。</p>

延伸阅读：<a href="../../../knowledge/llm/production/llm-cost-optimize.md">知识详解</a>

<details data-knowledge-key="algorithm-string">
<summary>（12）怎样用 O(N²) 时间求字符串中最长回文子串的长度？</summary>
</details>
<p>奇数长度以字符为中心，偶数长度以相邻字符的间隙为中心。只要两端都没越界且字符相同，就更新最大长度，再向外扩一步。中心有 O(N) 个，每个最多扩 O(N) 步。字符怎么计数、空串怎么处理要先约定。</p>

延伸阅读：<a href="../../../knowledge/data-structure/algorithm/algorithm-string.md">知识详解</a>

## 按题号查阅的补充资料

第 4 题　<a href="../../../knowledge/llm/agent/multi-agent.md">协作取舍</a>
