### 字节 AI 应用开发一、二面：规划、结构化输出与部署取舍

原文明确岗位为 AI 应用开发、偏后端，记述一面细问项目，二面结合项目、基础知识和算法。下面四组选自二面的原题 2–5。具体面试日期未注明；发帖日期不作为面试日期。原文没有说明部门。

本文未展开原题 1 的业务背景、6 的 Transformer、7 的图像处理与 RAG、8 的个人 AI 工具使用、9–12 的 C++/网络/进程线程，以及 13 的三数之和。所有这些都是明确记录的原题，属于本稿未选录范围，并非关键词缺失。答案、数据结构和演算均为编辑补充，不代表原作者当时答过、项目已实现或实测通过。

## 一面

<details data-binding-status="pending_semantic_verification">
<summary>（1）简历项目深挖（约一小时，具体题干未公开）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>这一轮只记录了项目被逐点追问，没有列出具体题干，不补造现场问题。</p>

## 二面

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目背景？为什么要做？应用场景？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先讲电子器件相关 Agent 面向的真实使用者、需要解决的工作、输入输出和验收条件。候选人未公开完整应用与效果，不把学术任务外推成企业部署。</p>

<details data-knowledge-key="agent-paradigms">
<summary>（3）输入输出怎样分层，为什么选 Plan-and-Execute，而不是 ReAct？</summary>
</details>

先定义任务、计划、执行结果和验收四层合同。Plan-and-Execute 显式维护步骤与依赖，ReAct 根据最新观察选择下一行动；两者可组合，选型要用相同任务与总预算比较，不能只声称“先规划更聪明”。

可以用一个教学业务 Agent 说明边界：入口输入用户目标、对象、限制和允许动作；Planner 输出带步骤 ID、依赖、所需工具与成功条件的计划；Executor 接收一个已验证步骤，返回执行状态、结构化结果、证据和错误；Verifier 用任务合同检查最终状态。工具实际执行由运行时负责，模型提出的计划不能跳过授权或任意调用未注册能力。

例如“核对一份清单并生成差异报告”能先明确“解析、逐项查询、对比、汇总”，显式计划方便定位漏项与复用检查点。若查询发现对象不存在，需要根据结果追查别名，探索分支更适合观察驱动决策。可用外层计划维持完整性，内层 ReAct 查证某一步。

Plan-and-Execute 也能在执行反馈后重规划，不能把“不允许中途调整”当成定义。LangChain 的工程示例就包含执行后决定结束或修订后续计划的环节。[LangChain：Plan-and-Execute Agents](https://www.langchain.com/blog/planning-agents)

比较时固定任务集、模型与总 token/工具/时间预算，报告合格任务率、遗漏步骤、无效调用、延迟和总成本；重规划与汇总也计成本。已提交的副作用不因重新规划而重跑。原问中的“每一层”没有披露作者实际模型架构，以上是应用层教学分层，不推断其神经网络层数或真实模块。

知识导航：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-knowledge-key="prompt-structured-output">
<summary>（4）结构化是怎么做的，应该包含哪些内容？</summary>
</details>

先说明结构化对象服务于哪个下游，再定义字段、版本、必填项、枚举、空值和错误状态。合法 JSON、符合 Schema 与事实正确分别验收；模型输出通过业务与权限检查后才能驱动操作。

原题未说明作者是在结构化计划、工具参数还是最终结果，不能替作者补造具体实现。面试答法应先明确这个范围，再展示真实对象。作为教学例子，报告结果可含 `schema_version`、`status`、`items`、`evidence_refs` 和 `missing_fields`；执行状态区分完成、缺参、部分成功与失败，避免用一个字符串同时承载报告与执行命令。

例如结果是 `{"status":"need_input","items":[],"missing_fields":["object_id"]}`，应进入补参流程；它不是“生成了一份空报告所以任务完成”。定义 JSON Schema 时，用 `required` 显式要求字段、`enum` 收紧状态、数值边界限制范围，必要时以 `additionalProperties: false` 拒绝额外字段。仅在 `properties` 列出字段不会自动使它必填；缺字段与值为 `null` 也不同。[JSON Schema：对象与必填属性](https://json-schema.org/understanding-json-schema/reference/object)

若模型 API 支持约束输出，核对实际模型、网关和支持的 Schema 子集；应用侧仍处理拒答、截断、解析错误与结构不符。结构校验通过后，再查引用是否属于当前允许证据、对象是否存在、值和单位是否正确、主体是否有权使用。模型自报 `confidence=0.99` 不能替代这些校验。

格式可修复的错误提供明确诊断并限次再生成；权限错误或引用伪造应阻断，不能用宽松解析器凑出对象后写库。Schema、Prompt、模型与消费者版本一起做契约回归，避免新增必填字段后旧客户端静默出错。

知识导航：[结构化输出与 JSON Schema](../../../knowledge/llm/prompt/prompt-structured-output.md)。

<details data-knowledge-key="agent-debugging">
<summary>（5）失败案例是怎么做的？</summary>
</details>

把失败描述变成可观察断言，保存脱敏输入、版本、状态、工具观察与实际结果，在隔离环境复现并定位最早偏差。修复后比较同一案例与相关回归集；一次重新运行成功不能证明失败已消失。

原文只记录这句提问，没有给出作者具体 bad case，也没有明确问到重试或恢复。下面的复现、恢复和验收是编辑展开，不能标成原面试追加追问。

一份可教学的失败档案至少包含：预期结果、实际结果、输入与允许范围、代码/Prompt/模型/工具/索引版本、运行状态、关键 Trace、根因假设、最小修复和回归断言。先区分检索漏证据、模型误读、结构不符、工具异常、权限问题与业务结果错误，避免所有问题都用“加一句 Prompt”处理。

教学例子：用户要求只读核对，Agent 却选择了更新工具。冻结当时工具目录与输入，使用写入捕获器在沙箱复现；对齐“候选工具选择 → 参数 → 策略判断 → 执行结果”，找出最早可控偏差。修复可能是收窄工具集合或执行层拒绝写入，而非仅在最终回答里说“我不会修改”。回归断言检查实际没有写操作，并验证仍能完成合法只读任务。

若失败具有随机性，同一条件下运行多次，报告失败比例和样本，而非挑一条成功截图。另保留未参与调优的相邻任务，防止只记住坏例子措辞。作为恢复设计补充，外部写操作超时表示结果可能未知，先查询业务状态，再决定重试或补偿；不能为了复现错误再次影响真实资源。

知识导航：[Agent 调试方法与失败复现](../../../knowledge/llm/production/agent-debugging.md)。

<details data-knowledge-key="llm-open-source-deployment">
<summary>（6）为什么本地部署，显存由哪些部分构成？</summary>
</details>

根据数据位置、离线要求、任务质量、延迟、吞吐和运维成本选择部署位置。推理显存至少包含权重、KV Cache、激活与临时工作区及运行时余量；模型文件装得下不代表目标并发和上下文都跑得动。

本地部署的理由必须落在实际约束上，例如数据不可离开受控环境、需要离线运行或已有稳定自有算力；不能泛称“本地一定更便宜、更安全、更快”。与托管 API 比较同一任务质量、峰值流量、排队、硬件利用率、升级监控与故障恢复总成本。原文未给模型名、参数规模、卡型或数字，不为作者虚构这些配置。

先分开推理与训练。推理权重粗估为“参数量 × 每参数字节数”：教学用 7B 模型，FP16/BF16 权重约 14 GB（约 13.0 GiB）；4 bit 理论权重约 3.5 GB，但实际还要加量化 scale/元数据与未量化部分。训练还需梯度、优化器等，不能把训练的粗估直接当推理显存。

普通自回归注意力中，一批等长序列的 KV Cache 可粗估为 `2 × 层数 × 序列长度 × KV头数 × 头维度 × 元素字节数 × 批量`。教学设定 32 层、8 个 KV 头、头维度 128、缓存元素 2 字节、长度 8,192、批量 1，约为 1 GiB；批量 4 约 4 GiB。分页、预分配、共享前缀、滑窗或特殊模型架构会改变实际账，不能套用到所有引擎。KV 缓存用更多内存减少重复计算，量化压缩权重则是另一项资源取舍。[Hugging Face：KV Cache](https://github.com/huggingface/course/blob/main/chapters/en/chapter1/8.mdx)、[推理与量化](https://github.com/huggingface/course/blob/main/chapters/en/chapter2/8.mdx)

最后测实际峰值：长输入预填充、长输出、高并发、取消后释放与突发请求；记录显存 allocated/reserved 口径、OOM、首 token 延迟、吞吐和错误率，并给激活、工作区、框架、驱动与碎片留空间。只有满足目标负载与质量才算部署方案合格。

知识导航：[开源模型选型、推理与本地部署](../../../knowledge/llm/basics/llm-open-source-deployment.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Transformer 的原理？</summary>
<p>关联知识点待核实。</p>
</details>

<p>输入映射为 token 表示，注意力计算位置间相关权重，前馈层进行非线性变换，残差与归一化形成多层表示。位置机制表达顺序；自回归解码器用因果掩码防止读取未来 token，推理逐步预测与训练并行计算需区分。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（8）图像处理怎么做的？RAG 怎么搭的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>图像先按实际任务选择预处理、OCR、视觉模型或特征提取；保存来源位置与置信边界。RAG 对资料解析、切块建索引，再按权限检索、重排和装配证据。原文没有具体模型、图像算法或索引配置，不假定实现。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（9）平常用哪些 AI 工具？</summary>
<p>关联知识点待核实。</p>
</details>

<p>列出实际使用工具与工作任务，说明本人设计、验证和修改的内容；未使用的工具不冒充经验。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（10）为什么要用 C++？C++ 的优势？</summary>
<p>关联知识点待核实。</p>
</details>

<p>C++ 支持静态类型、RAII、资源生命周期控制和低层内存布局，可用于对性能和系统接口有要求的场景。开发和安全成本也存在，优势需根据真实工作负载与工具链测量。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（11）C++ 智能指针有哪些？怎么实现的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>unique_ptr 表达独占所有权，通常通过移动转移；shared_ptr 使用控制块维护强弱引用计数，最后强引用释放对象，最后弱相关引用清除控制块；weak_ptr 不增加强计数，lock 安全尝试取得共享所有权。控制块计数同步并不自动保证被管理对象线程安全，循环强引用仍需处理。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（12）TCP 相关，介绍网络通信全流程。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先区分地址解析、TCP 建连、TLS（若有）、应用协议和关闭。TCP 提供有序可靠字节流，序列号、ACK、重传、流量及拥塞控制服务传输；应用还需处理分帧、超时、重连及未知业务结果。原题没有指定 HTTP 等应用协议。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（13）进程与线程相关。</summary>
<p>关联知识点待核实。</p>
</details>

<p>进程有独立虚拟地址空间与资源边界，线程在进程内共享多项资源并各自维持栈与调度状态。共享数据需同步；进程间协作需 IPC，具体创建和切换成本取决于平台及工作负载。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（14）手撕：三数之和（原文只给题名）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>若按常见求和为0且去重三元组的契约，排序后枚举一个数，用左右指针根据和移动，跳过重复值，时间 O(n²)。原文未给输入范围、目标值或返回约定，不把这些教学前提当完整题面。</p>

