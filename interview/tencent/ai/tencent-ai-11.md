问题选自作者自述的面试记录。以下短答用于备面讲解，不代表作者当场作答；按原帖可见问序逐组记录，未披露经历不补写。页面发表于2026-04-04，未披露面试绝对日期。

## 实习

原帖仅记载实习追问约28分钟，未披露可见题目，不补猜。

## 项目一

<details data-knowledge-key="agent-coding">
<summary>（1）已有 Claude Code，为什么重复做类似项目？</summary>
</details>

从目标用户、任务边界、可控数据与工具、质量基线说起，对同一任务比较完成率、返工、时延与成本。明确哪些能力更适配、哪些落后和维护代价；不能把接入另一个模型、界面不同或一次成功演示当作优势。

<details data-knowledge-key="agent-coding">
<summary>（2）与 Claude Code 的核心差异，哪方面更好、哪方面不如？</summary>
</details>

固定相同任务与版本，比较完成率、成本、时延、安全和改动质量，给出失败例与适配边界。原帖没有提供产品结果，不虚构优势。

<details data-knowledge-key="context-engineering">
<summary>（3）分层上下文管理，每一层负责什么？</summary>
</details>

把稳定规则、当前目标与约束、近期对话、任务状态、长期记忆和按需检索证据分开。按任务装配并保留来源与权限；层次不是固定行业标准，应解释自己系统中每层的生命周期、写入者和失效条件。

<details data-knowledge-key="prompt-context-compression">
<summary>（4）摘要生成器用什么模型，如何保证质量？</summary>
</details>

摘要要保留目标、已证实事实、否定条件、失败记录、未完成事项和出处。用原文对照和后续任务评估检查事实遗漏与歧义；模型选择须比较代表性样例。摘要不能替代需要逐字确认的原始证据。

<details data-knowledge-key="agent-subagents">
<summary>（5）有无 Subagent 探索，多个 Agent 的作用？</summary>
</details>

只有任务可独立分解且隔离有实际收益才启动；并行缩短等待但带来上下文重复、冲突、汇总和成本，需明确结果合同。

<details data-knowledge-key="agent-subagents">
<summary>（6）主 Agent 与子 Agent 如何通信？</summary>
</details>

子任务能独立、有明确输入输出且上下文隔离有价值时再拆分。通过结构化任务合同和结果消息交接，携带任务ID、状态、证据及失败信息；主节点负责汇总、冲突与全局预算。共享可变状态需要版本控制，不能靠多个Agent同时改一份记录。

<details data-knowledge-key="agent-run-loop">
<summary>（7）Agent 陷入死循环的情况及方案？</summary>
</details>

记录目标状态、已获证据、工具及规范化参数，识别连续无进展或同一失败反复出现。设置轮次、时间、token、费用和工具调用预算；区分临时错误、参数错误、权限拒绝与结果未知，再修复、查询对账或升级人工。重复换措辞不算进展。

## 项目二

<details data-knowledge-key="agentic-rl">
<summary>（8）GRPO 与 PPO 的区别？</summary>
</details>

先说明所讨论实现与目标。PPO通过受约束策略更新，常结合价值估计；GRPO使用同一问题的一组采样结果构造相对优势，典型实现省去独立价值模型。采样组大小、奖励质量、KL约束和任务分布都会影响效果，不能只用“更省显存”代替算法与评估。

<details data-knowledge-key="agentic-rl">
<summary>（9）KL 散度怎样加入，过大或过小有什么问题？</summary>
</details>

它限制当前策略偏离参考策略的程度。约束过强可能抑制必要学习，过弱可能鼓励追逐不可靠奖励并损害原有能力；需联合奖励尺度、训练曲线和保留任务评测调节，不能给所有实现一个通用固定值。实现上可将相对参考策略的 KL 作为损失惩罚项（如最大化策略目标减 β·KL），也可采用与奖励组合的实现；须先确认 KL 方向、估计方式和归约口径，不冒充作者的实际实现。

<details data-binding-status="pending_semantic_verification">
<summary>（10）QLoRA 的 rank 怎么设置？</summary>
<p>关联知识点待核实。</p>
</details>

rank 决定低秩更新容量及可训练参数量；按模型层、数据量、显存预算和固定验证集试验，比较质量与资源，原帖未披露实际 rank。

<details data-binding-status="pending_semantic_verification">
<summary>（11）训练参数如何选择，是否调参测试？</summary>
<p>关联知识点待核实。</p>
</details>

先固定数据、随机种子与评估口径，从学习率、batch、序列长度、rank 等少量变量做对照，记录验证损失、任务指标、显存和训练稳定性。原帖未披露实际结果。

<details data-binding-status="pending_semantic_verification">
<summary>（12）LoRA 与 QLoRA 的区别？</summary>
<p>关联知识点待核实。</p>
</details>

LoRA 冻结原权重并训练低秩适配器；QLoRA 在此基础上用低位量化存储冻结基础模型权重，计算时按实现反量化，用较少显存训练适配器，不等于把所有梯度和权重都量化到4位。

<details data-binding-status="pending_semantic_verification">
<summary>（13）量化对训练效果有什么影响？</summary>
<p>关联知识点待核实。</p>
</details>

量化误差与任务和量化配置有关，节省权重存储是收益，仍要比较固定评测、显存、计算开销与误差，不能承诺所有模型无损。

<details data-binding-status="pending_semantic_verification">
<summary>（14）梯度检查点原理，对速度大概减缓多少？</summary>
<p>关联知识点待核实。</p>
</details>

只保留部分前向中间激活，反向传播时按需重计算，用额外计算换激活显存。速度代价取决于被检查点包围的层、硬件和训练配置，原帖无实测百分比。

## 随机提问

<details data-binding-status="pending_semantic_verification">
<summary>（15）平时用过哪些 AI Agent 工具？</summary>
<p>关联知识点待核实。</p>
</details>

只列本人实际使用的工具、任务和限制，不编工具经历。

<details data-binding-status="pending_semantic_verification">
<summary>（16）AI 工具帮助最大的场景？</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实场景说明重复劳动、搜索上下文、测试或代码审阅的效益，同时交代校验与失败成本。

<details data-binding-status="pending_semantic_verification">
<summary>（17）有哪些 AI 应用或工具无法解决的场景？</summary>
<p>关联知识点待核实。</p>
</details>

上下文缺失、私有数据无权限、错误反馈或真实副作用不能靠猜解决；举本人实际未完成的任务，并说明何时人工接手。

<details data-binding-status="pending_semantic_verification">
<summary>（18）平时或实习的代码多少由 AI 生成？</summary>
<p>关联知识点待核实。</p>
</details>

按真实统计口径回答，如接受代码行或提交归因，不把 AI 建议次数当成生成代码比例；原帖未披露数值。

<details data-knowledge-key="agent-coding">
<summary>（19）是否使用或了解 OpenClaw，架构优势是什么？</summary>
</details>

依据公开文档及真实使用区分 Gateway 的渠道/会话职责与 Agent loop 的决策、工具和状态；说明持续运行的收益及权限、恢复风险。

<details data-knowledge-key="agent-coding">
<summary>（20）OpenClaw 或 Claude Code 还有哪些可改进？</summary>
</details>

围绕实际失败分析权限边界、状态恢复、上下文成本、工具不确定性等，提出可验收指标；不要凭产品印象断言内部实现。

<details data-binding-status="pending_semantic_verification">
<summary>（21）是否了解 Claude Code 源码泄露及其创新？</summary>
<p>关联知识点待核实。</p>
</details>

只依据官方公开文档、自己合法使用和可验证的公开资料讨论上下文管理、工具循环、权限与会话恢复；不转述或复刻泄露资料。

<details data-binding-status="pending_semantic_verification">
<summary>（22）开发 Agent 最难的部分是什么？</summary>
<p>关联知识点待核实。</p>
</details>

区分模型质量与系统稳定性，举真实失败，如工具结果未知、状态恢复或检索错误，说明怎么定位、怎样验收。

<details data-binding-status="pending_semantic_verification">
<summary>（23）自己做 Agent 踩过最大的坑？</summary>
<p>关联知识点待核实。</p>
</details>

仅讲真实故障、原因、修复及复现证据，原帖未提供经历。

<details data-binding-status="pending_semantic_verification">
<summary>（24）好 Prompt 和差 Prompt 的区别？</summary>
<p>关联知识点待核实。</p>
</details>

清楚目标、输入边界、输出格式、禁止项和可验证条件；好坏以同一评估集实测，而非长度或模板名字。

<details data-binding-status="pending_semantic_verification">
<summary>（25）除 Qwen3VL，是否用过其他多模态模型？</summary>
<p>关联知识点待核实。</p>
</details>

列本人实际型号与任务，区分图文理解、OCR 和部署开销，不替作者补型号。

<details data-binding-status="pending_semantic_verification">
<summary>（26）是否了解端侧部署的模型？</summary>
<p>关联知识点待核实。</p>
</details>

区分模型参数、量化与端侧运行时，按设备内存、时延、电量和准确率权衡；原帖未披露实际使用模型。

## Python 八股

<details data-binding-status="pending_semantic_verification">
<summary>（27）Python 深拷贝和浅拷贝的区别？</summary>
<p>关联知识点待核实。</p>
</details>

浅拷贝复制外层容器，内层可变对象仍共享；deepcopy 递归复制并借助 memo 处理重复引用与环，部分不可复制对象或自定义实现另有限制。

<details data-binding-status="pending_semantic_verification">
<summary>（28）Python 的装饰器是什么？</summary>
<p>关联知识点待核实。</p>
</details>

装饰器是接受函数或类并返回替代对象的可调用对象；@decorator 语法相当于定义后应用一次。包装函数传递参数与返回值时可用 functools.wraps 保留元数据。

<details data-binding-status="pending_semantic_verification">
<summary>（29）Python 字典的底层原理？</summary>
<p>关联知识点待核实。</p>
</details>

以 CPython 当前常见实现为例是紧凑哈希表，哈希值确定探测位置、冲突后继续探测并比较键，负载阈值触发扩容；保留插入顺序是 Python 3.7+ 语言保证，不等于所有解释器共享同一内存布局。

<details data-knowledge-key="os-deadlock">
<summary>（30）死锁的条件是什么？</summary>
</details>

结合互斥、持有并等待、不可抢占、循环等待分析；可用统一锁顺序、一次申请资源或适当释放等待破坏条件，具体策略仍需检查业务原子性。

<details data-knowledge-key="algorithm-hash">
<summary>（31）哈希表的原理？</summary>
</details>

哈希表先由哈希定位候选位置，再以键比较和碰撞处理确定元素；平均高效不等于所有输入都恒定O(1)。Python字典的具体存储和扩容细节应固定解释器与版本。

## Code

原帖记载无代码题。
