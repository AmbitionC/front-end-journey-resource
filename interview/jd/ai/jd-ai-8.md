## 实习业务与人工接管

京东推荐算法暑期实习一面。原文围绕之前的实习连问了客服场景、指标、记忆、工具调用和意图识别，最后是手写题。以下短答为编辑练习，实际用过的模型、指标数值和项目结果都没有记下。

<details data-binding-status="pending_semantic_verification">
<summary>（1）上一家实习公司主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用一句话讲清它为哪类人提供什么产品或服务，再说自己所在团队负责其中哪一环。只介绍可以公开的业务范围。</p>

<details data-knowledge-key="agent-human-in-loop">
<summary>（2）客服是怎么切换到人工处理的？</summary>
</details>
<p>先说谁触发接管，比如用户主动要求，或者当前操作需要人工授权。进入转接状态就暂停新的自动操作，把对话摘要、已做过的事和待确认结果交给坐席。确认有人接手后更新负责人，避免两边重复处理。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（3）业务的具体场景是什么？</summary>
</details>
<p>选一类真实请求，先说用户想解决什么问题，再沿处理流程讲要查哪份资料、能做哪些操作、什么情况得交给人。最后说用什么证据确认用户的问题已经解决。</p>

<details data-knowledge-key="agent-metrics">
<summary>（4）项目里的指标怎么做？</summary>
</details>
<p>比如算转人工率，先定统计时间和哪些会话纳入分母，再数其中真正发生人工接管的会话，同一会话转多次也只算一次。还得结合工单结果和复访情况看解决率，用户没转人工也可能只是放弃了。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（5）有没有评估过，具体哪些优化让转人工率下降了？</summary>
</details>
<p>如果只看改动前后，还得考虑两段时间的问题难度和用户构成有没有变化。可以先用同一批请求逐项打开或关闭改动，找出哪些会改变转接判断。要估计真实影响，再做同期随机对照，把想验证的一项单独分组，同时看解决率和必要的转接有没有被拦掉。</p>

## 幻觉、失败与记忆

<details data-knowledge-key="agent-metrics">
<summary>（6）之前模型的幻觉率有多高？</summary>
</details>
<p>要先说按整条回答算，还是逐条事实算。比如按回答算，就从基线版本抽样，对照当时有效的资料核实，把至少含一处无依据事实的回答数除以已核验的回答数。没有基线样本就不能报百分比。</p>

<details data-knowledge-key="agent-metrics">
<summary>（7）对比过优化前后的幻觉差异吗？</summary>
</details>
<p>可以让两个版本处理同一组请求，固定知识版本和标注规则，再逐条核对。除了比较整体比例，还要看哪些场景从错变对、哪些反而退步，同时看拒答有没有增加。</p>

<details data-knowledge-key="agent-metrics">
<summary>（8）客户不知道模型出现了幻觉，为什么幻觉会直接导致转人工？</summary>
</details>
<p>这里不能先认定有直接因果。用户可能不知道答案是编的，但照着做行不通，就会要求人工处理。得把同一会话里的回答、事实依据和接管原因串起来核对，还要排除用户一开始就要求人工、业务强制转接等情况。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（9）“无法解决用户问题”太宽泛，具体是哪些问题解决不了？</summary>
</details>
<p>可以拿实际失败记录按卡住的位置来分。比如资料不全就找不到政策依据，工具查不到订单就拿不到当前状态，涉及人工审批时即使知道怎么办也不能直接操作。每类都要说明判断依据和后续处理办法。</p>

<details data-knowledge-key="agent-memory">
<summary>（10）长期记忆对当前这一轮有什么实际意义？</summary>
</details>
<p>比如用户以前明确说过想看简短摘要，这轮又没改要求，取回这个偏好就能少问一次。只有相关、仍有效、允许使用的记忆才该带入本轮。如果这轮明确要详细解释，就按新要求来。</p>

<details data-knowledge-key="agent-failure-recovery">
<summary>（11）项目流程中出现过失败吗？通常是哪类失败？</summary>
</details>
<p>按实际情况说有没有遇到过，再挑一次能查到记录的情况，指出从哪一步开始偏离预期。比如检索没找到依据就先补资料或澄清，写入请求超时则先查执行结果，不能直接再写一次。</p>

## 检索、工具与工作流

<details data-knowledge-key="rag-pipeline">
<summary>（12）项目里的知识检索是怎么做的？</summary>
</details>
<p>可以拆成建索引和在线查询两段。先把材料按语义切开，连同出处、版本和访问范围一起建索引。查询时在有权限的范围内召回候选，再重排、去重，把有用的段落交给模型，最后核对回答里的引用。</p>

<details data-knowledge-key="function-calling">
<summary>（13）模型可以边思考边调用工具吗？</summary>
</details>
<p>可以在一个任务里交替推理和使用工具，能否在同一轮里多次交替要看接口。模型先提出调用，运行时拿到完整参数、检查权限后执行，再把结果交回模型。不能看到输出流里出现工具名就提前执行。</p>

<details data-knowledge-key="agent-react">
<summary>（14）ReAct 框架里，CoT 的 thinking 部分能自动调用工具吗？</summary>
</details>
<p>单靠思考文本不会执行工具。ReAct 中模型提出动作，外部程序识别出调用请求，检查工具和参数后执行，再把结果作为观察交回去。看起来能自动继续，是因为程序在重复这个过程，还需要权限检查和停止条件。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（15）逻辑已经很明确，为什么不用 Workflow，而要用更复杂的 Agent 架构？</summary>
</details>
<p>如果分支和结束条件都能提前写清楚，我会先用固定工作流，方便测试和排错。只有某一步必须读完新信息才能决定怎么走、分支又很难列全时，才考虑让 Agent 做这一步。再用同一批任务看完成质量有没有提高，值不值得增加延迟和成本。</p>

<details data-knowledge-key="rag-routing">
<summary>（16）结束语、招呼语这类场景也要做 RAG 知识检索吗？</summary>
</details>
<p>单纯问好或道别通常不用查知识库。要看完整的一句话，比如先问好再问退款政策，还是要查适用的规定。如果问的是订单现在到哪了，就需要有权限的实时查询。评测还要同时记录不必要检索和应检索却漏掉的请求，不能为减少调用牺牲真实业务问题的答案质量。</p>

<details data-knowledge-key="agent-memory">
<summary>（17）实习里的长短期记忆是怎么实现的？</summary>
</details>
<p>一种做法是按会话保存近期消息、当前任务和工具结果，每轮只带上需要的部分。跨会话还有效的偏好和事实，在获准保存后单独记录来源和时间。读取时先检查用户身份、权限和有效期，再按当前问题取回相关内容。长期记录更新、撤回时应处理版本冲突和派生索引失效；短期摘要遗漏的事实要能按授权回读权威原文。</p>

<details data-knowledge-key="llm-long-context">
<summary>（18）实际遇到过 Lost in the Middle 吗？</summary>
</details>
<p>要先确认关键证据确实送到了模型，而且没被截掉。可以固定材料和问题，只把证据换到开头、中间和结尾，多次对比正确率。如果放在中间时稳定变差，才有理由怀疑模型对位置敏感。</p>

<details data-knowledge-key="llm-long-context">
<summary>（19）文本多长时会出现这个问题？</summary>
</details>
<p>没有通用的字符数门槛。固定模型版本和任务，按 Token 数分几档长度，在每档都比较不同证据位置的表现。还要单独改变干扰内容，避免把材料变难误当成长度的影响。</p>

## 接入模型与意图识别

<details data-knowledge-key="llm-model-selection">
<summary>（20）你们用的是哪个模型？内部还是外部接入的？</summary>
</details>
<p>先核对实际服务配置，说明能公开的模型名、版本和调用方式。模型从哪里来、部署在哪里、请求经过哪层接口要分开讲，走内部网关也可能是在调外部服务。仅凭一个接口地址不能确定底层模型。外接 API 还要核对数据区域、保留规则和版本生命周期；自托管则要计入算力、推理成本、升级和运维，并在同一任务集验证质量与降级方案。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（21）如何提升模型的意图识别能力？</summary>
</details>
<p>先看最容易互相认错的几类，检查标签边界和标注有没有冲突。再有针对性地补低频说法、否定表达和依赖上下文的样本。用独立测试集看每一类的精确率和召回率，另外检查不支持的请求会不会被错误接进来。可一起报告 macro-F1 和各类样本数；分类阈值先在验证集选定，再冻结到独立测试集评估，避免反复调参污染测试。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（22）用什么模型、什么方式训练意图分类模型？</summary>
</details>
<p>假设每个请求只对应一个业务意图，可以用预训练文本编码器接分类层，拿标好意图的请求做监督微调。训练时只给预测那一刻能看到的上下文，同一会话别分散到训练集和测试集。具体用什么模型得以项目记录为准。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（23）一共定义了多少个意图？</summary>
</details>
<p>要对照当时那一版标签表来数，先说清算的是能直接路由的叶子意图，还是连父类和兜底项也算。比如查不同订单通常只是订单号不同，不必每个订单都算一个意图。记录没给标签表，具体数量没法确定。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（24）意图识别模型的输出格式是什么？</summary>
</details>
<p>分类器可以先输出每一类的分数，再按固定映射得到意图 ID。若用生成模型，可以要求返回带标签版本和意图 ID 的结构化对象，程序校验后再路由。格式合规还得看意图是否判断正确。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（25）意图名称会不会输出得不标准，多字或少字？</summary>
</details>
<p>让模型自由写名称就可能出现这种情况。程序可以只接受当前版本里允许的意图 ID，再由字典给出显示名称。遇到未知值就停下来澄清或转人工，不能按字面相似度猜一个会触发操作的意图。</p>

## 手写题

<details data-binding-status="pending_semantic_verification">
<summary>（26）最长公共前缀（原文只记题名）</summary>
<p>关联知识点待核实。</p>
</details>
<p>先问清输入和返回要求。假设给的是一组字符串，要返回所有字符串共有的最长开头，就按位置逐列比较，最多比到最短字符串的末尾。某一列有不同字符就返回之前相同的部分，第一列就不同则返回空串。空集合怎么处理要单独约定。</p>
