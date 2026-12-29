# 阿里云 AI 应用一面：并发审查、RAG 评估与海量商品

原页发布时间（北京时间）：2026-09-20T10:47:35+08:00。面试完整年月日未确认，原文只列月日的地方不补年份。

根据公开候选人自述整理；岗位和面试经历未获外部认证。简答为教学整理，不是作者现场作答。

## 原始提问

<details data-knowledge-key="os-thread-sync">
<summary>（1）代码1：Java wait/notify 生产者消费者栈找错。</summary>
</details>

原帖没有代码，只能给审查方向。检查共享栈和条件状态是否由同一监视器保护，wait与通知是否持有该对象的监视器；条件不满足时应在while中等待，唤醒后重新判断。还要检查空满边界、中断与退出路径，以及通知是否能让正确的等待者继续。wait释放的是对应监视器，通知后等待者仍需重新竞争锁；这些规则不能代替对实际代码的逐步验证。

<details data-binding-status="pending_semantic_verification">
<summary>（2）代码2：100元红包10人分，每人不超过90元，设计算法。</summary>
<p>关联知识点待核实。</p>
</details>

先确认最小金额、是否随机公平及分币规则。若用整数分、每人下限 L、上限 C=9000分，总额 R=10000，须 nL≤R≤nC；剩余 n 人时选 x∈[max(L,R−(n−1)C),min(C,R−(n−1)L)]，更新 R,n，最后一人拿余量，保证总额与每人界限。均匀随机于当前可行区间并不保证所有分配组合等概率；若要求公平，需另定目标。原帖未披露最低金额。

<details data-binding-status="pending_semantic_verification">
<summary>（3）代码3：爬楼梯。</summary>
<p>关联知识点待核实。</p>
</details>

原帖仅题名，未给步数/取模/起点条件。若标准每次走1或2级，令 f(0)=1、f(1)=1，f(n)=f(n−1)+f(n−2)，滚动变量 O(n) 时间 O(1) 空间；其他步长或费用条件另行设计。

<details data-binding-status="pending_semantic_verification">
<summary>（4）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

原帖记开场自我介绍，未披露个人事实，按本人真实经历与职责回答。

<details data-binding-status="pending_semantic_verification">
<summary>（5）什么是大模型幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

模型生成看似可信但与已知事实、证据或任务约束不一致的内容；要区分错误知识、无依据生成及推理失误，不能由自信措辞判断真实。

<details data-binding-status="pending_semantic_verification">
<summary>（6）有哪些方法减少或避免模型幻觉？</summary>
<p>关联知识点待核实。</p>
</details>

检索权威证据、工具执行校验、结构化输出、无答案拒答与人工复核；固定留出评测区分事实正确、证据支持和误拒答。没有一个提示词或 RAG 自动保证零幻觉。

<details data-binding-status="pending_semantic_verification">
<summary>（7）RAG 是什么，完整 RAG 包含哪些流程？</summary>
<p>关联知识点待核实。</p>
</details>

离线解析、切块、索引与版本；在线查询理解、权限过滤、召回、重排、上下文装配、生成和引用校验，监测失败链路。

<details data-knowledge-key="rag-evaluation">
<summary>（8）同事 A、B 都开发 RAG，负责人怎样选择？</summary>
</details>

固定同一批真实任务、知识版本和权限范围，分别检查检索是否找到正确证据、生成是否忠实且回答正确，以及端到端任务能否完成。同步比较延迟、失败率、维护成本和资源消耗，按难度与长尾场景切片。调参与最终测试分开，重要错误用人工复核；不要用几次演示、单个总分或模型自评决定全部取舍。

<details data-knowledge-key="mcp-protocol">
<summary>（9）MCP 是什么？</summary>
</details>

MCP规范应用与外部工具、资源和提示词等能力的发现与交互。Host管理应用集成和策略，Client与Server按所选版本进行协议通信；数据消息基于JSON-RPC，可使用stdio或Streamable HTTP等规范传输。它提供接入合同，任务规划、工具授权与结果验证仍由相应应用和运行时负责，不能由“支持MCP”推定全部能力或业务语义一致。

<details data-knowledge-key="db-sharding">
<summary>（10）几十亿到几百亿商品 CRUD，如何设计库表？</summary>
</details>

先问清按ID读取还是条件搜索、读写流量、行宽、增长和一致性要求，再估算数据与索引容量。让常见请求能按稳定键定位数据，分别设计主键、业务索引、更新并发控制和删除传播；单节点不足时再评估分片路由、迁移与跨片查询的代价。MySQL表分区与跨节点分片是不同问题，不能只凭行数给出通用分片阈值或吞吐承诺。

<details data-binding-status="pending_semantic_verification">
<summary>（11）平时用哪些 AI coding 工具？</summary>
<p>关联知识点待核实。</p>
</details>

仅列本人实际工具、版本、使用环节及人工验证，不代写使用经历。

## 其他环节

原帖记前两道代码题允许AI；候选人反问组内业务和技术栈，不属于面试官问题。

