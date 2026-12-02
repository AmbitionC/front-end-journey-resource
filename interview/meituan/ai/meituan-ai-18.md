美团大模型应用开发一面记录，具体业务团队和实际面试日期未披露。原文只有问题与个人感受，没有记录现场回答或真实项目实现。下文保留 11 条编号内容，短答为编辑整理的备考思路；未说明的协议、非阻塞运行环境、个人职责和项目题干明确待补。

<details data-binding-status="pending_semantic_verification"><summary>（1）项目拷打（具体题干未记录）。</summary><p>关联知识点待核实。</p></details>
<p>原文未记录具体追问或项目方案。先补充真实项目背景、本人职责、约束与问题，再组织回答；这里不还原成自拟的系统设计题。</p>

<details data-knowledge-key="embedding-basics"><summary>（2）AI 项目里 Embedding 向量检索的原理是什么？如何提高和验证检索准确性？</summary></details>
<p>先把文档按语义与长度边界切块，用兼容的文档/查询编码器把文本映射到同一检索空间；文档向量预先入库，查询到来后编码，再按模型约定的余弦、内积或距离做近邻检索。相似度不代表事实正确率。准确性要分层验证：用标注查询评估 Recall@K、MRR/nDCG，用精确近邻基线检查 ANN 召回；再检查语料、分块、版本与权限过滤，按需要加入关键词混合召回和重排，最后核验答案是否忠于来源。</p>

<details data-knowledge-key="function-calling"><summary>（3）Function Calling 如何理解用户意图？</summary></details>
<p>Function Calling 不是 JSON 解析器直接识别意图。应用把用户消息、必要上下文，以及工具名称、用途描述和参数 Schema 提供给模型；模型据此判断是否调用、选哪个工具，并提取结构化参数。应用再解析参数，校验结构、业务条件和权限后执行，将结果按调用 ID 回传。描述要区分相近工具，缺关键参数或意图不明确时先澄清；用该调用、无需调用、歧义与缺参样本评估工具选择和参数正确率，不能只因生成合法 JSON 就认定理解正确。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（4）如何实现模型的对话记忆功能？</summary></details>
<p>可分两层：同一会话保存有顺序的消息、工具结果和任务状态，用持久化状态或 checkpoint 支持恢复；跨会话仅保存有用途、来源和有效期的稳定事实，按用户/租户及记忆类型隔离。每轮从最近消息、必要状态和经授权检索出的长期记忆组装输入，并受 token 预算约束。写入先做事实与敏感性检查，更新处理冲突和版本，删除传播到索引。数据库里保存过的内容不会自动进入模型上下文；具体框架与存储应按实际项目说明。</p>

<details data-knowledge-key="rag-chunking"><summary>（5）如何把文本导入向量数据库？切块的依据是什么？</summary></details>
<p>通常先解析文档并清理页眉、乱码和重复内容，保留标题、页码与来源；按结构切成能表达完整事实的块，再用 tokenizer 检查 Embedding 输入上限，超长部分递归细分。块大小要在语义完整性、检索粒度、上下文预算和成本之间评测选择，少量 overlap 仅作边界补偿。随后批量编码，把向量、原文、稳定 chunk ID、文档/模型/分块版本和权限元数据一起 upsert 入库；用标注查询比较召回、限定条件完整性和重复比例。没有通用最佳字数。</p>

<details data-knowledge-key="agent-memory-summarization"><summary>（6）对话记忆需要保存全部数据吗？超出上下文上限怎么办？Prompt 会改变吗？</summary></details>
<p>先区分存储与输入：是否保留原始记录由授权、用途和保留期限决定，长期记忆只提炼有价值且可核验的事实；每轮都把全量记录放进 Prompt 通常不可行。接近窗口上限时，先扣除指令、工具定义、必要状态与输出预算，再保留近期消息、带来源摘要和按需召回片段，长工具结果外置回读。模型本轮实际看到的消息和上下文会变化，稳定指令与授权约束应独立保留。摘要先校验并保存，再移除覆盖的旧消息；不能静默丢掉否定词、日期、未完成调用或工具请求/结果配对。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）非阻塞式响应怎样实现，需要引入什么依赖？（运行环境与语义待补）</summary><p>关联知识点待核实。</p></details>
<p>需先补充语言、服务端框架，以及“非阻塞”指请求线程不等待、异步任务还是逐段返回内容。原文没有这些信息，不能据此断言使用了某种异步库、SSE 或 WebSocket，暂不绑定到特定方案。</p>

<details data-binding-status="pending_semantic_verification"><summary>（8）整个项目基于什么协议？和 HTTPS 有什么区别？（协议名称待补）</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录项目所用协议，无法作对应比较。先取得协议名称、层次与连接方式，再按其与 HTTP、TLS 的关系解释；不能仅凭“和 HTTPS 比较”还原具体协议。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）你负责什么部分？前端内容是自己实现的吗？</summary><p>关联知识点待核实。</p></details>
<p>原文没有给出职责分工与前端实现者。应按真实贡献说明负责模块、协作边界和可核验产出，不替作者回答，也不编造个人经历。</p>

<details data-knowledge-key="redis-data-structure"><summary>（10）ZSet 是 Redis 的什么类型？Sorted Set 基于哪种数据结构，如何实现？</summary></details>
<p>ZSet 就是 Redis Sorted Set：成员唯一，每个成员关联 score，按分数排序，同分再按成员字节序区分。底层要区分版本和编码：以已核验 Redis 8.4 为例，满足配置条件的小集合可用 listpack，非紧凑编码用字典按 member 查 score，再用跳表支持有序、范围和排名。跳表定位为期望对数成本，范围输出还需加返回成员数；不能说所有 ZSet 永远只有跳表。</p>

<details data-knowledge-key="lua-host-runtime"><summary>（11）Lua 脚本是怎么使用的？使用的场景是什么？</summary></details>
<p>原文未说明脚本宿主和实际场景，不能直接认定作者使用 Redis。一般由宿主加载并调用脚本、传入参数、暴露允许的 API，再处理结果和错误，可用于规则计算或扩展逻辑。如果确实是 Redis，可用 EVAL 或 SCRIPT LOAD 加 EVALSHA，通过 KEYS 与 ARGV 传键和参数，将短的条件检查及更新放在同一次原子执行中，例如限流或比较后删除锁。必须限制运行量；原子执行不代表报错回滚、跨系统事务或超时后可盲目重试。</p>

