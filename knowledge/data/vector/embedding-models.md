![Embedding 模型的检索流程与选型漏斗。检索时 query 和 document 按兼容的编码契约分别编码，是否加前缀以及加什么前缀以具体模型卡为准；超过模型 token 上限的内容要先分块。向量做 L2 归一化后点积就等于余弦相似度，再用 ANN 索引取 top-k。选型漏斗：先按任务和语言筛，是对称还是非对称检索、中文还是领域文本；离线评测里 MTEB 只作参考，以自建领域集为准；再看维度和成本，固定向量数量和数值格式时维度影响原始存储，质量与延迟要实测；然后和 ANN 索引一起测召回和延迟；最后线上 A/B 看真实检索效果。编码空间改变且旧向量不再兼容时，需要重新编码并重建索引](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/embedding-model-evaluation-funnel-v3.dark.png)
*图：上半部分以共享编码器方案为例，Query 前缀按具体模型卡处理；双编码器也可通过联合训练对齐。维度是存储与测评的成本轴，实际延迟还取决于模型、索引和硬件，须联合测试。*

---

嵌入模型（Embedding Model）是将文本映射为稠密向量的核心组件，嵌入模型的选型与配置会影响 RAG（检索增强生成）和语义搜索的召回质量，分块、语料、索引、过滤与重排也同样需要评估。理解其工作原理、相似度度量机制以及工程上的权衡，是构建可靠 AI Agent 系统的必备基础。

## 为什么 Embedding 对 RAG 至关重要

[Sentence-BERT](https://arxiv.org/abs/1908.10084) 使用孪生/三元网络独立编码句子，使语义相似度检索不必对每一对候选句做联合前向计算。


在 RAG 系统中，文档在入库时被转换为向量存入向量数据库（Vector Database），用户提问时同样被转换为向量，通过近似最近邻（Approximate Nearest Neighbor，ANN）检索返回最相关的文档片段，再送入语言模型生成回答。整个流程中，嵌入模型决定了"语义近"是否能被准确识别——若嵌入质量差，即使语言模型再强，召回到的文档也是噪声。

```mermaid
flowchart TD
    subgraph 文档入库阶段
        A[原始文档] --> B[文本分块 Chunking]
        B --> C[Embedding 模型]
        C --> D[向量数据库存储]
    end

    subgraph 查询阶段
        E[用户提问 Query] --> F[Embedding 模型]
        F --> G[ANN 检索]
        D --> G
        G --> H[Top-K 文档片段]
        H --> I[LLM 生成回答]
    end

    style 文档入库阶段 fill:#f0f4ff,stroke:#4a6cf7
    style 查询阶段 fill:#f0fff4,stroke:#2d9b5a
```

嵌入模型在入库和查询两个阶段都参与计算，两端必须遵守**兼容的编码契约**：模型版本、Query/Document 角色或指令、池化、维度、归一化和相似度度量要配套。BGE v1.5 可用同一组权重分别编码；[DPR 的官方实现](https://github.com/facebookresearch/DPR/blob/main/dpr/models/hf_models.py)则分别创建 Query 与 Passage 编码器并联合训练。不能任意混用未对齐模型，仅仅维度相同也不代表可比较。

## “BGE 的结构”必须落实到具体型号

BGE 是模型家族名，不能凭三个字确定层数、隐藏维度、池化方式或检索头。先区分独立编码的 Embedding 与联合打分的 Reranker，再看完整模型 ID。

| 例子 | 输入与输出 | 结构与使用边界 |
| --- | --- | --- |
| `BAAI/bge-base-zh-v1.5` | Query、Passage 分别编码成向量，再计算相似度 | [发布配置](https://huggingface.co/BAAI/bge-base-zh-v1.5/blob/main/config.json)为 BERT Encoder：12 层、隐藏维度 768、12 个注意力头；[模型卡](https://huggingface.co/BAAI/bge-base-zh-v1.5)示例取末层首个 `[CLS]` 状态并归一化 |
| `BAAI/bge-m3` | 可提供 Dense、Sparse 和 Multi-vector 表示 | [配置](https://huggingface.co/BAAI/bge-m3/blob/main/config.json)为 XLM-RoBERTa 骨干；[模型卡](https://huggingface.co/BAAI/bge-m3)说明三类检索功能及最长 8192 Token 输入。仅调用普通句向量接口不等于已使用全部三路检索 |
| `BAAI/bge-reranker-v2-m3` | 每次联合输入一对 Query、Passage，输出相关性分数 | [官方模型卡](https://huggingface.co/BAAI/bge-reranker-v2-m3)使用 Cross-Encoder/序列分类模型；需对召回候选逐对计算，不能把这个分数当作可预先入库的文档向量 |

对第一类模型，可按“分词与特殊 Token → 多层双向自注意力和 FFN → 池化 → 归一化 → 相似度”说明职责。双塔说的是查询与文档分别前向计算，不必意味着两套不同权重。Reranker 让一对文本在同一次前向中交互，通常放在初步召回之后；两类模型解决的成本问题不同。

面试没有给出 BGE 型号时，应明确以上是代表性实例，再询问具体版本，避免把一个型号的细节套给整个家族。
## 相似度度量

### 三种度量方式对比

两个向量之间的"语义距离"需要用度量函数来量化，常见的有以下三种。

| 度量方式 | 计算本质 | 典型适用场景 | 注意事项 |
|---------|---------|------------|---------|
| 余弦相似度（Cosine Similarity） | 两向量夹角的余弦值，范围 [-1, 1] | 最通用，语义检索默认选择 | 只关注方向，忽略模长 |
| 内积（Dot Product） | 各维度乘积之和，无固定范围 | 向量已归一化时与余弦等价 | 未归一化时受向量模长影响，结果难以解释 |
| 欧氏距离（L2 Distance） | 各维度差的平方和开方 | 低维空间、聚类场景 | 高维空间易受"维度诅咒"影响，语义检索中较少使用 |

### L2 归一化等价技巧

余弦相似度的计算公式为：

```
cos(a, b) = (a · b) / (‖a‖ × ‖b‖)
```

当非零向量经过 L2 归一化（即令 ‖a‖ = ‖b‖ = 1）后，分母恒为 1，余弦相似度等于内积。这个性质允许对已归一化的查询和文档使用内积检索并保持余弦排序。实际性能由数据库、索引和实现决定；有些系统会在内部将余弦转换为归一化内积，不能据此断言切换度量必然更快。

```python
import numpy as np

def l2_normalize(vec: np.ndarray) -> np.ndarray:
    norm = np.linalg.norm(vec)
    if not np.isfinite(norm) or norm <= 0:
        raise ValueError("zero/nonfinite vector has no cosine")
    return vec / norm

# 归一化后，dot product == cosine similarity
vec_a = l2_normalize(np.array([1.2, -0.5, 3.0]))
vec_b = l2_normalize(np.array([0.8, 0.3, 2.5]))

cosine = np.dot(vec_a, vec_b) / (np.linalg.norm(vec_a) * np.linalg.norm(vec_b))
dot    = np.dot(vec_a, vec_b)  # 已归一化，两者相等

print(f"cosine: {cosine:.6f}, dot: {dot:.6f}")  # 输出一致
```

## 向量维度的权衡

维度是输出向量的坐标数，不能单独代表语义质量。固定向量数和数值格式时，原始向量存储与维度成正比：N 个 D 维 float32 向量的数值载荷约为 `4 × N × D` 字节；索引、元数据与副本占用另算。模型推理耗时、索引开销和端到端检索延迟还取决于模型、硬件、索引参数和负载，应分别测量。

先按模型支持的输出规格列出候选，在相同业务留出集、召回口径和硬件条件下比较 Recall@K、排序质量、P95 延迟与实际内存。不能把 768–1024 维视为普遍最优，也不能仅凭低维或高维判断语义细粒度；任务匹配与训练方式同样关键。

若模型明确支持 Matryoshka 等多维度表示，可按其约定截取支持的维度，并在目标任务上重新评测质量和成本；普通模型不能据此假定任意截断仍保留检索质量。[Sentence Transformers 的 Matryoshka 文档](https://www.sbert.net/examples/sentence_transformer/training/matryoshka/README.html)展示了特定训练方式下的维度与效果权衡，实验结果不能直接推广为所有模型的最佳维度。

## 对称检索与非对称检索

### 核心区别

对称检索（Symmetric Retrieval）指查询文本和候选文本在语言风格与长度上基本一致，例如"相似问题推荐"场景。非对称检索（Asymmetric Retrieval）则是短查询（query）匹配长文档片段（passage），也就是 RAG 的典型场景。

### 指令感知模型（Instruction-Tuned Embedding）

前缀要求依模型而异。下面以 BGE 中文 v1.5 的短查询检索为例，按模型卡给 Query 添加检索指令；不能把这一约定推广到所有 BGE 型号：

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-large-zh-v1.5")

# BGE 中文模型：query 加前缀，passage 不加
query    = "为大型语言模型添加检索增强生成的方法"
passages = [
    "RAG 通过检索外部知识库来扩展语言模型的知识边界……",
    "向量数据库存储文档嵌入，支持高效的近似最近邻搜索……",
]

query_prefix = "为这个句子生成表示以用于检索相关文章："
query_vec    = model.encode(query_prefix + query, normalize_embeddings=True)
passage_vecs = model.encode(passages, normalize_embeddings=True)

scores = passage_vecs @ query_vec
for passage, score in zip(passages, scores):
    print(f"score={score:.4f}  {passage[:30]}…")
```

是否添加前缀应按模型卡和目标任务评测。BGE v1.5 模型卡也说明其增强了无指令检索能力，不能断言不加前缀就必然失效；E5 的前缀约定也不可直接套给 BGE-M3。

## Tokenization 限制与分块策略

许多嵌入模型有最大输入 token 数，具体上限与截断策略由模型和服务版本决定，并不统一为 512。超过边界的内容可能被截断或拒绝，因此分块前要读取模型元数据并用边界样本验证。

分块（Chunking）策略需要配合模型的 token 上限设计：

- 按段落或句子分块，保留语义完整性，避免在句中硬截断。
- chunk 之间保留一定重叠（overlap），防止跨块的上下文信息丢失。
- 分块前先估算 token 数，可用 `tokenizers` 库快速检测，而不是简单按字符数估算（不同模型、语言、字符及文本形态差异大；以实际 tokenizer 为准）。

```python
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("BAAI/bge-base-zh-v1.5")

def chunk_text(text: str, max_tokens: int = 450, overlap: int = 50) -> list[str]:
    """按 token 数分块，保留重叠窗口。"""
    if max_tokens <= 0 or not 0 <= overlap < max_tokens:
        raise ValueError("require 0 <= overlap < max_tokens")
    tokens = tokenizer.encode(text, add_special_tokens=False)
    chunks = []
    start = 0
    while start < len(tokens):
        end = min(start + max_tokens, len(tokens))
        chunk_tokens = tokens[start:end]
        chunks.append(tokenizer.decode(chunk_tokens))
        if end == len(tokens):
            break
        start += max_tokens - overlap
    return chunks
```

## 主流模型与部署方式

### OpenAI text-embedding API

OpenAI 的嵌入 API 无需自行维护模型，通过 HTTPS 调用即可获得向量。第三代模型（`text-embedding-3-*`）支持**维度截断**功能，通过 `dimensions` 参数在不重新训练的前提下压缩输出维度，可在精度与存储成本之间灵活调节。

```python
from openai import OpenAI

client = OpenAI()  # 读取 OPENAI_API_KEY 环境变量

def embed_texts(texts: list[str], model: str = "text-embedding-3-small",
                dimensions: int | None = None) -> list[list[float]]:
    """批量获取 embedding，支持维度截断。"""
    texts = [t.replace("\n", " ") for t in texts]
    kwargs = {"input": texts, "model": model}
    if dimensions:
        kwargs["dimensions"] = dimensions
    response = client.embeddings.create(**kwargs)
    # 按原始顺序返回，API 保证 index 与输入顺序对应
    items = sorted(response.data, key=lambda x: x.index)
    if [item.index for item in items] != list(range(len(texts))):
        raise ValueError("missing or duplicate embedding index")
    return [item.embedding for item in items]

vecs = embed_texts(["向量数据库是什么", "RAG 的原理"], dimensions=512)
print(f"维度: {len(vecs[0])}")  # 512
```

### 开源 sentence-transformers

`sentence-transformers` 库封装了编码、归一化和批处理逻辑，是本地部署最常用的入口。

```python
from sentence_transformers import SentenceTransformer
import numpy as np

# 中文首选 BGE 系列；多语言场景用 multilingual-e5-large
model = SentenceTransformer("BAAI/bge-base-zh-v1.5")

corpus = [
    "向量检索利用近似最近邻算法在高维空间中快速定位相似向量",
    "分词器将文本切分为 token，是 NLP 管道的第一步",
    "对比学习通过拉近正样本对、推远负样本对来训练表示模型",
]

# batch_size 根据显存调整；show_progress_bar 便于监控大批量进度
embeddings = model.encode(
    corpus,
    batch_size=64,
    normalize_embeddings=True,
    show_progress_bar=True,
)
print(f"shape: {embeddings.shape}")  # (3, 768)
```

常用开源模型对比：

| 模型 | 适用语言 | 向量维度 | 特点 |
|-----|---------|---------|-----|
| BAAI/bge-large-zh-v1.5 | 中英 | 1024 | 中文检索候选，按任务核对 query 指令 |
| BAAI/bge-m3 | 多语言 | 1024 | 支持稠密、稀疏和多向量检索 |
| multilingual-e5-large | 100+ 语言 | 1024 | 多语言通用，需加 `query:` / `passage:` 前缀 |
| BAAI/bge-small-zh-v1.5 | 中英 | 512 | 轻量快速，资源受限场景 |

### 直接使用 transformers 库

当需要更细粒度地控制推理逻辑（如自定义池化策略）时，可直接调用 `transformers`：

```python
from transformers import AutoTokenizer, AutoModel
import torch
import torch.nn.functional as F

tokenizer = AutoTokenizer.from_pretrained("BAAI/bge-base-zh-v1.5")
model     = AutoModel.from_pretrained("BAAI/bge-base-zh-v1.5")
model.eval()

def encode_batch(texts: list[str], max_length: int = 512) -> torch.Tensor:
    inputs = tokenizer(
        texts,
        padding=True,
        truncation=True,
        max_length=max_length,
        return_tensors="pt",
    )
    with torch.no_grad():
        outputs = model(**inputs)
    # 此处的 bge-base-zh-v1.5 使用末层 [CLS] 状态作为句子表示
    cls_vecs = outputs.last_hidden_state[:, 0, :]
    return F.normalize(cls_vecs, p=2, dim=1)

vecs = encode_batch(["语义搜索", "向量检索"])
print(vecs.shape)  # torch.Size([2, 768])
```

### Ollama 本地服务

Ollama 将模型打包为可一键启动的本地 API 服务，适合快速实验和不方便使用 Python 推理环境的场景：

```python
import httpx

def embed_ollama(text: str, model: str = "nomic-embed-text") -> list[float]:
    resp = httpx.post(
        "http://localhost:11434/api/embed",
        json={"model": model, "input": text},
        timeout=30.0,
    )
    resp.raise_for_status()
    return resp.json()["embeddings"][0]
```

生产环境若需更高吞吐，可换用 vLLM 或 Text Embeddings Inference（TEI）以支持连续批处理。

## 批量编码与吞吐优化

逐条调用嵌入 API 或模型是常见的性能瓶颈。批量（batch）调用能大幅摊薄每条文本的计算开销：

```python
from sentence_transformers import SentenceTransformer
from itertools import islice

def batch_iter(iterable, size: int):
    if size <= 0:
        raise ValueError("size must be positive")
    it = iter(iterable)
    while chunk := list(islice(it, size)):
        yield chunk

model = SentenceTransformer("BAAI/bge-base-zh-v1.5")

all_texts: list[str] = [...]  # 数以万计的文档片段

for batch in batch_iter(all_texts, size=256):
    vecs = model.encode(batch, batch_size=256, normalize_embeddings=True)
    # 逐批交给持久化写入/消费方；不要继续积攒全部向量。
    persist_batch(batch, vecs)  # 业务适配器示意，非模型库 API
```

对于热点文本（如高频 query），可在 Redis 中缓存 `(授权范围, 编码契约及精确版本, 已规范化输入摘要) -> vector`，避免重复计算。

## 对比学习与微调

### 对比学习的直觉

现代嵌入模型几乎都通过对比学习（Contrastive Learning）训练。其核心思想是：给定一个锚点文本（anchor），将语义相近的正样本对（positive pair）的向量拉近，同时将随机抽取或难负样本挖掘得到的负样本（negative）推远。常用的损失函数有 InfoNCE 和 Triplet Loss。

这种训练方式的优势在于不需要人工标注类别标签，可以构造有质量控制的（anchor, positive, negative）三元组；并非所有损失都要求显式三元组——搜索日志中的点击数据、问答对、平行翻译语料都可以作为天然的正样本来源。

### 何时触发微调

通用嵌入模型在以下场景往往表现欠佳，此时应考虑在领域数据上微调：

- **领域专有词汇密集**：金融、法律、医疗等行业存在大量通用模型训练语料中低频出现的术语和缩写。
- **检索任务形态特殊**：例如代码搜索（自然语言查询匹配代码片段）、结构化查询（SQL 关键字 + 自然语言混合）。
- **语言风格差异大**：目标文档以古汉语、学术论文或内部术语体系为主。
- **离线评估召回率明显低于预期**：recall@10 低于业务基线，且更换更大通用模型无法改善。

## 嵌入质量评估

[MTEB](https://arxiv.org/abs/2210.07316) 用多任务、多数据集比较 embedding，并显示单个基准排名不能代表所有语言、领域和检索任务；最终选型仍应在目标数据上验证。


### Recall@K

对每条查询，Recall@K 是「Top-K 中命中的相关文档数 / 该查询全部已标注相关文档数」，再对查询取宏平均。若一条查询有 2 篇相关文档，Top-K 只找回 1 篇，其 Recall@K 为 0.5；只判断是否至少命中一篇并统计查询占比，则是 HitRate@K，两者在每题只有一个相关文档时才相等。[Sentence Transformers 的检索评估器](https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html#informationretrievalevaluator)分别报告这类命中指标与 Recall@K。

以下教学代码以文档行号作为 ID，计算精确向量检索的宏平均 Recall@K。空相关集合无法定义召回率，本例将其排除；全部为空时抛错，评估报告应同时披露有效查询数和被排除数。相关标注不完整也会影响指标解释。

```python
def recall_at_k(query_vecs, doc_vecs, relevant_doc_ids: list[list[int]], k: int = 10) -> float:
    """宏平均 Recall@K；相关集合为空的查询不计入平均。"""
    import numpy as np

    if k <= 0:
        raise ValueError("k must be positive")
    if len(relevant_doc_ids) != len(query_vecs):
        raise ValueError("one relevance set is required per query")
    scores = query_vecs @ doc_vecs.T  # 两端已归一化，行号即文档 ID
    recalls = []
    for i, rel_ids in enumerate(relevant_doc_ids):
        relevant = set(rel_ids)
        if not relevant:
            continue
        top_k_ids = set(np.argsort(-scores[i], kind="stable")[:k].tolist())
        recalls.append(len(top_k_ids & relevant) / len(relevant))
    if not recalls:
        raise ValueError("no queries with relevance labels")
    return float(np.mean(recalls))
```

### 在自己的数据上评估

公开榜单（如 MTEB）的结论未必适用于你的业务数据。更可靠的做法是：

1. 从现有文档库中随机抽样若干片段作为候选集。
2. 人工（或用 LLM）为每个片段生成 2–3 条对应的查询。
3. 将这些（查询, 正样本文档 id）对作为评估集，计算候选模型的 recall@K。
4. 同时计算 MRR（Mean Reciprocal Rank）以衡量相关文档的排名质量。

微调数据与最终留出评估集必须独立，按文档/主题等防止泄漏；不能把同一评估集加入训练再报告其得分。合成查询也需人工核验相关性与多正例。

## 常见误区

**误区一：维度越高效果越好。** 维度是模型架构的固有属性，不能独立决定质量。训练数据质量和对比学习目标也会显著影响效果，贡献大小需实际对照，盲目追求高维度只会增加存储和索引开销。

**误区二：维度相同就能混用。** 未配套训练或对齐的编码器不能随意混用；兼容的 Query/Document 双编码器可以不同权重。若更换文档编码器或破坏原编码契约，应重新生成受影响文档向量并重建索引；只改查询侧且经验证仍兼容时，不能机械地断言必须重算全部文档。

**误区三：全家族都采用同一前缀与池化。** Query/Passage 是否用不同指令、取 `[CLS]` 还是其他池化，以及是否输出稀疏或多向量表示，都要核对具体模型卡；不能从一个 BGE 示例推断整个家族。

**误区四：公开排行榜分数直接等于业务效果。** 公开评测集的领域分布与自身业务往往存在偏差。排行榜只能作为初始筛选依据，最终决策必须基于在自己数据上的离线评估结果。

## 最佳实践

- 选型时先在目标数据上运行 recall@K 离线评估，而不是直接以排行榜为准。
- 按模型约定选择归一化和相似度度量；目标是余弦检索时，可将查询与文档都归一化后用内积保持排序，性能在目标数据库上实测。
- 分块策略要与模型的 token 上限匹配，保留语义完整性并设置合理的 overlap（10–15% 的 chunk 长度）。
- 批量入库时使用 `batch_encode`，batch_size 按延迟、峰值内存、吞吐与并发实测选择，不强求最大，避免逐条调用浪费吞吐。
- 对高频 query 建立缓存层，相同文本（缓存键包含授权范围、模型/编码角色/版本、预处理及文本摘要）不重复计算。
- 模型确定后，向量数据库的 HNSW 参数（`M`、`ef_construction`）需要结合向量维度和数据规模重新调优。
- 领域专属场景（金融、法律、医疗、代码）若通用模型召回率不达标，优先考虑用对比学习在领域数据上微调，而不是无限堆叠更大的通用模型。

## 面试常问要点

- **余弦与欧氏距离怎样选择？** 先遵循模型的训练目标和使用约定，再按任务评测。对单位向量，平方欧氏距离等于 `2 - 2 × 内积`，与余弦相似度产生相同排序，不能笼统地说高维余弦一定更鲁棒。

- **L2 归一化后余弦等价于内积，这有什么工程意义？** 可用内积表达相同排序，但查询与文档都要按约定归一化；是否降低延迟取决于数据库是否已做同类优化，应实测。

- **token 上限超出怎么处理？** 按段落或句子分块，设置适当重叠窗口，保证每块不超过模型最大 token 数（留出 [CLS]/[SEP] 等特殊 token 的空间）；若业务必须处理超长文本，可换用支持更长上下文的嵌入模型（如 BGE-M3）。

- **如何判断是否需要微调嵌入模型？** 在自己的数据上运行 recall@K 评估，若结果显著低于业务目标，且通过换用更大通用模型无法改善，就应考虑用领域内的（query, positive, negative）三元组数据进行对比学习微调。

- **非对称检索中 query 和 passage 为什么需要不同编码？** 两者在语言风格和长度上差异显著，模型需要学习如何将"简短提问"的语义与"详细文档片段"的语义对齐。指令感知模型通过不同前缀触发不同的编码模式，使得两类文本最终落入相同的语义子空间，从而提升检索精度。

- **嵌入模型更换后需要做哪些工作？** 检查编码契约是否仍兼容。更换文档编码器时通常要重算受影响文档并重建索引；如果仅更新兼容查询编码器，则先做质量回归。迁移还应复核维度、阈值、归一化和索引参数。

## 练一练

### 高频考点题 1：入库和查询的模型

RAG 系统入库和查询时用的嵌入模型，应该怎样？

- A. 入库用大模型，查询用小模型省钱
- B. 必须遵守兼容的 Query/Document 编码契约
- C. 可以随便混用，向量都能比较
- D. 查询时用最新的模型效果最好

**答案：B。** 可以是同权重编码，也可以是配套训练的双编码器；不能任意混用未对齐模型。更换文档编码器或破坏兼容性时，需要重算文档并重建索引。

### 高频考点题 2：归一化后的余弦

向量经过 L2 归一化后，余弦相似度等价于什么？

- A. 欧氏距离的平方
- B. 内积
- C. 曼哈顿距离
- D. 向量长度之差

**答案：B。** 非零向量归一化后分母恒为 1，余弦相似度等于内积；实际检索性能仍需按数据库和索引实现测试。

### 高频考点题 3：维度越高越好吗

嵌入向量维度越高，检索效果一定越好吗？

- A. 一定，维度越高语义越丰富
- B. 一定，3072 维的模型总是比 768 维的效果好
- C. 不一定，还要看训练数据和成本
- D. 不一定，低维永远比高维更好

**答案：C。** 维度影响表达能力、存储和延迟，要按任务评测选择。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://arxiv.org/abs/1908.10084)
- [MTEB: Massive Text Embedding Benchmark](https://arxiv.org/abs/2210.07316)

- [BAAI：bge-base-zh-v1.5 模型卡](https://huggingface.co/BAAI/bge-base-zh-v1.5)
- [BAAI：bge-base-zh-v1.5 配置](https://huggingface.co/BAAI/bge-base-zh-v1.5/blob/main/config.json)
- [BAAI：BGE-M3 模型卡](https://huggingface.co/BAAI/bge-m3)
- [BAAI：BGE-M3 配置](https://huggingface.co/BAAI/bge-m3/blob/main/config.json)
- [BAAI：bge-reranker-v2-m3 模型卡](https://huggingface.co/BAAI/bge-reranker-v2-m3)
- [DPR 官方实现：配套 Query 与 Context 编码器](https://github.com/facebookresearch/DPR/blob/main/dpr/models/hf_models.py)
- [Sentence Transformers：InformationRetrievalEvaluator](https://sbert.net/docs/package_reference/sentence_transformer/evaluation.html#informationretrievalevaluator)

- [Ollama Embeddings API](https://docs.ollama.com/api/embed)
