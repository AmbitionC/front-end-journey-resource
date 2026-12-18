字节 Agent 应用开发岗，原文记录了一条项目追问及五道技术题，涉及 Function Calling 与 MCP、ReAct、记忆、工具失败与效果评测。部门、面试轮次、日期及结果未说明。下文短答为编辑整理的备考思路，不代表作者现场回答或项目实现；不补写原文未披露的上线数据。

<details data-knowledge-key="agent-project-evaluation"><summary>（1）你这个 Agent，用户真的用起来了吗？还是只在 demo 里跑通？</summary></details>
<p>先说真实使用人群、场景、上线窗口和个人职责，再给与人工或旧流程比较的任务完成、转人工、失败兜底、耗时与成本记录。说明分母、流量变化和已知失败；只有 demo 或试用证据就如实限定，不能把前后相关变化说成确定因果。</p>

<details data-knowledge-key="mcp-protocol"><summary>（2）Function Calling 和 MCP 有什么区别？</summary></details>
<p>Function Calling 让模型提出工具名与结构化参数，应用校验、授权并执行；MCP 约定应用与能力服务的发现和交互。宿主可以把获准的 MCP 工具映射到模型工具接口，所以两者能组合。是否接 MCP 取决于复用、互操作和治理需求；协议统一不替代权限与业务结果验证。</p>

<details data-knowledge-key="agent-react"><summary>（3）ReAct 循环是怎么跑的？为什么不用纯规划？</summary></details>
<p>模型选择行动，运行时校验并调用工具，真实结果作为 Observation 进入下一步决策，直到通过验收或预算耗尽。一次性静态计划不易应对未知反馈，但 Plan-and-Execute 也可重规划，还能外层计划、内层 ReAct。步数、时间和成本上限应由任务评测决定，不能把8—10步当通用标准。</p>

<details data-knowledge-key="agent-memory-architecture"><summary>（4）Agent 的记忆怎么设计？</summary></details>
<p>短期保存当前消息、目标与工具状态，按上下文预算裁剪或摘要，并保留关键约束和可恢复检查点；长期只存获准保留、有来源的事实与偏好，按任务召回后再校验权限、有效期与冲突。写入先去重验证，更新保留版本，删除同步索引；KV、文件、关系库或向量索引按查询需要组合。</p>

<details data-knowledge-key="agent-failure-recovery"><summary>（5）工具调用失败了怎么办？ 追问：重试还是失败呢？</summary></details>
<p>先区分参数、权限、永久业务错误和瞬态故障。参数错误可在合同内修正，瞬态且可安全重复的操作才在总预算内退避重试；写入超时先查真实状态。重试仍失败就停止无进展循环，按策略使用获准降级、转人工或明确未完成，保留已完成、未知副作用和阻塞证据，不能把兜底回复算成功。</p>

<details data-knowledge-key="agent-evaluation"><summary>（6）怎么评估一个 Agent 好不好？</summary></details>
<p>先固定真实任务集、成功判据、初始环境和版本，分别检查环境终态与轨迹，统计任务完成、工具参数与调用正确率、步数、延迟和全成本。恢复率按首次失败时预定的可恢复任务运行作分母，以预算内独立验收成功作分子；另报最终成功与净增益。修改prompt后跑同口径回归及风险切片，开放评分需人工校准。</p>

