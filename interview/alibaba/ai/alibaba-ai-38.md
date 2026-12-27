## 面试记录与题序

淘天 Agent 优化实习二面。原记录第 1 组是自我介绍，第 2 组连续追问项目一，对应页面第 2 至 11 题。原第 3 至 5 组依次是项目二、算法与应用的区别和购物场景，对应第 12 至 14 题。反问和后续单列。短答为编辑整理的练习思路，记录没有给出三个意图的名称、项目指标或个人分工。

## 自我介绍

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先用一句话说清自己的方向，再选一个和岗位相关的项目，讲它解决了什么问题、哪一块由我负责。最后挑一个能拿出证据的技术取舍，方便接着聊。</p>

## 项目一的连续追问

<details data-knowledge-key="agent-project-evaluation">
<summary>（2）项目具体怎么做的？数据是什么样的？现在准确度在什么水平？</summary>
</details>
<p>可以拿一条真实样本从输入讲到标注、预测和下游处理。报准确率时要说清评测集从哪里来、有多少样本、和哪个版本比。类别不均衡时还得逐类看召回和混淆，避免总分很高，小类却几乎都分错了。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（3）有没有考虑过用 Agent 来做？</summary>
</details>
<p>关键看系统需不需要根据中间结果再决定下一步。如果输入足够、只要选出一个意图，先比较规则和分类模型就行。需要追问、查资料或根据结果换工具时，才值得评估 Agent 能带来多少收益。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）你怎么和团队讨论的？这个模块完全由你一个人负责吗？结果怎么定的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会选一次真实的方案讨论，讲当时有哪些分歧、拿什么证据比较、最后由谁决定。然后分清我负责的实现、同事配合的部分和最后验收的标准，没独立负责的部分不算到自己头上。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（5）如果用 Agent 的方式重新做这个项目，你会怎么考虑？</summary>
</details>
<p>输入校验和下游权限检查可以固定下来，信息不全时让 Agent 选择追问或查证。比如两个意图都说得通，就只问能区分它们的那个条件。再限制调用次数，用同一批样本和旧流程比识别效果、延迟和成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）上下游分别是什么情况？你和他们交流过吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从上游交给我哪些字段、哪些经常缺失讲起，再说下游怎样使用分类结果、分错会造成什么影响。亲自沟通过的部分可以举一处接口或规则的调整，只从文档得知的部分就说明来源。</p>

<details data-knowledge-key="prompt-few-shot">
<summary>（7）你的 Prompt 是怎么写的？具体展开说说。</summary>
</details>
<p>提示词开头先说要判断用户想做什么，再列出每类意图的适用条件和反例。用户原话单独放，输出要求给出标签和对应的证据片段，证据不足就标明需要澄清。最后由程序核对标签是否合法、片段能否在原文里找到。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（8）这个项目里的意图识别，你怎么理解？</summary>
</details>
<p>我理解它要判断用户想完成什么，再决定下一步走哪条流程。比如“查退款进度”和“申请退款”都提到退款，前者是查询，后者可能改变订单状态。没分清时先问明白，识别出意图也还得单独检查操作权限。</p>

<details data-knowledge-key="prompt-few-shot">
<summary>（9）Few-shot 的示例具体怎么考虑？</summary>
</details>
<p>典型例子能说明每类怎么判，边界例子能让模型看出只差一个条件时为什么要换标签。我会用独立样本比较零示例和几种选例组合，看混淆有没有减少、输入成本增加多少。示例库要排除测试样本和近重复内容。同一组示例交换顺序也可能改变模型输出，可以固定测试样本再对比，而不是只增减示例数。</p>

<details data-knowledge-key="llm-user-feedback">
<summary>（10）看过用户反馈数据吗？说说你的想法。</summary>
</details>
<p>我会先交代自己实际接触过哪些反馈。比如用户反复改写问题，可能是意图分错，也可能只是补信息。我会结合当时的对话和处理结果复核，把确认过的错误加入回归集，不能直接把点踩当正确标签。离线回归通过后再小范围上线观察同类反馈，确认没有把问题转移给其它类别。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（11）三种意图是怎么定下来的？</summary>
</details>
<p>三类的依据要从真实样本和后续业务动作里找。可以先给每类写好定义和正反例，让不同的人独立标一批，再回看分歧，只有参数不同的尽量归到同一类。要解释为什么恰好是三类，得拿实际标签表和混淆样本来说明。</p>

## 项目二与算法方向

<details data-binding-status="pending_semantic_verification">
<summary>（12）项目二里，你刚进来就做了这么多工作吗？两个项目的时间怎么安排的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按时间线标出接手时已有的成果、自己后来完成的部分和两个项目重叠的阶段。重叠时讲清当时优先做哪件事、另一件如何推进，用真实交付节点说明投入。</p>

<details data-knowledge-key="agent-skill-map">
<summary>（13）看你的简历主要是算法方向，怎么看算法和 Agent 应用的区别？</summary>
</details>
<p>以意图识别为例，算法侧要解决数据怎么标、哪些类别容易错、模型怎么改。做成 Agent 应用还要决定识别不准时怎么问、能调哪些工具、调用失败怎么恢复。两边都需要评测，应用端还得看用户的任务最后有没有办成。</p>

## 购物 Agent 设计

<details data-knowledge-key="agent-interview-system-design">
<summary>（14）用五分钟想一想，怎么设计一个帮用户购物的 Agent？编排方式自定。</summary>
</details>
<p>先问清预算、硬性要求和授权范围，是帮忙比价，还是也要下单。用工具查价格、库存和配送条件，按要求筛选并解释取舍。下单前重新核对商品、数量和总价，用户确认后用唯一业务请求号提交，价格变了就重新确认；超时先查原订单，只有接口支持幂等时才用同一请求号重试，不新建重复订单。最后看推荐是否满足条件，有没有误下单。</p>

## 反问与后续

原第 6 组是候选人反问。话题从团队怎么看 AI 缩小到写代码时是否使用 AI，得到的答复是没有统一要求，由个人选择。接着问实习生的角色和具体工作。按当时的答复，团队建设 AI 技术已有约三年。对方举了意图识别的例子，提到商家对话的意图可能更复杂，实习生会有人指导。

原第 7 组记的是后续安排。一面、二面的情况会一并考虑，通过后才会有下一轮面试官联系。

记录者另在末尾写到，自己觉得这次比一面发挥得好，次日得知未通过。
