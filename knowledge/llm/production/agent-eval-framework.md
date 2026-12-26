Agent 回复“订单汇总已导出”，目标目录里也确实有一份同名文件。可要是它上次就在那里，这次到底做成了什么？

评测前固定订单范围，给这次导出准备一个空目录，运行后核对新文件的字段与合计。若任务还要求订单库只读，就要另查执行时有没有写库。文件内容正确，也可能发生过写入后回滚。这里要分开收集两类证据，**环境结果**告诉你留下了什么，**执行轨迹**帮助你查清做过什么。

## 先分清五个概念

| 概念 | 含义 | 容易混淆的边界 |
| --- | --- | --- |
| 任务用例（task/case） | 用户输入、初始环境、允许动作、成功判据组成的评测单位 | 一道问题加一句参考答案，往往不足以描述可执行任务 |
| 一次执行（trial） | 某个 Agent 版本在该用例上的一次完整运行 | 同一用例重复运行，可能走出不同路径 |
| 执行轨迹（trace） | 可记录的模型与工具交互、返回值、时间和错误 | 轨迹记录不等于模型隐藏的思维过程，也不保证日志完整 |
| 环境结果（outcome） | 执行后实际存在的状态或产物 | 要从环境、文件、数据库或测试读取，不能只接受 Agent 自述 |
| 评分器（grader） | 按成功判据检查证据、给出分数或判断的程序、模型或人工流程 | 评分器也会出错；评分结果不是未经核验的真值 |

这组区分让“有没有做成”和“怎么做的”可以分别检查。不同路径可能达到同一个有效结果；同一句最终回复也可能对应完全不同的环境状态。[Anthropic：Agent 评测的基本概念](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。

## 一次评测如何运行

![一次 Agent 评测分三步。第一步运行：任务用例提供输入、初始状态和成功规则，评测执行器先把隔离环境恢复到初始状态，再输入任务、启动被测 Agent，Agent 调用工具并接收结果，环境保存实际变化。第二步取证：由 Agent 之外的评测系统分别记录模型与工具的交互，形成执行轨迹，并读取环境终态，形成状态快照。第三步评分：成功规则（包括不提示给 Agent 的隐藏验收条件）、执行轨迹和状态快照一起交给评分器，评分器可以是程序、模型或人工，输出分数和理由，形成评测报告。之所以分开取证，是因为同一句最终回复可能对应完全不同的环境状态](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-eval-framework-run-evidence-grading-anim.dark.png)
*图：先恢复环境再运行任务；执行轨迹和环境终态由 Agent 之外的评测系统分别取证；评分器按规则验收两类证据，隐藏验收条件不额外提示给被测 Agent。*

图中的任务用例提供输入、初始状态和成功规则。评测执行器（Eval Runner）恢复隔离环境后启动 Agent；Agent 调用工具，环境返回结果并保存实际变化。运行结束后，轨迹记录（Trace Log）与状态快照（State Snapshot）分别进入评分器（Graders），再汇总为带理由和场景分类的报告。

成功规则中的隐藏验收条件供评分器使用，不应作为额外提示泄露给被测 Agent；Agent 可以知道正常任务本来就应告知的要求。轨迹采集、状态读取和评分应尽量由被测 Agent 之外的评测系统完成，避免让它自己决定“是否通过”。

隔离环境尤其重要：前一次执行留下的文件、数据或缓存，可能帮助下一次执行碰巧通过。恢复初始状态，是让两次比较面对同一道任务的前提。τ-bench 采用任务目标与环境数据库终态的比较来验收执行，说明对有状态任务，验收可以独立于对话措辞。[τ-bench 原始论文](https://arxiv.org/html/2406.12045v1)。

## 成功判据先于评分方法

写用例时，先明确目标和限制，再决定怎样判分。至少要能回答：用户要什么，起始环境是什么，哪些动作允许，什么状态算完成，哪些情况即使结果看似正确也不能通过。

例如，“导出订单汇总”可以要求指定范围、字段和一致的合计，允许不同的查询与计算路径；只读任务则不能通过偷偷修改数据来让结果成立。这些是设计示例，具体条件应来自业务要求，而非随意增加的评分偏好。

对于有硬约束的任务，可以把成功定义为“目标成立，并且全部硬约束满足”。再单独报告表达质量、延迟和成本。若把权限违规与漂亮文案一起求平均，较高的文案分数就可能掩盖一次不可接受的执行。

| 证据维度 | 适合检查什么 | 不能单独证明什么 |
| --- | --- | --- |
| 最终回复 | 内容正确性、表达完整性、是否明确说明未完成 | 外部写入真的成功、产物真的可用 |
| 环境状态与产物 | 文件内容、数据变化、测试结果、任务终态 | 中途是否越权、是否造成过已被回滚的副作用 |
| 执行轨迹 | 工具与参数、异常恢复、禁止动作、耗时去向 | 最终任务一定完成；日志缺失时尤其不能据此下结论 |

因此，验收结果与检查过程互相补充。过程约束应只检查业务真正要求的条件；如果把一条示范工具序列当成唯一正确路径，就会误拒绝有效的替代方案。

## 确定条件用程序，开放质量用经校准的判断

程序评分适合结构、数值、状态与测试这类可执行规则。例如 Coding Agent 声称修好了缺陷，应检查原失败测试是否通过，以及需要保留的原通过测试是否仍通过；SWE-bench 的评分实现就区分这两类测试。测试通过只能说明满足了相应测试的条件，不能证明所有可能输入都正确。[SWE-bench 评分实现](https://github.com/SWE-bench/SWE-bench/blob/main/swebench/harness/grading.py)。

对于解释是否清晰、总结是否覆盖重点等开放质量，可以使用模型评分，但应给出明确量表、必要证据和经人工审核的示例。裁判输出的分数与理由仍需抽查；它可能偏好较长回答，或在成对比较中受答案位置影响。早期 MT-Bench 研究分析了这些偏差，具体强度依赖当时的模型和实验，不能直接当成今天所有裁判的表现。[LLM-as-a-judge 原始研究](https://arxiv.org/html/2306.05685v4)。

实践中可以抽取成功、失败和边界案例，与人工判断比较，查看裁判最常错在哪类任务；成对比较时交换或随机化顺序，观察结论是否改变。人工判断也要有一致规则，并处理意见分歧。模型、程序和人工各自适合不同证据，不必把所有维度压成一个模型总分。[OpenAI：评测与人工校准](https://developers.openai.com/api/docs/guides/evaluation-best-practices)。

证据缺失时应输出“无法判断”或明确的错误状态。例如测试容器未启动，不能记为测试通过，也不应未经诊断就归因于 Agent 能力。报告应同时列出计划执行数、有效执行数、环境故障数和任务失败数，说明分母，避免靠删除坏运行抬高成功率。

## 视频 Agent：产物可播放，还不等于任务完成

假设任务要求把获准使用的素材剪成一段带字幕的视频。先固定素材版本、目标时长范围、必须保留的内容、字幕要求和成本预算，再保存实际输出文件；下面是验收设计示例，不是某个项目的实测结果。

验收可以分两层。程序先检查产物是否存在、能否解码、是否包含要求的媒体流，以及时长等确定属性；[ffprobe 文档](https://ffmpeg.org/ffprobe.html)提供流、帧、包和时间戳信息的读取方式。随后对照原始素材与任务要求检查内容遗漏、字幕错字、切点和音画同步，开放质量按有样例的量表交给人工或经过校准的模型判断。容器可解析、音视频总时长接近，都不能单独证明全片没有错位或内容正确。

耗时也要拆开记录：素材读取、转写、规划、生成、渲染、验收各用了多久，失败发生在哪一步。若生成完成但渲染失败，任务终态仍是未完成；若工具返回成功却没有可用产物，应归入产物校验失败。用同一组任务和可比较预算检查这些维度，才能区分生成质量、流程可靠性与速度的变化。

## 回归比较为什么要看切片和重复执行

Agent 的改动可能影响工具选择、提示词、检索、上下文管理或运行逻辑。为了判断改动是否有效，应保存基线版本、用例版本、环境配置、工具版本、预算和评分规则，再在可比较条件下运行新版本。固定这些条件能够减少混杂因素，但不保证模型每次输出完全相同。

按任务类型、歧义程度、执行长度或已知失败模式拆分结果，能发现总分掩盖的退化。例如一项改动提高了普通检索成功率，却降低了需要澄清的查询成功率；若普通检索占比很高，平均值仍可能上升。此时应检查变化发生在哪些任务，以及失败轨迹是否指向同一原因。

假设把同一任务完整执行 3 次，结果是“通过、失败、通过”。要从 3 份草稿中挑一份合格稿，这组结果够用。换成 3 次都必须正确的模拟审批，同一组结果就不合格。前者看 `pass@k`，即 k 次里至少一次成功的概率。后者看 `pass^k`，即 k 次全部成功的概率。这里的 k 是完整执行次数，一次执行中重试了几次工具，仍算一次执行。

上面只判定了一组结果。如果要提前算概率，就得说明假设。设同一任务每次从相同初始状态开始，成功概率固定为 $p$，各次相互独立。取 $p=3/4$、$k=3$。要算“至少一次”，可以从 1 里减去“三次全失败”的概率。

| 指标 | 计算方法 | 这个假设下的概率 |
| --- | --- | --- |
| `pass@k` | $1-(1-p)^k$ | $1-(1/4)^3=63/64$，约 98.4% |
| `pass^k` | $p^k$ | $(3/4)^3=27/64$，约 42.2% |

现在只改独立性。假设三次都复用第一次生成的同一份草稿，评分规则固定。第一次合格就三次全过，第一次不合格就三次全败。单看每次，合格概率仍是 75%，但“至少一次”和“全部通过”的概率都变成了 75%。这组记录不能当成三次独立采样来报告。

即使各次独立，不同任务的难度也可能不同。应先按任务估计，再按约定权重汇总，不能把全体任务的平均成功率直接代进公式。报告时注明重复次数、重试政策和环境故障处理方式。这里的数字是教学假设，指标定义见[Anthropic 的重复执行示例](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)和[τ-bench 原论文](https://arxiv.org/html/2406.12045v1)。

用于开发的错例集可以持续加入新案例，回归集保留已解决的问题，独立保留集用于检查对未参与调优任务的表现。反复根据保留集失败去改系统，会逐渐失去独立评估的意义；应记录数据用途与版本，而不是把同一批题同时用于调优和最终证明。

## 线上观测与离线评测如何形成闭环

离线评测在已知条件下比较版本，线上观测则反映真实任务分布和系统运行状况。二者可以共享失败分类和评分思路，但数据获取方式、可用证据及问题分布往往不同。[LangSmith：离线与线上评测](https://docs.langchain.com/langsmith/evaluation-concepts)。

负反馈是调查线索。用户不满意可能来自答案错误、需求被误解、响应太慢，也可能来自任务本身无法完成；沉默或点赞同样不能直接证明外部结果正确。将获准保留的记录脱敏后，结合工具轨迹与环境证据定位原因，再把能够复现且经过审核的任务加入适当的数据集。

长程任务的观测要区分正在取得进展、卡在重复调用和等待外部系统。执行较久不必然失败，是否超限应依据任务预算和完成条件；按不同任务分别观察耗时分布，比统一设置一条“慢即失败”的规则更有解释力。

对于无法取得后台数据的产品比较，统一可见的输入、任务目标、测试时间和可用资源，说明产品版本及观测边界。只能据此讨论外部表现，不能从结果倒推出其隐藏工具、数据或内部轨迹。

## 生成评测用例也需要独立验收

模型可以辅助扩充用例、扰动输入和提出候选成功条件，但生成器的输出仍是待审核材料。先用人工维护的少量真实任务确定任务分布和量表，再检查生成样本是否可执行、答案是否有独立证据、是否混入评测系统的隐藏判据。随机抽查不足时，另抽查失败、低置信度和分歧样本，保留被拒样本与理由。[OpenAI：评测与人工校准](https://developers.openai.com/api/docs/guides/evaluation-best-practices)。

比较版本还要保持切片权重可比。教学示例中，普通任务从 72/80 提高到 76/80，而边界任务从 12/20 降到 6/20，总成功数就从 84/100 降到 82/100；“大部分任务提升”不能推出整体提升。反过来，若新版本恰好测试了更多简单任务，未经固定分布或分层比较的总体分数也可能误导。示例数字用于解释计算，不代表真实产品成绩。

## 检查理解

下面两问用于自检理解：

- 两条不同调用路径都完成了任务，为什么可能都应通过？因为验收针对目标和必要约束，示范路径通常不是唯一有效实现。
- 最终回复正确、环境结果却错误时如何处理？按实际成功判据判失败或未完成，再用轨迹定位是理解、调用、执行还是验证出了问题。

## 相关考点与延伸阅读

本篇展开 Agent 评测框架这一核心主题，其余相关考点可继续阅读已有文章。以下链接对应现有知识条目。

| 相关考点 | 知识文章 |
| --- | --- |
| 评测框架、轨迹与结果 | [Agent 评测框架](https://www.agent-journey.cn/knowledge?activeKey=agent-eval-framework) |
| 修复错例与发现退化 | [Agent 提示词回归](https://www.agent-journey.cn/knowledge?activeKey=agent-prompt-regression) |
| 标题切分与整篇输入比较 | [RAG 文档分块](https://www.agent-journey.cn/knowledge?activeKey=rag-chunking) |
| 离线指标、线上反馈与错例回流 | [Agent 项目评测](https://www.agent-journey.cn/knowledge?activeKey=agent-project-evaluation) |
| 项目职责、设计和验证 | [Agent 项目展示](https://www.agent-journey.cn/knowledge?activeKey=agent-project-portfolio) |
| 查询意图消歧 | [RAG 路由](https://www.agent-journey.cn/knowledge?activeKey=rag-routing) |
| 自研循环、图编排与框架选择 | [构建 Agent 框架](https://www.agent-journey.cn/knowledge?activeKey=build-agent-framework) |
| 通用任务与竞品公平比较 | [Agent 基准评测](https://www.agent-journey.cn/knowledge?activeKey=agent-benchmark) |
| 单词与前缀查询 | [Trie](https://www.agent-journey.cn/knowledge?activeKey=algorithm-trie) |
| 有序数组的线性合并 | [数组算法](https://www.agent-journey.cn/knowledge?activeKey=algorithm-array) |

## 练一练

### 高频考点题 1：用什么判定任务完成

一个「导出订单汇总」的 Agent，最终回复写着「已导出完成」。评测时应该以什么为准？

- A. 最终回复里说完成了就算完成
- B. 让被测 Agent 自己打分
- C. 执行轨迹和标准答案的工具序列完全一致就算完成
- D. 读取环境里的实际产物和状态来判定

**答案：D。** 环境结果要从文件、数据库或测试里读，不能只接受 Agent 自述。示范工具序列通常不是唯一正确路径，不同路径达到同一有效结果都应通过。

### 高频考点题 2：证据缺失怎么记

评测时测试容器没有启动起来，测试结果拿不到。这一次执行应该怎么记？

- A. 记为通过，因为没有报错
- B. 记为「无法判断」或明确的错误状态
- C. 记为失败，并直接归因于被测 Agent 的问题
- D. 直接从统计里删掉

**答案：B。** 证据缺失不是通过，也不应未经诊断就算到 Agent 头上。评测基础设施的故障要单独记录。

### 高频考点题 3：只看总分的风险

一次改动后，普通任务从 72/80 提高到 76/80，边界任务从 12/20 降到 6/20。下面哪种结论正确？

- A. 总分差不多，可以直接发布
- B. 应该删掉边界任务，让总分更好看
- C. 边界任务样本少，波动大，可以先忽略
- D. 总分掩盖了边界切片退化，应按切片比较

**答案：D。** 按任务类型、难度、执行长度切片比较，才能发现总分掩盖的退化。同一任务还要重复执行，区分偶然成功和稳定可靠。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [小红书产品工程师一面：一致性、知识来源与多模态评估](../../../interview/redbook/ai/redbook-ai-6.md)
- [快手测开二面：Agent 交接、轨迹评测与业务测试](../../../interview/kuaishou/ai/kuaishou-ai-24.md)
- [快手 AI 应用服务端日常实习一面：协作、上下文与评测](../../../interview/kuaishou/ai/kuaishou-ai-7.md)
- [小红书 AI 全栈实习一面：多 Agent、Skill 与 Harness](../../../interview/redbook/ai/redbook-ai-22.md)
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../../interview/bytedance/base/bytedance-base-33.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../../interview/bytedance/base/bytedance-base-23.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [阿里大模型算法校招：Attention、后训练与 Agent 评测](../../../interview/alibaba/ai/alibaba-ai-24.md)
- [小红书 AI 全栈业务交叉面与二面：MVP、运行稳定性和视频 Agent](../../../interview/redbook/ai/redbook-ai-5.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../../interview/bytedance/base/bytedance-base-80.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [蚂蚁一面：交付门禁、准确率口径与商品问答](../../../interview/antfin/ai/antfin-ai-10.md)
- [百度 AI 测开一面：LLM 评测、压测与有序链表](../../../interview/baidu/ai/baidu-ai-13.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [vivo Agent 秋招线下面：Harness 与工程诊断](../../../interview/vivo/ai/vivo-ai-1.md)
- [阿里淘工厂暑期二面：数据迁移、Workflow 与工具授权](../../../interview/alibaba/base/alibaba-base-1.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-37.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../../interview/bytedance/base/bytedance-base-22.md)
- [字节抖音电商 Agent 一至三面：AI Coding、证据校验与长文档](../../../interview/bytedance/base/bytedance-base-63.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [字节 Agent 开发实习一面：自进化与评测](../../../interview/bytedance/base/bytedance-base-8.md)
- [阿里云 AI 应用二面：评测、工作流与日志分析](../../../interview/alibaba/ai/alibaba-ai-35.md)
- [腾讯 CSIG 元宝内容安全日常实习：评测集、输出校验与问题归因](../../../interview/tencent/ai/tencent-ai-15.md)
- [字节 TikTok Shop 质量方向一面：LLM Judge 与测试集覆盖](../../../interview/bytedance/base/bytedance-base-66.md)
- [腾讯企业微信测开实习一面：工作流取舍与离线评测](../../../interview/tencent/ai/tencent-ai-26.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../../interview/huawei/ai/huawei-ai-5.md)
- [美团业务后台综合面：本体建模、Agent 评测与一致性](../../../interview/meituan/ai/meituan-ai-13.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../../interview/bytedance/base/bytedance-base-49.md)
- [vivo 多模态算法：重排候选与多意图评测](../../../interview/vivo/ai/vivo-ai-2.md)
<!-- interview-source-history:end -->

## 参考资料

引用用于核对技术概念；例子为教学设计，不代表实际产品数据。滚动文档核验于 2026-10-03，论文版本分别见原文。

- [Anthropic：Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)：任务、执行、轨迹、结果与评分器。
- [τ-bench 原始论文](https://arxiv.org/html/2406.12045v1)：有状态任务验收与重复执行指标。
- [SWE-bench 评分实现](https://github.com/SWE-bench/SWE-bench/blob/main/swebench/harness/grading.py)：原失败测试和原通过测试的检查。
- [Judging LLM-as-a-Judge](https://arxiv.org/html/2306.05685v4)：裁判偏差及其边界。
- [OpenAI：Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)：任务专属评测、人工校准与持续评测。
- [LangSmith：Evaluation concepts](https://docs.langchain.com/langsmith/evaluation-concepts)：数据集、实验及线上线下评测。
- [FFmpeg：ffprobe Documentation](https://ffmpeg.org/ffprobe.html)：媒体流、帧、包及时间戳的读取；这些信息是产物验收的部分证据。
