## 实习经历与 Agent 自进化

这份字节跳动 Agent 开发实习一面记录发表于 2026 年 8 月，标题提到 29 届，未写具体面试日。前面 17 组问题从实习问到自进化、评测和 Go 重写，最后还有一道未编号的算法题。短答为编辑整理的练习思路，项目细节要用自己的经历回答。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请先做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从目前的学习方向说起，挑一段和 Agent 开发最相关的经历。讲清楚团队在解决什么问题、自己改了哪一步，再用一个能复现的现象说明这步改动有什么用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习情况怎么样？大一就可以实习了吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以按当时的年级、能到岗的时间和实际承担的任务来讲。如果还没正式实习，就说明项目是在什么环境做的。能否到岗还得看课程安排和岗位要求，单凭年级判断不了。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（3）你怎么理解 Agent 自进化？</summary>
</details>
<p>可以把一次失败变成下一版的改进依据。比如工具总选错，先把失败重放出来，再试着改工具说明，用没参与调优的任务检验有没有改善。候选要留版本，出现退化能退回去。候选只有在隔离评测达到质量和安全门禁后才允许发布，版本、改动及评测证据都要可追溯。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）自进化最后产出什么？按什么标准提取？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说清提取的是哪种内容。以可复用的经验为例，我会保留触发条件、有效操作和结果证据，写明什么情况下不能套用。只有一次偶然成功的做法，先留作候选。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）怎么评估提取出来的内容质量？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先回到原始记录，核对提取出的条件和结论有没有依据。再拿新任务对比使用和不使用这条经验的结果，还要放进相似但不适用的任务，看它会不会被误用。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（6）用于 Agent 自进化的数据从哪里来？</summary>
</details>
<p>可以从经过授权的失败记录、人工纠正和接管记录里找线索。比如用户反复重问，可能是答错了，也可能是需求变了，得结合当时的输入和执行过程核实。也可以用专家示范、经过校验的合成样本和历史任务回放补足不足的场景，但要标清来源并防止样本泄漏。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（7）怎么获得高质量数据？怎么判断质量？</summary>
</details>
<p>先按真实任务和失败类型分层取样，脱敏、去重，再请熟悉业务的人核准预期结果。抽一批重新执行，看看条件够不够复现、换个人判分是否一致。调优和最终测试还要隔开，近似样本也要一起分组。</p>

## 沙箱与评测体系

<details data-knowledge-key="agent-sandbox">
<summary>（8）为什么要把自进化放在沙箱里做？一定要用沙箱吗？</summary>
</details>
<p>只比较两段离线文本，未必需要运行新代码。一旦候选能改文件、跑命令或访问服务，就该限制它能碰到的数据和资源，先用副本试。沙箱里如果还带着生产凭据，隔离就可能失效。</p>

延伸阅读：[代码执行、浏览器与文件操作沙箱](../../../knowledge/llm/agent/agent-sandbox.md)

<details data-binding-status="pending_semantic_verification">
<summary>（9）提到沙箱快照和回滚，快照时机怎么选？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以在环境刚准备好、还没执行有风险的改动前留一份基线，长任务再在验收通过的节点留存。恢复时要对上输入、依赖和代码版本。文件快照撤不回已经发出去的请求，外部写入要另做隔离或补偿。快照还应记录依赖镜像、评测集版本及可控的随机种子，便于对照复现。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（10）沙箱安全吗？它是怎么做隔离的？</summary>
</details>
<p>以 Linux 容器为例，命名空间分开进程和挂载视图，资源配额限制消耗，再用系统调用过滤、文件权限和网络策略缩小可执行的动作。容器仍可能共享宿主内核，风险更高时可以增加虚拟机边界，并收紧共享目录。</p>

延伸阅读：[gVisor维护者：威胁模型与沙箱边界](https://gvisor.dev/docs/architecture_guide/intro/)

<details data-knowledge-key="agent-eval-framework">
<summary>（11）评测体系是怎么做的？</summary>
</details>
<p>先给每个任务规定初始状态、允许动作和成功条件。每次从同一份数据开始，记录工具调用，再独立读取最后的业务状态来判分。对结果不稳定的任务重复跑，按场景看失败集中在哪里。</p>

延伸阅读：[Anthropic Agent 评测：终态、轨迹与评分器](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

<details data-binding-status="pending_semantic_verification">
<summary>（12）你们现在的 Harness 层怎么构建？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认问的是哪一层。运行层接收任务，组织模型调用，检查工具权限并保存进度。评测层则准备可重置的环境，启动被测系统，收集轨迹和最终状态，再交给评分器。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（13）举个实际例子，怎么从头到尾改进评测？</summary>
</details>
<p>举个练习例子，查单时只检查工具是否返回，哪怕把已付款说成未付款也能过。改成对照订单核对付款状态，再查只读过程中有没有写操作。用同一批记录复测，确认正确回答通过，错误回答和写后回滚都被拦住。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（14）做这项 Harness 评测的目的是什么？</summary>
</details>
<p>要知道改了 Harness，任务是否真的更容易完成。可以固定模型、任务、工具环境和预算，只替换运行层，再比较动作和最终结果。评分器也得先用已知对错的记录校准。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（15）评测体系怎样用到真实业务场景里？</summary>
</details>
<p>从业务流程里选典型任务，把能访问的数据、预期结果和不允许的操作写进用例。像只读查单，既要查对订单，也得确认没有改动。遇到新的失败就脱敏复现，再纳入回归集。</p>

延伸阅读：[生产级 Agent 评估系统设计](../../../knowledge/llm/production/agent-eval-framework.md)

<details data-knowledge-key="agent-eval-framework">
<summary>（16）从哪些维度评测？评判标准是什么？</summary>
</details>
<p>结果看任务是否完成，过程看参数和权限是否符合要求，效率看耗时和成本。可核验的字段直接跟业务记录对照，开放回答先让人工按统一标准标一批做校准。越权要单列，平均分高也不能抵消。</p>

## Go 重写和算法

<details data-binding-status="pending_semantic_verification">
<summary>（17）为什么把 Hello Agent 的智能体架构用 Go 重写？选型时考虑了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果瓶颈是大量并发的工具请求，可以比较两版的并发控制、内存占用和部署成本。要在相同模型、请求负载和超时策略下测。若大头时间都花在等模型回复，换语言未必能明显缩短总耗时。替换前先用同一批业务任务建立行为兼容测试，逐模块迁移，避免为了性能改变原有语义。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）用 Go 重写时遇到了什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用自己实际排查过的问题回答。以流式调用为例，用户取消后，如果下游还在往没人读的通道里发数据，工作协程就可能一直等。可以把取消信号传到请求和通道操作，再检查取消后协程能不能退出。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（19）模块之间怎么依赖？各个模块怎么实现？</summary>
</details>
<p>可以沿一次工具调用讲。运行循环从状态里组装上下文，把模型提出的动作交给权限检查，再按注册表调用工具。执行结果按调用编号写回状态，下一轮读取结果，评测模块另外核对轨迹和终态。</p>

延伸阅读：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)

<details data-binding-status="pending_semantic_verification">
<summary>（20）给定只含 1 到 9 中可用数字的数组 A，用其中的数字组成严格小于 n 的最大数。A = {1, 2, 4, 9}，n = 2533，怎样得到 2499？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按样例数字可重复，先从高位尽量匹配 n。某位配不上，就在这位选小于它的最大数字，没有就退一位重试，整串相等也要从末位退。选小后余位填满最大数字，比如 25 开头改为 24，再填 99。同长度无解就试少一位，无正数可选时先约定返回值。</p>

## 按题号查阅的补充资料

第 16 题　[发布质量门禁与回归阻断](../../../knowledge/llm/production/agent-quality-gates.md)

第 17 题　[Go官方FAQ：goroutine与执行资源](https://go.dev/doc/faq#goroutines)
