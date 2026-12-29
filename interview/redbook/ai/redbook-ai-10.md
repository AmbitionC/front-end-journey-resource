公司：小红书；方向：AI全栈暑期实习；轮次：二面。面试日期和部门未披露。按9个原编号问记录。答案与示例是编辑教学补充，不代表作者实际方案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习内容分别介绍，从背景到开发迭代。</summary>
<p>关联知识点待核实。</p>
</details>

按真实项目目标、个人贡献、技术迭代、结果和失败说明，不代编。

<details data-knowledge-key="rag-pipeline">
<summary>（2）RAG流程。</summary>
</details>

RAG有数据入库与在线回答两条路径：先把文档解析、切分并建立带来源的索引，再对用户问题检索候选、选择证据、组装上下文并生成回答。生成后要检查引用支持和证据不足的情况；检索到相似文本，不等于已经获得正确答案。

离线路径保存原文、文档版本和可访问范围，切块后建立关键词或向量等索引。在线路径使用当前用户的访问范围检索，必要时做重排和去重，再把有限证据交给模型。RAGAS的[原始出版页](https://aclanthology.org/2024.eacl-demo.16/)说明，检索上下文、生成忠实度和生成质量应分别评价。

教学例子：问题询问某虚构产品v2的安装限制，索引却只返回v1说明。此时即使向量分数很高，也不能把v1内容无条件套给v2。应检查版本和适用范围；没有v2证据就明确说明资料不足。

排查错误时沿链路找：正确文档是否入库、相关块是否召回、证据有没有在排序或截断中丢失、生成是否误读。这样才能决定修数据、修检索还是改生成提示，不把每次失败都归咎于大模型。

延伸阅读：[RAG 完整流程实战](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Go的sync包、实际应用和原理。</summary>
<p>关联知识点待核实。</p>
</details>

Mutex/RWMutex保护共享状态，WaitGroup等待任务，Once执行一次初始化，Cond按条件循环等待，Map适用于特定并发访问模式；并发安全组合仍需业务约束，结合真实项目答。

<details data-knowledge-key="agent-skill-design">
<summary>（4）平时制作Skill、介绍自己的方案。</summary>
</details>

把一类可重复任务写成有触发条件、步骤、资源和验收方式的能力包；描述负责让Agent选对，正文负责说明做法，脚本和参考材料按需加载。介绍自己的方案时，要说明实际解决的任务和失败样例，不能只展示一个文件名。

按[Agent Skills格式规范](https://agentskills.io/specification)，最小目录包含带name、description的SKILL.md，正文可以引用scripts、references或assets。规范强调渐进披露；具体加载和工具授权能力仍取决于宿主，文档不能自己授予执行权限。

教学例子：做一个“接口变更检查”Skill，description写清用于已有接口变更，不用于新产品需求。正文要求读取差异、找调用方、核对请求响应合同并输出兼容性风险；较长的检查示例放入references，必要脚本只在允许环境执行。

评估时准备应触发、不应触发和信息不足的任务，检查是否选对Skill、步骤有没有遗漏、输出能否被验收。一次跑通不等于稳定有效；修改描述可能提高召回，也可能增加误触发，两者都要观察。原帖未提供作者Skill内容，上述不是复原其实现。

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）日常生活中AI提效的地方？</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实任务说明输入、输出、时间与质量验证，区分辅助和自动执行，不编经历。

<details data-binding-status="pending_semantic_verification">
<summary>（6）介绍Gin框架。</summary>
<p>关联知识点待核实。</p>
</details>

Go HTTP Web框架，基于net/http，提供路由、middleware、context、参数绑定和响应等；验证参数、鉴权、错误处理和资源控制需业务补齐，不把框架自带全安全。

<details data-binding-status="pending_semantic_verification">
<summary>（7）AI coding从需求到实现流程？</summary>
<p>关联知识点待核实。</p>
</details>

明确目标、约束/契约、测试与仓库上下文，拆小步实现，独立运行测试/审查，再真实交付和回滚。

<details data-binding-status="pending_semantic_verification">
<summary>（8）如何防止AI坏代码，如何测试？</summary>
<p>关联知识点待核实。</p>
</details>

先可失败的验收/回归用例，检查边界、权限、并发和错误，审diff、静态检查与真实测试/联调；AI自评不等于实际通过。

<details data-binding-status="pending_semantic_verification">
<summary>（9）手撕｜固定顺序入栈的出栈顺序（回溯）。</summary>
<p>关联知识点待核实。</p>
</details>

若要求枚举所有合法序列，DFS维护下一待入栈索引、当前栈与结果序列，每步可入下个元素或出栈顶，输出满n记录并回溯。输出规模Catalan数，时间至少O(n·结果数)，递归工作空间O(n)（除输出）；若仅检查单一序列则线性模拟。原帖未给具体输入。

## 其他环节

原作者自述后续未通过。



## 延伸阅读（非原题主绑定）

- [ragas](https://aclanthology.org/2024.eacl-demo.16/)
- [skill-spec](https://agentskills.io/specification)
- [context](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
