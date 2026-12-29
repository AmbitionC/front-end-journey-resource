问题选自作者自述的阿里云Agent一面记录。以下短答用于备面讲解，不代表作者当场作答。原记录标注4.10，面试年份未确认。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用本人真实背景、技术栈、项目职责与验证介绍，不替作者补经历。

<details data-binding-status="pending_semantic_verification">
<summary>（2）实习拷打，是否接触公司其他产品或业务？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际接触的业务、授权和工作职责区分亲自做、协作与了解；原帖没有给现场答案。

<details data-binding-status="pending_semantic_verification">
<summary>（3）项目开发遇到什么难题，后续怎样改善？</summary>
<p>关联知识点待核实。</p>
</details>

选真实项目中的问题说明约束、症状、证据、方案比较与验收；原帖具体难题未披露，不能代写经历。

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（4）工作流与 Agent 区别，什么时候用哪个？</summary>
</details>

路径和条件能预先确定时，用代码固定步骤更便于测试、恢复和控制成本。任务需要根据新证据决定下一步时，可在明确权限与预算内让 Agent 选择工具。生产系统可以把检索、模型判断放在工作流节点中，同时由代码掌握校验、审批、重试和提交。不能把“用了模型”当作必须全流程自治的理由。

<details data-knowledge-key="os-ipc">
<summary>（5）分布式系统进程间通信方式，哪种最高效；跨主机通信呢？</summary>
</details>

同机可选管道、消息队列、共享内存或本地 socket；共享内存能减少数据复制，但同步、内存生命周期和竞争成本仍需处理，不能不看负载就宣称最快。跨主机需网络通信，可比较请求响应、RPC和消息中间件的延迟、吞吐、契约与故障语义；本机共享内存通常不能直接跨机器使用。

<details data-knowledge-key="grpc-basics">
<summary>（6）HTTP 和 RPC 区别，为什么公司选 RPC、为什么快？</summary>
</details>

HTTP 是通信协议，RPC 是远端调用的抽象，两者可以组合，例如 gRPC 通常使用 HTTP/2。选择时看接口契约、序列化、连接复用、流式传输、超时和兼容演进；二进制消息或连接策略可能改善特定负载，但“RPC天然快于HTTP”没有统一结论，需要同任务测量。

<details data-binding-status="pending_semantic_verification">
<summary>（7）对大数据的了解，有没有听说 Data+AI？</summary>
<p>关联知识点待核实。</p>
</details>

原帖无指定产品或技术栈，可从数据采集、质量、存储计算、治理与 AI 检索/训练/推理使用解释依赖；具体方案按本人真实了解，不把术语当确定架构。

<details data-knowledge-key="spring-external-config">
<summary>（8）AI Coding：本地 YAML、INI 配置热更新，支持监听并更改。</summary>
</details>

先把文件解析成带版本的候选配置，完成语法、类型和业务校验，再一次性交换当前配置快照。监听需处理编辑器原子替换、重复事件、短暂半写与删除，加入去抖和失败保留旧版本；异步读取须防止旧结果覆盖新版本。测试新增、无效配置、快速连写、重命名、读失败和并发读。文件监听和参数刷新只是环节，不能把任意配置变更都热替换到正在运行的对象。

## 其他环节

原帖记录前半小时正常问答、后半段 AI coding。

