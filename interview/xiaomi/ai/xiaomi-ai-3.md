### 小米秋招二面：Agent 项目说明与 TCP 状态

这份简短自述记录了 8 月 27 日的小米秋招二面，年份、岗位与部门未知。cr 保留原词；另有两个关键词式记录，按原序保留并注明题干未披露。做题、聊天没有具体内容，不补题。经历未经外部核实；短答与示例是编辑补充的学习材料，不代表原项目实现或现场作答。

<details data-knowledge-key="agent-architecture"><summary>（1）介绍一下 cr Agent 项目。</summary></details>
<p>原帖没有解释 cr 缩写或提供项目实现，不能代写方案。介绍时可按真实目标、运行环境、可观察输入、允许动作、状态闭环与停止条件组织，说明个人职责和模型、工具在实际实现中的作用，再用测试、运行记录或产物解释如何验收。项目需要哪些模块，应由真实任务和依赖决定，不能用框架名或一个演示替代架构与证据。</p>

<p>教学示例（非原面试实现）：若任务是读取资料并返回摘要，可画出输入、状态、行动、校验与停止的实际路径；只有项目确有写操作时，再说明其授权和失败恢复边界。这个例子没有还原 cr 的含义或功能。</p>

知识导航：[Agent 的目标、环境与执行闭环](../../../knowledge/llm/agent/agent-architecture.md)

<details data-binding-status="pending_semantic_verification"><summary>（2）原文关键词“cocuurnethasmap”（具体问法未知）。</summary>
<span>关联知识点待核实。</span>
</details>
<p>拼写疑似指 ConcurrentHashMap，不能确定具体问题。若复习 Java 对应概念，JDK 8 中以 CAS、桶级同步、并发扩容等手段协调并发；散列表的线程安全不等于多个 get/put 组合原子，需要原子复合 API 或更高层同步。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）原文关键词“static”（具体问法未知）。</summary>
<span>关联知识点待核实。</span>
</details>
<p>若指 Java static，它属于类级成员，静态方法不能凭自身访问实例成员；静态字段共享仍有并发可见性和原子性问题，static 不自动赋予线程安全。原题具体上下文未披露。</p>

<details data-knowledge-key="tcp-handshake"><summary>（4）TCP 为什么三次握手、四次挥手？</summary></details>
<p>建连要同步双方初始序列号并确认对方收到自己的 SYN；服务端通常合并 SYN 与 ACK，客户端再确认服务端 SYN，形成三次交互，并减少旧重复建连请求造成的混淆。关闭时，全双工的两个发送方向分别发送 FIN、分别确认，对方确认后可能还需要继续发送数据，所以常画成四步。ACK 与 FIN 可以合并，不能把四步当成所有连接固定的报文数量。</p>

<p>教学示例（非原面试实现）：A 结束发送而 B 还有数据时，B 可先确认并继续发送，稍后再发 FIN。常规主动关闭中，B 发 FIN 即进入 LAST-ACK，收到最后 ACK 后关闭；A 收到 B 的 FIN 并发送最后 ACK 后进入 TIME-WAIT。</p>

知识导航：[TCP 建连、断开与连接状态](../../../knowledge/network/tcpIp/tcp-handshake.md)
