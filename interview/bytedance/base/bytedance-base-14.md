字节跳动 Agent 开发一面，8 月，持续一小时多一点。开场从三个项目里自选一个介绍，最后写两栈队列，再讨论多线程下的正确性。

括号内是本页阅读序号。面试回忆里第 6 题之后直接记到第 9 题，中间没有题面。短答为编辑整理，供口述练习，未记录现场回答。

<details data-binding-status="pending_semantic_verification"><summary>（1）三个项目里选一个介绍，你会讲哪个？</summary>关联知识点待核实。</details>
<p>选一个能说明自己做了哪些决定的项目。先说用户要完成什么，再顺着一次请求讲清自己负责的环节，最后用实际验收结果说明它解决了什么问题。</p>

<details data-knowledge-key="rag-pipeline"><summary>（2）有没有做过 RAG？能展开讲讲吗？</summary></details>
<p>如果做过，可以用一次文档问答来讲。建库时解析、切块并建立索引，留下出处、版本和权限。提问时在有权访问的范围内检索，把相关原文交给模型，最后核对答案的依据。如果答错了，就看正确片段有没有被找到、有没有送进模型。离线侧还要检查 Embedding、索引版本；线上如果有查询改写、混合召回、融合和 Rerank，也要分别核召回和重排指标，再看最终回答正确性、延迟。</p>

延伸阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-knowledge-key="agent-coding"><summary>（3）用 AI 写代码，怎样让生成的代码质量更高？</summary></details>
<p>先把预期行为写成能检查的例子，限定允许修改的文件。修缺陷时先让测试复现问题，再让 AI 小步修改，确认失败用例通过、原有测试仍通过。最后看代码差异，尤其要检查有没有放宽断言或改动无关逻辑。除回归测试外按项目需要运行静态检查、类型检查和集成测试；高风险改动还须核依赖、权限并准备灰度与回滚。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="llm-sse-streaming"><summary>（4）了解 SSE 和 WebSocket 吗？分别讲讲它们怎么通信？</summary></details>
<p>SSE 在一个 HTTP 响应里持续向客户端推送文本事件，适合逐段显示模型回复。WebSocket 建立连接后双方都能主动发消息，适合双向协作。浏览器的 EventSource 在可恢复的网络断开后能重连，但最终响应非 200 或不是 text/event-stream 会停止重连；收到 204 也表示结束。补齐断线事件还需要服务端按 Last-Event-ID 回放。真实选型还要对比代理兼容、心跳、背压、连接容量和鉴权刷新，而非只比较单双向。</p>

延伸阅读：[SSE 流式响应与增量渲染](../../../knowledge/llm/dev/llm-sse-streaming.md)、[WebSocket 实时通信](../../../knowledge/backend/api/websocket.md)。

<details data-knowledge-key="mysql-index"><summary>（5）了解哪些数据库索引？能展开讲讲吗？</summary></details>
<p>B+ 树按键有序，适合等值查找和范围扫描，哈希索引更适合等值查找。比如常按用户查某段时间的订单，可以试试把用户 ID 放在创建时间前面建联合索引。再看执行计划和实际扫描行数，因为每多一个索引，写入和存储也要付出代价。倒排和向量索引分别服务文本匹配与语义近邻等查询；联合索引还要看最左前缀、选择性、覆盖与回表。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）热点榜单要实时更新，怎么扛住高并发？数据结构怎么设计，数据库怎么选？</summary>关联知识点待核实。</details>
<p>能接受秒级延迟时，事件先写持久日志，去重聚合后更新 Redis 有序集合，用内容 ID 做成员、热度做分数。读多就缓存前几名，写入过热时按内容 ID 分片，按统一的同分排序规则合并各片前 K 名。日志可以用来重建榜单，要求写完立刻可见时要另行处理异步更新的延迟。计算时间窗热度时要明确迟到事件怎样合并，入口做限流与幂等，热点及缓存失效时要有降级路径。</p>

最后一道是手写题，做完两栈队列后又追问了线程安全。

<details data-knowledge-key="os-thread-sync"><summary>（7）【原题 9】怎样用两个栈实现一个队列？如果多个线程同时操作，怎么保证线程安全？</summary></details>
<p>入队压入输入栈，出队时只有输出栈为空才把输入栈全部倒过去，再从输出栈弹出。两栈都空时按约定返回空或报错，每个元素只转移一次，均摊时间 O(1)。让入队和出队共用一把互斥锁，检查、搬运和弹出要在同一个临界区里完成，否则另一个线程可能取到只倒了一半的元素。</p>
