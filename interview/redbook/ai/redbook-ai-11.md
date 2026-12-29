公司：小红书；方向：AI全栈开发暑期实习；轮次：二面。面试日期和部门未披露。按12组编号题和括号匹配记录；原记录没有实际接口或Schema，以下合同、例子和答案均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）讲一下常用大语言模型。</summary>
<p>关联知识点待核实。</p>
</details>

基于真实使用版本和任务比较模型架构/上下文/工具/多模态/价格等能力，版本随时间变化；不代填历史模型。

<details data-binding-status="pending_semantic_verification">
<summary>（2）NL2SQL项目pipeline怎样布？</summary>
<p>关联知识点待核实。</p>
</details>

自然语言意图、权限过滤的schema/术语候选检索，澄清歧义、生成SQL候选，解析/只读校验/限制预算和行数、受控执行，回传可验证结果；不直接执行任意写SQL。

<details data-binding-status="pending_semantic_verification">
<summary>（3）向量检索具体策略？</summary>
<p>关联知识点待核实。</p>
</details>

匹配Embedding/度量、候选和ANN参数，词法混合补专业术语，重排、权限过滤和真实评估；原项目实测未知。

<details data-binding-status="pending_semantic_verification">
<summary>（4）术语匹配多个字段怎么做，有实体映射吗？</summary>
<p>关联知识点待核实。</p>
</details>

带业务实体/字段字典、同义词和schema关系的候选映射，结合上下文/关系/权限排序并保来源；低置信或冲突澄清，不靠语义分自动确定字段。

<details data-binding-status="pending_semantic_verification">
<summary>（5）Skill与MCP区别？</summary>
<p>关联知识点待核实。</p>
</details>

Skill可复用场景步骤/资料，MCP规范工具/资源服务的发现和调用，可组合；运行授权由宿主。

<details data-knowledge-key="agent-permission-model">
<summary>（6）开发MCP update方法怎样确保安全？</summary>
</details>

把更新操作建成服务端受控动作：验证身份、资源归属、允许修改的字段和当前版本，再校验输入与业务不变量。敏感修改按风险取得具体参数授权，执行后读取实际结果；模型能发现工具或给出合法JSON，都不代表有权修改资源。

MCP的[2026-07-28 Tools规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)要求服务器验证输入、实施访问控制、限制调用并处理输出；客户端也要对敏感操作、结果校验、超时和审计作相应处理。协议描述不能替代业务授权。

教学例子：`update_document`只允许当前用户修改自己文档的标题。服务端从认证身份取得用户，查文档归属，限制字段为title，并用expected_version避免覆盖他人刚完成的更新。不能相信模型传来的owner_id，也不能因为工具声明为“安全”就跳过鉴权。

重试还有独立问题：一次更新已完成但响应丢失时，盲目重放可能产生额外副作用。应用需按动作语义设计幂等标识或先查询状态；有权限不等于重复执行安全。审计保留主体、资源、字段变化、版本和结果，敏感内容使用受控引用。

延伸阅读：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）秒杀超卖如何解决？</summary>
<p>关联知识点待核实。</p>
</details>

入口预扣可挡流，权威数据库原子条件库存更新及唯一约束、事务保证不超卖与防重；异步中未知状态对账，幂等补偿，不能只靠Redis脚本和MQ。

<details data-binding-status="pending_semantic_verification">
<summary>（8）Prompt平时怎么写，有哪些细节？</summary>
<p>关联知识点待核实。</p>
</details>

目标与作用域、事实来源、输入输出契约、例子、失败路径和验证，分稳定与动态上下文；测试真实正反例不只改措辞。

<details data-binding-status="pending_semantic_verification">
<summary>（9）Prompt里的workflow和约束不遵守怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

关键步骤/权限由宿主状态机和校验器作为硬前置，结构化输出验证、失败有界回退或澄清，不能只加强Prompt无限重试。

<details data-knowledge-key="prompt-structured-output">
<summary>（10）强制下游LLM输出JSON，Prompt怎样写？</summary>
</details>

Prompt应给出明确对象结构、字段含义、缺失值规则和正反例，并要求不附带解释；应用仍要先严格解析JSON，再校验Schema和业务事实。Prompt表达期望，校验决定是否接收，不能把一句“只输出JSON”当成可靠性保证。

例如只接受含answer与evidence_ids的对象，可以定义下面的应用层Schema。它是教学合同，不是某家模型API的参数，也不保证模型必然生成合格结果。

```json
{
  "type": "object",
  "properties": {
    "answer": {"type": "string"},
    "evidence_ids": {"type": "array", "items": {"type": "string"}}
  },
  "required": ["answer", "evidence_ids"],
  "additionalProperties": false
}
```

[JSON Schema的对象说明](https://json-schema.org/understanding-json-schema/reference/object)明确区分properties、required和additionalProperties：列出字段不等于要求字段存在，也不自动拒绝额外字段。Prompt中还应说明没有证据时怎样表达，不能鼓励模型编造ID凑字段。

返回值即使通过Schema，也可能引用不存在的片段或给出错误事实。应用应检查ID属于本次证据集合，并验证其确实支持答案。解析失败、截断、字段错误与事实失败分别记录；只对可恢复错误做有上限重试，最终保留失败状态，不能静默吞掉坏字段继续执行。

延伸阅读：[结构化输出与 JSON Schema](../../../knowledge/llm/prompt/prompt-structured-output.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（11）Redis TTL和懒刷新区别？</summary>
<p>关联知识点待核实。</p>
</details>

TTL是键到期约束，Redis惰性删除（访问时检查）与主动过期负责回收；应用懒刷新常指读miss时回源或按允许陈旧窗口更新，语义需先澄清。TTL本身不自动更新业务数据。

<details data-binding-status="pending_semantic_verification">
<summary>（12）特别多if嵌套怎么解决？</summary>
<p>关联知识点待核实。</p>
</details>

先梳理互斥条件和边界，可用guard clauses、表驱动、策略/责任链或状态机；不是一概套模式，测试所有关键分支与错误/顺序以防改变语义。

<details data-binding-status="pending_semantic_verification">
<summary>（13）算法｜括号匹配。</summary>
<p>关联知识点待核实。</p>
</details>

栈保存左括号，遇右括号检查栈顶是否对应并弹出，空栈或不匹配立即失败，遍历后栈空才合法；O(n)时间/空间，忽略非括号按题面。



## 延伸阅读（非原题主绑定）

- [mcp-tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [json-schema](https://json-schema.org/understanding-json-schema/reference/object)
