美团服务零售二面，围绕 Agentic RAG、SaaS 短链与 AI Coding 学习经历展开，原文未说明具体岗位、面试日期或招聘类别。下文短答为编辑整理的通用备考思路，不代表作者现场回答；需要作者本人经历的问题保留待补，不补造个人项目结果、工具偏好或学习渠道。

<details data-knowledge-key="rag-evaluation"><summary>（1）业务目标如何量化？召回率、准确率、F1 等指标如何设计？</summary></details>
<p>先约定评估单位和相关性标签：precision看返回结果中相关项占比，recall看全部相关项中被找回的占比，F1为两者调和平均。accuracy需要明确真负例全集，不能直接代替检索precision；目标值应结合业务风险、基线、样本分层与成本制定。</p>

<details data-knowledge-key="rag-chunking"><summary>（2）Embedding 在什么阶段执行？文档切分是否用大模型？</summary></details>
<p>文档通常在离线接入时先解析、清洗和切分，再为最终分块生成向量；在线则编码用户查询。分块可用固定窗口或结构规则，不必调用大模型；语义切分可能先算句向量找边界，但不能把它与最终索引向量混为一谈。查询和文档仍须遵守兼容的模型与预处理协议。</p>

<details data-knowledge-key="rag-chunking"><summary>（3）如何验证分块策略对召回的提升？目标值如何确定？</summary></details>
<p>先在原始文档的段落或span上标注必要证据，再映射到各分块方案，固定语料、查询、模型、过滤和重排作逐查询对照。同时比较相同k和相同上下文token预算下的召回、证据完整性、答案、延迟与成本。目标值由业务漏证据风险和现有基线决定，最终保留集验证，不凭空设统一百分比。</p>

<details data-knowledge-key="rag-query-rewrite"><summary>（4）Query 改写、拆分如何实现和评估？</summary></details>
<p>先保留原查询，再按术语表、对话中可确认的指代或模型改写产生候选查询；复杂问题可拆成子问题分别检索。比较原查询与改写的相关证据召回、最终回答质量、延迟和失败例，避免改写改变用户约束或凭空补充事实。</p>

<details data-knowledge-key="rag-testing"><summary>（5）测试集如何构建，能否代表真实用户场景？</summary></details>
<p>以脱敏真实查询为主体，补充无答案、歧义、术语差异、多跳和权限等难例。标注相关证据及可接受答案，记录一致性与争议；训练调参与测试分离，按场景和时间分层，结合线上失败回流持续检查代表性，不能只靠合成题宣称覆盖真实用户。</p>

<details data-knowledge-key="agent-skill-design"><summary>（6）Skill 在系统中承担什么职责？优势、缺点和安装方式是什么？</summary></details>
<p>Skill 把一类任务的步骤、参考资料、脚本与验收标准组织成可按需加载的做法，Tool 执行具体操作，MCP 提供连接与发现协议。优势是复用、版本治理和减少一次性加载正文；代价是误触发、过期说明、依赖与供应链维护，以及额外执行成本。安装遵循当前宿主的目录或安装入口，校验来源、SKILL.md、资源、依赖与同名覆盖，再用正反例验证发现和执行；文件放进去并不代表已获业务权限。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）哪些技术选型是自己深入思考过的？</summary><p>关联知识点待核实。</p></details>
<p>应从本人实际做过的选型中解释目标、候选方案、约束和验证结果。原文没有作者回答，不能替作者指定其深入思考过的技术方案，暂不关联知识点。</p>

<details data-knowledge-key="db-sharding"><summary>（8）分库分表有哪些设计原则，短链的读写场景怎样影响选择？</summary></details>
<p>编辑整理：先区分创建、公开跳转、修改撤销和按分组管理列表，再选能覆盖主访问路径的分片键。跳转只带短码时，要能直接定位或通过可靠索引反查；按分组分片有利于管理列表，却可能把超大分组集中到一片。评估唯一性、跨片事务、索引延迟、热点、扩容与恢复成本，并用容量和负载验证。分片方案服务于读写合同，不能只按总数据量套模板。</p>

<details data-knowledge-key="redis-distributed-lock"><summary>（9）分布式锁的 Key 与粒度怎样确定，所有写操作都要加锁吗？</summary></details>
<p>编辑整理：先找需要保护的业务不变量和冲突资源。修改同一短链可用可信租户 ID 加稳定链 ID 的规范化键，竞争分组配额则应保护分组配额。粒度过粗损害并发，过细可能漏掉跨资源约束。短码唯一性可用数据库唯一约束，版本更新可用 CAS，同库多行修改可用事务，不必所有写操作都加分布式锁；多资源还要统一锁顺序、限定等待时间并处理过期持有者。</p>

<details data-knowledge-key="redis-distributed-lock"><summary>（10）不同分布式锁方案的一致性保证与适用场景如何比较？</summary></details>
<p>编辑整理：数据库事务与行锁适合保护同一数据库内的记录和约束；Redis 租约适合短期协调，但暂停、到期和异步故障切换可能造成重叠持有者；etcd 等共识协调系统可把锁所有权与自身事务校验结合。任何租约过期都不会自动停止已发出的外部操作；拒绝陈旧写入需资源端 fencing 或版本条件校验，同一业务操作的重复还需幂等处理。比较时明确故障假设、资源范围、延迟与运维成本，不能只按单个产品名称宣称绝对安全。</p>

<details data-knowledge-key="db-sharding"><summary>（11）短链按分组 ID 分片为什么需要路由表，可以怎样替代？</summary></details>
<p>编辑整理：管理查询带 group_id，容易定位；公开跳转通常只有域名和短码，无法计算按分组选择的分片。因此可增加公开键到分片或分组的反查索引，但索引自身也要唯一、高可用并与正文有可靠发布和修复协议。也可按短码分片，让跳转直接定位，再为分组列表维护二级索引或物化视图。两者分别承担反查依赖或管理视图维护成本，按实际读写比例及一致性要求选。</p>

<details data-knowledge-key="async-job-queue"><summary>（12）引入消息队列解决什么问题，又增加哪些成本和风险？</summary></details>
<p>编辑整理：队列可解耦生产与处理、吸收短期突发并独立扩缩容，但只是延后压力，不会增加下游实际处理能力。同步失败会变成异步状态，需要业务键、状态查询、消费幂等、失败重试、死信、积压监控、保留和容量管理；还增加一致性窗口与运维成本。对低吞吐且必须即时返回结果的简单调用，直接调用可能更合适。先定义受理成功与处理成功的区别，再验证故障恢复。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）分享 AI Coding 中遇到的困难及解决过程</summary><p>关联知识点待核实。</p></details>
<p>这道题需要本人真实经历：说明困难如何复现、采取哪些措施以及怎样确认问题解决。原文没有具体案例，不补造 AI Coding 故障、处理过程或效果数据。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）从零掌握复杂工具的学习路径、阻力和结果是什么？</summary><p>关联知识点待核实。</p></details>
<p>可按学习目标、最小实践、遇到的阻力和验证结果复盘本人经历。原文未记录作者采用的工具与学习过程，保留待补，不代写个人成果。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）通过哪些渠道学习？关注哪些技术内容？</summary><p>关联知识点待核实。</p></details>
<p>应回答本人实际使用的学习渠道，并举例说明如何验证和应用所得信息。原文未提供作者关注的渠道与内容，不替其列出偏好清单。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）如何评价目前的 AI Coding 效果？常用工具与模型有哪些？</summary><p>关联知识点待核实。</p></details>
<p>应结合实际任务和验证结果评价 AI Coding 的收益与局限，再说明本人使用的工具和模型。原文没有这些回答，不推断作者偏好或虚构效果指标。</p>

