## 项目追问与向量检索

美团大模型应用开发一面。记录有 11 组问题，开头只提到项目被深入追问，没有具体题干。这里把同组里的小问依次列出，短答用于练习，项目实际用过的技术和个人分工都没有记录。

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目深挖（没有留下具体追问）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先拿一笔典型业务走一遍，讲清谁发起、数据怎么变、最后怎么判断做对了。再选一个自己负责的决定，说明为什么这么选，出了问题从哪里查。</p>

<details data-knowledge-key="embedding-basics">
<summary>（2）AI 项目里的 Embedding 向量检索是什么原理？</summary>
</details>
<p>先把文档片段编码成向量。查询时用和文档侧兼容的编码器，把问题也放到同一个向量空间里。按模型约定的余弦、内积或距离找出靠近的片段，拿回原文后还要核对是否真的支持结论。</p>

<details data-knowledge-key="embedding-basics">
<summary>（3）怎样保证检索的准确性？</summary>
</details>
<p>很难靠一个相似度阈值保证。我会标出每个问题真正相关的文档，按文档去重后看前 K 条里哪些找对了、哪些漏了。再在相同语料、权限和距离规则下对照精确近邻，看看是近似索引漏掉了邻居，还是最近的文档本来就不相关。还可用 Recall@K、MRR 或 nDCG 分别检查覆盖率和排序质量；必要时加入关键词召回与重排，再复核最终回答是否受来源支持。</p>

<details data-knowledge-key="function-calling">
<summary>（4）Function Calling 怎么解析用户意图？</summary>
</details>
<p>模型结合用户的话、上下文、工具用途和参数说明，判断要不要调工具、调哪个、传什么。比如用户只说“查一下进度”，又有多个可能的订单，就该先问清是哪一个。应用拿到参数还要检查格式、业务条件和权限，再决定能不能执行。调用结果需按调用 ID 对应回模型，再用该调用、无需调用和缺少关键参数的样本验证工具选择及参数正确率，而不是只看能否生成合法 JSON。</p>

## 对话记忆和文档入库

<details data-knowledge-key="agent-memory-architecture">
<summary>（5）模型的对话记忆功能是怎么实现的？</summary>
</details>
<p>可以按会话顺序保存必要的消息、工具结果和任务进度，让中断的工作能接上。下一轮再把最近的对话和当前要用的事实放进输入。跨会话取用时要先核对用户、权限和有效期，避免把别人的记录带进来。更新记忆时要保留来源及版本，处理冲突；删除需要传播到派生索引和缓存，不能只删一条数据库记录。</p>

<details data-knowledge-key="rag-chunking">
<summary>（6）怎样把文本导入向量数据库？</summary>
</details>
<p>先解析、清洗文本并切块，再按模型要求批量编码。写入时给每块一个稳定标识，带上向量、原文或原文位置、版本和访问范围。文档更新后还得处理已经删掉的旧块，避免新旧内容一起被搜到。</p>

<details data-knowledge-key="rag-chunking">
<summary>（7）文本切割的依据是什么？</summary>
</details>
<p>先沿标题和段落找边界，尽量把规则和它的例外放在一起，再用模型的分词器检查长度。超限就继续细分，必要时补少量上下文。最后拿同一批问题，在相同预算下比较关键证据有没有被切散或漏掉。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（8）对话记忆要把所有数据都存下来吗？</summary>
</details>
<p>不必。原始记录按用途、授权和期限决定是否保留，跨会话记忆只提取确实有后续用途、能核对来源的内容。比如用户说“这一次用英文”，就不该存成长期语言偏好。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（9）超出最大限度怎么办？</summary>
</details>
<p>先确认满的是存储还是模型窗口。存储满了按保留规则清理或扩容。窗口不够就先给指令、工具和输出留空间，把较早的对话压成能回查的摘要，核对限制和未完成事项后再替换，仍然放不下就分步处理。保留摘要来源时还要确保工具请求和结果成对，避免压缩把未完成调用误记为成功。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（10）Prompt 会改变吗？</summary>
</details>
<p>如果指整轮发给模型的内容，换成摘要或取回新的资料，输入就变了。稳定的系统指令可以保持原样，权限和禁止事项要单独保留并由程序执行，避免被摘要漏掉。</p>

## 响应方式、协议与分工

<details data-binding-status="pending_semantic_verification">
<summary>（11）非阻塞式响应是怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果说的是请求线程不用一直等，可以把网络读写交给异步接口，等数据就绪再继续处理。遇到只有阻塞接口的调用，可以交给有容量限制的工作线程池。能分段返回内容，也要另查底层有没有阻塞。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）需要引入哪些依赖？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看现有运行时和 Web 框架能不能异步处理请求，再查数据库驱动或模型客户端有没有对应接口。现成能力够用就不用加库，缺哪一段再为那一段选兼容的依赖。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）整个项目基于什么协议？（名称未记）</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿一次请求说明客户端怎么连到服务端。中间如果还有网关，就把网关两边分开讲。看每一段的协议和连接配置，单凭页面能逐字输出还判断不了用的是什么协议。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）它和 HTTPS 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>HTTPS 是受 TLS 保护的 HTTP 通信。要先知道另一项是什么、处在哪一层，才能比较连接方式、交互模式和安全保障。比如事件流就可以通过 HTTPS 传输，两者能同时使用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）项目中你负责哪一部分？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个自己交付过的功能，讲清接收什么输入、交付什么结果，以及哪一步要和别人约定接口。把亲手写的部分和参与讨论的部分分开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）前端内容是你自己实现的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按页面和交互拆开回答。用了现成模板，就说哪些组件直接复用、哪些交互和接口是自己接的。如果只参与了联调，也可以把定位过的具体问题讲清楚。</p>

## Redis 有序集合与 Lua

<details data-knowledge-key="redis-data-structure">
<summary>（17）ZSet 是 Redis 里的什么结构？</summary>
</details>
<p>ZSet 就是 Redis 的有序集合，英文叫 Sorted Set。它和普通 Set 都要求成员唯一，区别在于它还为每个成员关联了一个用于排序的分数。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（18）Sorted Set 是什么？</summary>
</details>
<p>拿排行榜来说，一个用户只占一个位置，分数可以更新。按升序读时先比分数，分数相同再按成员的字节序排列，所以不同用户可以同分。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（19）底层基于哪种数据结构？</summary>
</details>
<p>以 Redis 8.4 为例，成员数量和长度等满足配置条件的小集合可以用紧凑的 listpack。非紧凑表示使用字典和跳表，不能只答一种跳表。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（20）这种有序集合具体怎么实现？</summary>
</details>
<p>在字典加跳表的实现里，按成员查分走字典，要按分数取一段就先在跳表里定位起点，再顺着往后读。改分时要保证两边看到同一个新分数，必要时调整有序位置。区间查询除了定位的期望对数开销，还要算上逐个返回结果的时间。</p>

<details data-knowledge-key="lua-host-runtime">
<summary>（21）Lua 脚本怎么使用？</summary>
</details>
<p>先弄清脚本在哪个宿主里运行。通常由宿主加载脚本、提供允许调用的接口和参数，调用后再处理结果和错误。如果宿主是 Redis，可以用 EVAL 调用，脚本从 KEYS 读键名，从 ARGV 读其他参数。重复调用脚本也可按宿主和版本使用 SCRIPT LOAD 与 EVALSHA，缓存失效时再按协议加载。</p>

<details data-knowledge-key="lua-host-runtime">
<summary>（22）Lua 脚本适合哪些场景？</summary>
</details>
<p>常见用途是把可变规则从主程序里抽出来。比如在 Redis 里，可以用一个短脚本先核对锁的持有标识，匹配才删除，避免检查和删除之间插入别的命令。脚本要控制执行时间，运行出错也不能指望之前的写入自动回滚。Redis 内执行原子性不构成跨系统事务，网络超时结果未知时也不能直接再次执行。</p>
