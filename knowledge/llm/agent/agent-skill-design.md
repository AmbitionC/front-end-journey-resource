假设团队装了一个发票 Skill，要求提取金额时附上原页码。把 PDF 交给 Agent，金额对了，页码却没了。是没找到这份说明，还是读到了却漏做了一步？只看输出分不出来。

Skill 把一类任务的步骤和验收标准写成可复用的说明，供 Agent 按需加载。排查这次漏项，得分别看文件、宿主的可用目录和这次任务实际读到的正文。

## Skill、提示词工程、MCP 与 RAG 的分工

四个概念常被混谈，但各自解决不同层面的问题：

| 概念 | 解决的问题 | 作用层面 |
|---|---|---|
| 提示词工程 | 怎样设计指令、示例、格式与上下文 | 可用于一次或一类任务的交互设计 |
| **Skill** | **这类任务该怎么做，且能复用** | 一类任务的做法沉淀 |
| MCP | 外部工具与数据怎么标准化接入 | 连接与发现协议 |
| RAG | 与问题相关的外部证据从哪来、如何支撑输出 | 上下文的证据供给，可来自公开或私有资料 |

一句话概括：**MCP 管「怎么连」，Skill 管「怎么做」，RAG 管「拿什么事实」，提示词工程管「怎样设计交互」**。它们可以叠加——一个 Skill 完全可以规定「先用 RAG 查内部规范，再调某个 MCP 工具落库」。

与[上下文工程](context-engineering.md)的关系：上下文工程关心「窗口里放什么」，Skill 是其中一种**可寻址、可按需调入**的内容单元。

## 渐进式披露：让上下文预算与 Skill 数量解耦

朴素做法是把所有 Skill 正文都塞进 System Prompt，Skill 一多上下文就爆。渐进式披露（progressive disclosure）把加载拆成层次，用多少读多少：

1. **元信息层**：先提供名称、用途和触发边界，作为路由目录；实际展示范围与 token 开销取决于宿主的目录预算。
2. **正文层（命中后）**：确定使用后才加载完整说明书——步骤、规范、判断标准。
3. **资源层（按需）**：正文引用的参考文件、脚本、模板，真正需要时才读取或执行。

在“所有描述均进入上下文”的简化模型中，目录开销随描述总量增长，而非所有正文总量；数量大时仍需候选检索、描述预算和误触发评测，不能由“有 100 个 Skill”推断一定可控。这与上下文工程里的 JIT 加载有共同思路，具体行为以宿主为准。

### 懒加载的可执行链路

如果团队自建注册中心，希望查清一次任务选了哪一版、用了哪些资源，可以把发现、选择和执行分开。下面的注册表、精排和权限绑定都由应用实现。

1. **发现**：从受信任注册表读取 `skill_id`、描述、版本、入口、权限与内容哈希；
2. **候选召回**：先用规则、标签或检索得到小候选集，禁止模型凭空指定未注册 Skill；
3. **精排与阈值**：结合任务、当前状态和冲突项选择；低置信时澄清或不用 Skill；
4. **正文加载**：只读取命中版本的主说明，引用资源继续按需加载；
5. **完整性与来源校验**：校验版本、hash、签名/发布者、依赖和许可证，拒绝运行期被替换的内容；
6. **权限绑定**：Skill 只能请求声明过的工具，真正授权仍由执行层按用户和资源判断；
7. **记录与评测**：Trace 保存候选、选择原因、最终版本、读取资源和结果，便于回归与回滚。

缓存元信息时用 registry revision 或 ETag 失效；正文缓存键包含 `skill_id@version + contentHash`。常规兼容更新后，在途 Run 可固定旧版本，新 Run 才看到新索引；紧急安全撤销则按策略暂停或取消相关任务并核对已产生的副作用，避免一半流程使用旧规则、一半使用新规则。

### 数百个 Skill：领域只是候选标签

[Agent Skills 格式规范](https://agentskills.io/specification)把名称与描述、完整正文、按需资源分层加载；它没有规定业务领域必须互斥，也没有保证只选一个领域就能找到正确 Skill。领域分类可以缩小候选集，不能成为权限边界或任务完成的证据。下面是可实现的工程取舍，并非规范要求的统一路由算法：

| 任务与目录的关系 | 处理方式 | 需要验证什么 |
|---|---|---|
| 领域明确、候选可区分 | 先读少量描述，再加载命中正文 | 描述是否覆盖真实输入、输出和不适用条件 |
| 两个领域都相关 | 允许多标签召回，按子任务选择必要 Skill | 依赖、执行顺序与输入输出是否兼容 |
| 初选领域后发现缺能力或前提不符 | 返回允许目录，扩大一次候选范围或澄清 | 是否保留原目标、已完成动作和版本，避免重复执行 |
| 所有候选都不合适 | 明确无匹配，按任务约定交还或澄清 | 是否停止猜选，是否仍遵守原权限与预算 |

例如“查订单异常后准备客户说明”同时涉及只读数据分析和文字撰写，不能因先选了分析领域就永远看不到写作能力。可以分解成有依赖的两个子任务，只加载各自需要的正文；准备说明不自动授权发送消息。若某个 Skill 已产生写操作，改选前先核对原操作结果，不能把错域重选变成重新执行整个任务。

回退次数、候选数量与加载 token 应有任务预算。用单领域、跨领域、描述相近但不适用、无匹配等用例，分别评估候选覆盖、最终选中、正文遵循和任务结果；同时记载总 token、重选次数与耗时。[官方描述优化指南](https://agentskills.io/skill-creation/optimizing-descriptions)强调相近但不应触发的负例，以及固定训练与验证切分；触发正确还需继续检查输出质量。只有 token 下降而跨领域任务失败增加，不能算优化成功。目录、模型或描述更新后重新评测；给领域换名字不能修复真实能力重叠。

## PDF 任务何时需要 Skill，何时直接调 Tool

Tool 提供可调用的操作，例如“提取指定 PDF 的文本”；Skill 保存围绕操作的任务做法，例如先判断是否扫描件、选择文本提取或 OCR、保留页码和来源、校验表格与关键字段，最后按要求交付。Skill 可以调用 Tool，封装 Skill 不会让解析器本身更准确，也不会自动获得文件或网络权限。[Agent Skills 格式规范](https://agentskills.io/specification)允许说明附带脚本、参考资料和资源；下面的 PDF 分工是应用设计示例。

| 任务 | 合适的组织方式 | 验收重点 |
|---|---|---|
| 输入稳定，只需调用已知解析器抽取文字 | 直接调用 Tool 或普通代码 | 页数、文字提取结果、失败状态 |
| 扫描件、表格、图片混合，需按条件选路径并反复检查 | Skill 说明流程，调用解析、OCR 与检查工具 | 页码可追溯、关键字段未漏、失败有明确出口 |
| 同一类 PDF 任务由多人反复执行 | 版本化 Skill 复用步骤和验收标准 | 固定样例回归、依赖兼容、升级可回退 |

例如发票提取不能只以“解析器返回 200”为完成：文本提取为空时进入 OCR，金额与币种保留原页引用，必填字段缺失时返回待核对；不要让模型猜出一个数字补齐。若已有单个工具完整承担这些步骤并输出可验证结果，就无需为了名词再包一层 Skill。

Skill 的收益是步骤、资源和质量标准可复用，代价是路由可能误触发、说明会过期、额外读取和执行增加成本，附带脚本还带来依赖与供应链风险。因此应分别评测“选对 Skill”“遵循步骤”“工具执行正确”“最终任务完成”。

![Skill 把任务步骤与验收标准交给 Agent 按需加载，Agent 调用受控工具，运行时在执行前检查输入和权限，工具结果回来后按标准验收；已预批准工具也由宿主策略约束，安装 Skill 本身不等于获得工具权限](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-skill-design-pdf-boundary-v1.dark.png)
*图：说明书定义做法，工具完成操作，运行时依据当前宿主策略判定权限（可能包含预批准）；结果仍需验收。*

## 安装完成要验证宿主确实能发现和执行

按 [Agent Skills 格式规范](https://agentskills.io/specification)，`SKILL.md` 开头要有 YAML 元信息，`name` 和 `description` 必填，`name` 要与父目录名一致。后面是 Markdown 正文，脚本和参考资料可选。规范建议正文少于 5,000 token、主文件少于 500 行，不能把它们当成所有宿主的强制截断线。安装位置和刷新方式取决于宿主。

例如 [Claude Code](https://code.claude.com/docs/en/skills) 允许省略这两个字段，缺名称时默认用目录名，缺描述时可用正文首个非空行。能在这个宿主里加载，仍需另查是否符合通用格式。

按[官方接入指南](https://agentskills.io/client-implementation/adding-skills-support)区分发现和激活。排查发票例子时，依次找三份证据。

1. **文件存在**。核对来源、版本、入口和引用文件，确认这份正文确实要求附页码。
2. **宿主已发现**。从宿主提供的列表或诊断信息核对名称和来源，排除装错目录或同名覆盖。
3. **本次任务已加载**。不点名 Skill，请它“提取发票金额并附原页码”。查调用或读取记录，确认加载了哪份正文，再核对解析工具是否返回页码、输出是否保留了它。没有加载记录时，不能只凭答案猜是否调用。

若点名能用、自然提问却不触发，先查是否允许自动调用。比如 Claude Code 中 `disable-model-invocation: true` 会阻止自动加载。若原本就允许自动调用，再用同一份 PDF 试“只统计页数”，看是否误触发了发票提取流程。

通用规范把 `allowed-tools` 列为实验字段。以 Claude Code 的[工具预批准说明](https://code.claude.com/docs/en/skills#pre-approve-tools-for-a-skill)为例，当前文档中的本地 Skill 获调用后，可让列出的工具在限定阶段免去逐次确认；主会话该回合结束、用户发下一条消息后清除临时授予。未列出的工具仍按常规权限设置处理，托管策略可以忽略该字段，自动批准判断也可能拦截某命令。审查第三方 Skill 时要检查这个字段。脚本依赖、文件访问和外部业务授权还得分别核对。

## 热插拔：不重启地新增、更新与下线

先分清**发现文件变化**和**更新任务已读的内容**。例如 Claude Code 在常规模式下会监测 `~/.claude/skills/` 和项目 `.claude/skills/` 中的 `SKILL.md` 文本变化，bare 模式除外。按[正文的加载与保留规则](https://code.claude.com/docs/en/skills#skill-content-lifecycle)，已调用的说明会进入对话，后续轮次不会自动重读文件。

假设旧版只要金额，新版加了页码。要判断更新是否生效，可比较旧会话里先前加载的正文与新会话重新调用时加载的正文。若要让在途任务始终沿用旧版、新任务统一切到新版，就要另做版本绑定。下面是一种自建方案。

1. **发现**：扫描 skill 目录或注册中心，读取清单（名称、描述、版本、入口、依赖）。
2. **校验**：schema 校验，检查名称唯一、版本合法、依赖可满足；不合法直接拒绝装载，不影响已有 Skill。
3. **注册**：把元信息写入路由索引，正文不加载。
4. **生效**：原子替换索引条目（要么成功要么回滚）；常规升级可让在途任务使用已绑定旧版本，新任务使用新版本。
5. **卸载**：从索引移除；常规下线可等待在途任务结束后释放，紧急安全撤销须另按策略暂停或取消并核对副作用。

## 版本治理：升级不破坏历史任务

动态 Skill 最大的风险是「今天改了说明书，昨天的任务无法复现」。做法是**不可变版本 + 显式绑定**：

- 语义化版本，**已发布版本不可变**，升级即发布新版本而非原地覆盖。
- 任务开始时记录所用 `skill_id@version` 并在整个运行期 pin 住，以锁定制品这一项变量；模型、依赖、数据和外部工具状态也需记录，不能因此保证整个任务可复现。
- 保持向后兼容契约：名称、描述语义、输入输出结构不随意改；破坏性变更升 major 并保留旧版一段时间。
- 灰度放量并验证版本回退路径；升级前跑路由评测与端到端回归，恢复时长按实际系统测量。

依赖同理：在清单中**显式声明**依赖的工具、其它 Skill 及版本范围，装载时做依赖解析与环检测，缺依赖即拒绝装载。设计上倾向扁平、少依赖——Skill 之间尽量通过明确的输入输出协作，而非深度耦合的调用链。

## 什么样的 Skill 算高质量

- **描述具判别性**：一句话说清「什么时候用、什么时候不用」。描述会影响是否加载，应配合候选召回、权限约束与真实任务评测检查路由质量。
- **单一职责**：一个 Skill 只解决一类任务；大而全既难路由又难维护。
- **步骤可执行**：给出明确流程与判断标准，而不是笼统建议。
- **边界清晰**：写明前置条件、不适用场景、失败时的处理。
- **可评测**：配套用例，能量化回答「这次改动让它变好了吗」。
- **上下文经济**：正文精炼，重资料下沉到资源层按需读取。

规模化后如何提升选中率（召回、准确、F1），属于路由问题，见[工具发现、选择与路由](agent-tool-selection.md)。Skill 选择可借用候选检索与精排，但不是所有宿主都采用同一算法；技能触发、正文遵循和工具执行仍需分别评测。

## SkillHub 的发布与运行门禁

当 Skill 从团队内文件扩展成可共享的 SkillHub 资产，治理对象就不只是说明书，还包括它能执行的代码、依赖与权限。一个可落地的发布链路可以分成三道门：

1. **不可变制品**：发布包携带 `skill_id`、版本、内容哈希、作者、许可证、依赖、工具和权限声明；相同版本不允许覆盖，便于复现与追责。
2. **发布前验证**：先做 schema、依赖闭包、许可证和危险调用静态检查，再在隔离环境运行一组正常、越权与失败恢复用例；只有输出契约和安全策略同时通过才进入仓库。
3. **运行时约束**：任务启动时固定制品哈希，按最小权限授予工具，记录调用审计；常规升级可让已开始任务继续使用原制品，避免混用版本；紧急安全撤销要按策略暂停或取消在途任务并核对副作用，不能一概继续。

这套机制把“能找到一个 Skill”和“敢在生产环境运行它”分开：前者由检索与路由解决，后者由供应链校验、沙箱执行、权限控制和审计共同保证。

## 让 SOP 的步骤成为可验证的准入条件

把 SOP 写进 Prompt 或 Skill，能告诉模型应该怎样做；严格执行还需要宿主检查步骤能否进入、产物是否满足条件。[Agent Skills 规范](https://agentskills.io/specification)定义说明与资源的组织，并不替应用实现业务状态机；[LangGraph 的 Workflow 与 Agent 文档](https://docs.langchain.com/oss/python/langgraph/workflows-agents)也区分预定代码路径和模型动态决策。下面是应用设计，不是 Skill 格式自带的保证。

例如“方案→实现→验收”可保留三个独立状态：方案阶段固定需求和验收条件；实现阶段提交具体产物及版本；验收阶段对该版本运行检查，保存实际命令、结果和仍未覆盖的条件。方案写完不代表代码已实现，模型自称完成或另一模型同意也不能替代检查证据。更完整的开发流程见 [Coding Agent](agent-coding.md)。

运行时在动作前核对前置状态、允许的工具及权限，在动作后校验输出契约；条件未满足就暂停或进入明确的修复分支。通过记录要绑定需求、产物和检查版本，任一相关输入改变就重新判定，不能沿用旧产物的“通过”。外部动作结果不明时先核对副作用，避免直接重放。Skill 负责说明步骤，宿主负责执行边界，验收依据应独立于本次生成结果；两者如何组合见 [确定性 Workflow 与 Agent](agent-deterministic-workflow.md)。

## 从执行经验演进到新 Skill

成功轨迹、失败复盘和人工修正先作为候选经验，经过用途检查、脱敏与语义去重，再提炼适用条件、步骤、反例和验收标准；一次成功不能直接写成永久规则。用未参与本轮编写的固定任务比较旧版与候选，观察任务成功、误触发、权限边界、延迟与成本，通过后发布新版本并保留回退。在途任务继续使用已绑定的合适版本，候选 Skill 不应自行修改线上验收规则来证明自己有效。[官方 Skill 迭代与评估说明](https://code.claude.com/docs/en/skills#evaluate-and-iterate-on-a-skill)提供测试与迭代入口；上述版本和发布门禁是应用治理设计。

## MCP 与 Skill 可同时存在

MCP 组织宿主与服务器的能力发现和调用，Skill 组织按需加载的任务知识、说明及资源。当前官方 Claude Code 文档同时提供[MCP 接入](https://code.claude.com/docs/en/mcp)与[Skill 扩展](https://code.claude.com/docs/en/skills)（2026-10-03实际核验），因此不能把“转向 Skill”推成“已停止 MCP”。厂商是否停止项目需要具体公告，机制分工本身不证明产品战略。

## 自定义 YAML 注册表不等于官方格式

若教学手写题指定 `.agents/skills/<id>/` 下的 YAML 和 `scripts/*.js`，就按题目建立一个自定义系统：解析配置、校验唯一 ID 与描述、限定可用脚本，再生成注册表；发现阶段提供元数据，调用阶段才检查输入和执行权限。官方 Claude Code Skill 以其文档规定的 SKILL.md 与资源组织为准，不能把自定义 YAML 标成官方必要格式。

路径字符串拼接不能代替边界检查：脚本实际目标需留在允许目录，符号链接不能悄悄跳到外部，未知 ID、重复 ID、缺失资源和解析错误应显式失败。不要 eval YAML 或以 shell 拼接方式执行任意配置；受控执行还需限时、退出状态和副作用记录。宿主要明确哪些声明会影响工具审批，并在外部业务操作前校验实际权限。

教学追问：发现时是否应该执行全部脚本？通常只加载元数据，避免发现动作产生副作用；同名 Skill 更新时旧任务该用哪版？应绑定任务开始时的版本；配置把脚本路径指向仓库外怎么办？拒绝或走明确的独立授权，不能仅凭配置已被解析就执行。

## 练一练

### 高频考点题 1：四个概念的分工

下面哪一组对应关系是正确的？

- A. MCP 管「怎么做」，Skill 管「怎么连」，RAG 管工具调用的标准化
- B. MCP 管「怎么连」，Skill 管「怎么做」，RAG 管「拿什么事实」
- C. Skill 就是一段更长的 System Prompt
- D. RAG 负责工具调用的标准化

**答案：B。** MCP 是工具和数据的连接与发现协议，Skill 是一类任务做法的沉淀，RAG 负责给生成提供证据。一个 Agent 可以同时用这三样，它们不在同一个抽象层。

### 高频考点题 2：渐进式披露

团队有 200 个 Skill，全部正文塞进 System Prompt 后上下文爆了。渐进式披露的做法是？

- A. 先只给目录，命中后再加载正文和引用资料
- B. 随机挑 20 个 Skill 放进去
- C. 把所有 Skill 合并成一个大 Skill，再做一次摘要压缩后放进去
- D. 让模型自己去文件系统里找

**答案：A。** 元信息层、正文层、资源层分开加载，让上下文开销跟描述总量走，而不是跟所有正文总量走。数量再多时，还要在目录前加候选召回。

### 高频考点题 3：升级不破坏历史任务

一个 Skill 改了说明书后，昨天的任务没法复现了。正确的版本治理是？

- A. 直接在原版本上修改，只保留一个最新版，避免版本混乱
- B. 每次升级前清空所有在途任务
- C. 已发布版本不可变，任务开始时锁定使用的版本
- D. 版本号只是装饰，不影响运行

**答案：C。** 不可变版本加显式绑定，可以核对历史任务使用的 Skill 制品，并支持灰度和回退；完整复现还取决于模型、依赖、输入数据与外部工具状态。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../../interview/bytedance/base/bytedance-base-36.md)
- [小红书 AI 应用一面：RAG 评测、Skill 与平方根](../../../interview/redbook/ai/redbook-ai-20.md)
- [阿里淘天 Agent 一面：Skill、路由与灰度发布](../../../interview/alibaba/ai/alibaba-ai-13.md)
- [阿里云 Agent 开发秋招一面](../../../interview/alibaba/ai/alibaba-ai-1.md)
- [百度测开多轮：SQL 分组与 Skill 实践](../../../interview/baidu/ai/baidu-ai-8.md)
- [小红书 AI 全栈实习一面：多 Agent、Skill 与 Harness](../../../interview/redbook/ai/redbook-ai-22.md)
- [小红书 AI 全栈暑期二面：RAG 流程与 Skill 实践](../../../interview/redbook/ai/redbook-ai-10.md)
- [蚂蚁 Agent 一二面：Code Agent 与应用开发](../../../interview/antfin/ai/antfin-ai-2.md)
- [腾讯 AI 应用开发面试：跨会话记忆与多 Agent](../../../interview/tencent/ai/tencent-ai-4.md)
- [携程数据工程面试：Agent ETL、数据口径与 Skill](../../../interview/ctrip/ai/ctrip-ai-2.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [华为 Agent 实习两轮记录：TCP、C 存储期与拓扑序](../../../interview/huawei/ai/huawei-ai-1.md)
- [小红书与百度 Agent 面试合并记录：LangGraph 子图、Skill 与工程校验](../../../interview/redbook/ai/redbook-ai-2.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [蚂蚁智能体与大模型应用一面：幻觉、Skill 与 RAG](../../../interview/antfin/ai/antfin-ai-5.md)
- [大疆创新 AI Agent 开发面经：容错、Token 与后端基础](../../../interview/dji/ai/dji-ai-1.md)
- [腾讯 WXG 一面：转人工 Agent、Skill 与检索边界](../../../interview/tencent/ai/tencent-ai-16.md)
- [美团 AI 全栈日常实习一面：记忆、Skill 与链表合并](../../../interview/meituan/ai/meituan-ai-11.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [阿里 AI 开发一面：项目文件职责、长期记忆与评测](../../../interview/alibaba/ai/alibaba-ai-39.md)
- [美团后端 Agent 暑期一面：约束、工作流与 AI 开发验证](../../../interview/meituan/ai/meituan-ai-16.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [阿里淘工厂暑期二面：数据迁移、Workflow 与工具授权](../../../interview/alibaba/base/alibaba-base-1.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../../interview/bytedance/base/bytedance-base-39.md)
- [理想汽车 IT 全栈交付培养生一面：Skill、测试与工作流](../../../interview/liauto/fullstack/liauto-fullstack-1.md)
- [腾讯营销后端一面：Skill 加载、上下文压缩与多路归并](../../../interview/tencent/ai/tencent-ai-21.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [OPPO AI 全栈一面：AI Coding、Skill 与数据结构](../../../interview/oppo/ai/oppo-ai-1.md)
- [快手主站 SRE 一二三面：Agent Skill、性能排障与数据链路](../../../interview/kuaishou/ai/kuaishou-ai-5.md)
- [网易云音乐全栈一面：JavaScript、排序与 RAG](../../../interview/netease/fullstack/netease-fullstack-2.md)
- [小红书大模型平台全栈一面：写边界、Harness 与意图澄清](../../../interview/redbook/ai/redbook-ai-7.md)
- [字节中国交易与广告 AI 全栈实习一面：Skill、MCP 与回文](../../../interview/bytedance/base/bytedance-base-79.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [美团服务零售二面：RAG 评测、短链与学习复盘](../../../interview/meituan/base/meituan-base-3.md)
- [快手 AI 全栈一面：Skill 成本、Agent 链路与开发验收](../../../interview/kuaishou/ai/kuaishou-ai-9.md)
- [快手大模型应用 Java 实习一面：Agent、SkillHub 与 Vibe Coding](../../../interview/kuaishou/ai/kuaishou-ai-1.md)
- [字节 AI 应用开发暑期实习二面：Agent 架构、文件系统、Skills 与 Harness](../../../interview/bytedance/base/bytedance-base-88.md)
- [百度架构实习一二面：C++ 基础、MCP 与 Skill](../../../interview/baidu/base/baidu-base-1.md)
- [58同城 Agent 开发一面：MCP、数据查询与后端基础](../../../interview/58tongcheng/ai/58tongcheng-ai-1.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../../interview/bytedance/base/bytedance-base-49.md)
<!-- interview-source-history:end -->

## 参考资料

- [Anthropic — Agent Skills](https://www.anthropic.com/news/skills)
- [Model Context Protocol — Specification](https://modelcontextprotocol.io/specification/2025-11-25)
- [Anthropic Engineering — Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Agent Skills — Specification](https://agentskills.io/specification)：格式与渐进式披露层次。
- [Agent Skills — Optimizing skill descriptions](https://agentskills.io/skill-creation/optimizing-descriptions)：触发正负例与训练、验证分离。
- [LangGraph — Workflows and agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents)：固定流程与模型动态决策的区别。
- [Agent Skills — Adding skills support](https://agentskills.io/client-implementation/adding-skills-support)：发现目录、解析与加载的宿主实现。
