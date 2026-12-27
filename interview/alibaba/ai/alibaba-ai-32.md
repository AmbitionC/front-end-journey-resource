## 面试记录与题序

淘天 AI 应用研发实习面试，记录未说明日期和轮次。页面第 1 至 10 题与原题同号。原记 11、12 连成一个比较句，合为第 11 题。第 12 至 15 题对应原题 13 至 16。

问题按记录转述，短答为编辑整理，供练习时参考。

## 项目与后端基础

<details data-binding-status="pending_semantic_verification">
<summary>（1）能展开介绍一下项目吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说用户想完成什么，再沿一次具体请求介绍系统怎样处理。挑一处自己做过的设计，说明为什么这么选、怎样验证，以及还有哪些情况没解决。</p>

<details data-knowledge-key="algorithm-linked-list">
<summary>（2）LRU 缓存用什么数据结构？</summary>
</details>
<p>哈希表按键找到节点，双向链表维护访问顺序。读命中或更新旧键就把节点移到头部，容量超限时删尾节点，同时删哈希条目。读写平均 O(1)，并发操作时要一起保护这两个结构。</p>

延伸阅读：[链表、指针与 LRU](../../../knowledge/cs/algorithm/algorithm-linked-list.md)。

<details data-knowledge-key="algorithm-stack-queue">
<summary>（3）异步处理中的生产者、消费者怎么协作？缓冲区怎么设计，底层用什么结构？</summary>
</details>
<p>生产者把任务放进有界队列，消费者按约定取走。固定容量可以用环形数组，维护读写位置和元素个数。多线程下可以直接用阻塞队列，空时消费者等待，满时让生产者限时等待或明确拒绝。还要约定队列关闭、任务取消或处理异常时，怎样唤醒等待者并可靠结束消费。</p>

延伸阅读：[栈、队列与任务调度](../../../knowledge/cs/algorithm/algorithm-stack-queue.md)。

<details data-knowledge-key="os-thread-sync">
<summary>（4）多线程读远多于写时，怎么保证共享数据安全？</summary>
</details>
<p>状态能整体替换时，可以让读者读取安全发布的不可变快照。需要原地更新时，用读写锁让读者共享、写者独占，读后再改要在写锁里重新检查条件。还要观察写请求会不会长时间等不到锁。</p>

延伸阅读：[锁、信号量与并发同步](../../../knowledge/cs/os/os-thread-sync.md)。

<details data-knowledge-key="nginx-proxy">
<summary>（5）从浏览器输入网址开始，怎么找到服务器？服务器又怎么找到对应的业务服务？</summary>
</details>
<p>以新建 HTTPS 连接并用 HTTP/2 为例，浏览器通过 DNS 取得地址，建立 TCP 连接并完成 TLS 握手和协议协商。请求到达反向代理后，按域名和路径选路由，再从后端实例里选一台转发。命中缓存或复用连接时，前面的步骤可能省掉。</p>

延伸阅读：[Nginx 反向代理与负载均衡](../../../knowledge/backend/devops/nginx-proxy.md)。

## 问答评估与模型

<details data-knowledge-key="rag-evaluation">
<summary>（6）RAG 知识库用于问答时，怎么评估质量？</summary>
</details>
<p>先给问题标出可接受答案和支持它的证据。检索阶段看前 k 条找回了多少应有证据、混进多少无关内容，生成阶段再检查结论正确性和引用支持。把没有答案、权限受限的问题单独测，看系统会不会乱答。</p>

延伸阅读：[RAG 评估与优化](../../../knowledge/llm/rag/rag-evaluation.md)。

<details data-knowledge-key="transformer-arch">
<summary>（7）Transformer 的核心思想是什么？</summary>
</details>
<p>把输入表示成带位置信息的向量，让每个位置通过自注意力从允许看到的位置汇总信息，再用前馈网络做变换。多层通过残差连接和归一化配合训练，不同任务可以用不同的可见范围。</p>

延伸阅读：[Transformer 架构原理](../../../knowledge/llm/basics/transformer-arch.md)。

<details data-knowledge-key="transformer-arch">
<summary>（8）多头注意力有什么好处？</summary>
</details>
<p>每个头用自己的投影计算匹配关系，让同一个位置可以同时从不同角度读取信息，最后再拼接并投影。各头未必分工明确，固定总维度时增加头数还会缩小每头的维度。</p>

<details data-knowledge-key="transformer-arch">
<summary>（9）为什么 Transformer 适合并行计算？</summary>
</details>
<p>训练时已知整段输入，可以用矩阵运算同时计算多个位置的注意力和前馈层。因果掩码能挡住未来信息，不要求逐个词循环训练。自回归生成时还得等前一个词元生成，缓存也消除不了这种依赖。KV Cache 保存历史位置已经计算的键和值，减少重复投影，但下一词元依旧依赖已生成的前缀。</p>

<details data-knowledge-key="prompt-few-shot">
<summary>（10）为什么 Few-Shot 给出具体案例，有时比纯文字指令更能让模型遵循要求、稳定人设和风格？</summary>
</details>
<p>“语气友好”有很多种理解，给出一组提问和回复，就能示范措辞、长度和拒答边界。模型在当前上下文里参考这些例子，权重没有更新。示例互相矛盾也会带偏输出，要用没放进提示的样本对照测试。</p>

延伸阅读：[Few-Shot 与 Zero-Shot 提示](../../../knowledge/llm/prompt/prompt-few-shot.md)。

<details data-knowledge-key="agent-paradigms">
<summary>（11）在模型思考、推理和自省任务里，CoT 提示、先规划再执行、边检索边思考的 RAG、原生 Thinking 模型，使用场景有什么区别？</summary>
</details>
<p>多步问题可以尝试用 CoT 类提示帮助分解，涉及多个有依赖的动作就显式规划和执行。缺外部事实时用 RAG 补证据，复杂且能核验结果的任务可以评估原生推理模型。几种办法能够组合，最后要比较正确率、延迟和成本。</p>

延伸阅读：[Reflection、Plan-and-Execute 与 Tool-Use](../../../knowledge/llm/agent/agent-paradigms.md)。

<details data-knowledge-key="rag-reranking">
<summary>（12）向量检索已经打过分了，为什么还要精排？</summary>
</details>
<p>向量检索能快速缩小范围，却可能把“允许退货”和“不允许退货”都排在前面。精排模型把问题和候选片段放在一起读，更容易比较适用条件。漏掉的片段无法靠精排补回，还要看排序改善值不值得增加延迟。这种联合编码问句与候选的模型常称为 Cross-Encoder，与分别编码后计算相似度的向量召回不同。</p>

延伸阅读：[Rerank 重排序原理与实践](../../../knowledge/llm/rag/rag-reranking.md)。

<details data-knowledge-key="llm-lora-peft">
<summary>（13）LoRA 微调与传统全量 SFT 有什么区别？</summary>
</details>
<p>SFT 说明用示范数据学什么，LoRA 说明哪些参数参与更新，所以可以用 LoRA 做 SFT。全量微调更新全部模型参数，LoRA 通常冻结基座，只训练选定层的低秩增量。它能减少优化器状态和适配器存储，但仍要为基座和激活留空间。</p>

延伸阅读：[LoRA 与参数高效微调：目标、增量与资源](../../../knowledge/llm/basics/llm-lora-peft.md)。

<details data-knowledge-key="llm-rlhf-dpo">
<summary>（14）有了 SFT 监督微调，为什么还需要考虑 RLHF 或其他强化学习？</summary>
</details>
<p>SFT 学的是给定示范，遇到多种可接受答案时，还可以利用人的偏好或可验证的任务奖励调整策略。奖励如果漏掉重要条件，模型可能靠取巧得高分。只有新增反馈能弥补现有缺口，并通过独立评测时，才值得加这一步。</p>

延伸阅读：[RLHF、RLAIF 与 DPO 的差异](../../../knowledge/llm/basics/llm-rlhf-dpo.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（15）能讲讲论文成果吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用一句话说明研究问题，再选一个关键对照讲方法改了什么、证据支持什么结论。把个人贡献和合作成果分开，指出实验没有覆盖的条件。</p>

## AI 编程环节

原记 17 只提到基于 Qwen3.5 编程，未披露具体任务、输入输出或验收条件。
