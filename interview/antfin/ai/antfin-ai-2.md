## 面试记录与题序

一面是 Code Agent 代码生成方向，原 1 至 6 对应页面第 1 至 6 题。二面是 Agent 应用开发方向，原 1 对应第 7 题，原 2 拆成第 8、9 题，原 3 至 13 对应第 10 至 20 题。短答是编辑整理的练习思路，项目、开源经历和个人选择都要按本人情况说明。

## 一面 · Code Agent 代码生成

<details data-knowledge-key="agent-coding">
<summary>（1）工程级 Code Agent 处理项目上下文、生成代码时，核心挑战有哪些？</summary>
</details>
<p>仓库大时，最容易漏掉调用方和隐含约定。比如给一个函数加参数，除了改定义，还得查谁在调用、接口有没有兼容要求。改完要看实际差异和相关测试，防止局部能跑却破坏了别的模块。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="build-agent-framework">
<summary>（2）当前主流 Agent 框架在技术上有哪些关键改进方向？</summary>
</details>
<p>我会看长任务能否中断后继续，工具失败能否追到具体步骤，执行权限能否由程序单独检查。比如恢复一次写操作前，要先查上次有没有生效，再决定能不能重试。比较具体框架时，还得看对应版本支持到哪一步。</p>

<details data-knowledge-key="agent-quality-gates">
<summary>（3）怎么系统地保证 AI 生成代码的质量、安全性和可控性？</summary>
</details>
<p>先把可写目录和能执行的命令限制在任务范围内，测试环境不给生产凭据。改动按小块审查，跑类型检查、测试和依赖扫描。涉及权限或资金的变更要有人复核，检查结果要能追到被审查的那一版代码。</p>

<details data-knowledge-key="agent-coding">
<summary>（4）怎么验证 AI 生成的代码是否正确？</summary>
</details>
<p>先从需求写出预期结果，再找一个改动前会失败的例子。比如修分页时，末页要停住，倒数第二页还得能前进，只有一页也不能越界。可以先用模拟接口核对请求参数，再在测试环境里联调关键路径。纯逻辑可用单元或属性测试，模块间用契约及集成测试，关键用户路径再做端到端验证；权限、并发和回滚等失败条件也要覆盖。</p>

<details data-knowledge-key="agent-quality-gates">
<summary>（5）AI 生成的代码可以直接上线吗？还要经过哪些校验和治理环节？</summary>
</details>
<p>生成完还不能直接上线。先确认需求验收、评审和安全检查都对应这次要发的版本，改过代码就重做受影响的检查。高风险变更要额外审批，先小范围放量，盯住错误率和业务指标，异常时能停下并按预案恢复。有数据库迁移或依赖变化时，还要检查迁移兼容性及依赖许可证、安全风险，再判断是否具备回滚条件。</p>

<details data-knowledge-key="agent-coding">
<summary>（6）代码生成在哪些场景更有价值？应用边界在哪里？</summary>
</details>
<p>接口明确、容易验证的活最适合先试，比如按已有规范补测试、批量改调用点。要是计费规则还没说清，生成得再快也没法验收，我会先让它找出受影响的代码，再由业务方确认规则。省没省时间要把审查和返工也算进去。</p>

## 二面 · Agent 应用开发

<details data-binding-status="pending_semantic_verification">
<summary>（7）2026 年的 Agent 应用开发跟往年相比，技术范式和落地模式有哪些显著变化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑同一类任务的两个版本来比。比如早期只给处理建议，后来能按回执选择工具，执行到高风险步骤时交给人确认。还得比较实际完成率、出错后的恢复成本和人工介入次数，单个项目的变化只能说明这个案例。</p>

<details data-knowledge-key="agent-architecture">
<summary>（8）你现在参与的 Agent 应用开发项目采用哪种架构？</summary>
</details>
<p>我会沿着一条真实请求讲清谁在决定下一步。步骤由代码预先排好，模型只做分类或抽取，就按工作流讲。如果模型会看工具结果再选动作，还要说清状态存在哪、谁检查权限、什么条件下结束。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）你接触过 HANAS 这类新兴模式吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先请对方确认 HANAS 的全称，或者举个它解决的问题。确定说的是同一个概念后，再区分自己读过资料、做过试验还是实际用过，没接触过就直说。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（10）采用渐进式披露后还需要 RAG 吗？两者是什么关系？</summary>
</details>
<p>渐进式披露决定什么时候把说明和资源读进来，RAG 负责按问题找证据再据此作答。比如先按需读报销步骤，再检索员工所在地区的最新标准，两者可以配合。资料少、位置固定，能直接读到完整依据时，就未必需要单独的检索流程。</p>

延伸阅读：[Agent Skill 设计](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-knowledge-key="agent-resume-interview">
<summary>（11）你开发的 Agent 应用解决了哪些传统方式难以处理的核心问题？</summary>
</details>
<p>我会先挑一个旧方案确实处理不了的请求，讲清卡在哪一步。比如条件缺失时固定脚本会停住，Agent 可以先追问再选工具。要拿同一批请求比较完成率、误操作和人工耗时，才能说清哪一部分真有改善。</p>

<details data-knowledge-key="agent-open-source-contribution">
<summary>（12）介绍一下你在 GitHub 上参与贡献的开源项目。你具体承担了哪些工作？</summary>
</details>
<p>先说项目解决什么问题，再拿一次能查到的贡献讲清自己的责任。比如是复现缺陷、补测试还是改实现，评审后又改了什么。提交了补丁、补丁被合并和长期负责维护要分开讲。</p>

<details data-knowledge-key="agent-open-source-contribution">
<summary>（13）你当初是怎么参与到这个开源项目中的？</summary>
</details>
<p>从第一次和社区产生联系的事情讲起。比如自己使用时碰到问题，查过已有讨论，给出最小复现，再跟维护者确认修复范围。实际只做过复现或文档，也可以具体说清帮忙解决了哪一步。</p>

<details data-knowledge-key="context-engineering">
<summary>（14）做 Agent 开发时，上下文工程最关键的工作是什么？</summary>
</details>
<p>关键是让模型做这一步决定时能看到足够、可信的信息。比如改一个接口，先给当前签名、调用方、限制条件和最新报错，过期日志可以先拿掉。压缩以后要拿失败样例重试，看关键约束有没有丢。读取前还要检查信息来源、访问权限和版本，外部不可信正文不能替换系统指令。</p>

延伸阅读：[上下文工程](../../../knowledge/llm/agent/context-engineering.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）你了解 Cloud、Open Cloud 这类 Agent 框架吗？它们的核心实现逻辑是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先对齐这两个名字指向的项目和版本。确认后可以跟一遍真实调用，看请求从哪进、谁选择工具、结果怎样回来、循环何时停止。名字还没对上之前，只能讲这套分析方法。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（16）你做 Agent 应用时遇到过最棘手的技术难题是什么？</summary>
</details>
<p>我会选一次自己亲手排查过的失败，说清当时输入是什么、预期哪一步成功、实际停在哪里。再讲它为什么难复现或难判断，影响能确认到哪一步。只在离线评测出现过，就把这个范围说清楚。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（17）这些难题是怎么定位和解决的？留下了哪些可复用的经验或工具？</summary>
</details>
<p>先重放一次失败请求，找出最早偏离预期的步骤。比如固定检索结果后再跑生成，就能缩小排查范围。用同一条样例对比修复前后，再说明哪些检查已经变成回归用例或告警，哪些还只是计划。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（18）后续的职业规划里，你更倾向什么岗位和业务方向？</summary>
</details>
<p>我会先说明自己最想负责哪类任务、希望服务哪类用户，再拿一段真实经历解释这个偏好。接着说下一步想补什么能力，以及这个岗位的哪些工作能让我练到它。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）你在校的学业水平怎么样？身边同学的求职和学习情况如何？</summary>
<p>关联知识点待核实。</p>
</details>
<p>自己的情况可以用能核对的课程表现或排名说明，记不清名次就说清掌握哪些信息。同学的情况只讲平常直接了解到的现象，别把几个人的情况说成整个年级的水平，也不用透露个人去向。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（20）你更倾向在哪个城市工作？为什么？</summary>
</details>
<p>我会直接说首选地点，再解释工作机会、生活成本或家庭安排里哪一项最影响选择。如果地点可以商量，就说明哪些条件满足时愿意考虑别的城市。</p>
