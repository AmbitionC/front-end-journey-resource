问题选自作者自述的面试记录。以下短答用于备面讲解，不代表作者当场作答；按原帖17个可见问组记录，未知个人与项目配置不补。页面发表于北京时间2026-10-18，未披露面试绝对日期。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）数据分析Agent使用对象、主要功能、解决什么？</summary>
<p>关联知识点待核实。</p>
</details>

按真实用户、数据任务、限制及输入输出描述，不能代编项目细节。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（2）不用Agent也能取数，Agent增量价值是什么？</summary>
</details>

从真实用户及任务出发，说明自然语言需求澄清、指标口径、权限、查询与结果解释分别由谁负责。稳定校验和执行流程可由Java工作流控制，模型只承担需要语义判断的节点；用同一任务对比成功率、人工步骤、时延与成本，不能把“使用了Agent”本身当增量价值。

<details data-knowledge-key="mcp-protocol">
<summary>（3）MCP接口包含什么能力、有多少种方法？</summary>
</details>

列出实际暴露的工具、资源或提示能力，说明输入输出、权限、发现和调用方式，以及失败状态。协议支持的能力和项目真正实现的方法是两层信息，工具也不一定都有写入副作用；原文没有接口清单或数量，只能说明回答框架，不能编造项目方法数。

<details data-binding-status="pending_semantic_verification">
<summary>（4）项目内有你们开发的Agent吗，对外有一个Agent交互吗？</summary>
<p>关联知识点待核实。</p>
</details>

说明真实交互入口和后台决策/执行关系、对象权限及状态；一个用户界面不等于只有一个运行器，原帖无实际拓扑。

<details data-binding-status="pending_semantic_verification">
<summary>（5）大流程是Java项目实现工作流控制吗？</summary>
<p>关联知识点待核实。</p>
</details>

稳定业务流程、状态和权限可由确定性代码控制，模型仅负责需要语义判断的步骤；真实语言/实现按本人项目证据，不代猜。

<details data-binding-status="pending_semantic_verification">
<summary>（6）流程中怎么拿到想要的部分，是否某节点请求一次模型？</summary>
<p>关联知识点待核实。</p>
</details>

节点输入与输出合同、必要检索/工具证据和模型调用次数由真实实现决定；可验证转换用代码，模型只生成候选并检查结构/业务情况。

<details data-knowledge-key="rag-table-retrieval">
<summary>（7）给很多表及需求，SQL生成逻辑和数据来源流程？</summary>
</details>

先确认用户权限与指标定义，检索相关表、字段、关联和示例，再生成候选SQL；解析并检查只读范围、允许对象、参数和资源预算，在受控环境执行并核对结果口径。语法正确不保证业务正确，禁止仅靠Prompt限制访问；复杂或歧义需求应澄清，具体步骤仍须以真实项目实现回答。

<details data-knowledge-key="java-runtime-memory">
<summary>（8）生产内存问题治理原因、分析与修复？</summary>
</details>

先区分堆、元空间、直接内存和进程其他开销，用监控、GC日志及必要的堆分析对照负载与版本，定位对象保留、分配压力或容量问题。先修复无界缓存、引用未释放等工程原因，再按目标评估参数与容量；原帖没有事故数据，不能声称作者遇到某种泄漏或调过某个具体参数。

<details data-binding-status="pending_semantic_verification">
<summary>（9）最后调JVM参数还是工程优化？</summary>
<p>关联知识点待核实。</p>
</details>

依据实际GC、堆与对象保留、线程/本地内存证据区分配置容量和代码泄漏；根因先最小修并同负载复测，不随意调参或虚构项目改动。

<details data-binding-status="pending_semantic_verification">
<summary>（10）第二项均为Java项目吗？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际语言与职责回答，原帖未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（11）校园智能招聘助手涉及AI开发吗？</summary>
<p>关联知识点待核实。</p>
</details>

据真实功能、输入输出和本人实现说明；涉及真实招聘数据需有合规授权、岗位相关证据及人审，本页不推断实际使用AI或自动决定。

<details data-binding-status="pending_semantic_verification">
<summary>（12）后两个项目是否学校课题/实验室项目？</summary>
<p>关联知识点待核实。</p>
</details>

依据本人真实经历说明，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（13）熟悉语言以Java为主吗？</summary>
<p>关联知识点待核实。</p>
</details>

据真实熟练度、项目验证和使用范围回答。

<details data-knowledge-key="agent-skill-design">
<summary>（14）真正开发过Agent或Skill吗，自主练习也可？</summary>
</details>

选真实做过的任务，展示目标、说明与资源、工具权限、执行记录、失败样例和验收结果，讲清本人负责的部分。Skill可以组织可复用流程并按需提供上下文，但不自动取得执行权限；没有实际经历时如实说明练习范围，不能借一个术语包装未做过的系统。

<details data-binding-status="pending_semantic_verification">
<summary>（15）Spring动态代理。</summary>
<p>关联知识点待核实。</p>
</details>

Spring AOP可用JDK动态代理（接口）或类代理（常见CGLIB），调用经代理拦截横切逻辑；自调用/不可代理方法和配置可能绕过增强，按实际版本验证。

<details data-knowledge-key="mysql-index">
<summary>（16）MySQL索引。</summary>
</details>

以InnoDB常见B+树索引为例，聚簇索引叶子包含行记录，二级索引记录带主键；联合索引按键的字典序组织。根据过滤、关联、排序与选取列检查执行计划和真实耗时，兼顾写入与空间成本；索引存在、命中或覆盖都不能单独证明端到端性能一定更好。

<details data-knowledge-key="algorithm-sorting">
<summary>（17）现场手写熟悉的排序算法。</summary>
</details>

先明确顺序与输入范围，例如选择插入排序：从第二项起保存当前值，将左侧大于它的元素逐个右移，再把当前值放入空位。常见原地版本稳定、最坏时间O(n²)、额外空间O(1)；若先复制输入则副本另占O(n)空间。用空数组、单元素、逆序与重复值验证。原帖未指定算法，不宣称作者当场写了哪一种。

