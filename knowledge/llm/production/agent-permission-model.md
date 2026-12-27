Agent 权限模型把“模型想做什么”转换为“当前主体在特定上下文中被允许对哪个资源执行什么操作”。认证只证明是谁，授权才决定能做什么；自然语言委托、模型置信度和工具可见性都不是权限。

## 用主体、资源、操作和环境描述请求

[NIST SP 800-162](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)把 ABAC 描述为根据 subject、object、requested operation 和环境属性评估策略。这个词汇非常适合 Agent：

```json
{
  "subject": { "user": "u1", "agent": "researcher", "tenant": "t1" },
  "resource": { "type": "document", "id": "d9", "classification": "internal" },
  "operation": { "name": "update", "fields": ["summary"] },
  "environment": { "purpose": "task-42", "network": "sandbox", "time": "..." }
}
```

在这个例子里，策略可以允许、拒绝或要求送审，还可以附加字段过滤、时间限制、审计或金额上限。关键属性要从可信的身份和资源服务取得，不能由模型自报。可对照 [NIST PDF](https://nvlpubs.nist.gov/nistpubs/specialpublications/NIST.SP.800-162.pdf) 中的访问控制组件。

![Agent 请求的主体、资源、操作和环境属性进入策略决策；低风险读取拿到绑定工具、目标、模式、TTL 和预算的能力票据，高风险写入还要经过绑定精确参数的升级审批；执行点在调用前重新校验票据和参数，放行或拒绝都写进审计](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/agent-permission-model-capability-approval-anim.dark.png)
*图：可见工具不等于可调用；最终执行点重新校验 capability 与参数。*

沿图中的两条路看文档 d9。假设用户只能读它，向量检索也确实找到了它。上面的请求却要改写 `summary` 字段。即使只读票据还有 15 分钟、20 次额度，服务端也要拒绝这次写入。只有策略本来就允许申请写入时，才进入图里的写入审批分支。

## 最小权限的维度

最小权限不是“只给三个工具”这么简单。范围包括：

- 工具/操作：read 与 write 分开；
- 资源：具体仓库、表、目录、账号、域名；
- 字段：只能读/改必要字段；
- 时间：短 TTL，任务结束撤销；
- 数量与成本：调用次数、金额、字节、收件人数；
- 网络与环境：只能在隔离环境访问批准目标；
- 转授：默认禁止 Subagent 再转授。

例如“允许发送邮件”过宽；更合理是“任务 42 中，用户 u1 批准向两个确认收件人发送预览 hash 为 X 的邮件，一次有效，10 分钟过期”。

## Capability Token

策略通过后可以发放短期能力票据（capability token），也可以直接建立受限句柄。若采用签名票据，可以绑定主体、目标、操作、参数约束、purpose、预算、过期时间、审批引用和唯一 ID，由执行层验签并核对适用范围。票据本身要妥善保管，限定使用环境，到期失效。里面不放长期秘密。

每条能读写资源的路径都得经过服务端控制的[策略执行点](https://csrc.nist.gov/glossary/term/policy_enforcement_point)（Policy Enforcement Point）。如果工具适配器是唯一入口，就由它在调用前按规则核对当前权限、票据和实际参数。如果还有能直接写入的接口，那些接口也必须执行同样的检查。放行和拒绝都留审计记录，执行后再记录实际资源、参数 hash、结果和消耗。

## Step-up Approval

读取公开信息可能自动放行。对发布、删除、支付、权限变更、外部消息和敏感数据导出等高风险动作，可以按策略要求额外审批（step-up approval）。[OpenAI approvals 文档](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)展示了工具调用暂停、产生 interruption 并从保存状态恢复的流程。

审批必须展示意图与实际参数，绑定 action hash、目标、计划版本和过期时间。用户批准“发送草稿”后内容、附件或收件人改变，旧批准失效。审批 UI 不应只显示模型生成的友好摘要，还要有机器解析的实际目标。

## 权限继承与多 Agent

在本例的受限委派策略下，子 Agent 的权限应取发起主体当前权限、主 Agent 可转授范围、子 Agent 上限与子任务最小所需范围的交集；显式拒绝优先，权限不足就拒绝。Supervisor 负责路由，不因此获得专家数据。共享服务要同时核对最终用户、代理身份和用途，不能只相信服务账号。

跨租户、跨用户和共享内存用 namespace 与访问控制同时隔离。消息中的 `sourceAgent` 可帮助审计，但需要认证，不能把自报字符串当身份。

## ReBAC、RBAC 与 ABAC 的组合

RBAC 表达岗位基线，如 reviewer 可读草稿；ReBAC 表达关系，如文档 owner 或项目成员；ABAC 表达资源分类、用途、时间和风险。生产系统常组合三者：先用角色/关系缩小候选，再用属性做细粒度判断。

这里采用默认拒绝、显式拒绝优先的规则（可对照 [Cedar 的决策语义](https://docs.cedarpolicy.com/auth/authorization.html)）。策略版本化、测试和渐进发布，模型不能生成后立即启用权限策略。

## 状态与撤销

换个前提。u1 原先有权修改 d9，这次更新也通过了审批，但排队时文档所有者撤销了共享。恢复任务时参数没变，批准也没过期，执行点仍要按当前权限拒绝写入。例如，资源服务可以在提交修改时同时检查授权仍然生效、权限版本与批准时相同；一次性批准的消费标记须与受控业务写入原子提交，跨服务无法共享事务时使用持久幂等记录及结果查询，不靠重复审批防重放。无法确认最新权限时，暂停这次高风险操作。

账号停用、资源密级变化、审批过期也会影响长任务。短期票据能缩短撤销窗口。执行点读到撤销记录才能据此拦截，缓存或跨节点同步可能有延迟。可参看 [RFC 7009 §2.2](https://www.rfc-editor.org/rfc/rfc7009.html#section-2.2) 对 OAuth 令牌撤销传播的说明。

远端操作超时后，不要通过重新申请权限盲目重放。先确认业务状态，幂等键与权限是两个正交条件：有权不代表重复安全，幂等也不代表有权。

## 测试与观测

策略测试覆盖 permit、deny、review、缺属性、伪造属性、过期 token、参数漂移、跨租户、委派扩大、撤销竞态和审批重放。可以用性质测试固定主体、策略版本和其他参数，验证只获准改 `summary` 的票据始终不能改其他字段。

审计记录主体链、资源、操作、purpose、策略版本、决策、义务、审批、token ID 和实际效果，敏感参数只存 hash/受控引用。指标包括 deny/review 比率、过宽 token、未使用 capability、参数不匹配、撤销延迟、跨租户阻断和人工批准后取消。

## 小结

Agent 权限来自受信任策略，而不是提示词。把每次动作建模为 subject—resource—operation—environment，请求最小范围 capability，高风险参数通过 step-up approval，再由工具执行点重新校验并审计。认证、授权、审批、幂等与沙箱各自解决不同问题，不能相互代替。

## 练一练

### 高频考点题 1：权限粒度

下面哪个权限定义最符合最小权限原则？

- A. 允许这个 Agent 发送邮件
- B. 允许这个 Agent 在工作时间发送邮件
- C. 允许这个 Agent 使用全部邮件相关工具
- D. 本任务中向指定收件人发一封已批准的邮件

**答案：D。** 最小权限包括工具、资源、字段、时间、数量、网络和转授多个维度。

### 高频考点题 2：权限在哪执行

模型绕过编排层，直接构造了一个工具请求。哪里应该拦住它？

- A. 系统提示里的规则说明
- B. 模型自己的安全对齐
- C. 工具适配器这个执行点
- D. 前端页面的按钮状态

**答案：C。** 工具适配器只有在所有调用都必须经过且无法绕开时，才能作为 Policy Enforcement Point；即使绕开编排层，执行端也要校验 capability。

### 高频考点题 3：Subagent 的权限

主 Agent 把任务委派给 Subagent，权限应该怎样给？

- A. 只给合同所需的子集，且默认禁止再转授
- B. 继承主 Agent 的全部权限，方便它完成任务
- C. 给比主 Agent 更大的权限，以防任务失败
- D. 不给任何权限，让它每一步都去问主 Agent

**答案：A。** 在受限委派策略下，子任务权限是发起主体当前权限、主 Agent 可转授范围、子 Agent 上限和任务所需范围的交集；显式拒绝优先，不能通过委派扩大权限。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [小红书 Agent 开发二面：结论正确性、安全边界与本地云端扩展](../../../interview/redbook/ai/redbook-ai-3.md)
- [美团容器平台 JAVA 一二面：消息一致性、MCP 权限与代码审查](../../../interview/meituan/ai/meituan-ai-5.md)
- [拼多多服务器开发一面：模型网关、动态鉴权与 Tool 授权](../../../interview/pinduoduo/ai/pinduoduo-ai-4.md)
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [字节全栈实习：Session、权限与前端基础](../../../interview/bytedance/base/bytedance-base-46.md)
- [阿里淘工厂暑期二面：数据迁移、Workflow 与工具授权](../../../interview/alibaba/base/alibaba-base-1.md)
- [百度 AI 应用社招一面：工作区权限、工具发现与上下文](../../../interview/baidu/ai/baidu-ai-7.md)
- [百度后端 Go / Agent 一面：会话恢复、记忆冲突与评测](../../../interview/baidu/ai/baidu-ai-2.md)
- [小红书 AI 全栈暑期二面：MCP 更新安全与 JSON 验收](../../../interview/redbook/ai/redbook-ai-11.md)
- [小红书 Agent 算法一面：研究停止、协作与租户](../../../interview/redbook/ai/redbook-ai-15.md)
- [小红书大模型平台全栈一面：写边界、Harness 与意图澄清](../../../interview/redbook/ai/redbook-ai-7.md)
- [阿里淘宝闪购 Agent 算法实习一面：框架、记忆与线上排障](../../../interview/alibaba/ai/alibaba-ai-6.md)
- [拼多多 Agent 复活赛二面：变更发布、业务提效与权限](../../../interview/pinduoduo/ai/pinduoduo-ai-5.md)
- [Coding Agent 项目面试：工具、上下文与记忆治理](../../../interview/common/agent/common-agent-2.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [NIST — Guide to Attribute Based Access Control](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
- [NIST SP 800-162 PDF](https://nvlpubs.nist.gov/nistpubs/specialpublications/NIST.SP.800-162.pdf)
- [OpenAI — Guardrails and human approvals](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
