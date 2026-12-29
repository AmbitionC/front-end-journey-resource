![pandas 的索引对齐和清洗流程。上排：s1 的索引是 a、b、c，值 1、2、3；s2 的索引是 b、c、d，值 10、20、30；两者相加时按标签对齐而不是按位置，结果 a 为 NA，b 为 12，c 为 23，d 为 NA。中排是常见清洗管线：读取时指定 dtype，dtype 规范化（日期、类别、可空整数），缺失处理（fillna 或 dropna，按业务决定），过滤，groupby 聚合。下排两条风险：链式赋值可能改在副本上，应该用 df.loc 加条件一次赋值；优先用向量化运算，apply 逐行调用 Python 函数会慢很多](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/pandas-index-alignment-cleaning-flow-v2.dark.png)
*图：两个 Series 相加时按索引标签对齐，对不上的位置变成 NA；清洗管线依次做 dtype 规范化、缺失处理、过滤和 groupby 聚合。*

---

数据处理通常占据 AI 工程流水线的显著工作量，但比例会随数据质量、团队与任务而变化。pandas 适合处理中小规模表格数据，可用于特征工程、RAG 元数据和结构化分析；数据超过单机内存或需要分布式执行时，应评估其他引擎。

## pandas 在 AI 数据工程中的定位

```mermaid
flowchart LR
    A[原始数据\nCSV / JSON / Parquet] --> B[pandas EDA\n探索性分析]
    B --> C[数据清洗\n缺失值 / 异常值]
    C --> D[特征工程\n编码 / 归一化 / 派生列]
    D --> E[模型训练\nDataset / DataLoader]
    D --> F[RAG 文档元数据\nchunk_id / token_count / source]
    F --> G[向量数据库\nPinecone / Weaviate / Milvus]
```

对 AI/Agent 工程师而言，pandas 的核心使用场景有三类：

| 场景 | 典型操作 |
|------|----------|
| EDA（Exploratory Data Analysis） | `describe`、`value_counts`、`corr` |
| 数据清洗与预处理 | `dropna`、`fillna`、`astype`、`apply` |
| RAG 元数据管理 | 批量构造 chunk DataFrame，追踪 embedding 状态 |

## Series 与 DataFrame 核心概念

[pandas 入门指南](https://pandas.pydata.org/docs/user_guide/10min.html) 展示 Series/DataFrame、基于标签的选择、对齐、合并和分组操作；运算默认按索引标签对齐，而非仅按物理位置拼接。


### 索引机制（Index）

pandas 中最容易被忽视的设计就是**索引**。Series 和 DataFrame 都有显式的行索引（Index），它不同于数组的位置下标：

```python
import pandas as pd

s = pd.Series([88.5, 92.0, 78.3], index=['alice', 'bob', 'charlie'])
print(s['bob'])      # 92.0  —— 按标签访问
print(s.iloc[1])     # 92.0  —— 按位置访问
```

索引的意义在于：做 `join`、`align` 或 Series 运算时按相关索引标签对齐；`merge` 通常按显式键列匹配，避免因行序不同而产生错位。理解这一点能解释很多"结果行数不对"的 Bug。

### dtype 与内存

```python
df = pd.DataFrame({
    'doc_id':   ['d001', 'd002', 'd003'],
    'chunk':    ['...', '...', '...'],
    'tokens':   [128, 256, 512],
    'embedded': [False, True, False],
})

df.dtypes
# doc_id      object
# chunk       object
# tokens       int64
# embedded      bool
```

`object` dtype 可存任意 Python 对象，字符串只是其中一种；pandas 3.0 默认推断独立 str dtype，内存开销高；对重复值多的类别列（如来源文件名、标签），在低基数场景可节省内存，具体用 memory_usage(deep=True) 对照，不保证固定比例。

## 数据读取

pandas 支持几乎所有主流格式，生产中最常见的三种：

```python
# CSV：通用，但类型推断不可靠
df = pd.read_csv('docs.csv', encoding='utf-8', dtype={'doc_id': str})

# JSON：orient='records' 对应 [{...}, {...}] 的列表格式
df = pd.read_json('docs.json', orient='records')

# Parquet：列式存储，类型保真，读取速度比 CSV 快 5-10 倍
df = pd.read_parquet('docs.parquet', engine='pyarrow')
```

**格式选型建议**：与外部系统交换数据用 CSV/JSON；内部流水线存储用 Parquet；需要 SQL 查询大文件时考虑 DuckDB 直接读取 Parquet，绕开 pandas 的内存限制。

超大文件（> 内存的 1/5）用 `chunksize` 分批处理：

```python
chunks = []
for chunk in pd.read_csv('big_corpus.csv', chunksize=50_000):
    chunk = chunk[chunk['language'] == 'zh']   # 先过滤，减少内存
    chunks.append(chunk)
df = pd.concat(chunks, ignore_index=True)
```

## 数据探索（EDA）

拿到新数据集的标准流程：

```python
df.shape          # (行数, 列数)
df.head(5)        # 目测结构
df.info()         # dtype、非空计数——一眼定位缺失列
df.describe()     # 数值列统计：均值、标准差、四分位数
df.describe(include='all')  # 含类别列

df['source'].value_counts()              # 频次分布
df['source'].value_counts(normalize=True)  # 归一化为占比
df.nunique()      # 每列唯一值数量，快速判断是否为 ID 列或枚举列
```

`info()` 中 Non-Null Count 小于总行数时，该列存在缺失值，需决策处理策略。

## 数据选取

### iloc 与 loc

```python
# loc：基于标签，切片两端均包含
df.loc[10:20, ['doc_id', 'tokens']]

# iloc：基于整数位置，遵循 Python 左闭右开
df.iloc[0:5, 1:3]

# 条件过滤（布尔索引）
df[df['tokens'] > 512]

# 多条件：必须用 & / |，每个条件加括号
df[(df['tokens'] > 256) & (df['embedded'] == False)]

# query：可读性更强，适合动态拼接条件字符串
df.query("tokens > 256 and embedded == False")
```

> **原则**：优先用 `loc` + 布尔索引，避免 `iloc` 依赖位置顺序；动态条件拼接用 `query`，支持的表达式可能由 numexpr 加速，视规模与 dtype 实测；不要把用户输入直接拼进 query。

## 数据变换

### assign / rename / astype

```python
df = (
    df
    .rename(columns={'chunk': 'content', 'tokens': 'token_count'})
    .assign(
        char_count=lambda d: d['content'].str.len(),
        token_ratio=lambda d: d['token_count'] / d['char_count'].where(d['char_count'] != 0)
    )
    .astype({'token_count': 'int32'})
)
```

`assign` 返回新 DataFrame（不修改原对象），支持链式调用，是特征工程的推荐写法。

### fillna / dropna

[pandas missing data 指南](https://pandas.pydata.org/docs/user_guide/missing_data.html) 区分多种缺失值标记和 nullable dtype；填充或删除前必须先确认列类型和缺失语义，不能把所有 NA 当成同一种业务状态。


```python
# 若 source 是 category，先显式增加 unknown 类别或转为 string
df['source'] = df['source'].astype('string').fillna('unknown')
df['token_count'] = df['token_count'].fillna(df['token_count'].median())  # 显式回写，确认业务允许填补
df.dropna(subset=['content'], inplace=True)           # 内容为空的行直接删除
```

Pandas 2.x 中 `fillna(method='ffill')` 已废弃，改用：

```python
df['price'] = df['price'].ffill()  # 时序向前填充
```

### apply 与向量化的取舍

```python
# 能用向量化就不用 apply
df['is_long'] = df['token_count'] > 512                    # 向量化：快
df['is_long'] = df['token_count'].apply(lambda x: x > 512) # apply：慢 10x+

# apply 的合理场景：复杂逻辑、多列联合计算
def build_prompt(row):
    return f"[{row['source']}] {row['content'][:200]}"

df['prompt'] = df.apply(build_prompt, axis=1)
```

`map` 是 Series 专属，适合值映射：

```python
lang_map = {'zh': '中文', 'en': '英文', 'ja': '日文'}
df['lang_label'] = df['lang'].map(lang_map)
```

## 分组聚合（groupby + agg）

```python
# 统计每个来源的文档数和平均 token 数
stats = (
    df.groupby('source')
    .agg(
        doc_count=('doc_id', 'count'),
        avg_tokens=('token_count', 'mean'),
        total_tokens=('token_count', 'sum'),
    )
    .reset_index()
    .sort_values('doc_count', ascending=False)
)
```

`transform` 与 `agg` 的区别：`agg` 压缩行数，`transform` 保持原长度并回填，常用于添加分组统计列：

```python
df['source_avg_tokens'] = df.groupby('source')['token_count'].transform('mean')
```

## 合并操作（merge / concat / join）

```python
# merge：类似 SQL JOIN，按键列对齐
df_meta = pd.merge(df_chunks, df_files, on='file_id', how='left')

# concat：同结构 DataFrame 纵向堆叠
df_all = pd.concat([df_batch1, df_batch2], ignore_index=True)

# join：按行索引对齐（适合特征矩阵拼接）
df_features = df_tfidf.join(df_embedding, how='inner')
```

| 操作 | 对齐依据 | SQL 等价 |
|------|----------|----------|
| `merge` | 指定列 | JOIN |
| `concat` | 不对齐，直接追加 | UNION ALL |
| `join` | 行索引 | JOIN ON index |

**陷阱**：`merge` 默认 inner join，同一键在双方都重复会形成该键的匹配组合增殖；先检查键和空值规则，按业务在 merge 中使用 validate="many_to_one" 等约束。pandas 对两侧空键可相互匹配，与 SQL NULL 不同。

## 性能优化

### 向量化优先，远离 iterrows

```python
# 错误：iterrows 每次迭代创建 Series，百万行慢数十倍
for idx, row in df.iterrows():
    df.at[idx, 'cost'] = row['tokens'] * 0.002

# 正确：整列运算，底层为 C 的 NumPy 操作
df['cost'] = df['token_count'] * 0.002
```

### 字符串操作用 .str 向量化接口

```python
# 错误：apply + Python 字符串
df['title'] = df['content'].apply(lambda x: x[:50].strip())

# 正确：str accessor
df['title'] = df['content'].str[:50].str.strip()
```

### 内存优化三步法

```python
# 1. 读取时只加载需要的列
df = pd.read_csv('corpus.csv', usecols=['doc_id', 'content', 'tokens'])

# 2. 类别列转 category
for col in ['source', 'language', 'status']:
    df[col] = df[col].astype('category')

# 3. 整数列降精度
df['token_count'] = df['token_count'].astype('int32')

print(df.memory_usage(deep=True).sum() / 1e6, 'MB')
```

## AI/RAG 场景实战

在 RAG（Retrieval-Augmented Generation）系统中，pandas 常用于管理文档 chunk 的元数据和批量处理 embedding 输入：

```python
import pandas as pd

# 构造 chunk 元数据 DataFrame
chunks_df = pd.DataFrame({
    'chunk_id':   [f'c{i:04d}' for i in range(1000)],
    'doc_id':     ['doc_001'] * 500 + ['doc_002'] * 500,
    'content':    ['...'] * 1000,
    'token_count': [128] * 1000,
    'embedded':   [False] * 1000,
})

# 找出尚未 embedding 的 chunk，按 token 数排序（按长度组织批次，成本按实际 token 和计费合同，不是小的先处理就省钱）
pending = (
    chunks_df[~chunks_df['embedded']]
    .sort_values('token_count')
    .reset_index(drop=True)
)

# 授权的嵌入服务、持久化存储由调用方注入；此处不发真实网络或计费请求
# write_vectors(ids, vectors) 的合同：逐项验证ID与内容版本，并原子提交，失败抛异常
# 本例状态是已确认提交的派生缓存，实际重启后从持久化账本恢复

def process_pending(chunks_df, embed, write_vectors, batch_size=32):
    if batch_size <= 0 or not chunks_df['chunk_id'].is_unique:
        raise ValueError("invalid batch size or duplicate chunk IDs")
    pending = chunks_df.loc[~chunks_df['embedded']].sort_values('token_count')
    for i in range(0, len(pending), batch_size):
        batch = pending.iloc[i:i+batch_size]
        ids = batch['chunk_id'].tolist()
        vectors = list(embed(batch['content'].tolist()))
        if len(vectors) != len(ids):
            raise ValueError("embedding count mismatch")
        write_vectors(ids, vectors)  # 只有实际提交完成，才更新展示状态
        chunks_df.loc[chunks_df['chunk_id'].isin(ids), 'embedded'] = True
    return chunks_df

# 查询某文档的 embedding 覆盖率
coverage = chunks_df.groupby('doc_id')['embedded'].mean()  # 未执行 process_pending 时仍为 0
print(coverage)
```

这套模式在 Agent 工具链中同样适用——把工具调用的输入/输出、Token 消耗、耗时等结构化为 DataFrame，便于后续分析和成本优化。

## 常见误区

**误区 1：inplace=True 更高效**
inplace 不保证节省内存。pandas 3.0 默认且唯一 CoW 模式，链式对临时对象的修改不能传播回原 DataFrame；明确对父对象赋值。推荐始终使用赋值写法：`df = df.dropna()`。

**误区 2：链式索引赋值**
```python
# 危险：修改的可能是副本
df[df['age'] > 30]['score'] = 0   # SettingWithCopyWarning

# 安全：使用 loc
df.loc[df['age'] > 30, 'score'] = 0
```

**误区 3：apply 是万能的**
`apply` 逐元素调用 Python 函数，无法享受向量化加速，在大数据集上是性能杀手。优先考虑 `str` accessor、`np.where`、`pd.cut` 等内置向量化方案。

**误区 4：忽视 merge 后的行数膨胀**
键列有重复值时，`merge` 会产生笛卡尔积。合并后必须断言行数在预期范围内。

## 最佳实践

- **链式调用（Method Chaining）**：用括号包裹多步变换，保持代码可读性，避免创建大量中间变量。
- **尽早过滤**：在读取阶段用 `usecols`、`nrows` 或条件过滤减小 DataFrame 体积，后续操作都会更快。
- **生产格式用 Parquet**：类型保真、压缩高效，配合 `pyarrow` 读写速度比 CSV 快 5–10 倍。
- **超大数据考虑 Polars/DuckDB**：pandas 的内存占用约为数据本身的 5–10 倍；GB 级数据推荐切换到 Polars（lazy evaluation）或 DuckDB（SQL on Parquet）。
- **开启 Copy-on-Write**：pandas 3.0 已默认且仅支持 Copy-on-Write；旧版迁移可先启 CoW 检查路径。链式赋值不再更新父对象，统一使用 `.loc` 或显式回写。

## 面试常问

**Q：`loc` 和 `iloc` 的切片边界有何不同？**
`loc` 按标签切片，两端均包含；`iloc` 按整数位置切片，左闭右开（与 Python 列表一致）。

**Q：`apply` 和向量化操作的性能差距有多大？**
对于简单算术，向量化比 `apply` 快 10–100 倍，因为向量化底层调用 C 实现的 NumPy，而 `apply` 在 Python 层循环。

**Q：`groupby` 中 `agg` 和 `transform` 的区别？**
`agg` 返回每组一行的压缩结果；`transform` 返回与原 DataFrame 等长的结果，可直接赋值为新列，常用于添加分组统计特征。

**Q：`merge` 的 `how` 参数有哪些，分别对应 SQL 的什么？**
`inner`（默认）= INNER JOIN，`left` = LEFT JOIN，`right` = RIGHT JOIN，`outer` = FULL OUTER JOIN。

**Q：如何处理 pandas 读取 GB 级 CSV 文件内存溢出的问题？**
三个方向：① `chunksize` 分批读取后聚合；② `usecols` + `dtype` 减少单次加载体积；③ 换用 Polars 或 DuckDB 直接 SQL 查询，彻底绕开 pandas 的内存模型。

## 练一练

### 高频考点题 1：merge 后行数变多

两张表按 file_id 做 merge，结果行数比两张表都多，最可能的原因是？

- A. merge 默认是 outer join
- B. 索引没有排序导致数据错位
- C. pandas 自动补齐了缺失的行
- D. 键列有重复值，产生了笛卡尔积

**答案：D。** merge 默认是 inner join；键有重复时一对多、多对多会放大行数，合并后要立即检查行数是否合理。

### 高频考点题 2：省内存

一列存的是来源文件名，取值只有几十种但有几百万行，怎样省内存？

- A. 改成 category 类型
- B. 把整张表转成 Python 列表
- C. 改用 iterrows 逐行处理
- D. 把这一列转成 float64

**答案：A。** object 列本质是 Python 字符串指针数组，重复值多的类别列改用 category 能大幅减少内存。

### 高频考点题 3：apply 还是向量化

要给每行加一列"是否超过 512 token"，推荐写法是？

- A. 用 iterrows 逐行判断
- B. 用 apply 传入 lambda 逐行判断
- C. 直接对整列做比较运算，得到布尔列
- D. 先转成字典，循环后再转回 DataFrame

**答案：C。** 能向量化就不用 apply；apply 适合复杂逻辑或多列联合计算。

## 参考资料

- [pandas 10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html)
- [pandas missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html)
