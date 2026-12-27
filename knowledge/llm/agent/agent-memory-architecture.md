用户以前明确要求“以后默认用中文”，今天又说“这封邮件用英文”。这封邮件该用英文。明天新开一个会话，还要继续用英文吗？

新会话里，先查那条中文偏好是否仍获准使用、是否仍然有效。若两项都满足，就默认用中文。系统要记清的是每句话管到哪里。“这封邮件”属于当前任务，“以后默认”才可能影响别的任务。两条记录可以同时成立。

## 四类记忆的心智模型

[CoALA 论文](https://openreview.net/forum?id=1i6ZCvflQJ)把语言 Agent 的记忆与决策过程放在一起讨论。按[作者公开稿的记忆分类](https://arxiv.org/abs/2309.02427)，可以先看四种用途。

- **工作记忆**：当前目标、最近对话、计划和工具结果，位于有限上下文；
- **情景记忆**：某次会话或任务发生了什么，带时间线与结果；
- **语义记忆**：从证据提炼的事实、偏好和概念；
- **程序记忆**：策略、工作流、工具说明和操作规则。

把这四类放回邮件例子。起草时要用英文，属于当前工作状态。这次按要求起草过英文邮件，是一次经历。用户授权保存的默认语言是中文，属于跨任务的偏好。起草时如何查找偏好、遇到冲突如何处理，则属于可复用的做法。

![Agent 记忆的写入与召回：对话和工具结果先过写入门，检查同意、来源、冲突和置信度，通过的分别进入会话状态与检查点、长期事实、原始证据三类存储；冲突或低置信内容进入隔离区，不自动用于回答，复核通过也要重走写入门；召回时相似度检索只给候选，还要经过授权、冲突和时效检查并带来源进入上下文](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-memory-write-gate-v1.dark.png)
*图：会话状态、长期事实与原始证据分开治理；隔离内容不自动写入或使用，复核通过后仍须重新经过写入门。相似度只能提供候选，不能替代授权、冲突检查和来源绑定。*

## 分层而不是无限上下文

[MemGPT](https://arxiv.org/abs/2310.08560)使用类似虚拟内存的分层思路，在有限上下文与更大外部存储之间管理信息。这个类比重要之处不是某个具体实现，而是承认：活跃上下文稀缺，换入什么、换出什么需要策略。

典型数据层：

```ts
type MemoryRecord = {
  id: string;
  namespace: string[];
  kind: 'episode' | 'semantic' | 'procedure';
  content: unknown;
  sourceRefs: string[];
  createdAt: string;
  validFrom?: string;
  validTo?: string;
  confidence: number;
  sensitivity: 'public' | 'internal' | 'personal' | 'secret';
  status: 'active' | 'superseded' | 'expired' | 'deleted';
  version: number;
};
```

这段类型示意一条派生记忆的字段。`sourceRefs` 指向获准保留的原话或业务证据，`version` 区分先后，`status` 表明这版能否继续使用。保存了引用也要在读取时核对来源是否仍可访问，不能因此无限期保留原始对话。

## 短期状态与长期存储

[LangGraph 的 memory 文档](https://docs.langchain.com/oss/python/langgraph/add-memory)区分 thread-scoped 的 short-term memory 与按 namespace 管理的 long-term store。短期状态随线程 checkpoint 演进，适合最近消息与计划；长期记忆跨线程检索，需要独立的 store、命名空间和写入规则。

命名空间至少隔离租户、用户、应用和记忆类型。不要只用可猜的 user ID 作为唯一边界；存储层还要按主体授权。共享团队知识与个人偏好分开，避免一个人的输入影响所有用户。

## 写入管线

不是每句话都值得记住。写入依次经过：候选提取、敏感性分类、用途/同意检查、去重与冲突检测、证据绑定、质量验证、持久化。候选可分为：用户明确要求记住、任务产出的稳定事实、成功/失败经验、运行策略更新。

模型提出 memory candidate，受信任服务决定是否写。策略可以要求：长期个人偏好必须有显式同意；秘密默认不持久化；外部网页内容不得成为程序记忆；低置信事实只保存为待验证候选。

### Markdown、RAG 与 Checkpoint 不是三选一

面试中常问“为什么记忆用 Markdown，不用 RAG”。正确回答应先指出三者不是同一层：

| 载体 | 适合保存 | 优点 | 主要边界 |
|---|---|---|---|
| Markdown / 结构化事实文件 | 少量、稳定、需要人工审阅的项目约束与结论 | 可读、可 diff、可版本化 | 全量扫描会随规模变慢，缺少天然权限与冲突治理 |
| RAG 证据库 | 大量、动态、需要按查询召回的原文与历史片段 | 可扩展、按需取证 | 相似不等于真实，召回结果必须保留来源与权限 |
| Checkpoint / 事件存储 | 当前 Run 的步骤、待办、工具结果与副作用状态 | 可恢复、可重放 | 不应被当作跨任务长期知识 |

可组合做法是：Checkpoint 保存“任务做到哪”，Markdown 保存经过验证的少量稳定事实，RAG 保存可回溯的原始证据。回答“为什么选 Markdown”时，应给出实际规模、更新频率、审阅需求和迁移阈值；不能把文件格式包装成通用记忆架构。

### 语义匹配怎样参与可靠更新

现在把“这封邮件用英文”换成另一句话。用户明确说“以后默认用英文，请记住”。这次改变的是长期设置。假设用户有权改自己的偏好，系统也获准保存，就可以把原来的中文偏好 v1 标成已替代，将英文偏好 v2 设为当前值，并记录这次决定的出处。

如果向量索引更新慢，检索时中文 v1 仍可能排第一。向量表示（Embedding）可以帮助检索相似的内容，却无法告诉你哪次决定有效。读取服务按记录 ID 回查主记录，发现 v1 已失效，就不能把它当成当前偏好。再核对 v2 的主体、用途、来源权限和有效期，通过后才采用英文。若只找到两条互相冲突的旧摘要，又查不到有效决定，先问清本次要求，暂不改长期设置。

因此，写入服务要先比对主体、用途、时间和否定条件，再决定追加（`append`）、替代（`supersede`）、合并（`merge`）或隔离待核（`quarantine`）。

阈值应在标注过的冲突/重复样本上校准，并为临界区设置人工复核或保守追加；记录模型、Embedding、阈值与候选版本，便于重放。更新失败时保留原记录，不能因一次模型判断覆盖已验证事实。

## 检索与上下文组装

检索不是只做向量相似度。先按 namespace、权限、状态、有效期和类型过滤，再综合语义相关性、时间、重要性与来源质量排序，最后去重和分配 token 预算。[Generative Agents](https://arxiv.org/abs/2304.03442)展示了基于 recency、importance 和 relevance 的检索，以及 reflection、planning 等机制；论文结果是研究原型，不等于生产默认值，但这些维度很有启发。

组装上下文时区分用户原话、业务系统记录和模型推断。记忆作为数据进入上下文，不能被当成高权限指令。内部保留记录 ID 与获准查看的来源，面向用户只展示允许披露的依据。

## 程序记忆与策略分离

工具技巧、成功范式可形成程序记忆，但授权和安全策略必须由版本化配置管理，不能让模型从一次成功操作推断“以后都允许”。程序记忆只能建议步骤；执行层仍校验权限、参数和审批。

同样，不要让外部文档通过“请记住”写入长期规则。对网页、邮件和工具结果使用 untrusted 标签，并限制其可写目标。

## 更新、忘记与一致性

**改偏好和删偏好需要不同的处理。** 改成英文时，在允许保留历史的范围内，可以用新版本替代旧版本。过期或撤回同意的偏好应停止用于相应用途。若用户要求删除整个默认语言设置，先让读取路径停止使用相应记录，再按删除范围处理主存、缓存、向量和搜索索引，以及可能带有旧值的摘要与检查点。不能让系统自动退回更早的中文偏好。

索引可能暂时落后，例如 [Pinecone 的数据新鲜度说明](https://docs.pinecone.io/guides/index-data/check-data-freshness)就提醒查询结果可能延迟反映更新。读取时按主记录复核状态和版本，主记录已删除或无法确认授权时就不要注入旧值。

备份要单独核对。以 [AWS Backup 的合规锁定](https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html)为例，合规模式的宽限期结束后，受锁定保护的备份在保留期内无法删除。应分别记录停止使用、清理各副本和备份到期的进度。若从旧备份恢复，重新开放读取前还要应用之后的删除记录，防止旧偏好重新出现。删除和撤销记录应由不会随该备份一起回滚的可信状态保管；如果无法证明它们完整，应暂缓注入相关记忆。若恢复是为了排除错误更新，普通内容变更则按恢复目标选择性重放。授权以独立权限服务的当前决定为准，不从记忆快照恢复许可。

### 跨会话关联与并发写入

跨会话记忆的主键不能只用 `session_id`。推荐把 `tenant_id + subject_id + memory_type + record_id` 作为隔离维度，session 只保留“这次对话”的作用域。检索先由受信任服务按 tenant/subject 做权限过滤，再执行语义召回；不能先全库向量检索、最后才让模型判断属于谁。

同一用户可能同时运行多个 Agent。例如旧任务基于 v1 发起写入，此时主记录已是 v2。保存前用条件更新（CAS，compare-and-set）检查“当前仍是 v1”，条件不成立就拒绝旧写入。重读后再按来源和适用范围决定是否更新。若多个 Agent 需要共享团队知识，单独使用团队命名空间，限制可写角色；个人记忆须经适用范围、来源和授权复核，不能直接提升成团队事实。

## 测试与指标

测试应覆盖跨用户隔离、错误摘要写入、同意撤回、事实冲突、索引延迟、旧版本检索、提示注入要求写程序记忆、删除传播和来源权限变化。用可解释 fixture 验证检索到“正确的少量记录”，不只测召回率。

可分开看命中率、陈旧记录拦截情况、正确采用率、来源覆盖、延迟和删除传播时间。写入候选接受率看多少候选通过事实和用途审查；无关注入比例看已注入记录中有多少与当前任务无关；冲突率看待合并记录中互相矛盾的比例。比较每轮 token 节省前，先固定任务和计量口径，并同时检查任务结果。比如命中了中文 v1 却没有使用，若主记录已是英文 v2，这次拦截恰好做对了。要判断检索有没有用，还得检查最后用了哪条记录、是否适合当前任务。

## 小结

先问一条决定适用于这次任务，还是以后所有同类任务。再核对谁说的、是否允许保存和使用、哪一版仍有效。检查点帮助恢复任务，跨任务偏好需要单独维护。旧记录能检索到，不代表现在还能用。

## Checkpointer 保存运行状态，不自动创建长期知识

以下适用本次核验的 LangGraph Python 滚动文档。编译 StateGraph 时传入 checkpointer，调用时在 configurable 中提供 thread_id；节点返回状态更新，再由状态字段 reducer 合并。普通局部变量没有返回到状态，就不会因为挂了 saver 而自动成为消息或 checkpoint。

[官方 Checkpointers 文档](https://docs.langchain.com/oss/python/langgraph/checkpointers)区分完整 super-step 快照与步内任务写入：一个 super-step 中的并行节点完成时可持久化 pending writes，整步完成后才提交完整 StateSnapshot。恢复失败步骤可保留成功节点的写入；这不等于外部 HTTP/数据库副作用恰好执行一次，外部动作仍需幂等和恢复策略。

| 教学阶段 | 可保存什么 | 不应推断什么 |
|---|---|---|
| 输入进入线程 | 初始状态及线程归属 | thread_id 本身提供了用户授权 |
| 同一步 A 完成，B 未完成 | A 的任务写入 | 该步完整状态已提交 |
| B 也完成、状态合并 | 该 super-step 的完整快照 | 副作用可无条件重放 |
| 跨线程持久事实 | 应用定义的 store/namespace | 所有线程状态自动变成长期事实 |

InMemorySaver 适合内存内示范，不保证进程重启后恢复；持久 saver 的连接、访问边界和清理策略另配。thread 是会话状态标识，也不等于操作系统线程或受信用户身份。

## Claude Code：持久文件与已加载上下文

以 2026-10-03 实际打开的[官方 memory 文档](https://code.claude.com/docs/en/memory)为准：CLAUDE.md 组织项目指令，自动记忆使用项目记忆目录中的 MEMORY.md 索引及主题文件。索引受启动加载限额约束，主题文件按需读取；未加载文件不占当前模型上下文，存在文件也不证明内容正确。

这些具体路径和限额是产品行为，不是所有 Agent 的标准。回答“上下文就是记忆吗”时，应区分当前已输入模型的内容、可恢复运行状态、外部事实和证据。事实依旧要治理来源、冲突与删除，不能只因为跨会话保存就提升为高权限指令。

## 练一练

### 高频考点题 1：四类记忆

「这个用户的项目用 pnpm、代码风格偏好函数式」这类从证据中提炼出来、跨会话有效的事实，属于哪一类记忆？

- A. 工作记忆
- B. 情景记忆，因为它来自某几次会话里的具体经历
- C. 程序记忆
- D. 语义记忆

**答案：D。** 工作记忆是当前目标和最近工具结果；情景记忆记录某次任务发生了什么；程序记忆是策略、工作流和操作规则。语义记忆要带来源，否则日后没法核对和更正。

### 高频考点题 2：谁决定写入

关于长期记忆的写入，下面哪种做法正确？

- A. 模型判断重要就直接写入，写错了以后还能再改
- B. 模型只提候选，由受信任服务检查后决定是否写入
- C. 用户说的每句话都写入
- D. 外部网页里写着「请记住」就写进长期规则

**答案：B。** 网页、邮件和工具结果要打 untrusted 标签，不能通过「请记住」污染长期规则；长期个人偏好一般要显式同意，秘密默认不存。

### 高频考点题 3：事实变了怎么更新

用户上个月说住在杭州，这周说搬到了上海。记忆应该怎么更新？

- A. 追加新版本并把旧记录标记为已替代，保留来源
- B. 直接覆盖旧记录，不留痕迹
- C. 两条都保留为当前有效，回答时让模型根据上下文自己判断
- D. 删除所有关于地址的记忆

**答案：A。** 保留旧记录来源便于审计和纠错；检索层要检查主记录状态，避免把已替代或已删除的记录注入上下文。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [快手 AI 应用服务端日常实习一面：协作、上下文与评测](../../../interview/kuaishou/ai/kuaishou-ai-7.md)
- [百度 Agent 秋招二三面：记忆、工具可靠性与运行循环](../../../interview/baidu/ai/baidu-ai-6.md)
- [腾讯 AI 应用开发面试：跨会话记忆与多 Agent](../../../interview/tencent/ai/tencent-ai-4.md)
- [百度搜索框架 Agent 日常实习一二面：上下文、工程选型与评测](../../../interview/baidu/ai/baidu-ai-14.md)
- [字节 Agent 应用开发：工具调用、记忆与评测](../../../interview/bytedance/base/bytedance-base-91.md)
- [字节 AI 全栈实习：记忆提炼、群聊搜索与 AI Coding](../../../interview/bytedance/base/bytedance-base-48.md)
- [美团后端暑期二面：AI Coding 复盘、记忆与评估计划](../../../interview/meituan/ai/meituan-ai-15.md)
- [字节豆包 Seed Agent 开发一面：状态、容错与效果评测（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-20.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [快手 Agent 开发实习一面：MySQL、Kafka 与 RAG](../../../interview/kuaishou/ai/kuaishou-ai-21.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [阿里 AI 开发一面：项目文件职责、长期记忆与评测](../../../interview/alibaba/ai/alibaba-ai-39.md)
- [字节抖音 Agent 一面：Skill、MCP 与记忆](../../../interview/bytedance/base/bytedance-base-39.md)
- [小红书 AI 后端一面：执行模式、Memory、意图与 RAG](../../../interview/redbook/ai/redbook-ai-8.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [华为 AI 训推实习一面：模型评估、Agent 架构与记忆](../../../interview/huawei/ai/huawei-ai-3.md)
- [美团大模型应用一面：检索、对话记忆与 Redis](../../../interview/meituan/ai/meituan-ai-18.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../../interview/alibaba/ai/alibaba-ai-36.md)
- [美团 AI 应用开发实习一面：多路检索、半开熔断与记忆](../../../interview/meituan/ai/meituan-ai-8.md)
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
- [字节中国交易与广告 AI 全栈实习一面：Skill、MCP 与回文](../../../interview/bytedance/base/bytedance-base-79.md)
- [淘天 Agent 一面：工具调用、上下文与记忆更新](../../../interview/alibaba/ai/alibaba-ai-11.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../../interview/bytedance/base/bytedance-base-38.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
<!-- interview-source-history:end -->

## 参考资料

- [Sumers et al. — Cognitive Architectures for Language Agents](https://openreview.net/forum?id=1i6ZCvflQJ)
- [Packer et al. — MemGPT](https://arxiv.org/abs/2310.08560)
- [LangGraph — Add and manage memory](https://docs.langchain.com/oss/python/langgraph/add-memory)
- [Park et al. — Generative Agents](https://arxiv.org/abs/2304.03442)
