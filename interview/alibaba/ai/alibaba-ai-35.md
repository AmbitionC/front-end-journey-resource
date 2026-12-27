## 面试记录与题序

阿里云 AI 应用开发二面。原记 1 和 6 只写了面试环节。页面第 1 至 4 题对应原题 2 至 5，第 5、6 题对应原题 7、8。

问题按记录转述，短答为编辑整理，供练习时参考。

开场是实习项目深挖，具体追问没有记录。

<details data-knowledge-key="agent-eval-framework">
<summary>（1）怎么设计评价体系？搭过相应的评测系统吗？</summary>
</details>
<p>先定什么算完成。比如查订单，既要答对状态，也不能读到别人的订单。把正常、缺信息和越权请求放进隔离的评测集，用同一环境比较版本。如果搭过系统，就沿一次回归讲清任务怎么跑、结果怎么判、失败样本怎么回看。对模型输出有随机性的用例应重复运行，记录成功率波动及失败类别；同时保留执行轨迹便于比较。</p>

延伸阅读：[Agent 评测](../../../knowledge/llm/production/agent-eval-framework.md)。

<details data-knowledge-key="multi-agent">
<summary>（2）项目里用的是多智能体吗？整体工作流是什么样的，为什么这样选？</summary>
</details>
<p>先说真实做法，再顺着一个任务讲谁拆分、各分支拿到什么信息、最后谁核对结果。只有分支需要独立探索或隔离上下文时，拆成多个智能体才可能合算。两个固定查询并行跑就能解决时，还要掂量额外的通信和等待成本。</p>

延伸阅读：[多智能体选型](../../../knowledge/llm/agent/multi-agent.md)。

<details data-knowledge-key="rag-pipeline">
<summary>（3）知识库是怎么搭的？做过哪些性能优化？</summary>
</details>
<p>文档先清洗和切块，带上版本与访问范围建索引。查询时在有权看的范围里召回、重排，再把原文片段送给模型。优化要先分段计时，比如重排最慢就试着减少候选，用同一批问题同时比较尾部延迟和关键证据召回率。</p>

延伸阅读：[RAG 知识库](../../../knowledge/llm/rag/rag-pipeline.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（4）实践中碰到过哪些困难？怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从一次排障讲起。比如答案引用了过期规定，就用同一条请求依次查索引版本、返回片段和模型实际收到的内容。找到旧版本混进来的第一步，修完再用新旧规定都存在的样本回归。</p>

## 实习工作与编程环节

原记 6 还提到对实习工作内容的询问，未记下具体问题。

<details data-binding-status="pending_semantic_verification">
<summary>（5）如何实现一个日志分析系统，计算关键指标？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认日志格式、统计窗口和指标定义。比如按请求统计错误率，就先按约定处理重复记录和无效行，再用失败请求数除以有效请求总数。空窗口标为无数据，坏行单独计数。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）平时用 AI 多吗？占比多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把占比的分母说清。比如按最近一个月完成的任务统计，记录哪些环节用了 AI、哪些结果经过自己核对。没有记录就说明是估计，不能从使用比例直接推出节省了多少时间。</p>

## 补充阅读（按页面题号）

- 第 4 题的延伸阅读：[项目经历与面试表达](../../../knowledge/career/agent-resume-interview.md)。
- 第 5 题的延伸阅读：[日志与指标](../../../knowledge/backend/devops/logging-monitoring.md)。
- 第 6 题的延伸阅读：[AI 编程与验证](../../../knowledge/llm/agent/agent-coding.md)。
