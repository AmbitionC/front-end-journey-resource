问题选自作者自述的字节暑期 Agent 开发一面记录。以下短答用于备面讲解，不代表作者当场作答；页面发表于北京时间2026-04-17，面试绝对日期与具体部门未披露。仅选录可明确讲解的三个文字问题，不补写 OpenClaw 内部实现，也不把原帖提到的 Claude Code“三层记忆”当成已核实产品架构。

<details data-binding-status="pending_semantic_verification">
<summary>（1）深挖项目：具体实现细节与整个流程的设计。</summary>
<p>关联知识点待核实。</p>
</details>

<p>从实际请求入口讲到状态、工具选择、执行和结果验收；展示本人真实代码和测试，明确已实现与未实现范围。</p>

<details data-knowledge-key="ai-observability">
<summary>（2）复盘实习项目的不足时，怎样用失败样例与指标确定优化点？</summary>
</details>

先用真实失败样例和同负载指标说明问题，再拆开排队、检索、模型、工具与重试耗时，选择一个主要变量改动。比较质量、失败率、延迟和成本，保留回滚条件；只讲自己能提供证据的改进，不能编造项目规模、优化比例或线上结果。

<details data-knowledge-key="prompt-testing-debugging">
<summary>（3）模型输出不符合指令时，怎样定位原因并验证改进？</summary>
</details>

保存脱敏输入、实际组装的指令与版本、工具结果和原始输出，先区分指令缺失或冲突、上下文缺失、格式错误与事实错误。例如一个教学假设：要求只输出含 status 的 JSON，实际却带 Markdown 围栏；可用解析与字段校验复现，若发现格式要求冲突再消除冲突，修订后用原失败样例和未参与调试的样例回归。这不是原作者的实际案例，一次回答变好也不等于稳定解决。

<details data-binding-status="pending_semantic_verification">
<summary>（4）有没有接触什么前沿的 Agent？</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文提到 OpenClaw，但候选人说底层逻辑还没看。备考时说明真实阅读或实践范围，用官方版本和具体机制举证，不把列出名称当成理解。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）Claude Code 的 memory 三层逻辑设计，为什么这样设计？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先澄清“三层”指具体版本、项目层级还是不同记忆机制。区分持久说明、会话上下文与按需加载的记忆资源，解释范围、优先级、容量和访问边界；未经实际版本证据不固定声称三层名称。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）有没有用过 AI 编程工具？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按真实工具与实际任务说明生成、审查、执行测试和调试如何配合；区分AI提议与本人验证。</p>

<details data-knowledge-key="llm-long-context">
<summary>（7）Cursor 长上下文出现性能下降时，怎样验证原因并处理？</summary>
</details>

先固定工具与模型版本及任务，比较输入规模、模型首 Token 延迟（从发送模型请求到收到首个输出 Token）、总耗时和结果质量，区分上下文增大、工具等待与其他瓶颈。确认上下文是主因后，按当前目标保留必要代码、约束和证据，裁剪无关历史，摘要保留来源和未完事项，再检查正确性是否退化；不凭一次体验推断 Cursor 的固定内部架构或通用长度阈值。
