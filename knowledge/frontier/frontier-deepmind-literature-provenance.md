![Google DeepMind 原文题图](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/frontier-orig-deepmind-literature-provenance-0.webp)

*题图：来自 Google DeepMind 原文。*

假设你是一位林业研究员，想整理一份数据：各地单一树种人工林里，地上部分存了多少碳。

这些数字散落在几百篇论文里。有的写在正文，有的藏在图里，有的在补充材料的 Excel 第三个标签页，单位还各不相同。手工整理，要花上几百个专家工时。

交给 AI 来读当然快。可问题马上就来了：**它抽出来的数，你敢直接用吗？它给的参考文献，真有这篇论文吗？**

12 月 1 日，Google DeepMind 在 Antigravity（Google 自家的 AI Agent 工作台，科学家在里面让 Agent 帮忙读论文、做分析）里上线了两个新工具，专门回答这两个问题：一个叫 **Dataset Curator（数据整理）**，一个叫 **Citation Checker（引用核查）**。

> **一句话看懂**：DeepMind 给科研 Agent 加了两道核对：从论文里抽出的每个数都要带上原句、页码和位置，再由程序逐条比对；论文里的每条参考文献，先查存不存在，再查它到底支不支持那句话。测试结果是：抽数据离全自动还有距离；查假文献报得准，但会漏掉一部分。

**本文导读**

1. 问题：AI 读论文，错在哪儿
2. 核心方法一：每个数都带出处
3. 核心方法二：参考文献分两层查
4. 关键发现：成绩单和成本
5. 局限：这些结论该怎么看
6. 面试里怎么用

## 问题：AI 读论文，错在哪儿

DeepMind 总结了直接拿大模型或临时脚本读论文的几种典型错误：

- 题目问得开放，它就**自作主张定字段**，你不知道它漏了什么。
- **只读了摘要就停**，正文和补充材料没碰。
- 想不到去翻补充文件（比如 .xlsx 表格），或者表格的第二个标签页。
- PDF 里的表格跨页了，**后半截的行直接丢掉**。

参考文献那边也有两种麻烦：一种是**编出来的文献**，根本不存在，或者信息对不上；另一种更隐蔽，**文献是真的，但它没说过你引用的那句话**。

这些错都有一个共同点：结果看起来很像样，不逐条去翻原文就发现不了。

## 核心方法一：每个数都带出处

![Google DeepMind 原文截图：Agent 从论文 PDF 里抽数据填进表格，并高亮原文出处](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/frontier-orig-deepmind-literature-provenance-1.webp)

*图 1：Agent 从论文 PDF 里把数据抽进表格，点一个数，右边就高亮它在原文里的那一行。图源：Google DeepMind 原文。*

Dataset Curator 的流程分四步：

1. **先定表头。** 科学家和 Agent 一起商量要抽哪些字段、用什么单位、记录哪些实验条件，写成一份固定格式（JSON Schema，约定好每个字段叫什么、是什么类型）。这一步就是为了不让 AI 自作主张。
2. **拿全文。** 主 Agent 去下载论文正文和补充材料，公开的从网上取，不公开的由用户自己上传。下载这一步主要是写好的脚本在跑，只在必要时才调用 Agent，省 token。
3. **分批并行。** 论文分成几批，交给多个子 Agent 同时读。
4. **程序核对。** 每个子 Agent 交上来的不只是一个数，还要带上**原文里一字不差的那句话、页码，以及它在哪张表、哪张图或哪个单元格**。然后由程序逐条检查，确认这个数确实出现在它报的那句话、那张表或那个单元格里。

要注意，**这一步能保证抽出来的数都有出处，但管不了漏掉没抽的**，也管不了抽错了字段。所以后面的成绩并不高。

结果会一行行流进一个表格。**点任意一格，就会打开原论文对应的那一页，并把数据所在位置框出来。**

这就像财务报销：发票金额要和小票对得上，每一笔还得附上原件。审核的人不用相信报销的人，只要对一下原件就行。

## 核心方法二：参考文献分两层查

![Citation Checker 分两层查参考文献。第一层查这篇文献存不存在：拿每条参考文献去 CrossRef、OpenAlex 和网页搜索里找最接近的条目。在 17 篇论文、969 条参考文献的测试里，它报出的问题 90.2% 是真的，真有问题的 70.1% 被抓到。第二层查引用对不对：下载被引论文的公开全文，看它是否真支持作者写的那句话；这一步精确率 95.1%、召回率 76.2%。查不出结论的标成「无法判断」，交给人看。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/frontier-deepmind-literature-provenance-citation-v1.dark.png)

*图 2：先查有没有这篇，再查它说没说过。*

Citation Checker 拿到一篇稿子（原文举的例子是 60 条参考文献、100 多处引用），分两层查：

- **第一层：这篇文献存在吗？** 把每条参考文献拿到 CrossRef、OpenAlex（两个学术文献数据库）和网页搜索里，找最接近的条目来比对。
- **第二层：它真支持这句话吗？** 找到被引论文的公开全文，看里面是不是真有支撑作者那句话的内容。

结果会在稿子上直接标出来，附上找到的原文证据。问题分「严重不一致」和「轻微不一致」；**查不出结论的，老老实实标成「无法判断」**，交给人看。

DeepMind 自己也说，判断一篇论文是否支持某个说法，常常需要专业判断，而且同一篇论文往往有好几个版本。所以它的定位是：**帮研究者和 Agent 一起干活，而不是取代人的判断。**

## 关键发现：成绩单和成本

先解释两个词。**精确率**：工具报出来的里面，有多少是真的，衡量「报得准不准」。**召回率**：真正存在的里面，工具抓到了多少，衡量「抓得全不全」。**F1** 是把两者合成的一个分，满分是 1。

### 抽数据：最好成绩 0.65，便宜方案 0.63

下面出现的 Gemini 4 Carbon、Neon、Argon 和 Claude Fable 5.2，都是参与测试的不同大模型。

团队手工整理了 12 组测试题，共 1,036 篇论文，覆盖自然科学、物理科学和社会科学，要抽的字段包括酶动力学常数、晶体尺寸、系外行星质量、经济学弹性等。评分是用程序直接对标准答案，没有让模型来打分。

- Gemini 4 Carbon 和 Claude Fable 5.2 并列最高，F1 都是 0.65。
- 最低的 Gemini 3.5 Flash 只有 0.12。
- 成本上，Gemini 4 Carbon 平均每篇约 1.05 美元；Gemini 4 Neon 拿到 0.63，**每篇只要约 0.38 美元**。

### 查引用：报得准，但会漏

- **查文献存不存在：** 测试集是 17 篇论文、969 条参考文献，其中 74 条有问题。Gemini 4 Argon 的精确率 90.2%，召回率 70.1%。
- **查引用是否成立：** 用 Gemini 4 Carbon，判断精确率 95.1%，召回率 76.2%。

换句话说，**它报出来的基本可信，但每 10 个真问题大约会漏掉 2 到 3 个**。

### 用户案例

原文还放了几位科学家的使用反馈。比如一个植物免疫受体数据库，原来手工花一年整理了 481 条；用 Dataset Curator 不到一周，又从新论文和专利里补了 410 条。

## 局限：这些结论该怎么看

- **成本没算全。** 每篇的费用只算了模型 API 按公开价收的钱，工具平台本身的费用不在里面。
- **查引用的测试集很小。** 只有 17 篇论文，原文没有讨论这个规模够不够。
- **用户案例是用户自己说的。** 没有第三方核实。
- **只读得到公开论文。** 付费墙后面的论文，Agent 会提醒用户，不会尝试去访问。
- **F1 只有 0.65。** 即使最好的模型，离「直接拿来用」也还有距离，所以才需要每个数都能点回原文给人核对。

## 面试里怎么用

**被问「怎么让 Agent 抽取的结果可信、可追溯」：**

> 我会让每一条结果都带上出处，而不只是一个值。DeepMind 的 Dataset Curator 就是这么做的：子 Agent 交回的每个数，都要附原文原句、页码和表格或单元格位置，再由程序逐条比对能不能对上，前端点一下就能跳回原文高亮处。另外，开工前先和用户一起把输出格式定死，避免模型自作主张定字段。

**被问「怎么检测大模型编造的引用」：**

> 分两层查。第一层查存在性：拿每条引用去 CrossRef、OpenAlex 这类数据库和搜索引擎比对。第二层查是否成立：取到被引文献全文，看它是否真支持那句话。DeepMind 的 Citation Checker 在第一层精确率 90.2%、召回率 70.1%，说明报得准但会漏，所以查不出结论的要标「无法判断」交给人，定位是帮人筛选而不是替人下结论。

**被问「批量处理上千个文档的 Agent 怎么设计」：**

> 主 Agent 负责定格式、拿文档、分批，子 Agent 并行处理各自那一批，每条结果带出处，最后统一做确定性校验。能用脚本的地方就别调模型，DeepMind 的论文检索就是脚本流水线，只在必要时才调用 Agent，省 token。选模型时也要算成本：同样的任务，F1 0.65 每篇约 1.05 美元，0.63 每篇约 0.38 美元。

**相关知识点**：[Subagent 子智能体设计](https://www.agent-journey.cn/knowledge?activeKey=agent-subagents)、[引用溯源、Grounding 与事实一致性](https://www.agent-journey.cn/knowledge?activeKey=rag-citation-grounding)、[工具结果校验、解析与反馈](https://www.agent-journey.cn/knowledge?activeKey=agent-tool-result-validation)、[结构化输出与 JSON Schema](https://www.agent-journey.cn/knowledge?activeKey=prompt-structured-output)、[大模型的能力边界、幻觉与不确定性](https://www.agent-journey.cn/knowledge?activeKey=llm-capability-boundaries)

## 练一练

### 高频考点题 1：怎么让抽出的数可核对

Dataset Curator 怎么让人能核对 Agent 抽出来的每个数？

- A. 让另一个更大的模型把所有结果重新抽一遍，再对比两次结果是否一致
- B. 每个数都附上原句、页码和位置，由程序逐条比对
- C. 只抽取论文摘要里的数字，因为摘要最可靠，正文和补充材料都不读
- D. 抽完后把整张表交给人工从头到尾逐篇重抽一遍，作为最终结果

**答案：B。** 它要求子 Agent 交回的每一项都带出处，再做确定性比对；结果表格里点任意一格，就会打开原论文对应页面并框出数据位置。人不必从头重做，只需按出处抽查。

### 高频考点题 2：两层查引用

Citation Checker 的两层检查分别查什么？

- A. 第一层查论文格式和排版，第二层查有没有错别字和语法问题
- B. 第一层查作者是否有名，第二层查期刊影响因子够不够高
- C. 先查这篇文献是否存在，再查它是否支持那句话
- D. 第一层查引用数量够不够，第二层查引用是否都在近五年内发表

**答案：C。** 第一层拿参考文献去 CrossRef、OpenAlex 和网页搜索比对，确认真有这篇；第二层取被引论文全文，看它是否支撑作者写的说法。第二层针对的是「文献是真的，但没说过这句话」这种更隐蔽的错误。

### 高频考点题 3：怎么读这组数字

查文献是否存在时，精确率 90.2%、召回率 70.1%。下面哪个理解是对的？

- A. 报出的问题大多属实，但约三成真问题被漏掉
- B. 它能抓到全部有问题的文献，但其中约一成是误报
- C. 它的总体准确率是两个数的平均值，大约 80%
- D. 两个数都高于 70%，说明已经可以完全取代人工核查

**答案：A。** 精确率衡量报出来的有多少是真的，召回率衡量真问题里抓到了多少。召回率 70.1% 意味着会漏掉一部分，所以工具把查不出结论的标为「无法判断」，定位是帮人筛选。

## 参考资料

- [Accurate scientific data curation and citation verification with Google Antigravity](https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity/)，Anoushka Mazumdar、Lindsay Willmore、Taylan Cemgil、Johannes Welbl，Google DeepMind，2026-12-01
- 白皮书：[数据整理](https://storage.googleapis.com/deepmind-media/papers/google_deepmind_science_accurate_scientific_dataset_curation_with_gemini.pdf)、[引用核查](https://storage.googleapis.com/deepmind-media/papers/google_deepmind_science_checking_scientific_citations_with_antigravity.pdf)

本文是对原文的中文提炼和解读，不是逐字翻译。文中数字均取自原文，口径以原文为准。
