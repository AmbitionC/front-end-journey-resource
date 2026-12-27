## 面试记录与题序

字节跳动 AI 全栈开发一面，约 1 小时 10 分钟。记录发表于 2026 年 8 月，没有给出面试日期。记录者在标题中说一面已过，正文注明只列出大部分问题，顺序不确定。下面按记录中的位置排列，题后的练习思路由编辑整理，提到当时的回答时会另作说明。

## 实习时间和项目

<details data-binding-status="pending_semantic_verification">
<summary>（1）现在大二，能实习多长时间？怎么平衡学校的事情？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先按课表和考试时间算出能连续实习的时段，再说明每周哪些天能到岗。学校有必须参加的活动时，提前和团队协调，把交付日期和需要交接的工作说清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）说说这个 Agent 项目是怎么开发的。</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录者当时从前端对话讲到后端执行，用 EventSource 接收服务端推送。按这个例子，用户可以先提交任务，页面再按任务编号订阅 SSE 事件。后端逐步推送进度和结果，前端收到明确的完成事件才结束展示，断线时还要核对任务状态。SSE 单向推送与前端普通请求分开；重连需要可重放事件合同，长连接还要处理心跳、取消和代理缓冲，并在任务结束后回收资源。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目里的 RAG 怎么存储和召回？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把原文、片段位置、版本和访问范围一起保存，再为切好的片段建检索索引。收到问题后，先限定能看的文档，再用关键词或向量找候选。把最相关的原文交给模型，最后检查回答能不能指回这些片段。记录向量模型与索引版本，混合召回后可融合重排；用真实查询对照 Top-K 命中与最终引用质量，不能只说明用了向量库。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）项目里的 OCR 怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录者说用了模型接口，还顺带讲了语音识别。以图片识别为例，先校验文件和访问权限，把图片送去识别，结果按页或区域对应回原图。金额、编号这类看错一个字就会出问题的字段，要能回看原图核对。若输入为音频，ASR 结果可以带时间戳；限制上传尺寸、类型和保留期，低置信片段需人工核对或降级。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）项目里的 UUID 怎么实现？它标记的是哪个维度？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这次回答提到的是会话 ID，同一用户开两段对话，要能分开查历史。生成时可以在服务端调用标准库生成随机 UUID，入库时再用唯一约束处理冲突。读会话时还要查用户归属，知道编号也不能直接访问。主体 user ID、会话 session ID、单次运行 run ID 与工具调用 ID 职责不同；UUID 不提供事件顺序或访问权限，排序还需序号或版本。</p>

## Agent 分工和数据流

<details data-binding-status="pending_semantic_verification">
<summary>（6）项目用了多模块 Agent，为什么没用多 Agent 来做？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这份记录提到，试过多 Agent 后，协商花的时间太长。要是几个模块一直共用同一份进度，一个流程直接传状态就能减少往返。只有分支确实需要独立探索或隔离权限时，我才会再比较拆开后的效果、耗时和成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）没用 Spring AI 等 Agent 框架，Agent 之间怎么传数据？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说清这里指的是同一流程的模块，还是独立执行的 Agent。模块之间可以约定结构化的输入输出，把会话编号、任务进度和结果引用交给下一步。跨进程传递时再加消息编号和版本，拦住重发和迟到的旧结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）项目里的流程都交给 AI 完成吗？哪些部分是自己实现的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录者说项目走的是工作流。拿这样的设计举例，程序可以规定先读哪些数据、何时调用模型、什么结果才允许进入下一步。模型做内容理解和生成，代码负责权限、参数检查、状态更新和失败处理。具体哪些是自己写的，要对照实际改动来讲。循环的预算、重试、外部写入和最终验收也应由代码控制，而不是把模型说完成直接当作业务成功。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）回复是作为一个整体发给前端的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里说是分阶段流式返回。比如进度事件更新状态，文本增量拼到当前回复上，最后再用结束事件确认这次结果。重连后如果有事件重放，要按编号去重，避免同一段话出现两遍。</p>

## 日常开发和排错

<details data-binding-status="pending_semantic_verification">
<summary>（10）平时用 AI Coding 的比例有多少？都用哪些 AI 工具？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说这个比例是按任务数还是时间算，再按前端界面、后端逻辑和联调分别介绍实际用过的工具。比如界面代码用得多，接口对接还得自己检查请求和响应。没统计过就说明大致使用范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）平时主要用 Java 开发吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说最近用得最多的语言、写过哪些模块，再区分自己能独立维护的部分和只接触过的框架。如果要换语言，就举一次实际迁移的例子，说明怎么用测试核对原有行为。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）平时使用 AI 时怎么排查错误？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会找一个能重现问题的输入，用请求编号把页面操作、服务端日志和模型返回串起来。先查发给模型的数据对不对，再看工具结果、模型输出和最终展示哪一步先出错。排查用的记录要脱敏。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）如果用 AI 写代码时出了错呢？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把错误变成能稳定失败的测试，再看 AI 改了哪些文件、有没有误解接口约定。修完先跑这个用例和相邻场景，再用实际请求核对前后端传的字段。单元测试通过也可能漏掉联调问题。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）Vue 的响应式数据能响应成员的变化吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以 Vue 3 的 reactive 为例，渲染时读过对象的某个属性，之后通过代理修改它，依赖这个值的视图就能更新。嵌套对象默认也会被代理。如果只是把一个数字属性解构到普通变量，再改原属性，这个变量不会跟着变。Vue 3 的 ref 在脚本中通常通过 .value 访问；若需要从 reactive 对象解构又保持关联，可以使用 toRefs。</p>

## 现场编码和算法思路

<details data-binding-status="pending_semantic_verification">
<summary>（15）ACM 模式下，自己组装一棵任意二叉树并遍历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问输入怎样表示左右孩子和空节点，再确定要输出哪种遍历顺序。比如用带空标记的前序输入建树，读到空标记就结束这个分支，否则建节点，再依次建左右子树。建好后按要求遍历，建树和遍历各用线性时间，树很深时要防止递归栈溢出。递归深度过大时可使用显式栈（层序用队列）；应按需要选择前、中、后或层序遍历而不假定未记录的原题顺序。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）可以用 JavaScript 现场手写吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按自己实际写算法的熟练程度回答，尤其说明能不能处理标准输入和输出。如果能选语言，就先确认可用的运行环境。用 JavaScript 时还得看整数范围，超过安全整数范围的运算需要另作处理。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）爬楼梯一共有多少种走法？只讲思路，分析时间和空间复杂度，空间还能优化吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认每次能走几阶。如果只能走一阶或两阶，到第 n 阶的走法数就是前两阶走法数的和，一阶有一种，两阶有两种。存整张表要 O(n) 时间和空间，只留前两项就只用常数个变量。这里按每次加法耗时固定来算，结果很大时要注意溢出。还要先约定 n=0 的定义；若把空走法计为一种，f(0)=1 可与递推统一。</p>

## 补充阅读（按页面题号）

- 第 2 题的补充阅读：[SSE 流式响应与增量渲染](../../../knowledge/llm/dev/llm-sse-streaming.md)。
- 第 3 题的补充阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。
- 第 6 题的补充阅读：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)。
- 第 8 题的补充阅读：[确定性 Workflow 与 Agent 的组合](../../../knowledge/llm/agent/agent-deterministic-workflow.md)。
- 第 13 题的补充阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。
