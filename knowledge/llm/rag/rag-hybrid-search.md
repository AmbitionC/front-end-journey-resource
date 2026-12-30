搜「`PAY_1042`，点了付款一直转圈」，错误码要对得上，「一直转圈」却可能写在排障手册的「请求挂起」一节。混合检索（Hybrid Search）让关键词检索和向量检索各自找出候选，再把两份名单合成一份。同一篇文档在两边的分数未必能直接比较。下面就用它在两份名单里的名次来排。

## 一、为什么只用一种检索经常不够

关键词检索擅长精确匹配。错误码、产品型号、函数名、人名和合同条款编号都属于它的强项。用户搜索 **ERR_CONNECTION_RESET** 时，把这个标识符拆成一个模糊语义向量，反而可能降低准确率。

向量检索擅长处理表达差异。用户问“网页一直转圈但没有报错”，文档标题可能写的是“请求挂起与超时排查”。两段文本没有多少共同词，语义却很接近。

两者也各有盲区：

- 关键词检索容易漏掉同义表达、口语描述和跨语言表达。
- 向量检索可能淡化数字、缩写、否定词和精确标识符。
- 任意一种方法都不能代替权限过滤、版本过滤和业务约束。

因此，混合检索的目标不是让结果“看起来更多”，而是提高相关证据进入候选集的概率，同时把最有用的证据排到前面。Elastic 的官方说明也将混合检索定义为把词法与语义等多个检索器合成为一个排名结果。[Elastic：Hybrid Search](https://www.elastic.co/what-is/hybrid-search)

## 二、两条召回链路分别做什么

### 关键词链路：BM25 与倒排索引

关键词检索通常建立倒排索引，并使用 BM25 一类相关性函数排序。可以把 BM25 理解为三个问题：查询词是否出现、在当前文档中是否足够重要、在整个语料中是否足够稀有。

它特别适合：

- API 名称、类名、错误码和 SKU；
- 法律条款、产品版本和专有名词；
- 用户明确输入了必须出现的词组；
- 需要高可解释性的搜索。

分词、大小写归一、同义词和字段权重都会影响结果。中文语料还要关注分词粒度：把一个专有名词切碎，可能比算法选择本身造成更大损失。

BM25 的词频收益会饱和，并按文档长度校正，不能把同一个词重复更多次就视为同比例更相关。[Elasticsearch 的 BM25 配置说明](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity#bm25)分别用 `k1` 控制词频饱和、`b` 控制长度归一化程度；参数、分词与字段权重应在业务查询集上一起验证，不能照抄成通用最优值。

### BM25 补的是词法信号，不是严格相等保证

例如用户找错误码 `PAY_1042`，向量召回可能返回语义相近的 `PAY_1043` 文档；BM25 可以利用错误码词项补回前者。这是教学 bad case，不是某个向量模型必然出错的结论。它是否有效还取决于分析器有没有保留完整错误码，必须看实际索引与查询词项。

BM25 仍是按词项统计打相关性分，不承诺所有词都出现或字符严格相等。需要 SKU/版本/错误码必须一致时，可用适当的 keyword/结构化字段过滤；需要相邻词序时使用支持位置的短语查询，而不是把 BM25 高分当成业务条件已满足。前面的 [BM25 官方配置说明](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity#bm25)支持的是相关性评分机制，精确约束仍应由查询合同表达。

### 为什么叫倒排：把“文档到词”反过来

正向阅读从文档出发找它有哪些词；倒排索引从词出发找包含它的文档。假设分析器输出 `d1 → [向量, 检索]`、`d2 → [关键词, 检索]`，倒排表就是 `向量 → [d1]`、`关键词 → [d2]`、`检索 → [d1, d2]`。查询“检索”时直接读该词的文档列表，无须先逐篇扫描全文；多个词可以按查询语义对列表求交、求并，再打分。这是教学示例，不预设具体中文分词结果。[Elasticsearch 的 doc values 说明](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/doc-values)用词项找文档与文档找字段值的访问方向解释了这种区别。

文档列表称为 postings list；按字段配置，它还可保存词频、位置和偏移等信息。词频支持相关性计算，词位置可支持短语或邻近查询；只知道两个词都出现，不足以证明它们按指定次序相邻。[Elasticsearch 的 index_options](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/index-options)区分这些信息层次。倒排索引是查找结构，BM25 是候选相关性评分方法，两者不是同一个概念；分词与归一化仍须在建索引和查询时保持兼容。

### 语义链路：Embedding 与近似最近邻

语义检索先把查询和文档块编码为稠密向量，用余弦相似度、点积或距离找近邻。语料大时可以用近似最近邻（ANN）索引加快查找，代价是可能漏掉一些近邻。漏多少要用相同数据和距离函数，跟精确搜索对照。

它特别适合：

- 同义改写和自然语言问题；
- 用户描述现象，但不知道标准术语；
- 多语言或跨表达方式检索；
- “意思相关”比“字面相同”更重要的内容。

Embedding 模型、距离函数、索引配置必须匹配。文档向量和查询向量也应来自兼容的模型版本，否则距离数字没有可靠含义。

## 三、一条可落地的混合检索流水线

![混合检索流水线：查询先按租户、权限、版本和时间过滤，再并行走 BM25 和向量检索；示例中 BM25 排名 A、B、C，向量排名 C、A、D，用 RRF（k=60）按名次融合得到 A、C、B、D，再重排并组装上下文](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-hybrid-search-pipeline-anim.dark.png)

顺着图中 A 的位置往下读。它在关键词名单里排第一，在向量名单里排第二。先找两次出现的 A，再看它们怎样合成一个候选。

1. **先做身份与过滤约束**：确定租户、权限、语言、版本和时间范围。
2. **并行召回**：BM25 与向量检索各自返回带排名的候选集。
3. **融合排名**：不要直接把两个来源的原始分数相加。
4. **重排**：对较小候选集使用更精细的相关性模型或规则。
5. **组装上下文**：去重、控制 token、保留来源与结构，再交给生成模型。

权限条件必须进入检索路径。不能先从全库召回，再期待生成模型“自觉忽略”无权内容；这既可能泄漏片段，也会让无权文档挤占 top-k。

## 四、为什么 RRF 常适合作为第一版融合方法

同一篇文档的 BM25 分和向量相似度通常不在同一尺度上。假设甲的两项得分是 12 和 0.2，乙是 11.99 和 0.9。直接相加，甲得 12.2，乙得 12.89，乙领先。只把两个 BM25 分都乘 100，甲得 1200.2，乙得 1199.9，甲反超。两路各自的名次都没变。哪一路主导相加的结果，还取决于候选之间的分差。

换一种算法。图里的 A 在两路分列第一和第二，平滑常数取 60，它就拿到 `1/(60+1) + 1/(60+2)`。这就是倒数排名融合（Reciprocal Rank Fusion，RRF）。

$$
\operatorname{RRF}(d)=\sum_{i=1}^{m}\frac{1}{k+\operatorname{rank}_i(d)}
$$

这里用等权融合，$m$ 是检索器数量。名次从 1 开始，$k$ 是平滑常数。只加文档实际出现过的那几路，没进某一路的候选窗口，这一路贡献 0。回到图里的两份名单，关键词是 A、B、C，向量是 C、A、D。按 $k=60$ 把每篇的贡献列出来。

|文档|关键词贡献|向量贡献|融合分（约）|
|---|---:|---:|---:|
|A|1/61|1/62|0.032522|
|C|1/63|1/61|0.032266|
|B|1/62|0|0.016129|
|D|0|1/63|0.015873|

A 和 C 各拿了一次第一。剩下一项，A 的第二名比 C 的第三名多贡献了一点，所以 A 在前。现在只把每路参与融合的窗口从 3 缩到 1，最终仍只取一篇。A 和 C 都只剩 `1/61`，公式无法单独决定谁入选。要复现结果，还得说明同分怎么排。

[原论文](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)在实验中固定用了 60。[Elasticsearch：Reciprocal rank fusion](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)把平滑常数叫 `rank_constant`，每路参与融合的窗口叫 `rank_window_size`，最终返回条数用 `size`。复现实验时把三者分开写清楚。

下面是一个最小 TypeScript 实现，便于理解，不代表数据库侧实现一定要搬到应用层。约定每条列表中的 id 唯一、rank 从 1 开始且为正整数，k 为正数；不满足约定时应先拒绝或规范化，不能让同一路的重复 id 被加权多次：

~~~ts
type RankedItem = { id: string; rank: number };

function rrf(lists: RankedItem[][], k = 60) {
  const scores = new Map<string, number>();

  for (const list of lists) {
    for (const item of list) {
      const score = 1 / (k + item.rank);
      scores.set(item.id, (scores.get(item.id) ?? 0) + score);
    }
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, score]) => ({ id, score }));
}
~~~

这段函数只合并传进来的列表，不截窗口，也不校验输入。排序只比较分数，同分时没有另设按文档 ID 排序的规则。同一文档跨两路要保留两次名次，在同一路里却只能计一次。等权 RRF 忽略分差，两篇几乎同分和相差很远都可能只差一个名次。有标注数据后，可以在同一评测集上比较校准后加权、按查询类型选路或学习排序。

## 五、重排解决的是“细看”，不是“补召回”

召回阶段需要快，通常只做粗筛；重排器可以对几十到几百个候选逐一比较查询与文本，识别否定、条件和细粒度语义。

常见顺序是：

~~~text
大语料库
  → BM25 top 100 + Vector top 100
  → RRF 去重融合
  → Reranker top 20
  → 上下文选择 top 5～10
~~~

对照上面的例子，先查正确文档有没有进两路候选的并集，再查融合后送给重排器的名单。若文档是 D，第一步找到了它，但只送融合前两名时它仍然进不了重排器。还有更早的一种漏法：两路名单是 X、E 和 Y、E，E 在全量等权融合里拿到 2/62，高于 X、Y 各 1/61；每路只留第一名时，E 直接没进并集。先查截断发生在哪一步，重排器只能调整收到的文档。

以 Cross-Encoder 为例，它把查询与每个候选共同输入模型，利用 token 间交互输出相关性信号；双塔则可提前计算文档向量，用于快速召回。这是重排通常只处理小候选池的原因。[Sentence Transformers 的两阶段检索说明](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)展示了这一机制。实际接入要核对输入截断，按稳定候选 ID 对齐批量分数，再去重并按上下文预算选证据；分数不能直接当作事实正确概率。固定候选池比较 nDCG/MRR，再检查答案、引用、延迟与成本，详细边界见[重排专题](./rag-reranking.md)。

## 六、查询路由与动态权重

并非所有查询都应使用同一比例。可以先做轻量分类：

| 查询特征 | 更应重视 |
|---|---|
| 包含错误码、版本、编号、引号短语 | 关键词检索 |
| 完整自然语言问题、现象描述、同义改写 | 语义检索 |
| 两类特征同时存在 | 并行召回 + RRF |
| 含明确时间、租户、文档类型 | 先做结构化过滤 |

路由器本身也会出错，所以第一版通常应保留双路召回，用离线数据观察不同查询切片，再决定是否省略某一路以降低成本。

## 七、如何评估与调优

建立包含真实查询、相关文档和业务切片的评测集，至少比较：

- BM25 单路；
- 向量单路；
- 双路 RRF；
- RRF + 重排。

召回层关注 Recall@K、MRR、nDCG；RAG 端还要关注答案忠实度、引用正确率、延迟和成本。不要只看平均值，要按错误码查询、长问题、中文口语、跨语言和强过滤场景切片。

一次只改一个主要变量，例如分块、Embedding、候选数、RRF 参数或重排器。否则指标变好时无法知道原因，变差时也很难回滚。

## 常见误区

- **把混合检索写成分数相加**：不同检索器的分数通常不可直接比较。
- **只扩大 top-k**：候选越多不一定越好，噪声和生成成本也会增加。
- **让重排器弥补召回失败**：未召回的文档无法被重排。
- **最后才做权限过滤**：这既影响安全，也破坏排名质量。
- **只用几个“看起来合理”的问题测试**：需要冻结评测集和回归门槛。
- **忽略更新与删除**：旧向量、撤权文档和新索引版本都可能污染结果。

## 小结

先用权限和版本条件限定范围，再让词法和语义两路各自召回。必须完全一致的编号要单独约束。融合负责把两份名单排成一份，重排器再读入选的文本。最后还要查正确证据有没有进入模型实际收到的上下文。

## 面试回答与条件变化

“在相同的权限和版本约束下，用词法检索找错误码等词项，用向量检索补同义表达。每一路先按文档块 ID 去重、确定名次，跨路再按同一 ID 汇总。RRF 避开了分数尺度差异，也丢掉了分差。是否比单路好，要用同一批查询和判据比较。”

下面是教学追问：**正确文档根本不在两路候选里，换重排器有用吗？** 无法补回未出现的证据，应先修分词、数据、向量或候选范围。**同一个 id 在某一路出现两次，最小 RRF 实现会怎样？** 该代码会累加两次，违反预设的每路唯一条件，所以必须先去重并定义排名。这些是教学扩展，不冒充原面经追加的融合与验证原问。

[Elasticsearch 8.19 的 RRF 说明](https://www.elastic.co/guide/en/elasticsearch/reference/8.19/rrf.html)把窗口默认值写为 10，上文链接的滚动文档写为 `size`。两份文档都要求窗口不小于 `size`，且至少为 1。上面的 TypeScript 只演示怎么算分，没有连接检索服务，也没有测量召回收益。

## 练一练

### 高频考点题 1：哪条链路的强项

下面哪个查询最依赖关键词（BM25）链路，而不是向量链路？

- A. 「网页一直转圈但没有报错怎么办」
- B. 「ERR_CONN_RESET 在 v2.3.1 里是什么意思」
- C. 「怎么让系统更稳定」
- D. 用英文问一篇中文文档里的内容

**答案：B。** 错误码、版本号、函数名、SKU 这类精确标识符是 BM25 的强项。A、C 是描述现象、表达差异大，D 是跨语言，都更依赖向量检索。

### 高频考点题 2：为什么不直接把分数相加

BM25 分数可能是十几分，向量相似度在 0 到 1 附近。直接把两者相加会怎样？

- A. 没问题，分数越高越相关
- B. 两路结果会完全一样
- C. 向量检索会主导结果，因为语义信息更丰富
- D. 结果可能受两路分数尺度和候选分差影响，偏向其中一路

**答案：D。** 原始数值大不代表候选分差大。前文把 BM25 的数值统一放大后，两路各自名次都没变，直接相加结果却反转。RRF 只看名次，避免这类尺度影响，代价是丢掉原始分差。

### 高频考点题 3：算一次 RRF

取 k = 60，名次从 1 开始。文档 A 在关键词链路排第 1、向量链路排第 3；文档 B 在两条链路都排第 2；文档 C 只在向量链路排第 1。按 RRF 融合后谁排第一？

- A. A（约 0.03227）
- B. B（约 0.03226）
- C. C（约 0.01639）
- D. 三者并列

**答案：A。** A = 1/61 + 1/63 ≈ 0.032266，B = 2/62 ≈ 0.032258，C 只出现在一路，= 1/61 ≈ 0.016393。A 和 B 非常接近，说明融合窗口、去重和 k 值都需要用评测校准，而且融合分高不代表一定符合业务条件。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [小米 Java 一面：RRF、重排与注入防护](../../../interview/xiaomi/ai/xiaomi-ai-2.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [飞书后端一面：锁粒度与混合检索](../../../interview/bytedance/base/bytedance-base-72.md)
- [美团大模型应用算法一面：融合检索、重排与评测](../../../interview/meituan/ai/meituan-ai-6.md)
- [百度北京后端秋招一面：Agent 安全、检索与存储](../../../interview/baidu/ai/baidu-ai-3.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [蚂蚁智能体与大模型应用一面：幻觉、Skill 与 RAG](../../../interview/antfin/ai/antfin-ai-5.md)
- [字节后端一面：导购 Agent、RRF 与并发控制](../../../interview/bytedance/base/bytedance-base-93.md)
- [腾讯 WXG 一面：转人工 Agent、Skill 与检索边界](../../../interview/tencent/ai/tencent-ai-16.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [腾讯后端一面：Embedding、召回指标与融合排序](../../../interview/tencent/ai/tencent-ai-24.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [字节 Agent 二面：RAG 分块、查询改写与随机采样](../../../interview/bytedance/base/bytedance-base-28.md)
- [淘天供应链 AI 应用一面：失败复盘、工具并行与精确检索](../../../interview/alibaba/ai/alibaba-ai-19.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [字节后端研发实习一面：向量索引与混合检索](../../../interview/bytedance/base/bytedance-base-70.md)
- [美团后端暑期一面：RAG 消融、工具调用与并发一致性](../../../interview/meituan/ai/meituan-ai-2.md)
- [网易云音乐全栈一面：JavaScript、排序与 RAG](../../../interview/netease/fullstack/netease-fullstack-2.md)
- [京东大模型应用开发实习：混合检索权重、向量索引与评测](../../../interview/jd/ai/jd-ai-5.md)
- [美团 AI 应用开发实习一面：多路检索、半开熔断与记忆](../../../interview/meituan/ai/meituan-ai-8.md)
- [蚂蚁 Agent 开发一面：多 Agent 并发与质量保障](../../../interview/antfin/ai/antfin-ai-1.md)
- [腾讯后台开发暑期一面：Java 内存、并发与检索](../../../interview/tencent/ai/tencent-ai-31.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [实在智能 Agent 运维实习一面：项目落地、RAG 与编排](../../../interview/shizai/ai/shizai-ai-1.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
<!-- interview-source-history:end -->

## 参考资料

- [Elasticsearch：倒排与正向字段访问](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/doc-values)
- [Elasticsearch：词频、词位置与偏移配置](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/index-options)
- [Elastic：What is hybrid search?](https://www.elastic.co/what-is/hybrid-search)
- [Elasticsearch Reference：Reciprocal rank fusion](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)
- [Stanford IR：Evaluation Measures in Information Retrieval](https://web.stanford.edu/class/cs276/handouts/EvaluationNew-handout-1-per.pdf)
- [Lewis et al.：Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)
- [Sentence Transformers：Retrieve & Re-Rank，查询与候选联合评分](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)（2026-11-30 核验）。
- [Elasticsearch：BM25 的词频饱和与长度归一化](https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity#bm25)（2026-11-30 核验）。
