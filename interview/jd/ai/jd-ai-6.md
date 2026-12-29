### 京东金融推荐算法实习一面：画像图谱与研究选题

这份自述记录了京东金融推荐算法实习一面，题头写有 10 月 12 日，但未给年份，具体部门未知。问题追问的是简历中的推荐项目与研究想法，不能视为面试公司的系统实现。按原帖12编号组记录，标签数只引用题干、非独立实测，个人实习及求职无实际答复不补。经历未经外部核实；短答与示例为编辑补充的学习材料，不代表原项目配置、论文结论或现场作答。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实方向、成果、职责和验证介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）上一段6到9月实习是否项目结束，本次实习安排？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实日期与安排说明，不推测离职原因。

<details data-binding-status="pending_semantic_verification">
<summary>（3）快手业务场景/页面，负责推荐弹出助手还是对话岗位推荐？</summary>
<p>关联知识点待核实。</p>
</details>

区分推荐触达、用户选择、对话内检索和结果展示各责任，真实模块由本人说明；原文只是追问，没有确认实现。

<details data-binding-status="pending_semantic_verification">
<summary>（4）用户理解、多路召回怎样做？</summary>
<p>关联知识点待核实。</p>
</details>

依据授权用户请求及岗位相关的显式兴趣/约束形成候选意图，用不同检索路在统一权限及真实条件下召回融合，评相关性及偏差，不从用户无关个人属性推断或自动排斥。

<details data-binding-status="pending_semantic_verification">
<summary>（5）动态画像产出的结构/维度、如何落库？</summary>
<p>关联知识点待核实。</p>
</details>

以明确授权的目的、来源、有效期和版本存任务相关偏好/约束与事件来源，索引供检索，权威记录检查更新冲突和删除，用户能纠正；原项目字段与库未公开。

<details data-binding-status="pending_semantic_verification">
<summary>（6）996维意图标签库是谁建设？</summary>
<p>关联知识点待核实。</p>
</details>

996来自题干，标签本身和真实建设者未披露；按个人实际角色、定义、版本、标注核验及必要用途说明，不代填。

<details data-knowledge-key="recommendation-profile-graph-recall">
<summary>（7）用户-职位-职类图谱及动态画像，两链路是否独立、都召回？</summary>
</details>

<p>原帖没有确认数据结构、链路依赖或是否都参与召回。一般设计中，画像表示带来源和时间的用户状态、偏好或约束，可用于查询条件与排序特征；图谱表示实体关系，可生成候选或补充关系特征。两条链路若各自消费规范事件而不等待对方产物，可以并行；若图边由画像推断生成，就存在版本依赖。最终按统一物品标识、资格与时效合并候选，再评价排序和推荐效果。</p>

<p>教学示例（非原面试实现）：画像可提供用户明确偏好的类别，图可查找该类别关联的物品。若图中的意图边来自画像，图更新就要绑定画像版本；不能仅因分开存储，就断言两条链路完全独立，也不能把用了图数据库等同于 GraphRAG。</p>

知识导航：[推荐系统中的动态画像与图召回](../../../knowledge/data/storage/recommendation-profile-graph-recall.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）意向筛选和多目标精排解决什么、是否同招聘需求？</summary>
<p>关联知识点待核实。</p>
</details>

需澄清是用户岗位推荐还是用于企业录用。候选排序依合法岗位相关目标、候选资格/真实用户意图及质量合同，评估相关性、公平性和反馈，不能以模型排名自动决定用工。原帖未确认具体场景。

<details data-binding-status="pending_semantic_verification">
<summary>（9）多模型/推荐算法是论文成果吗，想法怎样形成？</summary>
<p>关联知识点待核实。</p>
</details>

分真实论文、工程产物、参与作者与本人责任，说明问题、基线和真实证据。

<details data-knowledge-key="agent-project-requirements">
<summary>（10）第一篇多Agent论文来自什么项目场景/痛点？</summary>
</details>

<p>原帖未给论文题目、具体痛点或验证结果，不能代答。复盘应先讲真实任务、使用者、当前基线和失败成本，指出现有流程在哪一步不足，再解释为什么增加 Agent 协作可能有用，形成可检验的目标与约束。用同样任务比较基线，说明质量、成本和新增复杂度；“用了多 Agent”本身不是研究贡献，项目演示也不能代替论文与实验依据。</p>

<p>教学示例（非原面试实现）：若瓶颈只是缺少确定的字段校验，先补规则更直接；若信息分散且需要多种独立证据，才提出协作假设，再比较单 Agent、固定工作流与协作方案。是否有效要由实际证据判断。</p>

知识导航：[从真实需求定义 Agent 项目](../../../knowledge/career/agent-project-requirements.md)

<details data-binding-status="pending_semantic_verification">
<summary>（11）推荐召回实习，未来职业规划？</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实兴趣、研究/工程经验和目标岗位回答。

<details data-binding-status="pending_semantic_verification">
<summary>（12）对京东金融业务了解与实习性质期望、反问？</summary>
<p>关联知识点待核实。</p>
</details>

据本人公开了解和真实日常/转正意愿回答，不推测实际团队政策。

## 其他环节

原作者自述已OC、无手撕，非企业外部认证。

