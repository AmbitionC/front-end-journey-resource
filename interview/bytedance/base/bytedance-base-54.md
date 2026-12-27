## 面试记录与题序

字节跳动 AI 开发实习二面，原帖发表于 2026 年 4 月，未写面试当天的日期。原文从模型选择问到智能体通信，其中几项只留下协议名。下面按原顺序列题，短答是编辑整理的练习思路。

## 项目与模型

<details data-knowledge-key="transformer-arch">
<summary>（1）为什么选 Transformer，没选 LSTM 之类的其他模型？</summary>
</details>
<p>如果任务要用到相隔很远的信息，Transformer 可以让两个位置通过注意力直接建立联系，训练时也能并行处理多个位置。LSTM 逐步更新状态，适合连续到来的数据。我会用同一批样本比较误差、延迟和内存开销再选。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）怎么分析流量？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认这里的流量指请求数、字节量还是访问人数。拿请求数举例，我会按固定时间窗统计，跟前几周相同时段比较，再按接口和来源拆开，看峰值是普遍上涨还是个别请求反复重试。如果要训练流量预测模型，还要按时间顺序切分训练和验证数据，避免未来信息泄漏。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）可视化怎么体现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果是展示流量变化，我会先画按时间排列的曲线，标清单位和统计间隔。做了预测的话，再叠上真实值和预测值，把误差最大的几段标出来，方便回到原始数据查原因。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）怎么保证模型的可解释性？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一条预测，把某个特征换成合理的对照值，观察结果怎么变。再换几条相似样本，看同样的解释能不能成立。这样能解释特定样本的变化，单靠一张注意力图不能证明因果关系。</p>

<details data-knowledge-key="transformer-arch">
<summary>（5）注意力机制在你的项目里怎么用？</summary>
</details>
<p>如果输入是一段时间序列，我会把各位置的表示投影成查询、键和值。用查询和键的点积除以键维度的平方根，经过 softmax 得到权重，再对值加权求和。任务不能使用未来观测时，要在 softmax 前屏蔽未来位置。</p>

## 协议与可信通信

<details data-knowledge-key="mcp-protocol">
<summary>（6）A2A 协议（原帖只记了考点）</summary>
</details>
<p>A2A 让一个智能体把任务委托给另一个智能体。发起方可以先看对方的能力说明，再发消息。对方能直接回复，也可以给一个任务标识，让发起方继续查看进度和获取结果。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（7）MCP 协议（原帖只记了考点）</summary>
</details>
<p>MCP 让应用用约定的方式接入工具和资源。比如助手要查文档，客户端先发现搜索工具和参数要求，再发起调用。服务端仍要检查当前用户能访问哪些文档。</p>

<details data-knowledge-key="agent-identity-auth">
<summary>（8）智能体之间怎么实现可信通信？</summary>
</details>
<p>先建立加密通道并验证对端身份，再检查请求方代表谁、有权做什么。每次请求把有效期和唯一标识纳入完整性保护，接收方检查过期和重复，留下审计记录。即使身份可信，返回的事实也要核实。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）项目里怎么用 HTTPS？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以客户端调用后端接口为例，客户端要校验证书链和主机名，再通过 TLS 保护传输内容。如果网关终止了 TLS，还要单独确认到后端这一段怎么保护。登录和资源权限仍由应用检查。</p>

<details data-knowledge-key="oauth2">
<summary>（10）OAuth 有什么作用？</summary>
</details>
<p>以 OAuth 2.0 为例，用户可以只授权一个应用读取日历，不把自己的密码交给它。应用拿访问令牌去请求资源，服务端核对令牌有效期、适用对象和权限范围。如果还要确认登录身份，可以配合 OpenID Connect。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）了解哪些新技术，比如 open claw？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认这里指的是哪个项目和版本。如果指的是个人智能体助手，可以拿一项实际试过的任务，讲清它怎么接收请求、调用工具和交付结果。只读过资料的话，我会说明哪些能力还没验证。</p>
