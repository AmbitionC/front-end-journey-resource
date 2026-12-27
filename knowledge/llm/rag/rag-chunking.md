文本分块（Chunking）是把长文档转换成可检索单元的过程。它不是简单按字符“切碎”，而是在模型上下文、Embedding 限制、检索粒度和语义完整性之间寻找平衡。

例如，普通成员问“导出按钮在哪儿，我能用吗？”手册先写“在报表页点导出”，接着写“只有管理员能导出”。只找到前一句，能说出按钮在哪儿，却答不了这个人能不能用。

## 一、为什么不能整篇直接入库

把一整篇长文编码成一个向量，会把多个主题压缩到同一表示中。查询只涉及一个小节时，整篇文档的平均语义可能不够接近；即使召回，送入模型的无关内容也会增加噪声和 token 成本。

反过来，把每句话都独立入库也容易丢失标题和限定条件。要答全开头那两个问题，得把操作说明和角色限制一起找出来。

因此，一个好 chunk 应该同时满足：

- 能独立表达一个相对完整的事实或子主题。
- 足够小，便于精确检索和放入上下文。
- 保留标题、来源、位置和权限等必要背景。
- 边界稳定，源文档更新后可以增量重建。

![同一段560 token文本按固定200 token、递归段落、滑动200 token且重叠40 token切分时，窗口边界与证据覆盖不同。滑动四块共680 token，可能重复召回；窗口2、3共享步骤的320–360，步骤的300–320仅在窗口2。目录、出处、权限作为关联元数据，检索时实际执行授权过滤。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-chunking-boundaries-overlap-anim-v2.dark.png)
*图：看红线：固定窗口会把句子切开；按结构切分让操作步骤和“仅管理员”留在同一块，每块都带标题路径。*

图中用 560 个 token 示意一段手册的结构。位置从 0 算起，右端点不计入。步骤占 `[300,460)`，“仅管理员”占 `[460,560)`，合起来有 260 个 token。哪怕相邻窗口重叠了 40 个 token，宽度只有 200 的单个窗口也装不下这两部分。图中按段落切成两块，前提是上限容得下各段和附加的标题。上限更小时，就要在检索后补齐相邻证据。

## 分块与 Embedding 分别在什么时候做

常见离线摄取顺序是解析、清洗、结构分块，再对最终 chunk 编码并保存向量；在线查询则对用户问题编码，搜索兼容的文档向量。二者必须遵守模型的 query/document 输入约定与版本，维度相同本身不代表表示空间兼容。[Sentence Transformers 语义检索说明](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)区分对称与非对称任务，以及查询和文档的编码角色。

分块不必调用生成式大模型：固定窗口和递归结构分块可由确定性代码完成；语义分块可能先用句向量找边界，得到最终块后再按索引协议编码；让 LLM 判断主题边界只是另一种可选方法，需要额外评估一致性、成本与延迟。不能把“分块之前做过句向量”误称为最终索引向量已生成，也不能从项目叫 Agentic RAG 推断其采用 LLM 分块。[LangChain 分块类型说明](https://docs.langchain.com/oss/python/integrations/splitters/index)

## 二、长度必须按 token 评估

模型限制通常以 token 计算，而不是字符或字节。同样长度的中文、英文、代码和表格可能对应不同 token 数。

切块时按 Embedding 模型的 tokenizer 计入正文、实际拼入的标题和前缀，组装答案上下文时再用生成模型的计数方法核算。下面的类型只描述配置。

```ts
type ChunkLimits = {
  targetTokens: number;
  maxTokens: number;
  overlapTokens: number;
};
```

`targetTokens` 是希望达到的大小，`maxTokens` 是绝不能超过的上限。先按自然结构组织，再在超长节点内部继续拆分；不要为了固定 512 token 强行切断一个尚未结束的句子。

没有适用于所有语料的最佳值。初始参数只是实验起点，最终要通过真实检索评测选择。

## 三、固定长度切分

固定 token 窗口实现简单、吞吐稳定，适合结构很弱的纯文本或作为基线。

可以把下一段单独存成 `windows.ts`，在 Node.js 22.18 及以上的 22.x 版本运行 `node windows.ts`。用 0 到 559 代表图里的 token 位置，观察每个窗口的起点和长度。

```ts
function slidingWindows(tokens: number[], size: number, overlap: number) {
  if (!Number.isSafeInteger(size) || !Number.isSafeInteger(overlap) ||
      size <= 0 || overlap < 0 || overlap >= size) {
    throw new Error("INVALID_WINDOW");
  }
  const chunks: number[][] = [];
  const step = size - overlap;
  for (let start = 0; start < tokens.length; start += step) {
    chunks.push(tokens.slice(start, start + size));
    if (start + size >= tokens.length) break;
  }
  return chunks;
}

const positions = Array.from({ length: 560 }, (_, i) => i);
const windows = slidingWindows(positions, 200, 40);
console.log(windows.map(w => [w[0], w.length]));
```

输出是 `[[0,200],[160,200],[320,200],[480,80]]`，每对数字表示起点和长度。最后一个窗口只剩 80 个位置。四块总长 680，多出的 120 来自三处各 40 的重叠。

固定窗口可能切断句子、列表或代码块。若一个汉字对应多个 token，分别解码截断的片段还可能出现乱码，见 [LangChain 的按 token 切分说明](https://docs.langchain.com/oss/python/integrations/splitters/split_by_token)。

### 结构化数据为何有时能按固定行组切

“固定分块”要先说明固定的是 token 窗口还是完整记录数。若每条记录相对独立、字段稳定且长度接近，可以把固定数量的完整记录打包，在每块重复表名、列头和单位，并用 token 上限兜底；这样实现简单、边界容易复现。它不等于每隔若干字符就把 JSON 对象或表格行切断。结构化内容按对象、数组元素、标题等边界切分的依据，可参照 [LangChain 文档结构分块说明](https://docs.langchain.com/oss/python/integrations/splitters/index)。

例如工单列表可按完整工单打包，但一张工单含很长的评论链、跨行表头或引用另一行的限制条件时，固定行数也会破坏回答所需上下文。此时先恢复记录及关系，保留父子 ID，超长记录内部再递归拆分并按需回读父块。需要统计整表结果时应交给 SQL 等计算路径，不能靠分块召回的样本完成全量聚合。这里是条件化教学方案，不表示某个原项目已经采用或证实最优。

## 四、递归结构切分

递归切分遵循“先大结构，后小结构”：

1. 按文档、章节或 Markdown 标题分组。
2. 超长章节按段落拆分。
3. 超长段落按句子拆分。
4. 单句仍超长时，才按 token 硬切。

```ts
const separators = [
  /\n#{1,6}\s/, // Markdown 标题
  /\n\n+/,      // 段落
  /(?<=[。！？.!?])\s*/, // 句子：实际实现需按语言优化
];
```

真实解析器不应只靠一个正则。Markdown、HTML、PDF、代码和表格应先转换成带类型的文档树，再按节点类型切分。

这种策略通常是技术文档和知识库的稳健起点：边界可解释、实现成本适中，也方便把标题路径附加到 chunk。

## 五、语义切分

语义切分先对句子或小段落生成向量，再根据相邻单元的相似度变化寻找主题边界。它可以识别没有明显标题的主题转换。

基本流程：

1. 将文档拆成句子或小段。
2. 计算每个单元的 Embedding。
3. 计算相邻单元的相似度或距离。
4. 当距离超过阈值时建立边界。
5. 对过小块合并，对过大块递归拆分。

语义切分增加了 Embedding 成本和参数复杂度。阈值依赖模型与语料；短句、列表和代码也可能产生不稳定边界。适合长叙述文档，不一定适合每个知识库。

## 六、结构感知切分

不同内容类型需要不同的最小语义单元：

### Markdown / HTML

保留标题层级、列表、引用和代码块。一个代码块不要从中间切开；链接文本与目标应同时保留。

### PDF

先处理页眉页脚、双栏、断行和 OCR。页码只是来源元数据，不应成为唯一边界；同一段跨页时应重新拼接。

### 表格

保留列名。大表可以按行组切分，但每块都带表名、列头和关键单位。把表格展平成无列名文本会失去含义。

### 代码

按文件、类、函数或 AST 节点切分，并附带模块路径、符号名和依赖关系。固定字符切分容易破坏语法。

### FAQ

一个问题与完整答案通常是天然 chunk。相似问法可以作为检索别名，但不要复制成多个相互竞争的答案。

## 七、Overlap 的作用与代价

重叠让边界附近的信息同时出现在相邻 chunk 中，减少一句话被切断后无法理解的问题。若块大小为 $S$、重叠为 $O$，步长为：

$$
\text{step}=S-O
$$

固定块长时，重叠越大，步长越小。长文往往会多切出几块，增加索引和编码开销。即使块数没变，重复内容也可能变多。近重复结果还会挤占 top-k。

更合理的策略是：

- 优先用结构边界避免切断语义。
- 只在固定/递归窗口边界使用有限重叠。
- 只合并同一租户、同一文档版本中可访问的相邻块，按原文位置去掉重叠部分。
- 对候选做去重或 MMR，避免上下文被重复内容占满。

重叠是边界保险，不是越大越好。

## 八、父子块与邻域扩展

一个实用方案是“用小块检索，用大块回答”：

- 子块较小，向量更聚焦，用于相似度搜索。
- 父块保留完整章节或较长上下文。
- 命中子块后，返回父块或相邻窗口给生成模型。

```ts
type Chunk = {
  id: string;
  parentId?: string;
  documentId: string;
  text: string;
  start: number;
  end: number;
};
```

命中“点导出”的子块后，先给扩展范围设上限，在回读时对同一版本的父块或邻块复核当前权威授权策略，再按原文偏移去重、计入实际送入模型的预算，补入获准读取的“仅管理员”。如果限制条款没有进入最终上下文，就不能凭按钮说明断言普通成员可以导出。真正执行导出时，还要由业务系统校验当前权限。

## 九、元数据是 chunk 的一部分

每个 chunk 至少应记录：

```json
{
  "id": "doc_42:v3:chunk_018",
  "documentId": "doc_42",
  "sourceVersion": "v3",
  "headingPath": ["安装", "鉴权"],
  "position": 18,
  "page": 12,
  "language": "zh-CN",
  "tenantId": "tenant_a",
  "acl": ["developer"],
  "chunkerVersion": "markdown-recursive-v2"
}
```

图中的“带元数据入库”指文本向量和元数据关联保存。标题路径可以拼入检索文本，也可以只用于展示。租户、ACL 和文档状态要用来过滤候选，不能靠向量相似度判断访问权。

稳定 ID 使更新和删除可追踪。建议由文档 ID、版本和位置/内容哈希生成，不要每次全量运行都随机生成新 ID。

## 十、一个可落地的切块器

下面是切块器的流程骨架，不能单独运行。`countTokens`、`splitSentences`、`packByTokenBudget` 和 `toChunk` 需要另行提供。分组时要保留原文分隔符，计入标题等开销，单句超限时仍需继续拆分。

```ts
type Node = { type: string; text: string; headingPath: string[] };

function chunkDocument(nodes: Node[], limits: ChunkLimits) {
  const result = [];
  for (const node of nodes) {
    if (countTokens(node.text) <= limits.maxTokens) {
      result.push(toChunk(node));
      continue;
    }

    const sentences = splitSentences(node.text);
    for (const group of packByTokenBudget(sentences, limits)) {
      result.push(toChunk({ ...node, text: group.join("") }));
    }
  }
  return result;
}
```

生产实现还需要：语言检测、空白清理、重复页眉去除、表格/代码专用策略、异常超长单元处理和版本记录。

## 十一、如何评测切块策略

不要只看平均 chunk 长度。准备查询—证据标注集，对每个策略重新建索引并比较：

- **证据覆盖率@k（本文按原文 span 定义）**：将前 k 块按原文偏移去重合并后，完整覆盖的标注证据数除以这道题所需证据总数；与要求单块独立覆盖的指标不同。比如导出步骤与角色限制各算一条，只找到步骤是 1/2。这个指标不同于标准文档检索 Recall@k（前 k 个检索结果中的相关文档数除以相关文档总数）。没有标注证据的题单独评估。
- 命中块是否包含回答所需的完整限定条件。
- top-k 中重复或相邻块比例。
- 组装后的上下文 token、P95 延迟和成本。
- 最终答案的引用正确性与忠实度。

对比至少包含固定长度基线、结构感知策略和一组大小/重叠参数。一次只改变一个主要变量，否则无法判断提升来自哪里。

不同分块方案产生的 chunk ID 和数量会变，不能拿某种方案自己的“相关 chunk 数”直接当作各方案共用的真值。先在原始来源的段落/span 或文档上标注必要证据，再映射各方案覆盖情况，固定语料快照、查询、模型、检索预算与过滤条件，做逐查询配对比较。块大小变化时同时报告相同 k 与相同上下文 token 预算下的结果，并注明重叠区是否去重（未去重的重复文本也占实际预算），防止用更大块、更多文本冒充纯召回收益。目标值由业务可接受漏证据风险、基线及延迟成本共同决定，在开发集选参数，最终保留集验证关键切片与不确定性；不许凭空给出一个“行业必须达到 95%”的数字。这是实验设计建议，不是某策略已带来提升的实测结论。

长上下文也不能保证模型用对所有信息。[Lost in the Middle](https://arxiv.org/abs/2307.03172) 在多文档问答和键值检索中改变相关信息的位置，所测模型的表现可能随位置变化。评测时还要看组装后究竟保留了哪些证据。

## 十二、常见失败

- **块过小**：召回了关键词，却没有结论所需的背景。
- **块过大**：向量主题被稀释，检索和生成成本增加。
- **只按字符切**：破坏句子、表格和代码结构。
- **重叠过大**：top-k 被重复片段占据。
- **标题未保留**：正文中的“它”“该功能”失去指代。
- **没有版本与删除同步**：旧政策仍然能被搜索。
- **权限后置**：已经造成敏感信息泄露。

## 检查清单

- [ ] 文档先解析为结构，再按 token 上限递归拆分。
- [ ] 表格、代码、FAQ 和 PDF 使用适合的边界策略。
- [ ] overlap 有明确目的，并评估重复召回。
- [ ] chunk 带标题路径、来源、位置、版本和 ACL。
- [ ] ID 稳定，增量更新与删除能够同步索引。
- [ ] 用真实查询比较文档 Recall@k、原文证据覆盖率、答案完整性、延迟和成本。
- [ ] 检索后会合并相邻块并去重。
- [ ] 没有把“更长上下文”当作切块质量的替代品。

## 练一练

### 高频考点题 1：块大小怎么定

关于 chunk 大小，下面哪种说法正确？

- A. 越小越好，每句话单独入库，检索时命中的内容最精确、噪声最少
- B. 越大越好，整篇文档一个向量最完整
- C. 按字符数固定切 500 字，中英文都通用，不需要额外评测
- D. 按 token 计算，从实验起点出发，用真实查询的检索评测来选

**答案：D。** 块太小会丢标题和限定条件，块太大会稀释向量主题。模型限制按 token 算，中文、代码和表格的 token 密度不同，没有通用最佳值。

### 高频考点题 2：Overlap 的代价

在固定块长 800 token 的长文中，把相邻 chunk 的重叠从 50 token 加到 300 token，可能带来什么问题？

- A. chunk 数和成本上升，top-k 容易被近重复片段占满
- B. 检索一定更准，因为每个 chunk 都带上了更完整的上下文
- C. 完全没有副作用
- D. 只会增加一点存储，对检索结果和成本基本没有影响

**答案：A。** 重叠是边界保险，不是越大越好。更好的做法是优先按结构边界切，只在窗口边界用有限重叠，检索后按位置合并相邻块并去重。

### 高频考点题 3：父子块

「用小块检索，用大块回答」指的是？

- A. 先用大块检索保证召回，再把命中的大块切成小块交给模型生成
- B. 把所有块都切成最小单位
- C. 用小的子块做相似度搜索，命中后返回所在父块给模型
- D. 只保留父块做检索和回答，子块只在构建索引时临时使用

**答案：C。** 这样兼顾召回精度和回答所需的上下文。回读父块须单独核访问权限，父块大小和邻域扩展要设上限，并按上下文预算组装和去重。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../../interview/bytedance/base/bytedance-base-33.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [OPPO AI 全栈一面：Prompt 到 UI、RAG 与前端性能](../../../interview/oppo/ai/oppo-ai-2.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [字节 Agent 二面：RAG 分块、查询改写与随机采样](../../../interview/bytedance/base/bytedance-base-28.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
- [京东零售后端一面：RAG 分块、证据与工具调用](../../../interview/jd/ai/jd-ai-4.md)
- [腾讯元宝风控实习一面：内容安全评测与 RAG 切分](../../../interview/tencent/ai/tencent-ai-33.md)
- [美团服务零售二面：RAG 评测、短链与学习复盘](../../../interview/meituan/base/meituan-base-3.md)
- [腾讯后台开发暑期一面：Java 内存、并发与检索](../../../interview/tencent/ai/tencent-ai-31.md)
- [携程 Java 后端二面：分块、向量检索与查询改写](../../../interview/ctrip/ai/ctrip-ai-1.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [蚂蚁机器学习实习一面：RAG 数据、幻觉与热点识别](../../../interview/antfin/ai/antfin-ai-15.md)
<!-- interview-source-history:end -->

## 参考资料

- [Sentence Transformers：语义检索与 query/document 编码](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)

- [Lost in the Middle：长上下文信息利用研究](https://arxiv.org/abs/2307.03172)
- [Retrieval-Augmented Generation 原始论文](https://arxiv.org/abs/2005.11401)
- [OpenAI：Retrieval](https://developers.openai.com/api/docs/guides/retrieval)
- [LangChain：Text splitter integrations，长度与文档结构边界](https://docs.langchain.com/oss/python/integrations/splitters/index)（2026-11-29 核验）。
