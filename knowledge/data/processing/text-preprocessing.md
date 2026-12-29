![文本预处理管线和过度处理的风险。管线依次是：编码校验，按已知编码解码并记录错误，统一为 UTF-8；无法确定原字节时不声称修复乱码；Unicode 规范化，比如 NFKC 统一全角半角；清洗，去掉 HTML 标签但保留代码块；分词，中文用 jieba，英文按词；分块，按文档结构或递归切分并带重叠。过度处理会改掉语义：全部转小写，US 变成 us，专名和缩写混淆；去掉标点，代码和版本号 v1.2 变成 v12；去停用词，否定词「不」被去掉，意思反了。每一步之后抽样对照原文和结果，规则要版本化以便回溯](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/text-preprocessing-normalization-tokenization-v3.dark.png)
*图：编码校验、Unicode 规范化、清洗、分词、分块依次进行；全部小写、去标点、去停用词都可能悄悄改掉语义。*

---

在 RAG（Retrieval-Augmented Generation）和 LLM 工程中，文本预处理（Text Preprocessing）常被低估——工程师往往把 80% 的精力花在模型调参上，却忽视"数据入口"的质量。事实上，一份存在编码乱码、HTML 残骸或切分不当的文档，会直接导致 embedding 语义漂移、检索召回率下降，让任何模型优化都事倍功半。本文系统梳理文本预处理的完整链路，并重点讲解 RAG 场景下的分块（Chunking）策略与调参思路。

## 文本预处理在 RAG/LLM 工程中的核心地位

RAG 的检索质量由三个环节决定：**文档处理质量、向量化模型、检索策略**。其中文档处理是最上游的一环，任何噪声都会被放大并传导至下游。

- **向量化质量**：HTML 标签、乱码、冗余空白会占据 token 预算，稀释语义密度，导致 embedding 与真实语义偏离。
- **检索召回率**：chunk 边界切在句子中间，会导致检索时关键信息被拆散在两个 chunk 里，两个都匹配不上。
- **LLM 生成质量**：context window 中混入无关噪声，会干扰模型注意力，产生幻觉（Hallucination）。

对 AI/Agent 工程师来说，预处理不是一次性脚本，而是需要持续迭代的**数据管道（Data Pipeline）**，其参数需要与检索指标联动调优。

---

## 基础清洗（Basic Cleaning）

### 去除 HTML 与特殊字符

Web 数据中 HTML 标签、JS 代码片段是常见噪声。正则适合简单场景，复杂嵌套结构应使用解析器。

```python
import re
from bs4 import BeautifulSoup

# 推荐：BeautifulSoup，正确处理嵌套标签和 HTML 实体
def strip_html(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for node in soup(["script", "style"]):
        node.decompose()
    return soup.get_text(separator=" ", strip=True)  # 文本抽取，不是安全HTML sanitizer；代码文档另保结构

# 去除控制字符（保留换行符 \n）
def remove_control_chars(text: str) -> str:
    return re.sub(r"[\x00-\x08\x0b-\x0c\x0e-\x1f\x7f]", "", text)

# 合并冗余空白，保留段落结构
def normalize_whitespace(text: str) -> str:
    text = re.sub(r"[^\S\n]+", " ", text)          # 连续空格/tab 合并
    text = "\n".join(l.strip() for l in text.splitlines())
    text = re.sub(r"\n{3,}", "\n\n", text)          # 多空行 → 双换行
    return text.strip()
```

> **陷阱**：`re.sub(r"<.*>", "", text)` 的贪婪匹配会把 `<a>foo</a> bar <b>baz</b>` 整段吃掉。务必用非贪婪写法 `<[^>]+>` 或 `<.*?>`。

### Unicode 标准化与大小写规范化

[Unicode UAX #15](https://unicode.org/reports/tr15/) 定义 NFC/NFD 与兼容性更强的 NFKC/NFKD；NFKC 可能合并有语义差异的兼容字符，不能无条件作为所有文本的默认清洗步骤。


```python
import unicodedata
import opencc  # 繁简转换

def normalize_unicode(text: str) -> str:
    # NFKC：统一全角/半角字母、分解并重组 Unicode 组合字符
    text = unicodedata.normalize("NFKC", text)
    # 英文小写化（中文不受影响）
    text = text.lower()
    # 繁体 → 简体（处理混合来源文档）
    converter = opencc.OpenCC("t2s")
    return converter.convert(text)
```

在专门的搜索规范化副本中，可按任务评估使用 NFKC：原文、代码、大小写敏感实体和引用位移必须保留；它能把全角字母 `Ａ` 转为半角 `A`，统一各类空格字符，也能处理同一汉字的多种 Unicode 编码形式（如 CJK 兼容区字符）。

---

## 分词（Tokenization）与中文分词

[SentencePiece 原始论文](https://arxiv.org/abs/1808.06226) 展示了直接从原始句子学习子词模型的方法，使分词不依赖预先的语言特定词边界规则。


### 中文分词：jieba

中文没有天然词边界，需要基于词典或统计模型（HMM、CRF）进行切分。

```python
import jieba
import jieba.analyse

# 精确模式（默认，适合语义分析）
words = jieba.lcut("大语言模型正在重构信息检索范式")
# ['大语言模型', '正在', '重构', '信息检索', '范式']

# 添加领域词汇，避免被错误切分
jieba.add_word("向量数据库", freq=100)
jieba.add_word("检索增强生成", freq=100)

# TF-IDF 关键词提取
keywords = jieba.analyse.extract_tags(text, topK=10, withWeight=True)
```

**搜索引擎模式** (`cut_all=True`) 会将长词进一步拆分，适合构建倒排索引，但会破坏语义完整性，不适合直接送 embedding 模型。

### 停用词（Stopwords）、词干提取（Stemming）与词形还原（Lemmatization）

```python
import nltk
from nltk.stem import WordNetLemmatizer, PorterStemmer

lemmatizer = WordNetLemmatizer()
stemmer = PorterStemmer()

# Lemmatization：还原词典形式（running → run，better → good）
tokens = nltk.word_tokenize("The models are running faster")
lemmas = [lemmatizer.lemmatize(t, pos="v") for t in tokens]

# Stemming：粗暴截断词缀（running → run，connection → connect）
stems = [stemmer.stem(t) for t in tokens]

# 停用词过滤（中文示例）
STOPWORDS_ZH = {"的", "了", "是", "在", "和", "与", "也", "都", "这", "那", "一个"}
def remove_stopwords(tokens: list[str]) -> list[str]:
    return [t for t in tokens if t not in STOPWORDS_ZH]
```

| 操作 | 适用场景 | 注意事项 |
|------|---------|---------|
| Stemming | BM25/TF-IDF 全文检索 | 结果不是真实词，不可读 |
| Lemmatization | 语言分析、问答系统 | 需要词性标注，速度较慢 |
| 停用词过滤 | 稀疏检索（BM25） | 情感分析中"不"是关键词，勿滥删 |

> 对于基于 embedding 的**稠密检索（Dense Retrieval）**，lemmatization 和停用词过滤的收益有限——预训练模型已经在语料中学会了词形变化和高频词的处理方式。这些操作主要用于 BM25 等稀疏检索场景。

---

## RAG 文档分块策略（Chunking Strategies）

分块是 RAG 工程中最关键的设计决策之一。chunk 的粒度、边界位置直接决定检索时能否命中正确上下文。

### 固定大小分块（Fixed-size Chunking）

```python
def fixed_chunk(text: str, chunk_size: int = 512, overlap: int = 64) -> list[str]:
    if chunk_size <= 0 or not 0 <= overlap < chunk_size:
        raise ValueError("require chunk_size > 0 and 0 <= overlap < chunk_size")
    chunks, start = [], 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        if end == len(text):
            break
        start += chunk_size - overlap
    return chunks
```

优点：实现简单，chunk 大小完全可控，适合快速原型。缺点：可能在句子甚至单词中间截断，造成语义碎片。

### 递归字符分割（RecursiveCharacterTextSplitter）

LangChain 中最常用的通用分割器，按优先级尝试分隔符列表：`["\n\n", "\n", "。", ".", " ", ""]`，优先从语义边界断开。

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,        # 单位：字符数（中文）或 token 数（配合 length_function）
    chunk_overlap=50,
    separators=["\n\n", "\n", "。", "！", "？", ".", "!", "?", " ", ""],
    length_function=len,
)

chunks = splitter.split_text(long_text)
# 返回 list[str]，优先结构/分隔符但不能保证语义完整
```

### 基于文档结构分块（Markdown / Header Splitter）

对于结构化文档（技术手册、Wiki、API 文档），按标题层级分块能保留文档语义层次，并自动提取元数据。

```python
from langchain_text_splitters import MarkdownHeaderTextSplitter

headers_to_split_on = [
    ("#", "h1"),
    ("##", "h2"),
    ("###", "h3"),
]

splitter = MarkdownHeaderTextSplitter(headers_to_split_on=headers_to_split_on)
docs = splitter.split_text(markdown_text)
# 每个 doc.metadata 自动包含 {"h1": "...", "h2": "..."}
```

结合二级分割使用效果最佳：先按 Header 切出语义段，再用 `RecursiveCharacterTextSplitter` 对过长段落二次切割。

### 语义分块（Semantic Chunking）

基于 embedding 相似度的动态分块，在语义转折点切割，而非固定字符位置。

```python
from langchain_experimental.text_splitter import SemanticChunker
from langchain_openai import OpenAIEmbeddings

chunker = SemanticChunker(
    embeddings=OpenAIEmbeddings(),
    breakpoint_threshold_type="percentile",  # 或 "standard_deviation"
    breakpoint_threshold_amount=95,          # 相邻组句向量的距离超过距离分布第95百分位时设断点
)
docs = chunker.create_documents([long_text])
```

语义分块能产出语义完整的 chunk，但计算成本高（每次分块都要调用 embedding API），适合离线预处理，不适合实时场景。

### 四种策略对比

| 策略 | 语义完整性 | 计算成本 | 适用场景 |
|------|-----------|---------|---------|
| 固定大小 | 低 | 极低 | 快速原型，均匀纯文本 |
| RecursiveCharacterTextSplitter | 中 | 极低 | 通用 RAG，首选方案 |
| Markdown/Header Splitter | 高 | 极低 | 技术文档、结构化 Wiki |
| 语义分块（Semantic Chunking） | 最高 | 高 | 高质量离线索引，预算充足时 |

---

## Chunk 重叠（Overlap）的作用与调参

重叠（overlap）解决的核心问题是：**关键信息落在两个 chunk 边界处时，单独任一 chunk 都无法命中**。

```
│<─────── chunk 1 ──────────>│
                    │<─── chunk 2 ───────────>│
                    │< overlap >│
```

**调参建议：**

- overlap 通常设为 chunk_size 的 **10%–20%**。例如 chunk_size=512 时，overlap=50–100 是合理起点。
- overlap 过小：边界处信息丢失，检索召回率下降。
- overlap 过大：重复内容增多，向量库存储膨胀，检索时相似 chunk 互相竞争排名。
- 对于**问答类**任务，overlap 可适当加大（15%–20%）；对于**摘要类**任务，overlap 可缩小（5%–10%）。
- 最终应通过 **Recall@K** 指标实验来确定最优值，而非凭经验拍板。

---

## RAG 文档处理完整流程

```mermaid
flowchart TD
    A[原始文档\nPDF / HTML / Markdown / TXT] --> B[文件解析\npdfplumber / BeautifulSoup / unstructured]
    B --> C[基础清洗\n去 HTML · 控制字符 · 空白规范化]
    C --> D[按任务规范化副本\n原文保留 · NFKC等可选]
    D --> E{文档类型判断}
    E -->|结构化 Markdown/HTML| F[Header/结构分割\nMarkdownHeaderTextSplitter]
    E -->|非结构化纯文本| G[递归字符分割\nRecursiveCharacterTextSplitter]
    E -->|高质量语料| H[语义分块\nSemanticChunker]
    F --> I[元数据注入\nsource · page · section · timestamp]
    G --> I
    H --> I
    I --> J[Token 计数验证\ntiktoken · 过滤空/超长 chunk]
    J --> K[向量化\nEmbedding Model]
    K --> L[写入向量数据库\nChroma / Milvus / Weaviate]
    L --> M["检索质量评估\nRecall@K · MRR · NDCG"]
    M -->|指标不达标| D
```

---

## 元数据保留策略（Metadata Preservation）

元数据是 RAG 系统实现**精准过滤和来源溯源**的基础。每个 chunk 在入库时应携带足够的上下文信息。

```python
from langchain_core.documents import Document

def build_document_with_metadata(
    chunk: str,
    source_file: str,
    source_version: str,
    chunk_id: str,  # 入库时按可信来源、版本与稳定原文 span 计算
    page: int,
    section: str,
    chunk_index: int,
) -> Document:
    return Document(
        page_content=chunk,
        metadata={
            "source": source_file,        # 授权来源标识
            "source_version": source_version,
            "chunk_id": chunk_id,
            "page": page,                 # 页码（PDF 场景）
            "section": section,           # 所属章节标题
            "chunk_index": chunk_index,   # chunk 在文档中的序号
            "char_count": len(chunk),     # 字符数（便于调试）
            # 入库时间戳由真实持久化过程记录，不用常量代替
        }
    )
```

**元数据的实际用途：**

- **过滤检索**：`filter={"source": "product_manual_v2.pdf"}` 限制检索范围，避免跨文档噪声。
- **来源引用**：LLM 回答时可附带 `source + page`，提升可信度。
- **增量更新**：通过内容/源版本、分块配置与 embedding 模型版本判断是否重算；时间戳只辅助追踪，不等同内容变化。
- **调试诊断**：`chunk_index` 帮助快速定位检索失败的 chunk 在原文中的位置。

---

## 评估分块质量（Chunk Quality Evaluation）

分块策略的好坏不能靠主观判断，需要通过检索指标量化。

```python
# 构造评估数据集：问题 → 标准答案所在 chunk
eval_dataset = [
    {"query": "RAG 的核心优势是什么？", "relevant_chunk_id": "doc_001_chunk_3"},
    {"query": "如何配置向量数据库？",   "relevant_chunk_id": "doc_002_chunk_7"},
]

def recall_at_k(retriever, dataset: list[dict], k: int = 5) -> float:
    if k <= 0 or not dataset:
        raise ValueError("nonempty dataset and positive k required")
    per_query = []
    for item in dataset:
        # 完整评估集应给每个查询相关 chunk ID 集合；此玩具例每个仅一个
        relevant = set(item.get("relevant_chunk_ids", [item.get("relevant_chunk_id")]))
        if not relevant or None in relevant:
            raise ValueError("missing relevance judgments")
        results = retriever.invoke(item["query"])[:k]
        retrieved = {r.metadata.get("chunk_id") for r in results}
        per_query.append(len(relevant & retrieved) / len(relevant))
    return sum(per_query) / len(per_query)

# 典型评估流程
print(f"Recall@5: {recall_at_k(retriever, eval_dataset, k=5):.3f}")
```

**关键指标说明：**

| 指标 | 含义 | 典型目标 |
|------|------|---------|
| Recall@K | 前 K 中召回的相关项数 / 全部已标相关项数，逐查询求均值 | 任务与标注口径决定 |
| MRR（Mean Reciprocal Rank） | 各查询首个相关结果排名的倒数均值，未命中计0 | 任务决定 |
| NDCG@K | 折损增益除以同一相关标注下的理想折损增益 | 任务决定 |

工程上常用 [RAGAS](https://github.com/explodinggradients/ragas) 框架自动生成评估集并计算上述指标，可直接集成到 CI/CD 流程中。

---

## 常见误区

**误区一：chunk_size 越大，上下文越完整**
chunk 过大会引入噪声，稀释 embedding 的语义焦点，导致相似度计算不准。256–512 或 1024 token 可作为对照候选，需用同语料与相关标注验证，没有通用最优区间。

**误区二：停用词过滤对所有任务都有益**
停用词过滤对 BM25 等稀疏检索有效，但对 embedding 检索也可能破坏模型依赖的原始语言结构。更危险的是：情感分析中的"不"、"没"是高信息量词，删掉会直接反转语义。

**误区三：分块策略一次设定永久有效**
文档类型变化（新增 PDF、API 文档）、embedding 模型升级、业务问题分布变化，都需要重新评估分块参数。把 Recall@K 纳入定期监控。

**误区四：元数据可有可无**
没有元数据的 RAG 系统无法做权限过滤、来源引用和增量更新，上线后维护成本极高。元数据设计应在文档入库前就规划好 schema。

**误区五：用字符数代替 token 数控制 chunk 大小**
中文一个字约 1–2 个 token，英文一个词约 1–1.5 个 token，但 BPE 分词的实际结果差异较大。应用 `tiktoken` 或模型对应的 tokenizer 来精确控制 chunk 的 token 数，避免超出 embedding 模型的最大输入长度（通常 512 或 8192 token）。

---

## 最佳实践

1. **清洗管道模块化**：将 HTML 清洗、Unicode 标准化、空白处理设计为独立函数并单元测试，方便针对不同数据源组合使用。

2. **首选 RecursiveCharacterTextSplitter**：作为通用起点，它在语义完整性和计算成本之间取得最佳平衡；结构化文档再叠加 MarkdownHeaderTextSplitter。

3. **overlap 设为 chunk_size 的 10%–15%**：用 Recall@5 指标验证，不要凭感觉调参。

4. **元数据 schema 提前设计**：至少包含 `source`、`page`/`section`、`chunk_index`、`indexed_at`，为后续过滤检索和增量更新打好基础。

5. **用 tiktoken 验证 token 边界**：在向量化之前过滤掉 token 数 < 10 的碎片 chunk 和超出模型最大输入长度的异常 chunk。

6. **建立评估集并持续监控**：用 RAGAS 或自建评估脚本定期跑 Recall@K，将分块质量纳入数据管道的 CI 检查。

7. **保留原始文本副本**：清洗和分块不应修改原始文档，应在副本上操作，便于回溯问题和重新处理。

---

## 面试常问

**Q：RAG 中如何选择 chunk_size？**
没有银弹。经验起点是 256–512 token（embedding 检索），rerank 阶段可扩展到 1024 token。关键是用 Recall@K 和 MRR 指标实验驱动，而非凭感觉。chunk 过小丢失上下文，过大稀释语义焦点，最优值与文档类型和业务问题分布强相关。

**Q：RecursiveCharacterTextSplitter 和 MarkdownHeaderTextSplitter 分别用在什么场景？**
前者是通用兜底方案，按分隔符优先级递归切割，适合任意纯文本；后者专为结构化 Markdown 设计，能提取标题层级作为元数据，适合技术文档、Wiki 等有明确结构的内容。两者可以组合：先用 Header Splitter 按章节切割，再用 Recursive Splitter 对过长章节二次切割。

**Q：为什么 overlap 对 RAG 很重要？**
检索是基于向量相似度匹配的，如果关键信息横跨两个 chunk 的边界，两个 chunk 都只包含半段信息，都无法被精确召回。overlap 可降低部分边界事实被切断的概率，不能保证完整表达，提升边界区域的召回率。

**Q：如何评估分块策略的好坏？**
构造"查询 → 标准相关 chunk"的评估集（可手工标注或用 LLM 自动生成），计算 Recall@K（K=5 是常用值）。如果条件允许，同时计算 MRR 评估排序质量。RAGAS 框架提供了端到端的 RAG 评估工具链，包括 faithfulness、answer relevancy、context recall 等多维指标。

**Q：中文文本预处理与英文有哪些核心差异？**
中文无词边界，需要分词（jieba 等）；英文重词形变化，需要 stemming/lemmatization。中文 BPE tokenization 通常以字为基本单位，英文以 subword 为单位。中文文档还需处理繁简混用（NFKC + opencc）、全半角混用等问题。此外，中文停用词表（哈工大、中科院版本）与英文 NLTK stopwords 逻辑类似但需单独维护。

## 练一练

### 高频考点题 1：贪婪匹配

用正则去掉 HTML 标签，写成 re.sub 匹配 `<.*>` 会出什么问题？

- A. 两个标签间的正文会被一起删掉
- B. 只能去掉第一个标签
- C. 无法匹配带属性或自闭合的标签
- D. 会把中文字符一起删掉

**答案：A。** 应改用非贪婪写法或排除右尖括号的字符类；嵌套复杂的结构更应该用 HTML 解析器。

### 高频考点题 2：Unicode 标准化

中文文本预处理常先做 NFKC 标准化，它能做到什么？

- A. 把繁体字统一转成简体字
- B. 去掉所有标点符号
- C. 自动纠正错别字
- D. 全角转半角、统一空格

**答案：D。** NFKC 会合并兼容字符；但它也可能合并有语义差异的字符，不能无条件用于所有场景。

### 高频考点题 3：分块切在句中

RAG 分块时 chunk 边界切在句子中间，常见后果是？

- A. 向量维度变小
- B. 分块数量变少，节省向量存储空间
- C. 关键信息被拆散，难以命中
- D. 模型生成速度变快

**答案：C。** 分块粒度和边界直接决定能否命中正确上下文，分块参数要和检索指标联动调优。

## 参考资料

- [Unicode Standard Annex #15: Unicode Normalization Forms](https://unicode.org/reports/tr15/)
- [SentencePiece: A simple and language independent subword tokenizer](https://arxiv.org/abs/1808.06226)
