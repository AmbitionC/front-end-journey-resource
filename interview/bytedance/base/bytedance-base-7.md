## 面试记录与题序

字节跳动 Agent 开发二面，7 月 18 日。页面第 1 至 12 题与原题同号，第 13 题对应原题 14。问题按记录转述，短答为编辑整理。

## 项目背景和选型

<details data-binding-status="pending_semantic_verification">
<summary>（1）两个项目都是在学校做的吗？硕士期间实验室做了什么工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把两个项目各自的时间、场景和个人分工说清。实验室工作可以按研究问题、自己负责的实验和能复核的产出讲，区分团队成果与个人贡献。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）做项目的出发点是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从原来最费时或最容易出错的步骤说起。讲清谁碰到了什么困难，已有办法缺在哪儿，以及怎样判断改动真的有用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）能介绍一下你的项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>沿一次真实请求讲清输入、关键处理和最后交付的结果。重点挑一处自己做过取舍的地方，说清当时的限制和验证方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）选 Agent 框架时考虑了什么？除了 LangChain，还调研过别的框架吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看任务需不需要动态分支、中断恢复和工具接入，再比较维护成本。如果调研过 LangGraph，可以举一个要暂停审批再继续的流程，说明状态怎样保存。没做过对照实验就把结论限于调研。</p>

## Agent、规划与记忆

<details data-knowledge-key="agent-architecture">
<summary>（5）怎么理解 Agent？它由哪些部分组成，怎样运行？</summary>
</details>
<p>Agent 会根据目标和环境反馈选择下一步动作。模型读任务状态，提出调用工具或给出答案，执行器校验后把结果写回。每轮都检查是否达标、是否该停，避免无限循环。</p>

延伸阅读：[智能体定义、类型、PEAS 与 Agent Loop](../../../knowledge/llm/agent/agent-architecture.md)。

<details data-knowledge-key="agent-planning">
<summary>（6）Planning 是框架做的，还是大模型做的？</summary>
</details>
<p>两者都可以参与。模型能依据目标和新信息提出子任务，框架负责检查依赖、权限和预算，再调度执行。顺序固定的步骤也可以直接写进程序。</p>

延伸阅读：[任务规划、分解与动态重规划](../../../knowledge/llm/agent/agent-planning.md)。

<details data-knowledge-key="agent-planning">
<summary>（7）Planning 有哪些实现方法？分别怎么做？</summary>
</details>
<p>一种是先拆出有依赖关系的步骤，执行中发现前提变化就更新剩余计划。另一种是每拿到一次观察就选下一步，适合路径不确定的任务，但要限制步数和重复动作。前者常称 Plan-and-Execute，可以显式保存任务 DAG；后者类似 ReAct 的推理、行动、观察循环。</p>

<details data-knowledge-key="agent-memory">
<summary>（8）开发 Agent 时用过长期记忆和短期记忆吗？</summary>
</details>
<p>把使用范围讲清楚。只保存这一条对话的目标和工具结果，能说明用了短期状态。要说用过长期记忆，还得能举出另一次会话怎样取回并核对先前的信息。</p>

<details data-knowledge-key="agent-memory">
<summary>（9）短期记忆和长期记忆有什么区别？</summary>
</details>
<p>短期记忆维持这一轮任务的进度，长期记忆让有用的信息跨会话复用。判断时看作用范围，单次会话的检查点即使写进数据库，也不会自动成为跨会话偏好。长期记忆写入前要筛选与去重，记录来源、权限和有效期，处理冲突，不应把所有对话原样存入。</p>

延伸阅读：[短期记忆、长期记忆与检索](../../../knowledge/llm/agent/agent-memory.md)。

<details data-knowledge-key="agent-memory">
<summary>（10）短期记忆里会存 Function Call 的内容吗？不放会有什么问题？</summary>
</details>
<p>通常要保留调用标识、工具名、必要参数和对应结果，让模型知道做过什么、结果怎样。缺了这些信息可能重复调用，也可能让请求和结果配不上。大结果可以留引用和摘要，重试写操作还要靠执行端去重。</p>

## 工具接入和检索

<details data-knowledge-key="mcp-protocol">
<summary>（11）工具会用 MCP 接入还是直接写代码？让大模型使用工具有什么好处？</summary>
</details>
<p>单个应用调用固定函数，直接接入就够用。多个客户端要复用同一服务时，MCP 可以统一发现和调用方式，服务端仍要实现业务逻辑。工具让模型能查实时数据或做精确计算，能否执行要由程序核权。无论采用 MCP 还是直接函数，都要约定输入 Schema、超时、幂等性和错误语义。</p>

延伸阅读：[MCP / A2A 智能体通信协议](../../../knowledge/llm/agent/mcp-protocol.md)、[工具发现、选择与路由](../../../knowledge/llm/agent/agent-tool-selection.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（12）怎么看 RAG？召回时调过哪些参数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>RAG 先找能支持答案的资料，再让模型据此作答。以候选数量为例，可以固定查询和标注，比较不同 top-k 下关键证据的召回率、噪声和延迟，再看正确片段是否进了最终请求。实际调过什么要以实验记录为准。还可单独比较 chunk 大小与重叠、Embedding、元数据过滤、混合召回和重排；用 Recall@K、MRR/nDCG 等指标与最终答案质量共同判断。</p>

## 手写题

原题 13 只记下 Python 这个话题，具体问法未记录。下面是原题 14。

<details data-binding-status="pending_semantic_verification">
<summary>（13）手写合并两个有序数组，怎么做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以升序为例，新开数组时从两个数组的首项开始比较，每次取较小的值，最后补上没读完的部分。如果第一个数组尾部有足够空位，就从两段有效数据的末尾取较大的值倒着写，避免覆盖。两种都用 O(m+n) 时间，后者只需常数额外空间。</p>

```ts
function merge(nums1: number[], m: number, nums2: number[], n: number): void {
  let i = m - 1, j = n - 1, write = m + n - 1;
  while (j >= 0) {
    nums1[write--] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
  }
}
```
