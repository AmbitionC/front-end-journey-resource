字节跳动 Agent 开发日常实习一面。自我介绍后，先聊业务项目，再问 Coding Agent 怎么管理上下文，最后手写一个合并嵌套 JSON 的函数。面试回忆发表于 2026 年 8 月，没写面试日期。

括号内是本页阅读序号。项目和手写题没有原编号，基础题和背景交流另标原题 30–39。短答是编辑整理的练习思路，不代表现场回答。

## 项目细节

<details data-binding-status="pending_semantic_verification"><summary>（1）业务项目有哪些功能？接了哪些外部服务？核心功能怎么实现，提示词怎么写？</summary>关联知识点待核实。</details>
<p>选一个用户能完成的任务，顺着请求讲每个外部服务提供什么数据、哪一步由自己实现。提示词可以按任务、允许使用的材料和输出格式来写，再给一个材料不足时应当停止或澄清的例子。把提示词与模型、工具契约一起记录版本，用固定任务和失败样例回归，不把单次正常输出作为改进证据。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）Coding Agent 怎么管理会话？</summary>关联知识点待核实。</details>
<p>给每个会话分配标识，按用户和项目隔离消息、任务进度及工具结果。再次打开时从已保存的状态恢复，执行写操作前重新检查当前权限。并发更新要核对版本，防止旧请求覆盖新进度。</p>

<details data-knowledge-key="llm-token-context"><summary>（3）怎么管理上下文？Token 怎么算，为什么这样算？</summary></details>
<p>按所用模型的分词器和消息格式估算整次请求，把系统指令、工具说明、历史和代码都算进去，还要给输出留空间。相同字数的中文和代码可能切成不同数量的 Token，所以字符数只能粗估。按剩余预算优先装入当前任务的约束和相关代码。</p>

延伸阅读：[上下文工程（Context Engineering）](../../../knowledge/llm/agent/context-engineering.md)、[Token、Context Window 与 KV Cache](../../../knowledge/llm/basics/llm-token-context.md)。

<details data-knowledge-key="prompt-context-compression"><summary>（4）具体怎么压缩上下文？压缩提示词怎么写，怎么确认模型真的压缩完了？</summary></details>
<p>保留近期消息，把较早的记录分段交给模型。提示词可以写成“只提取已确认目标、禁止事项、未完成步骤和证据位置，缺失的标为未知”。收到完整输出后重算长度，逐项核对约束和引用，再确认下一轮请求确实用了新摘要。漏掉条件就回读原文，不能只看模型说完成了。可用明确 Schema 和长度约束检查摘要的结构，对原始证据可回读；在代表任务上比较压缩前后事实恢复率、成功率和输入成本。</p>

延伸阅读：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="agent-skill-design"><summary>（5）Skill 怎么管理和加载？</summary></details>
<p>在注册表里维护名称、用途、版本和入口。先用简短描述匹配当前任务，选中后再加载完整步骤和必要资源。加载说明不会授予写权限，调用工具时仍要单独鉴权。注册表还可记录依赖和权限要求，用真实任务的选中准确率以及不应加载却加载的误用率做回归。</p>

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-knowledge-key="agent-subagents"><summary>（6）项目里有没有做子 Agent？</summary></details>
<p>做过就选一个子任务，说明主 Agent 交给它哪些输入、允许用哪些工具、怎样验收返回结果。没做过也可以解释现有流程怎样完成这一步，不能把并行调用两个工具当成实现了两个子 Agent。</p>

<details data-knowledge-key="multi-agent"><summary>（7）单 Agent 和多 Agent 有什么区别？各适合什么场景？</summary></details>
<p>一个 Agent 可以在同一份状态上连续决策，也可以并行查资料。不同分支需要各自反复探索、隔离上下文或使用不同权限时，可以考虑拆成多个 Agent。如果每一步都要相互确认，额外的通信和合并反而会拖慢任务。若拆分，应约定稳定任务 ID、输入输出 Schema、状态所有者、截止时间和合并规则，避免多个角色反复覆盖同一状态。</p>

## 编程基础

<details data-knowledge-key="os-process-thread"><summary>（8）【原题 30】进程和线程是什么关系？</summary></details>
<p>进程提供地址空间和资源边界，一个进程可以有多个执行线程。同一进程的线程通常共享堆和打开的文件，各自保留栈和寄存器状态。多个线程同时改共享数据时，需要同步。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）【原题 31】从浏览器输入一个 URL 到显示页面，中间发生了什么？</summary>关联知识点待核实。</details>
<p>以打开一个新网页为例，浏览器先解析地址并检查缓存。需要联网时，可能要解析域名、建立或复用连接，再发请求。收到 HTML 后，浏览器边解析边加载样式和脚本，计算样式与布局，再绘制和合成页面。HTTPS 请求还要经过相应安全连接和证书校验；定位性能时区分网络获取、服务端首字节和浏览器布局绘制等阶段，分别看网络瀑布、服务 Trace 与性能面板。</p>


<details data-binding-status="pending_semantic_verification"><summary>（10）【原题 32】MySQL 里有哪些去重的写法？</summary>关联知识点待核实。</details>
<p>只想去掉查询结果里完全相同的行，可以对所选列用 DISTINCT。按业务键统计，可以用 GROUP BY 配合聚合函数。若要保留某一条完整记录，就得先定义选哪一条，再按组编号筛选。预防业务重复还应使用非空业务唯一键和幂等合同，不只是查询时消重。</p>

<details data-knowledge-key="sql-window-function"><summary>（11）【原题 33】ROW_NUMBER() 怎么用？</summary></details>
<p>它在每个分区里按指定顺序从 1 编号。比如找每个用户最新的一条记录，用 ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC)，外层查询只取编号 1。时间相同就按唯一的 id 决定先后。如果结果用于删除重复数据，先核对保留规则与并发写入，使用可恢复的分批处理，不直接据未验证的排名执行删除。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）【原题 34】在 Linux 上用什么命令查看进程和端口？</summary>关联知识点待核实。</details>
<p>用 ps -ef 看进程和 PID，用 ss -ltnp 看监听中的 TCP 端口及相关进程，查 UDP 可以用 ss -lunp。权限不足时可能看不到进程信息，端口在监听也不能证明服务能正常响应。</p>

<details data-knowledge-key="algorithm-linked-list"><summary>（13）【原题 35】数组和链表有什么区别？</summary></details>
<p>数组按下标访问通常是 O(1)，中间插入时往往要挪动后面的元素。链表按下标找位置要逐个走，找到需要修改的相邻节点后，插入或删除只需改几个指针。连续数组顺序读取通常有更好的局部性；分散的链表节点有额外指针和缓存访问开销。</p>

<details data-knowledge-key="algorithm-hash"><summary>（14）【原题 36】哈希表怎么解决哈希冲突？</summary></details>
<p>拉链法把落到同一个桶的键值对放在一起，再比较实际的键。开放寻址则沿约定的顺序找其他槽位，查找时也要沿同一条路径。表太满时探测会变长，需要适时扩容。开放寻址删除要保留探测链语义，不能简单清空会阻断查找的槽位。均匀哈希和负载受控时才有平均常数时间，碰撞集中会退化。</p>

## 背景交流

<details data-binding-status="pending_semantic_verification"><summary>（15）【原题 37】你学的是什么专业？</summary>关联知识点待核实。</details>
<p>说清实际专业名称，再挑一门和岗位相关的课，说明学过的内容在哪个任务里用到了。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）【原题 38】接触过机器学习和深度学习吗？</summary>关联知识点待核实。</details>
<p>分别说清学过的概念和动手做过的实验。能举例时，讲一下输入、训练目标和验证办法，只接触过课程也可以直接说明。</p>

<details data-binding-status="pending_semantic_verification"><summary>（17）【原题 39】尝试过模型微调吗？</summary>关联知识点待核实。</details>
<p>实际训练过就说明用了什么数据、更新了哪些参数，以及和原模型怎么比较。只改过提示词或调用过模型接口，就按实际经历回答，这些操作本身没有训练模型。</p>

## 合并嵌套 JSON

文字记录给出了合并规则，配图里的输入示例未提供。

<details data-knowledge-key="algorithm-loop"><summary>（18）合并两个嵌套 JSON，返回新结果且不修改输入。字典同键递归合并，独有键保留，列表和字符串按先左后右拼接，整数或浮点数相加，布尔值取逻辑或，其他类型（如 Python 的 None）用右值覆盖左值。怎么实现？</summary></details>
<p>先按两边的类型分支，遇到两个字典就遍历键的并集，只有同名键才递归。用 Python 时先判断布尔值，并从数字分支排除布尔值，因为 bool 是 int 的子类。新建结果容器，独有键和拼接列表里的可变对象也要复制。遇到字典和列表这类类型冲突，先确认是否也按右侧覆盖处理。还要验证输入未变、空列表、仅一侧的键、false、0、None 与异类冲突；复杂度与复制及访问的节点数量相关，深层数据要考虑递归深度。</p>

延伸阅读：[递归、分治与搜索](../../../knowledge/data-structure/algorithm/algorithm-loop.md)。

## 编辑练习（非面试原题）

- **压缩后只剩“可以查询”，漏掉了“只能读租户 A 的数据”，还能直接执行吗？** 先从授权记录恢复租户和只读范围。即使摘要写全了，工具也要核对本次访问权限。
- **两个会话同时改一个文件，会话 ID 不同就够了吗？** 文件仍可能是同一份。用隔离工作区分别生成修改，合并时核对基线版本和冲突。

## 技术参考

- [LangGraph memory：摘要与持久状态](https://docs.langchain.com/oss/python/langgraph/add-memory)
- [MySQL8.4 ROW_NUMBER](https://dev.mysql.com/doc/refman/8.4/en/window-function-descriptions.html)
- [Linux man-pages维护者：pthreads共享资源](https://man7.org/linux/man-pages/man7/pthreads.7.html)
- [iproute2维护者手册：ss -l/-t/-n/-p](https://man7.org/linux/man-pages/man8/ss.8.html)
- [Chrome维护者：Renderer parsing/layout/paint/compositing](https://developer.chrome.com/blog/inside-browser-part3/)

## 补充阅读（不是题目主绑定）

- 第 9 题：[前端卡顿定位与性能诊断](../../../knowledge/frontend/engineering/frontend-performance-diagnostics.md)。
