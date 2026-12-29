公司：百度；方向：后端；来源自述为秋招一面，并写有 7 月 30 日，未明确年份与部门。本文按项目、稳定性、Agent、基础和算法记录原23组问题。原题缺失的系统细节与输入约定不复原，以下解答及例子均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）Skill项目｜上线后有哪些实际数据指标？</summary>
<p>关联知识点待核实。</p>
</details>

先区分调用量/活跃、合格任务成功率、延迟、错误、成本与业务结果；分母、统计窗口和版本一致，原帖无具体实测值。

<details data-binding-status="pending_semantic_verification">
<summary>（2）Skill项目｜用户量增长，系统瓶颈在哪里？</summary>
<p>关联知识点待核实。</p>
</details>

按入口/排队、线程和连接池、模型限流、RPC/DB、缓存命中及热点、外部依赖拆延迟、吞吐和资源，固定负载验证实际瓶颈。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Skill项目｜重新设计会怎么优化架构？</summary>
<p>关联知识点待核实。</p>
</details>

先说明真实约束及瓶颈，再考虑职责分离、接口契约、配置版本、缓存、并发控制、故障隔离和观测；不盲目上架构。

<details data-binding-status="pending_semantic_verification">
<summary>（4）Skill项目｜Prompt 调用包含 RPC 和 DB 查询，如何降压？</summary>
<p>关联知识点待核实。</p>
</details>

按依赖批量、合并同键读、缓存稳定配置、合理连接池/并发/超时和限流；不能因缓存去掉权限验证或数据版本。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Skill项目｜缓存放在哪，数据怎么设计、过期多久？</summary>
<p>关联知识点待核实。</p>
</details>

进程内适合低延迟稳定数据，分布式便于跨实例共享；键带租户、对象、版本，TTL结合更新频率、允许陈旧窗口和回源容量，处理失效失败。

<details data-binding-status="pending_semantic_verification">
<summary>（6）Skill项目｜线上某个 Skill Prompt 配置有问题，怎么快速修？</summary>
<p>关联知识点待核实。</p>
</details>

不可变版本和可审计配置；确认受影响流量，灰度候选或还原上一已验证版本，确保正在运行的任务不被无意混版本，复现原失败后验证。

<details data-binding-status="pending_semantic_verification">
<summary>（7）Skill项目｜大 Prompt 拆 Skill，除省 Token 还有哪些优势？</summary>
<p>关联知识点待核实。</p>
</details>

按职责/能力契约复用、按需加载、独立版本与测试、缩小误改和评估范围；拆分也可能增加选择错误、跨技能依赖和上下文遗漏。

<details data-knowledge-key="logging-monitoring">
<summary>（8）稳定性｜接口上线后耗时增加，怎么定位？</summary>
</details>

先确认受影响的版本、接口与请求范围，比较延迟分布、错误、流量和资源饱和，再沿同一请求的 tracing 分段找等待发生在入口、应用还是依赖。把发布变更与慢请求证据关联，验证具体假设后修复或回滚；只有耗时变长，不能直接判定是数据库或模型变慢。

例如教学场景中 p50 基本不变而 p99 上升，应进一步看慢请求是否集中在某租户、参数或实例，并分开排队时间、连接池等待、数据库执行、外部调用与序列化。使用可关联的 request_id/trace_id 对齐指标、跨度与日志，同时检查监控口径是否随发布改变。

[Google SRE 的监控章节](https://sre.google/sre-book/monitoring-distributed-systems/)以延迟、流量、错误和饱和度组织观察，也区分用户可见症状与内部原因。没有错误日志不意味着没有失败：可能是采集、日志级别、关联或错误传播出了问题，必要时在受控范围增加证据，避免无边界记录敏感内容或高基数标签。

回滚能帮助缩小与版本相关的范围，但不单独证明根因；还要复现触发条件、比较修复前后的相同请求合同与负载，并保留回归用例。原帖没有指标、调用链或真实根因，本文不能代填排查结论与改善比例。

延伸阅读：[日志、指标、Tracing 与告警](../../../knowledge/backend/devops/logging-monitoring.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（9）稳定性｜缓存失效，大量请求打数据库怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

单飞热点重建、TTL抖动、多级保护、限回源并发和按业务允许的旧值窗口降级；数据库饱和时优先保护权威。

<details data-binding-status="pending_semantic_verification">
<summary>（10）稳定性｜缓存和DB数据不一致怎么同步？</summary>
<p>关联知识点待核实。</p>
</details>

先提交DB再失效，失败通过可靠事件/重试协调；用版本/受控回填处理旧值晚回填，强一致路径查权威。

<details data-binding-status="pending_semantic_verification">
<summary>（11）稳定性｜MQ消息积压怎么查？</summary>
<p>关联知识点待核实。</p>
</details>

消费 lag、产生/消费速率、分区/组、失败重试、慢依赖和单条处理时延；隔离异常消息，谨慎扩并发/实例且维持语义，不能直接清队列。

<details data-binding-status="pending_semantic_verification">
<summary>（12）稳定性｜并发修改同一数据怎么保证正确？</summary>
<p>关联知识点待核实。</p>
</details>

数据库事务用行锁或条件原子更新，明确业务不变量、幂等、影响行及冲突重试；隔离级别和写范围决定具体方案。

<details data-binding-status="pending_semantic_verification">
<summary>（13）稳定性｜不使用行锁有哪些方案？</summary>
<p>关联知识点待核实。</p>
</details>

乐观版本/CAS 并检查失败、原子条件更新、单键串行队列或设计不冲突的数据模型；数据库执行底层仍可能加锁，不把应用不显式锁等同无锁。

<details data-binding-status="pending_semantic_verification">
<summary>（14）Agent｜Agent和普通LLM最大区别？</summary>
<p>关联知识点待核实。</p>
</details>

LLM产生文本/工具调用候选；Agent在目标与状态中循环执行、观察、校验和停止并受权限/预算约束。

<details data-binding-status="pending_semantic_verification">
<summary>（15）Agent｜为什么需要 MCP？</summary>
<p>关联知识点待核实。</p>
</details>

统一客户端与工具/资源服务的发现、调用和消息契约，有利于互操作；不是所有服务必须MCP，真实权限、参数与幂等仍运行时负责。

<details data-binding-status="pending_semantic_verification">
<summary>（16）Agent｜怎样管理多个 MCP？</summary>
<p>关联知识点待核实。</p>
</details>

注册服务身份和版本、授权能力、命名冲突、健康与超时，按当前任务发现可用工具；连接/错误隔离和审计不依赖模型自行判断。

<details data-binding-status="pending_semantic_verification">
<summary>（17）Agent｜旅游 Agent 的 Prompt 怎样设计？</summary>
<p>关联知识点待核实。</p>
</details>

先固定目的地/日期、预算、偏好、限制与资料时效；工具证据与用户授权分开，未知则澄清，输出可比较方案及限制，未经同意不执行购买。

<details data-binding-status="pending_semantic_verification">
<summary>（18）Agent｜Memory 模块怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

按会话状态、经验证长期记忆及当前工作视图区分；记录来源、主体、版本、有效期、权限、更新冲突和删除传播，检索只返回当前任务有权使用的事实。

<details data-knowledge-key="agent-tool-timeout">
<summary>（19）Agent｜多工具中途失败怎么恢复？</summary>
</details>

保留每一步的输入、结果与执行状态，失败后先判断是否有副作用及结果是否已确定，再决定重试、查询状态、补偿或暂停。只在剩余时间与次数预算内重试可恢复故障；重复执行可能改变业务时需要幂等或核对。人工介入应带着当前状态恢复，不能把整个流程盲目从头再跑。

教学例子是一条“查库存→创建订单→发送通知”的流程。库存查询暂时失败可以有界重试；创建订单超时则可能已经成功，应按稳定业务请求身份查询或复用幂等结果，再决定下一步。撤销既成副作用属于补偿，补偿本身也可能失败，不能把一次异常处理称为全流程自动回滚。

[RFC 9110 对幂等的定义](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)约束重复请求的预期效果，[AWS 的重试退避模式](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)强调瞬时故障、幂等与重试负载。应把总 deadline 分配给各步骤，避免每层各自耗尽整段超时并层层叠加重试。

超过预算或结果无法确认时，把已完成、失败、未知状态及证据交给人工或业务恢复流程。[OpenAI 的人工审核与可恢复状态说明](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)说明暂停后继续同一状态的方式；这不是对来源所用框架的认定。原帖仅保留了重试、异常处理和必要时人工介入的简答，以上是补充设计。

延伸阅读：[工具超时、取消与重试](../../../knowledge/llm/agent/agent-tool-timeout.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（20）基础｜数据库常见索引？</summary>
<p>关联知识点待核实。</p>
</details>

B+树、哈希、全文、空间等依DB引擎；唯一/联合/覆盖分别描述约束、列组合和查询覆盖，不能当索引物理结构分类。

<details data-binding-status="pending_semantic_verification">
<summary>（21）基础｜HTTP请求发出到返回经过什么过程？</summary>
<p>关联知识点待核实。</p>
</details>

解析URL、DNS（若需）、建连/复用、HTTPS握手（若需）、请求经代理/服务端、读取响应、连接复用；HTTP/3用QUIC而非TCP，按实际协议区分。

<details data-binding-status="pending_semantic_verification">
<summary>（22）基础｜HTTP和RPC有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>

HTTP是应用层协议，RPC是远程过程调用抽象，可建立在HTTP/2等之上；契约、序列化、流式、超时重试及服务发现视具体实现。

<details data-knowledge-key="algorithm-array">
<summary>（23）手撕｜无重复字符最长子串。</summary>
</details>

维护一个不含重复字符的连续窗口，并记录每个字符最近出现的位置。读到重复字符时，将左边界推进到该字符上次位置之后，且左边界不能后退；每步更新最大窗口长度。在哈希操作平均 O(1) 的模型下，时间 O(n)，额外空间取决于出现的字符种类。

原记录只保留题目名称，没有输入输出或字符约定。下面教学函数返回按 Unicode 码点计的长度；子串必须连续，不能删掉中间字符后当作子串。

```javascript
function longestUniqueSubstringLength(text) {
  const lastSeen = new Map();
  let left = 0, right = 0, best = 0;
  for (const char of text) {
    const previous = lastSeen.get(char);
    if (previous !== undefined) left = Math.max(left, previous + 1);
    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
    right += 1;
  }
  return best;
}
```

处理 abba 的最后一个 a 时，它上一次出现的位置已在窗口外，不能把 left 从 2 退到 1，因此必须取 max。空串返回 0，全部相同字符返回 1，abba 返回 2；这些是教学例子，不是原题测试数据。

[ECMAScript 的字符串迭代器规范](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-@@iterator)规定按码点迭代，码点仍不等于用户可见的一个字素。若面试题要求 UTF-16 码元、字节、字素或实际子串，遍历、索引和输出都应采用同一单位，不能从题名推定 ASCII 或具体长度上限。

延伸阅读：[数组、字符串与双指针](../../../knowledge/data-structure/algorithm/algorithm-array.md)。



## 延伸阅读（非原题主绑定）

- [Google SRE：监控分布式系统](https://sre.google/sre-book/monitoring-distributed-systems/)
- [AWS：Retry with backoff](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)
- [OpenAI：Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
- [ECMAScript：String iterator](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-@@iterator)
- [RFC 9110：幂等方法与自动重试](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods)
