### 蚂蚁一面：交付门禁、准确率口径与商品问答

公司为蚂蚁，一面；标题只给 9 月 7 日，年份未注明。具体岗位、部门和时长未注明。原文是围绕实习项目的连续追问，出现的90%/100%都是被追问的口径或假设，不能写成作者项目实测指标。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

按原文四部分的可见问组记录；编号10—16、19—27存在原始缺号，不推断缺失问题。未定义的“声码”保原词。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）基础｜Transformer架构论文，解释是什么？</summary>
<p>关联知识点待核实。</p>
</details>

Transformer以注意力、前馈层、位置表示、残差及归一化组合序列建模；经典论文编码器/解码器不意味着现代LLM均采用同一种结构，例如许多只用解码器。

<details data-binding-status="pending_semantic_verification">
<summary>（2）基础｜Attention背后原理？</summary>
<p>关联知识点待核实。</p>
</details>

Q/K点积经缩放及mask/softmax形成权重，对V加权聚合，多头学习不同表示；观察到的权重不等同完整因果解释。

<details data-binding-status="pending_semantic_verification">
<summary>（3）基础｜为什么长距离计算能缩短时间、权重怎样排序计算？</summary>
<p>关联知识点待核实。</p>
</details>

标准自注意力允许位置并行计算与直接交互，较逐步RNN减少序列依赖路径，但全量注意力仍有长度平方级交互成本；不是先排序权重才计算。自回归生成仍逐token。

<details data-binding-status="pending_semantic_verification">
<summary>（4）基础｜论文已有多年，为什么更早不行？</summary>
<p>关联知识点待核实。</p>
</details>

架构进展与算力、数据、训练工程、并行与优化及推理部署共同发展，不能把产业表现归因单一论文或某个时间。

<details data-binding-status="pending_semantic_verification">
<summary>（5）基础｜本硕学习方向，是否有计算机课程？</summary>
<p>关联知识点待核实。</p>
</details>

据真实课程和实践回答，不补个人学历/课程详情。

<details data-binding-status="pending_semantic_verification">
<summary>（6）基础｜堆是什么概念？</summary>
<p>关联知识点待核实。</p>
</details>

完全二叉树的一种优先级约束表示，大根堆父≥子、小根堆相反；数组索引可访问父子，建堆通常O(n)，根访问O(1)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）基础｜堆排序及排序过程？</summary>
<p>关联知识点待核实。</p>
</details>

原地建大根堆，交换根与当前末尾并缩小堆，根下沉恢复约束，重复得到升序；O(n log n)，迭代实现O(1)额外空间，通常不稳定。

<details data-binding-status="pending_semantic_verification">
<summary>（8）实习原10｜主要以业务为主对吗？</summary>
<p>关联知识点待核实。</p>
</details>

按真实业务目标、技术工作和职责边界回答。

<details data-binding-status="pending_semantic_verification">
<summary>（9）实习原11｜AI意图识别依赖模型，选品推品与模型结合做过哪些研发？</summary>
<p>关联知识点待核实。</p>
</details>

区分模型能力、商品/规则证据、工程集成和实际本人研发内容；不代填模型训练或商品推荐收益。

<details data-binding-status="pending_semantic_verification">
<summary>（10）实习原12｜技术栈偏前端/客户端，主要做前端客户端吗？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实职责区分前端、服务端和协作，不编全栈比例。

<details data-binding-status="pending_semantic_verification">
<summary>（11）实习原13｜项目挑战和复杂度在哪里？</summary>
<p>关联知识点待核实。</p>
</details>

用真实问题、约束、取舍、实现和验证证据说明。

<details data-binding-status="pending_semantic_verification">
<summary>（12）实习原14｜现在仍在做吗？</summary>
<p>关联知识点待核实。</p>
</details>

原文未公开实际答复，以本人事实说明。

<details data-binding-status="pending_semantic_verification">
<summary>（13）实习原15｜直播间交易体验及选品推品业务难点？</summary>
<p>关联知识点待核实。</p>
</details>

根据真实需求说明实时状态、互动、商品信息一致性、权限和失败场景，实际挑战需业务数据佐证，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（14）实习原16｜很多逻辑是否主要在后端/服务端？</summary>
<p>关联知识点待核实。</p>
</details>

明确客户端展示及交互、服务端权威业务规则/数据和鉴权；真实分工依具体系统而非一概而论。

<details data-knowledge-key="agent-quality-gates">
<summary>（15）Agent原19｜多个环节的产物如何保证？</summary>
</details>

<p>为每个阶段定义输入输出合同与可验证条件，保存版本和证据，失败时阻止不合格产物进入下游。代码、结构、业务事实和用户行为需要不同检查；最终再按端到端目标验收。中间步骤通过并不自动证明最终可用，额外评审模型也不能替代可靠判据。</p>
<p>教学例子：生成代码通过语法检查但用户流程失败，应留在未验收状态；不能把每个节点都返回成功当成整体完成。原题未给具体节点实现，例子只说明门禁。</p>

知识导航：[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。

<details data-knowledge-key="agent-eval-framework">
<summary>（16）Agent原20｜如何依据证据逼近90%/100%；分析或“声码”不准怎么办，证据准确率指什么？</summary>
</details>

<p>先定义分母：全部进入任务、交给自动化的任务、实际尝试及人工接管分别计数，再定义正确和完成的判据。按难度和风险切片报告自主成功、错误、拒答与人工率，同时保存证据和独立评估。选择简单任务自动处理可能得到很高条件准确率，却不能推出全量任务都能自主完成。</p>
<p>教学例子：只把易题交给Agent并取得高正确率，还要披露自动化覆盖了多少输入、困难任务去了哪里。原帖的90%/100%是面试追问，不能直接列为实测结果。</p>

知识导航：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（17）Agent原21｜除了代码本身，那个东西是什么？</summary>
<p>关联知识点待核实。</p>
</details>

原文缺所指对象，先澄清是需求、规则、测试还是证据，再用实现说明，不编含义。

<details data-binding-status="pending_semantic_verification">
<summary>（18）Agent原22｜场景复杂度是否不高，模型加人工微调就能90%以上？</summary>
<p>关联知识点待核实。</p>
</details>

不能以推测证实指标。分任务复杂度及人工介入、固定样本与可验证成功标准，并报告各切片/失败样本；90%以上是追问假设，不是已证成绩。

<details data-binding-status="pending_semantic_verification">
<summary>（19）Agent原23｜交给Agent与人各多少，自动完成/准确率和90%/100%怎么解释？</summary>
<p>关联知识点待核实。</p>
</details>

明确总任务N、自动尝试A、自动可验证正确C及人工修正H；覆盖率A/N与自动准确率C/A不同，人工后最终完成率另算。0.9×1不等同全体100%，未给实测分母不作数字事实。

<details data-binding-status="pending_semantic_verification">
<summary>（20）Agent原24｜几十万行仓库、数字人直播新功能现有方案能适应吗？</summary>
<p>关联知识点待核实。</p>
</details>

不能由小改动自动推断大仓库跨模块能力。先定位真实需求与依赖/数据合同、状态机和角色权限，分小步验证、集成测试和回滚，现有方案需真实难度切片评估。

<details data-knowledge-key="rag-citation-grounding">
<summary>（21）Agent原25｜数字人机器人重点难点、商品推荐与问题准确率？</summary>
</details>

<p>先从有权限、版本明确的商品和规则数据获取证据，区分产品事实、推荐理由与无法确认的信息。生成回答后检查每项事实是否受到对应证据支持，并处理过期、冲突和缺失；证据不足则澄清、保留未知或转人工。数字人形象或更流畅表达都不能替代事实校验。</p>
<p>教学例子：商品资料没写某项兼容性，就不能把相似型号的描述当当前商品事实；应说明缺口并查可靠来源。这个商品场景是编辑示例，不是作者已经实现的机器人。</p>

知识导航：[引用溯源、Grounding 与事实一致性](../../../knowledge/llm/rag/rag-citation-grounding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（22）行为原26｜本硕或项目最失败的决策，重做怎么改？</summary>
<p>关联知识点待核实。</p>
</details>

选本人真实决策，说明信息与约束、后果、反馈和改进，不虚构。

<details data-binding-status="pending_semantic_verification">
<summary>（23）收尾原27｜有什么想问的？</summary>
<p>关联知识点待核实。</p>
</details>

按本人岗位关注点反问真实业务、职责、协作与评价要求，不替候选人编回答。

