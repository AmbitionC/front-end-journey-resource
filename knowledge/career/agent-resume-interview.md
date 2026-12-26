简历上写“搭建了内部知识库问答系统”。可你接手时系统已经能回答问题，你补的是失败用例。被问到“哪一部分是你做的”，这一行够用吗？

可以从那条用例写起。图里列的是几种准备场景，实际面试未必按这个顺序进行。

![求职证据漏斗：简历成果要点、作品集、技术筛选、Agent 系统设计、评测调试练习、行为面试逐层加深，每一层验证的能力不同，但都要回到同一个项目的可验证事实](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-resume-interview-evidence-funnel-anim.dark.png)
*图：把这六项当成备面检查清单，不是对所有面试轮次和追问的保证。简历中的指标要说得清口径，也要有自己获准使用的证据。*

---

下面是一组虚构的练习材料。假设问答系统要求每条结论都能查到出处。团队负责检索服务，你接手的是回归测试。如果用例和评分规则都是你改的，可以这样写。

> **写法示例**　为内部知识库问答补充引用校验用例，修正只检查链接是否存在的评分规则。复验时，引用无关段落的答案不再通过。

这句话需要一组对照。固定答案“试用期 7 天”，只换引用。第一段明确写了试用期限，第二段只说如何开通试用。两条链接都有效，所以旧规则给了两个“通过”。新规则要求原文能支持结论，第二条就该失败，第一条仍应通过。

面试时可以依据获准使用的脱敏记录，解释这次修复拦住了什么。若只整理了用例，评分规则是同事改的，就把后半句换成自己实际交付的用例和复现记录。

> **30 秒答法模板**　当时要解决的是……。我接手时已有……，我负责……。因为……这个约束，我选了……。我用……做了对照，结果是……，还没验证的是……。

这是一般性的表达建议。没有测过的数字不用填，没有经历的环节可以省掉。

## 简历：让项目经历说话

### 项目描述怎么写

“使用 LangChain + OpenAI + ChromaDB 搭建了 RAG 系统。”这一行列出了选用的工具，还看不出你解决了哪个问题。篇幅有限，优先留给岗位相关的动作、判断和结果。

可以借用[MIT CAPD 的项目描述建议](https://capd.mit.edu/resources/resumes-writing-about-your-skills/)，把项目、个人行动和结果放在一起写。再看一个负责检索改造的例子。

下表是**虚构的量化示例**。假设两次评测使用相同的问题集、文档版本和标注，每题都有相关文档。每题取前 5 条，用命中的相关文档数除以该题全部相关文档数，得到 [Recall@5](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-rank-eval)，然后对各题求平均。所有数字只演示写法。

| 写法 | 示例 |
|------|------|
| 流水账（差） | 使用 LangChain 搭建了内部知识库问答系统，接入了公司文档 |
| 有结构（好） | 负责内部文档问答的检索改造，在同一标注集上从纯向量检索换成 BM25 与向量混合检索，平均 Recall@5 从 61% 提至 84% |

这行写的是检索覆盖率提高 **23 个百分点**。如果被问“所以回答更准了吗”，还得拿出答案评测。开头那个引用错误，就是检索之外还要检查的地方。

在这个虚构例子里，即便还有“平均响应延迟 1.8s”“月均成本较 Fine-tune 方案降低约 70%”两项，也不必挤进这一行。前者要交代计时起止和负载，后者要能对齐任务量、质量要求、比较周期和费用范围。缺少对照记录就删掉相应说法。

### 哪些指标值得写

- 检索/召回：Precision@K、召回率、MRR
- 生成质量：ROUGE、BERTScore，或者你自己设计的 LLM Judge 评分
- 系统性能：P50/P95 延迟、每次查询成本（Token 折算美元）
- 业务结果：解决率、人工介入率、用户满意度

### 技能栏怎么列

技能栏可以留给你能举例说明的能力。比如写“RAG 评估”，就准备好刚才那对引用用例。下面是可选方向，只挑实际做过的部分。

> LLM 应用工程（RAG 系统设计与评估、Multi-Agent 编排、Prompt 调优）；工程化（LLM 可观测性、Token 成本管控、Eval Pipeline 搭建）

## 简历附件与口头经历怎样对齐

面试官发现附件没有你刚介绍的一段经历时，先确认他看到的是哪次投递、哪版附件，再按实际发生的先后解释：当时尚未开始、尚未形成可说明的成果，还是后来补充了材料。这里只列核对方向，不能把其中一种当作自己的理由，也不能把对方没有看到理解为自己已经提交过。没有确认附件版本时，可以先说明需要核对，避免越解释越偏离事实。

[MIT 的 STAR 指南](https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/)强调使用真实经历、明确个人行动，并保持回答与申请材料一致。可据此为每段经历准备一条简短的核对记录：发生时间、材料版本、自己负责的工作、可说明的产物和当前阶段。时间线只能说明何时做过什么，项目是否上线、是否带来收益仍需各自的验证依据。

例如，**以下仅是虚构表达结构**：“您看到的附件可能是项目开始前提交的版本，我需要核对提交记录。我后来负责了字段抽取后的校验和入库接口，模型接入由同事完成；目前能确认的是内部用例通过，还没有正式上线的结果。”真实回答应删去未经确认的推测，只保留自己确实做过且可核对的部分；需要补交材料时使用对方允许的渠道，并去掉内部代码和业务隐私。

## 面试考点方向

按投递岗位选几项自查。做 AI 应用和 Agent 开发，可以从自己的项目中各找一个能讲清的判断，再沿着它准备追问。

**大模型基础**：考察你对模型行为的直觉，而不是背参数。什么因素影响生成质量？为什么会出现幻觉，工程上怎么缓解？Tokenization 对 Prompt 设计有什么影响？底子不扎实的话，先读[大模型的能力边界与可靠性闭环](../llm/basics/llm-capability-boundaries.md)和[Token、Context Window 与 KV Cache](../llm/basics/llm-token-context.md)。

**Prompt 与上下文工程**：模型给出不符合预期的输出时，你的排查路径是什么？上下文窗口怎么分配——历史对话、检索结果、工具输出、系统指令，谁的优先级高？

**RAG**：Chunking 策略怎么选？什么时候用混合检索而不是纯向量检索？怎么评估 RAG 系统的质量？面试前把[RAG 完整流程实战](../llm/rag/rag-pipeline.md)过一遍。

**Agent 架构**：ReAct 和 Planning 范式各适合什么场景？工具调用失败了，Agent 怎么处理？多轮任务的记忆存哪里、怎么检索？面试官希望看到的是你能在方案之间权衡，而不是"我用了 X 框架所以选了 X 做法"。可以先读[从零构建 Agent 运行时](../llm/agent/build-agent-framework.md)、[Agent 记忆系统](../llm/agent/agent-memory.md)和[多智能体协作与适用边界](../llm/agent/multi-agent.md)。

**工程化能力**：Agent 怎么做可重复的 Eval Pipeline？出了问题怎么溯源？Token 成本在生产里怎么控制？这些考察你有没有认真把 Agent 当成生产系统来维护。[生产级 Agent 评估系统设计](../llm/production/agent-eval-framework.md)值得仔细读。

**系统设计题**　试着设计一个多轮客服 Agent，要求能接入知识库、出错时平滑降级。也可以换成代码 Review Agent。先列出延迟、准确率和成本约束，再解释模块怎么拆、为什么这样选。

## 面试中怎么讲清楚你的项目

面试介绍比简历多出的空间，可以用来解释反例。前面的引用用例能说明评分规则会拦住一类错误。要说它能发现所有引用错误，光靠这两条用例还不够。

比如再追问“如果引用里也有 7 天，但说的是退款期呢？”数字对上了，原文仍然不能证明试用期限。若没测过，就说还不知道当前规则能否拦住它，再讲要补哪条用例。

你还需要提前准备几类追问：

- **“为什么选 X 而不是 Y”** 说出当时的约束，以及哪份对照让你做了这个判断。
- **“怎么衡量项目是否成功”** 可以用同一口径下的前后对照，也可以说明交付物通过了哪些验收、哪些效果还不知道。
- **“生产里出过什么问题”** 只做过离线实验，就说明没有生产运行记录，再选一次真实的离线失败讲定位过程。

遇到现场排障（live debugging），可以先请对方给出原问题、实际答案和引用片段。若答案正确却引用错了，先查模型收到的材料，再看引用选择与校验。没有输入记录时，就把可能原因和待查证据分开说。

## HR 与行为面试：让项目事实经得起追问

技术面讲清系统怎样运行，行为面还需要讲清你在约束下怎样做决定、怎样与人合作。[MIT CAPD 的 STAR 指南](https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews)建议使用真实经历，交代情境（Situation）、自己承担的任务（Task）、亲自采取的行动（Action）和结果（Result），把重点放在行动上。[Amazon 的官方面试建议](https://www.aboutamazon.com/news/workplace/amazon-interview-best-tips)也强调具体经历与个人贡献。这里借用的是表达方法，不能据此推断其他公司的评分规则或招聘安排。

### 个人贡献与团队帮助怎样同时讲清

先建立一张项目事实表，再准备口头表达。事实表可以只留在个人备考笔记中；公司代码、内部日志和未公开文档不能因为面试而直接外发。

| 需要说明的事实 | 可以核对的材料或边界 |
| --- | --- |
| 接手前已经有什么 | 当时的系统版本、已有接口与遗留问题，区分接手和从零建设 |
| 你负责什么 | 自己完成的设计、提交、评审、故障定位、用例或验证，说明实际做了哪一部分 |
| 谁帮助过你 | 对方提出的方向、评审意见或资源支持，以及你据此完成的工作 |
| 成果到了哪一步 | Demo、内部试用、灰度或正式使用分别说明；未上线就如实说未上线 |
| 哪个判断最困难 | 约束、备选方案、取舍依据、验证结果和仍未解决的问题 |

下面是**虚构的表达示例，不是某位候选人的现场经历**：“项目已有检索链路，我负责补充失败分类与回归用例。导师在评审中指出只看最终回答会漏掉工具错误；我据此补充工具结果核对，整理失败样本并完成回归。集成与发布由其他同事负责，我只能确认自己的改动通过内部验收，不能把团队上线后的全部效果算成个人成果。”

承认指导不会抵消个人贡献，关键是准确说明建议由谁提出、哪些判断和工作由自己完成。团队成果可以作为背景，但要单独说明自己负责的部分；量化结果还要交代样本量、基线与评测条件。结果没有收益数字时，可以讲清验收对象、可复现用例与交付状态；不要把“预计节省”写成已经实现的收益。如何建立基线与结果证据，可继续阅读[用业务指标证明 Agent 项目价值](agent-project-evaluation.md)；作品展示方式见[Agent 项目与作品集设计](agent-project-portfolio.md)。

### 技术探索与交付目标冲突时怎样回答

先说明冲突发生时的共同目标与硬约束，再解释自己的方案为什么超出当前交付范围。回答中要出现真实的沟通和取舍：和负责人确认必须交付的能力与验收条件，比较最小可交付方案和探索方案的成本、风险，把暂不影响交付的验证放到后续计划。对权限、安全、质量的必要要求不能简单以赶进度为由删掉；无法同时满足时，应及时让有决策责任的人确认调整范围或延期。

**虚构示例**：“我希望尝试多智能体，但当前目标是交付可验证的单流程。评审后，我先用现有链路完成必要功能与回归，把多智能体实验另列为候选任务，写明要验证的问题与停止条件；实验没有达到可解释、可维护的要求，就不并入交付。”这个例子展示决策结构，实际回答必须换成自己发生过的事件，不可声称因此取得了未测量的提效。

被安排不感兴趣的工作时，也先解释它与团队目标的关系、自己的交付责任，再说明怎样学习、争取反馈或协商后续方向。可以坦诚偏好，但“我都愿意做”不足以说明行动；也不必把一次分歧包装成双方都满意的故事。

### 时间与压力问题需要什么证据

“我会管理时间”过于抽象。选一次真实的任务冲突，说明交付期限、依赖关系、当时可用时间和风险，再讲自己取消、延后或缩减了什么。个人项目应使用有权使用的时间、数据和设备；不能把挤占本职交付或持续超负荷当作能力证明。

**虚构示例**：“一次联调与个人项目计划发生冲突。我先确认联调依赖和阻塞项，把个人项目的新功能延后，只保留复现问题所需的最小用例，并提前同步调整后的安排。”回答还应补上真实结果：交付了什么、留下了什么问题、之后怎样改进。如果任务仍然延期，就解释原因与补救，不补写圆满结局。压力题同样按“触发情境—识别风险—具体行动—真实结果”展开；需要帮助时，说清向谁求助、带去了哪些信息、如何落实反馈。

### 已有留用意向，为什么仍看其他机会

先准确区分意向沟通、书面意向和正式 offer，再说明继续了解机会的真实原因。可以围绕工作内容、职责边界、培养方式和长期方向解释自己仍要确认的条件，并指出当前机会已经满足什么、尚有哪些信息待核实。不要把意向描述成已确定的正式 offer，不虚构竞争机会、承诺或薪资条件，也不靠贬低原团队证明动机。

**虚构示例**：“我已收到留用意向，正式职责与安排仍在沟通。我希望进一步了解不同岗位的工程责任和培养方式，再根据实际信息作选择；现有工作与交接会按约定完成。”只有这些事实确实成立时，才可用于自己的回答。对于其他流程、工作地点偏好和可到岗时间，也只说明已确认的状态、现实约束与可履行的安排；不必暴露无关个人信息。

教育背景、经历空档和技术栈确认也遵循同一原则：回答与岗位有关的事实，说明阶段选择与后续行动，记不清的数据先核对。实习收获应以具体案例说明认识如何变化；“用了某语言”本身不能证明语言熟练度，也不能证明大模型项目已经创造业务价值。

### 自我介绍与毕设：先说相关事实，再说当前阶段

[Harvard MCS 的面试指南](https://careerservices.fas.harvard.edu/resources/interviewing/)建议熟悉简历中的经历，包括毕业课题，并说明它们与申请岗位的关系。准备自我介绍时，可以先交代当前方向，选一段相关经历说明自己的工作和结果，再说明申请动机；不必把简历从头复述一遍。

毕设介绍则分别回答“研究什么、自己做什么、做到哪一步”。论文进度和学校要求应按已确认的节点说明，分清已完成工作、待验证结果与后续计划。能否按时毕业或到岗仍取决于实际安排，不能用计划代替完成证明。

### 求职方向、择业因素与反问怎样连起来

选择 Agent、后端或算法方向时，先看目标岗位要交付什么，再用真实经历说明自己为什么愿意且能够承担这些任务。方向名称可能交叉；“没有投算法岗”需要本人说明真实考虑，不能从项目标签替人推断。可结合[Agent 工程师的职责与岗位方向](agent-role-landscape.md)核对任务差异。

择业因素可先选两三项排序，说明工作内容、成长支持或地点等条件怎样影响选择，再区分必须满足的约束和可以讨论的偏好。把尚不清楚的条件变成反问，例如“入职初期希望我解决什么问题”“新人如何获得反馈”，最后确认下一步流程。Harvard MCS 将反问视为获得决策信息的机会；以上组织方法是编辑建议，不是某家公司的评分标准，也不能代替个人事实。

## 没有实习项目，跟着教程做的项目怎么讲

教程项目也能写。把教程原有的部分和自己补做的部分分开，方便别人判断你的实际工作。

- **标明来源**。从教程复现起步，就说清复现到哪一步。
- **讲你在教程之外做了什么**：换了什么场景、加了哪个工具、发现并修了哪个 bug、补了哪些评测用例。这些才是你的东西。
- **数字要能复现**：简历上写的每个指标，都要能说清是哪份数据、跑了几次、基线是多少。
- **准备一个「第一版的缺点」**：说出你最早的实现哪里不行、怎么发现的、改了什么。这比任何形容词都有说服力。

以站内[项目实战](https://www.agent-journey.cn/project/general-agent)为例，跟着教程跑通通用 Agent，可以写“复现”。有了自己补的失败用例、代码差异和复验记录，再具体说明改了什么。

## 最后

投递前，挑简历里最想让对方追问的一行。试着用一条能复核的结果回答“凭什么这么说”，再用一个反例回答“这还不能说明什么”。讲不清的地方，回去查记录，或把结论写小一点。

## 练一练

### 高频考点题 1：哪条项目描述更好

下面哪条简历项目描述最好？

- A. 写清业务问题、做法和在标注集上的前后对比，并说明测试集和基线
- B. 熟悉 Prompt Engineering、RAG、Agent 框架
- C. 使用 LangChain + OpenAI + ChromaDB 搭建了企业级 RAG 系统，支持多轮对话
- D. 负责公司 AI 项目的全部工作

**答案：A。** 好的描述有问题背景、关键决策和可量化结果，数字要能说明测试集和基线。C 是工具清单，B 人人都能写，D 夸大且无法核实。

### 高频考点题 2：技能栏怎么列

技能栏的原则是？

- A. 列得越多越好，把接触过的框架和工具都写上，显得全面
- B. 只列框架名
- C. 列你能被追问的，没真正用过的别列
- D. 把 JD 里出现的关键词全部抄上去，提高简历筛选的命中率

**答案：C。** 面试官会顺着技能栏追问，列了答不上来比不列更伤。

### 高频考点题 3：没有收益数字怎么办

项目只做到了内部试用，没有线上收益数据。面试时应该怎么讲？

- A. 估一个看起来合理的提升比例，面试官一般不会追问细节
- B. 避开这个项目不谈
- C. 说「效果很好，用户都很满意」
- D. 如实说明做到哪一步，用离线评测等可核对的证据说明效果

**答案：D。** Demo、内部试用、灰度、正式使用要分开说，未上线就如实说未上线。补造数字一被追问就露馅。

## 出现于（热度来源）

补充复习导航（不计热度）：

- [阿里云 Agent 开发秋招一面](../../interview/alibaba/ai/alibaba-ai-1.md)
- [阿里国际 Accio Agent 算法一面：数据合成、任务环境与 GUI Agent](../../interview/alibaba/ai/alibaba-ai-3.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../interview/alibaba/ai/alibaba-ai-6.md)

<!-- interview-source-history:start -->
- [字节 AIDP 后端实习二面：多 Agent、RAG 与字符串](../../interview/bytedance/base/bytedance-base-84.md)
- [阿里云后端与 Agent HR 面：个人贡献、协作与求职动机](../../interview/alibaba/ai/alibaba-ai-29.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../interview/bytedance/base/bytedance-base-53.md)
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../interview/bytedance/base/bytedance-base-36.md)
- [小红书 AI 应用一面：RAG 评测、Skill 与平方根](../../interview/redbook/ai/redbook-ai-20.md)
- [阿里云 AI 产品一面：模型基础、需求优先级与产品定位](../../interview/alibaba/ai/alibaba-ai-27.md)
- [蚂蚁 Agent 一二面：Code Agent 与应用开发](../../interview/antfin/ai/antfin-ai-2.md)
- [MiniMax 平台研发一面：数据可靠性、反馈闭环与 GMP](../../interview/minimax/ai/minimax-ai-1.md)
- [字节全栈一面：RAG、Java 与线程池](../../interview/bytedance/base/bytedance-base-37.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../interview/bytedance/base/bytedance-base-48.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../interview/bytedance/base/bytedance-base-43.md)
- [美团大模型应用实习一面：归一化、QLoRA 与推理](../../interview/meituan/ai/meituan-ai-17.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../interview/bytedance/base/bytedance-base-50.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../interview/bytedance/base/bytedance-base-41.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../interview/bytedance/base/bytedance-base-32.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../interview/bytedance/base/bytedance-base-80.md)
- [快手 Agent 开发二面关联题单：Hooks、锁与设计模式](../../interview/kuaishou/ai/kuaishou-ai-22.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../interview/bytedance/base/bytedance-base-24.md)
- [字节全栈实习：Session、权限与前端基础](../../interview/bytedance/base/bytedance-base-46.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../interview/bytedance/base/bytedance-base-39.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../interview/bytedance/base/bytedance-base-34.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../interview/alibaba/ai/alibaba-ai-37.md)
- [小红书增长方向一、二面：Harness、ReAct 与研究贡献](../../interview/redbook/ai/redbook-ai-23.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../interview/bytedance/base/bytedance-base-53.md)
- [字节后端与 Agent HR 面：能力复用、主动性与日常 AI 实践](../../interview/bytedance/base/bytedance-base-83.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../interview/bytedance/base/bytedance-base-22.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../interview/tencent/ai/tencent-ai-29.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../interview/bytedance/base/bytedance-base-56.md)
- [字节 Agent 实习：生成质量、多智能体与缓存](../../interview/bytedance/base/bytedance-base-52.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../interview/alibaba/ai/alibaba-ai-36.md)
- [网易后端开发秋招一面：缓存一致性、死锁与分布式锁](../../interview/netease/base/netease-base-1.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../interview/bytedance/base/bytedance-base-45.md)
- [华为 AI 应用三面：工程项目与 AI 编程](../../interview/huawei/ai/huawei-ai-5.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../interview/antfin/ai/antfin-ai-6.md)
- [拼多多 HR 面：求职方向、毕业安排与双向沟通](../../interview/pinduoduo/hr/pdd-hr-1.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../interview/bytedance/base/bytedance-base-38.md)
- [滴滴后端二面：CR Agent、Spec 与 AI Coding 场景](../../interview/didi/ai/didi-ai-1.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../interview/bytedance/base/bytedance-base-40.md)
- [字节全栈：预请求、列表复用与 ThreadLocal](../../interview/bytedance/base/bytedance-base-44.md)
- [科大讯飞 Java 开发一面：Agent 项目与 AI 编程复盘](../../interview/iflytek/java/iflytek-java-1.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../interview/bytedance/base/bytedance-base-49.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../interview/bytedance/base/bytedance-base-47.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [Using the STAR method for your next behavioral interview — MIT CAPD](https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews)
- [An Amazon recruiting manager offers his 3 best tips for a successful job interview — About Amazon](https://www.aboutamazon.com/news/workplace/amazon-interview-best-tips)

- [Interviewing — Harvard Mignone Center for Career Success](https://careerservices.fas.harvard.edu/resources/interviewing/)
