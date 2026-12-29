### 携程数据工程面试：Agent ETL、数据口径与 Skill

作者自述参加携程数据仓库方向面试，开场问句称岗位为数据工程师；部门与轮次未披露。原文记为9月11日，没有注明年份。按原帖可见面试问题及手撕记录，流程说明和反问另列。

以下经历未经独立核验。短答与例子由编辑补充，用于学习，不代表作者的现场作答或原项目实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）英语口语、用英文简单自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实经历准备英文简明介绍，例如从专业方向、依据本人实际项目职责到目标岗位，不代编语言成绩。

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍实习印象深项目。</summary>
<p>关联知识点待核实。</p>
</details>

用真实目标、方案、本人贡献及验收结果回答。

<details data-binding-status="pending_semantic_verification">
<summary>（3）ETL链路、数仓几层，各层职责与核心指标？</summary>
<p>关联知识点待核实。</p>
</details>

典型ODS保留原始来源，DWD清洗规范明细，DWS主题汇总，ADS面向应用；实际分层名字依项目，指标明确时间/去重/维度/分母、版本和血缘，不能推断原系统。

<details data-binding-status="pending_semantic_verification">
<summary>（4）链路整体开发多久？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实任务范围、依赖和记录报告，原帖无数字。

<details data-binding-status="pending_semantic_verification">
<summary>（5）独立负责还是多人协作？</summary>
<p>关联知识点待核实。</p>
</details>

区分个人模块和团队共同产出，按事实。

<details data-binding-status="pending_semantic_verification">
<summary>（6）埋点定义模糊/原始数据不清怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

查埋点字典、触发条件、样本与真实客户端事件，口径与owner核，未知先标记/阻断不可靠指标，版本化契约与测试保障下游。

<details data-binding-status="pending_semantic_verification">
<summary>（7）请教mt主要什么问题、怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>

原帖缩写mt未解释；按真实协作对象、具体技术问题、证据和解决过程回答，不猜身份。

<details data-binding-status="pending_semantic_verification">
<summary>（8）AI生成脚本如何验收可信？</summary>
<p>关联知识点待核实。</p>
</details>

按数据契约、schema、SQL/脚本review，固定输入与已知结果验证分组/空值/重复/边界，和基线对账并监测血缘/运行结果，限制访问。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（9）Agent自动生成ETL架构？</summary>
</details>

<p>先明确输入、目标数据和业务不变量，把读取元数据、生成候选转换、执行验证、发布分开。Agent 在受限范围内做语义规划或生成，工作流负责依赖、权限、重试和验收；保存数据、代码与决策版本，失败能定位并从安全边界恢复。框架名称本身不能证明链路可信。</p>

<p>教学示例（非原面试实现）：候选转换先在隔离样本上运行，核对主键、行数和关键指标，再按发布规则提交；验证失败时返回诊断并限制修复次数，不允许 Agent 自行删掉质量门禁。</p>

知识导航：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)

<details data-knowledge-key="data-contracts">
<summary>（10）Agent黑盒如何校验调用表和口径，定义模糊？</summary>
</details>

<p>先把字段含义、数据粒度、主键、过滤条件、时间口径与版本写成可审阅的数据契约，再记录实际选表、字段和转换逻辑，用经确认的样本与基线对账。结构合法不能证明业务语义正确；定义不清时由数据负责人和业务方澄清并留存版本，不能让模型自行补全口径。</p>

<p>教学示例（非原面试实现）：“订单金额”需要先确认币种、元或分、是否扣除退款，以及按支付时间还是下单时间统计。表名相似或 SQL 能运行，都不能证明这些定义一致。</p>

知识导航：[Data Contract 与上下游协作](../../../knowledge/data/pipeline/data-contracts.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）工作内容分几部分，各做什么？</summary>
<p>关联知识点待核实。</p>
</details>

按实际职责、输入输出和真实交付证据说明。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Agent测试哪些优化怎么落地？</summary>
<p>关联知识点待核实。</p>
</details>

固定代表与历史失败、判据及版本，分确定性脚本/数据检查与语义评测；故障复现、权限和结果核验，灰度上线并记录指标，原帖无实测。

<details data-knowledge-key="agent-skill-design">
<summary>（13）理解Skill、如何编写提升效果？</summary>
</details>

<p>Skill 将一类任务的做法与所需资源组织成可复用单元。写清适用与不适用场景、输入、步骤、工具边界、输出和验收条件，重资料按需读取；固定版本，用未参与编写的案例检查触发和执行效果。具体宿主格式各异，文字说明也不能授予应用尚未允许的数据库权限。</p>

<p>教学示例（非原面试实现）：一份数据核验 Skill 可要求先读表结构、列出未确认口径、生成核验计划，再检查结果；缺定义时应停止并澄清，而非输出看似完整的指标结论。</p>

知识导航：[Agent Skill 的设计与治理](../../../knowledge/llm/agent/agent-skill-design.md)

原文还涉及 AI 脚本验收、Agent 测试、对账和数仓质量，本页未穷举。手写 SQL 仅记为 Top 10，缺少表结构与任务条件，不补写题目；也不推断实际 Agent 框架、模型、表结构或测试成绩。

<details data-binding-status="pending_semantic_verification">
<summary>（14）新旧两张表怎样对账？</summary>
<p>关联知识点待核实。</p>
</details>

固定相同业务时点和数据水位、主键/维度/金额单位与空值语义，比较行数、重复/缺失、分组汇总与逐键字段差异；对差异定位血缘和版本，不能只对总行数。

<details data-binding-status="pending_semantic_verification">
<summary>（15）数仓数据异常怎样排查？</summary>
<p>关联知识点待核实。</p>
</details>

按影响分层查数据量、空/重复/分区时效、schema与血缘，核源数据、调度、转换及写入SQL版本，隔离错误批次并按权威规则补数回归。

<details data-binding-status="pending_semantic_verification">
<summary>（16）不同数仓分层DQC关注什么？</summary>
<p>关联知识点待核实。</p>
</details>

ODS关注完整性/时效与原始契约，明细关注唯一、非空、关系和标准化，汇总关注口径/可加性与对账，应用层关注消费约束、延迟和正确性；具体阈值依业务。

<details data-binding-status="pending_semantic_verification">
<summary>（17）手撕｜SQL Top10。</summary>
<p>关联知识点待核实。</p>
</details>

题没给表名、指标、并列与分组条件。通用全局按指标DESC加稳定ID次序，LIMIT 10；分组Top10需ROW_NUMBER over(PARTITION BY…ORDER BY…)，并列若需全保用RANK或DENSE_RANK按真实约定，不编SQL字段。

## 其他环节

原文开头面试官确认流程，结尾反问无具体内容。

