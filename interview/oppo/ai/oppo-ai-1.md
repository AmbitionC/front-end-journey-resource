## 项目和经历

面试官先介绍了 AI 全栈岗位对工具使用的要求。整场一面不到半小时，没有代码题。下面按原顺序列出问题，短答供口头练习，最后三项是候选人的反问。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用一个项目串起自己的经历，先说解决了谁的什么问题，再讲自己具体负责的那一段。选一处自己能讲清取舍的细节，留给对方继续问。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）用过哪些 AI 开发工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑实际用过的一两款，分别说它们参与了哪一步。比如补全代码时自己会核对接口，跨文件改动时会看完整差异并跑测试。只试用过的工具就说明体验到哪一步。</p>

<details data-knowledge-key="agent-coding">
<summary>（3）AI 生成的代码效果不好，你一般怎么处理？</summary>
</details>
<p>我会先拿一个失败输入，把实际结果和期望结果摆在一起。缺上下文就补接口和调用处，理解错需求就给反例，再让它只改出错的部分。改完把失败用例和相邻的正常用例一起跑一遍。按项目需要补类型检查和集成测试、审查差异；多轮仍不满足验收时就回到设计或人工实现，不靠继续堆提示词。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（4）用过哪些 Skill 来提高开发效率？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一个确实用过的，讲清以前要手动做哪几步，现在触发它后能省掉什么，最后还得自己查什么。没有量过耗时，就用前后步骤的变化说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）刚才提到 grill-me，你看过这个 Skill 的原文吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>看过的话，可以挑一条自己记得的指令，解释它怎么影响下一步。只用过就说清观察到的行为，具体指令怎么写还需要看原文确认。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（6）为什么这个 Skill 内容很少，也可能取得不错的效果？</summary>
</details>
<p>模型本来就会提问，一小段指令如果说清提问顺序和结束条件，就可能改变对话质量。比如先追问最影响方案的假设，能更早发现分歧。想验证这一点，可以给出同一个需求，比较使用前后漏掉的关键条件。简短 Skill 还可以把较长流程指向按需加载的脚本和参考资料，只留下触发条件、验收标准和遇到风险何时停。</p>

延伸阅读：[Agent Skill 的设计与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)

<details data-binding-status="pending_semantic_verification">
<summary>（7）介绍一下这个项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说用户原来在哪一步遇到困难，再沿着一次真实操作，讲输入怎么处理、结果怎么交给用户。原型可以展示跑通的流程，有真实使用数据再谈效果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）你在其中是什么角色？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从自己交付的功能说起，讲清哪项决策由自己负责，哪个接口要跟谁一起定。挑一次亲手处理的问题，通常比报一个职位名称更清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）项目上线了吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说当前阶段，再说明谁能用、在哪个环境用。只在测试环境跑过就交代测了什么，已经灰度上线再讲覆盖范围和观察到的问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）合作时遇到过意见不一致吗？当时怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>有过分歧就先说双方分别担心什么，再讲怎样用同一个标准比较方案。比如争议在性能，就用同一批输入做对照，最后说清实际怎么定的。没遇到过也可以把处理设想单独说清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）你有什么爱好？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一件最近还在做的事，说说上次做了什么、哪一点让自己愿意继续。讲一个真实小细节就够了。</p>

## 算法和数据结构

<details data-binding-status="pending_semantic_verification">
<summary>（12）有哪些线性数据结构？</summary>
<p>关联知识点待核实。</p>
</details>
<p>常见的有顺序表、链表、栈和队列。顺序表和链表可以用不同方式存放一串元素，栈和队列则规定了从哪端放、从哪端取，两者都可以用数组或链表实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）数组和链表分别适合哪些场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>经常按下标读或顺序扫描时，我会优先选数组。已经拿到插入位置的节点，要频繁在它后面加元素，链表只需改几条指针。如果还得从头找位置，查找本身就可能花线性时间。数组的连续布局通常有更好的缓存局部性；链表指针和节点的额外空间也要算进实际成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）介绍一下栈和队列。</summary>
<p>关联知识点待核实。</p>
</details>
<p>栈后进先出，撤销操作通常先撤最近的一步。普通队列先进先出，先到的任务先取走。用数组做队列时，可以用首尾下标循环移动，避免每次出队都搬动后面的元素。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）介绍一下 BFS。</summary>
<p>关联知识点待核实。</p>
</details>
<p>广度优先搜索从起点逐层往外找，用队列保存待处理的点。发现新点时就标记并入队，这样有环也不会反复入队。在无权图里，第一次发现一个点时走过的边数就是最少的。</p>

## 候选人反问

原记录只列出候选人的问题。下面给出可以当面使用的问法，部门的实际答复没有记录。

<details data-binding-status="pending_semantic_verification">
<summary>（16）部门主要做什么，技术栈是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>想了解一下团队主要负责哪块业务。能结合一个近期需求，讲讲这个岗位负责的部分和日常用到的技术栈吗？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）日常使用 AI 多吗，主要用在哪些场景？</summary>
<p>关联知识点待核实。</p>
</details>
<p>团队现在在哪些环节经常用 AI？能举一个已经在日常工作里反复使用的例子吗？</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）不少企业在扩大前端职责范围，部门未来也有向全栈发展的趋势吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想了解团队对前端同学的长期期待。以后会逐步承担更多服务端工作吗？还是会按项目需要安排跨端协作？</p>
