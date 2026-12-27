美团 AI 应用开发实习一、二面，原文记录一面约 60 分钟、二面约 45 分钟，主要涉及后端基础与现场 AI Coding。作者后续自述收到 offer；具体面试年份、部门与现场答案未完整披露。下文短答为编辑整理的通用备考思路，不代表作者现场回答；缺少题面或本人经历的内容保留待补，不据此补出 Agent 实现题。

## 一面

<details data-binding-status="pending_semantic_verification"><summary>（1）请自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>应结合本人真实背景、相关实践与求职方向介绍自己。原文没有记录作者的自我介绍，不代写个人履历，关联知识点待核实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）围绕实习经历展开追问。</summary><p>关联知识点待核实。</p></details>
<p>按本人实际参与的工作说明职责、处理的问题和可核实的结果。原文没有记录具体追问及作者回答，不补造实习项目或成果，关联知识点待核实。</p>

<details data-knowledge-key="mysql-index"><summary>（3）介绍 MySQL 中的索引。</summary></details>
<p>编辑整理：可先限定 InnoDB：聚簇叶子保存行，二级叶子含索引列和主键；范围与联合索引按键顺序组织。覆盖可减少取额外列的访问，但仍有MVCC边界；最后结合EXPLAIN与真实查询验证成本。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）多线程相关内容。</summary><p>关联知识点待核实。</p></details>
<p>原文只记录“多线程相关的内容”，没有具体问题、代码或约束。保留原题范围，待补充题面后再关联知识点。</p>

<details data-knowledge-key="java-aqs-reentrant-lock"><summary>（5）AQS。</summary></details>
<p>编辑整理：AQS 用可原子更新的state与等待队列提供同步框架，子类定义获取和释放策略，并支持独占或共享。获取失败后等待并重试，唤醒不等于取得资源；ReentrantLock把state用于重入计数，公平性由策略决定，FIFO队列本身不保证公平。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）状态机相关场景题（原题未完整记录）。</summary><p>关联知识点待核实。</p></details>
<p>作者记不清完整题目，只提到可能与状态机有关。场景、状态、事件和约束均未记录，不重建题干或补造答案，关联知识点待核实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）锯齿状遍历二叉树（完整题面未记录）。</summary><p>关联知识点待核实。</p></details>
<p>原文仅给出算法名称，没有完整输入输出、示例或约束。这里保留题名，不把编辑自拟练习当作原题，关联知识点待核实。</p>

## 二面

<details data-binding-status="pending_semantic_verification"><summary>（8）请自我介绍。</summary><p>关联知识点待核实。</p></details>
<p>应按本人真实经历介绍背景和相关能力。原文没有记录作者的具体回答，不代写个人履历，关联知识点待核实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）聊此前在美团的实习、部门经历与工作强度。</summary><p>关联知识点待核实。</p></details>
<p>围绕本人真实参与的部门与实习工作复盘职责和体验。原文没有具体回答，不推断部门、工作安排或个人经历，关联知识点待核实。</p>

<details data-knowledge-key="async-job-queue"><summary>（10）MQ 消费者的使用要注意什么？</summary></details>
<p>编辑整理：先确认消息Schema与业务身份；完成受约束的业务写入及幂等账本后再ACK或推进位点。提交后确认前崩溃可能重投，所以要去重；失败按可恢复性有限重试并隔离，保序要限定实体范围，并控制并发、观察积压。外部副作用还需下游幂等或对账，队列确认不等于端到端只执行一次。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）多线程的使用要注意什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未说明具体多线程场景或追问边界。不能直接改写成线程池、锁或特定框架题；补齐题面后再确定知识关联。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）现场使用美团 AI Coding 工具解决问题（具体任务未披露）。</summary><p>关联知识点待核实。</p></details>
<p>原文仅记录现场使用 AI Coding 工具，未披露任务、工具名称、输入输出与验收条件。不补造实现方案或效果数据，关联知识点待核实。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）平时有学习 AI 吗？怎么使用？</summary><p>关联知识点待核实。</p></details>
<p>应说明本人实际学习和使用 AI 的方式，并以可核实的实践举例。原文未提供作者回答，不代写工具偏好、学习路径或项目成果，关联知识点待核实。</p>

<details data-knowledge-key="mysql-index"><summary>（14）用户注册时，怎样让手机号不重复？</summary></details>
<p>编辑整理：先统一手机号表示并明确全局或租户内唯一范围，对有效规范值建立NOT NULL完整唯一键。应用先查只用于反馈，两个请求都查不到仍由数据库写入约束裁决；识别手机号重复键后按接口合同处理冲突。多表注册要明确结束或回滚整笔事务，不能认为重复键自动回滚所有前序写入。</p>

