## 从自我介绍到 Agent 上线

这份拼多多 Agent 复活赛二面的记录先谈上线和权限，随后穿插了手写题和求职沟通。下面按当时的提问顺序整理，短答是练习示例。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请简单介绍一下自己。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用最近负责的一项工作开场，交代服务对象和自己负责的环节。再挑一个能讲清细节的决定，说明当时为什么这么选、后来怎么验证。</p>

<details data-knowledge-key="agent-ab-testing">
<summary>（2）变更要上线，怎么做 A/B 实验或者灰度发布？</summary>
</details>
<p>想比较效果，我会先定主指标和观察期，再按用户随机分组，同一用户稳定地用一个版本。想控制发布风险，就先给少量有代表性的流量切新版本，观察错误率、延迟和越权等问题。达到放量条件再扩大范围，严重异常按预案回滚。固定版本包、分组单位、观察窗口与指标护栏，比较合格任务完成率、尾延迟和单位合格成本；小流量没报错不等于成功。</p>

延伸阅读：<a href="../../../knowledge/llm/production/agent-ab-testing.md">知识详解</a> · <a href="../../../knowledge/llm/production/agent-canary-release.md">灰度边界</a>

<details data-knowledge-key="agent-project-evaluation">
<summary>（3）Agent 怎么在业务中提效？</summary>
</details>
<p>拿工单处理举例，可以让 Agent 先找证据、拟一份回复，疑难单交给人工。比较同类工单在新旧流程下的解决率和用时，把复核、返工和模型调用费也算进去。如果只是起草更快，后面改得更久，就未必省了成本。要将收益归因于 Agent，应做随机实验，或说明非随机对照的混杂。</p>

延伸阅读：<a href="../../../knowledge/career/agent-project-evaluation.md">知识详解</a>

<details data-knowledge-key="agent-permission-model">
<summary>（4）Agent 的权限管理怎么做？</summary>
</details>
<p>先按用户身份和这次任务限定可用资源、操作和有效期。工具执行前再检查目标和参数，导出或写入等敏感动作要按规则确认。哪怕之前批过，执行前权限被撤销了也要拒绝。委派子 Agent 不能扩大原权限。</p>

延伸阅读：<a href="../../../knowledge/llm/production/agent-permission-model.md">知识详解</a>

## 工作状态和手写题

<details data-binding-status="pending_semantic_verification">
<summary>（5）你现在是在职还是离职状态？</summary>
<p>关联知识点待核实。</p>
</details>
<p>直接说明目前的状态。如果还在办理离职，可以把已确定的最后工作日和仍需协商的交接安排分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）离职的原因是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果确实离开了，可以讲当时影响决定的一个具体因素，以及下一份工作希望有哪些变化。还在职的话，先说明现状，再谈为什么考虑新机会。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）手写矩阵遍历，具体题面未记录。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认从哪里开始、按什么顺序走、要返回元素还是位置，再请对方用一个小矩阵说明预期输出。遍历规则没给定时，单凭题名无法确定唯一的访问顺序。</p>

## 求职考虑与工作安排

<details data-binding-status="pending_semantic_verification">
<summary>（8）目前手上有哪些 offer？哪些机会还在流程中？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按已经收到的正式通知、正在沟通的意向和还在面试的机会分别回答。确实有回复期限时再说明时间，没确定的结果就保留在相应阶段。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）选择机会时，你主要会考虑哪些因素？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以给自己最在意的两三项条件排个顺序。比如工作内容和城市偏好有冲突时，说明哪一项更重要、另一项能接受到什么程度。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）以前跟团队负责人有过不合拍的经历吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果有，可以讲一次具体分歧，双方当时各自担心什么，后来怎么调整沟通或分工。只说自己能确认的过程和结果。没有这类经历也可以直接说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）你了解这边的工作作息吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说自己目前了解到哪一步。对还没确认的部分，可以请对方介绍平时的协作时段和上线前后的安排，再对照自己的现实条件回答。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）城市呢？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先确认对方问的是现在所在的城市，还是希望工作的城市。谈工作地点时，再说明可接受范围、搬迁意愿和需要的准备时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）打算什么时候入职？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从真正能到岗的时间往回看，把交接、搬迁等必要安排算进去。能确认就给日期，还没定就说预计范围和下次可以确认的时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）你比较看重薪酬吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以说薪酬在自己择业条件里排在什么位置，再讲它和工作内容、成长空间之间怎么取舍。如果要继续谈待遇，先确认双方说的是固定部分还是总包。</p>

## 团队角色与项目难点

<details data-binding-status="pending_semantic_verification">
<summary>（15）你现在在团队中大概是什么角色？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一项日常交付说明自己的职责，讲清哪些决定能独立做，哪些要和负责人或上下游一起定。比起只报职级，这样更容易看出实际分工。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）以前的项目里，你自己遇到过什么难点？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一次自己真正处理过的问题，先说预期和实际表现差在哪里，再讲最难确认的原因是什么。可以用当时的失败用例或观测结果说明它影响了谁。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）最后是怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>接着刚才的例子说，哪条证据帮你排除了其他原因，最后改动了什么。再用相同条件回测，交代问题是否消失、还有哪些情况没覆盖。</p>

## 技术核对资料

- [NIST：完全随机实验设计](https://www.itl.nist.gov/div898/handbook/pri/section3/pri331.htm)
- [Google SRE：Canarying Releases](https://sre.google/workbook/canarying-releases/)
- [NIST SP 800-162：ABAC 定义](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
