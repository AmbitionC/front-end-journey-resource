## 项目和记忆检索

美团 AI 全栈开发日常实习一面。记录里的问题集中在 AI 项目，简历中的 Java 项目没有被问到。这份记录发布于 2026 年 4 月 14 日，实际面试日期未注明。以下短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目深挖（没有记下具体问题）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选自己最熟悉的一条功能链路，从用户做了什么讲到系统返回什么。挑出自己亲手改过的一步，说明为什么改、怎样确认改完确实解决了问题。</p>

<details data-knowledge-key="agent-memory">
<summary>（2）短期记忆、长期记忆和刚才说的搜索场景有什么关系？</summary>
</details>
<p>短期记忆保留这轮任务的进度和限制，长期记忆保存以后还用得上的信息。搜索解决的是这一次要取回哪些内容。比如按用户偏好找餐厅，先看本轮说了什么，再查有权使用、仍然有效的偏好，遇到冲突先确认。作用域不等于存储类型：长期记忆不必是向量库，短期恢复状态也可以存到数据库。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-memory.md">知识详解</a>

<details data-binding-status="pending_semantic_verification">
<summary>（3）“龙虾”的记忆机制和你的方案有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>得先说清“龙虾”指哪套系统、哪个版本。可以拿一条用户偏好做比较，看两边什么时候记住它、换个会话还能不能取到、用户更正后旧值会不会再出现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）把“龙虾”的工具剥离掉，只看记忆和检索，两套方案有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以给两边同一段对话和同一个问题。先对照各自保存了哪些事实，再看同一查询找回哪些记录、按什么排序、最后哪些进了上下文。这样能区分一开始没存和存了却没找到。</p>

## 智能体项目与 Skill

<details data-binding-status="pending_semantic_verification">
<summary>（5）自己做过什么智能体项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>做过的话，选一次真实请求讲清目标、可用工具，以及系统怎么根据中间结果决定下一步。只做过原型也可以直接说明，讲到亲自验证过的范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）项目里用到 MCP 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>用过就讲清接入的是哪个服务，客户端怎么发现工具、传入参数、处理返回结果。如果只是程序直接调用业务接口，就说明实际接法，别把普通接口调用说成接了 MCP。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（7）为什么要做渐进式披露？</summary>
</details>
<p>如果每个 Skill 的说明和样例都先读一遍，有用的信息容易被淹没，还会占用上下文。先看名称和用途，选中后再读步骤，就可以把更多空间留给当前任务。描述写得太宽也会选错，需要用相近的任务验证。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-skill-design.md">知识详解</a> · <a href="https://agentskills.io/specification">格式规范</a>

<details data-knowledge-key="agent-skill-design">
<summary>（8）Skill 和 MCP 有什么区别？</summary>
</details>
<p>Skill 说明一类任务怎么做、做到什么程度算完成。MCP 规定应用怎么和服务交换信息，比如发现和调用工具。两者可以配合使用，执行工具时仍要另外检查权限。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-skill-design.md">知识详解</a> · <a href="https://agentskills.io/specification">格式规范</a> · [MCP 2025-11-25：传输层与能力交互边界](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

<details data-knowledge-key="agent-skill-design">
<summary>（9）Skill 的渐进式披露是怎么实现的？</summary>
</details>
<p>发现阶段只读名称和描述等元信息，任务匹配后再加载对应的 SKILL.md。步骤里引用的模板和参考资料，用到时再打开。脚本还要核对路径和执行权限，不能发现一个就自动跑一个。加载后应记录所用版本、内容摘要和资源访问轨迹，便于事后重放及核查。</p>

延伸阅读：<a href="../../../knowledge/llm/agent/agent-skill-design.md">知识详解</a> · <a href="https://agentskills.io/specification">格式规范</a> · [Agent Skills：格式与渐进式披露](https://agentskills.io/specification)

## 共享屏幕与编程

接着共享屏幕演示了 Agent 项目的架构和功能，还看了代码和 Cursor 对话记录。演示时有多次项目追问，具体内容没有记下来。

<details data-knowledge-key="algorithm-linked-list">
<summary>（10）LeetCode 21，合并两个有序链表。</summary>
</details>
<p>假设两条非降序链表无环、没有共享节点，而且允许改指针。我会设一个哑节点，每次把较小的表头接到尾部，相等时先取第一条，再推进选中的那条。一路用完就接上另一路剩余部分，时间 O(m+n)，额外空间 O(1)。复用原节点会改变原链表拓扑，如果要求保留输入链表，应新建结果节点，额外空间随输出节点数增长。</p>

延伸阅读：<a href="../../../knowledge/cs/algorithm/algorithm-linked-list.md">知识详解</a>

<details data-binding-status="pending_semantic_verification">
<summary>（11）另有一道 AI 编程题（题面未记录）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认要交付什么、允许用哪些工具、有哪些输入输出限制。拿到具体题目后，先定一组自己能判断对错的样例，再检查生成的代码和实际运行结果。</p>
