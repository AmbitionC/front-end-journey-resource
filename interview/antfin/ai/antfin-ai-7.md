### 蚂蚁国际 Agent 一面：跨系统 AI 交付与 MCP 工具链

标题注明蚂蚁国际、Agent 开发一面。原文沿个人项目和笔试交互连续追问，具体面试日期、时长与团队未注明；标题中的结果只按作者自述保留，不以机器证据等级认证经历。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

按原帖17个编号组提问记录，实际工具、Token和项目实现未知不补。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习拷打。</summary>
<p>关联知识点待核实。</p>
</details>

未披露具体问题，不恢复题面。

<details data-binding-status="pending_semantic_verification">
<summary>（2）从AI写代码到交付，完整流程？</summary>
<p>关联知识点待核实。</p>
</details>

需求/约束和验收合同→阅读仓库和方案→小步改动→实际测试与人工差异审查→CI/灰度部署及回滚，保证据和权限；生成代码不等于交付。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目有前后端吗，结构及如何让AI做成线上可交付？</summary>
<p>关联知识点待核实。</p>
</details>

说明真实前端、服务、数据/外部依赖及责任；AI协助各层实现，仍通过API合同、联调、隔离测试、CI、安全和上线实际验证。

<details data-binding-status="pending_semantic_verification">
<summary>（4）项目涉及应用/中间件、技术选型和爬取后的完整业务流程？</summary>
<p>关联知识点待核实。</p>
</details>

按真实业务输入、授权采集、解析/校验、持久化与处理、最终消费及监控说明，组件选择按规模、可靠性和团队栈，不补实际中间件。

<details data-knowledge-key="agent-coding">
<summary>（5）公司几十个系统，一个需求跨多系统如何让AI处理？</summary>
</details>

<p>先明确用户行为、各系统职责、接口合同与验收条件，确认依赖后拆成可独立验证的变更。让 AI 读到相关代码和约束，逐步修改并运行接口、集成和用户流程检查，审查权限、配置与回滚条件。多个Agent只是组织方式，最终仍需证明各系统组合后的行为成立。</p>
<p>教学例子：一项教学用跨端变更同时涉及接口字段和界面展示，单仓测试通过仍不足够；还要验证版本兼容与端到端行为。原项目的具体系统名称和需求未公开。</p>

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）使用什么模型？</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开模型，按真实版本和选择原因说明。

<details data-binding-status="pending_semantic_verification">
<summary>（7）项目消耗多少Token？</summary>
<p>关联知识点待核实。</p>
</details>

据实际调用usage区分输入/输出/缓存及重试总量，按合格任务算成本；原帖没有具体数。

<details data-binding-status="pending_semantic_verification">
<summary>（8）开发中节省Token有哪些方式？</summary>
<p>关联知识点待核实。</p>
</details>

按需读相关代码与Skill、复用缓存可验证上下文、精简重复工具输出、合理模型路由、控制无效循环与重试，评估总合格任务成本，不删必要约束。

<details data-binding-status="pending_semantic_verification">
<summary>（9）SDD/TDD了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

Spec-driven先明确需求合同、计划及验收；TDD从可失败的测试出发实现最小修复再重构。两者可组合，不把写测试当实际跑通过。

<details data-binding-status="pending_semantic_verification">
<summary>（10）创建Skill有哪些方式，除了自然语言？</summary>
<p>关联知识点待核实。</p>
</details>

可写SKILL.md元信息、步骤、参考、示例及可选可执行脚本/模板；从真实成功任务提炼并用触发/反例及工具边界验证，权限不由Skill赋予。

<details data-binding-status="pending_semantic_verification">
<summary>（11）理解Function Calling？</summary>
<p>关联知识点待核实。</p>
</details>

模型提出工具名和结构化参数，宿主做schema、权限和业务验证后真实调用，再用调用ID传回结果；不凭模型自述。

<details data-binding-status="pending_semantic_verification">
<summary>（12）Function Calling对比MCP，能没有MCP吗？</summary>
<p>关联知识点待核实。</p>
</details>

可以。Function Calling是模型接口表达工具提议的机制；MCP规范客户端/服务端工具及资源的发现和调用，不要求每个工具都经MCP。

<details data-binding-status="pending_semantic_verification">
<summary>（13）MCP和客户端通信方式，怎么配置？</summary>
<p>关联知识点待核实。</p>
</details>

常见标准传输是本地stdio和Streamable HTTP，旧HTTP+SSE需按协议版本兼容；配置真实服务、身份、权限及运行环境，凭据不写入公开代码。

<details data-binding-status="pending_semantic_verification">
<summary>（14）Function Calling如何告诉模型有哪些工具？</summary>
<p>关联知识点待核实。</p>
</details>

请求在工具定义字段提供名称、用途、Schema等；具体provider字段与完成信号不同，模型选择后宿主仍检查注册表和实时权限。

<details data-knowledge-key="mcp-protocol">
<summary>（15）模型用MCP查天气，交互流程？</summary>
</details>

<p>Function Calling让模型提出结构化工具调用，实际执行与校验由应用负责；MCP组织宿主、客户端与服务端之间的能力发现和调用。应用可直接实现工具，也可通过MCP连接服务，二者并不互相替代。先发现获准能力并给模型适当描述，执行前校验参数与权限，再把对应结果交回模型；传输和配置按具体版本核对。</p>
<p>教学例子：天气查询工具由MCP服务提供时，宿主仍要把调用结果关联到正确请求；接口报错不能改写成查到天气。原文没给服务器配置，不能补某个固定通信地址或启动命令。</p>

知识导航：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（16）笔试如何和系统交互、没改代码吗？</summary>
<p>关联知识点待核实。</p>
</details>

原帖没有披露笔试内容，只能基于本人真实操作和实际产出答，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（17）如何保证AI代码没问题，用单Agent吗？</summary>
<p>关联知识点待核实。</p>
</details>

按需求/接口场景测试、静态扫描、回归与人工 review 验证；是否多Agent不等于正确，独立思考也需实际执行与可复现证据。

