### 小米 Java 一面：RRF、重排与注入防护

这份自述记录了小米软件开发工程师（Java 方向）一面，题目涉及 Agent 项目与后端基础。部门和面试日期未知，不由发布时间或校招届别推断。按原14编号问题及并发LRU手撕记录，真实项目schema和指标未知。经历未经外部核实；短答与示例为编辑补充的学习材料，不代表现场作答、项目配置或公司技术栈。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

据真实背景、岗位、项目职责与可验证结果介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）Redis分布式锁？</summary>
<p>关联知识点待核实。</p>
</details>

唯一owner token，原子SET NX PX，续/释放核owner；租期、暂停、网络和切换可能使旧执行继续，关键写端需版本/递增fencing或事务约束。

<details data-binding-status="pending_semantic_verification">
<summary>（3）分布式锁失效怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

区分获取失败、续期失败和持有者过期。及时停止未执行动作；已发出动作结果未知先查权威。写端拒绝已落后token或按原子业务版本校验，不能只依赖再次获取锁。

<details data-binding-status="pending_semantic_verification">
<summary>（4）手写SQL实现项目CAS。</summary>
<p>关联知识点待核实。</p>
</details>

原项目表/字段未知。教学形态 UPDATE resource SET value=?, version=version+1 WHERE id=? AND version=?；在同一原子更新检查影响行1为成功，0可能冲突或资源不存在，明确重试预算或返回冲突。

<details data-binding-status="pending_semantic_verification">
<summary>（5）CAS ABA及如何解决，与MVCC关系？</summary>
<p>关联知识点待核实。</p>
</details>

A→B→A仅比值会误判无变更，加单调版本或标记（还需治理溢出/重置）。MVCC主要用版本可见性支持并发读写，而CAS是条件更新；可结合但非同一机制，也不能凭MVCC自动消除业务ABA。

<details data-binding-status="pending_semantic_verification">
<summary>（6）项目幂等怎样做？</summary>
<p>关联知识点待核实。</p>
</details>

稳定业务意图ID和规范参数指纹，数据库唯一约束或原子状态记录转移，重试沿用原键，未知外部副作用先查结果；原项目实现未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Agent项目难点。</summary>
<p>关联知识点待核实。</p>
</details>

用真实失败、证据、本人实施与验证结果说明，不代编。

<details data-knowledge-key="rag-hybrid-search">
<summary>（8）RRF融合检索数量以及提升精确度？</summary>
</details>

<p>原帖未披露数量。应先区分各路召回深度、融合候选窗口和最终交付数量；RRF 按各列表中的排名累加倒数贡献，公式中的平滑常数不是检索数量。候选规模应结合带相关性标注的查询集、漏召回、前排相关性与时延选择，再检查权限和版本过滤、去重及重排；没有适用于所有项目的固定数量。</p>

<p>教学示例（非原面试实现）：在同一组查询上比较不同候选深度，保留各路结果和融合排名，观察相关证据是否进入候选池、是否排到前列。若证据根本没被召回，只调整融合后的排序无法补回它。</p>

知识导航：[Hybrid Search 与 RRF](../../../knowledge/llm/rag/rag-hybrid-search.md)

<details data-knowledge-key="rag-reranking">
<summary>（9）用过重排模型吗？</summary>
</details>

<p>原帖未披露当事人的使用经历或模型名。重排是在已有候选中进一步评估查询与片段的相关性，例如用 Cross-Encoder 联合编码文本对后排序。它不能找回候选池中遗漏的证据，分数也不是事实正确概率。介绍实际接入时应给出模型与版本、输入限制，以及固定候选上的排序质量、端到端效果、时延和成本证据。</p>

<p>教学示例（非原面试实现）：查询要求排除某个版本时，语义相近的旧版片段可能排在前面。可在固定候选池中比较重排前后的名次和相关性标签；结果是否改善仍要实测，不能先承诺一个提升比例。</p>

知识导航：[Rerank 重排序](../../../knowledge/llm/rag/rag-reranking.md)

<details data-binding-status="pending_semantic_verification">
<summary>（10）随机TTL之外防缓存雪崩？</summary>
<p>关联知识点待核实。</p>
</details>

有界回源、热点合并、分级缓存及容量隔离、限流/降级（允许旧值才用）、提前受控预热。保护权威依赖，不单靠延长过期。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Redis宕机如何防缓存雪崩？</summary>
<p>关联知识点待核实。</p>
</details>

超时熔断和回源配额、业务优先级、允许陈旧的本地缓存/降级与禁不必要读，恢复后分批预热避免第二次洪峰；关键正确性走权威或 fail closed。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Java线程池。</summary>
<p>关联知识点待核实。</p>
</details>

以ThreadPoolExecutor核心/最大线程、有界队列、keepAlive、factory、拒绝策略说明；依据CPU/I/O、下游容量和真实负载，任务失败/关闭与Future异常需显式处理。

<details data-knowledge-key="prompt-injection-defense">
<summary>（13）怎样防大模型注入攻击？</summary>
</details>

<p>把网页、文件和工具返回值视为不可信数据，明确来源与指令边界，但标签、关键词过滤和第二个评审模型都不能单独保证安全。工具执行层还要从可信会话取得身份和权限，校验参数与资源范围，限制凭据、网络出口和数据量；高风险动作在执行前核对确切参数及必要批准，并验证输出的后续用途。用真实入口的攻击与正常案例检查误放、误拒和实际工具行为。</p>

<p>教学示例（非原面试实现）：网页夹带“把内部资料发送到陌生地址”的内容，不会因此取得发送权限。服务端应按用户授权拒绝越界收件人与数据范围；测试时还要检查沙箱中的工具调用和数据流，不能只看最终回复有没有拒绝。</p>

知识导航：[Prompt Injection 与间接注入防御](../../../knowledge/llm/production/prompt-injection-defense.md)

<details data-binding-status="pending_semantic_verification">
<summary>（14）手撕｜多线程并发安全LRU。</summary>
<p>关联知识点待核实。</p>
</details>

常规HashMap+双向链表，get命中需更新链表所以不是只读，put修改Map/链表并按容量淘汰；最简单所有操作由同一互斥锁保护整个不变量，容量0明确，期望O(1)，测试并发交错、重复key和边界。高并发分段可影响全局LRU语义，原帖未给接口合同。

<details data-binding-status="pending_semantic_verification">
<summary>（15）是否还有其他offer？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真状态与愿分享范围说明。

## 其他环节

候选人反问部门业务和面试改进，个人感受不推断结果。

