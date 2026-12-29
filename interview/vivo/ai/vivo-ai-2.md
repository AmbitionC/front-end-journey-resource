公司：vivo；方向：大模型多模态算法。轮次、应聘类别、部门和面试日期未披露，不能仅凭“实习拷打”推定本次招聘是实习。按原帖25个编号问记录；所有例子、计算和答案均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

未披露具体追问，不补。

<details data-binding-status="pending_semantic_verification">
<summary>（2）Agent系统采用什么框架？</summary>
<p>关联知识点待核实。</p>
</details>

据真实框架版本、状态/工具、权限及运行需求说明，原帖未给具体框架。

<details data-binding-status="pending_semantic_verification">
<summary>（3）整体工作流/执行范式设计？</summary>
<p>关联知识点待核实。</p>
</details>

从真实任务、依赖、状态、工具与完成判据选择确定性流程、ReAct或规划执行组合，保预算和失败出口；实际配置未知。

<details data-knowledge-key="rag-reranking">
<summary>（4）多路召回后的粗排？</summary>
</details>

先融合、去重并过滤多路召回候选，再把查询与每个候选一起送入重排器评分，按相关性和上下文预算选证据。双塔适合高效检索，Cross-Encoder可在查询与文本之间做联合交互；它只能重排已有候选，找不回完全漏召回的证据。

[Sentence Transformers维护者文档](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)给出先检索再Cross-Encoder评分的两阶段结构。向量相似度和关键词检索分数不能随意当成同一量纲相加；融合策略与候选深度都要单独验证。重排分数也不天然等于事实正确概率。

教学例子：查询问“型号A的v2固件是否支持离线升级”，候选甲只说型号A在线升级，候选乙明确讨论v2离线条件。重排的作用是比较完整条件，把能回答问题的乙排到前面；若乙没有进入候选池，再大的重排器也无从选择它。

验证时固定同一查询、候选文本和版本，比较初始排序与重排后的顺序，再看最终答案和延迟。若同时增加候选数又换重排模型，就无法把收益归因于重排。重要证据被截断、ID与分数错位或重复块挤占窗口，仍会导致失败。

延伸阅读：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）二阶段Rerank如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

从已召回候选中用更精细的相关度模型或特征评分，可能使用联合query-doc的Cross-Encoder；筛选/重排保权限和来源，漏召回不能由二阶段找回，实测候选量/时延。

<details data-binding-status="pending_semantic_verification">
<summary>（6）图文多模态特征怎样融合？</summary>
<p>关联知识点待核实。</p>
</details>

可对齐图文向量同空间或经投影/交叉注意力融合，也可独立召回后late fusion；保证实体/时间及单位对齐，用图文冲突及缺失模态测试；真实模型未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（7）项目模型参数多大、如何选择？</summary>
<p>关联知识点待核实。</p>
</details>

实际型号、大小、设备及精度未公开。固定任务比较效果、显存、TTFT/TPOT、吞吐、费用及工具能力。

<details data-binding-status="pending_semantic_verification">
<summary>（8）SFT目标与数据集构建？</summary>
<p>关联知识点待核实。</p>
</details>

使用示范输入输出对学习目标token预测，明确模板与标签掩码；去重、质量、任务分布、长短/错误边界覆盖，训练和独立验收分离。

<details data-binding-status="pending_semantic_verification">
<summary>（9）VQA Query和Answer如何生成？</summary>
<p>关联知识点待核实。</p>
</details>

从有授权图像与标注/真实可见内容构造问题与答案，确保语言不泄答案、图中证据确实存在、歧义与不可回答有规则；人/程序核对或可信来源，模型生成仅候选，防同图泄漏。

<details data-binding-status="pending_semantic_verification">
<summary>（10）工具调用监督数据GT怎样获取？</summary>
<p>关联知识点待核实。</p>
</details>

通过已验证轨迹/专家示范和受控合成任务得到工具名、规范化参数、结果与完成标签，明确合法多解和权限，逐字段结构/业务验证，不能把模型猜的调用当GT。

<details data-binding-status="pending_semantic_verification">
<summary>（11）数据生成后怎样校验过滤？</summary>
<p>关联知识点待核实。</p>
</details>

格式/schema、图文一致性、结果与来源、权限和隐私、重复和训练/评测重叠、错误边界；自动初筛加独立标注抽查、冲突待核。

<details data-binding-status="pending_semantic_verification">
<summary>（12）LoRA rank怎样选择？</summary>
<p>关联知识点待核实。</p>
</details>

rank控制可训练低秩增量容量/参数开销，目标模块、alpha/缩放、学习率、数据量与显存共同影响；固定留出集比较r与成本，非越大必好。

<details data-binding-status="pending_semantic_verification">
<summary>（13）尝试多种微调/RL吗，为何当前方案？</summary>
<p>关联知识点待核实。</p>
</details>

按真实试验说明SFT、LoRA是不同维度、偏好优化和RL策略目标不同；固定数据与验收比较效果、成本、风险，原帖无实际结果不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（14）Reward怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

定义业务/任务可验证奖励、约束和错误代价，规范尺度、分母、延迟奖励及冲突；独立评估并检查Proxy优化，不能只优化格式分。

<details data-binding-status="pending_semantic_verification">
<summary>（15）RL优化端到端结果还是单步决策？</summary>
<p>关联知识点待核实。</p>
</details>

任务终端奖励可评价完整结果但信用分配困难，步级奖励可提供局部反馈但可能鼓励局部最优或误标；组合需保持目标一致、用端到端独立质量复核。

<details data-binding-status="pending_semantic_verification">
<summary>（16）Reward Hacking怎样处理？</summary>
<p>关联知识点待核实。</p>
</details>

固定真实目标及独立检查，找代理分高但完成差的反例，限制可作弊路径，重设/校准奖励与留出任务，指标和训练模型分离；原帖没给具体经历。

<details data-binding-status="pending_semantic_verification">
<summary>（17）GRPO重要性采样数学意义？</summary>
<p>关联知识点待核实。</p>
</details>

在同一上下文，以旧策略采样动作后用概率比 r=πθ(a|s)/πold(a|s) 对更新策略目标重加权；GRPO常用组内相对奖励估优势，clip抑制比值过大更新，实际实现可按token/序列定义。裁剪有偏，不能称完整无偏或与参考模型KL同一个量。

<details data-binding-status="pending_semantic_verification">
<summary>（18）KL散度系数等超参数如何调优？</summary>
<p>关联知识点待核实。</p>
</details>

KL限制策略偏离参考策略的程度（具体目标依实现），固定训练预算、数据和留出评测对照系数、clip等；看奖励、任务质量、分布漂移、训练稳定和安全，防只选最高训练奖励。

<details data-binding-status="pending_semantic_verification">
<summary>（19）多轮任务端到端训练怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

以完整轨迹及实际环境状态构造任务，模型动作和真实工具观察分开，定义终局成功及必要过程约束，处理截断、信用分配和预算；隔离环境防真实副作用，留出不同任务验证。

<details data-knowledge-key="agent-eval-framework">
<summary>（20）模型/系统效果如何评估，指标计算？</summary>
</details>

把每条查询需要完成的子目标和硬约束写成可验证判据，同时报告子目标覆盖与整任务成功。复杂查询不能只因答对其中一部分就算整题正确；开放语义用校准后的人工或模型评分，确定状态和数值尽量由程序检查。

[Agent评测实践](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)区分任务、执行、轨迹、最终环境结果与评分器。模型最终说“已完成”是一条回复，不等于请求的产物或事实已经成立。

教学算例：10条查询各有3个必答子目标，系统答对29个子目标，覆盖率为29/30，约96.7%；其中一条漏了一个必答项，整题成功仍只有9/10，即90%。这是两种不同口径，不是本项目成绩。若还有权限或禁止动作，违反硬约束的运行即使内容齐全也不能算合格。

保留每个子目标的证据、失败类别和整题结果，分别查看单意图、多意图、歧义和长链任务。比较版本时固定用例和环境，说明有效运行、环境故障与任务失败的分母；必要时多次运行观察稳定性，不能只展示最好一次。

延伸阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（21）复杂/多意图查询准确率如何评？</summary>
<p>关联知识点待核实。</p>
</details>

先定义原子意图与每个必要证据/输出，通过micro/macro precision/recall和整题全部满足率区分部分成功；允许合理多解并人工核冲突，固定标注及分母。

<details data-binding-status="pending_semantic_verification">
<summary>（22）首Token延迟大概多少？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开数值。明确TTFT起点到首个有效token、排队和网络是否含在内，报告分位数与并发/输入长度条件。

<details data-binding-status="pending_semantic_verification">
<summary>（23）系统性能主要因素？</summary>
<p>关联知识点待核实。</p>
</details>

模型与硬件、前缀/输出长度、KV内存和并发/排队、检索、工具、网络及I/O；分阶段真实profile，不凭单一指标。

<details data-binding-status="pending_semantic_verification">
<summary>（24）写出Attention公式并解释。</summary>
<p>关联知识点待核实。</p>
</details>

Attention(Q,K,V)=softmax(QKᵀ/√d_k+M)V（M为按需遮蔽分数）。Q/K匹配并归一化，V聚合；mask影响softmax前分数，多头可独立投影。

<details data-binding-status="pending_semantic_verification">
<summary>（25）QKᵀ为什么除√d_k？</summary>
<p>关联知识点待核实。</p>
</details>

简单独立零均值、单位方差分量下点积方差约d_k，除√d_k使标准差规模稳定，降低softmax过早饱和的风险；实际相关分布可能不满足理想假设，不是普遍精确恒等。



## 延伸阅读（非原题主绑定）

- [rerank](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- [evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
