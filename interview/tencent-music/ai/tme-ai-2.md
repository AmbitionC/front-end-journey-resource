腾讯音乐娱乐集团 QQ音乐「技术研究—自然语言处理」暑期实习记录，地点为深圳。帖子发布于 2025 年 4 月，具体各轮面试日期未核实；不把帖子日期当作每轮日期。原文有三轮技术面试的 51 条编号内容，以及 HR 面概述，以下按原轮次和顺序保留。短答是编辑备考思路，不代表作者现场回答、实际项目配置或企业标准答案；未给出的个人、论文、项目和场景事实明确待补，不关联知识或计热。

## 一面 50min

<details data-binding-status="pending_semantic_verification"><summary>（1）请做自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原文没有提供具体个人履历或现场回答。准备时按真实教育与研究背景、相关项目及本人职责组织介绍；不替作者补充学校、论文、业绩或任职经历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）请介绍你的论文。</summary><p>关联知识点待核实。</p></details>
<p>原文未给论文题目、方法或实验。可按研究问题、基线、方法、贡献、实验和局限准备，但必须使用本人真实论文及可核验结果；当前无法代作者填写这些事实。</p>

<details data-knowledge-key="transformer-arch"><summary>（3）什么是MHA</summary></details>
<p>MHA（多头注意力）把输入分别投影到多个 Q、K、V 子空间，各头独立计算缩放点积注意力，再拼接并做输出投影。多个头提供不同的可学习关系视角，但不能假定某个头固定负责某种语义。经典 MHA 中每个 Query 头都有对应的 K/V 头，GQA、MQA 则会共享 K/V。</p>

<details data-knowledge-key="transformer-arch"><summary>（4）Attention运算公式</summary></details>
<p>缩放点积注意力为 Attention(Q,K,V)=softmax(QKᵀ/√d_k+M)V。Q、K 的点积产生匹配分数，按 key 位置做 softmax 得权重，再加权汇总 V；因果掩码 M 把未来位置设为负无穷，使其权重为零。Q、K、V 来自输入的可训练投影，d_k 是每个头的 key 维数。</p>

<details data-knowledge-key="transformer-arch"><summary>（5）为什么除以根号dk</summary></details>
<p>在 Q、K 各维近似独立、均值为0、方差为1的简化假设下，点积是 d_k 项之和，方差约 d_k，标准差约 √d_k。除以 √d_k 把打分尺度控制在较稳定范围，减轻 softmax 过早饱和与梯度变小；这是尺度分析，不意味着实际向量始终满足这些假设。</p>

<details data-knowledge-key="transformer-arch"><summary>（6）介绍现有相对位置编码和绝对位置编码的异同点，都有哪些结构</summary></details>
<p>绝对位置编码表示“第几个位置”，可用学习位置表或正弦、余弦函数；相对位置机制表示距离或方向，可把相对向量放入打分/值计算，或像 T5、ALiBi 一样加注意力偏置。RoPE 则按绝对位置旋转 Q、K，使点积的位置因子依赖相对位移。两类都补充顺序，但作用位置、参数化及长度边界不同，不能断言相对编码总优于绝对编码。</p>

<details data-knowledge-key="transformer-arch"><summary>（7）RoPE的结构</summary></details>
<p>RoPE 把 Q、K 的旋转维度分成二维对子，第 i 对在位置 m 旋转角 mθ_i，即乘 [[cos(mθ_i),−sin(mθ_i)],[sin(mθ_i),cos(mθ_i)]]；不同对子使用不同频率。于是 (R_m q)ᵀ(R_n k)=qᵀR_(n−m)k，点积自然包含相对位置。它在注意力内部作用于 Q、K，不是直接把一个向量加到 embedding。</p>

<details data-knowledge-key="transformer-arch"><summary>（8）RoPE相比于绝对位置编码的优势是什么？为什么外推性更好？</summary></details>
<p>相较有限长度的学习位置表，RoPE 不必为新位置新增表项；按各自绝对位置旋转后，注意力点积呈现相对位移结构，也便于随自回归新位置计算。这个结构有助于跨位置使用关系，但“外推更好”是需实测的结论：正弦绝对编码也可计算更远位置，RoPE 同样会受训练长度、频率分布、精度与数据影响，常需缩放和长序列训练。</p>

<details data-knowledge-key="transformer-arch"><summary>（9）为什么RoPE理论上可以无限外推？</summary></details>
<p>题目中的“无限外推”必须限定：RoPE 的旋转公式可以在数学上对任意整数位置定义，不需要有限长度的学习表；这不证明模型在任意长序列上都有效。未见相位与距离会造成分布偏移，注意力计算、KV 显存和有限精度也有实际上限。应以长上下文质量评测区分“位置可计算”与“性能可外推”。</p>

<details data-knowledge-key="transformer-arch"><summary>（10）RoPE为什么可以利用绝对位置和相对位置的优势？</summary></details>
<p>它用每个 Token 的绝对位置 m、n 分别旋转 Q、K，而 R_mᵀR_n=R_(n−m)，因此点积中的位置变换只依赖相对位移。所谓结合优势指这种“绝对位置实现、相对关系打分”的结构，不是两套编码相加，也不说明最终注意力只由距离决定；内容向量仍参与计算。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）请介绍 RAG 项目：基座模型是什么、多少 B？全参微调用了多少卡、数据多大？问答对是否有图片？</summary><p>关联知识点待核实。</p></details>
<p>这组问题的模型、参数量、卡数、数据规模和图文形式都未在原文给出。应从真实模型配置、训练日志、数据说明与职责记录逐项举证；不能把通用 RAG 方案或其他题目的数字填成项目事实。</p>

<details data-knowledge-key="rag-pipeline"><summary>（12）对RAG的理解是什么？为什么要用RAG？</summary></details>
<p>RAG 在回答时检索外部资料，再让模型依据这些证据生成。离线做解析、分块、Embedding 和索引，在线按权限与版本检索、重排、组装上下文并给出引用。它适合私有知识、频繁更新的资料和需要追溯来源的任务；仍需验证召回、引用与答案，证据不足时拒答，不能保证消除幻觉。</p>

<details data-knowledge-key="embedding-models"><summary>（13）BGE 模型的结构是什么？</summary></details>
<p>BGE 是家族，须先确认完整型号。例如 bge-base-zh-v1.5 用 BERT 双向 Encoder，发布配置为12层、768隐藏维、12头，示例用末层 CLS 表示并归一化；Query/文档分别编码后比较。BGE-M3 用 XLM-RoBERTa 骨干并支持稠密、稀疏和多向量检索；BGE Reranker 则联合输入 Query/Passage 直接打分。原文未指定型号，不能认定其项目用的是哪一种。</p>

<details data-knowledge-key="llm-lora-peft"><summary>（14）什么是LoRA？有个两层神经网络，参数1万*一万，低秩r =100， LoRA参数量是多少？</summary></details>
<p>LoRA 冻结原权重 W₀，用 ΔW=(α/r)BA 表达可训练低秩增量。题目“两层”需先说明口径：对一个10000×10000投影，r=100时 A、B各100万个参数，新增可训练共200万；含冻结基座为1.02亿。若指两个这样的基座权重且都适配，新增共400万，含基座共2.04亿。均忽略bias、额外模块和可训练缩放量；不能把A/B两个矩阵再误当两层重复乘二。</p>

<details data-knowledge-key="llm-token-context"><summary>（15）为什么自回归推理要使用 KV Cache？</summary></details>
<p>因果注意力中历史位置的 K/V 不会因后续 Token 而改变，缓存各层历史 K/V 可避免每生成一个 Token 都重算整个前缀。新位置仍计算 Q/K/V，并读取历史缓存做注意力；因此它用显存换重复计算，长上下文的读取与缓存成本仍增长。</p>

<details data-knowledge-key="llm-token-context"><summary>（16）KV Cache 可以从哪些方面优化？</summary></details>
<p>先分清优化对象：MQA/GQA 减少 KV 头，KV 量化降低每元素字节；分页按需分块减少预留和碎片浪费；跨请求前缀缓存复用已计算 KV，PD 分离或缓存分层改变调度与放置。前两类涉及模型/格式支持和质量取舍，分页不减少每 Token 的 K/V 元素，前缀命中不缓存答案，迁移又有传输成本，须按版本与负载评测。</p>

<details data-knowledge-key="llm-multimodal-basics"><summary>（17）图生文与文生图有哪些典型结构？文生图如何解码？</summary></details>
<p>图生文通常先编码图像，再以投影或 cross-attention 等连接到语言模型，最后逐 Token 生成文本。文生图须先指定架构：潜空间扩散在文本条件下从噪声迭代更新潜变量，最后用图像自编码器解码成像素；原始 DALL·E 则自回归生成离散图像 Token，再由图像解码器重建。不能把去噪与 Token 解码混为一谈，原文也未说明具体模型。</p>

<details data-knowledge-key="llm-multimodal-basics"><summary>（18）CLIP 的核心结构和训练目标是什么？</summary></details>
<p>CLIP 用独立图像和文本编码器，将输出投影、归一化到可比较空间；对一批匹配图文优化图到文、文到图两个方向的对比目标，拉近配对、区分其他配对。原论文图像塔有 ResNet/ViT 方案，文本塔为 Transformer。它学的是对齐表示，适合检索和零样本分类，本身不是图文对话或文生图模型。</p>

<details data-knowledge-key="llm-moe"><summary>（19）Deepseek MOE架构路由机制的细节</summary></details>
<p>原文没有给出 DeepSeek 版本。以原始 V3 官方配置为例，MoE 层含 256 个路由专家和 1 个共享专家，每 Token 选择 8 个路由专家；选择路径使用原评分加均衡偏置，组合权重回取未加偏置的原评分后归一化，再加共享输出。不能把这组配置推广到全系列；主要均衡机制不依赖辅助损失，也不表示完整训练目标没有任何辅助项。</p>

<details data-binding-status="pending_semantic_verification"><summary>（20）场景题（具体题干未记录）。</summary><p>关联知识点待核实。</p></details>
<p>原文只写“场景题”，没有业务目标、输入、约束或完整提问。保留待补，取得实际题干后再分析；不猜测题型，也不关联知识或增加热度。</p>

<details data-knowledge-key="algorithm-sorting"><summary>（21）请手写快速排序。</summary></details>
<p>先声明输入与原地修改合同，再选择枢轴并维护小于、等于、待检和大于四段。大于枢轴时只交换右端并缩小右界，换来的值还要再检查；等于段不再递归。随机化下期望时间 O(n log n)、最坏 O(n²)，递归栈也要计空间，并检查空数组、重复值、有序与逆序。</p>

<details data-binding-status="pending_semantic_verification"><summary>（22）反问。</summary><p>关联知识点待核实。</p></details>
<p>原文未记录具体反问及答复。准备时可根据已讨论内容询问工作目标、协作和评价方式，实际交流须以本人真实关注点为准；不补成这次面试发生过的问题。</p>

## 二面 60min

<details data-binding-status="pending_semantic_verification"><summary>（23）请做自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原文未披露本轮具体介绍内容。应说明真实背景、相关项目和职责，并与本轮岗位问题衔接；不替作者编造经历或现场表达。</p>

<details data-binding-status="pending_semantic_verification"><summary>（24）论文受到哪些质疑？如何回应？</summary><p>关联知识点待核实。</p></details>
<p>原文只写论文受到追问和质疑，未给问题细节或回应。先补实际质疑、基线设定、实验条件和限制，再依据论文及日志说明；不编造反驳或实验结论。</p>

<details data-binding-status="pending_semantic_verification"><summary>（25）请介绍 RAG 项目。</summary><p>关联知识点待核实。</p></details>
<p>原文未给本轮项目介绍的具体内容。准备时用真实业务问题、数据链路、本人职责、评测和局限说明项目；当前不推断模型、系统架构或效果。</p>

<details data-knowledge-key="rag-chunking"><summary>（26）分块的策略是什么</summary></details>
<p>先解析文档结构，按标题、段落、表格或函数等自然边界切分，超长单元再按模型token上限拆。固定窗口适合作基线，递归切分边界可解释，语义切分需额外成本和阈值验证；父子块可用小块召回、大块补上下文。每块保留标题路径、来源、位置、权限与版本。用真实查询比较召回、条件完整性、重复率、延迟和成本，选择块长与有限重叠。</p>

<details data-knowledge-key="rag-loader-parser"><summary>（27）PDF的表格和图片怎么解析的？图片和表格的信息丢失了怎么办？</summary></details>
<p>先区分有文本层和扫描PDF：提取原生文字并检查顺序、乱码和覆盖，低质量页或区域再做OCR。版面解析保留表格行列、表头、合并单元格、单位，以及图片资产、页码、坐标和邻近说明。对照原页检查缺图、漏列、错位与关键数值；可重新做区域识别并复核。原件缺失或不可辨认时请求清晰版本、标记缺失并隔离相关证据，不能让模型按常识补出表格或图片内容。修复后重新建相关索引并回归失败问题。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（28）RAG的关键词检索和重排细节</summary></details>
<p>关键词检索用分词、倒排表和 BM25，重点核验中文专有词、错误码及字段权重；混合向量召回时，两路先应用相同权限与版本约束，再去重、融合。Cross-Encoder 联合读取查询和各候选打分，需检查截断、候选 ID 对应和最终上下文预算。重排救不回漏召回，分数也不是事实概率；分别评测召回、排序、引用与延迟成本。</p>

<details data-binding-status="pending_semantic_verification"><summary>（29）异构图方式和传统多模态拼接方式相比，有哪些性能改进？</summary><p>关联知识点待核实。</p></details>
<p>原文未提供异构图结构、对照拼接方式、任务、数据或实验指标，不能承诺有固定收益。须在同等输入、预算和评测条件下比较，并检查图关系是否提供有效信息；取得真实方案和结果后再判断，当前不把通用图检索当作项目实现。</p>

<details data-knowledge-key="llm-multimodal-basics"><summary>（30）多模态之间的特征对齐你是怎么做的？现有工作怎么做？</summary></details>
<p>公开方案包括 CLIP 的配对图文对比学习，以及将视觉编码器通过投影、重采样或 cross-attention 接入语言模型并训练生成目标。表示对齐、跨模态融合和输出生成是不同职责；应按检索或生成任务分别评估。若要回答个人项目，需补自己的配对数据、连接模块、训练目标与评测，原文没有这些实施事实，不能替作者指定。</p>

<details data-knowledge-key="prompt-testing-debugging"><summary>（31）Prompt有什么系统性优化的方法？</summary></details>
<p>先定义可观测目标和约束，再从真实输入构造代表性、困难与对抗测试集，留出不参与调优的数据。固定模型、模板、采样参数、工具和检索版本，先用Schema、可执行测试等规则检查，再用人工校准的语义评分。按指令冲突、信息不足、工具/检索、格式、推理和随机波动归类失败，每次只改一个主要因素，如任务描述、示例、证据组织或输出约束。对同一输入比较新旧版本，检查关键切片、延迟与成本并跑冻结回归，通过预先定义的门槛后再采用。</p>

<details data-knowledge-key="algorithm-tree"><summary>（32）请实现二叉树的右视图（LeetCode 199）。</summary></details>
<p>按层从左到右遍历，每层记录最后一个真实节点，再构造下一层；右子树较浅时还需保留更深的左子树节点，不能只沿右孩子走。空树返回空数组，逐层队列时间 O(n)、辅助空间 O(w)，输出另计 O(h)；也可用右优先 DFS 记录首次到达的层，并说明递归栈风险。</p>

<details data-knowledge-key="prompt-cache-design"><summary>（33）请介绍 Prefix Cache；DeepSeek 是怎样开启 Prefix Cache 的？</summary></details>
<p>Prefix Cache 跨请求复用已计算前缀的状态，主要减少重复 Prefill，不能缓存答案或扩大窗口。须区分托管与自托管：2026-11-30 核验的 DeepSeek API 文档说明默认启用，通过 usage 的 prompt_cache_hit_tokens/miss_tokens 验证，并按已持久化完整前缀单元尽力匹配；自托管由引擎控制，例如当前 vLLM APC 离线示例用 enable_prefix_caching=True，需确认模型和版本支持。不能据此复原2025年面试的实际配置。</p>

<details data-knowledge-key="transformer-arch"><summary>（34）位置编码的作用的实现方式有哪些？</summary></details>
<p>位置机制提供顺序、距离或方向信息，使注意力不仅根据内容匹配。常见实现有加在表示上的学习绝对位置表、正弦编码，注意力里的相对位置向量或偏置（例如T5分桶、ALiBi），以及对Q、K成对旋转的RoPE。选择要结合训练长度、注意力实现和任务；公式能计算更远位置不等于模型保证有效外推。</p>

<details data-knowledge-key="llm-open-source-deployment"><summary>（35）vLLM 主要通过哪些机制提高推理服务效率？</summary></details>
<p>分页 KV 管理减少预留/碎片浪费以容纳更大批量；连续批处理及时让完成请求退出、待处理请求加入；分块 Prefill 缓解长输入对 Decode 的干扰；Prefix Caching 跳过命中前缀计算；优化算子、图执行和并行进一步改善执行效率或容量。它们改善的指标不同，需固定模型、版本、硬件与长度/并发分布比较吞吐、TTFT、逐 Token 时延和显存，不能宣称任意单请求都加速固定倍数。</p>

<details data-knowledge-key="llm-inference-params"><summary>（36）贪心搜索和束搜索各有什么优缺点？</summary></details>
<p>贪心每步只选当前最高概率 Token，开销小但早期选择无法回头；束搜索保留多条前缀并按累计分数裁剪，有机会找到比贪心概率更高的序列，但计算与缓存成本更大，有限束宽仍不保证全局最优。概率高也不保证事实或任务质量更好；是否使用长度惩罚、束宽和采样必须按框架与任务评测。</p>

<details data-binding-status="pending_semantic_verification"><summary>（37）实习时间与反问。</summary><p>关联知识点待核实。</p></details>
<p>原文未记具体可到岗时间、实习安排或反问内容。只能按真实个人安排与实际交流补充，不能推断承诺、企业要求或面试结果。</p>

## 三面 50min

<details data-binding-status="pending_semantic_verification"><summary>（38）请做自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>原文没有保留本轮介绍及个人信息。准备真实背景、研究与项目职责的简洁版本，按面试官关切补充证据；不把编辑建议当作作者现场回答。</p>

<details data-binding-status="pending_semantic_verification"><summary>（39）请说明论文的实验结果与数据。</summary><p>关联知识点待核实。</p></details>
<p>原文只说明追问细到实验结果，未提供论文、数据集、基线或数值。应准备可复现设置、消融和失败案例，并按真实实验记录回答；不能编造数据或优势。</p>

<details data-knowledge-key="rag-production-ingestion"><summary>（40）RAG项目400万文字怎么分块，索引，embedding的</summary></details>
<p>400 万文字是字符规模，应先用实际模型的 tokenizer 计数，按文档结构分块，并分别限制单块和批次 token。块保留稳定 ID、出处、权限及处理版本；有界批量生成向量、核对返回项，构建兼容的向量和词法索引，再验收增量更新与删除。用实际块数、维度及精度估算容量并加入索引和双版本成本；原文未给模型、块长或重叠，不能补造。</p>

<details data-knowledge-key="rag-evaluation"><summary>（41）微调的指标和RAG的指标是什么？ROUGE指标怎么计算</summary></details>
<p>微调看任务结果、指令遵循、事实质量和原能力回退；RAG 另测证据召回、排序、忠实度、引用与拒答，两者都测延迟成本。固定分词后，ROUGE-N 用参考与生成 n-gram 计数的最小值求重合数，分别除以生成和参考总数得到 P、R，再求 F1；ROUGE-L 用最长公共子序列替代该重合数。中文分词、多参考及聚合口径要声明，词面重合不能证明事实正确。</p>

<details data-knowledge-key="llm-alignment"><summary>（42）评估方式是不是太简单了，对SFT的指标还有没有更好的</summary></details>
<p>先按 SFT 目标选择可验证结果：分类 F1、抽取字段准确性、代码测试、工具参数与真实终态、问答事实和指令约束；loss、ROUGE 只作辅助。隔离并按来源去重测试集，固定提示与解码，对比微调前后及提示基线，覆盖困难题、分布外输入、拒答和原能力回退。开放输出的成对评分需隐藏版本、随机顺序并用人工金标校准评委，报告样本数与不确定性。</p>

<details data-binding-status="pending_semantic_verification"><summary>（43）项目中你负责哪一部分？</summary><p>关联知识点待核实。</p></details>
<p>原文没有披露作者具体分工。应把本人设计、实现与验证的部分同团队成果区分，并给出可核验产物；不能代填职责或把整项成果归于个人。</p>

<details data-binding-status="pending_semantic_verification"><summary>（44）用得最多的 GPU 时间是多少？</summary><p>关联知识点待核实。</p></details>
<p>原文未给具体耗时、卡型、卡数或任务配置。实际回答需先说明统计的是墙钟时间还是累计 GPU 时，再引用真实任务与日志；当前不补数字。</p>

<details data-knowledge-key="distributed-training-parallelism"><summary>（45）有做过多机多卡训练吗</summary></details>
<p>原文只记录了“有做过多机多卡训练吗”，没有披露作者的实际经历，不能代答“做过”或编造卡数、耗时与提升。准备时按真实情况说明是否实践、自己负责什么及可核验日志；技术展开可解释DDP拆样本并同步梯度，FSDP/ZeRO分片训练状态，TP拆层内张量、PP拆阶段，再结合显存、互联、吞吐和收敛比较。通用原理不能替代个人经验。</p>

<details data-binding-status="pending_semantic_verification"><summary>（46）为什么在前端实习后转向算法？</summary><p>关联知识点待核实。</p></details>
<p>原文未提供作者的转向动机和经历细节。应根据真实兴趣、已有能力及研究实践解释选择，避免编造职业故事或替作者下结论。</p>

<details data-binding-status="pending_semantic_verification"><summary>（47）未来怎样规划，希望做什么技术？</summary><p>关联知识点待核实。</p></details>
<p>原文没有给作者的规划或偏好。可结合真实兴趣、已有实践和岗位要求说明短期学习及贡献方向；不代作者承诺职业路径。</p>

<details data-binding-status="pending_semantic_verification"><summary>（48）实验室的研究方向是什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未给实验室、课题或本人参与方向。应依据真实课题与职责说明，避免披露不宜公开的信息；当前不猜实验室或研究内容。</p>

<details data-knowledge-key="llm-pretraining"><summary>（49）大模型的预训练和SFT的不同是什么</summary></details>
<p>常见自回归模型的预训练与SFT都可用下一Token交叉熵；区别主要在数据分布、目标行为和监督位置。预训练用大规模多领域文本学通用分布，SFT通常从已有checkpoint出发，用指令或对话示范塑造任务、格式与工具行为。SFT可只监督completion或assistant位置，但具体依赖模板、labels和训练器，并非统一规则；两阶段都可更新参数，全量或LoRA是另一选择维度。</p>

<details data-knowledge-key="llm-token-context"><summary>（50）哪些因素限制大模型的输入长度？</summary></details>
<p>先看模型与服务声明的上下文预算，系统提示、工具、历史、检索内容和输出都要占用；再看长输入的注意力计算、Prefill 延迟、KV 显存及并发/超时限制；最后看模型能否可靠利用远距离信息，声明窗口不等于有效上下文。实际应以目标 tokenizer 计数、预留输出，并同时测试不同长度和证据位置，不能只按字数或显存估计。</p>

<details data-knowledge-key="llm-long-context"><summary>（51）目前的大模型如何解决长上下文？</summary></details>
<p>先分开“长序列能保持质量”和“系统算得动”：模型侧可用位置插值/RoPE频率缩放、长序列继续训练、滑窗或稀疏注意力；执行侧用FlashAttention降低精确注意力IO与中间显存，用GQA/MQA、KV量化和缓存管理缓解显存与带宽；应用侧用检索、摘要和分层记忆减少工作上下文。FlashAttention不消除全量交互的平方计算，应用压缩也不改变原生窗口。最终按长度、证据位置、干扰、引用正确率和延迟验收，而非只改max length。</p>

## HR 面概述（原文约 30 分钟）

原文仅概述主要讨论项目和规划，没有逐题记录或结果；不补造 HR 题目与回答。
