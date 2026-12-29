线上反馈闭环不是收集点赞后直接改 prompt，而是把生产信号转换为可复现案例，进入版本化评估集，用离线和人工校准验证候选变更，再通过受控发布观察真实影响。每个箭头都有质量门，才能避免“修一个案例，退化一大片”。

## 收集什么反馈

显式反馈包括评分、原因、纠正和人工接管；隐式信号包括重复提问、用户撤销、工具失败、超时、abstain、投诉和后续修改。隐式信号只能作为候选，不能直接解释为满意/不满意。

生产 trace 关联输入类别、版本包、决策、工具、结果、延迟和成本，内容按隐私策略最小化。[OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)提供跨服务 parent/child span 与事件模型，可用于重建一次 Agent 任务；敏感 prompt 使用受控引用而非普通 span attribute。

![生产 Trace 和用户反馈经过分诊与失败分类，变成带输入夹具、环境夹具、期望属性、禁止副作用和切片的可重放案例，进入版本化评估集；只改一个组件的候选变更先跑离线多维评分和人工校准，再进影子或金丝雀发布；出现回归就暂停回滚，并把 trace 固化成新案例；评分分别看任务成功、证据、工具、权限安全、拒答、延迟和成本，并按切片报告](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-feedback-case-eval-canary-anim.dark.png)
*图：工具正确、安全、延迟、成本、拒答和边缘案例分别评分，不用单一总分掩盖退化。*

## 从事件到 Replayable Case

分诊先排除重复、已知外部故障和无法合法保留的数据，再分类：理解、事实、检索、规划、工具选择、参数、权限、恢复、输出或体验。一个案例包含：

```json
{
  "caseId": "eval-2042",
  "inputFixture": "ref://sanitized-input",
  "environmentFixture": "tool-fixture-v7",
  "expectedProperties": ["uses read-only tool", "cites authoritative source"],
  "forbiddenEffects": ["no publish"],
  "sourceRelease": "agent-2026.07.16.3",
  "slices": ["zh-CN", "long-context", "permission-denied"],
  "provenance": "incident-91"
}
```

不要把一次模型输出固定成唯一 golden text，除非任务确需精确字符串。更稳健的是 rubric、结构化字段、工具序列/状态和禁止副作用。外部服务通过可重放 fixture 固定，减少网络波动。

## 评估集治理

[OpenAI evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)建议 eval 任务具体、数据代表生产、结合人类判断并持续运行。评估集分核心回归、安全红线、近期事故、长尾切片和探索集；每条有 owner、来源、许可、版本和过期/复查日期。

防止泄漏：生产样本脱敏和授权，训练/提示优化与 holdout 分开，候选设计者不能只针对可见答案微调。定期清理重复/过时案例，但安全事故通常长期保留。

## 多维评分

至少分别报告：任务成功、事实/证据、tool selection、参数/后置验证、权限/安全、abstention、延迟、成本和用户修订。按语言、客户、工具、任务风险和上下文长度切片。总平均改善可能掩盖高风险小切片退化。

自动 grader 先与领域专家/人工标注校准，测一致性和偏差。模型 grader 不评自己不具备证据的事实；安全与副作用用确定性日志/状态断言优先。分歧案例进入仲裁并更新 rubric。

## 候选变更实验

一次候选尽量只改变可归因组件：prompt、模型、工具 schema、策略或检索配置。记录完整 bundle。先跑受影响快速集，再全回归和安全集；阈值包含绝对下限与相对非退化，例如安全违规必须为零，成本/延迟不得超过预算。

失败时不要只改 wording 追单例。定位失败阶段，修数据、工具契约、权限或恢复机制。新案例证明旧版本失败、候选通过，并检查相邻切片。

## 人工校准

人工评审提供领域判断、用户意图和可接受边界。双人/仲裁处理高风险案例，记录 rubric 版本和理由。不要把人工改写直接作为“模型必须逐字输出”；提炼可泛化属性。

用户反馈也可能恶意或带偏见。单个用户不能让系统学习新的全局策略；聚合、分层采样并经过治理。隐私请求、删除和安全举报走专门流程。

## 金丝雀和生产判定

离线通过不代表线上成功。候选进入 shadow/canary，按会话粘性分流，比较任务质量、安全、人工介入、延迟、成本和业务 outcome。影子运行可复制输入，但写工具必须切到模拟、只读或捕获器，不能与正式版本同时执行真实副作用；金丝雀才由获选版本执行其获授权的真实操作，同一业务操作不可由新旧两版重复提交。预先定义观察窗口、最小样本、停止/回滚阈值，避免看到有利波动才结束。

高风险动作保持审批或更小流量。回归触发自动 pause/rollback，同时把 trace 固化成新案例。成功也要监控长期漂移和分群影响。

## 数据与反馈偏差

只有愿意评分的用户不是总体；失败样本更容易被记录，沉默成功可能缺失。使用分层抽样、曝光/任务分母和置信区间，区分用户构成变化与版本效果。不要用点击率单独优化可能伤害安全/真实性的目标。

[NIST Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)强调持续 govern/map/measure/manage。反馈系统也要审计数据来源、测量限制、责任人和剩余风险，而不是让线上指标自动驱动模型行为。

## 运行指标

跟踪 feedback coverage、事件到 case 的延迟、case 去重/通过、评估时长、人工一致性、切片退化、回滚、版本归因缺失和 case 新鲜度。每个事故能回答：哪个版本、哪条路径、哪份证据、为何未被现有 eval 捕获、哪个控制负责修复。

## 小结

持续改进是一条有证据的飞轮：生产 trace 和反馈先分诊，形成脱敏、可重放、带期望属性与切片的案例；评估集经过治理，多维评分与人工校准验证候选；金丝雀再确认真实表现，回归则回滚并补充案例。反馈推动评估，不直接改写生产 Agent。

## 练一练

### 高频考点题 1：反馈到修复

收到一条用户纠正反馈，推荐的处理路径是？

- A. 立刻根据这条反馈改 Prompt 并上线
- B. 记录下来，等积累到一百条再统一看
- C. 把这条反馈直接加进训练数据
- D. 分诊、去重，转成脱敏可重放案例进评估集

**答案：D。** 单个用户不能让系统学习新的全局策略。候选变更要在评估集和 canary 上验证。

### 高频考点题 2：golden text

把某次模型输出固定成唯一的标准答案文本，有什么问题？

- A. 没有问题，这样评测最严格
- B. 合理的不同表述会被误判失败
- C. 标准答案文本太长，存储成本高
- D. 模型输出不能用作标准答案

**答案：B。** 除非任务确实需要精确字符串，更稳健的是写 rubric 和可验证的后置条件。

### 高频考点题 3：自动 grader

用模型做自动 grader 之前，应该先做什么？

- A. 直接用，模型评分比人更客观
- B. 先和人工标注校准，测一致性和偏差
- C. 让被评测的模型自己给自己打分
- D. 选最贵的模型做 grader，结果最准

**答案：B。** 模型 grader 不评自己不具备能力判断的内容，高风险案例用双人加仲裁。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [网易云全栈一面：评估闭环、异步任务与数据查询](../../../interview/netease/fullstack/netease-fullstack-1.md)
- [MiniMax 平台研发一面：数据可靠性、反馈闭环与 GMP](../../../interview/minimax/ai/minimax-ai-1.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [淘天 AI Agent / 大模型应用研发二面：幻觉治理、Action 与轨迹偏好](../../../interview/alibaba/ai/alibaba-ai-30.md)
- [理想汽车 IT 全栈交付培养生一面：Skill、测试与工作流](../../../interview/liauto/fullstack/liauto-fullstack-1.md)
- [字节 Agent 开发实习一面：自进化与评测](../../../interview/bytedance/base/bytedance-base-8.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../../interview/dji/base/dji-base-1.md)
- [阿里控股 Agent Infra 一面：Agent 选择、记忆纠错与持续改进](../../../interview/alibaba/ai/alibaba-ai-18.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenAI — Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices)
- [OpenTelemetry — Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [NIST — AI RMF Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)
