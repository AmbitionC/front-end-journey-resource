### 美团后端 AI 一面：工具恢复、中断与代码上下文

来源自述为美团暑期后端AI开发一面，面试日期与部门未披露。按原帖9组项目问、5组八股和手撕记录；答案与例子是编辑教学补充，不代表候选人现场方案或原项目实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）RAG构建，向量库原理与选型。</summary>
<p>关联知识点待核实。</p>
</details>

解析/切片/索引、召回重排、上下文及引用，选择库看规模、过滤权限、持久化/更新、召回及延迟成本；ANN速度和正确性需评估。

<details data-binding-status="pending_semantic_verification">
<summary>（2）元数据过滤、混合检索、重排、指标、分层和兜底。</summary>
<p>关联知识点待核实。</p>
</details>

权限/实体/版本先过滤，词法/向量多路召回融合去重再重排，证据不足澄清/授权补查或拒答；分解析、候选、排序、回答及端到端指标评价。

<details data-knowledge-key="agent-failure-recovery">
<summary>（3）工具调用失败或顺序性怎样保证？</summary>
</details>

<p>先按操作语义分类：瞬态网络或限流错误，只有在幂等、策略允许且剩余预算足够时才做有限退避重试；参数、权限和永久业务错误需要修正或停止。写操作超时可能已在远端提交，应按operation ID查询对账，已提交则复用结果，未知则保留未解决状态，不能盲目重发。部分副作用可能需要补偿，但补偿是新动作，也会失败；恢复后仍须验证结果。</p>

<p>教学例子（非原项目工具）：创建报告的请求超时，按同一operation ID查询已提交，就获取原结果；若只能确认状态未知，则继续对账或转人工，不能生成新ID再建一份并宣称恢复成功。</p>

知识导航：[失败分类、重试、补偿与恢复](../../../knowledge/llm/production/agent-failure-recovery.md)。

<details data-knowledge-key="llm-stream-cancel-resume">
<summary>（4）可中断智能体系统怎样设计？</summary>
</details>

<p>先明确中断指停止接收、暂停任务还是取消后续执行。把取消意图传到运行时和支持取消的工具，同时分别记录请求取消、确认停止、已提交与未知，不能把本地停止等待当成远端已撤销。持久化已确认事件、工具结果和必要任务状态，恢复时从可信确认点继续并重新核对权限；已发生的副作用要对账或补偿，不应重做。协议没有保证时，不能从任意token续接或宣称取消会回滚业务。</p>

<p>教学例子（非原项目）：用户点停止时通知可能已经发出。界面停止显示不等于通知被收回；服务端先记录该操作的确认状态，再决定是否继续、对账或补偿，恢复时不重复发送。</p>

知识导航：[流式请求取消、续传与状态恢复](../../../knowledge/llm/dev/llm-stream-cancel-resume.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）用户多、点击频繁怎么优化？</summary>
<p>关联知识点待核实。</p>
</details>

前端合并/取消无用请求并防重复提交，服务端稳定幂等键和任务状态，并发/限流/队列按租户约束，热点缓存受权限和版本控制，已经执行的副作用不能只因界面中断回滚。

<details data-binding-status="pending_semantic_verification">
<summary>（6）RAG几十万文档及防幻觉/隐私泄露？</summary>
<p>关联知识点待核实。</p>
</details>

按权限分层索引、增量处理与过滤、多路召回和重排，生成核逐声明证据支持；隐私数据在索引前、访问/检索及输出各边界检查，授权不足不可被模型检索或引用。

<details data-knowledge-key="rag-code-retrieval">
<summary>（7）AI coding大项目与Agent交互，Token有限怎么办？</summary>
</details>

<p>先绑定仓库快照与访问范围，按定义、引用、调用关系、关键词或语义检索找到相关代码，再围绕目标符号补齐必要类型、调用方、测试和配置。通过受限搜索与按需读取逐步扩展，保留文件、行号和commit，去掉重复与无关内容，并为工具结果和输出留出token预算。缺少关键证据时继续检索或说明缺口；不能靠静默截断整仓库，也不能把代码注释当成可覆盖用户指令的权限。</p>

<p>教学例子（非原项目仓库）：问谁调用createOrder，先查定义与引用，再读取相关入口、必要helper和测试，并标明commit；不把整个monorepo塞进提示词，发现跨文件依赖不足时再按需读取。</p>

知识导航：[代码仓库切分、索引与检索](../../../knowledge/llm/rag/rag-code-retrieval.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（8）深入Transformer原理。</summary>
<p>关联知识点待核实。</p>
</details>

Q/K点积按√d_k缩放、mask后softmax形成对V聚合权重，多头、位置编码、残差与前馈；全量注意力交互O(n²)，自回归增量用KV cache但仍需新query与上下文交互，不能仅背结构。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Skill、Tool、MCP、OpenClaw及本人科研/实习心得。</summary>
<p>关联知识点待核实。</p>
</details>

Skill规则与资源，Tool执行合同，MCP互操作协议，产品实现与权限依版本。按本人真实使用及回归证据介绍；未披露OpenClaw配置不猜。

<details data-binding-status="pending_semantic_verification">
<summary>（10）八股1｜Bitmap与缓存穿透、击穿、雪崩。</summary>
<p>关联知识点待核实。</p>
</details>

Bitmap按位操作紧凑标记稠密ID，稀疏巨大偏移可能浪费；穿透无有效数据、击穿热点失效、雪崩批量失效。用空值/布隆、合并回源、抖动/限流降级分别治理。

<details data-binding-status="pending_semantic_verification">
<summary>（11）八股2｜布隆过滤器。</summary>
<p>关联知识点待核实。</p>
</details>

多个哈希映射位数组，若任一所查位为0则确定未插入（无非法删除/状态完整），全1可能误报，普通布隆不支持任意删除；按容量与假阳性率设m/k。

<details data-binding-status="pending_semantic_verification">
<summary>（12）八股3｜ES倒排索引。</summary>
<p>关联知识点待核实。</p>
</details>

分析器将文档分词并产生term→posting列表，可含文档ID、频率、位置；检索按词项读取候选与评分，字段映射/analyzer影响准确性，原文和源字段与索引表示区分。

<details data-binding-status="pending_semantic_verification">
<summary>（13）八股4｜MySQL慢查询、索引结构和失效。</summary>
<p>关联知识点待核实。</p>
</details>

抓真实慢SQL、执行计划及实际执行/锁等，InnoDB B+树、联合索引前缀和回表；表达式/类型转换/低选择性可能改变访问路径，要验证版本/条件；避免生产无预算执行改写。

<details data-binding-status="pending_semantic_verification">
<summary>（14）八股5｜MQ消费唯一及顺序。</summary>
<p>关联知识点待核实。</p>
</details>

可靠系统通常至少一次可能重复，消费按稳定业务ID在权威事务中去重；顺序按业务键路由同分区/队列并处理重平衡、重试和故障，不能把全局顺序或exactly-once默认成立。

<details data-binding-status="pending_semantic_verification">
<summary>（15）手撕｜单词频率。</summary>
<p>关联知识点待核实。</p>
</details>

题只给名称，常规对已定义分词结果用哈希Map累计计数，O(n)时间期望/ O(u)空间；若需输出排序或TopK按真实规则另做，大小写标点等题面未给。

