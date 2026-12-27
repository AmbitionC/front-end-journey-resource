## 面试记录与题序

蚂蚁机器学习算法实习一面，电话面试约 50 分钟。原记录有 6 组，页面第 1 题是自我介绍，第 2 至 5 题是 RAG 项目，第 6 至 8 题是论文项目，第 9 至 11 题依次是群聊场景、实习安排和代码题。短答由编辑整理，项目细节和个人安排需按真实情况回答。

## 自我介绍与 RAG 项目

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从自己的研究方向讲到一个和岗位相关的项目，先交代要解决的问题，再说明自己负责哪一段、怎么验证效果。项目里最难的一次取舍可以留到具体追问时展开。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）挑一个项目详细介绍一下。</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 RAG 项目为例，可以沿一条真实问题讲。资料怎么进知识库，问题来了怎样找到相关段落，模型依据什么作答，再说自己改了哪一步、怎样确认改动有效。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）RAG 项目的数据集是怎么构建的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说明是哪套数据。知识库要从获准使用的资料里去重、清洗，保留出处和版本。做问答评测集还要给问题标出能支持答案的证据，加入资料里答不了的问题，和调参样本隔开。如果说的是训练数据，则要另行明确训练目标和标注要求，不能把知识语料、训练集和评测集混为一谈。</p>

<details data-knowledge-key="llm-capability-boundaries">
<summary>（4）怎么解决大模型的幻觉问题？</summary>
</details>
<p>拿一条答错的样本，先查证据有没有被搜到，再查关键句有没有放进模型输入。材料齐了还答错，就把每项结论和引用逐一核对，数字交给工具重算。证据缺失时要允许回答无法确认，接入 RAG 也不能保证零幻觉。</p>

<details data-knowledge-key="rag-chunking">
<summary>（5）构建数据集时，问答切分怎么考虑语义？</summary>
</details>
<p>我会先把问题、对应答案和必要条件当成一个单元。答案太长就按小节拆开，每段保留问题和适用范围，比如别把“仅管理员可用”跟操作步骤拆散。最后用同一批查询检查能否找全证据。切块粒度与重叠的选择也要用相同检索用例比较，保留标题、出处、相邻片段关系，不能单凭字数判断。</p>

## 论文项目

<details data-binding-status="pending_semantic_verification">
<summary>（6）再详细介绍另一个项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果介绍的是论文项目，我会从研究问题和已有方法的局限说起，再讲数据怎么来、自己做了什么、哪组对照实验能检验这个想法。最后说一个结论还不能覆盖的场景。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）论文里的情绪具体怎么划分？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说标注单位是一句话还是整段对话，再用一对容易混淆的样本解释类别边界。如果同一句里有多种情绪，还得交代能否多选、标注分歧怎么处理。具体类别要看论文的标注规范。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）论文里怎么定义共情？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先给出论文采用的定义，再说明怎样从回复里观察到它。比如可以检查回复有没有理解对方的处境、回应具体感受，单靠两个句子的情绪标签相同很难判断。这个判据还要拿标注样本验证。</p>

## 群聊场景、实习安排与编程

<details data-binding-status="pending_semantic_verification">
<summary>（9）在 QQ 和微信群聊里，怎么识别热点话题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>在获准分析的群内，我会按时间窗口把讨论同一件事的消息聚到一起，转发和重复刷屏先去重。再把参与人数、讨论增速和这个群平时的水平比较，避免一个人连发几十条就上榜。可以抽样看同一话题有没有被拆散、热点出现多久才被发现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）还有其他 offer 吗？能实习多久，什么时候到岗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把已经收到的 offer 和还在面试的机会分开说，再按课业安排给出最早能到岗的日期和能连续实习的时长。还没确定的时间就说明要等哪项安排确认。</p>

<details data-knowledge-key="algorithm-array">
<summary>（11）代码题是三数之和（目标值、输入范围和去重要求未记录）。</summary>
</details>
<p>我会先问清目标值和要返回下标还是数值。按返回不重复数值三元组的版本，先排序，固定一个数，在后面用双指针找另外两个，和小了移左端，大了移右端。固定值和命中后的两端都跳过重复值，时间是 O(n²)，求和注意整数溢出。</p>

## 记录中的补充

群聊热点题后来还有几次追问，具体内容没有记下。代码题是在电话面试过程中打开编程入口后做的，后来改在本地编写。记录者在 4 月 9 日的更新中提到收到了感谢信。
