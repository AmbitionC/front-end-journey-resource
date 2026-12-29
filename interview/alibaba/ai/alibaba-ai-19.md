### 淘天供应链 AI 应用一面：失败复盘、工具并行与精确检索

公司为阿里，标题注明淘天供应链、AI 应用研发一面；正文自述 9 月 21 日面试、无手撕并在之后得知流程结束，年份未注明。具体团队和总时长未给出。

根据公开面试自述选录，经历未经外部认证。短答和例子均为编辑教学补充，不代表候选人现场回答、原项目已实现能力或企业标准答案。

选录真实失败复盘、串行转并行、明确错误的检索三组。Skill 选择、脚本、效率证明、回归集、代码检索、知识库更新及 MQ 幂等并发问题都保留私有完整库存，未把本页选择范围写成整场全部题目。

## 原始提问

<details data-knowledge-key="agent-debugging">
<summary>（1）选一个真实 bad case，描述过程、Skill 判断/工具输出、如何优化与变化？</summary>
</details>

<p>沿实际轨迹还原输入、Skill 选择、工具参数、返回结果和最终产物，把观察与根因假设分开。固定当时的数据与版本，定位最早偏离预期的位置，再用最小改动验证假设；回归同类失败和正常场景。报告改进与退化，不能用一条修复后的成功截图替代效果证据。</p>
<p>教学例子：若误选工具源自描述重叠，修改描述后既看原失败是否修复，也看相邻任务是否新误选。例子是编辑演示，不是作者披露的bad case。</p>

知识导航：[Agent 调试方法与失败复现](../../../knowledge/llm/production/agent-debugging.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（2）不同 Skill 之间模型怎样选择？提示词怎么写？</summary>
<p>关联知识点待核实。</p>
</details>

用触发条件、输入合同、排除项和示例描述能力，按任务最小召回并在相近技能冲突时澄清或由确定性路由选择。测试准确触发、拒绝误触发和失败恢复；提示词不能授权新工具。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Skill 调用什么工具（原帖答只有 py 脚本）？</summary>
<p>关联知识点待核实。</p>
</details>

脚本本身可以是可执行资源，宿主需有合法工具执行能力、参数合同、权限与退出码。原帖记无单独工具、只有脚本，不补实际执行器或内部实现。

<details data-binding-status="pending_semantic_verification">
<summary>（4）脚本怎么写？</summary>
<p>关联知识点待核实。</p>
</details>

把重复确定步骤封装为可验证输入输出、明确异常及退出码的函数/命令，限定文件和网络权限、保护秘密，使用幂等和测试夹具；实际脚本未披露不复原。

<details data-knowledge-key="agent-debugging">
<summary>（5）怎么证明 Skill 真提升效率，怎样做回归评测集？</summary>
</details>

固定输入任务、当前基线、结果成功标准与权限，在未参与调优的样本上比较成功率、耗时、人工修改、Token/工具成本及失败切片。保留同源分组隔离和回退，不仅计算模型生成速度。

<details data-knowledge-key="agent-parallel-tools">
<summary>（6）Agent 串行工具/脚本，怎么判断并改成并行？</summary>
</details>

<p>先画数据依赖和副作用冲突，只把互不依赖、无冲突的操作并发执行。设置总体和单工具并发上限、超时、取消与配额，保留调用标识对应结果；部分失败要有明确合并规则。用相同任务比较总耗时、成功率和资源占用，不能只增加并发数。</p>
<p>教学例子：两次只读查询可以独立发出；写记录再读取新版本则有依赖。并发返回顺序不同，结果仍按调用标识关联，不能按数组到达位置猜。</p>

知识导航：[并行工具调用与依赖调度](../../../knowledge/llm/agent/agent-parallel-tools.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（7）怎样让 AI 看代码更准？大代码库怎么查它为何找不准？</summary>
<p>关联知识点待核实。</p>
</details>

从授权仓库、版本与索引状态开始，按入口/符号/调用链/测试缩小上下文，用词法精确查询和语义补充，不靠一次全文向量。复查召回候选、相关代码版本、引用、装配与模型结论，结合固定真实任务归因。

<details data-binding-status="pending_semantic_verification">
<summary>（8）知识库怎样更新，需要人 review 吗？</summary>
<p>关联知识点待核实。</p>
</details>

原始来源、授权、版本、去重和删除撤权贯穿增量更新，构建完整新索引后原子切换；自动校验来源和引用，语义冲突或高风险变更人工审查。真实结果回归后再上线。

<details data-knowledge-key="rag-hybrid-search">
<summary>（9）用户给明确错误，为什么向量检索反而查不到，怎么改进？</summary>
</details>

<p>向量相似度擅长语义候选，却未必精确保留错误码、标识符、路径或版本条件。先核对解析、入库、过滤和查询是否正确，再考虑关键词/BM25与向量混合召回、重排及精确字段过滤。用带正确证据的失败样本评估，不能见到未命中就统一换Embedding模型。</p>
<p>教学例子：错误码只差一位可能含义完全不同，词项精确匹配和版本过滤可补语义召回；最后仍需检查段落是否真的解释该错误。</p>

知识导航：[Hybrid Search 混合检索](../../../knowledge/llm/rag/rag-hybrid-search.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）消息队列重复消息怎样处理（幂等ID，伪代码）？</summary>
<p>关联知识点待核实。</p>
</details>

以业务唯一ID为键，事务内尝试写去重记录（唯一约束），只有首次成功才执行业务写，随后提交，再ACK；失败回滚不标成功，重投读取已提交终态。伪代码：BEGIN; INSERT processed(id) IF ABSENT; if inserted: apply_business_write(); COMMIT; ACK。外部副作用需下游幂等或先对账。

<details data-binding-status="pending_semantic_verification">
<summary>（11）能不能用布隆过滤器？</summary>
<p>关联知识点待核实。</p>
</details>

Bloom 可作为快速候选过滤，但存在假阳性，不能以“可能存在”拒绝未处理的真实消息；可与权威唯一键/事务组合，查到可能重复仍精确确认。过滤器新建或不同步时阴性也不是完整处理证据。

<details data-binding-status="pending_semantic_verification">
<summary>（12）同时消费消息有并发怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

以共享持久事务的唯一约束或条件版本作裁决，不能先查再写；锁只能在覆盖所有写者且正确租约与恢复下成立，真正业务不变量由权威持久层保证。

<details data-binding-status="pending_semantic_verification">
<summary>（13）同一消息投递到A、B两台机器怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

本地Map去重无效，A/B必须共同使用权威唯一业务ID和原子提交合同；若一实例处理中断，另一实例按租约/检查点与持久终态恢复，未知结果先对账。

<details data-binding-status="pending_semantic_verification">
<summary>（14）实习、项目拷打。</summary>
<p>关联知识点待核实。</p>
</details>

原帖未公开本组详细问法或现场回答，不生成具体经历。

## 其他环节

原帖明确无手撕。

