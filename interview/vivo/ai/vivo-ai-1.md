## 面试记录与题序

vivo Agent 开发秋招线下面试，9 月 22 日，约 22 分钟。原记录未标轮次和题号。页面按对话顺序编号，短答供练习，个人经历需据实说明。

## 自我介绍与方向选择

<details data-binding-status="pending_semantic_verification">
<summary>（1）可以先做个自我介绍吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说明目前的学习或工作阶段，再挑一段和岗位相关的实践，讲清个人职责和能验证的结果。最后点出希望继续深入的方向。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你是本科生吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际情况说清当前学段和在读或毕业状态。如果已有学位和在读阶段不同，把两者分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）为什么不考研？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说真实的升学打算。如果现阶段倾向工作，可以用一次实践解释想解决什么工程问题，以及准备怎样补足后续需要的理论基础。</p>

<details data-knowledge-key="agent-role-landscape">
<summary>（4）后端和 Agent 都有接触，你的意向更偏哪边？</summary>
</details>
<p>先说更想长期负责哪类交付。偏后端可以举并发、数据一致性和服务稳定性的例子，偏 Agent 可以举工具选择、任务完成和效果评测的例子。再用做过的事情解释取舍。</p>

延伸阅读：[Agent 工程师的职责与岗位方向](../../../knowledge/career/agent-role-landscape.md)。

## 从 Agent 到 Harness

<details data-knowledge-key="agent-architecture">
<summary>（5）谈谈你对 Agent 的理解？</summary>
</details>
<p>Agent 会围绕一个目标读取环境信息，决定下一步动作，再根据执行结果调整。模型可以提出动作，外层程序负责调用工具、维护状态并判断何时结束。</p>

延伸阅读：[智能体定义、类型、PEAS 与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（6）刚才提到了 Harness，能详细讲讲吗？</summary>
</details>
<p>Harness 是包在模型外面、让任务实际跑起来的程序。它组织输入和状态，校验工具参数与权限，把执行结果交给模型。还要限制时间和费用，用可核实的结果判断是否完成。还要区分执行 Harness 与评测 Harness：后者准备任务与环境、记录轨迹并依据真实终态判分，而非只负责提供可调用工具。</p>

延伸阅读：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)、[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（7）讲一次 Harness 没做好导致的 Agent 工程问题，怎么排查和解决？</summary>
</details>
<p>从亲历的故障讲清预期动作、实际动作和影响范围。沿同一条请求核对模型输入、权限判定、工具结果和最终答复，找到第一处偏差。修复后重放失败样本，再用正常请求验证修复没有误拦。</p>

延伸阅读：[工具结果校验、解析与反馈](../../../knowledge/llm/agent/agent-tool-result-validation.md)、[Agent 会话、检查点与任务状态存储](../../../knowledge/backend/storage/agent-state-storage.md)。

## 学习和实践

<details data-knowledge-key="agent-learning-roadmap">
<summary>（8）平时怎么学习 AI 和 Agent 相关知识？</summary>
</details>
<p>可以从一个具体问题出发，比如中断后怎样继续任务。对照相应版本的文档做最小实验，再故意让它超时或重复执行，记录现象和适用条件。</p>

延伸阅读：[从零到 Agent 工程师的学习路线](../../../knowledge/career/agent-learning-roadmap.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）讲讲你在 Agent 方面做过的实践？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一条自己参与的处理流程，先交代输入和验收方式，再讲清哪些步骤用代码固定、哪些交给模型判断。最后用一个失败样本说明自己改了哪里、怎么验证改动有效。持久化运行状态和跨会话事实不是一回事，例如某些框架用 checkpointer 保存任务线程状态、store 保存跨线程数据；内存实现重启不能保留状态，恢复时仍须复核当前授权。</p>

## 反问

最后交流了团队业务和个人发展建议。

## 编辑练习（非面试原题）

下面用一个假设的只读查单任务练习第 7 题，原记录没有披露具体故障。

- 用户只能查租户 A 的订单。租户 B 即使复用同一会话标识，也不应读到 A 的状态。会话标识只用于定位，状态存取和业务查询都要核对已认证的身份。
- 从旧检查点恢复时，如果退款权限已经撤销，执行器必须按当前权限拒绝退款。历史摘要里的许可不能代替重新授权。
- 工具只返回已付款、金额 100，答复却说已退款。即使字段格式全对，也要判定失败，回查结果写入和最终答复的依据。

## 按页面题号查阅的补充材料

- 第 9 题的延伸阅读：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)、[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)。

## 参考资料

- [Anthropic：Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [LangGraph：Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OWASP：Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
