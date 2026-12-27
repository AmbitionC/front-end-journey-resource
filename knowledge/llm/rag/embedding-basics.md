Embedding（嵌入）把文本、图片或其他对象映射成固定长度的数值向量。向量本身不是人类可读的标签；它的价值在于，同一模型训练出的向量空间通常会让语义相关的对象在某种距离度量下更接近。

这使语义搜索、聚类、推荐、去重和 RAG 检索成为可能。

## 一、从关键词到语义表示

关键词检索擅长精确匹配产品编号、错误码和专有名词，但“猫咪正在休息”和“小猫在窗边睡觉”几乎没有相同词，仍然表达相近含义。

Embedding 模型会把两段文本分别编码为向量：

$$
f(\text{文本}) = \mathbf{x} \in \mathbb{R}^{d}
$$

其中 $d$ 是向量维度，实际可能有数百或数千维。下图用手工构造的二维单位向量演示三种度量，数值不代表某个模型对这三句话的实测结果。

![用二维玩具向量演示：共享编码器把“猫在休息”“小猫在窗边睡觉”“数据库索引优化”映射成单位向量 q、a、b；q 和 a 方向接近，余弦相似度 0.96、欧氏距离 0.28，q 和 b 余弦 -0.35、距离 1.64；向量已 L2 归一化，所以点积与余弦相同](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/embedding-similarity-metrics-anim.dark.png)
*图：左侧展示共享编码器的示例；独立双编码器也可以检索。兼容性取决于经过验证的编码器组合、各自输入约定和检索度量，并不要求两侧权重或前缀始终相同。*

Sentence-BERT 等双编码器方法的关键工程优势，是文档向量可以提前计算并存入索引。查询到来时只编码查询，再做近邻搜索，不需要把查询与每篇文档成对送入一个大模型。

## 二、向量如何学到语义

常见文本 Embedding 模型使用对比学习：

- 相关的文本对是正样本，例如问题与正确答案、标题与正文。
- 不相关或容易混淆的文本是负样本。
- 训练目标拉近正样本表示，推远负样本表示。

简化理解，可以把一个批次中的正确配对分数提高、错误配对分数降低。实际模型还会使用难负样本、不同任务数据和多阶段训练。

因此“相似”不是绝对概念，而是训练数据和目标定义的结果。面向通用语义训练的模型，未必能正确区分公司内部缩写、代码符号或法律条款；选型必须用自己的查询—文档样例评估。

## 三、三种常用相似度

先做一次检索。固定查询 `q = (1, 0)`，两个候选为 `A = (1, 0)` 和 `B = (0.6, 0.8)`。三个向量的长度都是 1。把 B 沿原方向拉长 5 倍变成 `(3, 4)`，它会排到 A 前面吗？下面用 $\mathbf{a}$ 和 $\mathbf{b}$ 表示参与比较的两个向量。

### 余弦相似度

$$
\cos(\mathbf{a},\mathbf{b})=
\frac{\mathbf{a}\cdot\mathbf{b}}
{\lVert\mathbf{a}\rVert\lVert\mathbf{b}\rVert}
$$

对两个非零向量，余弦比较方向，范围是 $[-1,1]$。B 拉长后，与 q 的点积是 `1 × 3 + 0 × 4 = 3`，模长为 5，余弦仍为 `3 / (1 × 5) = 0.6`，低于 A 的 1。零向量没有方向，不能代入这个公式。余弦距离常定义为 $1-\cos$，此时越小越近。

### 点积

$$
\mathbf{a}\cdot\mathbf{b}=\sum_{i=1}^{d}a_i b_i
$$

按点积从大到小排，A 的分数保持 1，B 从 0.6 变成 3，超过了 A。只把查询归一化也挡不住这个变化，本例的 q 已经是单位向量。

[L2 归一化](https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances)就是把非零向量除以它的长度。两边都归一化后，点积的**数值**就等于余弦。若只要求**排序**相同，对同一个非零查询，所有候选模长相等且非零也足够，因为各个点积除以的是同一个正数。

### 欧氏距离

$$
\lVert\mathbf{a}-\mathbf{b}\rVert_2=
\sqrt{\sum_{i=1}^{d}(a_i-b_i)^2}
$$

它衡量空间中的直线距离，越小越近。选择哪种指标应遵循模型文档和训练约定，并与向量索引配置保持一致。两个单位向量的欧氏距离平方等于 $2-2\cos(\mathbf{a},\mathbf{b})$。图中余弦为 0.96 的那一对，平方距离是 0.08，开方才是约 0.28。

下面的 TypeScript 函数适用于非零、等长、分量有限且中间结果不会溢出或下溢的教学向量。用它核对上面的 B，前后两次都应得到 0.6。

```ts
function cosine(a: number[], b: number[]) {
  if (a.length !== b.length) throw new Error("DIMENSION_MISMATCH");
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  if (normA === 0 || normB === 0) throw new Error("ZERO_VECTOR");
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

console.log(cosine([1, 0], [0.6, 0.8]))
console.log(cosine([1, 0], [3, 4]))
```

把第二次调用的 `[3, 4]` 换成 `[0, 0]` 会触发 `ZERO_VECTOR`，维度不一致会触发 `DIMENSION_MISMATCH`。海量检索还要核对索引算的是什么。以 [pgvector](https://github.com/pgvector/pgvector) 为例，`<=>` 返回余弦距离，`<#>` 返回负内积。用这两个运算符找最接近的结果，都按返回值从小到大排。

## 文本向量进入聚类：表示与分组是两步

Embedding 为每段文本提供数值表示，聚类算法才根据特定几何规则形成分组。先固定模型与文本预处理，保留原文 ID 和版本，再选择与模型、数据及任务相符的距离和算法；不能因为都生成了向量，就认为任意聚类方法都会得到正确主题。Sentence-Transformers 的官方聚类说明列出了 K-Means、层次聚类和按相似度寻找局部社区等不同路径；这些是不同的技术选择，不能仅从“做了向量化”推断实际采用哪一种。[Sentence-Transformers：Clustering](https://www.sbert.net/examples/sentence_transformer/applications/clustering/README.html)

以编辑选择的K-Means为概念示例：先约定簇数k，初始化中心，交替把点分到最近中心、按分组均值更新中心，直到满足停止条件。通常讨论的是到中心的平方欧氏距离之和（inertia）；初始化与停止条件影响结果，也可能停在局部最优，不保证各簇人数相等。不能把K-Means的这个目标、余弦相似度阈值和层次聚类的合并距离当成同一套规则。[scikit-learn：KMeans参数、inertia与收敛说明](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html)

下面只是手工构造的二维点，并非某个文本模型的输出或原项目数据。取k=2，初始中心为(0,0)和(8,0)，点(0,0)、(0,2)归第一簇，(8,0)、(8,2)归第二簇；均值更新为(0,1)、(8,1)，这四个点到各自新中心的平方距离和为4。这个小例子说明“分配—更新”，不证明真实语料的主题质量或任意初始化都得到同样结果。

| 要回答的问题 | 需要的检查 |
|---|---|
| 表示能否比较 | 模型/版本、预处理、维度与归一化/距离约定是否一致 |
| 分组规则是什么 | 簇数还是距离/相似度阈值、初始化、停止和异常样本策略是否明确 |
| 分组有没有业务意义 | 回读代表原文，检查簇内混杂、相近主题被拆开及业务关键差异 |
| 方案是否值得引入 | 与未聚类或原检索流程在相同任务和数据下比较质量、延迟、成本与遗漏 |

轮廓系数可以描述当前距离度量下的紧密与分离程度，但不是语义正确率。它以样本的簇内平均距离a和最近其他簇平均距离b计算(b-a)/max(a,b)，仅在2≤簇标签数≤样本数−1时有定义；不同度量、样本和标签合同不能直接横比。[scikit-learn：silhouette_score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html) 仍需用代表性原文和业务结果检查是否把矛盾事实、不同权限或重要版本混成一组。聚类后选代表文本或摘要是另一步信息压缩，也要检查关键信息是否丢失，不能从“分了组”直接推出更适合给模型。

上述流程、K-Means演示与检查表是概念教学。实际方案还要固定所用模型、算法、簇数或阈值、停止条件和评估口径，不能仅凭“用了向量”证明分组有效。

## 四、生成向量的基本流程

下面是 [OpenAI Embeddings API](https://developers.openai.com/api/reference/resources/embeddings/methods/create) 的调用示例，需要支持顶层 `await` 的 Node.js 模块环境、`openai` SDK 和有效的 `OPENAI_API_KEY`。实际运行会发送两条文本并可能产生费用。模型名从环境配置读取，未设置时用示例默认值。

```ts
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const response = await client.embeddings.create({
  model: process.env.EMBEDDING_MODEL ?? "text-embedding-3-small",
  input: ["猫咪正在休息", "数据库索引优化"],
});

const vectors = response.data
  .sort((a, b) => a.index - b.index)
  .map((item) => item.embedding);
```

成功时 `vectors[0]` 应对应“猫咪正在休息”。返回项的 `index` 是本次请求内的位置，拆批时还要保留各批到原输入的映射。按接口限制控制单条文本和单批 token 数，记录失败项。重试写入时用稳定 ID 避免同一记录重复入库。

最重要的兼容约束是：

- 文档编码器和查询编码器必须按已验证的兼容组合成对使用，并固定各自版本；共享编码器方案通常用同一模型，独立双编码器可以使用不同权重。
- 向量维度与数据库列/索引一致。
- 分别遵循模型对 query 和 document 的预处理、前缀及归一化约定；两侧前缀可能有意不同，不能强行统一。
- 相似度函数与模型建议、索引类型一致。

任何一项变化都可能让新查询无法正确搜索旧向量。例如 [DPR](https://aclanthology.org/2020.emnlp-main.550/) 使用独立的 query/passage 编码器共同学习检索空间；不能只检查输出维度相同，就认定任意两套编码器兼容。

## 五、文档检索中的数据模型

向量不应与原文和权限信息分离。一个检索单元通常包含：

```ts
type VectorRecord = {
  id: string;             // 稳定、幂等的 chunk ID
  embedding: number[];
  text: string;
  metadata: {
    documentId: string;
    heading?: string;
    position: number;
    tenantId: string;
    acl: string[];
    sourceVersion: string;
    embeddingVersion: string;
  };
};
```

`embeddingVersion` 用来定位编码器、维度、预处理、切块和归一化约定，`sourceVersion` 指向生成这条向量时的原文版本。两者要分别检查。比如模型始终是 E1，退款条款却已从第 5 版更新到第 6 版。迟到的第 5 版向量维度正确，也不能覆盖第 6 版。写入时用当前原文版本做条件检查，读取时再核对权限和有效期。

## 六、维度、存储与召回的权衡

更高维度能容纳更丰富的表示，但会增加：

- API 返回与网络传输体积。
- 数据库存储和内存占用。
- 索引构建与查询计算量。
- 全量重嵌入的迁移成本。

维度更高不保证业务召回更好。应在固定评测集上比较 Recall@k、排序质量、P95 延迟、索引大小和总成本。有些模型支持缩短输出维度，但缩短方式必须遵循模型文档，不能简单随意截断所有模型的向量。

## 七、稠密、稀疏与混合检索

Embedding 通常产生稠密向量，擅长语义改写和概念相近。BM25 或稀疏向量擅长精确词项，例如版本号、SKU、函数名和错误码。

两者并非替代关系。生产 RAG 常采用混合检索：

1. 稠密检索召回语义相关片段。
2. 关键词或稀疏检索召回精确匹配。
3. 合并、去重并重排候选结果。

如果语料包含大量代码、专有名词和编号，只使用稠密向量很容易漏掉关键结果。

## 八、向量索引为什么是近似的

向量检索可以逐个算距离，得到精确近邻。这里讨论的是数据量大时常用的 HNSW、IVF 等近似近邻（ANN）方案。

ANN 可能用较少的搜索工作换取较低延迟，也可能漏掉真正的近邻。以同一查询、同一版有权访问的语料和同一距离函数为前提，分三层检查。

- **检索相关性**：正确片段是否排在前面。
- **ANN 召回**：索引是否找到了精确搜索会返回的候选。
- **回答质量**：模型是否忠实使用了检索证据。

另取一组文档，假设没有并列，精确搜索前两名是 A、X，ANN 也返回 A、X。索引找回了两个精确近邻，ANN 召回是 `2/2`。但人工标出的相关文档是 A、B、C，检索只找回 A，相关文档召回只有 `1/3`。即使 A 排第一，也还要看最终回答有没有用对它。

## 九、相似不等于正确

向量距离只表示模型空间中的接近程度，不提供事实证明：

- 两段互相矛盾的句子可能因为主题相同而很接近。
- 旧政策和新政策可能都被召回。
- 同名实体可能被错误混合。
- 高相似度阈值无法替代权限、时间和来源过滤。

检索时应先或同时应用 `tenantId`、ACL、语言、时间和文档状态过滤，再用重排器或业务规则选择证据。最终回答要展示来源，并在证据不足时拒答。

## 十、模型升级与重嵌入

未经验证兼容的 Embedding 模型或编码器组合不能直接混用。若升级改变了向量空间，应创建新索引或版本分区，重算相应向量，再按受控切换与回滚流程迁移：

1. 创建新索引或新的版本分区，记录本次迁移的原文快照。
2. 用新模型批量重算。若迁移中仍有写入，还要[同步新增、更新与删除](https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/)，避免旧快照覆盖新记录。
3. 固定同一批查询、可见文档版本和标注，分别用各自配套的查询编码器检索新旧索引。
4. 比较召回、延迟和成本。
5. 把查询编码器与对应索引一起切换。回滚窗口内仍要同步数据和权限变化。
6. 确认稳定后删除旧向量。

不要在同一个未分版本的索引里逐条替换，让查询同时面对两个不兼容空间。

## 十一、评测方法

从真实查询里抽取样本，标注相关项，先固定评测单位。例如按文档评测时，同一文档命中多个片段先按文档 ID 去重，再取前 k 个不同文档。沿用上面的 A、X 和三份相关文档，先看[检索评测器如何区分命中和召回](https://github.com/huggingface/sentence-transformers/blob/cddcaee3405a5efde83c1d98f89c6ebd6733dab6/sentence_transformers/sentence_transformer/evaluation/information_retrieval.py)。

- `Recall@k`：前 k 项中找回的相关文档数除以全部相关文档数。例中 `Recall@2 = 1/3`，而“至少命中一篇”已经成立。
- `MRR`：各查询首个相关结果排名倒数的平均值。若只看前两名，把 A、X 交换为 X、A，这条查询的倒数排名从 1 降到 `1/2`，召回不变。截断范围内未命中记 0。
- `nDCG@k`：多个相关结果及其相关等级的排序质量。
- P50/P95 延迟、失败率、索引大小和单次成本。

有些查询在当前可见语料里确实没有相关文档，分母为 0，单独统计误召或拒答表现。还没标注完的查询要先补标，不能当作无答案样本。还要按短查询、长查询、缩写、错别字、精确编号和跨语言场景分组分析，避免平均值掩盖重要失败类型。

## 常见误区

- **把二维图当真实空间**：真实向量是高维的，二维可视化会丢失结构。
- **把相似度当概率**：0.8 不是“80% 正确”，阈值必须由业务数据校准。
- **换模型不重建索引**：不同空间不可直接比较。
- **只存向量不存版本和来源**：无法审计、更新或删除。
- **只做语义检索**：错误码、编号和专有名词常需要关键词信号。
- **只优化回答 Prompt**：很多 RAG 问题其实来自切块和召回。

## 检查清单

- [ ] 文档与查询使用经过验证的兼容编码器组合、一致维度，并分别遵循各自的预处理约定。
- [ ] 距离函数与模型、索引配置一致。
- [ ] 记录了文档、切块、Embedding 和来源版本。
- [ ] ACL 与租户过滤在检索阶段生效。
- [ ] 用真实查询评测 Recall@k、排序、延迟和成本。
- [ ] 对编号/专有名词评估关键词或混合检索。
- [ ] 模型升级使用新索引并保留回滚窗口。
- [ ] 产品不会把相似度显示成事实正确概率。

## 练一练

### 高频考点题 1：点积和余弦什么时候等价

什么情况下，用点积和用余弦相似度排序的结果完全一样？

- A. 任何时候都一样
- B. 向量都做过 L2 归一化时
- C. 向量维度大于 1024 时，高维空间里点积和余弦会自然趋于一致
- D. 永远不一样，因为点积还受向量长度影响，归一化也消除不了

**答案：B。** 点积同时受方向和模长影响，归一化后模长都是 1，点积就等于余弦。未归一化时不能默认数值或阈值等价；候选模长不同时，排序也不保证相同，但并非必然相反。选哪种要按模型文档和索引配置来。

### 高频考点题 2：换了 Embedding 模型

把 Embedding 模型升级到新版本，且新版查询向量与原文档向量空间不兼容，下面哪种做法正确？

- A. 新文档用新模型、旧向量保留，混在同一个索引里查，省去全量重算的成本
- B. 只要新旧模型输出维度一样，向量空间就兼容，可以直接混用
- C. 建新索引或版本分区，用新模型重算全部文档向量，对比评测后再切换，并保留短期回滚
- D. 只重算查询向量，文档向量不用动

**答案：C。** 新旧向量空间已不兼容，输出维度相同也不能证明可直接比较（B）。在同一个索引里逐条替换，会让查询同时面对两个不兼容的空间。

### 高频考点题 3：相似度 0.8 意味着什么

检索结果的余弦相似度是 0.8。下面哪种理解正确？

- A. 只说明在模型空间里接近，不代表正确，阈值要用业务数据校准
- B. 表示有大约 80% 的概率是正确答案，可以据此决定是否引用
- C. 超过 0.8 就可以直接当证据使用，低于 0.8 的再交给模型判断
- D. 相似度越高，内容越新

**答案：A。** 主题相同但互相矛盾的两句话也可能很接近，旧政策和新政策可能同时被召回。相似度不是概率，也不能替代权限、时间和来源过滤。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [字节后端一面：导购 Agent、RRF 与并发控制](../../../interview/bytedance/base/bytedance-base-93.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [阿里 Agent 开发暑期实习一面](../../../interview/alibaba/ai/alibaba-ai-2.md)
- [腾讯后端一面：Embedding、召回指标与融合排序](../../../interview/tencent/ai/tencent-ai-24.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
- [阿里国际 Java 二面：RAG 数据评测、微调与代码生成](../../../interview/alibaba/ai/alibaba-ai-26.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [携程 Java 后端二面：分块、向量检索与查询改写](../../../interview/ctrip/ai/ctrip-ai-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [Sentence-BERT 论文](https://arxiv.org/abs/1908.10084)
- [Dense Passage Retrieval 论文](https://arxiv.org/abs/2004.04906)
- [E5 模型卡：query 与 passage 输入前缀](https://huggingface.co/intfloat/e5-large-v2#faq)
- [OpenAI：Embeddings](https://developers.openai.com/api/docs/guides/embeddings)
- [pgvector：Distance 与索引文档](https://github.com/pgvector/pgvector)

- [Sentence-Transformers：Clustering](https://www.sbert.net/examples/sentence_transformer/applications/clustering/README.html)
- [scikit-learn：KMeans](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html)
- [scikit-learn：silhouette_score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html)
