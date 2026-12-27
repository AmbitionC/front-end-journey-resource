字节跳动 AI Agent 方向日常实习，8 月 13 日一面，8 月 16 日二面。一面的 20 题从 Coding Agent 架构问到记忆、工具调用和多个 Agent 改同一份文件，最后是平衡二叉树。

以下按面试回忆保留题序。短答与练习由编辑整理，不代表现场作答。

## 一面 · Coding Agent 和上下文

<details data-knowledge-key="agent-coding"><summary>（1）简单介绍一下你做过的 Coding Agent 项目，整体架构怎么设计的？</summary></details>
<p>可以用一次修复缺陷的过程串起架构。模型读需求、定位代码并提出修改，执行器检查权限，应用改动并跑测试，再把结果交回模型。讲清自己负责哪一步，以及谁根据测试结果和代码差异决定任务完成。用 run ID、step ID 和 tool call ID 串起检索、编辑、测试和审批，并说明关键结果如何被追踪与验收。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="agent-react"><summary>（2）ReAct 模式和 Plan 模式有什么区别？各适合什么场景？</summary></details>
<p>ReAct 根据每次行动得到的新观察决定下一步，适合边查边定位故障。把 Plan 理解为先拟方案再执行时，它适合先理清跨文件依赖、确认修改范围。执行中得到新证据仍可改计划，两种方式也能结合。</p>

延伸阅读：[ReAct：推理与行动框架](../../../knowledge/llm/agent/agent-react.md)、[任务规划、分解与动态重规划](../../../knowledge/llm/agent/agent-planning.md)。

<details data-knowledge-key="prompt-context-compression"><summary>（3）上下文越来越长，超过模型限制时有哪些处理方式？</summary></details>
<p>先给回答预留空间，再按剩余预算组装输入。可以移走重复消息，把长日志换成相关片段和引用，对早期讨论做摘要。一个任务本身太大，就拆成能分别验证的步骤，按需读回原文。</p>

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="prompt-context-compression"><summary>（4）压缩时要保留哪些关键信息？怎么判断哪些内容能丢？</summary></details>
<p>保留目标、禁止事项、最新决定、未完成步骤和支撑结论的证据位置。判断能否删掉一段话，就看去掉它会不会改变下一步选择，必要时能否找回。重复日志可以只留引用，“暂时不要提交”里的否定和时间条件得保留。</p>

<details data-knowledge-key="prompt-context-compression"><summary>（5）怎么避免压缩后模型忘记用户先前提的重要需求？</summary></details>
<p>把已确认的需求独立存成带版本的任务状态，每轮按最新版本装入。生成摘要后对照原消息逐项检查限制，缺项就补回或回读。提交摘要时再核对版本，防止旧摘要覆盖用户刚改过的要求。</p>

<details data-knowledge-key="agent-react"><summary>（6）Agent 反复走同一路径、重复尝试，出现“路径震荡”，原因可能是什么？怎么优化？</summary></details>
<p>如果失败原因没写回状态，下一轮看到的还是原来的信息，就容易再走老路。记录动作、参数和新观察，识别没有进展的重复或来回切换，必要时换方案或停下。正常轮询和安全重试可以继续，但要有次数和时间上限。对有副作用的重试还要沿用稳定幂等身份，控制时间、轮数与成本；不能仅因程序再次调用就视为新的合法操作。</p>

## 一面 · 记忆与模型选择

<details data-knowledge-key="agent-memory-architecture"><summary>（7）完整的 Agent 记忆系统怎么设计？有哪些模块？</summary></details>
<p>会话层保存当前进度，长期存储保存获准复用的事实和偏好。写入模块提取和校验信息，检索模块挑出这次任务需要的部分，组装模块再把它们放进上下文。还要有纠错、过期和删除机制，让旧信息能真正退出使用。</p>

延伸阅读：[Agent 记忆系统架构设计](../../../knowledge/llm/agent/agent-memory-architecture.md)。

<details data-knowledge-key="agent-memory"><summary>（8）当前对话里的 Context 和长期 Memory 有什么区别？各解决什么问题？</summary></details>
<p>Context 是模型这一轮实际看得到的内容，决定眼下能依据什么作答。长期 Memory 让信息跨会话保存，只有检索出来并装进请求的部分才会影响这次推理。例如记住用户偏好中文，却没把它交给模型，这轮仍可能用英文回答。</p>

<details data-knowledge-key="agent-memory"><summary>（9）Memory 里的信息怎么提取、存储和检索？</summary></details>
<p>先把对话里的事实和临时要求分开，确认值得长期保存后，记录适用对象、来源和有效期。检索时按用户、授权和时效筛选，再按当前任务找相关条目。命中相互矛盾的记录时，要回查原始依据。写入时还应对同一来源的重复事实去重，检索后记录使用到的信息引用，便于审计和更正。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

<details data-knowledge-key="llm-model-selection"><summary>（10）为什么有些记忆管理和上下文压缩任务能交给小模型？相比大模型有什么优势？</summary></details>
<p>提取固定字段或按模板压缩时，输出比较容易核对。小模型如果能保住关键信息，就有机会降低延迟和成本。要用同一批样本检查遗漏、误写和后续任务成功率，把失败后升级到大模型的开销也算上。</p>

## 一面 · 工具与缓存

<details data-knowledge-key="mcp-protocol"><summary>（11）MCP 是什么？Agent 通过 MCP 调用工具的流程是怎样的？</summary></details>
<p>MCP 是应用接入外部工具和数据的一套协议。客户端可以用 tools/list 获取工具说明，模型据此提议工具和参数。宿主检查授权后由客户端发出 tools/call，服务端再校验并执行，结果或错误交回应用处理。</p>

延伸阅读：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)。

<details data-knowledge-key="agent-tool-selection"><summary>（12）工具很多时，怎样避免工具描述把 Prompt 撑得太长？</summary></details>
<p>先按权限筛掉不可用工具，再根据任务从简短的能力目录中挑少量候选。只加载这些候选的完整描述和参数约定，选不到时再扩大范围。上线前要看正确工具被漏掉了多少次。</p>

延伸阅读：[工具发现、选择与路由](../../../knowledge/llm/agent/agent-tool-selection.md)。

<details data-knowledge-key="agent-coding"><summary>（13）工具返回的数据超过上下文窗口，怎么办？</summary></details>
<p>尽量让工具按条件过滤或分页，只把需要的片段交给模型。例如测试日志只放失败用例、错误附近的几行和完整日志的位置。还要标明有没有截断、怎样继续读取，避免模型把局部结果当成全部。分页和裁剪还必须保留错误码及继续读取所需的游标。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）Prompt Cache 是什么？它为什么能提效，怎么提高命中率？</summary>关联知识点待核实。</details>
<p>常见的前缀缓存能复用相同输入前缀已经做过的计算，减少重复处理长提示词的时间。让稳定的指令、工具定义和示例排在前面，把每次变化的问题和时间放在后面。实际能否命中要看模型和接口规则，并用缓存统计验证。</p>

## 一面 · 多 Agent 协作与场景

<details data-knowledge-key="agent-multi-agent-messaging"><summary>（15）Multi-Agent 系统里，不同 Agent 怎么划分职责？</summary></details>
<p>按能独立交付的结果拆任务，给每个角色限定输入、工具权限和验收条件。比如一个负责查代码并给出证据，另一个负责改文件，最终由一个明确的负责人合并和验收。</p>

<details data-knowledge-key="agent-multi-agent-messaging"><summary>（16）多个子 Agent 之间怎样通信和协作？</summary></details>
<p>可以传结构化消息，也可以通过约定好的共享状态交接。消息要能对应任务、计划版本和执行结果，收到消息时先去重。前一个任务的产物通过校验后，才放行依赖它的步骤。交接契约还要约定截止时间和预算；超时或不能接手时反馈明确原因，由协调者决定下一步。</p>

延伸阅读：[多智能体消息、协议与状态同步](../../../knowledge/llm/agent/agent-multi-agent-messaging.md)。

<details data-knowledge-key="agent-coding"><summary>（17）多个 Agent 同时修改同一文件，怎样避免冲突？</summary></details>
<p>能串行就指定一个写入者，其他 Agent 只提交修改建议。需要并行时，从同一基线建立隔离工作区，分别生成差异，再由一个人或程序按版本合并。即便文本合并成功，也要跑测试检查逻辑有没有冲突。</p>

<details data-knowledge-key="llm-model-selection"><summary>（18）车载 Agent 为什么可能先用小模型召回候选，而不直接调大模型？</summary></details>
<p>车载场景可能受网络、算力和响应时间限制，小模型可以先在本地筛出少量候选，再把难判的交给大模型。风险是正确选项在第一步就被删掉。要同时看候选召回率、最终任务成功率和端到端耗时。</p>

延伸阅读：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)、[模型能力评估与选型](../../../knowledge/llm/basics/llm-model-selection.md)。

<details data-knowledge-key="agent-coding"><summary>（19）要优化一个 Coding Agent 系统，你会优先从哪些方向入手？</summary></details>
<p>用一批能复现的任务找出最常见的失败。找错文件就优先改检索，改对位置却没通过测试就检查编辑和验证步骤。每次只改一个主要因素，比较原有测试、新增用例、耗时和成本。</p>

## 一面 · 算法

<details data-binding-status="pending_semantic_verification"><summary>（20）怎样判断一棵二叉树是不是平衡二叉树？</summary>关联知识点待核实。</details>
<p>后序遍历，空树高度为 0，先求左右子树的高度。只要某个子树已失衡，或当前节点的左右高度差超过 1，就返回失衡标记，否则返回较大高度加 1。最终返回有效高度就说明整棵树平衡，最坏时间 O(n)，递归栈空间 O(h)，h 是树高。</p>

```ts
function isBalanced(root: TreeNode | null): boolean {
  function height(node: TreeNode | null): number {
    if (!node) return 0;
    const left = height(node.left);
    if (left === -1) return -1;
    const right = height(node.right);
    if (right === -1 || Math.abs(left - right) > 1) return -1;
    return Math.max(left, right) + 1;
  }
  return height(root) !== -1;
}
```

## 二面

8 月 16 日继续追问了一面的内容，还选了一个模块深入讨论，并出了场景题。没有记录具体模块、场景条件或逐题问法。

## 编辑练习（非面试原题）

- **工具只返回日志开头一千字，能判断测试失败的原因吗？** 如果失败栈在末尾，开头可能只有启动信息。先定位失败用例，再取对应片段。
- **模型声称修复完成，原先失败的测试仍未通过，能记为成功吗？** 不能。先核对测试环境和失败原因，保留未通过的结果。

## 技术参考

- [MCP 工具调用合同](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [ReAct原论文：观察与行动循环](https://arxiv.org/abs/2210.03629)
- [Claude Prompt caching：请求结构与缓存条件](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
