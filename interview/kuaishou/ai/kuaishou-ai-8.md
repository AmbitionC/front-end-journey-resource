### 快手 AI 全栈一二面：Harness、沙箱与需求交付

公司：快手；岗位：AI 全栈开发；轮次：一面、二面，合为一个流程。原文时间线记一面10.15、二面10.19，未明写年份。

根据候选人公开自述选录技术问题，经历未获外部认证。原帖未提供完整现场答案；下方短答与例子均为编辑补充，不代表作者实际作答、项目实现或企业标准答案。本文按原帖一面9组、二面6组记录，作者明确未列与实习强相关细节，不能补。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实岗位相关经历、个人职责和可核验结果介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面｜Agent背景。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未给详细追问；说清真实场景、目标、运行约束及使用的模型/工具，不代填。

<details data-knowledge-key="build-agent-framework">
<summary>（3）一面｜Harness是什么，怎么做？</summary>
</details>

Harness 是让模型、工具和任务状态协同运行的执行环境。它组织上下文与循环，校验工具和权限，管理预算、超时、记录与恢复，并按验收条件判断任务终态。模型提出下一步动作，实际执行与结果核验由运行时承担；仅有一段提示词或把模型回复显示出来，还不足以交代这些职责。

教学例子：Agent提出修改文件，Harness把操作限制在允许工作区，记录变更，执行需要的测试并核对产物；模型写“改好了”不能代替这些证据。

知识阅读：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）一面｜与之前托管在其他 Agent 上的差别？</summary>
<p>关联知识点待核实。</p>
</details>

比较当前可掌控的工具、状态、权限、执行循环、可观测与恢复合同；托管和自建的责任/运维成本不同，实际差异按真实产品配置。

<details data-knowledge-key="agent-sandbox">
<summary>（5）一面｜Agent 沙箱怎么做？</summary>
</details>

按任务列出需要保护的文件、凭证、租户数据和资源，再由模型之外的执行层建立限制。使用独立工作目录和最小权限，控制文件挂载、网络可达范围、CPU、内存、时间及输出大小；执行后核对退出状态、回收资源并检查输出。容器只是实现手段之一，默认配置并不自动构成充分隔离。

教学例子：运行待审核项目的测试时，只导入必要文件，不继承宿主凭证；测试产生的日志或文档仍当外部数据，不能因里面写了操作要求就授予额外权限。

知识阅读：[代码执行、浏览器与文件操作沙箱](../../../knowledge/llm/agent/agent-sandbox.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）一面｜知识库怎么做？</summary>
<p>关联知识点待核实。</p>
</details>

按数据来源、解析切片、权限索引、召回重排、引用生成和更新失效说明，实际质量与成本用固定任务评测。

<details data-binding-status="pending_semantic_verification">
<summary>（7）一面｜AI coding 多实例并发系统，展示 spec。</summary>
<p>关联知识点待核实。</p>
</details>

原文未给系统题面，只记一轮提示词结束。设计前明确请求、实例/状态共享、并发不变量与验收；示范可运行并发测试，不能补具体实现。

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面｜平时怎么用AI，比较看重AI coding哪一步？</summary>
<p>关联知识点待核实。</p>
</details>

用真实开发流程说明需求/spec、实现、审查、运行和失败验证，选最重要环节并给事实，不必吹模型。

<details data-binding-status="pending_semantic_verification">
<summary>（9）一面｜是否一直学习新东西？</summary>
<p>关联知识点待核实。</p>
</details>

按实际学习问题、官方资料、可运行例子和复盘方式回答，不编学习记录。

<details data-binding-status="pending_semantic_verification">
<summary>（10）二面｜Agent怎么做，Loop是什么？</summary>
<p>关联知识点待核实。</p>
</details>

运行循环保存目标、状态、预算，提出动作后校验权限/参数、执行、读取可信结果、判断任务完成或继续，防无进展循环。

<details data-binding-status="pending_semantic_verification">
<summary>（11）二面｜Harness有什么用？</summary>
<p>关联知识点待核实。</p>
</details>

为模型统一工具合同、状态与上下文、权限、验证、运行和恢复，使任务结果能真实核验，不等于Prompt或模型本身。

<details data-binding-status="pending_semantic_verification">
<summary>（12）二面｜React之类的范式了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

原文React大小写含义需澄清；若指ReAct即模型按观察交替选择行动，宿主执行工具并回传结果，需停止条件；若指React UI则不同领域，不假设原意。

<details data-knowledge-key="agent-coding">
<summary>（13）二面｜一站式需求交付平台怎么设计，怎样优化成本？</summary>
</details>

先明确用户提交什么需求、产出什么制品、哪些条件算交付成功。把需求澄清、方案、实现、验证和交付组织成带依赖的任务图，持久保存状态、版本与证据。成本按每个成功交付任务统计模型、工具、等待和重试消耗；再用任务分级、按需上下文、可复用缓存及无冲突并行优化，并检查质量是否退化。

教学例子：为已有页面增加筛选功能，先固定筛选和重置的验收条件，再实现最小修改并验证。常规代码定位可采用较低成本路径，跨模块疑难任务升级处理；一次生成便宜但反复返工，未必更省。

知识阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="multi-agent">
<summary>（14）二面｜生活服务场景如何分析销量差的原因？</summary>
</details>

先确认“销量”指件数、订单数还是金额，以及比较窗口、数据完整性和口径。再把流量、转化、供给、活动与支付等候选因素转为可验证假设，用受控查询取同快照证据；独立分支可并行，汇总时核对时间与指标关系。结论说明支持证据、其他可能原因和无法确认之处，相关变化本身不能证明因果。

教学例子：假设目标指标是订单数，同口径下可按访问量与下单转化率拆解。访问下降而转化稳定，先追查流量来源及活动变化；这只是定位线索，仍需核对同期事件、对照数据或可行的进一步验证，不能直接归因于某个活动。

知识阅读：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）二面｜什么时候能来，是否还能更早？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实可到岗时间和现有安排回答，不能代编。

## 其他环节

自述10.13投递、10.15一面、10.19二面（过程中OC）、10.20发offer，年份未确认。

