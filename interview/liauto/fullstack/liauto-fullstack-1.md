问题选自作者自述的面试记录。以下短答用于备面讲解，不代表作者当场作答；按原帖可见连续提问记录，具体个人经历和运行配置未公开不补。原帖标注10.09，未确认面试年份；

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

据真实方向、经历及可核验成果说明。

<details data-binding-status="pending_semantic_verification">
<summary>（2）从什么时候开始用Coding Agent？</summary>
<p>关联知识点待核实。</p>
</details>

以本人实际使用时间和任务说明，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（3）百度用Codex/Claude走订阅还是API？</summary>
<p>关联知识点待核实。</p>
</details>

按实际采购/授权方式回答，原帖未披露，不推断账单或内部凭据。

<details data-binding-status="pending_semantic_verification">
<summary>（4）内部AI工具有哪些额外功能？</summary>
<p>关联知识点待核实。</p>
</details>

依据本人实际用到的能力、访问边界和验证说明，不能猜公司内部系统。

<details data-binding-status="pending_semantic_verification">
<summary>（5）近一年不同模型/工具实际体感？</summary>
<p>关联知识点待核实。</p>
</details>

真实使用任务与版本下说变化、失败和成本，保持同场景对比而不是用品牌排名。

<details data-binding-status="pending_semantic_verification">
<summary>（6）实习涉及多少Repo，哪些个人完成/团队协作？</summary>
<p>关联知识点待核实。</p>
</details>

按真实仓库数、个人职责、已有代码或协作说明，不编数量。

<details data-knowledge-key="agent-skill-design">
<summary>（7）团队共享知识库和Skill如何维护？</summary>
</details>

把稳定团队规范、仓库特有约束和当前任务状态分层管理，文档有负责人、版本和适用范围；新任务按需检索对应仓库信息。Skill Hub需有审查、发布版本、安装来源和回滚机制，跨项目复用前仍要核对权限与依赖，不能把所有内部背景一次性塞进每个会话。

<details data-binding-status="pending_semantic_verification">
<summary>（8）Skill Hub怎样上传好Skill并让使用者拉取？</summary>
<p>关联知识点待核实。</p>
</details>

候选版本经owner审查、触发/反例及来源验证后不可变发布；宿主按可信版本安装，检查权限依赖，提供更新、撤销和回滚，而非任意执行第三方脚本。

<details data-binding-status="pending_semantic_verification">
<summary>（9）10—20多个Repo怎么共享项目背景知识？</summary>
<p>关联知识点待核实。</p>
</details>

分团队稳定规范和各仓库负责人/版本/路径约束，按仓库作用域与任务检索，依赖关系带真实代码证据；权限隔离不默认共享所有内部信息。

<details data-binding-status="pending_semantic_verification">
<summary>（10）怎样沉淀和共享背景，避免每个新任务重复交代？</summary>
<p>关联知识点待核实。</p>
</details>

把经验证的合同、关键决策、真实测试和失败例留为版本化文档或Skill，指向源代码，按需召回时核适用范围和有效期。

<details data-binding-status="pending_semantic_verification">
<summary>（11）用过知识图谱/RAG/Memory等第三方插件吗？</summary>
<p>关联知识点待核实。</p>
</details>

依据真实使用及具体用途说明；第三方插件安装和工具权限设受控来源、版本及审查，不夸实际未用能力。

<details data-knowledge-key="agent-human-in-loop">
<summary>（12）人在AI开发过程主要参与哪些环节？</summary>
</details>

人负责目标与验收口径、关键取舍以及被授权的高风险动作。系统在明确状态暂停，展示具体diff、测试结果与待决选项，批准应绑定当前版本与参数；恢复前再次检查状态是否变化。发一条通知和获得明确批准是不同事件。

<details data-binding-status="pending_semantic_verification">
<summary>（13）ai-pipeline关键节点怎样定义，发消息还是暂停？</summary>
<p>关联知识点待核实。</p>
</details>

原题给 analyze→inject→generate→lint→review_loop→final_report。对需求矛盾、危险副作用、权限变化、验证失败、模糊验收设审批/暂停；持久状态记录请求及版本，恢复后复核审批仍对应实际动作。

<details data-knowledge-key="agent-test-pyramid">
<summary>（14）测试和验收环节在哪？</summary>
</details>

单元测试验证局部逻辑与边界，集成测试验证模块和真实合同，端到端验证用户可观察的完整流程。根据风险分层，回归需覆盖失败、取消、权限和恢复；lint及模型自审都不能替代测试或验收。运行时间由项目真实记录给出，不代作者编造。

<details data-binding-status="pending_semantic_verification">
<summary>（15）generate后跑单测还是集成测试？</summary>
<p>关联知识点待核实。</p>
</details>

按改动风险与依赖分别做纯函数/模块单测、真实接口/数据库集成与关键用户E2E；原帖没披露实际测试范围或结果。

<details data-binding-status="pending_semantic_verification">
<summary>（16）端到端一轮多长时间？</summary>
<p>关联知识点待核实。</p>
</details>

按真实环境、场景数、串并行、数据和资源报告实际分位或总时长，原帖未给数字。

<details data-binding-status="pending_semantic_verification">
<summary>（17）完整AI开发流程及SDD用法？</summary>
<p>关联知识点待核实。</p>
</details>

需求/spec与验收规则→读仓库和方案→小步编码→实际测试/审查→受控上线与回滚；SDD强调先固定可检合同，并非生成文档即完成。

<details data-knowledge-key="agent-test-pyramid">
<summary>（18）为何不让Agent做测试，人工卡点？</summary>
</details>

测试需要明确预期、可控制环境和可观察结果。缺少业务规则、外部系统权限、稳定测试数据或视觉判断标准时，Agent可能只能完成部分自动化。把人工发现的问题转成可重放场景、可检查属性和受控工具，再逐步扩大覆盖，不把“让模型看一遍”当验收。

<details data-binding-status="pending_semantic_verification">
<summary>（19）端到端细节可怎样告诉Agent？</summary>
<p>关联知识点待核实。</p>
</details>

用版本化场景测试/fixture、真实环境入口、必要授权、数据与断言、截图/日志证据以及失败退出条件，缺账号/设备就不伪装已验。

<details data-knowledge-key="agent-feedback-loop">
<summary>（20）ai-pipeline如何将代码问题转规则反哺自进化？</summary>
</details>

保存脱敏失败案例，定位错误来自规范缺失、工具合同还是实现，再提出可泛化规则并通过相邻案例回归。规则有版本、适用边界和撤回条件，先评测再发布；不能让一次模型自评直接改写全部开发流程。

<details data-binding-status="pending_semantic_verification">
<summary>（21）代码不符合引擎规范，AI怎样发现，采集机制？</summary>
<p>关联知识点待核实。</p>
</details>

规范转为确定性lint/type-check/契约测试，模型审查补开放语义，保存实际违规位置、规则版本与复现；不把模型批评直接当事实，用户实际平台细节未知。

<details data-binding-status="pending_semantic_verification">
<summary>（22）ai-pipeline是平台、Skill、submodule还是插件？</summary>
<p>关联知识点待核实。</p>
</details>

按真实交付形态和运行边界回答，可区分版本化代码、运行入口与Skill指导，从原文不能断定是何种具体实现。

<details data-binding-status="pending_semantic_verification">
<summary>（23）用过Claude/Codex插件？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明具体插件版本、任务、效果及权限，无公开原答。

<details data-binding-status="pending_semantic_verification">
<summary>（24）了解哪些类似插件或机制？</summary>
<p>关联知识点待核实。</p>
</details>

可按实际宿主区分扩展/钩子、Skill说明、工具协议和可执行沙箱；产品具体版本需要官方/源码核验，不猜机制。

<details data-knowledge-key="agent-skill-design">
<summary>（25）MCP和Skill差异，何时选？</summary>
</details>

MCP主要规范主机、客户端与服务之间的能力交互；Skill通常承载可按需加载的任务说明及资源，具体运行机制由宿主决定。需要受控访问外部能力时看工具和协议，需要复用流程知识时看Skill，二者可组合；不能说Skill文件在所有宿主里都必然整份预先注入，也不能说MCP自动没有上下文成本。

<details data-binding-status="pending_semantic_verification">
<summary>（26）日常用法和上下文差异？</summary>
<p>关联知识点待核实。</p>
</details>

MCP提供标准工具/资源接口，模型可见描述/schema依宿主选择；Skill先描述后按需加载任务规则/资源，两者实际token开销受加载策略、调用次数和结果大小控制。

<details data-binding-status="pending_semantic_verification">
<summary>（27）Skill整个文件起初全部读入吗？</summary>
<p>关联知识点待核实。</p>
</details>

渐进式披露宿主常先读元信息，命中后读正文及必要资源；不是所有宿主都严格相同，不能断言每轮全量注入。

<details data-binding-status="pending_semantic_verification">
<summary>（28）百度实习有哪些挑战？</summary>
<p>关联知识点待核实。</p>
</details>

据本人真实业务和困难、处理过程和可验证结果答。

<details data-binding-status="pending_semantic_verification">
<summary>（29）一次出数时长及数据量级？</summary>
<p>关联知识点待核实。</p>
</details>

据真实扫描行/字节、查询条件、耗时和并发统计回答，原文没给值。

<details data-binding-status="pending_semantic_verification">
<summary>（30）Temporal引擎是本人引入还是已有？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明团队已有及个人贡献，原帖未披露。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（31）Temporal Workflow/Activity如何拆分、各职责和数量？</summary>
</details>

Workflow表达可重放的编排决定、等待和状态推进，Activity承担外部I/O或非确定性工作。按重试、超时、幂等和业务责任拆Activity，并记录可能已发生但回执丢失的副作用；不能在工作流重放时再次任意调用外部模型或接口。

<details data-binding-status="pending_semantic_verification">
<summary>（32）根据什么拆Activity，为什么？</summary>
<p>关联知识点待核实。</p>
</details>

使副作用/外部依赖、独立重试、隔离超时和结果边界明确；Workflow的确定性协调与Activity外部执行分离，Activity重试应幂等，过多碎片增加状态/开销。

<details data-binding-status="pending_semantic_verification">
<summary>（33）品牌粗筛和子品牌细粒度为何两步？</summary>
<p>关联知识点待核实。</p>
</details>

先缩小候选降低后续成本，但首阶段漏选会阻断细粒度结果；用真实覆盖/召回、耗时及歧义/回退评估，不能仅凭层数证明质量。

<details data-binding-status="pending_semantic_verification">
<summary>（34）从哪个平台查询数据？</summary>
<p>关联知识点待核实。</p>
</details>

据真实平台与访问权限说明，不猜内部系统。

<details data-binding-status="pending_semantic_verification">
<summary>（35）Offer情况。</summary>
<p>关联知识点待核实。</p>
</details>

只按本人真实状态、可披露范围说明。

## 其他环节

候选人反问部门业务、AI发展和学习建议，现场转述不作企业一致政策。

