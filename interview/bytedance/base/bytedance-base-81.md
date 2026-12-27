## 自我介绍与本体平台

这场字节跳动秋招后端与 Agent 开发二面约 54 分钟，包含线上技术交流和在线编程。按可见文字整理，重复的问法合在一起，末尾清单独有的追问单列。短答供练习，记录没有给出第一版调度方案和完整的编程题条件。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍（只记了环节）</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以围绕一段实习经历开场，先交代服务的业务和自己负责的部分。再用一个实际做过的决定串起技术选择、验证方法和还没解决的问题。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（2）为什么做 Ontology 平台？具体怎么建设，技术上做了哪些事？</summary>
</details>
<p>同一个客户或订单，在不同系统里可能有不同的标识和状态含义。可以先统一对象、关系和术语，再为每个可执行的 Action 定义输入、权限、前置条件和结果。沿一笔实际请求说明它怎样映射到底层服务，才能看出这层抽象解决了什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）16 个业务本体、30 多个 Action 的元数据由谁管理，用什么平台管理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先区分谁定义业务含义、谁维护接口，再说元数据实际存在哪里。比如业务方确认状态含义，服务负责人维护参数和版本，发布前检查旧调用还能不能用。记录没给出具体平台名称和分工。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（4）元数据注册后是什么流程？前端或 Agent 怎么消费？</summary>
</details>
<p>可以先发布经过校验的版本，让前端按字段定义展示对象和可用动作，Agent 按动作说明组织参数。调用时要带上对应的版本，服务端再核实用户权限和对象的当前状态。页面能显示操作，不代表一定能执行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）什么叫“HTTP 到 JSF RPC 的柔性调用链”？</summary>
<p>关联知识点待核实。</p>
</details>
<p>要先确认这里的“柔性”是指可配置路由，还是参数映射等能力。以可配置路由为例，入口收到 HTTP 请求后，按受控配置选定 RPC 方法、转换字段，再把超时和错误映射回来。哪些环节实际可以改，得看项目定义。</p>

<details data-knowledge-key="agent-metrics">
<summary>（6）怎样衡量本体平台的效果？</summary>
</details>
<p>先选一批可比较的任务，用在规定时间内正确完成的任务数除以全部符合条件的任务数。把失败、超时和转人工的口径先定好，再比较接入耗时、调用错误率和每个成功任务的成本。光数接了多少接口看不出任务做得好不好。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（7）接口收敛后，业务用 AI 方便在哪里？能得到什么收益？</summary>
</details>
<p>假设多个团队都要通过 AI 查订单，共用对象定义和查询动作可以减少重复对接。可以拿同类需求比较接入工时、查对率和人工复核量，再扣掉维护平台和调用模型的开销。只有把这些放在一起，才看得出有没有净收益。</p>

<details data-knowledge-key="agent-ontology-modeling">
<summary>（8）Ontology 这个概念出现很早，为什么在 AI 背景下又受关注？</summary>
</details>
<p>模型能理解自然语言，但不同系统里的“已付款”和“已结算”可能指两个时间点。本体把概念、关系和适用范围说清楚，Action 再说明能做什么。这样模型在选工具时有共同依据，执行权限仍归业务系统。</p>

## 结构校验、业务规则与实习

<details data-knowledge-key="prompt-structured-output">
<summary>（9）前置 JSON Schema 强校验怎么做？</summary>
</details>
<p>先确认模型响应完整、能解析成 JSON，再按指定版本的 Schema 检查必填字段、类型、枚举和范围。比如数量必须是正整数，传来字符串就先拦下，不能悄悄转换后直接执行。</p>

<details data-knowledge-key="prompt-structured-output">
<summary>（10）后置规则断言怎样拦截错误结果？</summary>
</details>
<p>即使订单号的格式正确，也得回到业务系统核对这笔订单是否存在、是否属于当前用户。生成退款建议后还要检查金额有没有超过可退额度，校验不通过就停止提交。已经执行的动作则要另查最终状态，不能靠一条断言撤销。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）实习什么时候结束？三个多月做了哪些事？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先按实际日期交代实习进度，再按时间挑两项确实参与的工作。每项讲清接手时的状态、自己交付的部分和验收依据，仍在计划里的事情单独说明。</p>

## 可取消的延迟任务

<details data-knowledge-key="async-job-queue">
<summary>（12）每秒约提交一万个延迟任务，不直接用成熟框架，怎样设计提交和取消接口？</summary>
</details>
<p>提交时接收执行时间和参数，按请求标识去重，保存任务和到期时间，返回任务编号。取消时按编号校验归属，再根据当前状态返回已取消、已请求停止或已完成。调度端分批领取到期任务，容量要按到期峰值评估。</p>

<details data-knowledge-key="async-job-queue">
<summary>（13）取消接口具体怎么实现？</summary>
</details>
<p>待执行时，让取消和开始执行都对同一条任务记录做条件更新，只有一方能先改成功。如果已经开始，就写入取消请求，让执行者在安全点检查并停止。已经生效的写入要单独处理，删掉定时索引撤不回来。</p>

<details data-knowledge-key="async-job-queue">
<summary>（14）高 QPS 下怎么轮询？每次拉多少，间隔怎么定？</summary>
</details>
<p>先看有多少任务到期。假设每秒均匀到期一万条，每 100 毫秒就会新增约一千条待处理任务。间隔得满足允许的迟到时间，批量上限取决于工作线程余量和查询开销。遇到集中到期，再看积压和延迟决定要不要分流。</p>

<details data-knowledge-key="async-job-queue">
<summary>（15）多个实例同时读到一批任务，怎么避免重复执行？</summary>
</details>
<p>读到的只是候选，先按状态和版本原子领取任务，抢到的实例才执行。接手时递增令牌，写结果时拒绝旧令牌。旧实例可能已经调过外部服务，所以还得用稳定的操作编号去重，响应丢失时先查结果。要在资源的权威写入端登记当前领取令牌和租期，而不是只比较上一次已经见过的令牌；租约到期后也要拒绝旧持有者写回。</p>

<details data-knowledge-key="async-job-queue">
<summary>（16）延迟任务需要外部数据库持久化吗？</summary>
</details>
<p>如果接收成功后就不能因进程重启丢任务，要把任务写进可以恢复的存储再确认受理。可重放的持久日志也能承担这项职责，但要能重建取消状态和执行进度。允许丢失、又能从上游重建时，才考虑纯内存。</p>

<details data-knowledge-key="async-job-queue">
<summary>（17）从哪些维度决定要不要引入数据库？</summary>
</details>
<p>我会先问最长要等多久、同时挂着多少任务、允许丢多少、多久要恢复。再看取消和领取要不要跨实例竞争，是否需要按编号查询、留审计记录。最后拿峰值写入、到期扫描和恢复成本比较不同存储。</p>

## 博客与学习习惯

<details data-binding-status="pending_semantic_verification">
<summary>（18）博客什么时候搭的？为什么文章时间更早？平时怎样更新？</summary>
<p>关联知识点待核实。</p>
</details>
<p>把开始写作、建站和页面显示的日期分别核对清楚。只有确实迁过文章，才能用迁移解释时间差。更新习惯可以结合最近一篇文章，讲从记录问题到验证、发布和修订的过程。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）那篇谈研究生阶段如何平衡课程、项目和持续输出的文章讲了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从文章里实际写到的一次时间冲突说起，讲哪个任务不能推迟、怎样调整安排、什么事情最后没做完。把亲自试过的做法和给读者的建议分开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）文中的课程项目是个人项目、学校项目，还是实习项目？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先交代是谁提出需求、由谁验收，再讲自己负责什么。一个项目如果既用作课程作业又有后续个人扩展，就把两段的时间、交付对象和工作量分开说。</p>

<details data-knowledge-key="agent-learning-roadmap">
<summary>（21）从哪些渠道获取 AI 前沿知识？学习路径是什么？</summary>
</details>
<p>可以先从一个想解决的任务出发，读原始论文看方法和实验条件，再查官方文档与对应版本的代码。补齐依赖后跑一个最小例子，换一项输入，看结果是否符合预期。讲自己的路径时，用确实做过的练习来说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）你有持续读论文的习惯吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按真实频率回答，按需读也可以直接说。选最近认真看过的一篇，解释它要解决什么、和谁比、在哪些条件下有效，再说哪一点自己还没验证。</p>

## Transformer 与在线编程

<details data-knowledge-key="transformer-arch">
<summary>（23）读过《Attention Is All You Need》吗？讲讲它的亮点。</summary>
</details>
<p>阅读程度按实际情况说。原论文用基于注意力的编码器和解码器处理序列，靠位置编码带入顺序信息，解码器还通过交叉注意力读取编码结果。训练时已知输入序列，各位置可并行计算，自回归生成时还是得等前面的输出。原论文的 Transformer 块还包含逐位置前馈网络；训练时并行的是已知输入位置，不是取消生成时的顺序依赖。</p>

<details data-knowledge-key="transformer-arch">
<summary>（24）什么叫多头注意力？</summary>
</details>
<p>同一批表示经过多组投影，得到各个头自己的查询、键和值。每个头分别算查询和键的匹配分数，缩放并归一化后加权汇总值。最后把各头结果拼起来再投影，各头学到的关系可以不同，但没有预定分工。头数并非越多越好，还要权衡每头维度和运行成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）组合总和，编写可运行程序并测试（完整题面缺失）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认能否复用、有无非正数、要列出组合还是只计数。假设候选是互异正整数且能复用，就从上次选中的下标开始回溯搜索，允许再选它。剩余目标为零就记录，小于最小候选就停。只给 2、目标 4，正好能测复用规则。</p>

## 反问与反馈

记录提到反问环节和面试官对思路的正面评价，没有留下反问的具体内容。

## 末尾清单补记的追问

<details data-knowledge-key="prompt-structured-output">
<summary>（26）确定性规则和 LLM 怎么分工？</summary>
</details>
<p>让模型先读懂意图、提出候选动作，把能精确核对的条件交给程序。比如模型可以提取退款金额，程序必须核对币种、上限、当前状态和操作权限。缺证据时先停下来，模型给的高置信度替代不了授权。</p>

<details data-knowledge-key="async-job-queue">
<summary>（27）怎样组织延迟任务的时间索引、参数和状态？</summary>
</details>
<p>用任务编号关联参数、到期时间、状态和版本，大参数可以只存受控引用。按分片、状态、到期时间和编号建索引，方便按顺序分批取候选。领取前再核对任务记录，防止旧索引把已取消的任务带回来。任务的所有者、当前租约与参数的权威持久记录也要明确，到期索引仅用于找候选。</p>

<details data-knowledge-key="async-job-queue">
<summary>（28）需要循环扫描到期任务吗？</summary>
</details>
<p>可以按到期时间做有界扫描，也可以根据最近的到期时间设唤醒点。新来了更早到期的任务，要能提前唤醒调度器。即使用通知，仍要留一次补偿扫描来找漏掉的任务。补偿扫描还要回收或处理过期租约，避免任务领取后执行者挂掉而永久停在处理中。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）组合总和的时间复杂度是多少？N 表示什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>沿用正整数可重复选的练习，设 N 为候选数，T 为目标，m 为最小候选。深度上限 D 是 T 除以 m 向下取整。每个节点最多试 N 个分支，粗略上界就是把 1、N、N² 一直加到 N 的 D 次方，再加上复制所有答案的开销。</p>
