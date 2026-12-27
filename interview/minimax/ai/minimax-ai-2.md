## 工作流告警与指标

这场 MiniMax AI Infra 平台研发二面从自我介绍开始，面试官随后追问了腾讯实习中的工作流告警。短答用于面试练习，具体项目配置和个人贡献要以亲历为准。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从最熟悉的一项平台工作讲起，先说使用者遇到什么问题，再说明自己负责的模块和关键决定。挑一个能用日志、测试或设计记录说明的细节展开。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（2）腾讯实习里，为什么把工作流告警改成指标上报？想解决什么问题？</summary>
</details>
<p>比如任务第一次超时，第二次就成功了，按日志里的报错词计数仍可能报一次失败。指标可以把两次尝试和一次最终成功分开记，按受影响的任务数告警。切换前再拿同一批任务和终态记录对照，找出漏算和多算的情况。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（3）这里的告警具体指什么？</summary>
</details>
<p>告警要告诉值班的人，什么异常已经严重到需要处理了。比如某类工作流在一段时间内持续失败，就要带上影响范围、持续时间和排查入口，让接手的人知道先查哪里。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（4）任务失败本来就会通知业务方，为什么还需要告警？</summary>
</details>
<p>业务方关心的是自己的任务有没有跑完。平台还得知道是不是同一个依赖拖垮了很多任务，或者队列一直不动、任务根本没走到能发通知的那一步。两边收到消息后要做的事也不同。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（5）以前为什么用日志关键字匹配？</summary>
</details>
<p>如果当时已经有日志却没有统一的状态事件，匹配关键字可以很快接上告警。代价是文案一改可能漏报，一条异常跨多行又可能重复计数。实际选它的原因还要看当时有哪些数据可用。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（6）指标具体记录什么？</summary>
</details>
<p>工作流最终成功、失败和取消各计多少，执行尝试和重试另外记。再看耗时分布、队列里最老的任务等了多久，以及最近有没有采到数据。单次运行编号放日志与 Trace，拿它当指标标签会让时间序列越积越多。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（7）哪些情况会让工作流失败？</summary>
</details>
<p>先看最后确认的执行状态。刚提交就失败，查输入和权限。执行中断，查资源不足、依赖超时或执行进程退出。外部任务已经完成但状态没写回时，先对账，免得又执行一次。</p>

## 节点安装与常驻权限

<details data-knowledge-key="agent-sandbox-escape">
<summary>（8）由 DaemonSet 里的 agent 安装 CRI 运行时，怎样保证装成功？</summary>
</details>
<p>先确认节点上已有能启动这个 Pod 的运行时，空白节点得先引导。按节点核对依赖和目标版本，让安装可以安全重做。验收要检查 kubelet 能否通过目标 CRI 接口启动并清理测试负载。失败时上报卡在哪一步，只对临时故障限次重试。固定安装包版本和可信来源，按节点核对兼容性，先少量节点灰度。</p>

<details data-knowledge-key="agent-sandbox-escape">
<summary>（9）这个 agent Pod 里的容器本身也是特权容器吗？</summary>
</details>
<p>要看实际的容器安全配置。DaemonSet 负责把 Pod 调度到目标节点，是否开启特权要看每个容器的 privileged 设置。即使没开，也得核对它能访问哪些宿主目录、设备和管理接口。</p>

<details data-knowledge-key="agent-sandbox-escape">
<summary>（10）换成常驻方案后，考虑过哪些攻击风险？</summary>
</details>
<p>常驻服务如果一直持有高权限，安装包被替换、管理请求未经授权或凭据泄露，都可能影响宿主机。可以把短时安装和日常巡检分开，巡检只给必要的读权限，安装包要验来源，管理操作要核身份并留记录。确需特权时限制发布者、服务账号、宿主挂载和管理入口，防止管理 socket 与凭据滥用。</p>

## 告警归属、工作流恢复与上传重构

<details data-knowledge-key="logging-monitoring">
<summary>（11）怎么理解告警归属率？</summary>
</details>
<p>先问归属指规则有负责人，还是事件真有人接手。按接手算，可以用一个时间窗内正确团队按时接手的事件数，除以去重后所有应处置事件数。没人认领的也要放进分母，分母为零时标成不适用。</p>

<details data-knowledge-key="logging-monitoring">
<summary>（12）考虑过怎样减少告警吗？</summary>
</details>
<p>先把同一事故的重复通知合并，再看哪些瞬时异常自己就恢复了，哪些需要持续一段时间才通知。明确是同一上游故障时，可以抑制重复的下游提醒。改完拿真实事故回看漏报和接手耗时，防止安静了却没人处置。用服务目录、值班表、兜底与升级路径落实归属，维护静默要有时限；也核对误路由。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）腾讯实习里那套工作流架构是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以顺着一个实际任务画出来。请求从哪里进，谁判断依赖已满足，谁派发和执行，最后状态存在哪里、结果由谁通知。哪一步是自己维护的就重点讲哪一步，记录里没给具体组件名。</p>

<details data-knowledge-key="agent-workflow-state">
<summary>（14）工作流系统挂了怎么处理？</summary>
</details>
<p>先分清是调度停了、执行进程掉了，还是状态存储不可用。查到可信的进度后，让新的执行者接手。存储端登记新的递增令牌，每次写入核对令牌、有效租期和业务版本，挡住旧进程迟到的写入。外部调用结果不明时先按稳定幂等操作编号对账，确认没完成且能安全重做再重试。补偿另行授权，用故障注入验证恢复点与是否重复产生副作用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）讲讲全栈实习中上传功能的重构经历。</summary>
<p>关联知识点待核实。</p>
</details>
<p>从一次真实上传的路径讲，说明旧流程具体卡在传输、校验还是落盘，再说自己改了哪一段。验证时除了正常上传，还可以检查中断重试后会不会多出一份文件，以及失败状态能不能正确显示。</p>

## Cube Sandbox 与命令执行

<details data-binding-status="pending_semantic_verification">
<summary>（16）在 Cube Sandbox 开源项目里做了哪些工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一次自己参与的改动，说清原来哪个行为不符合预期、自己改了哪里、用什么用例验证。独立实现、协作排查和只参与讨论的部分要分开。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（17）为什么要把命令重定向到虚拟机执行？</summary>
</details>
<p>让不熟悉的代码在独立环境里跑，能减少它直接接触本机文件和凭据的机会，任务结束也方便回收。共享目录、网络和管理通道仍要限制，否则隔离的效果会打折扣。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（18）怎么保证命令在沙箱和本机执行时表现一致？</summary>
</details>
<p>先限定支持的系统、工具版本和权限，再对齐参数、工作目录、路径映射、环境变量和 shell。用同一份输入比较标准输出、错误输出、退出码和生成文件。安全策略明确拒绝的操作，不能为了结果一致就转回本机执行。也比较取消行为。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）测试中遇到过重定向问题吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际测试情况说。遇到过就讲一个最小复现，说明本来预期结果落在哪里、实际看到了什么。没有复现过，就说清覆盖了哪些执行方式、哪些还没测。</p>

<details data-knowledge-key="agent-sandbox">
<summary>（20）重定向问题怎么定位、处理和预防？</summary>
</details>
<p>先查命令在哪里启动，再查哪边的 shell 解析了重定向。即使命令交给虚拟机，本机 shell 也可能先打开输出文件。如果文件约定要落在虚拟机里，就让虚拟机内的 shell 处理重定向，再把文件位置、内容和退出码都加进回归测试。</p>

## 千卡训练排障与采集

<details data-knowledge-key="distributed-training-parallelism">
<summary>（21）和业务方一起跑几千张 GPU 的大模型训练，一个慢节点可能拖累整组。怎么快速定位？</summary>
</details>
<p>如果是同步训练，我会在同一通信组对齐几轮相近的迭代，分开看数据等待、计算和通信。先找持续最晚就绪的进程，按当时的调度记录查到节点和 GPU，再比对频率、设备错误和数据加载时间。通信等得最久的进程可能只是先到了。</p>

<details data-knowledge-key="distributed-training-parallelism">
<summary>（22）要在机器上部署硬件采集，你会做哪些事？</summary>
</details>
<p>先核对 GPU、驱动、可读指标和权限。可以用 DCGM Exporter 看频率、温度、功耗和设备错误，再配合主机端的 CPU、磁盘和网络指标。先在少量节点测一测开销和数据缺口，没采到的值不能当成零。GPU 显存、采集新鲜度也需纳入。</p>

<details data-knowledge-key="distributed-training-parallelism">
<summary>（23）几千张卡的采集架构怎么设计？</summary>
</details>
<p>训练进程报各阶段耗时，节点采集器报设备状态，调度系统保留每段时间里训练进程编号、节点和 GPU 的对应关系。按集群或节点分片抓取和存储，查询时按时间关联。日常看轻量趋势，只有可疑节点和对照组才短时采详细性能数据。监控标签基数、数据新鲜度与采集开销。</p>

## 算法与反问

<details data-binding-status="pending_semantic_verification">
<summary>（24）拓扑排序变种，涉及 Kahn 算法（变种题面缺失）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>基础做法是把所有入度为零的点加入队列，每取出一个点就删去它的出边，把入度刚降到零的邻点入队。若最后取出的点少于总数，图中就有环。记录没写变种条件，无法确定还要怎样改。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）反问环节（具体内容未记录）</summary>
<p>关联知识点待核实。</p>
</details>
<p>练习时可以围绕刚才的训练场景，了解平台团队和业务团队各自负责哪一步，定位到慢节点后由谁决定怎么处置。记录里没有具体问答。</p>
