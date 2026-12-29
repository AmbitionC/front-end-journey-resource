### 腾讯企业微信测开实习一面：工作流取舍与离线评测

原帖标题自述企业微信日常测开一面，技术追问集中在 Agent 项目；具体团队、面试日期与原帖发布时间未知。本页按自述业务语境整理，不从投递入口推断实际部门。以下按原帖可见问题顺序保留，算法条件未公开的部分不补写。经历未经外部核实；短答与示例是编辑补充的学习材料，不代表现场回答或公司的实际实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）合并 K 个升序链表。</summary>
<p>关联知识点待核实。</p>
</details>

最小堆保存每条非空链表的当前节点，取最小并加入其后继；N 总节点时间 O(N log k)，额外堆 O(k)。也可分治两两合并。空链表、重复值及返回节点复用按题面。

<details data-binding-status="pending_semantic_verification">
<summary>（2）戳气球。</summary>
<p>关联知识点待核实。</p>
</details>

经典区间 DP 按最后戳破的气球 k 转移：dp[l][r]=max(dp[l][k]+dp[k][r]+a[l]·a[k]·a[r])，外补边界1；区间按长度递增，O(n³)时间 O(n²)空间。实际ACM输入条件未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（3）简历上的项目是学习项目吗？</summary>
<p>关联知识点待核实。</p>
</details>

如实区分课程、个人练习、开源或实际用户项目，给出自己贡献和验证，不把练习伪称商业项目。

<details data-binding-status="pending_semantic_verification">
<summary>（4）用了哪个 Agent 框架？</summary>
<p>关联知识点待核实。</p>
</details>

仅报告真实使用的框架、版本、职责和限制；原帖没有给出答案。

<details data-binding-status="pending_semantic_verification">
<summary>（5）有没有用过 Agent Harness？</summary>
<p>关联知识点待核实。</p>
</details>

说明实际运行时、工具合同、状态、预算、权限和恢复机制；原帖未知使用情况。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（6）Workflow 搭 Agent 与 Harness + Skill 哪种更好？</summary>
</details>

<p>先约定 Harness 指哪些运行能力、Skill 封装哪些任务做法，再比较同一任务下的质量、恢复、权限、时延和维护成本，没有通用胜者。稳定步骤与业务不变量适合由 Workflow 明确控制；现成运行时可以承接模型循环、上下文和工具等能力，Skill 复用执行方法。它们也能组合：模型只在受控节点内选择，授权、状态、预算和验收仍由程序约束。</p>

<p>教学示例（非原面试实现）：报告任务的数据读取、校验和提交可保持固定步骤，Agent 在允许范围内选择分析路径，Skill 提供分析方法。无论使用什么框架，仍要检查工具权限、失败出口和实际产物。</p>

知识导航：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)

<details data-binding-status="pending_semantic_verification">
<summary>（7）直接用 AI 做推荐和召回，与你方案相比哪种效果更好？</summary>
<p>关联知识点待核实。</p>
</details>

固定同一候选库、用户时间切分与评测口径；传统召回/向量/模型生成候选在覆盖、成本、时延、冷启动与可控性不同。用 Recall@K、NDCG、实际接受率和对照实验，不能只说 AI 更好。

<details data-binding-status="pending_semantic_verification">
<summary>（8）有用户画像后具体怎样推荐内容？</summary>
<p>关联知识点待核实。</p>
</details>

画像是特征不是答案：先按权限和候选质量召回，再用显式偏好、近期行为与内容特征排序、去重和多样性约束，最后记录展示和反馈；用可用时刻而非未来数据构建特征。

<details data-binding-status="pending_semantic_verification">
<summary>（9）采纳、点踩反馈是否回流？</summary>
<p>关联知识点待核实。</p>
</details>

区分曝光与行为，记录候选/位置/上下文、有效负反馈和时延，采用可追踪的幂等事件，离线更新特征并用冻结评测及线上对照验证；原帖未给真实实现。

<details data-binding-status="pending_semantic_verification">
<summary>（10）完全没有偏好怎么冷启动？</summary>
<p>关联知识点待核实。</p>
</details>

以授权的热门/新内容和基础上下文建立多样化候选，允许显式兴趣选择并逐步探索，防止沿一次偶然行为过拟合；用冷启用户独立指标。

<details data-binding-status="pending_semantic_verification">
<summary>（11）信息茧房和重复推荐问题是否处理？</summary>
<p>关联知识点待核实。</p>
</details>

以已展示/已采纳集合去重、设置频控、类别/来源多样性与适量探索，兼顾用户控制和内容质量；离线覆盖/多样性和实际负反馈共同验收。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Go Context 用来做什么？</summary>
<p>关联知识点待核实。</p>
</details>

携带 deadline、取消信号和请求作用域的少量值，沿调用链传递；不是存储业务对象或强行终止 goroutine 的机制。

<details data-binding-status="pending_semantic_verification">
<summary>（13）Context 超时如何传递？</summary>
<p>关联知识点待核实。</p>
</details>

WithTimeout/WithDeadline 派生子上下文，父取消或较早 deadline 传播给子；代码需在阻塞等待/调用中观察 Done 或使用支持 Context 的接口，及时调用 cancel 释放资源。

<details data-binding-status="pending_semantic_verification">
<summary>（14）为什么不建议把 Context 存到结构体？</summary>
<p>关联知识点待核实。</p>
</details>

请求上下文生命周期对应一次调用，存进长生命周期对象容易混淆不同请求、过期 deadline 和取消；通常作为第一个参数显式传递。少数 API 有明确生命周期例外，不是语言语法禁用。

<details data-binding-status="pending_semantic_verification">
<summary>（15）用户量上升，推荐 Agent 系统最大性能瓶颈在哪里？</summary>
<p>关联知识点待核实。</p>
</details>

用分段耗时区分模型、召回、排序、用户特征读写、队列和外部接口；固定请求分布和硬件压测，观察P95/P99吞吐、错误和成本。无法无测量就断言具体瓶颈。

<details data-knowledge-key="agent-eval-framework">
<summary>（16）简历250条离线评测集如何设计？</summary>
</details>

<p>先定义任务、初始环境、允许信息和成功判据，再按常见、边界、无偏好、负反馈与工具失败等场景分层。知识库含有任务允许使用的业务证据，不必然是作弊；应防止测试题、标准答案、隐藏判据或未来反馈进入被测系统，并隔离各次执行的记忆与缓存。开发集、回归集和独立保留集分工清楚，固定版本与分母，报告各切片和遗漏风险；题目数量不能证明覆盖充分。</p>

<p>教学示例（非原面试实现）：同一任务的新一轮评测应从约定初始状态开始，不能读取前一次留下的答案或工具结果。若系统必须使用历史记忆，就固定可见的记忆快照与时间边界，单独检查有记忆、无记忆和冲突记忆的表现。</p>

知识导航：[Agent 评测：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)

<details data-knowledge-key="agent-eval-framework">
<summary>（17）评测题与记忆知识库重叠过高会不会造成作弊？</summary>
</details>

检索系统有意从许可知识库检索证据不等于作弊；不能让正确评测答案、标签或近重复泄漏到调优数据/记忆评测污染。冻结样本与时间切分，按来源任务分组去重、核重复和盲评。

<details data-knowledge-key="agent-eval-framework">
<summary>（18）评测集覆盖度怎么考虑、保证？</summary>
</details>

按真实流量和风险分层：常见意图、长尾、无答案、跨轮、权限、失败恢复及冷启动；每层明确样本量与指标，保留独立错误集，不用覆盖标签数量直接代表覆盖充分。

<details data-binding-status="pending_semantic_verification">
<summary>（19）业界有没有类似 Benchmark？</summary>
<p>关联知识点待核实。</p>
</details>

按具体目标选推荐排序、检索/问答或工具任务基准，并核对数据、环境和指标是否与业务同口径；公开 benchmark 不等于业务上线验收。

<details data-binding-status="pending_semantic_verification">
<summary>（20）是否对游戏感兴趣、打什么游戏？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实兴趣回答；原帖不含具体游戏或回答。

## 其他环节

原帖记载无自我介绍；候选人反问了解岗位业务，不新增面试官问题。

