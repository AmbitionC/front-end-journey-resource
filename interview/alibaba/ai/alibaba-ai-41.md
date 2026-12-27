## 面试记录与题序

阿里国际大模型应用开发一面。原第 1 项只记了实习经历受到追问，具体问题没有留下。下面从原第 2 项开始，按顺序排成第 1 至 15 题，同一项里的追问放在一起。短答和示例均由编辑整理，供练习参考。

## 项目里的执行与恢复

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目中，Agent 执行一个“进程”有哪几种方式？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想先确认“进程”是指系统进程，还是一次任务流程？如果是前者，可以由受限的执行器启动子进程，或者交给隔离的工作进程处理。如果说的是任务流程，我会按是否需要立即拿到结果，区分同步执行和异步提交。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）拿项目里的具体例子说，可能出现什么回答？为什么？会调用什么工具，返回什么信息，代表什么？Agent 怎么自己判断出了问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>举个查订单的例子，如果回答“没有订单”，可能是把查询失败当成了空结果。我会查订单工具的状态码和结果列表，超时表示没拿到结论，只有查询成功、范围正确且列表为空，才支持“这个范围内没查到”。Agent 可以用这几个条件检查回答是否成立。</p>

<details data-knowledge-key="agent-run-loop">
<summary>（3）Agent 执行完一步，问题仍没解决怎么办？</summary>
</details>
<p>关键是拿这一步的实际结果对照任务的完成条件。缺信息就补查，临时故障可以有限重试，有写入但结果不明时先查是否已生效。连续几步没有可验证的业务进展，或预算用完，就停下来说明卡在哪里。</p>

<details data-knowledge-key="mcp-protocol">
<summary>（4）复杂场景下，MCP 协议应该怎么设计？</summary>
</details>
<p>先确认双方支持的协议版本，再把可读资料和可执行操作分开，给工具约定参数、返回结构和错误含义。能发现工具不等于有权调用，服务端还要按身份和资源校验。涉及写入时，我会加上请求号和结果查询，避免超时后重复执行。</p>

## 检索、上下文与记忆

<details data-knowledge-key="vector-db-selection">
<summary>（5）RAG 面对不同体量的知识库，该怎么处理和选型？</summary>
</details>
<p>选型要看切块后的向量数量、更新频率、权限过滤和查询并发。小库先用精确检索做基线，单机延迟或容量吃紧再比较近似索引和分区。用同一批带权限的查询测召回、尾延迟和成本，还要检查删掉的文档会不会再被搜到。</p>

<details data-knowledge-key="context-engineering">
<summary>（6）上下文窗口怎么设计？如何节省 token，又怎么评测设计质量？</summary>
</details>
<p>我会先给输出留空间，再放任务约束、当前状态和必要的证据。重复内容去掉，长工具结果先放摘要和出处，精确数字用到时再读原文。让新旧方案跑同一批任务，既看省了多少 token，也查成功率、漏掉的约束和引用错误。压缩时仍要保留工具调用与结果的配对关系，尤其不能省掉否定约束和未完成的任务。</p>

<details data-knowledge-key="agent-planning">
<summary>（7）Agent 在流程里执行一步，又产生了新问题，怎么处理？</summary>
</details>
<p>新问题可能是缺了一步准备工作，也可能是刚才的操作带来了副作用。缺前置条件就补一步，只重排受影响的部分。已经写出去的结果先核对，确需补偿时检查权限，超出原目标的新需求先确认。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（8）Agent 的短期记忆怎么转成长期记忆？</summary>
</details>
<p>短期消息里，只有允许保存、以后还有用的事实才适合留下。“这次用英文”只管当前任务。我会给候选事实附上主体、时间、范围和出处，再和旧记忆比对，能去重的合并，冲突不明的先不覆盖。长期记忆真正使用时还要按任务相关性、权限和时效回读；写入成功不等于后续检索正确。</p>

## OpenClaw、Skill 与评测

<details data-binding-status="pending_semantic_verification">
<summary>（9）对 OpenClaw 和“龙虾”了解吗？说说你的理解。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想先确认“龙虾”在这里指什么。OpenClaw 可以把对话请求交给 Agent，让它按需使用工具。以记忆为例，工作区的文件能保存长期事实，下一次回答能否用上，还要看系统是否检索并读到了那段内容。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（10）如果用 OpenClaw 设计项目，可以改什么、增加什么？有必要吗？</summary>
</details>
<p>值不值得改，要从现有方案哪一步反复出错或费时说起。比如资料总找错，可以试加带权限过滤的检索，再和旧流程比较正确率、耗时和维护成本。原有能力已经够用，就先不加。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（11）Skill、MCP 和 Tools 概念上怎么区分？实际使用有什么不同？</summary>
</details>
<p>Skill 说明一类任务怎么做，工具执行具体操作，MCP 约定应用怎么发现和调用外部能力。比如 Skill 要求先查库存再报价，查库存可以用本地工具，也可以接入 MCP 服务。写进 Skill 的步骤不会自动带来操作权限。</p>

<details data-knowledge-key="agent-feedback-loop">
<summary>（12）Skill 和 Harness 的自我迭代，本质上在做什么？</summary>
</details>
<p>核心是把失败轨迹变成能重放的案例，用反馈筛选改法。步骤写得不清楚就改 Skill，工具调度、状态恢复或验收有漏洞就改运行框架。再用没参与修改的任务做回归，检查旧能力有没有退化，这个过程可以不动模型权重。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（13）大模型怎么判断一个 Skill 好不好？Skill 该怎么评测？</summary>
</details>
<p>我会给模型明确的任务要求和可核对的结果，让它指出哪条标准没满足。评测时用该触发和不该触发的样本测漏选、误选，再对比不用、用旧版和用新版时的任务成功率与成本。能用测试验证的就跑测试，主观评分要和人工判断对照。</p>

<details data-knowledge-key="agent-evaluation">
<summary>（14）Agent 评测需要哪些测试集，评哪些指标？</summary>
</details>
<p>我会准备常见任务、历史失败、信息不足、权限拒绝和工具超时几组用例，给每条写清初始状态、成功条件和禁止动作。留一批样本不参与调试，重复运行后分组看完成率、违规率、故障恢复率、延迟和成本。结果要查环境里实际发生了什么。测试集还应专门覆盖提示注入与工具参数、调用后置条件等安全边界，不能只看最后一段文本。</p>

## 手写题

<details data-knowledge-key="algorithm-hash">
<summary>（15）手写字母异位词分组。</summary>
</details>
<p>把每个字符串的字符排序后当作哈希表的键，原字符串追加到对应的列表。两个串只有每种字符的次数都一样，排好后才会相同，空串和重复输入也能保留。时间主要花在逐串排序上，确认全是小写英文字母时，还可以用 26 个计数作键。设有 N 个字符串、总长度 T、最长长度 L，在平均哈希模型下排序方案时间上界 O(N + T log(L+1))，额外空间 O(N + T)。</p>
