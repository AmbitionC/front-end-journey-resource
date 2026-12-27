## 服务端的四道设计题

这份实习记录里，米哈游服务端线下直通面单独列了四道设计题。下面按原顺序给出练习思路，题面没有说明的系统条件会在回答里先讲清楚。

<details data-knowledge-key="api-idempotency">
<summary>（1）装备合成接口怎么设计，怎样避免材料被扣了却没拿到合成结果？</summary>
</details>
<p>以必成配方、材料和产物同库为例，我会用玩家 ID 和合成单号去重，在同一事务里校验配方和库存、扣材料、发产物、记结果。超时按原单号查结果，同号不同参数要拒绝。跨系统发放还得跟踪发放状态，失败后能恢复。</p>

延伸阅读：[接口幂等与结果确认](../../../knowledge/backend/api/api-idempotency.md)

<details data-knowledge-key="distributed-saga-consistency">
<summary>（2）玩家 A 和 B 分别在两台服务器上，怎么保证交易可靠？</summary>
</details>
<p>先看资产由谁记账，能在同一份账里原子划转就用一笔事务。跨库且允许中间态时，可以按交易号预留双方资产，持久化统一的提交或取消决定，再让双方幂等执行。超时先查状态，未完成就继续恢复。若要求同时可见，单靠补偿做不到。</p>

延伸阅读：[跨服务事务与补偿边界](../../../knowledge/backend/storage/distributed-saga-consistency.md)

<details data-knowledge-key="agent-coding">
<summary>（3）想在手机上通过聊天软件遥控 PC 上的 Agent 完成编程，每一步怎么设计？</summary>
</details>
<p>先把获准的聊天账号和 PC、仓库绑定，消息入口验明身份，给每项任务分配稳定 ID 并去重。PC 客户端通过认证通道领取任务，在受限工作区改代码、跑测试，按 ID 回传进度、差异和结果。断线后先查任务状态，推送或部署另行确认。任务服务应持久保存获准请求、验收条件和任务状态；不能把任意聊天文本直接拼成本机命令。</p>

延伸阅读：[Coding Agent 执行与验证](../../../knowledge/llm/agent/agent-coding.md)

<details data-binding-status="pending_semantic_verification">
<summary>（4）要做组队匹配，1 到 4 人一队，进入一个 100 人的场景服务器。给你一个 Agent，怎么完成这个需求？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认 Agent 是开发助手，还是运行时负责匹配的角色。假设整队进场、容量上限 100 人，场景服务按入场单号去重，原子预留整队名额，过期释放后拒绝迟到的确认。开发助手可以写并发用例，运行时的 Agent 可以提候选，但容量由服务端把关。</p>

## 技术核对资料

- [AWS：通过稳定请求身份让重试安全](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
- [Microsoft：Saga 的本地事务、补偿与隔离边界](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
- [GitHub：Agent 的权限边界及生成代码验证责任](https://docs.github.com/en/copilot/responsible-use/agents)
