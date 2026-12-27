## 实习一的多模型接力

快手测开二面，约一小时，面试日期未注明。记录开头同时提到一道算法和“无 coding”，结尾仅留下题名。部分配图缺失，以下只按现有文字整理，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习一做的 Multi-Model Relay 解决了什么问题？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先拿一条原来没做好的任务，说清卡在哪一步、造成什么影响。再讲引入接力后谁接过哪部分工作，用同一条任务的前后结果说明问题有没有解决。</p>

<details data-knowledge-key="multi-agent">
<summary>（2）为什么需要多个 Agent 接力？</summary>
</details>
<p>换个模型未必需要换 Agent。比如执行和复核必须隔离权限，或复核要独立看证据，分开就有价值。还要和单个 Agent 做同样任务比较，看减少的错误值不值得多一次交接的时间和信息损失。</p>

延伸阅读：[多智能体协作与适用边界](../../../knowledge/llm/agent/multi-agent.md)

<details data-binding-status="pending_semantic_verification">
<summary>（3）你说适配过 10+ 种 Scaffold，它们主要差在哪儿？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选两套实际用过的框架，跟着同一次工具调用比较。从模型收到什么消息、调用参数怎么传，讲到结果写回哪里、出错后谁来重试、循环怎样结束。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）你负责的适配部分有哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一处亲手改过的接口，说清两端原来哪里对不上。比如是工具返回格式不同，就讲自己转换了哪些字段、失败信息怎么保留，又用什么用例确认没丢信息。</p>

<details data-knowledge-key="agent-workflow-state">
<summary>（5）Checkpoint 要存哪些状态，下一个 Agent 才能接着做？</summary>
</details>
<p>至少要能按任务编号找回目标、已完成步骤、当前数据和版本、产物位置以及下一步在等什么。发出去却没收到回执的写请求要单独记下，恢复时先用业务编号查结果，免得重做一次。</p>

延伸阅读：[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)

<details data-binding-status="pending_semantic_verification">
<summary>（6）三阶段 Handoff 各做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>原记录没列出三个阶段的定义。回答时可以拿一次交接，按项目里的三个阶段依次说清谁交给谁、传了什么、满足什么条件才继续，最后指出交接失败能回到哪一步。</p>

<details data-knowledge-key="agent-coding">
<summary>（7）交接摘要和实际代码状态冲突时，系统怎么处理？</summary>
</details>
<p>先停下后续修改，保留现场，核对交接指向的提交、当前分支和没提交的改动。确认接手的是哪个版本后，按实际文件重新检查差异，旧测试结果如果对应不上就重跑，再更新交接记录。</p>

延伸阅读：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)

## 失败归因、轨迹和简历指标

<details data-knowledge-key="agent-debugging">
<summary>（8）失败是模型、工具、运行环境还是评测标准引起的，怎么判断？</summary>
</details>
<p>先核对真实结果和评分规则，看有没有做对却判错。再沿记录找第一次偏差，模型给的参数对不对，同样的参数单独调工具能不能成功，换回原来的依赖和权限又怎样。一次只改一项，复现不了就保留疑点。</p>

延伸阅读：[Agent 调试方法与失败复现](../../../knowledge/llm/production/agent-debugging.md)

<details data-knowledge-key="agent-eval-framework">
<summary>（9）两条 Agent 轨迹的最终测试都过了，怎么比较质量？</summary>
</details>
<p>先查测试没覆盖的结果，比如有没有误改别的文件、调用不该用的工具。都符合要求时，再比相同预算下多做了多少次无效调用、出了错能不能恢复，以及实际耗时和成本。</p>

延伸阅读：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)

<details data-knowledge-key="agent-eval-framework">
<summary>（10）Rubric 怎么避免凭“看起来合理”来主观打分？</summary>
</details>
<p>把“做得好”换成能核实的标准，比如每项结论能否指到支持它的证据。能自动检查的直接检查，开放项给出各档样例和扣分依据，让不同人独立试评，找出分歧大的地方再修订。如果使用模型评分器，还要拿人工样本校准，交换候选先后顺序检查顺序偏差，证据不够就标无法判断。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（11）简历里的“通过率提升 25%+、成本降低 30%+”用的是什么统计口径？</summary>
</details>
<p>先交代任务集、通过条件、基线和重试怎么算。举例说，100 题从通过 40 题变成 50 题，增加了 10 个百分点，相对提升才是 25%。成本也要说明按每次任务还是每个成功任务算，重试和审核费用有没有计入。</p>

延伸阅读：[用业务指标证明 Agent 项目价值](../../../knowledge/career/agent-project-evaluation.md)

<details data-knowledge-key="agent-project-evaluation">
<summary>（12）怎么证明提升来自你的方案？</summary>
</details>
<p>在同一批任务上固定模型、工具、预算和评分规则，只切换待验证的改动，重复跑几次看波动。几处改动一起上线，就逐项关掉再比较。要说明线上效果，还得尽可能做同期随机对照，排除流量变化的影响。</p>

## 业务报告与上线验证

<details data-knowledge-key="llm-capability-boundaries">
<summary>（13）实习二的业务报告 Agent 怎么防止取数口径错、计算错，或者下没证据的结论？</summary>
</details>
<p>先把指标定义、时间范围和去重规则落实到查询里，抽样对原始记录。计算交给程序，再独立复算关键数字。报告里的结论要能追到具体数据，只看到两件事同时变化，就别写成一种导致了另一种。统计结果应绑定到确定的数据版本或快照，并把查询、计算的证据保存为可回读记录，避免口径相同却混用不同版本的数据。</p>

延伸阅读：[大模型的能力边界、幻觉与不确定性](../../../knowledge/llm/basics/llm-capability-boundaries.md)

<details data-knowledge-key="agent-eval-framework">
<summary>（14）如果为快手某个 Agent 功能做上线前评测，怎么建任务集、选核心指标、安排回归？</summary>
</details>
<p>先写清怎样算完成，再按实际使用比例选常见任务，另加边界、失败和越权用例。主看真实完成率，单独检查违规操作、耗时和成本。每次改版都在同样条件下和旧版对跑，分组看退步，把确认过的故障加进回归集，另留一批题做独立验收。</p>

<details data-knowledge-key="ai-observability">
<summary>（15）线上 Agent 成功率下降，离线评测却没变，按什么顺序排查？</summary>
</details>
<p>先核对成功的定义、分母和采样，看有没有漏报。再按任务类型、时间段和版本拆开，沿一次失败的调用链找最早变慢或出错的环节。把同类请求放进隔离环境复现，核对线上配置、数据和工具依赖，最后查离线题集漏了哪类情况。</p>

延伸阅读：[Agent 可观测性与全链路 Tracing](../../../knowledge/llm/production/ai-observability.md)

## 购物场景与算法

<details data-knowledge-key="agent-test-pyramid">
<summary>（16）购物下单、添加到购物车这两个环节，你会测哪些方面？</summary>
</details>
<p>先问清重复添加怎么合并、什么时候锁库存。加购要测数量上限、商品下架和不同用户的购物车隔离。下单要核对价格和优惠，再试两人抢最后一件、提交超时后重试，最后查订单和库存，确认没有重复下单或超卖。</p>

延伸阅读：[Agent 单元、集成、场景与端到端测试](../../../knowledge/llm/production/agent-test-pyramid.md)

<details data-binding-status="pending_semantic_verification">
<summary>（17）算法题“三树之和”（仅记录题名）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>只有题名还选不了算法。我会先请对方给出输入、期望输出和一组样例，再确认数据范围和重复值怎么处理，弄清题意后再选解法。</p>
