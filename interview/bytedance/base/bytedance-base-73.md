### 字节 AI 全栈一面：断点续传与代码回归

候选人自述为字节 AI 应用全栈一面，具体部门与面试日期未披露。本文按真实记录的原题组恢复，以下机制答法仅作教学参考。

面试经历、岗位与轮次来自候选人自述，未独立认证。短答和教学例子为编辑补充，不代表候选人现场回答或企业标准答案。

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

<p>简洁说明真实岗位相关经历、个人职责及验证结果，不补造项目和指标。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）介绍腾讯这段实习，在项目里做了哪些内容？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按实际业务场景、负责模块、个人改动与验收结果说明。原文未给完整项目，不替候选人认领团队成果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）治理告警归属率具体做了什么？分子分母含义、监控点和归属准确率怎样定义？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先把归属覆盖率与准确率分开：覆盖率可定义有明确责任归属的有效告警数 / 有效告警总数；准确率应基于已复核样本中归属正确数 / 已复核带归属告警数。具体业务时间窗口、去重、未复核处理和正确标签规则要固定，原文无真实口径，不宣称这就是项目指标。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）指标收敛分级治理怎样做，人工还是机制？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先明确重复告警、关联事件、优先级和负责人，使用版本化规则及已复核样例，必要时人工处理无法归类项。监控误合并、漏告警和归属准确率，不能只降低告警数就认为风险下降。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）第一段全栈开发怎样提升上传成功率？</summary>
<p>关联知识点待核实。</p>
</details>

<p>分解入口拒绝、网络中断、服务确认、校验和提交等阶段，按同口径失败样本定位瓶颈。可用有界重试、断点续传和幂等提交，真实效果要按实际数据验证，不能编造提升比例。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）为何上传需要凭证？数据采纳率如何定义，失败率是什么情况？</summary>
<p>关联知识点待核实。</p>
</details>

<p>上传凭证限定对象、操作、作用域和过期时间，不等于数据已被业务采纳。先写清采纳率与失败率的分母是请求、文件还是有效业务样本，去重和状态终态按合同确定；原文没有真实定义或指标。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）为什么不能让采集员升级到最新版本？</summary>
<p>关联知识点待核实。</p>
</details>

<p>从真实部署环境、设备版本、用户流程和兼容要求说明限制；旧客户端需保持接口兼容及可支持范围。原帖未提供具体原因，不替业务决策补造限制。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）iOS 热修技术了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>需区分远端配置/服务端数据与修改已签名客户端可执行行为。根据应用分发渠道、平台规则和真实实现核对边界；不能用热修名义绕过签名或审核。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）有没有不升级版本的情况下把代码改动推送到手机上的办法？</summary>
<p>关联知识点待核实。</p>
</details>

<p>已预置的可配置能力可通过版本化配置改变行为，服务端修复也可能不需客户端升级；原生 executable 更新通常需正常版本分发。不能把任意远程脚本当作安全通用热修，适用范围须按平台和应用约定。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）断点续传怎样做，用 HTTP 吗？</summary>
<p>关联知识点待核实。</p>
</details>

<p>保存有身份和文件版本的上传会话，按已确认偏移或分片状态重新发送缺失数据，服务端去重与校验。具体 HTTP 头、上传 ID 和完成提交遵循采用的应用上传协议，不能把下载 Range 机制直接套成通用断点上传。</p>

<details data-knowledge-key="file-upload-service">
<summary>（11）断点续传时，客户端已发送2.5M就能从那里继续吗？</summary>
</details>
<p>应以服务端确认的上传状态为准，先核验会话身份和文件版本，再查询已接受的偏移或分片。以tus为例，HEAD返回Upload-Offset，后续PATCH携带匹配偏移；对象存储Multipart则按上传ID与已确认part清单补传缺失块，两类协议不能混用。客户端显示已发送2.5M不证明后端已接受这些字节。已Abort的S3上传不能用原uploadId继续，需新建会话。</p>

<p>教学例子（非原项目协议）：客户端显示已发2.5M，服务端确认的偏移却更早，应从服务端确认位置按协议恢复；若本地文件已经变化，应重新建立上传会话，不能把旧分片拼进新文件。</p>

技术核对：[tus：可恢复上传协议](https://tus.io/protocols/resumable-upload.html)、[Amazon S3：分片上传](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)。

知识导航：[文件上传、分片与对象存储](../../../knowledge/backend/api/file-upload-service.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（12）现在会手写代码吗，还是以 AI Coding 为主？</summary>
<p>关联知识点待核实。</p>
</details>

<p>按真实实践说明哪些功能自己设计、手写、AI辅助和验证。关键代码应能独立解释及修复，不用生成量掩盖工程能力。</p>

<details data-knowledge-key="agent-coding">
<summary>（13）AI生成大量代码时，怎样防止改坏其他模块？</summary>
</details>
<p>先固定需求、代码基线和影响范围，把大段生成拆成连贯且可审查的小变更；AI摘要不能代替差异审查。沿调用方、公共接口与依赖选择验证，结合静态检查、类型检查、受影响单元和集成回归，检查异常、权限及兼容路径。记录真实命令和结果，区分环境失败与代码失败；保护他人已有修改，重要变更经独立审查，未验证项如实保留。</p>

<p>教学例子（非原项目回归）：上传主路径测试通过，但补丁同时删掉共享鉴权分支，其他接口便可能退化。应审查共享函数的差异，并补跑拒绝访问等相关场景，不能仅凭新功能跑通就合并。</p>

技术核对：[SWE-bench：任务与测试评测](https://www.swebench.com/original.html)、[Git：diff比较](https://git-scm.com/docs/git-diff)。

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（14）腾讯项目本身有自动化测试吗？个人集群怎样测试？</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文无实际测试环境或框架。备考时说明变更影响范围、真实测试层级、隔离测试环境与测试数据、部署方式和失败回滚，不能把在个人集群部署当生产验收。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（15）代码改坏其他模块或其他人的功能怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

<p>先用差异和依赖图确定受影响接口，跑相应契约、集成与回归测试，保护他人未合并改动。若已发布按实际影响、安全回滚或前滚，再保存复现和预防测试；不自动覆盖其他模块。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（16）死锁怎么发生的？</summary>
<p>关联知识点待核实。</p>
</details>

<p>经典资源死锁同时满足互斥、持有并等待、不可抢占、循环等待四条件。可通过锁顺序、缩小持锁范围或合理超时降低风险，但超时不自动恢复业务一致性。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（17）如何设计死锁监控，用什么图算法检测环路？</summary>
<p>关联知识点待核实。</p>
</details>

<p>对单实例资源的等待关系，在一致性快照中建等待图：线程指向所等待持有者，用DFS颜色标记或强连通分量寻找环。多实例资源或快照不一致时单纯环不必然表示死锁，需核资源占有、可用实例和等待语义；监控还要区分饥饿和长期慢等待。</p>


<details data-binding-status="pending_semantic_verification">
<summary>（18）算法题：回溯＋剪枝（完整题面未公开）。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先澄清搜索状态、合法选择、终止条件和输入规模。回溯逐步选、撤销并保留不变量；剪枝只排除能够证明不可能产生有效解的分支。原文未记录完整题目，不能断言具体实现和复杂度。</p>


原文最后为反问环节，具体问法及回答没有记录。
