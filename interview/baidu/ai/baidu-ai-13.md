## 面试记录与题序

百度 AI 测开秋招一面。记录发表于 2026 年 8 月，没有写明面试日期。原记录共 9 项，评测数据、输出处理和模型裁判分列在第 3 至 5 题，最后的链表题和改进追问分列在第 11、12 题。短答由编辑整理，供面试练习，项目经历和实测数据要按个人情况说明。

## 开场与大模型评测

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从自己熟悉的开发和测试工作讲起，挑一件跟岗位相关的事，说明我负责了哪一段、发现了什么问题、怎么确认问题解决了。结果只讲自己能核对的部分。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一下实习和项目经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一段实习和一个项目，各用一条实际需求来讲。比如当时最担心哪种错误，我怎么把它变成能重复执行的用例，修复后又怎么验证。团队已有的测试和我补上的部分会分开说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）大模型评测开始前，大批量测试数据怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先核对使用权限，脱敏、去重，再按任务、难度和输入长度分组，保留少见但代价高的失败样本。给每条样本分配稳定编号，固定测试集版本。数据量大时分批读取，记下每批完成的位置，失败后可以接着跑。调提示词用的数据跟最终验收集要分开。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（4）LLM 的输出内容怎么处理？</summary>
</details>
<p>先按样本编号和运行次数对齐回答，记录模型版本、耗时和结束原因。把超时、截断、解析失败单独标出来，别静默丢掉。按权限保留必要的原始结果，再从副本提取可判分的字段，方便复查分数为什么变了。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（5）怎么设计 LLM-as-Judge，得到评测结果？</summary>
</details>
<p>能用程序核对的先用程序判。开放回答再让裁判按事实正确、要点覆盖等维度打分，列出支持判断的原句。抽一批跟人工评分对照，成对比较时把答案顺序换一下，看结论会不会翻转。最后按场景汇总，单列裁判没能判定的样本。</p>

## 评测应用与接口测试

<details data-knowledge-key="agent-eval-framework">
<summary>（6）开发一个大模型评测应用，你会怎么搭框架？</summary>
</details>
<p>我会先让一条样本跑通。用户选数据集、模型和评分规则，执行器跑出回答，评分器给出分数和依据，报告能点回这次输入和输出。批量运行再加并发上限、断点续跑和失败记录，比较两版时固定其他条件。</p>

<details data-knowledge-key="agent-test-pyramid">
<summary>（7）LLM 评测和传统服务端测试有什么区别？</summary>
</details>
<p>两边都得测参数、权限和状态变化。传统接口常能事先写出精确预期，模型回答可能有多种正确说法，还会随运行波动。除了检查格式和事实，我会让同一批样本重复跑几次，看哪些场景的成功率不稳定。</p>

<details data-knowledge-key="agent-test-pyramid">
<summary>（8）在线上环境给算法接口做压测，要怎么处理？</summary>
</details>
<p>先确认授权、流量隔离和停止条件，无法隔离真实用户和写入时就换到独立环境。按实际请求大小和到达节奏从小流量开始，逐档观察吞吐、排队时间、尾延迟和错误率。触发停止条件就停，结束后核对有没有留下脏数据。还要区分冷启动、输入输出长度及下游资源占用的影响，否则平均吞吐不能代表实际服务能力。</p>

<details data-knowledge-key="api-schema-validation">
<summary>（9）算法接口的自动化测试怎么写？</summary>
</details>
<p>我会把正常样本、空输入、越界值和权限不足的请求做成参数化用例，先断言状态码、响应结构和错误信息。算法结果能算出标准值的就直接比，浮点结果按约定容差比。开放结果要另用固定样本评估质量，返回格式对了只算过了第一关。重复请求、依赖异常、超时等失败路径也应纳入，并检查状态及写入是否符合约定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）围绕“刷视频得奖励”怎么设计测试用例？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清怎样才算有效观看、奖励按什么累积、有没有每日上限。若达到时长才发奖，就测刚好够、少一点和多一点，再测快进、切后台和中途断网。对同一次达标重复上报，最后核对奖励流水和到账余额，确认没有多发或漏发。</p>

## 有序链表

<details data-knowledge-key="algorithm-heap">
<summary>（11）k 个有序链表合并后怎么找中位数？函数的时间复杂度是多少？</summary>
</details>
<p>假设各链表升序，把每条非空链的头放进小顶堆，取出最小节点后补上它的后继。要完整合并就按出堆顺序生成新链并计数，再走到中间取一项或两项。总节点数为 N、非空链数为 c，扫描 k 个头并归并的时间是 O(k + N log(c + 1))。全空时没有中位数。</p>

<details data-knowledge-key="algorithm-heap">
<summary>（12）只为找中位数，有没有更好的方法？</summary>
</details>
<p>能拿到总长度就只归并到中间，不知道长度时可以先遍历计数再从各表头开始。奇数取正中那个，偶数保留中间两个，按约定求平均时注意溢出和小数。这样只需 O(c) 的堆空间，不用存整条新链，最坏时间量级仍跟前面一样。</p>
