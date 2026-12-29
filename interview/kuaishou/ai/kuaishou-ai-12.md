### 快手 AI 应用一面：沙箱中的 Skill、工具调用与记忆压缩

公司为快手，岗位为 AI 应用开发，轮次为一面。标题与正文只给 4 月 13 日，年份未注明；具体部门与总时长未注明。正文有连续场景追问和面后关于压缩的反馈，以下不把反馈当企业官方标准。

以下问题根据候选人公开自述选录，经历未获外部认证。原帖未提供完整现场答案；短答与例子均为编辑教学补充，不代表候选人实际作答、项目实现或企业标准答案。

按原帖六组主问及公开的组内追问、算法记录；具体工具版本与现场答案未知。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）多智能体范式以及各自优缺点。</summary>
<p>关联知识点待核实。</p>
</details>

串行流水线便于依赖控制但关键路径长；并行分工提吞吐但汇合/冲突复杂；Supervisor集中路由便于治理但可能成瓶颈；去中心自治灵活但一致性/停止难。和单Agent基线比较，不能只看个数。

<details data-binding-status="pending_semantic_verification">
<summary>（2）对MCP的理解。</summary>
<p>关联知识点待核实。</p>
</details>

MCP规定客户端与服务端的消息/能力发现、工具/资源等协议及生命周期；互操作不代表默认授权，传输分别由具体实现支持。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Skill的核心原理及如何实现渐进式披露？</summary>
<p>关联知识点待核实。</p>
</details>

可发现的名称/描述用于初筛，选中再读说明和需要的资源/脚本，避免启动塞全量。宿主执行加载/权限与版本校验，不能把Skill认为必然由模型自行打开。

<details data-binding-status="pending_semantic_verification">
<summary>（4）Agent沙箱是什么，Skill能否放在其中？</summary>
<p>关联知识点待核实。</p>
</details>

沙箱隔离文件、进程、网络、凭据和资源容量；Skill文件可以位于沙箱内权限范围，但文件存在不代表可任意读取或运行，工具调用需宿主授权。

<details data-knowledge-key="agent-sandbox">
<summary>（5）Skill放沙箱，如何与Agent交互、通信及跨文件系统渐进式披露？</summary>
</details>

<p>Skill 可以作为受控文件和资源提供给执行环境；宿主先发现元数据，匹配任务后再读取正文与所需资源。跨文件系统应通过明确挂载或受控读取接口传递版本、内容和结果，限定可访问路径及操作。文件存在、通信可达或已加载 Skill 都不能代替权限检查，具体机制取决于宿主实现。</p>
<p>教学例子：宿主只给沙箱挂载获准版本的只读说明，资源读取工具按允许根目录检查请求；返回资源后由宿主更新上下文。原文没有给出这种接口实现，它只用于说明边界。</p>

知识导航：[代码执行、浏览器与文件操作沙箱](../../../knowledge/llm/agent/agent-sandbox.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）介绍上下文工程。</summary>
<p>关联知识点待核实。</p>
</details>

按目标、系统约束、对话、可信工具证据、任务状态与可用工具的信息范围组织输入，按预算检索/压缩/版本治理，不把Prompt长度等同质量。

<details data-knowledge-key="function-calling">
<summary>（7）工具上下文、Function Call及减少工具调用幻觉？</summary>
</details>

<p>给工具定义清楚的用途、输入 Schema 和返回语义，按任务与权限缩小候选集合。模型提出调用后，执行层验证名称、参数结构、业务对象与授权；错误用稳定反馈帮助修正，重复失败或预算耗尽则停止。结构化调用能约束接口形式，但不能证明参数事实正确，也不能保证选对工具。</p>
<p>教学例子：模型给出格式合法却不存在的记录 ID，执行器仍需查询并反馈未找到；不能因为 JSON 合法就直接写入。该例仅说明合同与业务校验的区别。</p>

知识导航：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)。

<details data-knowledge-key="prompt-context-compression">
<summary>（8）上下文压缩：基于记忆上下文、压缩触发机制。</summary>
</details>

<p>按实际 Token 预算、任务阶段和内容变化触发压缩，保留目标、约束、关键证据及未完成动作。旧摘要与新片段可按版本更新或分别保存，选择取决于召回、追溯和冲突处理需求；无论哪种都避免无来源地反复摘要。短期内容进入长期记忆要经过用途、稳定性和有效性检查，三层结构也应有明确生命周期。</p>
<p>教学例子：保留近期原始消息、可追溯的阶段摘要和经核验的长期事实；晚完成的旧摘要不能覆盖新状态。“最近 N 轮”只是候选策略，N 应用真实任务校准，不给万能数值。</p>

知识导航：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）最近N轮滑窗摘要，旧摘要和新摘要合并还是分别保留？</summary>
<p>关联知识点待核实。</p>
</details>

合并便于连续任务和节省预算，但可能累积失真/覆盖新事实；分开保来源、版本和时间利于追溯但检索/预算更复杂。见结论冲突或数值时回查原 evidence，摘要以提交版本校验防迟到覆盖。

<details data-binding-status="pending_semantic_verification">
<summary>（10）短期记忆怎样变长期，如何判断应该长期保留？</summary>
<p>关联知识点待核实。</p>
</details>

稳定且可复用、有明确主体/授权/来源的偏好事实或经验才候选，验证敏感性、冲突和有效期；临时任务、模型推断不自动提升。由可信服务写入并测试召回。

<details data-binding-status="pending_semantic_verification">
<summary>（11）设计三层记忆及压缩方法。</summary>
<p>关联知识点待核实。</p>
</details>

工作视图保存当前任务指令与近期证据；会话层持久事件与版本化摘要用于恢复；长期层保存受控可检索事实与经验。滑窗/抽取/摘要按任务预算使用，权威事实原文与索引分离。

<details data-binding-status="pending_semantic_verification">
<summary>（12）还有哪些压缩方法？</summary>
<p>关联知识点待核实。</p>
</details>

截断、抽取式筛选、结构化提炼、分块检索、滚动/分层摘要及模型专用压缩；按覆盖/忠实、成本、任务成功及失败反例比较，不牺牲明确条件。

<details data-binding-status="pending_semantic_verification">
<summary>（13）Claude Code记忆模式了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

具体版本与配置未给。按实际官方文档说明项目/用户规则、会话上下文及其持久化，区分指令与事实记忆；未核实的实现细节不猜。

<details data-binding-status="pending_semantic_verification">
<summary>（14）算法：最长回文子串。</summary>
<p>关联知识点待核实。</p>
</details>

对每个字符/相邻间隙作为中心向外扩展，记录最长合法区间；O(n²)、O(1)除输出空间。空串、重复字符、偶数长度均需测试。

## 其他环节

原帖自述面后反馈建议加强上下文工程及压缩；作者提到无项目无实习，是个人经历。

