### 百度 AI 应用社招一面：工作区权限、工具发现与上下文

公司为百度，岗位为 AI 应用工程师，社招一面；正文自述视频面、不含手撕并在之后得知流程结束。面试日期、时长与具体部门未注明。作者注明部分权限实现不是自己负责、事后向同事确认，不能将其改写为个人已验证实践。

以下问题根据候选人公开自述选录，经历未获外部认证。原帖未提供完整现场答案；短答与例子均为编辑教学补充，不代表候选人实际作答、项目实现或企业标准答案。

以下按四组实际原问和组内追问记录；未披露项目实现不补造。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）项目一｜多 Agent 合作项目做了什么？怎么实现千人千面？</summary>
<p>关联知识点待核实。</p>
</details>

按实际职责、目标和输入输出说明；个性化可通过经授权偏好和历史事实、当前上下文、可版本化策略，隔离不同用户，不能凭模型猜个人属性。

<details data-knowledge-key="agent-permission-model">
<summary>（2）项目一｜权限管理、工作区管理，越权其他目录怎么办？</summary>
</details>

<p>由受信任执行层把主体、任务、允许根目录和读写操作绑定起来，解析实际目标后校验边界，并限制跨用户、跨工作区和符号链接等越界路径。子 Agent 只继承完成子任务需要的权限，提示词或目录名字不能代替授权。访问被拒时返回明确结果，不让模型自行扩大范围。</p>
<p>教学例子：任务只允许读取工作区 A，传入相对路径或链接最终指向 B 时仍应拒绝；知道 B 的路径不代表拥有访问权。原文只说越权被禁止，没有披露具体执行协议。</p>

知识导航：[最小权限、授权与工具调用确认](../../../knowledge/llm/production/agent-permission-model.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目二｜为什么选 LangChain，为什么没用向量库？</summary>
<p>关联知识点待核实。</p>
</details>

按实际语言生态、模型工具适配和链路复杂度说明；小规模结构数据或关键词索引足够时不需独立向量库，语义规模/召回压力增大再评估。

<details data-knowledge-key="prompt-context-compression">
<summary>（4）项目二｜Message 上下文怎么处理，文件太大怎么压缩？</summary>
</details>

<p>先估算模型输入、输出与工具预算，优先保留当前目标、约束、关键事实、来源和未完成动作。大文件可按结构解析与检索相关片段，确定可删除内容后再考虑抽取或摘要；高精度代码、数字或相互冲突的证据应保留原始引用。按任务成功和证据保真度验收，不能只比较压缩率。</p>
<p>教学例子：长文档只有一节包含当前配置条件，先取这一节并保留标题与来源；若摘要丢掉否定词，字数虽少也不合格。并非原项目采用过该具体方案。</p>

知识导航：[上下文压缩、摘要与裁剪](../../../knowledge/llm/prompt/prompt-context-compression.md)。

<details data-knowledge-key="agent-tool-selection">
<summary>（5）项目二｜动态 Tool 加载和注册，工具很多怎样优化？</summary>
</details>

<p>在可信注册表保存稳定 ID、版本、用途、输入输出与权限要求。先按权限过滤，再按任务检索和排序候选，按需加载所选工具的完整 Schema；执行前再次校验当前授权与参数。用真实意图集衡量漏选、误选、成本与延迟，不按固定数量断言必须换架构。</p>
<p>教学例子：文档查询任务只发现获准的只读候选，选中后再加载其参数合同；删除工具即使语义相关，也不能因召回分高而被授权。这里没有补写原项目的注册表实现。</p>

知识导航：[工具发现、选择与路由](../../../knowledge/llm/agent/agent-tool-selection.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（6）上下文压缩｜上下文包含什么，如何按重要性排序？</summary>
<p>关联知识点待核实。</p>
</details>

包含系统目标约束、用户输入、工具合同及证据、历史状态与当前未决项；按权限和任务相关性、依赖、来源新旧及可靠性排序，避免把格式类别当唯一重要度。

<details data-binding-status="pending_semantic_verification">
<summary>（7）RAG｜全流程 chunk、embedding、混合检索、重排和生成。</summary>
<p>关联知识点待核实。</p>
</details>

解析原文件并切块保来源，Embedding向量索引与BM25词法索引候选召回，再按相关性/权限重排，给LLM有效证据并验证引用与输出。

<details data-binding-status="pending_semantic_verification">
<summary>（8）RAG｜Chunk 怎样切，200—500 如何定大小？</summary>
<p>关联知识点待核实。</p>
</details>

保留标题路径、语义边界与来源跨度；原帖没说单位（字符还是token），不能直接当标准。固定样本比较证据覆盖、上下文噪声、排序和生成成本决定范围与overlap。

<details data-binding-status="pending_semantic_verification">
<summary>（9）RAG｜BM25 原理？</summary>
<p>关联知识点待核实。</p>
</details>

基于词频饱和、逆文档频率（少见词区分度通常高）及文档长度归一化计算查询词相关分；不同实现参数/IDF细节不同，和向量分应考虑尺度或用RRF。

## 其他环节

原帖反问业务及内部模型使用情况，候选人自述后来未通过。

