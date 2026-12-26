客服助手收到一个问题：“这款耳机拆封了，还能在 7 天内退吗？”假设这家店的退货规则分在三份文档里，A 写期限，B 写拆封后的例外，C 列适用商品。助手找回 A 和一份物流说明 X，就回答“可以退”。先查哪一步？

按这位用户有权查看的文档计，已标全的相关文档是 A、B、C。只看排在最前面的两份结果，三份相关文档找回一份，**召回率（Recall@2）是 1/3**。前两份结果里有一份相关，**精确率（Precision@2）是 1/2**。两次都在数 A，分母却分别是“应该找到多少”和“看了多少个位置”。

这条检索记录已经能解释为什么答案缺少依据。要是三份都找回了，先查拼接和截断后模型实际看到了什么。模型看到了例外却没写进答案，再查生成过程。即使规则答对了，符合条件的顾客能否顺利提交退货申请，还得单独验收。这就是 RAG（先检索证据再生成回答）的三个检查点。

## 一、先定义“好”到底是什么

不同产品的成功标准不同：

- 客服助手希望答案正确、可执行，并减少人工转接。
- 法务检索更在意证据完整、版本正确和可追溯。
- 代码问答需要匹配当前仓库与依赖版本。
- 内部知识库必须先满足权限隔离，再谈相关性。

因此不要从一个通用总分开始，而应先写出用户任务、不可接受的失败和上线门槛。一个实用的指标树通常包含：

1. **质量**：召回、排序、忠实度、答案正确性、引用正确性。
2. **安全**：越权召回、敏感信息、提示注入和不当工具行为。
3. **体验**：首字延迟、总延迟、失败率、可解释性。
4. **经济性**：检索、重排、模型和人工复核成本。

## 二、构造能长期复用的评测集

评测集不是随手写十个问题。每条样本至少应保存：

~~~ts
type RagEvalCase = {
  id: string;
  query: string;
  expectedDocIds?: string[];
  referenceAnswer?: string;
  requiredFacts?: string[];
  forbiddenClaims?: string[];
  userScope: string;
  tags: string[];
};
~~~

样本来源可以包括真实脱敏查询、客服记录、搜索零结果、用户点踩和专家设计的边界题。要刻意覆盖：

- 常见问题与长尾问题；
- 可回答、不可回答和证据不足的问题；
- 时间敏感、版本敏感和否定表达；
- 同义改写、拼写错误、缩写和多语言；
- 不同租户、角色和权限范围；
- 提示注入与恶意文档。

将评测集分成开发集和冻结回归集。调参时反复观察同一小组样本会产生“对测试集过拟合”，所以还需要保留未参与调优的样本。

![评测集同时喂给检索层、生成层和端到端三层指标：检索看 Recall@K、Precision@K、MRR 与 nDCG，生成看忠实度和答案相关性，端到端看任务成功率、延迟与成本；三层结果汇入错误切片，每次只改一个主要变量，在冻结回归集上和基线对比，人工复核校准 Judge、抽查争议样本，再把新失败样本加回评测集；另留不参与调优的 holdout 做最终结论](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/rag-evaluation-diagnostic-loop-anim.dark.png)

这张图强调一件事：自动指标、LLM Judge 和人工复核是互补关系，不应压成一个看似精确的总分。

### 人工标注多少条：先说统计单位，再说数量

“标了几百条”本身不能证明评测充分。先说明一条是一个查询、一份文档，还是一个查询—证据相关性判断；再记录标注规则、争议复核、重复与同源样本，以及各业务切片的有效数量。相关证据没有标全时，Recall 的分母也不完整，不能把候选池内的估算冒称全库真实召回率。

如果指标是独立抽样查询上的二元成功率，例如“每个查询是否至少命中一份所需证据”，可以同时报告成功数、查询数和二项比例置信区间。[NIST 的比例区间说明](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)给出了 Wilson 比例区间，并说明常见对称正态近似可能产生小于零的不合理下限。区间表达抽样不确定性，不会修复漏标、分布偏差或错误判据。

多证据问题的 Recall@K 则可能是每题一个分数，再作宏平均；同一查询下的多个 chunk 也常相关，不能把它们都当独立伯努利样本套用上述区间。比较系统时保留逐查询配对结果，可按查询或同源文档组重采样估计差异，同时单列关键切片。样本量由覆盖目标、允许误差和风险决定；困难题过采样后应说明权重或单独报告，不把样本数当成统一上线门槛。

## 三、检索层：正确证据有没有进来

### Recall@K：相关证据是否被找回

$$
\operatorname{Recall@K}=\frac{\text{Top-K 中相关文档数}}{\text{全部相关文档数}}
$$

开头的例子里，K 取 2，哪怕两个位置都相关，最多也只能找回三份中的两份。若任务要求证据齐全，只在这两个位置之间调换顺序解决不了漏召。

这里把人工核实的相关文档集合叫作金标。没标过，不能当作已确认没有相关文档。若确认集合为空，召回率的分母为零，本例把这类题单列，检查是否误答、是否恰当拒答，并报告单列的题数。

### Precision@K：候选中有多少是有用的

$$
\operatorname{Precision@K}=\frac{\text{Top-K 中相关文档数}}{K}
$$

本例先按文档 ID 去重，保留首次出现的结果，再取前 K 份，少于 K 份也除以 K，空位不计命中。只返回 A 时，Precision@2 仍为 1/2，实际却没有混入物流说明。要区分空位和无关项，再看实际返回数。即便检索带回 X，只有它进了模型上下文，才会占用输入 token。

权限要单独检查。若 B 仅限店员查看，就要按顾客可见范围重新标注，同时检查公开材料是否足够作答。把受限的 B 返回给顾客属于越权，即使它回答了问题，也不能记作顾客侧的有效命中。

### “准确率”和 F1 先确定统计口径

面试中说“准确率”应先澄清是检索 Precision、分类 Accuracy，还是按量表判定的答案正确率。按实际返回数算 Precision 和按固定 K 算 Precision@K，在返回不足 K 份时会不同。分类 Accuracy 看全部分类样本中预测正确的比例，不能把海量未返回的无关文档都算成正确负例来证明搜索很好。

在同一查询、同一相关性判据下，令 $P$ 为 Precision、$R$ 为 Recall，$F_1=2PR/(P+R)$；没有命中或分母为空时先按评测协议约定处理，不把“没有相关证据”的题硬套同一 Recall 分母。例如有 3 份相关证据，返回 2 份且仅 1 份相关，则 $P=1/2$、$R=1/3$、$F_1=0.4$。F1 同时约束漏召与噪声，却不考虑排列次序，也不能证明答案正确。多题要明确逐题宏平均还是汇总计数的微平均，不把两者混报。F1 的调和平均定义和零分母处理可参照 [scikit-learn 官方 F1 文档](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html)；其示例主要按类别聚合，这里的按查询宏平均须按评测协议另行实现。

从业务目标反推门槛：例如任务是否解决、证据是否完整、允许多大延迟与成本，再在开发集上选择检索参数，并在冻结样本和关键切片验收；没有统一适用于所有 RAG 的 F1 或召回目标值。

### MRR 与 nDCG：相关证据排得够不够靠前

把开头的 `A、X` 改排成 `X、A`。仍取前两份，命中仍只有 A。哪一个数能看出顾客得多翻一份文档？

看第一份相关文档的名次，取它的倒数就是这道题的 RR。A 从第 1 位移到第 2 位，RR 从 1 降到 1/2，召回率和精确率都没变。下面用 Python 3.8+ 复算，输入是已按权限过滤的文档 ID，输出依次为 Recall@K、Precision@K 和截到 K 的 RR。

~~~python
from fractions import Fraction

def score(ranked, gold, k):
    if type(k) is not int or k < 1 or gold is None:
        raise ValueError("需要正整数 K 和已核实的金标")
    gold = set(gold)
    if not gold:
        return None  # 单列无相关文档的题
    top = list(dict.fromkeys(ranked))[:k]
    hits = [i for i, doc in enumerate(top, 1) if doc in gold]
    rr = Fraction(1, hits[0]) if hits else 0
    return Fraction(len(hits), len(gold)), Fraction(len(hits), k), rr

for docs in (["A", "X"], ["X", "A"]):
    print(*score(docs, {"A", "B", "C"}, 2))
~~~

两行分别是 `1/3 1/2 1` 和 `1/3 1/2 1/2`。在这个口径下，有金标但前 K 没命中，RR 记 0。对纳入统计的各题 RR 取平均才是 MRR@K，两种排法要分别统计。它适合找一个正确入口就够的任务。若要奖励多份高相关证据排在前面，可以用支持分级相关性的 nDCG。参见 [Stanford IR：Evaluation Measures](https://web.stanford.edu/class/cs276/handouts/EvaluationNew-handout-1-per.pdf)。

检索指标需要人工或规则产生相关性标注。LLM 可以辅助扩充标注，但重要样本应抽样复核，尤其是“部分相关”和“证据冲突”的边界。

## 四、生成层：答案是否忠于证据

检索正确不代表回答正确。生成层至少评估以下维度：

| 维度 | 核心问题 |
|---|---|
| 忠实度（Faithfulness） | 每个事实是否都能由给定上下文支持？ |
| 答案相关性 | 是否直接回答用户问题，而非复述文档？ |
| 正确性 | 与参考答案或可验证事实是否一致？ |
| 完整性 | 是否覆盖任务要求的关键事实？ |
| 引用正确性 | 引用是否真的支持邻近陈述？ |
| 拒答质量 | 证据不足时是否明确说不知道？ |

RAGAS 的原始论文将 RAG 拆为检索上下文质量、生成忠实度和答案质量等维度，目的正是避免把不同故障混成一个分数。[RAGAS 论文](https://aclanthology.org/2024.eacl-demo.16/)

### 微调与 RAG：哪些指标共用，哪些需要分开

微调改变模型参数，RAG 改变运行时证据；二者都要在固定任务上验证正确性、格式、稳健性、延迟和成本。SFT 的训练/验证 loss 用来观察优化与过拟合，不能替代生成结果验收：分类任务看逐类 Precision/Recall/F1，抽取看字段或实体正确性，代码任务看可执行测试，开放问答看事实、约束和人工校准的语义评分。具体协议可继续读[模型对齐中的 SFT 评估](../basics/llm-alignment.md)。RAG 另外单测证据 Recall@K、MRR/nDCG、上下文忠实度、引用支持与知识新鲜度，才能区分模型问题和检索问题。

### ROUGE 怎样计算，能证明什么

ROUGE 衡量生成文本与参考文本的重合。[Lin 的原始论文](https://aclanthology.org/W04-1013/)提出该评价体系；下面明确采用**单个参考、固定分词和 F1** 的口径，与 [Google Research 的实现](https://github.com/google-research/google-research/blob/master/rouge/rouge_scorer.py)对应，不把不同 ROUGE 变体混成一个数。

设参考为 $R$、生成文本为 $C$，$\operatorname{count}_X(g)$ 是 n-gram $g$ 在 $X$ 中的次数。匹配数按重复次数截断：

$$
M_n=\sum_g\min(\operatorname{count}_R(g),\operatorname{count}_C(g)),\quad
P_n=\frac{M_n}{\sum_g\operatorname{count}_C(g)},\quad
R_n=\frac{M_n}{\sum_g\operatorname{count}_R(g)},\quad
F_1=\frac{2P_nR_n}{P_n+R_n}.
$$

ROUGE-1 用 unigram，ROUGE-2 用连续 bigram。对这里的 ROUGE-L，取最长公共子序列长度 $L$，它保留顺序但不要求连续：$P_L=L/|C|$、$R_L=L/|R|$，再取同样的 F1。分母为空或没有匹配时，按所选实现约定返回零；ROUGE-Lsum 使用句子级 union-LCS，不能直接当作这里整段序列的 ROUGE-L。

例如参考 token 为 `a b c d`、生成为 `a b e`：

| 指标 | 匹配数与分母 | Precision | Recall | F1 |
| --- | --- | --- | --- | --- |
| ROUGE-1 | 匹配 a、b；生成 3 个、参考 4 个 | 2/3 | 1/2 | 4/7 ≈ 0.5714 |
| ROUGE-2 | 仅 a b；生成 2 个、参考 3 个 bigram | 1/2 | 1/3 | 2/5 = 0.4 |
| ROUGE-L | LCS 为 a b，长度 2 | 2/3 | 1/2 | 4/7 ≈ 0.5714 |

中文要明确按字还是按词，固定标点、大小写、分句及库版本；Google 默认 tokenizer 的英数字规则会过滤中文，直接套默认值可能得到无意义的零分，需使用适合语料的 tokenizer。多参考如何合并、逐样本平均还是汇总计数也必须写清。高重合不能证明事实正确：把“可以”改成“不可以”可能只差一个 token，却反转结论；正确同义改写又可能低分。因此 ROUGE 只作覆盖线索，仍须检查事实、限定条件、证据和任务成功。

### LLM Judge 能做什么，不能做什么

LLM Judge 适合按量表评估语义质量、事实覆盖和引用支持，但它仍是概率模型，会受到提示词、顺序、模型版本和回答风格影响。

更可靠的做法是：

1. 用明确量表，而不是只问“好不好”。
2. 让评分输出证据位置和失败类别。
3. 用少量人工金标校准 Judge。
4. 定期检查一致率、偏差和版本漂移。
5. 对高风险样本保留人工复核。

Anthropic 关于 Agent 评估的实践也建议组合不同评分器，并分别检查 groundedness、覆盖度和来源质量，而不是依赖单一评委。[Anthropic：Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

## 五、端到端：用户是否真正完成任务

离线质量分数必须与线上结果结合。常见端到端指标包括：

- 任务成功率、一次解决率和人工转接率；
- 用户纠正、重新提问、复制引用和点踩率；
- 首字延迟、总延迟、超时率和错误率；
- 单次请求的检索、重排和生成成本；
- 越权结果、无来源陈述和高风险操作次数。

点击率不是答案正确率，用户停留时间也不一定代表满意。线上指标要结合产品语境，并用抽样审计确认代理指标没有被“刷高”。

## 六、用错误切片定位问题

平均分会掩盖局部灾难。建议把失败按以下维度切片：

- 查询类型：精确标识符、自然语言、比较题、多跳题；
- 文档类型：表格、代码、PDF、长文、扫描件；
- 数据状态：最新版本、历史版本、缺失 metadata；
- 用户范围：租户、角色、地区、语言；
- 失败阶段：解析、分块、召回、融合、重排、生成、引用。

然后查看调用轨迹：查询如何改写、命中了哪些 chunk、各自分数和版本是什么、上下文怎样截断、模型输出引用了哪里。没有 trace，RAG 调优很容易变成猜测。

### 没有用户反馈时怎样抽样

“用户没点差评”不等于回答正确。线上可按查询类型、租户、模型/索引版本和置信信号做分层抽样，并提高对无结果、低检索分、证据冲突、超长上下文、频繁改写和高风险主题的采样率。抽到的样本由规则、专家或校准后的 Judge 复核，再按数据、召回、排序、上下文组装和生成五层标注根因。

采样率和入选原因必须入日志，否则运营数据会被高风险过采样扭曲。修复后的 bad case 进入冻结回归集，但仍保留独立 holdout，防止团队只优化见过的错误。

## 七、优化时一次只改一个主要变量

可以按以下顺序迭代：

1. **修数据**：去重、清洗、版本、权限和解析质量。
2. **修分块**：边界、大小、重叠、标题与 metadata。
3. **修召回**：Embedding、BM25、Hybrid Search、过滤和候选数。
4. **修排序**：RRF、reranker 和多样性。
5. **修上下文**：去重、压缩、顺序和引用 ID。
6. **修生成**：指令、Schema、拒答策略和模型选择。

每次实验记录配置、代码版本、索引版本、模型版本、数据快照和完整指标。只有这样才能复现、回滚和比较。

## 八、一个最小评估报表

~~~json
{
  "dataset": "support-rag-regression-v3",
  "retrieval": {
    "recall@5": 0.84,
    "ndcg@10": 0.79
  },
  "generation": {
    "faithfulness": 0.91,
    "answerRelevance": 0.88
  },
  "operations": {
    "p95LatencyMs": 1820,
    "avgCost": 0.012
  },
  "slices": {
    "versionSensitive": 0.63,
    "exactIdentifiers": 0.94
  }
}
~~~

这些数字只是格式示例，不是行业基准。真正重要的是同一评测集、同一统计口径下的变化，以及失败样本是否符合业务风险偏好。

## 常见误区

- **用答案相似度代替事实正确性**：措辞接近不代表证据成立。
- **只测生成，不测检索**：会把召回失败错怪给模型。
- **只看均值**：高风险切片可能已经不可用。
- **把 LLM Judge 当绝对真值**：必须做人工校准与漂移检查。
- **边调参边改评测集**：失去可比性。
- **只做离线评估**：忽略真实延迟、成本和用户行为。
- **同时替换所有组件**：无法归因，也难以安全回滚。

## 小结

RAG 评估是一套诊断系统，而不是排行榜。先用检索指标判断证据是否进入候选集，再用忠实度、相关性和引用检查判断模型是否正确使用证据，最后用任务成功、延迟、成本与安全指标决定是否值得上线。持续保留失败样本，并让每次修复都进入冻结回归集。

## 练一练

### 高频考点题 1：算 Recall@5

一个问题需要 `router.ts` 和 `policy.ts` 两个文件共同解释。检索 Top-5 里只出现了 `router.ts`，而且排在第一。Recall@5 是多少？

- A. 50%，两份必要证据只找回一份
- B. 100%，因为第一名就是相关文件
- C. 20%，五个结果里只有一个相关
- D. 无法计算

**答案：A。** Recall@K 的分母是全部相关文档数（2），分子是 Top-K 中的相关文档数（1）。C 算的是 Precision@5。

### 高频考点题 2：MRR 和 nDCG 的区别

下面哪种场景更适合用 nDCG 而不是 MRR？

- A. 只要找到一个正确入口就算成功
- B. 只关心有没有召回
- C. 多个证据相关程度不同，越相关应排越前
- D. 只关心延迟

**答案：C。** MRR 只看第一个相关结果的位置；nDCG 能处理多级相关性，并对排在后面的结果打折扣。

### 高频考点题 3：LLM Judge 的正确用法

用 LLM Judge 评估 RAG 回答质量，下面哪种做法最可靠？

- A. 直接问 Judge「这个回答好不好」，多次取平均分
- B. 把所有指标合成一个总分
- C. 用被测模型自己给自己打分
- D. 用明确量表输出证据和失败类别，并用人工金标校准

**答案：D。** Judge 是概率模型，会受提示词、顺序和模型版本影响。自动指标、Judge 和人工复核是互补关系，不应压成一个看似精确的总分。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AIDP 后端实习二面：多 Agent、RAG 与字符串](../../../interview/bytedance/base/bytedance-base-84.md)
- [小红书 AI 应用一面：RAG 评测、Skill 与平方根](../../../interview/redbook/ai/redbook-ai-20.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [华为终端 BG AI 应用技术面：RAG 评测与冲突证据](../../../interview/huawei/ai/huawei-ai-2.md)
- [美团后端暑期二面：AI Coding 复盘、记忆与评估计划](../../../interview/meituan/ai/meituan-ai-15.md)
- [阿里 Agent 实习一面：图文检索、评估与微调实践](../../../interview/alibaba/ai/alibaba-ai-10.md)
- [阿里大模型算法校招：Attention、后训练与 Agent 评测](../../../interview/alibaba/ai/alibaba-ai-24.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../../interview/alibaba/ai/alibaba-ai-31.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [快手 AI 应用实习面试：模型服务、RAG 与分类评估](../../../interview/kuaishou/ai/kuaishou-ai-15.md)
- [小红书 AI 后端一面：执行模式、Memory、意图与 RAG](../../../interview/redbook/ai/redbook-ai-8.md)
- [京东后端一面：会话存储与 RAG 评测](../../../interview/jd/ai/jd-ai-2.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [腾讯后端一面：Embedding、召回指标与融合排序](../../../interview/tencent/ai/tencent-ai-24.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [快手二面：事务快照、缓存与 Agent 项目复盘](../../../interview/kuaishou/ai/kuaishou-ai-23.md)
- [百度 AI 应用实习：回答评测、重排与 Bad Case 定位](../../../interview/baidu/ai/baidu-ai-12.md)
- [阿里云 AI 应用一面：并发审查、RAG 评估与海量商品](../../../interview/alibaba/ai/alibaba-ai-16.md)
- [京东大模型应用开发实习：混合检索权重、向量索引与评测](../../../interview/jd/ai/jd-ai-5.md)
- [阿里国际 Java 二面：RAG 数据评测、微调与代码生成](../../../interview/alibaba/ai/alibaba-ai-26.md)
- [美团服务零售二面：RAG 评测、短链与学习复盘](../../../interview/meituan/base/meituan-base-3.md)
- [小红书一面：检索评测、上下文压缩与任务幂等](../../../interview/redbook/ai/redbook-ai-4.md)
- [淘天 AI 应用研发实习：后端基础、Transformer 与训练](../../../interview/alibaba/ai/alibaba-ai-32.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [scikit-learn：F1 定义、平均方式与零分母处理](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html)

- [Es et al.：RAGAS: Automated Evaluation of Retrieval Augmented Generation](https://aclanthology.org/2024.eacl-demo.16/)
- [Stanford CS276 托管讲义：P@K、MAP、MRR 与 nDCG](https://web.stanford.edu/class/cs276/handouts/EvaluationNew-handout-1-per.pdf)
- [Lewis et al.：Retrieval-Augmented Generation](https://arxiv.org/abs/2005.11401)
- [Anthropic：Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [NIST：Confidence intervals for a binomial proportion](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm)
- [Lin：ROUGE: A Package for Automatic Evaluation of Summaries](https://aclanthology.org/W04-1013/)
- [Google Research：ROUGE n-gram/LCS 评分实现](https://github.com/google-research/google-research/blob/master/rouge/rouge_scorer.py)、[F1 与聚合](https://github.com/google-research/google-research/blob/master/rouge/scoring.py)、[默认 tokenizer](https://github.com/google-research/google-research/blob/master/rouge/tokenize.py)（2026-11-30 核验）。
