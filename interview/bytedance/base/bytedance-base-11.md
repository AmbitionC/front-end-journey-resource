## 面试记录与题序

字节跳动 TikTok，AI Agent 开发秋招一面。记录发表于 2026 年 8 月，面试日期只写了 8 月 9 日。以下 23 题按原序保留，短答为编辑整理的练习思路。记录者发文时还在等后续消息。

## 经历与会议转写

<details data-binding-status="pending_semantic_verification">
<summary>（1）简单介绍一下自己的经历。为什么选择 AI Agent 方向？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一段真实经历，讲清原来的流程在哪一步需要人反复判断，我负责过什么。再说自己为什么想研究让模型按反馈选工具、让程序核对结果这类问题，最后说明还有哪项能力想补。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）会议转写从音视频输入到最终生成文本，中间有哪些环节？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先从音视频中取出音轨，解码并统一采样格式，再按说话区间分段，保留时间戳。语音识别把声音转成文字，之后补标点、对齐时间，需要的话再区分说话人。流式转写还要让最终结果替换临时文本，避免重复拼接。分段时可用语音活动检测（VAD）区分语音和静音；还要记录识别耗时、字错率，以及流式乱序或失败的恢复边界。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）为什么选阿里云 ASR 服务？有没有调研或对比过其他语音识别方案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说明实际比较过哪些方案。做对照时，让各家识别同一批获准使用的会议录音，分别看方言、重叠说话和专有名词的字错率，再比首段延迟、并发限制和费用。只做过接入验证，就交代当时验证到了哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）怎么评估 ASR 识别的准确率？遇到错字、漏字一般怎么优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>中文先统一数字、标点等转写规则，再跟人工稿对齐。参考稿非空时，把替换、删除、插入的字数之和除以参考字数，得到字错率。静音片段单看有没有凭空转出文字。专名常错就测热词，句首句尾常漏就查分段，改完用留出的录音复测。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）视频通话里涉及用户隐私的数据怎么保护？有哪些安全措施？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先明确谁同意了录制和转写，只处理完成任务需要的数据。音频、转写稿和中间文件在传输与保存时都要加密，按会议和用户校验访问权限，日志里别写原文。到期删除还得覆盖副本、索引和交给外部服务的材料。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）系统架构采用中心化还是去中心化设计？为什么这样选？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把会议控制和媒体传输分开讲。入会和权限可以由服务端统一管理，两人通话的媒体可以尝试直连。人多时每人给其他人各发一份会增加上行压力，可以改由服务器转发。要统一转写，还得确认谁能取得获准处理的音轨。</p>

## 文档切分与 Transformer

<details data-binding-status="pending_semantic_verification">
<summary>（7）RAG 流程里怎么设计文档切分策略？Chunk 大小怎么确定？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先看用户通常问到哪一级。操作手册可以按小节切，把适用条件和步骤留在同一块，再按分词后的长度设上限。选几档大小，用同一批问题看在相同输入预算下能否把必要证据找全。评测时可以同时比较 Recall@K、召回上下文的有效证据占比、最终回答质量及延迟，不只比较块长。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）为什么采用这种 Chunk 切法？不同切分策略会怎样影响检索效果？</summary>
<p>关联知识点待核实。</p>
</details>
<p>比如一条退款规则，切得太细，容易只找到时限却漏掉适用对象。整章放一块又可能混进很多无关条款。可以让小块负责定位，再补读所在小节，跟固定长度切分比较漏掉条件的比例和输入开销。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）Token 是怎么切分的？为什么有些单词会拆成多个 Token？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 BPE 为例，训练时会逐步合并语料里常一起出现的相邻单元，留下词表和合并顺序。处理新文本时按学到的规则合并，生僻词可能只能拼出几个子词。同一个单词在不同分词器里，甚至前面多一个空格，切法都可能变。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）大语言模型为什么用 Token 做基本单位，不直接用字符或整个单词？</summary>
<p>关联知识点待核实。</p>
</details>
<p>字符和整词都可以充当 Token，常见的折中是用子词。按字符切，句子通常更长，处理起来更费计算。按整词建词表，新词和拼写变体又很难收全，子词能让常见片段单独出现，罕见词也能拆开表达。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）介绍一下 Transformer 的核心结构。Q、K、V 各代表什么？Attention 怎么计算？</summary>
<p>关联知识点待核实。</p>
</details>
<p>模型把输入转成向量，还要利用位置信息。常见的 Transformer 块有多头注意力、前馈网络、残差连接和归一化。每个头把输入投影成查询 Q、键 K、值 V，用 Q 和各个 K 的点积除以键维度的平方根，按掩码排除不可见位置。再用 softmax 得到权重，对 V 求加权和，最后合并各头的结果。标准全局自注意力需要计算各位置之间的匹配，序列长度为 n 时通常有 O(n²) 的注意力计算量；优化实现不一定显式保存完整注意力矩阵。</p>

## 长上下文与训练

<details data-binding-status="pending_semantic_verification">
<summary>（12）为什么会出现 Lost in the Middle？常见解决办法有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>同一条线索放在长材料中间，有些模型比放在开头或结尾更容易漏掉。位置偏好和无关段落的干扰都可能起作用，可以只换证据位置来检验。实际使用时先筛掉无关内容，把关键证据整理到一起，要求回答能指回原文。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）什么是上下文？大模型为什么需要上下文信息？</summary>
<p>关联知识点待核实。</p>
</details>
<p>上下文就是模型这次生成时能看到的内容，包括当前问题、相关对话、指令和工具结果。比如用户只说“把第二个改短”，得看到前面的列表才知道改哪一项。上次聊过却没带入本轮的信息，模型未必能用到。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）模型的上下文窗口大小怎么确定？主要受哪些因素影响？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一方面看模型训练时见过多长的序列、位置表示能否在这个范围工作，另一方面看服务能为计算和缓存分配多少资源。产品还可能另设输入和输出上限。实际能塞多少资料，要扣掉指令、历史和给回答留的空间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）以 Codex 为例，上下文窗口大概是多少？不同模型为什么会有差异？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我得先确认具体模型、版本和调用入口，单凭 Codex 这个名字报不出一个通用数字。确认后要看对应规格里的总窗口、输入限制和最大输出。训练长度、位置处理方式以及服务分配的缓存不同，能用的长度就可能不同。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）上下文窗口大小能人为调整吗？为什么有的模型支持修改上下文长度？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以主动缩短历史，也可以在服务支持的范围内调低请求上限。要扩长，得看模型的位置表示和推理程序能不能处理更远的位置，比如某些模型会配合位置缩放和长序列训练。只把配置数字调大，超出训练范围的效果没有保证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）上下文窗口越大越好吗？过大的 Context 可能带来什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>上限更大能容纳更多材料，但实际输入变长时，首个字出来可能更慢，缓存占用也会上升。相似的旧规则混在里面，还可能让模型用错版本。我会在同一批任务里比较答案质量、延迟和成本，只保留有用材料。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）要让模型支持更长的上下文，训练通常怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种做法是先调整位置表示，再用长短混合的样本继续训练，让模型练习跨很远的段落找线索、建立联系。只拼很多互不相关的短文，未必学得到长距离依赖。验证时把证据放在不同位置，还要看原来的短任务有没有退步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）了解 SFT、PPO、DPO、GRPO 吗？它们各有什么特点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>SFT 用示范答案训练模型。PPO 根据采样得到的奖励和优势更新策略，常用裁剪抑制过大的更新。DPO 用同一问题的偏好对，直接学习相对参考模型更偏向哪条回答。GRPO 常用同题多条回答的组内相对奖励估计优势，省去单独的价值模型。DPO 的常见训练路径不需要单独拟合奖励模型和在线采样生成过程；GRPO 省去价值模型不意味着不用计算奖励。</p>

## 多 Agent 与树结构

<details data-binding-status="pending_semantic_verification">
<summary>（20）设计 Agent 架构时，为什么选多 Agent 协作，不让单个 Agent 完成所有任务？</summary>
<p>关联知识点待核实。</p>
</details>
<p>不同分支要各自查很多材料、反复判断，或者权限必须隔离时，拆开能减少互相干扰。要是只需并行查两份资料，单个 Agent 也能同时调用工具。拆分后还要比较任务完成率、沟通成本和耗时，才知道有没有收益。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）多 Agent 系统为什么要中心化编排？为什么不完全去中心化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有统一交付目标时，编排者可以维护依赖、预算和完成条件，遇到结论冲突也有地方裁决。代价是这个节点可能成为瓶颈。完全分散也能做，但各个角色得先约定谁来认领、怎样去重、何时全体停止。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）把 List 转换成树形结构，输出 JSON，讲讲实现思路。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清节点和父节点用什么字段，是否允许多棵树。假设有 id 和 parentId，先按 id 建好所有节点，再按父编号把孩子挂到对应列表，孩子排在父节点前面也能处理。序列化前检查重复编号、缺父和环，哈希查找平均常数时，两趟建树用 O(n) 时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）实现树节点的 Zig-zag，也就是之字形层序遍历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>以每层的孩子有固定顺序为例，空树返回空结果。用队列逐层遍历，每层开头记下节点数 m，孩子始终按原顺序入队。对从 0 开始的第 i 个节点，正向层写到 i，反向层写到 m − 1 − i。每个节点进出队各一次，时间 O(n)。</p>

## 补充阅读（按页面题号）

- 第 5 题的补充阅读：[Agent 数据隐私、脱敏与保留策略](../../../knowledge/llm/production/agent-data-privacy.md)。
- 第 7 题的补充阅读：[RAG 文档切分策略](../../../knowledge/llm/rag/rag-chunking.md)。
- 第 9 题的补充阅读：[Tokenizer、词表与子词切分](../../../knowledge/llm/basics/llm-tokenizer.md)。
- 第 11 题的补充阅读：[Transformer 架构原理](../../../knowledge/llm/basics/transformer-arch.md)。
- 第 12 题的补充阅读：[长上下文、注意力稀释与有效利用](../../../knowledge/llm/basics/llm-long-context.md)。
- 第 19 题的补充阅读：[RLHF、DPO 与偏好对齐](../../../knowledge/llm/basics/llm-rlhf-dpo.md)。
