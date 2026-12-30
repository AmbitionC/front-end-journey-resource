岗位为 Agent 运维实习，原文明确说明职责同时涉及开发与运维，本次主要围绕智能客服项目提问，没有记录运维知识题。面试具体日期未注明。

以下按原文保留 13 组问题。短答为编辑整理的备面思路，不是候选人的现场回答；原文没有证明项目已上线或有商家使用。第 6 题的“10 亿”属于面试设问，不代表经核实的用户量或既有容量。

<details data-knowledge-key="agent-resume-interview"><summary>（1）你目前人是在哪里？还没有实习过，对吧？</summary></details>
<p>只说明当前与实习安排有关的状态，并与简历和实际经历保持一致。没有实习经历就如实说明，再用自己确实完成的项目或练习展示能力，不补造经历。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（2）能说一下第一个基于 Workflow 跟 Agent 的智能客服系统，它系统的背景吗？</summary></details>
<p>先交代要解决的客服问题、实际使用者和原有处理方式，再解释自己负责的 Workflow 与 Agent 部分。背景、目标和已有结果都以真实项目为准，不能从“智能客服”推定已有商家使用或收益。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（3）项目背景听你讲过了，这些订单、数据集你从哪里来的？</summary></details>
<p>先区分订单和语料是公开数据、授权业务数据，还是自行构造的样例，再说明版本、取得方式、处理和使用范围。能跑通样例只证明相应测试条件下的功能，不能证明接触过真实商家订单或已经上线。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（4）是你一个人做的吗？目前已经上线了吗？还是只是搭建了一个 demo、一个系统？</summary></details>
<p>把个人完成的部分、团队或教程已有的部分分开，再明确项目处于 Demo、内部试用还是正式使用阶段。介绍自己能提供的代码、用例或验收记录；没有上线记录，就不把演示说成线上结果。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（5）它没有在真实的生产环境里面，商家没有用过，对吧？</summary></details>
<p>先核对并如实说明是否有真实商家使用、当前运行环境和可确认的结果。若只做过 Demo，就说明已验证的离线能力与尚未验证的生产条件，再给出后续验证计划。</p>

<details data-knowledge-key="agent-project-deployment"><summary>（6）你有考虑过这个 agent 结合生产环境该怎么用？10 亿电商客户里有用淘宝、拼多多、抖音、京东的，都在单个平台里，你怎么在多渠道平台里实现这个功能？考虑过这个点吗？</summary></details>
<p>先确认各渠道允许接入的接口和数据范围，用受控适配层对齐租户、用户、订单和会话标识，再复用公共客服流程。检索和工具调用都按当前身份校验权限，外部写操作要做幂等与结果核对，并保留转人工出口。先在获准的少量渠道与用户中验证任务成功、延迟和失败恢复，不能把题设规模当作已有容量。</p>

<details data-knowledge-key="rag-hybrid-search"><summary>（7）RAG 里面为什么要使用混合检索和重排序？</summary></details>
<p>关键词检索补充订单号、错误码等精确词项，向量检索补充同义表达；混合检索先扩大相关证据进入候选集的机会。再由重排序细看查询与候选的相关性，把更合适的证据放前面；它无法找回根本没召回的文档，收益需在同一评测集上与单路方案比较。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（8）你这里面的 Workflow 跟 Agent 是怎么区分分工的？</summary></details>
<p>Workflow 固定可枚举的步骤、校验、审批和恢复路径，Agent 在受限节点里处理意图识别、开放文本理解等语义判断。Agent 的结构化输出还要经过规则、参数和权限校验，外部动作及结果核对由受控步骤执行；若规则已足够完整，就不必加入 Agent。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（9）你最快到岗时间是什么时候？能实习多久？</summary></details>
<p>按实际学校安排、当前工作与交接约束，给出能确认的最早到岗时间和可持续实习时长。尚未确定的事项直接说明待核对，不为了匹配岗位承诺无法履行的时间。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（10）你之前有了解过我们公司，还有目前这个岗位具体的职责吗？</summary></details>
<p>先说明已从可靠公开信息或沟通中确认的公司业务与岗位任务，再指出仍需了解的职责边界。这个岗位包含开发和运维工作，可以继续确认两类任务的比例、交付目标和支持方式；不要替公司补造具体技术栈或业务系统。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（11）你个人后续的职业发展规划，你怎么考虑的？</summary></details>
<p>把希望承担的工作、已有相关经历和下一步学习目标连起来说明，再解释这一岗位为什么符合当前方向。职业规划可以保留调整空间，但要区分已做过的事和未来计划。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（12）你是哪边人、老家在哪里？为什么来杭州这个城市？</summary></details>
<p>只回答自己愿意提供且与工作安排有关的信息，说明选择城市时真实考虑的因素和现实约束。无需提供无关的精确住址或家庭细节，也不要套用别人留在杭州的理由。</p>

<details data-knowledge-key="agent-resume-interview"><summary>（13）其他有什么想了解的公司，包括目前这个岗位？</summary></details>
<p>围绕尚不清楚的工作目标提问，例如入职初期要交付什么、开发与运维怎样分工、新人怎样获得反馈。再确认后续流程和需要准备的材料，让反问帮助自己判断岗位是否合适。</p>
