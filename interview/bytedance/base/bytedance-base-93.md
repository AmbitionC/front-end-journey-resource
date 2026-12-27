## 自我介绍与导购 Agent

字节跳动后端开发一面，标题记的是 12 月 23 日，没注明年份。按当事人自述，面试约 30 分钟，当晚得知没通过。记录主要留下了面试官一侧的话，下面按出现顺序整理，把连着几次问同一件事的地方放在一起。短答是编辑练习，面试官的反馈另作说明。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请先简单自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己的方向，再挑一个和后端开发有关的项目，讲清自己负责哪部分。可以用一次请求把用户目标、关键决策和验证办法串起来，给后面的项目追问留出时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）导购 Agent 是校园项目还是实习项目？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明项目是在什么环境下做的、需求由谁提出，再说自己的交付范围。即使同一个项目在不同阶段都用过，也要把各阶段的工作分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）最终做成了什么？是 Web 聊天软件、聊天 Agent，还是在微信里用？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户从哪里打开、能看到什么，再说对话背后由谁决定查商品或调用工具。Web 和微信描述的是入口，Agent 描述的是处理任务的方式，两者可以同时存在。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）已经有人在用了吗？还是处在设计阶段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际进度说清能演示、有人试用和已经对外开放各到了哪一步。如果有使用记录，就给出时间段和使用范围，只有原型就说清哪些功能还没接通。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）接入了哪些购物平台？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以逐个平台说清拿到了哪些接口权限，能取商品资料、获取跳转链接，还是能提交订单。手头只有别人提供的数据文件时，也要把数据来源和实际接入能力分开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）不用了解具体商品和所在平台吗？对方给什么就直接导入什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>即使只负责导入，也要知道一条数据代表商品还是某个规格，哪个字段能唯一标识它。还要确认平台来源、字段单位和下架规则，才能避免把不同商品合在一起或返回失效结果。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（7）商品是怎么检索的？</summary>
</details>
<p>先把商品描述和稳定的商品标识建进索引。用户提出需求后，按能看的范围和明确条件筛选，再从索引里找相关候选，按标识查回最新的商品信息。这样能分清搜到的内容和实际可展示的内容。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（8）商品的 Embedding 是你写进去的，还是对方写好，你直接查？</summary>
</details>
<p>可以沿一条商品的更新过程说清谁准备文本、谁生成向量、谁写索引，最后由谁查。如果接的是现成索引，先确认查询编码器和商品向量兼容，再核对距离度量、版本和更新责任。接入已有向量索引时还要核对向量维度等接口合同，不能把不同编码空间的向量直接混用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）如果是你自己写入，那不就得知道商品是什么吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要能解释用哪些字段表示这件商品。比如标题和规格可以参与编码，价格等经常变化的条件可以另存并在查询时核对。还要能从向量条目找到原商品，方便更新和删除。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）只有图片还不够吧？用户通过什么链接跳回平台？</summary>
<p>关联知识点待核实。</p>
</details>
<p>商品结果要能对应到平台认可的详情页入口。可以根据平台和商品标识查回链接，展示前核对目标和上架状态。没有可用入口时就说明无法跳转，不能靠图片猜地址。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）下单用的开放平台是对方自己做的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户点进去后由谁提供页面、谁受理下单、谁返回订单状态。如果只负责导流，能确认的可能只有跳转，不能据此断言订单已经创建。</p>

## 项目难点与十轮对话

<details data-binding-status="pending_semantic_verification">
<summary>（12）项目里哪些地方比较复杂？怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以挑一个能复现的失败案例，先说预期和实际差在哪儿。顺着请求找到第一个出错的步骤，解释排除过哪些原因、自己改了什么，再用原来的输入验证问题有没有解决。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）“十轮对话降低 28%”是个什么水平？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说降低的到底是什么、跟哪个版本比、十轮对话是怎么统计的。如果是相对下降 28%，新值就是原值的 72%。还要看样本量和其他质量指标，单凭这个数字判断不了效果。明确指标定义和分子分母，尤其要说清观察窗口和比较基线，原记录未确认是哪个指标。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）具体是怎么治理的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把同样一批十轮对话逐轮回放，找出指标从哪一步开始变化。再分别打开和关闭每项改动，对比问题在哪些轮次减少、有没有让另外一些请求变差。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）听起来像调 Prompt，还有哪些技术上的做法？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用日志定位问题发生在哪一层。比如多轮改了商品要求，系统却还沿用旧条件，可以把已确认的条件单独保存，每次更新时处理冲突，再用中途改口的对话做回归。</p>

## 召回、重排与 RRF

<details data-knowledge-key="rag-pipeline">
<summary>（16）检索具体是怎么做的？用的是 Embedding 吗？</summary>
</details>
<p>如果走向量检索，可以先把商品描述编码成向量，再用兼容的查询编码器处理用户需求。在允许访问的商品里按约定的距离或相似度找近邻，拿到候选后还可以重排。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（17）向量怎么存，用什么存？</summary>
</details>
<p>可以把向量和商品标识、数据版本一起放到支持向量检索的数据库或独立索引里。选哪种要看数据量、过滤条件和更新频率。商品改动后得能按标识替换或删除旧向量。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（18）输入和输出各是什么？这一步是在召回吗？</summary>
</details>
<p>要先说清问的是哪个接口。编码接口把文本变成向量，召回接口拿查询向量和过滤条件找候选，通常返回一批标识以及距离或相似度。若输入已经是候选列表，只重新调整顺序，那更接近重排。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（19）调接口拿候选，重排后返回，这中间有哪些实现难点？</summary>
</details>
<p>先用同一次请求的记录看，目标商品进没进候选集。没进就查索引更新、过滤条件和召回范围，进了却排得很后就查重排输入和分数有没有对错商品。只重排现有列表，找不回没召回的商品。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（20）两路召回分别是哪两路？</summary>
</details>
<p>先按实际系统说清每路用什么信号、查哪个索引、返回什么标识。常见组合是一条按关键词匹配，一条按向量相似度找近义表达。原记录没留下这两路的具体名称。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（21）为什么需要两路？</summary>
</details>
<p>以关键词和向量为例，精确型号往往靠字面匹配好找，口语化需求可能更适合按语义找。可以固定总候选数，在同一组查询上比较单路和两路各自漏掉了什么，再看增加的耗时值不值得。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（22）两边都拿到结果后，哪边优先？</summary>
</details>
<p>先在各路按商品去重，保留每件商品在不同列表的位置。要是直接把分数相加，哪路影响更大取决于尺度和候选间的分差。如果参与比较的所有候选都获得该路相同的常数偏移，排序不变；若有候选只在另一路被召回，且未同样补上该偏移，加常数也可能改变排名，放大分差同样可能反转结果。也可以换成按名次融合。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（23）RRF 倒数排名融合是什么？</summary>
</details>
<p>同一件商品在每份列表里各有一个名次。等权 RRF 把每路名次 r 换成 1/(k+r)，再把同一商品的贡献相加，按总和从高到低排。名次从 1 开始，k 是平滑常数，没进入某一路的窗口就不拿那一路的分。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（24）1/1、1/2 表示什么？为什么第一名是 1/1，怎么算出来的？</summary>
</details>
<p>把 k 暂时设成 0 来演示，第一名就贡献 1 除以 1，第二名贡献 1 除以 2。若改用 k 等于 60，前两名的贡献就是 1/61 和 1/62。k 越大，相邻名次的贡献差距就越小。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（25）然后怎么算？分母是原始分数吗？</summary>
</details>
<p>分母是平滑常数加上这一路的名次。比如商品在两路分别排第一和第二，取 k 等于 60 时，总贡献就是 1/61 加 1/62。原始相似度只要不改变名单和名次，就不会影响这次 RRF 的结果。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（26）排第 10 名是什么意思？为什么写成 1/10？分子 1 是它的分数吗？</summary>
</details>
<p>10 是在这一路的位置，分子 1 是等权公式里的常数。只有直接取名次倒数时，第十名才贡献 1/10。取 k 等于 60 时是 1/70，这也只是一路的贡献，还要看它在其他列表里的名次。</p>

<details data-knowledge-key="rag-hybrid-search">
<summary>（27）这个分数到底是 RRF 算的，还是 Embedding 算的？</summary>
</details>
<p>如果问的是刚才的名次倒数，那是由融合公式算出来的。向量检索会先比较查询向量和商品向量，按相似度或距离排出本路顺序。RRF 用的是排完后的位置，原始分差不会直接带过去。</p>

<details data-knowledge-key="embedding-basics">
<summary>（28）Embedding 给出的是排名吗？只有排名，没有分数吗？</summary>
</details>
<p>Embedding 模型通常先输出向量。检索系统再算相似度或距离，据此排出顺序，比如余弦相似度越大越接近，常见的余弦距离则越小越接近。接口可以只返回排好序的商品，也可以把分数一起返回。相似度或距离只衡量模型向量空间里的接近程度，不等于商品事实正确概率，也不是名次融合分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）还有其他要补充的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先确认对方还想听检索细节，还是想换一个项目点。如果有真实记录，可以拿同一件商品，把它从各路候选到最终排序的位置变化讲清楚。</p>

## MySQL、Redis 与并发控制

<details data-binding-status="pending_semantic_verification">
<summary>（30）MySQL 里存了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一个实际操作讲起，哪些数据必须落库、靠什么标识找到记录、哪些状态由数据库说了算。再把能重建的缓存或索引单独指出来，解释数据不一致时以哪边为准。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（31）直接在 MySQL 做 CAS 不行吗？为什么还需要 Redis？</summary>
</details>
<p>如果一条带版本条件的更新就能保证只有一个请求成功，可以先用 MySQL，检查受影响的行数。多个进程要协调一段工作时，再评估 Redis 租约能省下多少冲突。租期到了旧进程还可能继续写，落库时仍得能拒绝过期的操作。释放租约时原子比对持有者；对共享的权威资源，要登记当前有效的租约令牌并校验有效期，拒绝仍拿旧令牌写入的进程。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（32）这里说的并发是哪个维度？</summary>
</details>
<p>先找出哪两个操作同时成功会破坏业务规则，再看它们是不是在争同一份资源。可以按资源标识统计同一时段的请求数和冲突率。全站请求很多，和大量请求同时改一行，处理办法会很不同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（33）为什么说 MySQL 扛不住？依据是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看高峰时的慢请求、行锁等待、连接池排队和条件更新失败后的重试次数。保持请求量相同，改变请求集中到同一资源的比例再压测。没定位瓶颈之前，不能断言换成 Redis 就能解决。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（34）要锁的是什么？是订单，还是别的资源？</summary>
</details>
<p>锁要按真正会冲突的资源来定。比如争的是同一个名额，即使两个请求有不同的订单号，按订单号分别加锁也挡不住它们同时占用名额。要让竞争者用同一个资源键，同时避免把无关请求都串起来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（35）这里更新了吗？怎么更新，UPDATE 语句怎么写？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认这个操作到底改了哪条记录、从什么状态变成什么状态。若用版本比较，可以把记录标识和旧版本放进 WHERE，更新业务字段的同时递增版本。没改到行就先查记录是否存在、状态或版本有没有变化。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）这部分 MySQL 代码是你自己写的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按建表、写查询和更新、接入调用、补测试这几步说明自己做了什么。沿用已有代码的地方，讲清看过哪些实现、自己改了哪部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（37）你写的代码里，完整的 MySQL UPDATE 语句到底是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这里要回到实际代码，按表名、SET 里的赋值和 WHERE 里的条件逐项写出来。如果用的是 ORM，就对照生成的 SQL 解释参数从哪来、预期改几行。原记录没留语句，不能确定字段和条件。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）具体 UPDATE 的是哪张表？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先报实际被改动的表，再说明一行代表什么、这次改的是哪一列。若还查过其他表，把只读取的表和真正写入的表分开，避免把整条调用链都当成更新目标。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（39）一共涉及几张表？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先和面试官确认范围，是这次操作用到的表，还是整个模块的表。按这个范围逐张列出用途和关联，再给总数。</p>

## 现场写表与收尾

<details data-binding-status="pending_semantic_verification">
<summary>（40）能边讲边写吗？刚才提到四五张表，把那几张表的字段写一下。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先写每张表的名称和一行数据的含义，再标出主键、关联字段和这次操作要读写的列。顺着前面的更新走一遍，指出用哪个字段定位、哪个字段会变。记不清的字段就明说，别临时凑出一套表。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（41）是不是有任务表？抢单相关的又是什么表？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对项目里任务和抢单各是什么概念。可能一个是长期保存的对象，另一个只是一次操作。要看实际写入记录才能确定是更新已有状态，还是另外保留操作明细。</p>

## 项目补充与反问

面试官说大致说明即可，也提到想不起来可以先往下走。

<details data-binding-status="pending_semantic_verification">
<summary>（42）项目还有别的内容要介绍吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选前面没有讲清、自己又能拿出证据的一点。比如从一次真实请求讲到写入前后的状态，再交代怎么验证并发下只有预期的更新成功。没有新内容也可以直接结束。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（43）面试官邀请反问。实习生去了会做什么业务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按记录，面试官说业务还没定，可能会有一些比较基础的工作。具体分到哪个方向、负责什么任务，当时还不能确定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（44）我有哪些可以改进的地方？</summary>
<p>关联知识点待核实。</p>
</details>
<p>面试官认可整体思路，觉得细节还需要补，特别提到表结构和向量检索里的分数。复习时可以做两件事，把一次更新对应到具体表和字段，再用一份候选名单讲清原始分、名次和融合分的关系。</p>
