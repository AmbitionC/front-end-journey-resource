## 自我介绍与限时作业

这场美团 AI 全栈二面约 45 分钟。面试前有一份限时两小时的 AI 编程作业，当事人说没做完，也没仔细检查测试用例，面试官提到了这一点。记录没有给出作业题面、业务模型或具体代码。旧页提到图片未能加载，图中是否还有问题无法确认。这里只整理文字，短答和反问措辞供练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说现在在做什么，再选一段和全栈开发最相关的经历。讲清自己负责哪一段、遇到什么限制、最后怎么检查效果，给后面的项目讨论留个入口。</p>

<details data-knowledge-key="agent-coding">
<summary>（2）复盘面试前两小时的 AI 编程作业。</summary>
</details>
<p>我会先演示能跑通的那条路径，接着指出做到哪一步、哪些用例还没跑。再挑一轮对话，说明给了 AI 哪些限制、生成的改动有什么问题，以及我是怎么发现的。时间不够时也要分清没验证和验证失败。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（3）这个系统有哪些核心表？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看一条业务记录从创建到结束要保存哪些事实，再分清哪些对象能独立存在、哪些记录只表达它们的关系。拿最常用的一次写入和查询走一遍，解释用什么键定位、哪里要防重。</p>

<details data-knowledge-key="vite-testing">
<summary>（4）这个系统的测试用例怎么设计？</summary>
</details>
<p>从一条能成功的操作开始，写清初始状态、输入和预期结果。接着只改一个条件，比如重复提交一次，检查最终状态和副作用次数。状态规则用单元测试，真实写入和接口配合用集成测试，关键路径再从用户入口跑一遍。</p>

延伸阅读：[Vite、前端构建与测试基础](../../../knowledge/frontend/engineering/vite-testing.md)

<details data-binding-status="pending_semantic_verification">
<summary>（5）这个系统的状态机怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把当前状态、事件、允许条件、下一状态和副作用列成表。两个请求同时来时，在同一笔事务里按原状态和版本做条件更新，更新成功才登记待执行的动作。动作重试还得按业务标识去重。</p>

## 实习与转正

讲完作业后，当事人展示了和 AI 对话的过程，随后聊到实习。

<details data-binding-status="pending_semantic_verification">
<summary>（6）在美团实习期间，有什么值得讲的亮点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个自己能解释清楚的问题，从原来哪里不方便说起。把团队的方案和自己负责的改动分开讲，再用一次前后对照或真实反馈说明影响。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）实习转正了吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际进度答就行。参加过答辩、等通知和收到正式确认是不同阶段，说到已经确认的那一步就够了。</p>

## AI 与两端开发

<details data-binding-status="pending_semantic_verification">
<summary>（8）AI 时代，怎么看前端和客户端开发？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我觉得两端都会把一部分重复实现交给 AI，开发者得更会判断交互对不对。比如一个保存按钮，除了能点，还得想清楚请求没回来、用户又点一次时界面应该怎么表现。</p>

<details data-knowledge-key="agent-coding">
<summary>（9）怎么用 AI 更好地写这两端？</summary>
</details>
<p>我会给它同一份交互流程和接口约定，再分别给出各端已有的组件和平台限制。先让它改一小段，逐行看差异，用相同的成功、失败和重试场景在两端各跑一次。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）写前端和客户端，区别在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿网页和原生移动应用举例，网页要查浏览器兼容性和不同窗口下的布局，移动端还得看系统权限、切到后台再回来时的状态。发版也有差异，客户端需要考虑仍在使用旧版本的用户。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）听说过那个支持多 Agent 协作、能对外提供本地服务的框架吗？（未记名称）</summary>
<p>关联知识点待核实。</p>
</details>
<p>只凭这两种能力，我还不能确定是哪一个框架。我会请对方说一下名字，再分别看任务怎么分配、调用方怎么找到本地服务，以及每个调用方被允许执行哪些操作。</p>

## 工作地点的考虑

当事人没听过这个框架，面试官作了解释，还介绍了团队和公司推进全栈开发的情况。接下来围绕意向工作地点，面试官想了解入职意愿。

<details data-binding-status="pending_semantic_verification">
<summary>（12）学校在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说到所在城市就够了。如果就读地和意向工作地不同，可以再说清到岗时间有没有受课程安排影响。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）家在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按自己愿意透露的范围回答，也可以直接聊工作地点的选择。比如哪些城市能长期工作、搬迁需要多久，都比详细住址更能说明到岗意愿。</p>

## 反问

<details data-binding-status="pending_semantic_verification">
<summary>（14）这次面试表现如何，能否给些评价？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“刚才演示作业时，哪些地方讲清楚了，哪些地方还缺少证据？”这样即使暂时不方便透露结果，也能听到具体的改进建议。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）如果通过，接下来的面试流程是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以接着问“如果能进下一轮，接下来会和谁交流，重点准备哪方面的内容？”保留这个前提，方便对方只介绍流程。</p>

## 面试官的反馈

记录里提到，面试官认可全栈经验，也肯定了给 AI 设限制、通过多轮对话协作的能力，指出对前面那个框架还不够熟悉。当时没有透露结果，只说如果通过，接下来可能是 HR 面。
