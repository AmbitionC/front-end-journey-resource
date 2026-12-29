商米 27 届校招运维工程师一面和二面，作者自述最终未通过。一面从 K8s 组件一路问到网络插件和 Pod 重启排查，最后三分之一时间在聊 AI 工具和入职事项；二面是稳定性连环问、跨团队取证、双机高可用设计和对 AI 运维的看法。原帖记录了作者的部分回答和复盘，下面的短答在此基础上整理成备考思路，不代表作者的完整回答，也不涉及作者的具体项目实现。

## 一面：K8s 基础到场景排查

<details data-knowledge-key="kubernetes-basics"><summary>（1）讲一下 K8s 的架构，控制面和节点上各有哪些组件？</summary></details>
<p>控制面有 apiserver（唯一入口，负责认证鉴权）、etcd（保存集群状态）、scheduler（给 Pod 选节点）、controller-manager（运行各类控制器，把实际状态调整到期望状态）；节点上有 kubelet（按声明启动 Pod、执行探针、上报状态）、kube-proxy（维护 Service 转发规则）和容器运行时（如 containerd）。调度器、控制器与 kubelet 通常经 API Server 读取、监听和更新资源；kubelet 也直接调用 CRI，API Server 与 etcd 交互，因此不是所有组件都只靠 watch 协作。</p>

<details data-knowledge-key="health-check"><summary>（2）K8s 有哪几种探针？分别解决什么问题？</summary></details>
<p>启动探针保护初始化慢的应用，通过前不执行另外两种探针；就绪探针决定能不能接流量，失败时通常不作为 Service 的就绪后端接流量（如 publishNotReadyAddresses 有例外），不因此重启；存活探针用于检测应由容器重启恢复的故障，例如进程卡死，失败会重启容器。存活探针不要检查数据库等外部依赖，否则依赖抖动会让所有实例一起重启。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（3）一个 Pod 从创建到能接流量，完整流程是什么？</summary></details>
<p>若创建的是 Deployment，控制器据此创建 ReplicaSet、再创建 Pod；每次对象请求经 API Server 认证、鉴权、准入并持久化。直接创建 Pod 则无需经过 Deployment、ReplicaSet；scheduler 过滤并打分选出节点，找不到就停在 Pending；目标节点的 kubelet 调容器运行时建沙箱，CNI 分配 IP，拉镜像并启动容器；满足就绪条件后，匹配 Service 选择器的 Pod 通常成为 EndpointSlice 中就绪后端，由实际数据面转发。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（4）把一个服务部署进 K8s，完整要做哪些操作？</summary></details>
<p>先确认启动命令、端口、配置、密钥和是否有持久化数据；构建固定版本号的镜像推到仓库；无状态服务写 Deployment（副本数、资源 requests 和 limits、探针），配置放 ConfigMap、密钥放 Secret，有状态服务考虑 StatefulSet 加 PVC；再建 Service 作为访问入口，需要对外时加 Ingress。最后验证 Pod 就绪和 Service 后端是否正确。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（5）集群外部怎么访问集群内的服务？</summary></details>
<p>四层用 NodePort 或 LoadBalancer 类型的 Service，后者由云厂商创建负载均衡器；七层用 Ingress，按域名和路径把 HTTP 请求路由到不同 Service，多个服务共用一个入口。Ingress 只是规则，必须有 Ingress Controller 在运行才会生效。</p>

<details data-knowledge-key="cicd-pipeline"><summary>（6）对 CI/CD 了解多少？</summary></details>
<p>CI 是每次提交自动构建、跑测试和检查，尽早发现问题；CD 是把通过检查的产物按环境逐级发布。和 K8s 结合时，流水线产出带版本号的镜像，再更新 Deployment 的镜像版本，发布过程看就绪状态和指标，出问题能回滚到上一个版本。按自己实际用过的工具和环节回答，没做过的部分直说。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（7）有多个集群，怎么连上测试集群并查看节点数？</summary></details>
<p>向管理员申请测试集群的 kubeconfig，里面有 apiserver 地址、证书和用户凭据；放到默认位置或用 KUBECONFIG 环境变量指定，用 kubectl config use-context 切换，再执行 kubectl get nodes。临时查询可以用 --context 参数，不改变默认上下文，避免误操作生产集群。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（8）K8s 的 RBAC 是怎么回事？</summary></details>
<p>作者现场没答上来。RBAC 有四种对象：Role 和 ClusterRole 定义权限，RoleBinding 和 ClusterRoleBinding 把权限授予用户、用户组或 ServiceAccount。权限由资源和动作组成，比如对 pods 允许 get、list；RBAC 是加法式允许规则，无显式拒绝；若只采用 RBAC 且没有匹配授权就拒绝。可以顺着上一题说：kubeconfig 确定你是谁，RBAC 决定你能做什么。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（9）Calico 和 Flannel 有什么区别？</summary></details>
<p>Flannel 只负责打通 Pod 网络，默认用 VXLAN 封装，配置简单，自身不支持 NetworkPolicy；Calico 可以用 BGP 直接路由不封装，底层网络不支持时也能用 IPIP 或 VXLAN，并且原生支持 NetworkPolicy 做 Pod 间访问控制。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（10）为什么大规模集群常选 Calico？</summary></details>
<p>BGP 模式不封装，少一层开销，排查也更直观；支持网络策略，节点多、租户多时能做隔离。但要说明前提：全互联 BGP 会话数随节点数平方级增长，达到规模和设备容量边界时可改用路由反射器，底层网络也要允许或配合这些路由，不是装上就能无限扩展。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（11）一个 Pod 每隔 20 到 30 分钟不定期重启，可能是什么原因？怎么查？</summary></details>
<p>先看 RESTARTS 是否增长、Pod 名字是否变化，区分容器重启和 Pod 被替换；再用 describe 看上次退出的原因和退出码，用 logs --previous 看崩溃前日志，结合内存曲线判断。间隔大致固定时优先怀疑内存泄漏：内存涨到 limit 被 OOMKilled，重启后再涨，周期就很稳定。其他可能是存活探针在高负载或 GC 停顿时超时、程序崩溃、节点压力驱逐，需要用退出原因和事件区分。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）部署过哪些中间件？</summary><p>关联知识点待核实。</p></details>
<p>只说自己实际部署和维护过的，讲清部署方式、遇到的问题和怎么处理的，比如数据怎么持久化、怎么做主备、怎么监控。没碰过的就说只了解原理。</p>

<details data-knowledge-key="kubernetes-basics"><summary>（13）已知一个域名，怎么反查对应的 Ingress？</summary></details>
<p>kubectl get ingress -A 列出所有命名空间的 Ingress，按 HOSTS 列过滤域名；找到后用 -o yaml 看完整规则和后端 Service，再查这个 Service 的 EndpointSlice 看最终落到哪些 Pod。作者复盘提到 -o yaml 现场卡了几秒，常用参数要练熟。</p>

<details data-knowledge-key="nginx-proxy"><summary>（14）四层负载均衡和七层负载均衡有什么区别？</summary></details>
<p>四层工作在 TCP/UDP，只看 IP 和端口，不解析请求内容，转发快、开销小，典型是 LVS 和 K8s Service；七层解析 HTTP，能按域名、路径、Header 路由，还能做 TLS 终止，更灵活但消耗更多资源，典型是 Nginx 和 Ingress Controller。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）简历上的迁移方案和云上架构是你独立完成的吗？</summary><p>关联知识点待核实。</p></details>
<p>如实区分自己负责的部分和团队成员做的部分，说清自己具体做了哪一步、遇到什么问题、怎么验证结果。面试官问归属就是在核实简历，含糊回答反而扣分。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）对阿里云熟悉吗？</summary><p>关联知识点待核实。</p></details>
<p>说清楚用过哪些产品、做过什么操作，比如云服务器、负载均衡、容器服务、日志服务。只用过其他云厂商的，可以讲对应概念如何迁移，不要把只看过文档的说成用过。</p>

<details data-binding-status="pending_semantic_verification"><summary>（17）写过哪些脚本或工具？</summary><p>关联知识点待核实。</p></details>
<p>举一两个真实脚本，说明解决什么问题、怎么防止误操作、怎么告警。作者举的是日志归档加磁盘阈值判断，以及批量查 Pod 状态、拉日志的辅助脚本，并如实说还没到运维开发的程度，这种定位反而可信。</p>

<details data-knowledge-key="agent-project-portfolio"><summary>（18）介绍一下你的 AI Agent 项目，用到了哪些模块？</summary></details>
<p>先讲要解决的问题和使用场景，再讲数据从哪里来、怎么处理、谁做决策、结果怎么执行，以及模型不可用时的降级方案。模块名称只是细节，重点是自己负责的部分和可以验证的效果。</p>

<details data-knowledge-key="python-oop"><summary>（19）Python 中 list 和 tuple 有什么区别？</summary></details>
<p>list 可变，tuple 不可变；tuple 的所有元素都可哈希时，才可以作为字典键，适合固定结构的数据。内存上 list 通常更大：它为了 append 预留空位，元素数组也单独存放；tuple 长度固定、结构紧凑。具体占用随 Python 实现、元素个数和列表分配状态变化；作者一开始答反了，被反问后才纠正，这类基础题要提前过一遍。</p>

<details data-knowledge-key="agent-permission-model"><summary>（20）平时用哪些 AI 工具？怎么用 AI 排障？</summary></details>
<p>先如实说用过的工具和场景。排障时只把零散命令和猜想发给 AI，它只能看到局部，容易给错方向。面试官分享的做法是给 AI 只读的云账号凭据或受控的服务器访问，让它自己收集上下文、端到端排查，同时严格控制权限，线上环境只给建议、由人确认执行。回答时可以说清权限边界、审计和人工确认怎么设计。</p>

<details data-binding-status="pending_semantic_verification"><summary>（21）到岗时间和薪资期望。</summary><p>关联知识点待核实。</p></details>
<p>到岗时间按实际情况回答；薪资期望给一个合理区间，参考同岗位同城市的公开信息，不必当场给死。</p>

## 二面：稳定性、取证与高可用

原流程另列自我介绍，未给具体作答。文末三项反问独立列出。

<details data-knowledge-key="logging-monitoring"><summary>（1）一个网站昨天还很快，今天要 20 到 30 秒才加载完，怎么排查？</summary></details>
<p>先确认影响面：所有用户还是部分地区、所有页面还是个别接口，以及昨天到今天有没有发布或配置变更。再用浏览器开发者工具看耗时落在 DNS、建连、首字节还是下载；然后沿链路分段查：负载均衡、Ingress、Service 后端、Pod 状态和日志、下游数据库，最后看节点 CPU、内存、磁盘。有链路追踪时直接看哪一段耗时最多。</p>

<details data-knowledge-key="tcp-handshake"><summary>（2）你负责的服务本地测试正常，怀疑是网络问题，但网络团队说没有告警。怎么用工具证明故障确实存在？</summary></details>
<p>考点是用证据说服人。用 kubectl debug 给 Pod 临时加调试容器抓包，或在节点上用 nsenter 进入 Pod 网络命名空间、按 Pod IP 过滤执行 tcpdump；抓包结果和时间戳、请求耗时对应起来，看是否有重传、建连超时或 RST，再从两端各跑一遍 mtr 或 traceroute 对比，把数据交给网络团队。</p>

<details data-knowledge-key="agent-project-portfolio"><summary>（3）讲一下你的 AI Agent 项目。</summary></details>
<p>按“动机、端侧数据采集、边缘处理、云端模型、运行机制”的顺序讲比较清楚。作者重点讲了“优先用模型决策，断网时本地规则兜底”的双策略。要准备好被追问：两种策略切换的条件、本地规则覆盖哪些情况、怎么验证模型决策比规则好。</p>

<details data-knowledge-key="nginx-proxy"><summary>（4）云上两台服务器部署一个采集服务，怎么设计高可用？</summary></details>
<p>两台各部署一个实例，前面放负载均衡并配健康检查，一台故障时自动摘除；两台放在不同可用区，避免同时故障；数据不要只存在本机磁盘，写到共享存储或数据库并做备份；监控两台的存活、延迟和错误率并配告警。还要考虑客户端重试，这会引出下一题的重复数据问题。</p>

<details data-knowledge-key="api-idempotency"><summary>（5）客户端网络重传或重复上传，同一笔数据产生了两条记录，怎么保证一致性？</summary></details>
<p>做幂等：客户端为每笔数据生成唯一 ID，重试时带同一个 ID；服务端以持久唯一键及参数指纹去重，把数据写入和完成状态、可重放结果放在一致性边界；Redis SETNX 仅能协调抢占，锁过期或进程崩溃导致状态未知时要查询、对账，不能单凭 SETNX 保证业务不重复。同 ID 已成功才返回原结果；参数冲突拒绝，不能还在执行就宣称成功。可以用业务版本序列判断新旧；时间戳方案需明确时钟和冲突规则。分布式系统必须容忍可能出现的重复请求，幂等是基本要求。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）讲一个你排查过的故障案例。</summary><p>关联知识点待核实。</p></details>
<p>原帖只写了是一次 K8s 虚拟 IP 漂移相关的排查，没有细节。准备时按“现象、影响、排查路径、根因、修复、后续改进”讲一个真实案例，重点说明每一步依据什么证据。</p>

<details data-knowledge-key="agent-permission-model"><summary>（7）AI 真的查不出那次故障的原因吗？要提供什么条件它才能查到？能不能让 Agent 直连生产或开发环境自主排查？</summary></details>
<p>AI 查不出往往是因为拿到的上下文不完整。让它能查到，要给它足够的上下文和取数能力：日志、指标、配置、变更记录，以及受控的只读访问。直连环境可以提高效率，但权限要收紧：测试环境可以自动处理，生产环境只读、动作由人确认，所有调用留审计记录。面试官介绍他们团队就是测试环境全自动、生产环境由值班同学确认后执行。</p>

## 候选人反问（原文转述的团队反馈）

1. 团队用 AI 解决什么问题：作者记述测试环境自动处理故障、生产环境先提出建议由值班人确认，另涉及配置等运维工作。
2. 运维偏云端 K8s 还是边缘设备排查：作者得到的回答是该运维团队主要负责云端 SLA，端侧网络排查及日志收集有其他团队分工。
3. 还需补习什么：原文转述应届生应拓宽网络、系统、中间件、数据库、安全视野，结合 AI 工具主动解决实际问题。

以上是该次面经的转述，不是公司现行统一政策。
