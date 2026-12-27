字节跳动 Agent 开发后端日常实习一面，9 月 23 日。简历里的两个 Agent 和 RAG 项目都被问得很细，尤其是评测数据从哪里来、为什么要做两路检索、重排到底有没有用。

以下 17 题按面试回忆的原序排列。短答和算例由编辑整理，不代表现场回答或项目实测。

## 项目和评测数据

<details data-knowledge-key="agent-deterministic-workflow"><summary>（1）先介绍一下项目。为什么选 LangGraph，工作流是怎样的？</summary></details>
<p>可以从用户交给系统的任务讲起。比如问答流程先判断是否要澄清，再检索证据，证据充足才生成答案。分支多、需要中断再恢复时，可以用 LangGraph 描述节点和状态转移，配合持久化检查点保存进度。只有一条固定路径时，普通函数也能串起来。框架的状态保存不是支付或其它外部写操作的幂等保障，应用仍须自行处理权限、事务与副作用。</p>

延伸阅读：[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)、[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。

<details data-knowledge-key="rag-testing"><summary>（2）项目里的评测数据集怎么构造？</summary></details>
<p>先根据要服务的用户和任务列出常见问法、难例和应该拒答的情形。每条题目配上可查的证据、可接受的回答和评分规则。按文档或时间分开调试集和留出的测试集，避免同一道题换个说法就混进两边。</p>

延伸阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)、[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

<details data-knowledge-key="data-quality"><summary>（3）评测数据主要由 AI 生成，怎样保证质量和覆盖度？</summary></details>
<p>按业务场景和难度给题目分组，找出样本不足的组，再让模型定向补题。去掉相似度过高的重复题，请人抽样核对答案和证据，尤其要看本该拒答的题有没有被编出答案。最后和真实问题的分布对照，防止同一种问法占满题集。</p>

延伸阅读：[数据质量评估与异常检测](../../../knowledge/data/processing/data-quality.md)。

<details data-knowledge-key="rag-evaluation"><summary>（4）怎么让 Agent 在这些数据上把问题答得更好？</summary></details>
<p>没找到正确资料，就检查切块和召回。资料找到了却没进提示词，就查排序和截断。证据已经给全，再检查生成时有没有用对条件。只在调试集上改，用留出的题和原方案比较。</p>

延伸阅读：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

## 从用户提问到检索重排

<details data-knowledge-key="rag-query-rewrite"><summary>（5）用户说得口语化、有错别字，或者意图不明确，怎么处理？</summary></details>
<p>保留原问，再根据上下文和术语表生成改写版本，两种问法都可以拿去检索。型号、错误码和否定词要特别核对。如果两种理解会指向不同的业务操作，先问清关键条件再继续。</p>

延伸阅读：[查询改写、分解与扩展](../../../knowledge/llm/rag/rag-query-rewrite.md)、[意图识别、澄清反问与对话路由](../../../knowledge/llm/agent/agent-intent-clarification.md)。

<details data-knowledge-key="rag-chunking"><summary>（6）知识库怎么建？Markdown、TXT 和 PDF 分别怎么切块？</summary></details>
<p>先解析和去重，再把每块的出处、版本、权限连同正文写入索引。Markdown 按标题层级划分，尽量保留完整代码块，TXT 从自然段和句子边界切。PDF 要先恢复阅读顺序和表格结构，扫描页还要核对文字识别结果。最后用真实问题检查答案所需的条件有没有被切散。</p>

延伸阅读：[生产级文档解析、索引与增量更新](../../../knowledge/llm/rag/rag-production-ingestion.md)、[文档 Loader、Parser 与版面解析](../../../knowledge/llm/rag/rag-loader-parser.md)、[文本分块策略（Chunking）](../../../knowledge/llm/rag/rag-chunking.md)。

<details data-knowledge-key="rag-hybrid-search"><summary>（7）为什么同时用 BM25 和向量检索？它们各适合什么问题？</summary></details>
<p>BM25 看查询词在文档里的匹配，分词合适时，查型号、错误码这类精确字词很有用。向量检索更容易找到用词不同但意思相近的段落。两路能补回对方漏掉的证据，才值得同时保留。</p>

延伸阅读：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-knowledge-key="rag-hybrid-search"><summary>（8）两路召回的结果怎么融合？</summary></details>
<p>先统一权限、文档版本和候选单位，例如都按段落 ID 排名。每路先去重，再把同一段落在两张榜上的名次都保留下来。可以按名次算出融合分，排出短名单交给下一步。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（9）RRF 的原理是什么？为什么不直接融合两种检索的原始分数？</summary></details>
<p>直接相加时，BM25 和向量相似度两路分数的尺度与候选之间的分差可能影响排序，让其中一路占较大权重。RRF 把候选在每一路的名次从 1 算起，累加 1/(c + 名次)，没出现的那一路贡献为零。这样省去了分数校准，也舍弃了原始分差。例如 c=60，两路榜单分别为 A、B 和 C、B、A，则 A 得 1/61+1/63≈0.032266、B 得 2/62≈0.032258、C 得 1/61≈0.016393，A 略高。这只是按名次融合的结果，候选窗口、c 和去重规则仍要评测。</p>

延伸阅读：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

**编辑算例**　设常数 c 为 60，词法检索按 A、B 排列，向量检索按 C、B、A 排列。A 得 1/61 + 1/63 ≈ 0.032266，B 得 2/62 ≈ 0.032258，C 只在一路出现，得 1/61 ≈ 0.016393。A 略高于 B，是否更符合问题还得看正文。

<details data-knowledge-key="rag-reranking"><summary>（10）粗排之后为什么还要用 Cross-Encoder 重排？</summary></details>
<p>粗排先从大量文档里筛出少量候选，重排再逐个判断哪个片段切实回答了问题。这样能把排得靠后的关键证据提前，代价是额外推理时间。候选池里根本没有的证据，重排找不回来。</p>

<details data-knowledge-key="rag-reranking"><summary>（11）为什么说 Cross-Encoder 会比向量相似度更准确？</summary></details>
<p>双塔通常把问题和段落分别压成向量再比较，交叉编码器把两段文字放在一起读，词之间可以直接相互影响。它有机会分清“未启用”和“已启用”这样的细节，但能不能排得更准还取决于训练数据和实际任务。</p>

延伸阅读：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)。

<details data-knowledge-key="rag-testing"><summary>（12）直接用预训练 Cross-Encoder，训练目标和业务不一致，怎么确认效果？</summary></details>
<p>用业务人员标注的独立问题，固定每道题的候选，分别按原顺序和重排后的顺序评分。比较正确证据进入前几名的比例，再在相同生成预算下看最终答案和时延。特别检查否定、版本冲突等容易退化的情况，收益不稳定就保留原方案。</p>

延伸阅读：[RAG 测试集、Golden Set 与回归测试](../../../knowledge/llm/rag/rag-testing.md)。

**编辑示例**　用户问企业年付服务用了两个月能否退款。候选里有个人月付、企业未启用和企业已使用三份条款。把第三份提前有助于选对证据。如果召回时就漏了第三份，前两份排得再好也缺少适用条款。

## 回到两个项目和验收指标

<details data-knowledge-key="rag-hybrid-search"><summary>（13）简历里写了多种检索方式，分别是什么？为什么需要这么多种？</summary></details>
<p>按实际用过的方式逐个说出它能补回哪类漏掉的资料。比如保留向量检索，拿掉关键词检索，再看同一批型号查询漏掉了多少正确结果。如果某一路只增加耗时又找不到额外证据，就可以考虑去掉。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（14）这个项目和上一个项目除了技术栈不同，还有什么本质区别？</summary></details>
<p>比较两个项目服务的用户、处理的输入和完成任务的标准。例如一个任务交付有依据的答案，另一个任务还要修改业务状态，后者就要多验证权限和实际写入结果。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)。

<details data-knowledge-key="agent-resume-interview"><summary>（15）做这个项目最大的收获是什么？</summary></details>
<p>选一次让自己改变做法的经历，讲清原先怎么判断、哪条证据让判断发生变化，以及后来怎样用新方法验证。只说学会了哪个库，很难让人听出变化在哪里。</p>

延伸阅读：[AI / Agent 岗位简历与面试](../../../knowledge/career/agent-resume-interview.md)。

<details data-knowledge-key="agent-resume-interview"><summary>（16）项目里遇到的最大困难是什么，怎么解决的？</summary></details>
<p>从一个能复现的失败开始，说清它影响了谁。再选出最能排除其他原因的一条证据，解释为什么改这里。最后用原失败样本和没出过错的样本一起验证，说明还剩哪些限制。</p>

<details data-knowledge-key="agent-eval-framework"><summary>（17）评测体系里有很多指标，哪个最能衡量系统是否达成目标？</summary></details>
<p>如果目标是有依据地回答问题，主指标可以用达标任务数除以全部评测任务数。可回答的题要答对且证据适用，缺证据的题则按是否正确拒答来判。召回和排名指标帮助定位问题，单看它们无法判断用户最后拿到的答案是否正确。例如 Recall@K 检查真相关证据是否进入前 K，nDCG 衡量相关结果是否排在前面；还应把关键问题切片的退化单独报告。</p>

延伸阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

## 后续环节

还聊到了本科毕业设计，手写算法是一道贪心题。毕设问了什么、贪心题的具体条件都没有记录。

## 编辑练习（非面试原题）

- **排名提高了，答案却漏了政策生效日期，先查哪里？** 对照原文、切块和实际送给模型的上下文，看日期在哪一步消失。
- **出题模型和评分模型意见一致就能通过吗？** 它们可能犯相同的错。用独立人工标注的样本和可执行规则交叉核验。

## 技术参考

- [LangGraph Persistence：检查点与线程状态](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OpenAI Evaluation best practices：真实分布与人工校准](https://developers.openai.com/api/docs/guides/evaluation-best-practices)
- [Sentence Transformers Cross-Encoders：联合编码](https://sbert.net/examples/cross_encoder/applications/README.html)
- [Elastic RRF：按排名融合](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)
