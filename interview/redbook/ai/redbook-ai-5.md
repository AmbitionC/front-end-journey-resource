### 小红书 AI 全栈业务交叉面与二面：MVP、运行稳定性和视频 Agent

以下短答与教学示例由编辑补充，不代表原作者的现场回答、实际架构或实测结果。

公司为小红书，岗位为 AI 全栈开发。两份记录分别标注业务交叉面、二面，各自自述约 40 分钟；具体部门和面试日期均未注明。按同一作者的同公司同岗位流程合并，不推断业务交叉面是第几轮，也不把两次发帖日期当面试日。

分别按两个真实原帖原序记录19个交叉面问题及二面自我介绍和21个编号问题，候选人反问另列；不把个人自评或追问数字当实测验收。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）业务交叉面｜实习经历，如何平衡课程与实习？</summary>
<p>关联知识点待核实。</p>
</details>

据真实职责、上课安排、时间和约束说明，不代编个人经历。

<details data-binding-status="pending_semantic_verification">
<summary>（2）业务交叉面｜更喜欢哪类开发，未来方向？</summary>
<p>关联知识点待核实。</p>
</details>

用本人实际兴趣和项目实践解释选择，不替候选人表态。

<details data-binding-status="pending_semantic_verification">
<summary>（3）业务交叉面｜AI开发难题、方案，是否独立开发？</summary>
<p>关联知识点待核实。</p>
</details>

区分本人承担、复用和团队协作，讲具体失败、方案、验证及结果，不虚构独立开发。

<details data-binding-status="pending_semantic_verification">
<summary>（4）业务交叉面｜实习任务分配、提测上线规范？</summary>
<p>关联知识点待核实。</p>
</details>

按真实需求/风险、负责人、代码审查、测试、CI、灰度、监控和回退说明实际流程，不代编组织规范。

<details data-binding-status="pending_semantic_verification">
<summary>（5）业务交叉面｜上线指标和负面指标？</summary>
<p>关联知识点待核实。</p>
</details>

固定业务成功/活跃分母与窗口，另看失败率、P95/P99、撤销、用户投诉、质量回归和成本；上线前后同口径比较。

<details data-binding-status="pending_semantic_verification">
<summary>（6）业务交叉面｜是否有从0到1前后端及运维完整项目？</summary>
<p>关联知识点待核实。</p>
</details>

只据真实架构、职责、部署和可运行验证介绍，没有不补。

<details data-binding-status="pending_semantic_verification">
<summary>（7）业务交叉面｜两段实习是否写对外Web API？</summary>
<p>关联知识点待核实。</p>
</details>

据真实接口用途、鉴权、参数、兼容性、限流幂等、版本和验收说明，原文没有答案。

<details data-binding-status="pending_semantic_verification">
<summary>（8）业务交叉面｜是否做过iOS/安卓AI开发？</summary>
<p>关联知识点待核实。</p>
</details>

真实使用过哪种平台、开发工具、设备权限和模型集成即可说明，没有不包装。

<details data-binding-status="pending_semantic_verification">
<summary>（9）业务交叉面｜AI Coding各阶段避坑？</summary>
<p>关联知识点待核实。</p>
</details>

需求明确、按需提供代码、分小改动、验证依赖与版本、安全审阅、实际构建/测试及回退；不让模型随意执行外部副作用。

<details data-knowledge-key="agent-coding">
<summary>（10）业务交叉面｜模糊需求多端原型能否适配，竞品参考到落地？</summary>
</details>

先把目标用户、输入输出、范围和验收条件写清，用最小可运行原型验证关键假设。让 AI 实现窄而连贯的变更，结合相关测试、实际运行和差异审查验收；生成了代码不等于功能完成。

教学例子：做一个行程表原型，先验收能否新增、修改和保存一条行程，再扩展地图能力；若 AI 只做了界面却没有保存行为，就回到明确的验收条件补实现，而不是按截图宣布完成。

技术核对：[SWE-bench 的仓库级任务定义](https://www.swebench.com/original.html)。

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）业务交叉面｜产出MVP、验收、上线的耗时与关键节点？</summary>
<p>关联知识点待核实。</p>
</details>

先明确最小真实用户闭环、边界及验收条件，探索→可运行原型→验证→灰度上线；使用本人实际耗时和用户反馈，原帖无数字。

<details data-knowledge-key="agent-model-fallback">
<summary>（12）业务交叉面｜LLM流量暴涨与报错，监控优化、降级回滚，实际落地何种方案？</summary>
</details>

先看请求量、任务成功与错误类型、队列等待、分位延迟和依赖耗时，区分容量不足、限流与版本退化。按已验证的策略限制并发和重试、熔断故障依赖，再选择合格备用模型、异步处理或版本回滚；各路径仍需满足权限和质量底线。

教学例子：主模型开始返回限流错误，系统先限制新请求和带抖动的有限重试；备用模型若不支持当前工具或输出格式，就保留受限状态或转异步，不能静默切换后当作完整成功。这里没有声称原项目实际部署了这些方案。

技术核对：[AWS：退避重试的适用条件](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)。

知识导航：[模型降级、Fallback 与熔断](../../../knowledge/llm/production/agent-model-fallback.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）业务交叉面｜再实习两个月会优化哪些方面？</summary>
<p>关联知识点待核实。</p>
</details>

先找真实瓶颈和用户反馈，按收益/风险排优先级，明确可验证改进，不编未来工作。

<details data-binding-status="pending_semantic_verification">
<summary>（14）业务交叉面｜常刷哪些算法，DP与贪心、硬币找零适用性？</summary>
<p>关联知识点待核实。</p>
</details>

最少硬币一般非规范面额用DP，dp[x]=min(dp[x-c]+1)；贪心需面额体系证明，例如1、3、4找6贪心4+1+1而最优3+3。原文明确本面无手撕。

<details data-binding-status="pending_semantic_verification">
<summary>（15）业务交叉面｜日常用哪些AI编码工具？</summary>
<p>关联知识点待核实。</p>
</details>

据真实版本、习惯和试验说明，不代编。

<details data-binding-status="pending_semantic_verification">
<summary>（16）业务交叉面｜AI行程规划痛点，地图API如何优化路径？</summary>
<p>关联知识点待核实。</p>
</details>

明确时间/预算/开放时段/出行方式与兴趣，使用授权地图提供的距离/时长和实际交通，按多约束路线优化并检查可达性；未知或过期信息标明，不替用户擅自预订。

<details data-binding-status="pending_semantic_verification">
<summary>（17）业务交叉面｜低代码平台如何兼顾性能灵活，是否支持自定义AI编排代码？</summary>
<p>关联知识点待核实。</p>
</details>

提供稳定组件、数据/事件契约与可验证逃生舱扩展，运行受限自定义代码和权限隔离。用性能预算、依赖缓存、增量加载、版本化及测试避免任意脚本破坏平台。

<details data-binding-status="pending_semantic_verification">
<summary>（18）业务交叉面｜AI产出代码质量差怎样解决？</summary>
<p>关联知识点待核实。</p>
</details>

先把失败定为可复现测试或明确违反的合同；给最小上下文/反例、限制修改范围，审查差异与运行测试，必要手工修复；不能靠再生成或单模型评价。

<details data-binding-status="pending_semantic_verification">
<summary>（19）业务交叉面｜地点有限制、跨城住宿安排？</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实通勤、地点和到岗意愿答，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（20）二面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实职位方向、经历和贡献介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（21）二面｜还在实习吗？</summary>
<p>关联知识点待核实。</p>
</details>

根据本人当前真实情况答。

<details data-binding-status="pending_semantic_verification">
<summary>（22）二面｜到期离职还是其他原因？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明本人情况，原帖未披露答复。

<details data-binding-status="pending_semantic_verification">
<summary>（23）二面｜视频剪辑Agent项目最大挑战？</summary>
<p>关联知识点待核实。</p>
</details>

据真实工作说明跨模态时序、素材/工具契约、资源、稳定和可验证质量问题；不替作者确定最大问题。

<details data-knowledge-key="build-agent-framework">
<summary>（24）二面｜LangChain有哪些工具调用，是否有Memory还是仅Prompt编排？</summary>
</details>

先按实际链路分别说明模型输入、工具契约与调用结果、当前会话状态及跨会话记忆。调用了框架不证明这些模块都已实现。LangGraph 用状态、节点和边表达执行及更新，适合需要分支和恢复的链路；框架选择还要看状态控制、维护成本与团队能力。

教学例子：提示词要求生成剪辑脚本，只能说明有生成步骤；若另有受校验的素材查询工具和项目状态，才分别说明工具与状态职责。保存当前脚本也不自动等于跨会话长期记忆。

技术核对：[LangGraph：Graph API 概览](https://docs.langchain.com/oss/python/langgraph/graph-api)。

知识导航：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（25）二面｜怎样保证每次调用模型的稳定？</summary>
<p>关联知识点待核实。</p>
</details>

固定接口/schema、模型/提示/工具版本，结构和业务验证、超时和有界重试、幂等与失败回报，按真实任务测成功率和波动；不承诺完全确定。

<details data-binding-status="pending_semantic_verification">
<summary>（26）二面｜文案→剪辑脚本→成片完整流程？</summary>
<p>关联知识点待核实。</p>
</details>

脚本按镜头时长/语义结构化，校验素材授权、音频/画面时标与分辨率；分镜头处理、时间轴编排、字幕、混音与编码，真实播放/质量回归后才完成。原项目实施未披露。

<details data-knowledge-key="agent-eval-framework">
<summary>（27）二面｜视频成片质量评测体系？</summary>
</details>

先拆出文案、脚本、素材处理与合成的阶段耗时，再检查可播放、分辨率、音画时间关系、字幕覆盖等可验证约束。内容相关性和观感使用明确量表与人工复核；固定输入、环境和质量要求后比较优化前后，不能只凭一次更快或主观评分证明提升。

教学例子：并行处理两个互不依赖的素材可能缩短等待，但合成后仍要检查字幕结束时间是否超出视频。原记录提到从三十分钟到五分钟，这只是面试提问中的项目说法；本文没有原始测量，不能替作者证明该收益。

技术核对：[τ-bench：用环境终态评估任务结果](https://arxiv.org/abs/2406.12045)。

知识导航：[Agent 评测原理：任务、轨迹与环境结果](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（28）二面｜单个视频30分钟缩到5分钟，哪些优化？</summary>
<p>关联知识点待核实。</p>
</details>

原帖追问给出的数字不能独立证明实测。先按素材、模型生成、剪辑/转码和队列的关键路径计量，独立片段可并行、有界并发、复用稳定素材和代理低分辨率，最终统一质量/音画验收下比较实际耗时。

<details data-binding-status="pending_semantic_verification">
<summary>（29）二面｜保证音画同步、分辨率一致、字幕完整？</summary>
<p>关联知识点待核实。</p>
</details>

采用统一时间基准，使用实际帧/音频时间戳、剪辑边界、音频重采样和目标画幅策略；字幕按句级/词级时间核不重叠、未丢剪辑片段，最终实际播放器检查首尾与转场。

<details data-binding-status="pending_semantic_verification">
<summary>（30）二面｜项目选用GPT-5.5，有没有其他模型，考量是什么？</summary>
<p>关联知识点待核实。</p>
</details>

原文提到型号，不证明真实候选训练/部署或当期最优。同任务与素材固定，比脚本结构准确、工具成功、延迟、成本和最终视频质量，记实际版本和失败；不编尝试的模型。

<details data-binding-status="pending_semantic_verification">
<summary>（31）二面｜固定自动化benchmark还是人工主观评估模型输出？</summary>
<p>关联知识点待核实。</p>
</details>

两者可结合：固定任务/确定规则检格式、同步及字段，人工盲评叙事、可读性和一致性，校准裁判、记录版本和分歧，不用一个模型分数代替实际成片。

<details data-binding-status="pending_semantic_verification">
<summary>（32）二面｜简单介绍视频生成Agent完整项目。</summary>
<p>关联知识点待核实。</p>
</details>

据真实需求、本人职责、关键时间轴/素材与工具系统、失败处理及实际可验证成品说明；不代编原项目实现。

<details data-binding-status="pending_semantic_verification">
<summary>（33）二面｜两段实习感受差异？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实环境、职责和收获答，不编公司文化。

<details data-binding-status="pending_semantic_verification">
<summary>（34）二面｜更喜欢哪种工作模式？</summary>
<p>关联知识点待核实。</p>
</details>

说明真实偏好及工作例子，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（35）二面｜最近关注的AI行业动态，印象最深是什么？</summary>
<p>关联知识点待核实。</p>
</details>

按真实时间和已核实官方原文，阐明变化与业务相关性及限制；历史面试未给具体选择，不能替当事人发明。

<details data-binding-status="pending_semantic_verification">
<summary>（36）二面｜LangGraph核心关键点？</summary>
<p>关联知识点待核实。</p>
</details>

状态、节点、边、条件路由及检查点/恢复的运行语义；还需权限、状态版本与终止，以及真实框架版本及源码。

<details data-binding-status="pending_semantic_verification">
<summary>（37）二面｜知识库体系与Vicky等工具本质区别？</summary>
<p>关联知识点待核实。</p>
</details>

原文Vicky对象不明确，不擅自映射产品。可比较知识来源、建库/更新、引用证据、权限与可验证输出，需先确认具体工具。

<details data-binding-status="pending_semantic_verification">
<summary>（38）二面｜知识库内容是否来自spec文档归纳？</summary>
<p>关联知识点待核实。</p>
</details>

按真实来源说明原文解析、结构提取、引用位置及版本；摘要候选需与原文核验，并明确未公开的实际处理。

<details data-binding-status="pending_semantic_verification">
<summary>（39）二面｜可验证知识库怎样完成验证？</summary>
<p>关联知识点待核实。</p>
</details>

每条关键事实带源文档/行或跨度/版本，验证结构与反例，独立标注召回和忠实，更新时失效并重测；事实不明确标未知。

<details data-binding-status="pending_semantic_verification">
<summary>（40）二面｜多模态与纯文本业务差别？</summary>
<p>关联知识点待核实。</p>
</details>

图像/音频/视频还包含时间、空间、信号质量、编解码和对齐，检索与证据可跨模态；模型支持范围、预处理、成本、隐私及真实验收均不同。

<details data-binding-status="pending_semantic_verification">
<summary>（41）二面｜选择LangGraph是否只取决业务场景？</summary>
<p>关联知识点待核实。</p>
</details>

业务依赖/动态状态只是因素，团队栈、框架能力、操作/调试、部署和维护成本、安全权限、已有系统兼容及任务基线都需权衡。

## 其他环节

业务交叉面反问需求到MVP环节与团队构成；二面反问推理延迟/成本、复杂任务超时与多模态实时架构。两场均自述40分钟，未确认offer。

