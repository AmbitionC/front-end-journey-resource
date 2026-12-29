### 携程 Java 后端二面：分块、向量检索与查询改写

作者自述参加携程 Java 后端开发暑期实习二面，部门和面试日期未说明。按项目9、生活6、八股5原问组记录；原帖没有给出具体实现和现场答案。

以下经历未经独立核验。短答与例子由编辑补充，用于学习，不代表作者的现场作答或原项目实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目｜RAG项目介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实数据、用户目标、离线索引和在线召回/重排/生成、权限、证据验收及本人贡献说明。

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目｜RAG遇到什么问题及如何解决？</summary>
<p>关联知识点待核实。</p>
</details>

说真实错误轨迹，分数据、解析、召回、排序和生成，对照验证最早错误与最小修复；原帖无实际案例。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目｜向量数据库使用什么？</summary>
<p>关联知识点待核实。</p>
</details>

据真实产品/版本、容量、权限、更新和召回延迟说明，原帖无名称。

<details data-knowledge-key="rag-chunking">
<summary>（4）项目｜分块怎样做，其他方案？</summary>
</details>

<p>可先按标题、段落、表格等结构组织内容，超长部分再递归或按语义切分。块长同时受 Embedding 输入限制、检索粒度和生成上下文预算约束；保留标题、来源与版本，有限使用重叠。用同一查询—证据集比较召回、限定条件完整性、答案质量与成本，没有通用最优块长。</p>

<p>教学示例（非原面试实现）：操作步骤和“仅管理员可用”的条件应一起保留；若为精确召回采用小块，命中后可受预算限制地补回所属章节，而非只返回孤立的一句话。</p>

知识导航：[文本分块策略](../../../knowledge/llm/rag/rag-chunking.md)

<details data-knowledge-key="embedding-basics">
<summary>（5）项目｜向量化为何不能直接文本匹配？</summary>
</details>

<p>向量表示用于寻找语义接近但说法不同的内容；关键词匹配则擅长错误码、编号和专有名词。向量可能淡化数字、否定和精确词，不能全面替代文本匹配。应保留关键词基线，按真实查询切片比较，必要时融合两路结果；高相似度也不等于事实正确。</p>

<p>教学示例（非原面试实现）：“网页一直转圈”可能需要召回“请求挂起”的文档；查询一个明确错误码时，则应保住该字符串的精确匹配，不能只依赖主题相似。</p>

知识导航：[Embedding 原理与向量相似度](../../../knowledge/llm/rag/embedding-basics.md)

<details data-knowledge-key="rag-query-rewrite">
<summary>（6）项目｜改写拆分、术语归一化？</summary>
</details>

<p>改写用于消除表达噪声，拆分用于分别检索多个子问题，术语归一化把已确认的别名对应到统一概念。必须保留原问题的实体、数字、否定、时间、版本和权限约束；有歧义先澄清，有依赖的子问先取前置证据。改写文本只是检索线索，最终答案仍须依据真实语料。</p>

<p>教学示例（非原面试实现）：“旧版是否支持导出，新版怎样迁移”可拆成能力查询和迁移条件查询，各自携带对应版本；不能归一化后丢掉“旧版”或把“不能导出”改成“可以导出”。</p>

知识导航：[查询改写、分解与扩展](../../../knowledge/llm/rag/rag-query-rewrite.md)

原文还记录了项目经历、个人素养、MySQL 和缓存问题，本页未展开。所用向量库、分块参数、检索效果与具体项目情况均未披露，不据此推断携程的统一技术栈。

<details data-binding-status="pending_semantic_verification">
<summary>（7）项目｜其他更特殊业务痛点及解决？</summary>
<p>关联知识点待核实。</p>
</details>

以真实问题和用户证据说明现有方案不满足哪里、自己的设计与测试结果；不为了特别而编稀缺场景。

<details data-binding-status="pending_semantic_verification">
<summary>（8）项目｜是真实项目吗？</summary>
<p>关联知识点待核实。</p>
</details>

按真实使用、线上/练习及本人职责说明，有原型/模拟不称生产，不编。

<details data-binding-status="pending_semantic_verification">
<summary>（9）项目｜如何权衡利弊与选型？</summary>
<p>关联知识点待核实。</p>
</details>

从约束与成功标准确定候选，固定任务数据对照效果、成本、失败/维护及回退，结合本人实际决策。

<details data-binding-status="pending_semantic_verification">
<summary>（10）生活｜遇到过什么困难、如何解决？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实失败、行动和结果答。

<details data-binding-status="pending_semantic_verification">
<summary>（11）生活｜怎么学习、为什么学？</summary>
<p>关联知识点待核实。</p>
</details>

以真实目标、资料/实验和复盘说明动机。

<details data-binding-status="pending_semantic_verification">
<summary>（12）生活｜看过什么书、为何选？</summary>
<p>关联知识点待核实。</p>
</details>

按实际阅读记录与目标，不代填书名。

<details data-binding-status="pending_semantic_verification">
<summary>（13）生活｜从资料学到哪些思想？</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实概念和应用证据，不编。

<details data-binding-status="pending_semantic_verification">
<summary>（14）生活｜优点与不足？</summary>
<p>关联知识点待核实。</p>
</details>

用真实经历说明，结合改进动作，不代作者评价。

<details data-binding-status="pending_semantic_verification">
<summary>（15）生活｜其他公司面试与收获？</summary>
<p>关联知识点待核实。</p>
</details>

只述愿分享的实际经历与反馈，原文无细节。

<details data-binding-status="pending_semantic_verification">
<summary>（16）八股｜MySQL以外用过什么DB？</summary>
<p>关联知识点待核实。</p>
</details>

真实产品和场景说明，未披露不填。

<details data-binding-status="pending_semantic_verification">
<summary>（17）八股｜MySQL适合/不适合场景，万能吗？</summary>
<p>关联知识点待核实。</p>
</details>

关系、事务和索引查询适合明确schema及一致性要求；超大全文、特定向量/图、事件日志或低延迟缓存可用专门系统，实际对比应看产品功能、数据及资源，不泛化不可用。

<details data-binding-status="pending_semantic_verification">
<summary>（18）八股｜redo log是否一定安全，如何确保安全？</summary>
<p>关联知识点待核实。</p>
</details>

InnoDB redo是WAL帮助崩溃恢复；已提交数据可否保留受innodb_flush_log_at_trx_commit、文件系统/存储断电语义及故障模型影响。可靠复制、备份并演练恢复，事务与binlog持久化配合同步；不宣称绝对零丢。

<details data-binding-status="pending_semantic_verification">
<summary>（19）八股｜缓存用在哪里？</summary>
<p>关联知识点待核实。</p>
</details>

按真实热点、高读/可容陈旧数据说明，带键、TTL、权限和失效，关键状态回权威。原项目无实际方案。

<details data-binding-status="pending_semantic_verification">
<summary>（20）八股｜为什么延迟双删，适用？</summary>
<p>关联知识点待核实。</p>
</details>

典型目的是缓解先删除后提交期间旧值回填，提交后再次延迟删除缩窗口；定时长度及失败无法覆盖所有并发时序，不能证明强/最终一致，关键数据用版本、可靠失效、对账或权威读。

## 其他环节

候选人反问Agent业务及实习要求；自述二面后长时间未收到结果，不把猜测当拒绝。

