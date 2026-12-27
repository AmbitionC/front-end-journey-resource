假设你让助手帮一张 Pandas 表省内存。它搜到了「整数列从 `int64` 换成 `int32`，每个值少占一半空间」，也查到这一列的最大值是 30 亿。后一条留在工具日志里，没进模型这轮输入。如果它建议直接转换，问题出在哪？有符号 `int32` 最大只能表示 2,147,483,647，连原值都存不下。

![上下文工程四步：按当前权限收集候选，按相关性与可信度筛选，压缩时保留出处，校验授权、证据覆盖度和整个请求预算；缺证据时回到收集或明确停止。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/context-engineering-gather-select-compress-verify-anim-v2.dark.png)
*图：先限定允许读取的范围。沿着收集、筛选、压缩走到校验，检查整份输入放不放得下，也检查决定结论的那条记录还在不在。柱高只作示意。*

---

同一条提示词「帮我节省内存」，带上这列的取值范围，才有条件判断能否安全转换。**上下文工程（Context Engineering）**管的就是每次调用模型时，哪些指令、数据和工具结果真的送到了它面前。（参见 [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)）

---

## 什么是上下文工程

上下文（Context）是模型本轮收到的全部输入，包括系统提示、工具定义、对话历史、外部知识和工具输出。它们都要占用以 token（词元）计量的窗口。上下文工程要做的，是从手头的材料里选出完成这一步所需的信息，组织好，再核对有没有漏掉关键条件。

### 与提示工程的区别与联系

按本文的工程分工，可以从三个层面看同一次调用。

| 维度 | 提示工程（Prompt Engineering） | 上下文工程（Context Engineering） | Harness Engineering |
|------|-------------------------------|----------------------------------|---------------------|
| 关注点 | 如何写出有效的系统提示和指令 | 如何管理整个上下文窗口的信息状态 | 如何让任务从开始到终态可控地运行 |
| 时机 | 开发时设计，也可在运行时动态组装 | 贯穿每一次模型调用 | 贯穿整个任务生命周期 |
| 范围 | 系统提示的措辞与结构 | 提示 + 工具 + 历史 + 外部数据 | 运行循环、工具、状态、预算、权限与验证器 |
| 典型问题 | "怎么写才能让模型理解我的意图" | "这次调用应该放什么信息" | "任务怎样暂停、恢复、验收并安全结束" |

提示工程是上下文工程的子集。一个精良的系统提示只是优质上下文的一部分；上下文工程还要管理对话历史的截断与压缩、工具定义的精简、外部知识的按需检索等。Harness 则位于更外层：它调用上下文策略，并负责运行循环、状态持久化、工具执行、预算、权限、终止条件和独立验收。三者可以概括为“写好单次指令—准备好每次输入—治理好完整任务”。

做单轮分类时，如果待分类的文本已经给全，改好指令可能就够了。多轮任务里，每一次工具返回都改变了可选材料，下次调用前得重新挑。

---

## 为什么上下文工程重要

### 上下文腐蚀（Context Rot）

长上下文并不保证有效利用全部信息。[Lost in the Middle](https://arxiv.org/abs/2307.03172)在其所研究的问答、检索任务与模型条件下观察到位置敏感性；Anthropic 的[上下文工程文章](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)也讨论了 Context Rot。退化幅度取决于模型、任务、内容和位置，不能把它写成所有模型随 token 增长必然等幅下降。

标准稠密自注意力具有随长度平方增长的成对关系，这是计算结构；它不能单独证明回答精度必然下降。Anthropic 将注意力预算与训练分布作为工程解释，原始论文则给出特定实验中的行为证据。实践应固定模型与任务，分别检查位置、噪声、证据缺失和压缩造成的影响。

工程上把上下文视作有限资源：新增内容既可能补齐必要证据，也可能增加噪声与成本。保留任务所需事实、约束和来源，再通过评测决定哪些内容值得进入窗口；“越短越好”和“越全越好”都不能替代这个判据。

### 有效上下文的组成

在"有限注意力预算"约束下，优质的上下文工程目标是：**用尽可能少、但高信号密度的 tokens，最大化获得预期结果的概率**。主要围绕以下组件：

```mermaid
graph TD
    A[有效上下文] --> B[系统提示 System Prompt]
    A --> C[工具定义 Tools]
    A --> D[少样本示例 Few-shot]
    A --> E[对话历史 History]
    A --> F[外部知识 RAG / Memory]
    B --> B1[角色定位 + 行为规范\n分区组织 XML/Markdown]
    C --> C1[职责单一 + 接口清晰\n最小可行工具集 MVTS]
    D --> D1[多样且典型\n直接画像期望行为]
```

**系统提示**：语言清晰直白，避免两个极端——过度硬编码复杂逻辑（脆弱、难维护）与过于空泛（缺少具体信号）。建议使用分区标签（如 `[Role]`、`[Instructions]`、`[Output]`）组织，追求"能完整勾勒期望行为的最小必要信息集"。

**工具**：职责尽量清楚、少重叠。比如查列的取值范围和实际改列类型，应能分开调用。先选足以完成任务的最小工具集（图中简写为 MVTS），再看是否仍有漏选、错选。

**示例**：与其把所有边界条件硬写进提示，不如精选几组多样且典型的示例——好的示例胜过千言万语。

---

## 上下文窗口管理

### 信息密度优先

选择放入上下文的内容时，核心原则是：**信息充分但紧致**。不是"越全越好"，而是"每个 token 都值得花"。

常见的上下文浪费来源：
- 冗长的工具调用结果（没有过滤的原始输出）
- 重复出现的历史消息（不必要地复述上下文）
- 过时的或低相关性的知识片段
- 臃肿的工具集定义（几十个工具的定义本身就占很多 token）

### JIT 上下文（Just-in-Time Context）

对于大文件，可以先保留位置，等用到时再读。这就是 **JIT 上下文**。下面两种装法里的工具数量只作示意。

- 不预先加载所有相关数据，而是维护**轻量引用**（文件路径、存储 key、URL）
- Agent 在运行时通过工具动态加载所需数据（`head`/`tail`/`grep` 等）
- 每一步探索产生的新信息，反过来指导下一步决策（渐进式披露）

```
传统预加载：
┌───────────────────────────────────────┐
│ [System] [工具定义 × 30] [全量文档] ... │  ← 上下文很快耗尽
└───────────────────────────────────────┘

JIT 上下文：
┌──────────────────────────────────────────────────┐
│ [System] [工具定义 × 5] [文件引用] [当前探索结果] │  ← 精简、聚焦
└──────────────────────────────────────────────────┘
```

按需探索可能多花几次工具调用。若每次都要用到项目约束，可以预先加载这几条，再按需查询某一列的取值范围。只给出文件路径，不能证明模型已经读到了范围。

---

## 信息组织与压缩：GSSC 流水线

把开头图中的输入准备展开来看，本文用 **Gather（汇集）→ Select（筛选）→ Structure（结构化）→ Compress（压缩）** 四个词，简记为 GSSC。下图把分区组织单列出来，画到上下文组装完为止。图中“最终上下文”只是组装好的候选，发送之前仍要校验授权、证据覆盖和完整请求预算。

```mermaid
flowchart LR
    A[多源信息] -->|Gather| B[候选信息包]
    B -->|Select| C[评分筛选]
    C -->|Structure| D[结构化模板]
    D -->|Compress| E[最终上下文]

    style A fill:#f5f5f5
    style E fill:#e8f5e9
```

### Gather：多源汇集

先限定用户有权读取的范围，再从记忆、知识库、对话和工具中汇集候选。下面用 Python 3.9 标准库定义 `ContextPacket`，稍后用它跑一次筛选。

```python
from dataclasses import dataclass
from datetime import datetime
from typing import Optional, Dict, Any

@dataclass
class ContextPacket:
    content: str
    timestamp: datetime
    token_count: int
    relevance_score: float = 0.5   # 相关性分数 0.0–1.0
    metadata: Optional[Dict[str, Any]] = None
```

每个候选信息包含内容、时间戳、估算 token 数和相关性分数，为后续筛选提供数据基础。

### Select：相关性筛选

下面两段是评分公式和策略接口示意，权重、分数和 `policy` 由应用提供，运行后面的例子时可跳过。先做权限、有效期和事实状态过滤，再用标注任务集校准相关性与时间特征。

```python
combined_score = relevance_weight * relevance_score + recency_weight * recency_score
# 权重由业务评测选择；长期稳定事实未必需要时间近因性
```

词汇重叠可作为词法特征，向量相似度可作为语义候选信号，两者都不是事实正确概率。时间只在任务需要时参与排序；保留期限与授权是硬过滤，不能靠一个指数分数替代。以下函数把时间策略交给业务配置：

```python
def calculate_recency(timestamp: datetime, now: datetime, policy) -> float:
    # policy 在标注查询集上决定是否需要时间特征及其计算方式。
    # timestamp 与 now 必须使用同一明确时区；有效期检查在排序前执行。
    return policy.recency_feature(timestamp, now)
```

回到整数列。假设本轮留给输入的预算是 40 个 token，指令和问题占 20，当前列的取值范围及来源占 12。这两项缺一不可。剩下 8 个位置，先遇到 10 个 token 的背景介绍，再遇到 8 个 token 的说明，能留下哪一份？

把下面代码接在 `ContextPacket` 定义后运行。长度和排序都是教学设定，假设授权、列名和数据版本已核对，背景优先于类型说明；整段放不下就跳过，不截断，示例只做预算选择。

```python
from datetime import timezone

def select_packets(required, optional, budget):
    selected = list(required)
    used = sum(p.token_count for p in selected)
    if used > budget:
        raise ValueError("指令与必需证据放不下")
    for packet in optional:  # 已按分数降序
        if used + packet.token_count <= budget:
            selected.append(packet)
            used += packet.token_count
    return selected, used

now = datetime.now(timezone.utc)
required = [ContextPacket("任务：检查整数列能否转 int32", now, 20),
            ContextPacket("表 v7，列 A：0 到 30 亿", now, 12)]
optional = [ContextPacket("项目背景", now, 10),
            ContextPacket("类型说明", now, 8)]
picked, used = select_packets(required, optional, 40)
print(used, [p.content for p in picked])
```

输出总数是 `40`，保留任务、表 v7 的范围和类型说明。放不下背景介绍，仍可继续看下一条。只把 `40` 改成 `31`，前两项就超了 1，程序抛出 `ValueError`。此时应缩减其他开销或重新取证，不能静默丢掉范围后照常建议改列。真实请求还得按目标模型对包含分隔符、工具定义等的整份输入[重新估算](https://platform.claude.com/docs/en/build-with-claude/token-counting)，给输出留空间。

### Structure：结构化输出

将筛选后的信息按分区组织，生成可读性强、模型友好的结构：

```
[Role & Policies]
你是一位资深 Python 数据工程顾问...

[Task]
如何优化 Pandas 的内存占用？

[Evidence]
表 v7，列 A，完整统计：最小值 0，最大值 3,000,000,000。
有符号 int32 上限为 2,147,483,647。

[Context]
user: 我在开发数据分析工具，使用 Python 和 Pandas
assistant: 不错的选择！接下来可以考虑数据清洗...
记忆: 已完成 CSV 读取模块的开发

[Output]
请基于以上信息，提供准确、有据的回答。
```

现在就能回答开头的问题了。按 [NumPy 的整数范围](https://numpy.org/doc/stable/user/basics.types.html)，这一列不能直接转为 `int32`。即使值都放得下，从每项 8 字节降到 4 字节，省下的 50% 也只针对这列的定宽数值区。整表还要算其他列和索引，可按列查看 [DataFrame.memory_usage](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.memory_usage.html)。

### Compress：兜底压缩

当候选超预算时，先删冗余、再抽取或摘要，保留决定、否定约束、日期、版本与来源映射；压缩后检查事实和任务表现，失败则回读原文或阻断。标注 `[... 内容已压缩 ...]` 只能说明发生了变换，不能证明保真，按字符截断也可能切断代码、引用或关键条件。

---

## 长时程任务的上下文策略

[MemGPT](https://arxiv.org/abs/2310.08560) 把有限上下文类比为主存，并通过分层记忆的换入、换出维持长任务状态；这个模型说明了为什么“保存全部历史”并不等于有效上下文。


单轮对话的上下文管理相对简单，真正的挑战是**长时程任务**——需要 Agent 在多个对话轮次、多次上下文重置中保持连贯性和目标导向。三种核心策略：

### 压缩整合（Compaction）

对话接近上限时，可以把摘要和少量近期材料放进新的上下文窗口。下图列的是希望留下的信息。若摘要把「不能转」写成「能转」，就要回查表 v7 的统计，核清后再继续。

```mermaid
sequenceDiagram
    participant C as 对话历史
    participant L as LLM（压缩）
    participant N as 新上下文窗口

    C->>L: 接近上限，触发压缩
    L->>N: 生成摘要 + 保留近期少量工件
    Note over N: 架构决策 + 未解决问题 + 实现细节
    Note over C: 丢弃：重复工具输出 + 噪声
```

调参建议：先优化**召回**（不遗漏关键信息），再优化**精确度**（剔除冗余）。一种"轻触式"压缩是只对"深历史中的工具调用与结果"做清理，保留所有决策性文本。

### 结构化笔记（Structured Note-taking）

Agent 可以在关键步骤后把信息写进**窗口外的持久化存储**，需要时再读。下面的 Markdown 笔记是格式示例，日期、进度和覆盖率均为虚构。

```markdown
---
id: note_20250119_153000_0
title: 重构项目 - 第一阶段
type: task_state
tags: [refactoring, phase1]
created_at: 2025-01-19T15:30:00
---

## 完成情况
已完成数据模型层重构，测试覆盖率 85%。

## 下一步
重构业务逻辑层，解决依赖冲突。
```

笔记按类型管理：`task_state`（进度）、`conclusion`（结论）、`blocker`（阻塞）、`action`（行动项）。每次新对话前，Agent 检索相关笔记注入上下文，实现跨会话的状态持续。

只取相关笔记能节约输入空间。要认定示例中的 85% 仍然有效，还得核对代码版本和对应的测试报告。

### 文件系统作为外部上下文

很多 Coding Agent 和通用 Agent 都把文件系统当作工作区，原因可以归纳为四点：

- **容量不受窗口限制**：大文件和冗长的工具输出可以写入文件，上下文里只保留路径和摘要，需要时再用列目录、搜索、读取指定行按需取回，这正是 JIT 上下文的做法。
- **跨会话读取有条件**：文件写在持久卷或项目目录，并且新会话仍有读取权限，才能取回计划和进度。临时工作区销毁后，光有路径也没用。
- **可检查、可回退**：人能直接打开查看 Agent 写了什么，配合版本控制可以对比和回滚，比不透明的记忆存储更容易审计。
- **接口通用**：读、写、搜索、执行脚本这一小组工具就能覆盖大量任务，不必为每种数据单独设计工具。

代价也要说清：需要[沙箱](agent-sandbox.md)和权限边界，防止误删、误改或越界读取；多个 Agent 同时写同一文件会冲突；文件多了以后要有目录和命名约定；查找依赖 Agent 自己的搜索策略，语义相近但措辞不同的内容不如向量检索容易找到，所以两者经常组合使用。

### 子代理架构（Sub-agent Architectures）

主代理（Orchestrator）把探索任务交给各有独立上下文的子代理（Sub-agents）。Anthropic 文中的回传摘要常为 1,000–2,000 tokens，下面是示意。实际长度取决于要保留哪些结论和出处。

```
主代理                子代理 A（代码分析）    子代理 B（文档搜索）
   │                        │                      │
   ├──── 任务分派 ──────────►│                      │
   │                        │◄── 代码探索 ─────────►│
   ├──── 任务分派 ──────────────────────────────►   │
   │                        │                      │
   │◄── 摘要（1500 tokens）──┤                      │
   │◄── 摘要（1200 tokens）──────────────────────── ┤
   │
   └── 综合推理 → 最终回答
```

优势：实现关注点分离，庞杂的搜索上下文留在子代理内部，主代理始终保持清晰的推理空间。特别适合需要并行探索的复杂任务（大规模代码库分析、多源研究综合）。

方法取舍的经验法则：

| 策略 | 适用场景 |
|------|----------|
| 压缩整合 | 需要长对话连续性，任务有"接力"需求 |
| 结构化笔记 | 有里程碑/阶段性产出的迭代式开发与研究 |
| 子代理架构 | 复杂研究与分析，能从并行探索中获益 |

---

## 相关性筛选的工程实践

相关性筛选是上下文工程的核心决策：什么信息该进窗口，什么信息该排除？

### 配置参数设计

以下数值只是一组教学配置，不是生产默认；保护信息预算、筛选阈值和权重都需用目标任务验证。

```python
@dataclass
class ContextConfig:
    max_tokens: int = 3000          # 最大 token 预算
    reserve_ratio: float = 0.2     # 为系统指令预留的比例
    min_relevance: float = 0.1     # 最低相关性阈值（低于此值直接过滤）
    enable_compression: bool = True
    recency_weight: float = 0.3    # 时间近因性权重
    relevance_weight: float = 0.7  # 语义相关性权重
    # 约束：recency_weight + relevance_weight == 1.0
```

这个类只记录配置，前面的 `select_packets` 不会自动读取它。按例子预留 3000 × 0.2 = 600 个 token，若实际指令要 650 个，就得重分配空间或停止。`min_relevance` 也要由调用方实际比较，且只用于可选材料。

### 动态相关性计算

已按空格分词的文本可以先试 Jaccard 相似度，即两个词集合的交集大小除以并集大小。下例只按空白切分。`calculate_relevance("列 A 范围", "列 A")` 得到 2/3，去掉两边的空格后，`"列A范围"` 和 `"列A"` 各自成了一个不同的词，得分变成 0。

```python
def calculate_relevance(content: str, query: str) -> float:
    # 简单实现：关键词重叠（Jaccard）
    content_words = set(content.lower().split())
    query_words   = set(query.lower().split())
    if not query_words:
        return 0.0
    intersection = content_words & query_words
    union        = content_words | query_words
    return len(intersection) / len(union) if union else 0.0

    # 生产环境可替换为：
    # embedding_similarity(embed(content), embed(query))
```

---

## 常见误区与最佳实践

**常见误区**

- 把"上下文工程"等同于"把更多信息塞进去"——上下文工程的核心恰恰是**精选**，而非堆砌
- 工具定义也占输入空间。工具越多、描述越相似，越要检查选错工具的情况
- 系统提示只写角色描述，缺少期望输出的具体信号——模型不会猜测你的意图
- 对话历史不做任何管理，随轮次增加直接导致上下文溢出
- 在长时程任务中依赖单次上下文窗口，不用笔记或压缩维持状态

**最佳实践**

- 系统提示分区组织（`[Role]`、`[Task]`、`[Evidence]`、`[Output]`），每个区块意义明确
- 先保留完成任务所需的工具，再根据漏选和误选的记录调整
- 按整份请求的实际长度管理历史。最近一轮也可能有一份超长的工具结果
- 长时程任务使用结构化笔记记录进度和阻塞，跨会话保持连贯
- 比较不同预算下的证据覆盖、回答质量、延迟和费用。窗口加大后仍要测是否用对了材料
- 用 A/B 测试比较不同的相关性权重配置，而非凭感觉设置

**面试常问要点**

- 上下文工程与提示工程的核心区别是什么？各自关注什么阶段？
- 什么是上下文腐蚀（Context Rot）？它的技术根因是什么？
- GSSC 流水线的四个阶段分别解决什么问题？
- JIT 上下文与预加载上下文各有什么优缺点，如何在实际中权衡？
- 面对长时程任务，压缩整合、结构化笔记、子代理架构分别适合哪些场景？
- 如何设计上下文的相关性筛选？有哪些常见的评分维度？

---

## 练一练

### 高频考点题 1：提示工程和上下文工程

按本文的分工，下面哪种说法正确？

- A. 提示工程是上下文工程的子集
- B. 上下文工程就是把提示词写得更长、更详细，覆盖更多情况
- C. 有了上下文工程就不需要写系统提示
- D. 两者完全无关

**答案：A。** 单轮任务精调提示词往往就够；多轮对话、多次工具调用之后，每一次推理调用里装什么才是关键。

### 高频考点题 2：窗口越大越好吗

模型支持 100 万 token 的上下文，于是把所有文档和历史都塞进去。主要问题是？

- A. 没问题，窗口够大就应该塞满
- B. 只会让速度变快
- C. 长上下文不保证被有效利用，噪声还增加成本和干扰
- D. 模型会自动忽略无关内容，只是推理成本会略微上升

**答案：C。** 工程上把上下文当作有限资源：用尽量少但信号密度高的 token 完成任务。

### 高频考点题 3：JIT 上下文

关于「即时加载」（JIT）上下文，下面哪种说法正确？

- A. 对按需加载的部分维护轻量引用，运行时用工具读取
- B. 推理前一次性加载所有可能相关的数据，避免运行时等待
- C. 完全不需要工具
- D. 一定比预先检索更快

**答案：A。** 实践中常用混合策略：预先加载少量高价值信息，其余按需探索。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [快手 AI 全栈一面：分布式锁、线程池与 AI 编码](../../../interview/kuaishou/ai/kuaishou-ai-20.md)
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [蚂蚁 Agent 一二面：Code Agent 与应用开发](../../../interview/antfin/ai/antfin-ai-2.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [VAST 后端一面：可观测性、AI Coding 与节点调度](../../../interview/vast/ai/vast-ai-1.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [阿里 Token Foundry AI 应用研发一面：Critic、上下文与幂等](../../../interview/alibaba/ai/alibaba-ai-17.md)
- [百度大模型研发一面：Context、Harness 与 RAG](../../../interview/baidu/ai/baidu-ai-1.md)
- [阿里 Agent 开发暑期实习一面](../../../interview/alibaba/ai/alibaba-ai-2.md)
- [字节抖音电商 Agent 一至三面：AI Coding、证据校验与长文档](../../../interview/bytedance/base/bytedance-base-63.md)
- [字节抖音电商 Agent 一面：分层、上下文与 GRPO](../../../interview/bytedance/base/bytedance-base-21.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../../interview/bytedance/base/bytedance-base-88.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [MemGPT: Towards LLMs as Operating Systems](https://arxiv.org/abs/2310.08560)
- [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)（原始研究，结论限定其模型和任务条件；本次核验于 2026-10-14）。
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)（Agent Harness 与 Evaluation Harness 的分工；本次核验于 2026-10-14）。
