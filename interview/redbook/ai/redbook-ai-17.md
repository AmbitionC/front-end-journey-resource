### 小红书 AI 开发实习二面：聊天滚动、Markdown 与 Worker

原帖自述为小红书 AI 开发实习二面，题目侧重前端交互；具体部门与面试日期未披露。按原帖12个前端场景问题记录。

面试经历为个人自述，未经独立核实；下列短答和示例为编辑教学整理，不代表当事人的现场回答或项目实现。

## 原始提问

<details data-knowledge-key="agent-chat-ui">
<summary>（1）AI聊天中新消息如何平滑滚底，用户向上读历史怎么办？</summary>
</details>

<p>把是否跟随新消息作为显式状态：用户原本接近底部时，合并内容更新后滚到末尾锚点；用户向上阅读则暂停自动跟随，显示新消息提示，由用户点按恢复。可在新消息到达或用户点击时平滑滚动，持续流式追加避免每个 token 都重复启动动画；滚动不应抢走焦点。</p>

<p>教学示例（非原面试实现）：用户停在中段阅读时，新内容只更新提示计数；点“查看新消息”才回到底部并恢复跟随。向前分页补旧消息时，保留当前可见消息的锚点。</p>

知识导航：[Agent Chat UI、消息模型与会话列表](../../../knowledge/frontend/agent-ui/agent-chat-ui.md)

<details data-knowledge-key="agent-markdown-code-ui">
<summary>（2）Markdown中代码块高亮和一键复制？</summary>
</details>

<p>先把 Markdown 解析为代码节点，语言名经允许列表选择高亮器，代码文本按文本渲染；若高亮器返回 HTML，进入 DOM 前仍需净化。复制读取原始代码，而不是带行号或折叠标记的展示 DOM；在安全上下文中由用户点击调用剪贴板 API，并处理写入失败。未闭合围栏先按代码文本展示，长块按需高亮。</p>

<p>教学示例（非原面试实现）：展示区的行号和“展开”按钮不进入复制结果；模型输出形似 HTML 标签的代码也只显示为文字，不能变成可执行页面元素。</p>

知识导航：[Markdown、代码块、图表与安全渲染](../../../knowledge/frontend/agent-ui/agent-markdown-code-ui.md)

<details data-binding-status="pending_semantic_verification">
<summary>（3）Prompt模板管理系统怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

模板元数据、版本、变量类型/默认值、权限和场景契约，渲染前验证参数，用户内容只作数据而非系统指令；模板预览、灰度和回滚，记录实际运行版本与评测。

<details data-binding-status="pending_semantic_verification">
<summary>（4）RAG流程中前端职责？</summary>
<p>关联知识点待核实。</p>
</details>

收集用户明确输入与允许资源，展示检索/生成状态、证据来源、引用及失败/缺证提示；提交/取消关联请求ID并缓存合理界面状态。权限、检索和事实核验由可信服务控制。

<details data-binding-status="pending_semantic_verification">
<summary>（5）流式输出内容长度变化导致Layout Shift怎样减少？</summary>
<p>关联知识点待核实。</p>
</details>

预留稳定消息/媒体尺寸，按帧/批次更新文本，滚动锚点区分自动跟随与阅读历史，避免不断重整上方布局；CSS aspect-ratio、占位和轻量渲染，真实测CLS及自定义聊天抖动指标。

<details data-binding-status="pending_semantic_verification">
<summary>（6）大模型响应慢，前端能做哪些优化？</summary>
<p>关联知识点待核实。</p>
</details>

区分TTFT、流式间隔与整体耗时；显示真实阶段/取消/错误而不伪造进度，流式呈现、可交互优先、避免重复提交、必要恢复；模型/服务真实瓶颈由端到端trace定位。

<details data-knowledge-key="browser-worker-tasks">
<summary>（7）WebWorker在AI前端应用场景？</summary>
</details>

<p>Web Worker 适合把大文本解析、语法分析或可放入 Worker 的推理等 CPU 工作移出主线程，让界面响应输入与渲染。它不能直接操作 DOM，也不会自动让总耗时变短，需要衡量启动和消息传输成本。连续任务带 ID，主线程只提交仍有效的结果；旧结果被忽略不等于旧计算已取消。</p>

<p>教学示例（非原面试实现）：先发分析任务 A，再发 B，即使 A 后完成，也不能覆盖当前 B 的结果。ID 检查只解决结果归属；若要节省 A 的计算，还需可响应的分片取消或终止相应 Worker。</p>

知识导航：[浏览器 Worker：分片、取消与结果归属](../../../knowledge/fe/browser/browser-worker-tasks.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）类似Notion AI的行内斜杠菜单怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

在编辑器光标/触发范围跟踪斜杠及查询，支持键盘导航、关闭和输入法composition/无障碍，选择命令保存位置与文档版本，异步结果插入前确认节点仍有效；不要未经确认覆盖用户内容。

<details data-binding-status="pending_semantic_verification">
<summary>（9）React并发模式对AI聊天有什么帮助？</summary>
<p>关联知识点待核实。</p>
</details>

现代React并发渲染与transition/deferred值可将大列表/Markdown等非紧急更新标低优先，保持输入交互响应；不保证网络/CPU计算自动加速，重同步计算可WebWorker，具体调度按React版本测试。

<details data-binding-status="pending_semantic_verification">
<summary>（10）AI图片预览/下载，Base64和Blob处理？</summary>
<p>关联知识点待核实。</p>
</details>

按来源/MIME和大小验证；Blob用URL.createObjectURL生成预览/下载URL，在不再引用时revoke，避免内存泄漏；Base64解码需区分data URL与纯文本并控制体积，下载权限仍由服务端。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Prompt Injection是什么，前端怎样降风险？</summary>
<p>关联知识点待核实。</p>
</details>

不可信用户/检索内容试图改变控制指令或引诱越权。前端做好富文本/链接与文件安全渲染、敏感动作确认和来源提示；系统提示、工具授权与业务校验必须在可信运行时，不把客户端过滤当完整防线。

<details data-binding-status="pending_semantic_verification">
<summary>（12）AI应用特有性能监控指标？</summary>
<p>关联知识点待核实。</p>
</details>

首token时间TTFT、token/事件吞吐与间隔、端到端任务延迟、工具阶段耗时、取消/断流错误、合格任务成功率及资源；结合前端INP/CLS、自定义首可见内容与交互状况，统计真实分母。

