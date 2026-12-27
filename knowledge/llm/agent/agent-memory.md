你上周的周报用表格。后来你确认「以后都用清单」，今天又说「这次按时间线写，只整理，不发布」。今天怎么写？下周没指定格式时，又该用哪一种？

今天按时间线写，不发布。下周如果授权和偏好都没变，就用清单。表格可能还在旧记录里，甚至检索时排第一。沿图右侧走一遍，看看它在哪一步该被排除。

![左侧是记忆分层：上下文窗口内的工作记忆，窗口外可有同任务检查点，长期存储可分情景、语义和感知记忆；右侧是生命周期：先限权筛选，再检索候选并核对版本后装入上下文、使用，产生写入候选后先校验授权、事实和保留政策，通过才更新，过期或不可信的被遗忘](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-memory-tiered-read-write-anim-v2.dark.png)
*图：左侧按用途分层，右侧是一次读写。检索返回的是候选，装入上下文前还要核对使用权限和有效版本。下排的校验针对新记忆能否写回。*

---

面试里讲记忆设计，先分清三件事。系统保存了什么？模型这次实际看见了什么？哪一条现在还能用？

> **30 秒答法**　先把当前任务的进度、限制和工具结果保存在会话状态里，挑出这一步需要的内容放进上下文。跨任务复用的偏好另存，记录是谁在什么时候确认的、适用到哪里。读之前限定授权范围，命中后核对版本和来源。临时例外只影响这次，不能覆盖长期决定。 写入要核对授权、事实和保留规则；可用小型常驻索引按需加载，后台整理需回看原记录并校验当前版本。

有的系统还会在会话开始时加载一小份索引，提示有哪些资料、去哪里查。这是一种加载方式。即使没有长期记忆，应用也能把当前会话的前几轮带到下一次请求里。

---

## 记忆的分层模型

[MemGPT](https://arxiv.org/abs/2310.08560) 区分主上下文和外部存储。模型可以通过函数调用管理记忆，运行时负责执行。要让模型读到外部记录，得先把相关内容送进上下文。作者后来[把框架称为 Letta](https://www.letta.com/blog/memgpt-and-letta)，保留 MemGPT 指代论文中的设计。


工程文章常借用工作记忆、情景记忆和语义记忆这些认知术语来区分信息用途；这里使用的是设计类比，不主张 Agent 与人类记忆机制等同。

下图把当前能用的信息和长期保存的内容分开画。会话状态也能写到窗口外的检查点，供同一任务恢复。是否跨任务复用和是否写盘是两件事。图中的 TTL（生存时间）需要应用配置和执行。

```
┌────────────────────────────────────────────────────┐
│                 Agent Memory System                │
│                                                    │
│  ┌──────────────────┐   ┌────────────────────────┐ │
│  │   工作记忆        │   │       长期记忆           │ │
│  │   Working Memory │   │                        │ │
│  │                  │   │  ┌──────────────────┐  │ │
│  │ · 当前对话上下文  │   │  │  情景记忆           │  │ │
│  │ · 任务中间状态   │◄──┤  │  Episodic Memory  │  │ │
│  │ · 临时变量       │   │  ├──────────────────┤  │ │
│  │                  │   │  │  语义记忆           │  │ │
│  │  TTL 自动清理    │   │  │  Semantic Memory  │  │ │
│  │  容量按预算配置  │   │  ├──────────────────┤  │ │
│  └──────────────────┘   │  │  感知记忆           │  │ │
│                         │  │  Perceptual Memory│  │ │
│                         │  └──────────────────┘  │ │
│                         └────────────────────────┘ │
└────────────────────────────────────────────────────┘
```

| 类型 | 持久性 | 典型内容 | 存储方案 |
|------|--------|----------|----------|
| 工作记忆 | 当前任务或会话，可设 TTL | 当前对话、任务状态 | 进程内或可恢复状态存储，按故障恢复需求选择 |
| 情景记忆 | 长期 | 具体交互事件、时序经历 | 可过滤的持久存储；是否加检索索引按需求决定 |
| 语义记忆 | 长期 | 用户偏好、领域知识、规则 | 文档、关系、向量或图索引的可配置组合 |
| 感知记忆 | 动态管理 | 图片、音频等多模态数据 | 对象存储与可选的多模态索引 |

---

## 工作记忆：短期上下文管理

以周报为例，当前任务要用到「按时间线写」和「不发布」。即使对话很长、早期消息已被裁掉，恢复时仍要拿到这两条限制。工作记忆的管理要考虑两件事。

- **容量上限**：按上下文预算、检索延迟和会话并发配置，防止无限增长
- **TTL 机制**：每条记录可带生存时间；时长来自业务有效期与合规要求

当容量接近上限时，策略可以按任务状态、保留期限和可恢复性决定压缩或移除内容，而不是默认只做先进先出截断。

TF-IDF 是**稀疏词法检索**，用词频和逆文档频率给词项加权。遇到同义改写，是否值得加稠密检索，要在有标注的查询集上比较。下面是一个已授权会话内的**接口伪代码**，展示先清过期项、再按容量淘汰、最后按需排序。`MemoryConfig`、`MemoryItem`、淘汰、词法检索和排序策略都要由应用实现。不能把唯一一份禁止发布的任务约束交给低优先级淘汰逻辑。

```python
class WorkingMemory:
    def __init__(self, config: MemoryConfig):
        self.config = config
        self.max_capacity = config.working_memory_capacity
        self.max_age_minutes = config.working_memory_ttl
        self.memories = []

    def add(self, memory_item: MemoryItem) -> str:
        self._expire_old_memories()               # 先清过期
        if len(self.memories) >= self.max_capacity:
            self._remove_lowest_priority_memory() # 再清低优先级
        self.memories.append(memory_item)
        return memory_item.id

    def retrieve(self, query: str, limit: int, **kwargs) -> list:
        self._expire_old_memories()
        lexical_candidates = self._tfidf_candidates(query)
        # rank_policy 在带标注的业务查询集上选择特征、过滤条件和顺序。
        return self.config.rank_policy.rank(
            query=query,
            candidates=lexical_candidates,
            limit=limit,
        )
```

---

## 长期记忆：情景与语义

[Generative Agents](https://arxiv.org/abs/2304.03442) 的原始架构把记忆流、基于相关性/近期性/重要性的检索、反思与规划连接起来，说明长期记忆还需要召回和写回策略。


### 情景记忆（Episodic Memory）

情景记忆存储具体交互事件与时间元数据。实现可以从一个支持租户、会话和时间过滤的关系或文档存储开始；只有业务查询需要语义相似召回时，再增加稠密向量索引。时间、相关性和业务重要性可以作为候选特征，但“更新”不等于“更相关”，应以带“应召回 / 不应召回”标注的查询集选择过滤与排序策略。

### 语义记忆（Semantic Memory）

语义记忆保存获准跨任务使用的事实、偏好或规则。周报格式只需按用户和用途查当前值。下面用 Python 3 演示更麻烦的一种情况。检索索引里还留着旧值，偏好记录却已经确认第 2 版生效。先猜一下，只召回相似度最高的第 1 版会怎样。

假设服务端已按租户、用户和权限限定范围。候选按 `(版本, 周报格式, 模拟相似度)` 给出。

```python
hits = [(1, "表格", 0.98), (2, "清单", 0.76)]

def choose_format(candidates, current_version, this_time=None):
    if this_time is not None:
        return this_time  # 本次明确指定，不改长期记录
    if current_version is None:
        return "先核对"
    values = {fmt for ver, fmt, _ in candidates if ver == current_version}
    return values.pop() if len(values) == 1 else "先核对"

print(choose_format(hits, 2, "时间线"))
print(choose_format(hits, 2))
print(choose_format(hits[:1], 2))
```

依次输出 `时间线`、`清单`、`先核对`。第一行用这次指定的格式，第二行按当前版本取值，第三行只命中已失效的表格。同一有效版本若出现两种相互矛盾的格式，也返回 `先核对`。缺当前值就回到获准的原始记录核对，仍找不到再询问。示例只选格式，版本来自已确认的偏好记录，相似度是演示数。发布仍须单独授权。

若要按意思找相近记录，可以增加向量索引。要查明确的实体关系，可以建关系表或图索引。下图把两路索引分开画：获准输入后分别建向量候选和实体关系候选，每路都先校验再写入。实体抽取可直接读原文，不要求先生成向量。简单键值偏好可以跳过这两路。

![获准输入先按目的选择索引。需要语义匹配时由文本生成向量；需要明确关系时由原文抽取实体和关系，不依赖先向量化。两路分别验证授权、事实与存留策略后写入可选索引；普通键值偏好可以跳过这两路。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-memory-index-paths-v1.dark.png)

下面是合并两路候选的**伪代码**。两路查询都应限定在当前用户有权读取的范围内。检索、去重和排序方法依赖应用实现。排名之后仍需核对来源、版本和有效期，才能装入上下文。

```python
def retrieve(self, query: str, limit: int) -> list:
    candidate_limit = self.config.candidate_limit(limit)
    vector_results = self._vector_search(query, candidate_limit)
    graph_results  = self._graph_search(query, candidate_limit)
    return self.config.rank_policy.rank(
        query=query,
        candidates=deduplicate(vector_results + graph_results),
        limit=limit,
    )
```

图检索能表达向量相似度无法直接回答的显式关系，但不代表它应占固定权重。合并前还要处理两路分数是否可比，并按查询类型验证排序质量。

---

## OpenClaw：持久笔记、检索索引与当前上下文

具体产品的记忆可以用文件保存，而不是必须另建向量数据库。以 2026-11-04 核验的 [OpenClaw Memory 文档](https://docs.openclaw.ai/concepts/memory)为例，工作区的 `MEMORY.md` 保存经过整理的持久事实与决定，`memory/YYYY-MM-DD.md` 保存较详细的每日观察和上下文；当前文档另用可选的 `USER.md` 管理稳定偏好等用户资料。这是该产品的约定，不是所有 Agent 的标准文件布局。

| 层次 | 在这个例子中的职责 | 不能据此推断什么 |
|---|---|---|
| 持久笔记 | 保存可回读的事实、决定和日常记录 | 磁盘上有文件，不等于内容已经进入本轮模型输入 |
| 检索索引 | 为笔记切块，建立关键词与可选的向量表示，按查询找候选 | 相似度高不等于事实正确，也不代替访问权限 |
| 当前上下文 | 使用受预算约束的已加载笔记、召回片段和近期消息 | 没有加载的历史不能被当成模型此刻已知的信息 |

[内置记忆引擎文档](https://docs.openclaw.ai/concepts/memory-builtin)说明默认索引采用每个 Agent 的 SQLite 数据库，支持的版本也可按 Agent 的存储配置使用 PostgreSQL。向量检索取决于嵌入能力和配置，文件本身与向量索引并不是二选一。选择 `memory-core` 插件时，`memory_search` 用于找相关笔记，`memory_get` 可读取指定文件或行范围。其他插件的工具可能不同。索引、提供商或模型变化后，还要核对索引兼容性与重建状态。

压缩前的 memory flush 只是给持久化增加一次机会。文件型 Memory Core 需要可写工作区，其他插件可能使用自己的持久化工具；跳过或失败不能证明事实已经保存。会话 transcript、压缩摘要与长期笔记各有职责，具体压缩机制见[上下文压缩、摘要与裁剪](../prompt/prompt-context-compression.md)。

教学上可以用“本次只整理材料，不发布”检查这套分工：先把它作为当前任务约束保留，不把临时要求误写成永久偏好；压缩后检查约束与来源是否仍可回读。跨会话需要使用某条事实时，再检查其有效期、来源和授权。若文件超过启动加载预算，OpenClaw 可能只截短注入上下文的副本；原文件仍在，并不代表模型已经看到了被省略的部分。

---

## 向量检索在 Agent 记忆中的应用

这里讨论的稠密向量检索（Dense Vector Retrieval）通过稠密向量间的相似度找到候选。先按服务端确认的租户、主体、权限和有效期限定搜索范围，再在范围内找相似内容。装入上下文前复查当前授权、版本和来源。精确标识符和数字可以按字段匹配，碰到「不发布」这类约束还要读原句，不能靠相似度判断允许什么。

### 嵌入与检索流程

下图中的向量是示意值，最后一步只返回候选。即使找到「是 Python 开发者」这句话，也还缺少能证明熟练程度的材料。要确认模型看到了什么，应在获准的范围内核对本次输入实际包含的记录和版本。

![存储阶段：Agent 对已校验且获准写入的记录生成向量，再将向量和元数据写入可选索引。检索阶段：先限权，再把用户问题编码为查询向量，索引只返回候选记录及相似度。候选需再核授权、版本和来源才能用于上下文；相似度不是事实正确性的证明。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-memory-vector-candidate-v1.dark.png)

### 三种嵌入方案对比

| 方案 | 表示方式 | 运行依赖 | 主要边界 | 评估重点 |
|------|----------|----------|----------|----------|
| 托管嵌入 API | 稠密向量 | 网络与外部服务 | 数据边界、版本与计费 | Recall@k、延迟、失败率与权限隔离 |
| 本地嵌入模型 | 稠密向量 | 本地模型运行时 | 算力、模型升级与索引迁移 | 同一查询集上的召回、吞吐与资源占用 |
| TF-IDF | 稀疏词法向量 | 词表与本地索引 | 同义改写召回较弱 | 标识符、数字、专有名词及词法召回 |

这些方案不是固定降级链。只有使用同一向量索引的文档与查询才需要兼容的嵌入模型和预处理；不同租户、记忆类型或索引可以有各自版本。切换某个稠密嵌入模型时，应为受影响的索引做版本化迁移或重建，避免混用不可比较的向量。

---

## 记忆存储与召回：生命周期管理

下图把流程拆成编码、存储、检索、整合和删除。所有持久写入都要核对授权、事实与保留条件，包括直接写入情景或语义记忆、工作记忆整合及从情景提炼知识。图上所有持久路径都过门槛，拒绝时不写。

![输入先提取元数据和可选索引表示，再按临时任务、情景事件或可复用知识路由。任何持久写入，包括直接事件/知识与工作记忆整合候选，都经过同一授权、事实与保留政策校验；校验通过才写情景或语义存储。情景可经审核整合为语义知识。查询先限权得到候选，核对后装入使用；过期清理覆盖工作、情景、语义以及其派生索引。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-memory-lifecycle-gate-v1.dark.png)

### 记忆整合（Consolidation）

“整合”可以作为业务策略：例如，在用户授权、事实校验与保留期限检查通过后，把会话事件写入长期存储，或将多次出现的候选事实送入人工/规则审核。它不是自动正确的认知规律；召回次数或模型给出的重要性分数都不能单独证明事实应被永久保存。

以下整合与后文清理都是**接口伪代码**。`memory_tool` 和 `policy` 由应用提供。工具端要对每次写入重查条件，不能只凭调用方传来的校验结果放行。

```python
# 只有授权、事实校验与保留政策都通过，才允许写入长期存储。
memory_tool.execute("consolidate",
    from_type="working",
    to_type="episodic",
    item_id=item_id,
    authorization=policy.authorization_for(item_id),
    validation=policy.validation_for(item_id),
    retention=policy.retention_for(item_id),
)

# 抽象知识也要保留证据与来源版本，不能只看召回次数或模型分数。
memory_tool.execute("consolidate",
    from_type="episodic",
    to_type="semantic",
    item_id=item_id,
    evidence_ids=verified_evidence_ids,
    source_version=source_version,
)
```

### 记忆要少而准：Anthropic 的 dreaming 实验

Anthropic 在 2026 年 11 月的[记忆实验总结](https://www.anthropic.com/research/components-of-agent-memory)里，把日志、笔记、整理出的资料（如 wiki）和会话开始时预先载入的内容分开讨论。这是按信息如何整理和加载来分，与前面按用途分的情景记忆、语义记忆并不冲突。下面几组实验回答的问题各不相同。

- **哪些内容值得存。** 在《宝可梦 红》中，作者各取一局，在约 1 万步时比较记忆目录。Sonnet 3.7 在 225 个文件夹里写了 413 个文件，拿到 1 枚徽章。Fable 5 在 2 个文件夹里写了 9 个文件，另有顶层 `global.md`，拿到 4 枚。位置等信息每回合都能看见，旧笔记反而容易过期。两局用的模型也不同，不能把徽章差距归因于文件数。
- **写入规则也要对照。** CL-Bench 1.0 的数据库任务每题开新会话，答完会给正确解，记忆目录可以跨题保留。相比只告知目录可用，限定「只记失败」让 Opus 4.7 和 Opus 5 从记忆中得到的增益变小。同一任务中，提醒 Sonnet 4.6 答前先读笔记、检验猜想却有帮助。授权和保留规则仍应由系统执行。
- **离线整理（dreaming）能查出什么。** Letta 和加州大学伯克利分校的研究者提出了 [sleep-time compute](https://arxiv.org/abs/2504.13171)，在交互间隙预先整理上下文。这里的 dreaming 用类似思路核对已有笔记。一次游戏中，模型把地标记在月见山的另一侧，误以为已经过山，走下单向台阶又回到了来路。对照原始会话记录修正笔记后，模型返回洞口，后来到达下一座城市。能纠正这次误记，靠的是原记录中有可核对的线索。
- **wiki 在哪些任务上有用。** 作者用 Stainless 的内部资料出 25 道题，让 Opus 5 分多次会话建 wiki。建库从 2 次会话增至 128 次时，只用 wiki 答题满足的评分项占比从 13% 增至 48%，搜索加 wiki 从 54% 增至 61%，只用搜索为 53%。这些比例按评分项算，不能换算成答对了几道整题。作者还报告组合方式每题约省 2 万 token，建库和维护要另外算。另一个 LAB 任务的大多数证据在单份文档里，wiki 没显示明确收益。还有一个 LAB 任务的 wiki 比原文档还大。
- **开局加载多少。** 把错笔记放在每次都读的位置，错误就会跟着进入后续会话。[Claude Code 自动记忆](https://code.claude.com/docs/en/memory)开启时，会话启动只载入 `MEMORY.md` 开头的 200 行或 25 KB，先达到哪个就停。细节可以放到按需读取的文件里。这个限制只适用于这里说的自动记忆。

回到周报。日志能证明用户当时说过什么，却不能保证那条偏好今天还有效。后台整理可以合并旧笔记，也可能晚于用户的新决定。若整理任务按第 1 版生成摘要，写回时已是第 2 版，就要停下重查。常驻索引保持简短，整理的计算成本和生效延迟也要算进去。

---

## 当前问题要不要检索长期记忆

先分开“写什么”与“读什么”。写入侧从对话中提取候选事实、偏好、决定或经历，保存主体、来源、时间、有效期与证据；区分用户明确确认的事实、模型推断和当前任务的临时要求，通过授权与事实检查后才落长期存储。短期状态则按会话保存消息、任务进度与工具结果，需要故障恢复时使用持久检查点。LangGraph 的[记忆概念文档](https://docs.langchain.com/oss/python/concepts/memory)将线程内状态和跨线程长期存储分开，并区分响应路径写入与后台写入；这是一种实现参照，不要求所有系统使用该框架。

读取侧可从三类查询开始设计路由：

- “按我上次确认的格式写周报”：明确依赖历史偏好，需要检索当前用户获准的长期记忆。
- “把下面这段话翻译成英文”：输入通常已经自足，可先不检索长期记忆，减少无关历史干扰。
- “继续之前那个方案”：存在历史依赖但指代不清，可先在当前会话解析；仍不确定时检索相关任务或澄清，不能随意选一份旧方案。

这些是教学例子，不是万能分类规则。路由可以组合显式历史指代、任务类型、当前上下文是否足够，以及受约束的模型分类；把选择记录成 `need_memory/reason/scope/query`，范围由服务端身份与授权决定。召回后仍检查主体、时效和冲突，未找到记忆就说明缺失，不能把“检索过”当成“已经记得”。

用“应检索/不应检索”样本分别评估漏检、误检及端到端结果：漏检可能忽略用户已确认约束，误检可能注入过期或无关事实。对依赖历史的高风险任务，路由不确定时优先受限检索或澄清；对自足输入则比较关闭检索的基线。检索命中率高并不等于这条路由有用，最终要看答案是否采用了正确且获准的记忆。

## 记忆压缩与遗忘

过期的表格偏好即使还在旧索引里，也要立即停止把它当作现行格式。停用、清理索引、删除原记录是不同的动作。确认删除请求及其范围后，先停止使用相应内容，再按授权和保留规则处理原文、索引、缓存和衍生摘要。备份另查保留周期，恢复后要重新应用删除记录，不能承诺删掉一条向量就清除了所有副本。

### 三种可配置的删除策略

| 策略 | 触发条件 | 清理目标 | 适用场景 |
|------|----------|----------|----------|
| 基于重要性（importance_based） | 按需 | importance < threshold 的记忆 | 清理噪声 |
| 基于时间（time_based） | 定时 | 超过 N 天未更新的记忆 | 清理过时信息 |
| 基于容量（capacity_based） | 容量接近上限 | 重要性最低的若干条 | 防止存储溢出 |

以下是策略调用示意，需由应用实现 `memory_tool` 和 `policy`。先按保留规则确定可清理范围，再在范围内选条目。

```python
# 所有阈值与期限均来自 MemoryPolicy，而不是通用常量
memory_tool.execute("forget", strategy="importance_based", threshold=policy.min_importance)

memory_tool.execute("forget", strategy="time_based", max_age_days=policy.max_age_days)

# 容量管理：清理最不重要的条目
memory_tool.execute("forget", strategy="capacity_based", threshold=policy.capacity_trim_ratio)
```

### 时间不是通用排名答案

时间可以用于强制过期、按有效期过滤，或作为某类查询的排序特征，但不应默认套用指数衰减。长期事实、临时会话状态、合规到期数据和“最近一次操作”查询需要不同语义。应先定义查询与失效规则，再用标注集验证是否需要时间特征以及如何使用。

---

## 常见误区与最佳实践

**常见误区**

- 将所有对话消息无差别地存入长期记忆，导致噪声淹没有效信息
- 忽略记忆整合步骤，工作记忆满了就直接丢弃，丢失重要上下文
- 混用不兼容的嵌入空间。即使两个模型输出维度相同，也不能据此断定向量可直接比较
- 遗忘时只删除文档存储，忘记同步清理向量库，产生"僵尸向量"
- 多用户场景下不做记忆隔离，用户数据相互污染

**最佳实践**

- 根据业务保留政策选择重要性、时效和授权字段，不把模型分数直接当作保留许可
- 工作记忆与长期记忆的介质按恢复、延迟、合规和查询需求选择
- 对每个向量索引记录嵌入模型与预处理版本；升级时迁移受影响索引
- 定期执行整合（consolidate）与遗忘（forget），维持检索质量
- 多用户部署同时执行授权检查、租户过滤和存储分区；`user_id` 或 namespace 不能替代访问控制

**面试常问要点**

- Agent 记忆为什么要分层？工作记忆与长期记忆各自的工程特点是什么？
- 向量检索如何解决语义匹配的问题？TF-IDF 和稠密向量的核心区别是什么？
- 记忆遗忘机制有哪些策略？时间衰减和重要性评分如何结合使用？
- 为什么“更近”不能直接等同于“更相关”，检索排序应如何用标注集验证？
- 多用户 Agent 系统中，记忆隔离的常见方案是什么，需要注意哪些坑？

---

## 工具结果、持久记忆与 token 节省分开验证

一次 [ReAct](https://arxiv.org/abs/2210.03629) 风格的执行会反复产生动作与观察。按授权和保留要求保存必要的工具请求、结果、时间、状态和来源。工作上下文只保留继续任务需要的精确字段、摘要与引用。请求和结果要能配对，未确认写入不能压成「已经完成」。摘要会丢信息，任务限制、幂等键和结果未知等状态要独立保存，执行前重新鉴权。关键证据缺失时回源或停止。

[LangGraph Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)区分 thread 内图状态的 checkpointer 与跨 thread 的应用 store；这说明短期恢复状态和长期可复用信息的职责不同，不表示这些组件自动提供租户授权。长期保存事实要核对来源、有效期与允许用途，检索时按任务和权限取回；ReAct 循环本身也不规定必须用哪一种数据库或向量索引。

报告“节省 token”时先固定任务集、模型/分词口径、工具与知识版本、成功判定及重试策略。分别统计输入、输出、摘要生成和重试消耗，再比较总成本、任务成功率、关键约束遗漏与延迟；压短输入却增加多轮重试，不一定更省。没有基线、样本与测量记录时，只能说明优化方法，不能把一个节省百分比当作已验证成绩。


## 练一练

### 高频考点题 1：TF-IDF 是不是语义检索

工作记忆用 TF-IDF 给候选记录排序。下面哪种说法正确？

- A. TF-IDF 是一种语义检索，能通过词频统计识别同义词
- B. TF-IDF 和 Embedding 检索效果完全相同
- C. TF-IDF 是稀疏的词法检索，不应称为语义检索
- D. TF-IDF 只能用于长期记忆

**答案：C。** 需要处理同义改写时，再增加向量检索；用哪种、按什么排序，要在带标注的业务查询集上选。

### 高频考点题 2：遗忘策略

记忆库越来越大、检索结果越来越差。下面哪一项不是文中介绍的删除策略？

- A. 按随机：每天随机删除 10% 的记录
- B. 按时间：清理超过 N 天未更新的记录
- C. 按容量：接近上限时清理重要性最低的若干条
- D. 按重要性：清理重要性低于阈值的记录

**答案：A。** 遗忘是保持记忆系统健康的必要手段，但阈值和期限要来自业务策略，不是通用常量。

### 高频考点题 3：时间衰减能不能默认用

给所有长期记忆默认套一个「越久越不重要」的指数衰减排序，问题在哪里？

- A. 没问题，越新的信息越重要，衰减正好符合直觉
- B. 指数衰减计算太慢
- C. 不同记忆的时间语义不同，应先定义失效规则再验证
- D. 时间对记忆没有任何作用

**答案：C。** 时间可以用于强制过期、按有效期过滤，或作为某类查询的排序特征，但不是通用的排名答案。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [拼多多 AI Agent 岗两轮技术面：RAG、多 Agent 与系统能力](../../../interview/pinduoduo/ai/pinduoduo-ai-1.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../../interview/jd/ai/jd-ai-8.md)
- [字节 Agent 开发二面（2026 年 7 月）](../../../interview/bytedance/base/bytedance-base-7.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [OPPO AI 全栈一面：Prompt 到 UI、RAG 与前端性能](../../../interview/oppo/ai/oppo-ai-2.md)
- [美团 AI 全栈日常实习一面：记忆、Skill 与链表合并](../../../interview/meituan/ai/meituan-ai-11.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [小红书 Agent 开发一面：多智能体、Memory 与广告投放优化](../../../interview/redbook/ai/redbook-ai-1.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [快手 Data Agent 一面：记忆、循环与 Subagent](../../../interview/kuaishou/ai/kuaishou-ai-16.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [美团本地核心一面：缓存一致性、库存故障与 Agent 记忆](../../../interview/meituan/ai/meituan-ai-4.md)
- [阿里 Agent 开发暑期实习一面](../../../interview/alibaba/ai/alibaba-ai-2.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [蚂蚁大模型应用秋招一面：记忆评测、事务日志与消息积压](../../../interview/antfin/ai/antfin-ai-11.md)
- [快手二面：事务快照、缓存与 Agent 项目复盘](../../../interview/kuaishou/ai/kuaishou-ai-23.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
- [科大讯飞 Java 开发一面：Agent 项目与 AI 编程复盘](../../../interview/iflytek/java/iflytek-java-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [MemGPT: Towards LLMs as Operating Systems](https://arxiv.org/abs/2310.08560)
- [Anthropic — The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)（2026-11-06）
- [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442)
- [LangGraph — Persistence：checkpointer 与 store](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OpenClaw — Memory：笔记、加载预算与记忆工具](https://docs.openclaw.ai/concepts/memory)（滚动文档，2026-11-04 核验）。
- [OpenClaw — Builtin memory engine：文件索引与存储后端](https://docs.openclaw.ai/concepts/memory-builtin)（滚动文档，2026-11-04 核验）。
- [LangChain：短期、长期与记忆写入策略](https://docs.langchain.com/oss/python/concepts/memory)（相关小节核验于 2026-12-15）。
