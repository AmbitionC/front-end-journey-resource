## 面试记录与题序

阿里云 Agent 开发秋招一面，8 月 18 日。页面第 1 至 14 题依次对应原题 1 至 14，短答为编辑整理。

## 自我介绍和 AI 辅助编码

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请先自我介绍。能具体谈谈在校成绩、科研产出和做过的项目吗？</summary>
</details>
<p>先用与岗位相关的经历概括方向。成绩说明统计范围，科研说明个人贡献和实际进展，项目挑一项讲清自己解决的问题及验证结果。尚未发表的工作要把阶段说准确。</p>

<details data-knowledge-key="agent-coding">
<summary>（2）平时怎么用 AI 辅助编码？</summary>
</details>
<p>可以用一次修复缺陷的流程说明。先给出复现步骤和允许改动的范围，让工具定位相关代码，再审查补丁。除了复跑失败用例，也要测原本正常的路径，确认没有引入回归。还要按工程情况做类型和集成检查；迁移、删除、生产数据或凭据等高风险动作须单独确认，是否提效要算审查和返工。</p>

## 常用 Skill 与编写经验

<details data-knowledge-key="agent-skill-design">
<summary>（3）刚才提到会用 Skill，介绍一下常用的 Skill？</summary>
</details>
<p>挑一个确实用过的，讲清它在什么请求下启动、要读哪些材料、最后交付什么。比如审查代码时，可以规定只看本次变更，输出带文件位置和复现条件的问题。</p>

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-knowledge-key="agent-skill-design">
<summary>（4）这些 Skill 之间有什么区别？看过知名 Skill 里面是怎么写的吗？</summary>
</details>
<p>比较触发条件、允许使用的工具和交付物。比如审查只读差异，修复还需要写权限和测试步骤。读过具体实现时，再指出哪条说明控制触发、哪个脚本负责校验。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（5）自己写过 Skill 吗？用来做什么？编写时要注意哪些事？</summary>
</details>
<p>有作品就先说它解决了哪项重复工作。说明里写清适用和排除条件，把长材料按需加载，涉及写操作时限定权限和失败处理。用应该触发和不该触发的两组请求检查效果。</p>

## 产品、源码和 Harness

<details data-binding-status="pending_semantic_verification">
<summary>（6）了解最近的一些 Agent 产品吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个实际接触过的产品，说明使用时间、版本和试过的任务。沿任务讲它拿到哪些上下文、能执行哪些动作，再给出一个自己观察到的限制。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）Claude Code 和 deepseek-harness 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先对齐 deepseek-harness 指的是哪个项目、哪个版本。Claude Code 可以从直接使用的编码工作流讲起。如果另一端指可嵌入的执行组件，就比较同一改动下谁提供交互入口、谁管理工具权限、谁负责检查结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）看过里面的源码吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>读过哪一部分就讲哪一部分，比如从工具注册跟到参数校验，再跟到结果写回。只看过文档或运行输出时，能讲的是可观察行为，不能据此断言内部实现。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（9）写好 Harness，有哪些必不可少的部分？</summary>
</details>
<p>至少要管理任务状态和上下文，控制模型可以调用哪些工具，并在执行前校验参数与权限。每步都记录结果，出错时能停下或安全恢复。最后按任务目标验收，不能只看模型说已经完成。运行层还应传播取消与超时、隔离文件和网络权限，并把预算和审批门禁放在模型之外，保存可回放轨迹。</p>

## 工具、子 Agent 与运行循环

<details data-binding-status="pending_semantic_verification">
<summary>（10）Agent 调用工具有哪些方式？</summary>
<p>关联知识点待核实。</p>
</details>
<p>程序可以按固定流程直接调函数，也可以把候选工具和参数约束给模型，让它生成结构化调用请求。执行器校验后再调本地函数或远端服务，按调用标识返回结果。MCP 是接入外部能力的一种协议。接口契约还要约定超时、幂等和错误语义，方便执行器区分暂时失败、参数错误和权限拒绝。</p>

<details data-knowledge-key="agent-tool-selection">
<summary>（11）怎么保证 Agent 按需调用工具？</summary>
</details>
<p>先用权限和任务阶段缩小可选集合，再按意图选少量候选。已有证据够用就直接答，参数缺失先澄清。执行前再核权，用需要调用和无需调用的样本分别检查漏调、误调。</p>

延伸阅读：[工具发现、选择与路由](../../../knowledge/llm/agent/agent-tool-selection.md)。

<details data-knowledge-key="agent-subagents">
<summary>（12）为什么要设计子 Agent？什么时候适合启用？</summary>
</details>
<p>子任务需要独立探索、隔离权限或处理大量不同材料时，可以把限定的目标、工具和预算交给子 Agent，要求它返回可复查的证据。只是并行查两个固定接口，用普通并发就够了。</p>

延伸阅读：[Subagent 子智能体设计](../../../knowledge/llm/agent/agent-subagents.md)。

<details data-knowledge-key="multi-agent">
<summary>（13）Agent 之间有哪些通信方式？</summary>
</details>
<p>可以直接发请求等回复，也可以用消息队列异步传递任务，或者读写有版本的共享状态。异步消息要带任务标识，接收方处理重复和乱序，汇总方明确哪些分支还没有完成。跨进程交接还要带发送者、状态版本、截止时间和证据引用，定义确认、重试与幂等，避免重复处理或覆盖更新。</p>

<details data-knowledge-key="agent-run-loop">
<summary>（14）设计一个 Agent Loop 要注意什么？</summary>
</details>
<p>每轮先读状态，决定动作，校验并执行，再把观察结果写回。要区分目标已达成、暂时失败和需要人来决定。给步数、时间和费用设上限，重复动作没有新进展就停下来说明原因。可恢复故障可以限次重试，永久或权限错误则停止；涉及写入要查回执或使用幂等键，并保存调用参数与状态版本以支持复现。</p>

延伸阅读：[Agent Run Loop、轮次与终止条件](../../../knowledge/llm/agent/agent-run-loop.md)。

## 现场 AI Coding

原题 14 之后还有现场编码环节，记录没有提供题目、输入输出或验收条件。

## 按页面题号查阅的补充材料

- 第 10 题的延伸阅读：[Function Calling 与工具调用](../../../knowledge/llm/dev/function-calling.md)。
