### 美团 AI 应用开发实习二面：降级、工具调用与 AI Coding

这份自述记录了美团 AI 应用开发实习二面，具体部门、面试日期和项目业务未披露。按原帖16编号问及2开放题记录；原帖另有压测、ID 与后端设计追问，没有可直接复用的配置或量化结果。经历未经外部核实；以下短答与示例为编辑补充的学习材料，不代表现场答案、原项目实现或公司的技术栈。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

具体题面未披露。

<details data-binding-status="pending_semantic_verification">
<summary>（2）项目是不是练手项目？</summary>
<p>关联知识点待核实。</p>
</details>

按真实用途、使用者、上线与验收区分个人练习或业务项目，不能包装。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目挑战？</summary>
<p>关联知识点待核实。</p>
</details>

以实际问题、约束、设计取舍、证据和回归说明。

<details data-binding-status="pending_semantic_verification">
<summary>（4）分片键与数据表怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

按实际主要查询、事务、数据量和热键，选择均衡路由键、权威唯一索引与查询辅助索引，迁移和跨片一致性需具体合同；原帖没给schema。

<details data-binding-status="pending_semantic_verification">
<summary>（5）跳转是重定向吗？</summary>
<p>关联知识点待核实。</p>
</details>

短链跳转常以HTTP 3xx返回Location，302/307临时与301/308长期语义/缓存及方法保持不同；按希望更新与追踪、权限隔离和防开放跳转选择。

<details data-binding-status="pending_semantic_verification">
<summary>（6）有无压测，大概QPS？</summary>
<p>关联知识点待核实。</p>
</details>

固定数据、请求分布、缓存冷热与环境，报告实际成功QPS、尾延迟、错误和瓶颈；原文未披露值。

<details data-binding-status="pending_semantic_verification">
<summary>（7）实际高并发是否支持，需要哪些优化？</summary>
<p>关联知识点待核实。</p>
</details>

先容量与热点压测，入口限流、读缓存、ID生成及数据库分片、写一致性和队列/回退；实际规模未测不保证支持。

<details data-binding-status="pending_semantic_verification">
<summary>（8）ID生成是否瓶颈，容量如何扩？</summary>
<p>关联知识点待核实。</p>
</details>

区分唯一、顺序、可预测性及吞吐合同，采用分段号池、权威序列或时间/节点/序号方案；增加节点/位数须管理租约、时钟回拨、持久高水位及兼容，不能靠随机声称绝对唯一。

<details data-binding-status="pending_semantic_verification">
<summary>（9）何时需要分库分表？</summary>
<p>关联知识点待核实。</p>
</details>

容量、写吞吐或单实例维护已实际限制且索引/缓存/扩容收益不足，评估跨片查询事务/ID/迁移复杂度；不是固定行数即必分。

<details data-binding-status="pending_semantic_verification">
<summary>（10）缓存击穿有哪些缓解？</summary>
<p>关联知识点待核实。</p>
</details>

热点失效时合并同键并发回源、带TTL/owner的锁或受控重建，允许的旧值降级，有界等待及回源限流；锁过期/晚回填需版本和权威校验。

<details data-knowledge-key="agent-model-fallback">
<summary>（11）熔断降级，能否用户无感？</summary>
</details>

<p>先区分隔离故障依赖的熔断，与保留可接受能力的降级。在同一任务和剩余预算内，预先定义缓存、替代实现、模型或异步处理等合格路径，核对权限、数据新鲜度、能力与质量底线，并检查是否已经产生副作用。“无感”不能无条件承诺；若结果能力、可靠性或新鲜度发生变化，应给用户可理解的说明，不能把降级失败包装成成功。</p>

<p>教学示例（非原面试实现）：检索依赖故障时，只有在授权与新鲜度要求允许的情况下才返回有来源的缓存。没有合格证据或替代能力时，明确说明暂不可用或转人工，比让未验证的备用模型补出答案更可靠。</p>

知识导航：[模型降级、Fallback 与熔断](../../../knowledge/llm/production/agent-model-fallback.md)

<details data-binding-status="pending_semantic_verification">
<summary>（12）知识库怎样构建？</summary>
<p>关联知识点待核实。</p>
</details>

真实源与权限、解析切块、索引/Embedding、元数据版本、召回重排及引用、增量更新和评估。

<details data-knowledge-key="function-calling">
<summary>（13）工具调用具体流程？</summary>
</details>

<p>宿主向模型提供工具描述与参数契约，模型提出候选工具调用和参数；宿主从可信会话检查身份、权限、参数与资源范围，执行获准调用，再把关联到本次调用的结果回送模型。模型可据结果继续请求工具或组织答案，运行时负责状态、次数、超时、错误和终止条件。模型输出调用意图，不等于函数已执行，格式正确也不等于动作获准。</p>

<p>教学示例（非原面试实现）：模型提出查询某个订单的状态，宿主仍须验证当前用户能否读取该订单，执行查询并带调用标识回传结果，再由模型整理回答。不能直接相信模型给出的用户身份或访问权限。</p>

知识导航：[Function Calling 与工具执行](../../../knowledge/llm/dev/function-calling.md)

<details data-binding-status="pending_semantic_verification">
<summary>（14）模型在哪些工具环节发挥作用？</summary>
<p>关联知识点待核实。</p>
</details>

根据意图选候选工具、生成参数和解释真实结果；权限/参数/副作用与执行结果由受信任宿主确定，不让模型自述成功。

<details data-knowledge-key="agent-coding">
<summary>（15）练手项目大模型能写完成吗？</summary>
</details>

<p>原帖没有给出完整需求或当事人的回答，不能直接判断能或不能。应把需求转成明确的范围、约束与验收标准，固定仓库基线，经过读代码、规划、修改、测试和差异审查，再用实际证据判断完成程度。模型能生成一段代码，不代表能正确处理跨模块依赖、权限、异常和部署约束，也不能用它的“已完成”声明代替验证。</p>

<p>教学示例（非原面试实现）：给已有接口补查询功能时，先约定权限、空结果和异常行为，再让模型在受限范围内修改，执行相关检查并审查 Diff。交付时明确实际通过与尚未验证的部分。</p>

知识导航：[Coding Agent 与需求交付](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（16）科研学习受到大模型发展哪些影响？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实使用、验证和限制说明观点，不能代编。

<details data-binding-status="pending_semantic_verification">
<summary>（17）开放题｜近期AI新技术及学习启发？</summary>
<p>关联知识点待核实。</p>
</details>

选真实关注的官方材料或可运行成果，说清新能力、限制与自身学习行动，不替历史面试指定最新版本。

<details data-binding-status="pending_semantic_verification">
<summary>（18）开放题｜科研或项目困难怎样解决？</summary>
<p>关联知识点待核实。</p>
</details>

选择本人真实案例，说明现象、证据、方法、结果和后续反思。

