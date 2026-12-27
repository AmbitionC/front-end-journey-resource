## 自我介绍和论文项目

这次暑期实习二面约 29 分钟，主要聊两个项目，没有代码题和基础知识问答。原记录有五项，其中第二个项目按讲述顺序分成三个部分。下列短答是复盘练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先说自己最近主要研究什么，再用一两句话说明做过的两个项目各解决了什么问题。选一个自己亲手完成的环节，接下来就能直接讲细节。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍一下第一个论文项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录中提到共享屏幕讲论文，中途有追问，具体问题没有留下。练习时可以先用图讲清研究问题，再挑一个对照实验，说明改了什么、怎么控制其他条件、结果能支持哪条结论。</p>

## 第二个项目的三个部分

面试官要求先讲 RAG 项目全貌，再展开数据处理和微调。下面三项都属于这一次项目介绍。

<details data-knowledge-key="rag-pipeline">
<summary>（3）先介绍一下 RAG 项目的整体流程。</summary>
</details>
<p>可以拿一个用户问题走一遍。离线把资料处理成能检索的片段，在线按用户权限召回、排序，再把相关证据交给模型生成回答。答错时，先看证据有没有找着，再看模型有没有用对。离线还要把切块建立索引并跟踪索引版本，源数据或权限改变后同步更新，避免在线召回过期资料。</p>

<details data-knowledge-key="rag-pipeline">
<summary>（4）再讲讲项目里的数据处理细节。</summary>
</details>
<p>我会挑一份原始文档，展示怎么清理重复内容、按标题和段落切块，并给每块保留出处、版本和权限。再拿一个带限制条件的问题试检索，检查结论和适用条件有没有被切散。</p>

<details data-knowledge-key="llm-training-overview">
<summary>（5）项目里的微调部分怎么做？</summary>
</details>
<p>先说调的是哪个模型、想改善哪类错误。比如要让回答更忠于证据，可以准备有依据的回答和证据不足时的拒答示范，按来源分开训练、验证和测试数据。用验证集选方案，最后在留出的测试集上和原模型对比。</p>

## 反问和到岗时间

<details data-binding-status="pending_semantic_verification">
<summary>（6）反问环节，面试官介绍了业务。</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里提到的业务包括多模态对话和文生图，具体反问没有记下。练习问法可以是“实习生通常会参与哪类应用，主要负责其中的哪一部分？”</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）什么时候可以到岗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先给出自己能确定的最早到岗时间。如果还要等学校安排，就说明目前能确定到哪个月、什么时候可以再确认具体日期。</p>
