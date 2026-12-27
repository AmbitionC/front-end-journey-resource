客服要在三套系统里查政策、核对订单，再写回复。有人提议让 Agent 自动处理。先跟着客服走完一张工单，看看时间花在查资料、写草稿，还是等人审批。假如大部分时间都在等审批，草稿写得再快也未必能让客户早点收到答复。

下面用这张工单看图中的六件事。先找出能改善的步骤、受影响的人和比较基线，再看能否取到资料、出了错谁负责，最后划定第一版做什么、怎样验收。

![定义 Agent 项目先摸清六件事：工作流痛点、谁在用、现状基线、可衡量价值、数据与权限、风险；再收敛成带验收标准的最小闭环，第一版只做流程可观察、数据权限已确认、成功标准可量化的部分，其余明确先不做](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-project-requirements-value-risk-scope-anim.dark.png)
*图：先选择一段可观察流程，建立 baseline 与约束，再定义最小闭环；能力清单不能替代结果标准。*

## 从工作流访谈开始

请实际执行者带你看一次正常处理，再看一次返工。记下是谁发起、拿到什么输入、怎样判断、查了哪些工具、交给谁审批。分别记下处理和等待的时间、发生频率与错误，才能判断哪一步值得先改。

整理一张工单、写出回复草稿，客服可以核对、修改或丢弃。直接退款或对外承诺，做错了就难撤回。把正常处理和最常见的例外画在一起，优先挑输入拿得到、结果能复核、出错能撤回的步骤。

## 写清问题与 Baseline

假设客服团队每天处理 500 张工单，查三套系统平均要 8 分钟。把目标写成「整单处理中位时间降到 5 分钟」还差两件事。查资料只是其中一步，平均数减去中位数也算不出省了多久。三张工单查资料各花 4、5、15 分钟，平均恰好 8 分钟，中位数已经是 5 分钟。**流程一点没变，就能报出这两个数。**

可以把需求写得更具体。第一版给客服生成带出处的回复草稿。对同类工单，旧流程和新流程都从接单计到客服核对完、确认可发送，包含等待、修改和复核。先补测旧流程的中位数，再检查新流程的中位数是否更低、是否不超过 5 分钟。两边都要报未完成数，防止把难单剔除后显得更快。这里的业务量、时间和下文的错误率均为教学假设。

baseline 可以是纯人工、规则搜索或现有工具。没有 baseline，只能展示 Agent 会做事，无法证明更好。记录质量、时延、成本、返工和用户满意，而非只算 token。

## Actor、影响与风险

[NIST AI RMF Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) 的 MAP 部分建议记录使用场景、用途、预期收益和可能的伤害。列出参与或受影响的人（actor），包括直接用户、数据负责人、审批者、运维和安全团队。客服使用草稿，客户承担错误承诺的后果。同理，招聘筛选助手的候选人即使不操作界面，也会受影响。

风险表包含错误信息、偏差、隐私泄露、越权工具、提示注入、过度依赖、成本和不可用。为每项写预防、检测、响应和 owner。高影响场景保留人工判断并提供证据，不用一句“human in the loop”结束设计。

## 能力与边界

给第一版写一条能验收的规则。收到工单后，只读客服有权访问的订单资料和适用的政策，草稿标明出处，交客服确认。资料不足就列出待补信息。Agent 不得承诺退款，也不能自行发送。

只改一个条件。仍是同一张工单，客服在查询前失去了查看这笔订单的权限。这时应停止读取，提醒转给有权限的人处理。验收时既要看页面有没有停下，也要查工具记录，确认没有读出订单或发出回复。逐项写清工具权限和哪些操作每次都要审批。

[PAIR Mental Models](https://pair.withgoogle.com/guidebook-v2/chapter/mental-models/)强调设定能力、失败和反馈预期。需求应定义 UI 如何表达不确定、来源和无法完成，而不是让产品文案把概率系统伪装成确定自动化。

## 数据与知识可行性

盘点知识来源、更新时间、权限、敏感级别、历史样本和标签。RAG 需要可定位、可授权的资料；历史回复若包含旧政策，不能直接当 gold。建立小型代表性任务集，覆盖常见、边界和高风险案例。

约定数据保留、训练用途、日志脱敏和删除。用户上传与企业知识不默认用于训练。本例在检索前锁定租户和允许访问的范围，只向模型、工具和用户提供当前获准的资料。授权不明就停止这一步。若无法合法获得必要数据，项目在需求阶段就应缩小或停止。

### 员工反馈场景：聚合不等于匿名

以“员工满意度分析工具”为例，一种可选起点是辅助发现组织层面的改进主题。先确认调查用途、参与者知情范围、获授权的数据与报告读者，只收集完成分析必需的字段，并约定保留、删除和人工复核；不把任务扩展成识别投诉者、个体考核或推断某人是否会离职。这是需求设计示例，不表示实际项目采用了该方案。

删除姓名仍可能留下可识别线索。[Microsoft Viva Glint 的反馈报告说明](https://learn.microsoft.com/en-us/viva/glint/setup/privacy-protection-reporting)区分评分与评论的展示阈值，并指出写作风格与小群体可能暴露答题者。其[保密与抑制规则](https://learn.microsoft.com/en-us/viva/glint/reports/confidentiality-suppression-reports)还限制能隔离小群体的组合筛选。该产品判断能否显示评论时，按参加调查的作答人数计，不能拿评论条数去凑人数。需求据此应分别定义评分和自由文本的最小报告人数、低样本合并或不展示规则，以及总量与子组相减等差分推断的测试。厂商默认人数是具体产品设置，不是通用阈值，更不能据此承诺绝对匿名。

自由文本还可能直接提到姓名、稀有事件或个人经历，可在授权范围内去标识后再作主题归纳，并对输出做人工复核；脱敏不保证消除全部重新识别风险。第一版可输出聚合趋势、样本量和不确定性，保留原始评论的访问边界，既核验归纳是否受材料支持，也检查报告与日志是否泄露身份。

## 验收标准

假设旧流程的错误承诺率是 0.5%，要求新流程不高于这个值。先约定审核同类工单的最终回复，每张只算一次。若审了 200 张，其中 1 张出现政策不支持的承诺，样本错误率是 `1 ÷ 200 = 0.5%`。它刚好碰到阈值，不能证明长期风险没有上升。草稿中被客服纠正的错误另记，才能看出复核负担。

任务完成率、引用支持率、人工修改量、p95 延迟和每任务成本也要给出测试集、计算方法和阈值。隐私、越权和严重错误单独验收。例如上面的撤权用例，只要实际读出一次未授权订单，就停止发布，省下的时间不能抵消这次违规。

在线阶段定义 shadow/canary、用户反馈和停止条件。成功不等于用户点击 thumbs up；它应改善真实工作流结果，同时不把负担转移到审核和事故处理。

## 收敛第一版

第一版只完成一条端到端闭环：一类用户、一类输入、少量可信知识、一个可逆输出和明确人工确认。暂不做多 Agent、长期记忆、十个工具和全渠道。每个额外自由度都会扩大评估矩阵。

Out of scope 与需求同样重要：不处理紧急投诉、不自动发送、不读取未授权附件、不跨语言。记录未来纳入条件，避免 scope creep 偷偷进入上线。

## 给需求排优先级：KANO 与四象限各回答什么

先区分不能越过的边界和可以权衡的增量：权限、隐私、关键事实错误与不可逆副作用不能靠“用户喜欢”抵消。其余需求再结合目标用户、问题频率与严重程度、预期价值、证据可信度、成本、依赖和时间约束排序。分数与位置都要回到调查或实验，不能把需求池里谁声音大当成价值证明。

### KANO：功能满足与用户满意如何关联

[Kano 等人的原始研究公开摘要](https://www.jstage.jst.go.jp/article/quality/14/2/14_KJ00002952366/_article/-char/en)提出按二维质量认识区分魅力、必备和一维质量，并以消费者问卷研究验证。它不是直接计算商业收益或研发排期的模型：

| 常用类别 | 对满意度的含义 |
| --- | --- |
| 必备型（Must-be） | 缺少会引起不满，具备往往只是达到预期 |
| 期望型／一维型（One-dimensional） | 满足程度提高通常伴随更高满意度，反之更不满 |
| 魅力型（Attractive） | 具备可能带来惊喜，缺少未必引起不满 |

不能凭团队直觉给功能贴标签。[Dave Verduyn 的方法说明](https://kanomodel.com/about-the-kano-model/)介绍对同一需求分别询问“具备”与“缺少”时的感受，再根据回答组合分类；无差异和反向反应也需要保留。实际调查先明确目标用户和功能描述，用访谈与试填检查理解，再按用户群查看分布、分歧与样本局限，避免一个多数标签掩盖不同群体。

例如对“问答结果带可定位的出处”，分别问有这项能力和没有时的感受，而不是先宣布它一定属于必备型。问卷反映声明偏好，仍需用原型和真实任务检查用户能否找到依据、纠正错误，以及是否增加审核负担；满意分类不能证明学习效果、付费意愿或风险已经可接受。

### 四象限：先说清两条轴

“四象限”只是二维组织方法，必须先说明比较什么。[Atlassian 的优先级工作坊](https://www.atlassian.com/team-playbook/plays/prioritization-matrix)使用影响与紧迫性，并把预期结果、投入、风险和依赖一起记录；[其产品发现矩阵说明](https://support.atlassian.com/jira-product-discovery/docs/understand-the-matrix-view/)也举出影响与投入、信心等维度。常说的重要性×紧急程度适合讨论处理时序，价值／影响×成本则帮助讨论资源取舍，二者不能混成一套固定答案。

| 比较轴 | 主要用途 | 仍需补的证据 |
| --- | --- | --- |
| 重要性／影响 × 紧急程度 | 区分必须及时处理的事项和可以计划的工作 | 截止时间、延误损失、关键依赖与目标 |
| 价值／影响 × 投入 | 寻找值得先验证的小投入方案，识别需分阶段验证的大项目 | 覆盖用户、价值假设、成本估计及其不确定性 |

AI 功能还要计入检索和模型费用、人工复核、失败处理与维护，不能只估开发天数。先做可逆原型或小范围验证，再据任务完成、质量、审核负担和成本更新排序；KANO 分类和矩阵位置是讨论依据，不是自动放行发布的规则。

## 交付需求包

交付时，把问题陈述、流程和相关人、现状基线、目标与停止条件、范围、数据与工具权限、风险清单、任务集、验收方法和上线负责人放在一起。每个技术选择都应能对应到其中一项。做过实测且获准展示时，面试可以用脱敏的前后计时表和一条撤权测试记录，说明自己做了哪一步。只有设计方案时，就讲清准备怎么测。

好需求会让团队在写代码前就能回答：我们改善哪个具体步骤，怎样知道它改善，最坏会伤害谁，系统不确定时如何退出。回答不清，继续堆 Agent 能力只会放大模糊。

## 练一练

### 高频考点题 1：第一版选什么步骤

Agent 项目第一版，最适合自动化哪类步骤？

- A. 风险最高、最复杂的决策步骤
- B. 需要读取所有系统数据的步骤
- C. 输入可得、结果可复核、可撤销的
- D. 需要自动对外发送消息和邮件的步骤

**答案：C。** 比如整理资料、起草回复。第一版只做一条端到端闭环，并写清 Out of scope。

### 高频考点题 2：删掉姓名就匿名了吗

员工反馈分析工具删掉了姓名，是否就匿名了？

- A. 不一定，小群体和自由文本仍可识别
- B. 是的，没有姓名就无法识别个人
- C. 是的，只要再把工号也删掉就完全匿名了
- D. 不一定，但只要数据量大就没问题

**答案：A。** 聚合不等于匿名，要设最小报告人数，并处理自由文本里的姓名和稀有事件。

### 高频考点题 3：验收标准

下面哪个验收标准写得最好？

- A. 用户觉得好用
- B. 演示的时候没有出错
- C. Agent 的回答显得非常智能
- D. 引用支持率等指标达到阈值

**答案：D。** 每项标准要可观察、可测量，成功也不等于用户点了赞。

## 参考资料

- [NIST AI RMF：Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/)
- [People + AI Guidebook：Mental Models](https://pair.withgoogle.com/guidebook-v2/chapter/mental-models/)
- [Microsoft Viva Glint：Privacy protection within feedback reporting](https://learn.microsoft.com/en-us/viva/glint/setup/privacy-protection-reporting)
- [Microsoft Viva Glint：Understand confidentiality and suppression in reports](https://learn.microsoft.com/en-us/viva/glint/reports/confidentiality-suppression-reports)

- [Kano et al.：Attractive Quality and Must-Be Quality（公开摘要）](https://www.jstage.jst.go.jp/article/quality/14/2/14_KJ00002952366/_article/-char/en)
- [Dave Verduyn：About the Kano Model](https://kanomodel.com/about-the-kano-model/)
- [Atlassian：Prioritization matrix](https://www.atlassian.com/team-playbook/plays/prioritization-matrix)
- [Atlassian：Understand the matrix view](https://support.atlassian.com/jira-product-discovery/docs/understand-the-matrix-view/)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../interview/bytedance/base/bytedance-base-36.md)
- [京东推荐算法暑期一面：客服指标、记忆与意图识别](../../interview/jd/ai/jd-ai-8.md)
- [阿里云 AI 产品一面：模型基础、需求优先级与产品定位](../../interview/alibaba/ai/alibaba-ai-27.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../interview/bytedance/base/bytedance-base-48.md)
- [美团后端暑期二面：AI Coding 复盘、记忆与评估计划](../../interview/meituan/ai/meituan-ai-15.md)
- [京东 AI 应用开发日常实习二面：项目表达与产品场景](../../interview/jd/ai/jd-ai-7.md)
- [VAST 后端一面：可观测性、AI Coding 与节点调度](../../interview/vast/ai/vast-ai-1.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../interview/bytedance/base/bytedance-base-80.md)
- [字节全栈实习：Session、权限与前端基础](../../interview/bytedance/base/bytedance-base-46.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../interview/bytedance/base/bytedance-base-92.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../interview/bytedance/base/bytedance-base-34.md)
- [京东后端一面：交付标准、Agent 选型与跨语言数据边界](../../interview/jd/ai/jd-ai-1.md)
- [优酷 AI 应用二面：业务数据、编排、上下文与评测](../../interview/alibaba/ai/alibaba-ai-37.md)
- [网易游戏 AI 实习：体验实验、问题复现与交付取舍](../../interview/netease/ai/netease-ai-2.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../interview/dji/base/dji-base-1.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../interview/alibaba/ai/alibaba-ai-36.md)
- [京东金融推荐算法实习一面：画像图谱与研究选题](../../interview/jd/ai/jd-ai-6.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../interview/alibaba/ai/alibaba-ai-41.md)
- [阿里国际 Java 二面：RAG 数据评测、微调与代码生成](../../interview/alibaba/ai/alibaba-ai-26.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../interview/bytedance/base/bytedance-base-38.md)
- [科大讯飞 Java 开发一面：Agent 项目与 AI 编程复盘](../../interview/iflytek/java/iflytek-java-1.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../interview/bytedance/base/bytedance-base-47.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->
