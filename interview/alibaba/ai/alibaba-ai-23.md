## 面试记录与题序

饿了么 AIGC 暑期实习一面，2024 年 3 月 28 日。原记录没有题号，页面按对话顺序编号。开场自我介绍涉及推荐系统、论文和应用项目，未单列具体追问。

问题按记录转述，短答为编辑整理，供练习时参考。

<details data-knowledge-key="llm-capability-boundaries">
<summary>（1）对 AIGC 和 LLM 了解哪些？</summary>
</details>
<p>AIGC 指用模型生成文字、图像等内容，LLM 是其中能处理和生成语言的一类模型。以自回归语言模型为例，它根据上下文预测下一个词元。生成得通顺也可能说错事实，所以需要另外核对依据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你怎么看 AGI？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先约定讨论的标准，比如能不能把学到的办法迁移到陌生任务，在反馈有限时发现并改正错误。光看对话流畅度，很难判断这种能力。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）照目前的趋势发展下去，能达到 AGI 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有可能，但还不能从某个基准上的进步直接推出这个结论。要看没见过的任务、长时间执行和环境变化下，迁移与纠错能力是不是也在稳定提高。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）做过大模型的预训练吗？有没有亲自上手？</summary>
<p>关联知识点待核实。</p>
</details>
<p>参与到哪一步就讲到哪一步。实际跑过训练，可以拿一次数据分词、构造预测目标和检查验证损失的过程来讲。只做过微调或读过训练代码，也要把范围说清。</p>

## 模型原理与训练

<details data-knowledge-key="transformer-arch">
<summary>（5）Transformer 中的 Attention 具体怎么计算，为什么这么做？</summary>
</details>
<p>每个位置先投影出查询 Q、键 K 和值 V。用 Q 和 K 的点积衡量匹配度，除以键维度的平方根，减轻分数过大导致的饱和。屏蔽不可见位置后，用 softmax 得到权重，再对 V 加权求和，按需读取上下文。多头注意力让不同子空间并行学习关联；位置编码提供序列顺序，标准全注意力的关系矩阵随序列长度呈 O(n²) 增长。</p>

<details data-knowledge-key="llm-training-overview">
<summary>（6）LLM 训练的整体过程是怎样的？</summary>
</details>
<p>以自回归模型为例，先清洗、去重并划分数据，再训练模型预测下一个词元。之后可以用指令样本做监督微调，再用偏好数据改善回答。每一步都要用独立样本检查能力和退化，后训练的组合取决于目标。</p>

<details data-knowledge-key="llm-rlhf-dpo">
<summary>（7）能介绍一下 RLHF 吗？</summary>
</details>
<p>经典做法是让人比较同一提示下的不同回答，依据偏好训练奖励模型。再用 PPO 等方法更新生成策略，提高预期奖励，同时限制它偏离参考策略太远。奖励模型可能有偏差，还要独立检查事实和安全性。直接偏好优化（DPO）与经典奖励模型加 PPO 的路径不同，不能因为都使用偏好样本就当成同一种优化。</p>

<details data-knowledge-key="diffusion-basics">
<summary>（8）DDPM 的原理是什么？</summary>
</details>
<p>前向过程按预设的噪声强度逐步给数据加噪。常见训练方法是随机选时间步，直接构造该步的带噪样本，让网络根据样本和时间步预测加入的噪声。生成时从高斯噪声开始，用模型和调度规则一步步反向采样。</p>

## NLP 和 PyTorch

<details data-binding-status="pending_semantic_verification">
<summary>（9）了解 NLP 大致的发展过程吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>沿文本表示来看，早期常靠规则和人工特征，后来用统计模型从数据里估计规律。神经网络引入分布式词向量，循环网络和 Transformer 进一步结合上下文。大规模预训练让同一个模型能适配多种下游任务。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）平时经常用 PyTorch 吗？最近遇到过什么 bug，怎么处理的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先交代实际使用频率，再选一次能复现的故障。以排查形状不匹配为例，固定一个小批次，逐层对比预期和实际维度，定位第一次出错的变换。修完再换批大小，确认代码没有把维度写死。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）PyTorch 里常见的损失函数有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>互斥多分类常用 CrossEntropyLoss，通常直接传未归一化的分数和类别索引。二分类或多标签可以用 BCEWithLogitsLoss，传原始分数和同形状的浮点目标。回归常用 MSELoss，对大误差比较敏感。</p>

## 收尾

面试官建议了解 LLM Agent。候选人随后反问部门的主要工作。
