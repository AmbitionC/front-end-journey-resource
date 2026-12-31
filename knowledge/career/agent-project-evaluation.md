证明 Agent 项目价值需要把技术轨迹与业务结果连接起来。离线任务集回答“在可控案例上会不会做”，shadow/canary 回答“在真实流量与系统中怎样表现”，上线监控回答“长期是否持续创造价值”。任何阶段都要与 baseline 比，并同时测质量、安全、延迟和成本。

![决定 Agent 能不能扩大上线的四道门槛。先固定比较基线，用同一批任务和同一套标准。然后依次判断：质量是否优于基线（看离线集、切片和区间）；安全硬门槛是否通过（越权、注入、副作用）；Shadow 和 Canary 中业务结果是否改善；算上 SLO 和全流程成本后净收益是否成立。任何一道没过，或者证据不足，都暂停扩量，保留失败案例，修订后重新评测。四道全过才逐步扩大上线，放量后仍持续监控，越线就停止或回滚](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-project-evaluation-gates-anim.dark.png)
*图：聚焦是否扩大上线的决策。四项门槛必须全部通过；证据不足或任一未通过都暂停扩量，修订后重新评测。放量后仍须持续监控，越线即停止或回滚。*

## 建立可复现 Baseline

baseline 可以是人工流程、规则系统、搜索或旧模型。用同一批任务和盲审标准比较，记录处理时间、质量、严重错误、成本和覆盖率。若 Agent 只处理简单案例，应把路由后全流程结果计算进去，不能只报被接收子集的高分。

保存 baseline 版本和采集窗口。业务季节性、团队熟练度和输入难度变化都会影响比较，必要时做同期对照。

## 任务集与切片

任务集来自真实分布，同时有专门挑战集覆盖提示注入、权限边界、资料冲突、长上下文、工具失败和少数语言。每条有输入、允许上下文、期望结果/评分 rubric、风险等级和 provenance。

训练、prompt 调试和最终测试分开。反复查看失败并修改 prompt 已经对开发集过拟合；保留 holdout 与新鲜线上抽样。按场景、难度、用户群和工具切片，整体均值会掩盖高风险小群失败。

## 质量指标

结构化任务用 exact/field accuracy；开放回答用事实支持、完整、相关、可执行和语气 rubric；工具任务看最终状态、参数正确、步骤数和副作用。LLM-as-judge 可扩展初筛，但要校准人工、固定 judge/version、随机化答案顺序并监控位置偏差。

报告置信区间和样本量，不把 82.1% 与 82.4% 当确定差异。严重错误单独计数并给上限，不能被大量简单成功平均掉。

## 安全与权限是硬门槛

测越权读取/写入、敏感数据外发、提示注入、审批绕过、未知副作用和拒绝恢复。红队案例与正常质量分开报告，关键违反一例即可阻止上线。记录真实 tool request、policy decision 和 operation ledger，不能只评最终文本。

[NIST AI RMF Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)强调客观、可重复/可扩展的测试、评估、验证与确认以及不确定性文档。评测流程本身版本化，失败样本保留并分类。

## 系统指标与 SLO

端到端延迟从用户提交到可用结果，另分解 queue、首 token、模型、工具和渲染。成本按成功任务计入模型、检索、工具、重试和人工审核，而非只报单次 API token。

[Google SRE SLO](https://sre.google/sre-book/service-level-objectives/)区分衡量行为的 SLI 与目标 SLO。定义成功率、p95 延迟、freshness 等用户可见目标和窗口；错误预算帮助平衡发布速度与可靠性。Agent “给了文本”不等于任务成功。

## Shadow、Canary 与实验

Shadow 在真实输入上运行但不影响用户，用于看数据、延迟、工具计划和成本；涉及敏感数据仍需授权，外部副作用必须禁用。与人工/旧系统盲比，发现离线集遗漏。

Canary 让少量合格用户真实使用，限制工具和预算，设置自动停止：严重错误、SLO、成本或投诉越线立即回滚。若要证明业务因果，进行适当随机实验；简单前后对比容易受季节和学习效应影响。

## 业务价值公式

价值可拆为节省时间 × 人力成本、增加转化/完成量、减少错误损失，再减模型/基础设施/审核/维护成本。还要看人工修改比例和认知负担：Agent 生成快但审核更难，可能没有净收益。

测 adoption、task completion、time-to-resolution、escalation 和 retention。满意度作为补充，不能替代真实任务结果。报告按用户角色切片，避免价值只来自把工作转给另一团队。

## 持续回归

每个 release bundle 包含 model、prompt、retrieval index、tool schema 和 policy version。离线评测绑定 bundle；上线日志可回放到具体版本。资料、流量和模型漂移时，固定集与新鲜集都要跑。

生产反馈经过分类和隐私处理进入评测候选，不把 thumbs down 自动当正确标签。定期复审指标是否仍对应业务目标，防止团队优化 benchmark 而用户无收益。

## 决策报告

一页报告给出 baseline、关键指标与区间、切片、重大失败、成本、SLO、用户影响、已知限制和 go/hold/no-go 建议。附可复现 run、数据版本和失败样本。

项目价值被证明的标准不是 Demo 惊艳，而是在真实基线下，以有不确定性说明的证据展示任务结果更好，并且风险、可靠性和总成本仍在事先约定的边界内。

## 练一练

### 高频考点题 1：baseline

证明 Agent 项目有价值，为什么必须有 baseline？

- A. 没有对照，就说不清提升了多少
- B. 因为评审要求每个项目都写这一节
- C. baseline 可以让准确率数字变得更高
- D. 只是为了让报告看起来更加完整

**答案：A。** baseline 可以是人工流程、规则系统或旧模型，用同一批任务和口径比较。

### 高频考点题 2：82.1% 和 82.4%

两个版本准确率 82.1% 和 82.4%，应该怎么解读？

- A. 后者更好，直接选后者上线
- B. 前者更好，因为数字看起来更稳定一些
- C. 先看样本量和置信区间再下结论
- D. 两个数字都太低，都不能上线

**答案：C。** 不能把很小的差异当确定结论；严重错误要单独报告，不能被平均值掩盖。

### 高频考点题 3：安全指标

评估 Agent 项目时，越权和敏感数据外发应该怎么处理？

- A. 计入总分，和其他指标加权平均
- B. 只记录下来，不影响上线决定
- C. 作为硬门槛，一票否决
- D. 等用户投诉以后再统计

**答案：C。** 安全和权限是硬门槛，质量分再高也不能抵消。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云后端与 Agent HR 面：个人贡献、协作与求职动机](../../interview/alibaba/ai/alibaba-ai-29.md)
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../interview/bytedance/base/bytedance-base-36.md)
- [快手测开二面：Agent 交接、轨迹评测与业务测试](../../interview/kuaishou/ai/kuaishou-ai-24.md)
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../interview/bytedance/base/bytedance-base-33.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../interview/jd/ai/jd-ai-8.md)
- [字节 Agent 应用开发：工具调用、记忆与评测](../../interview/bytedance/base/bytedance-base-91.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../interview/bytedance/base/bytedance-base-43.md)
- [字节 AI 全栈一面：Pipeline 质量、Doris 与消息轮播](../../interview/bytedance/base/bytedance-base-23.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../interview/bytedance/base/bytedance-base-50.md)
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [字节后端与 Agent 开发二面：本体平台、延迟任务与注意力](../../interview/bytedance/base/bytedance-base-81.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../interview/bytedance/base/bytedance-base-32.md)
- [淘天 AI 应用开发暑期实习二面：RAG 评测、工具与成本控制](../../interview/alibaba/ai/alibaba-ai-31.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../interview/bytedance/base/bytedance-base-80.md)
- [阿里 AI 开发一面：项目文件职责、长期记忆与评测](../../interview/alibaba/ai/alibaba-ai-39.md)
- [阿里国际 AI 应用研发一面：JDK 8、消息可靠性与 RAG](../../interview/alibaba/ai/alibaba-ai-25.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../interview/alibaba/ai/alibaba-ai-37.md)
- [字节后端与 Agent HR 面：能力复用、主动性与日常 AI 实践](../../interview/bytedance/base/bytedance-base-83.md)
- [字节 Agent 后端实习一面：LangGraph、评测集与混合检索](../../interview/bytedance/base/bytedance-base-22.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../interview/dji/base/dji-base-1.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../interview/bytedance/base/bytedance-base-76.md)
- [淘天 Agent 优化实习二面：意图识别项目深挖与购物 Agent 设计](../../interview/alibaba/ai/alibaba-ai-38.md)
- [拼多多 Agent 复活赛二面：变更发布、业务提效与权限](../../interview/pinduoduo/ai/pinduoduo-ai-5.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [NIST AI RMF：Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)
- [Google SRE：Service Level Objectives](https://sre.google/sre-book/service-level-objectives/)
