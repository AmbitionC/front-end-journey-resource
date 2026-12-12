原帖自述为京东推荐算法暑期实习一面，围绕客服项目连续追问，再给出一道代码题题名。以下短答为编辑整理的备考思路，不代表当事人的实际回答；原帖未公开的模型、训练数据、意图数量与收益数字均不代填。

<details data-knowledge-key="agent-project-requirements"><summary>（1）上一个实习公司是干啥的？</summary></details>
<p>先用不涉及内部机密的业务描述，说明公司服务谁、解决什么问题，以及自己参与的环节。再交代输入、输出和权限边界；公司名称与未公开数字只按实际可披露信息回答。</p>

<details data-knowledge-key="agent-human-in-loop"><summary>（2）怎么切换的转人工？</summary></details>
<p>把用户主动要求、策略强制升级和系统无法继续处理分别说明，再给出接管状态与上下文移交方式。转人工后应停止冲突的自动动作，记录任务归属和结果；原帖未披露实现，不能代填某个阈值或平台。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（3）业务具体场景是什么？</summary></details>
<p>沿用户问题、可用资料、系统动作与验收结果介绍场景，并讲清自己负责哪一步。区分政策问答、业务查询与需要人工判断的请求，不把示例当成实际项目经历。</p>

<details data-knowledge-key="agent-metrics"><summary>（4）指标怎么做的？</summary></details>
<p>先定义每项指标的观察单位、分子分母、时间窗、排除项和版本，再说明数据来自什么日志或核验样本。把业务解决、事实质量、人工接管、延迟与成本分开看；不能把会话结束或未转人工直接算解决。</p>

<details data-knowledge-key="agent-project-evaluation"><summary>（5）有没有评估过具体是哪些优化点导致转人工率下降？</summary></details>
<p>先列模型、提示词、检索和路由策略分别改了什么，并固定任务切片与统计口径。离线消融帮助定位机制，线上同期随机对照用于估计业务影响；若只做了前后对比，就说明流量变化等替代解释，不能宣称单点因果。</p>

<details data-knowledge-key="agent-metrics"><summary>（6）之前模型幻觉率有多高？是否对比过前后幻觉差异？</summary></details>
<p>先明确按答案还是按断言判事实错误，用有效政策、知识或业务状态作依据，并固定抽样与标注规则。比较前后版本时同时给样本量、场景切片和不确定性；没有实际测量就如实说明，不能编造原始幻觉率。</p>

<details data-knowledge-key="agent-metrics"><summary>（7）客户并不知道模型出现幻觉，为什么幻觉会直接导致转人工？</summary></details>
<p>用户即使不知道幻觉这个术语，也可能因答非所问、错误政策或多次沟通而要求人工，系统还可能主动升级。沿同一会话核对答案、有效依据和接管原因，排除业务规定或工具故障；这些只是待验证路径，不能把相关性直接当因果。</p>

<details data-knowledge-key="agent-project-requirements"><summary>（8）“无法解决用户问题” 比较宽泛，具体是哪些问题无法解决？</summary></details>
<p>把无法解决拆成资料缺失、意图不清、工具或权限限制、流程失败及业务必须人工处理等可核验类别。每类说明触发证据、允许的降级或接管方式及解决标准，并用实际案例回答；原帖没有给出具体失败案例。</p>

<details data-knowledge-key="agent-memory"><summary>（9）长期记忆对当前轮次有什么实际意义？</summary></details>
<p>长期记忆只有在与当前任务相关、通过权限和时效检查并被装入本轮上下文后，才直接影响本轮回答。它可补回用户已确认的偏好、先前决定或未完成任务，减少重复询问；无关或过期记录则会增加噪声。应比较有无记忆时的任务正确性、重复提问、错误记忆注入、延迟和成本。原文没有提供该实习项目的收益数据。</p>

<details data-knowledge-key="agent-failure-recovery"><summary>（10）项目流程中有没有出现失败情况？一般是什么样的失败？</summary></details>
<p>按检索、模型、工具、权限和业务约束分类，展示一次实际失败的输入、日志、状态与影响。瞬态故障可在预算内重试，权限拒绝和永久业务错误应停止或升级，写入结果未知时先对账；没有原始记录就不能把教学案例说成现场故障。</p>

<details data-knowledge-key="rag-pipeline"><summary>（11）项目中的知识检索是怎么做的？</summary></details>
<p>原文只记录提问，没有披露项目的具体实现。说明检索方案时，应讲清离线怎样解析、切块、保留来源版本和权限，再讲在线是否改写查询、如何在授权范围内召回、融合重排、组装证据并核验引用。向量库、BM25、Top-k 等只能报告实际配置；用召回、排序、答案忠实度和延迟定位问题，不能只说“做了向量检索”。</p>

<details data-knowledge-key="function-calling"><summary>（12）模型可以边思考边调用工具吗？</summary></details>
<p>可以在一个任务中交替推理、提出工具调用、读取结果，再决定下一步；支持 interleaved thinking 的具体模型/API 还允许在同一 assistant turn 的工具调用之间继续推理。模型输出的是工具名和参数，客户端工具由应用校验后执行，服务端工具由提供方运行时执行。thinking 文本本身不会运行代码；也不能把未完成的流式参数当成可执行调用。</p>

<details data-knowledge-key="agent-react"><summary>（13）ReAct 框架里 COT 的 thinking 部分可以自动调用工具吗？</summary></details>
<p>不能说 CoT 的 thinking 部分会自动执行工具。原始 ReAct 用 Thought、Action、Observation 描述推理与行动交替：模型提出行动，外部运行时解析并校验工具名、参数和权限，真正调用工具，再把结果作为 Observation 回传。现代原生工具接口可直接返回结构化调用，无须解析或展示详细思维链。自动循环来自程序编排，仍需步数、时间、token 与停止条件。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（14）逻辑已经很明确，为什么不用 workflow 而要用复杂架构Agent？</summary></details>
<p>如果步骤、分支和成功条件已经清楚，优先用代码和 Workflow 固定主链路，更便于测试、重试和审计。只有下一步必须根据新观察做开放语义判断、路径难以预先枚举时，才值得在受限节点引入 Agent。常见组合是外层固定流程、内层有界探索；授权、校验、预算和副作用提交由运行时掌控。复杂度应由同任务集上的质量收益、延迟和成本证明。</p>

<details data-knowledge-key="rag-routing"><summary>（15）结束语、招呼语这类场景也需要做RAG知识检索吗？</summary></details>
<p>纯粹的“你好”“谢谢，问题解决了”“再见”通常没有外部事实缺口，可以直接简短回应，跳过知识检索。不能只按招呼词判断：“你好，退款政策是什么”仍要处理业务问题；查询当前订单状态应调用获授权的实时工具；“不用了”还要结合任务状态判断是否需要澄清。评测同时统计不必要检索和漏检索，防止为省调用漏掉真实需求。</p>

<details data-knowledge-key="agent-memory"><summary>（16）实习里的长短期记忆是怎么实现的？</summary></details>
<p>原文未披露实习中的具体方案。一般把当前对话、任务状态和工具结果保存在会话级状态或 checkpoint 中，并按预算裁剪或摘要；跨会话仍有效的事实、偏好和经历进入持久存储，按用户/租户权限、时效和相关性召回。文件、关系库、向量索引各有适用查询，不是固定套餐。写入保留来源、版本及更新删除规则，摘要遗漏关键字段时能够回读原证据。</p>

<details data-knowledge-key="llm-long-context"><summary>（17）实际有没有遇到 lost in the middle 问题？多少文本长度会出现？</summary></details>
<p>原文没有给出实际遇到的问题样例或长度记录，不能替当事人回答“遇到过”。Lost in the middle 指关键信息位于上下文中间时，表现可能弱于放在开头或结尾；不存在所有模型通用的字符数或 token 阈值。应固定模型版本、任务、采样和上下文内容，交叉改变 token 长度、证据位置与干扰，比较正确率、引用和遗漏；先排除未召回、截断等问题，再判断位置敏感。</p>

<details data-knowledge-key="llm-model-selection"><summary>（18）你们用的是哪个模型？内部还是外部接入的？</summary></details>
<p>原文没有披露模型名称、版本或部署方式，无法判断使用内部模型还是外部接口。回答真实项目时应给出可公开的模型与版本、调用方式和职责分工，再说明数据边界、质量、工具/结构化输出能力、延迟、成本及运维取舍。外部 API 要核对区域、保留和版本生命周期；自托管还要计入算力、推理、升级和维护。最终选择应有同一业务评测集和降级回滚依据。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（19）如何提升模型的意图识别能力？</summary></details>
<p>先统一标签边界并清理冲突标注，再按错误切片补充相邻类、低频表达、否定和上下文样本，判断问题出在数据、上下文还是模型。验证时同时看每类指标、macro-F1、样本数及范围外误接与误拒，不能只看总体准确率。训练策略和阈值在验证集选择，冻结后再用独立测试集验证收益。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（20）用什么模型、什么方式训练的意图分类模型？</summary></details>
<p>原文只列出了追问，没有披露实际采用的模型或训练配置。一种可验证的方案是将标注请求接入预训练编码器和分类头做监督微调，并固定标签映射、推理上下文与会话去重切分。应在相同数据协议下比较质量、时延和成本，再用真实配置与实验记录说明项目选型。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（21）一共定义了多少个意图？</summary></details>
<p>原文没有给出意图数量，不能补造项目数字。数量应来自固定版本的标签表，并说明统计的是叶子业务意图，还是连父级和兜底状态一起计算。按可区分的业务行动及边界拆分类别，日期和订单号等参数放入槽位，同时区分范围外、信息不足与解析失败。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（22）意图识别模型的输出格式是什么？</summary></details>
<p>输出应遵守明确的机器合同，例如版本化的结构对象包含稳定 intentId，槽位按业务另行定义。分类器通过固定索引映射得到标签，生成式模型在支持时采用结构约束，并由应用端验证完整响应、Schema 和槽位。Schema 合法只证明结构合规，路由前仍需检查意图语义和授权。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（23）会不会出现意图名称输出不标准、多字少字的情况？</summary></details>
<p>自由文本生成可能把同一意图写成不同名称，直接按名称路由容易失败。用固定枚举 intentId 作为机器标签，展示名称由业务字典提供，并同步版本化标签表、模型索引和路由映射。未知标签或错误版本应拒绝并受控降级，不要用编辑距离把它自动猜成有副作用的动作。</p>

<details data-binding-status="pending_semantic_verification"><summary>（24）最长公共前缀</summary><p>关联知识点待核实。</p></details>
<p>原帖只给出题名，没有输入形式、约束或示例。此处保留原题名，待取得具体题干后再讨论解法与复杂度，不把常见版本的条件当作本次面试事实。</p>
