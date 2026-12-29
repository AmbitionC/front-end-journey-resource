Kubernetes（K8s）是一个容器编排系统：你用 YAML 声明“想要几个什么样的 Pod、怎么被访问”，控制面里的各个控制器持续对比期望状态和实际状态，差多少补多少。面试里的 K8s 题大多围绕这条主线展开：组件各管什么、一个 Pod 从提交到接流量经过哪些步骤、外部流量怎么进来、谁有权限操作集群，以及 Pod 出问题时先看哪里。

## 架构：控制面与节点

集群分成控制面和工作节点两部分。控制面负责“记住期望状态并做决策”，节点负责“真正把容器跑起来”。

| 位置 | 组件 | 职责 |
| --- | --- | --- |
| 控制面 | kube-apiserver | 集群资源 API 入口，负责认证、鉴权、准入校验，其他组件都通过它读写状态 |
| 控制面 | etcd | 保存 Kubernetes API 资源状态的键值存储；正常控制器经 apiserver，不直接读写 etcd |
| 控制面 | kube-scheduler | 给还没分配节点的 Pod 选节点，只做决定，不负责启动 |
| 控制面 | kube-controller-manager | 运行各种控制器，例如 Deployment、ReplicaSet、Node、EndpointSlice 控制器 |
| 节点 | kubelet | 节点代理，确保分配到本节点的 Pod 按声明运行，执行探针并上报状态 |
| 节点 | kube-proxy | 维护 Service 的转发规则（如 iptables、nftables 或 IPVS，依版本及平台），部分网络插件会替代它 |
| 节点 | 容器运行时 | 通过 CRI 接口拉镜像、创建容器，常见的是 containerd |

要点是：组件之间几乎都不直接调用，而是各自 watch apiserver 上的资源变化再行动。理解了这一点，Pod 创建流程就很好讲。

## 一个 Pod 是怎么被创建出来的

以 `kubectl apply` 一个 Deployment 为例：

1. kubectl 把 YAML 提交给 apiserver。apiserver 做认证、RBAC 鉴权和准入控制，通过后写入 etcd。
2. Deployment 控制器发现新的 Deployment，创建对应的 ReplicaSet；ReplicaSet 控制器再按副本数创建 Pod 对象。此时 Pod 只有定义，没有节点。
3. scheduler 发现未绑定节点的 Pod，先过滤掉资源不够、污点不容忍、亲和性不满足的节点，再给剩下的节点打分，把选中的节点写回 Pod。找不到合适节点时 Pod 停在 Pending，`kubectl describe pod` 的事件里会写原因。
4. 目标节点上的 kubelet 发现有 Pod 分配给自己，调用容器运行时：创建 Pod 沙箱（常见 Linux runtime 用 pause 容器持有网络命名空间，具体依 runtime），由 CNI 插件分配 Pod IP 并配置网络，拉取镜像，按顺序启动 init 容器和业务容器。
5. kubelet 执行启动、存活、就绪探针，并把 Pod 状态上报给 apiserver。
6. EndpointSlice 控制器按 Service selector 维护端点及 readiness 等条件，随后 kube-proxy 或替代数据面更新；常规 Service 新流量才选就绪端点。publishNotReadyAddresses、直接访问 Pod IP 和状态传播延迟均需另考虑。

最后一步常被漏掉：容器 Running 不等于开始接流量，就绪探针通过、被加入 Service 后端才算。探针的设计细节见[健康检查、优雅启停与就绪探针](../ops/health-check.md)。

## 把一个服务部署进集群

部署前先确认几件事：启动命令和端口、依赖哪些配置和密钥、是否有需要持久化的数据、能否多副本运行。无状态服务一般这样组织：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-api
spec:
  replicas: 2
  selector:
    matchLabels: { app: order-api }
  template:
    metadata:
      labels: { app: order-api }
    spec:
      containers:
        - name: app
          image: registry.example.com/order-api:1.4.2
          ports: [{ containerPort: 8080 }]
          envFrom:
            - configMapRef: { name: order-api-config }
            - secretRef: { name: order-api-secret }
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits: { memory: 512Mi }
          readinessProbe:
            httpGet: { path: /ready, port: 8080 }
          livenessProbe:
            httpGet: { path: /live, port: 8080 }
            periodSeconds: 10
            failureThreshold: 3
---
apiVersion: v1
kind: Service
metadata:
  name: order-api
spec:
  selector: { app: order-api }
  ports: [{ port: 80, targetPort: 8080 }]
```

- 镜像固定精确内容的 digest，不能仅依靠版本 tag，更不用 `latest`，回滚时才知道回到哪一版。
- 普通配置放 ConfigMap，密码和密钥放 Secret，并收紧读取 Secret 的权限。
- `requests` 决定调度时占多少资源，`limits` 是运行时上限；内存 limit 由内核 OOM 等机制反应式执行，不保证刚超过阈值即出现指定退出；看 OOMKilled、容器状态及节点压力。
- 有状态服务（数据库、消息队列）通常用 StatefulSet 配合 PVC，让每个副本有稳定的名字和独立存储。
- Service 通过标签选择 Pod，`selector` 和 Pod 标签对不上时，Service 没有后端，请求直接失败。

镜像怎么构建见 [Docker 容器化基础](docker-basics.md)，从提交代码到发布的流水线见 [CI/CD 流水线与安全发布](cicd-pipeline.md)。

## 外部流量怎么进来

| 方式 | 工作层次 | 特点 |
| --- | --- | --- |
| ClusterIP | 四层 | 默认类型，只在集群内可访问，提供稳定的虚拟 IP 和 DNS 名 |
| NodePort | 四层 | 在每个节点上开一个端口转发到 Service，适合测试或自建负载均衡前置 |
| LoadBalancer | 四层 | 由可用的负载均衡实现/控制器配置入口；内网/公网、资源共享与成本由实现决定 |
| Ingress | 七层 | 按域名和路径把 HTTP/HTTPS 请求路由到不同 Service，多个服务共用一个入口 |

Ingress 资源本身只是一组路由规则，必须有 Ingress Controller（例如基于 Nginx 的实现）读取规则并真正转发。没有匹配的 Ingress 控制器时，资源不能自行配置流量入口。Kubernetes 官方也在推进功能更完整的 Gateway API。

四层和七层的区别：四层只看 IP 和端口，不解析请求内容，开销小；七层能看到域名、路径、Header，可以按这些路由、做 TLS 终止，但每个请求都要解析，消耗更多资源。更多对比见 [Nginx 反向代理与负载均衡](nginx-proxy.md)。

**已知域名，反查是哪个 Ingress**：先列出所有命名空间的 Ingress，按 HOSTS 列过滤：

```bash
kubectl get ingress -A | grep shop.example.com
kubectl get ingress <name> -n <namespace> -o yaml   # 看具体规则、后端 Service 和证书
```

再顺着规则里的 Service 名执行 `kubectl get endpointslice -n <namespace> -l kubernetes.io/service-name=<svc>`，就能看到最终落到哪些 Pod。

## kubeconfig 与多集群

kubectl 靠 kubeconfig 文件知道连哪个集群、用什么身份。文件里有三类条目：clusters（apiserver 地址和 CA 证书）、users（客户端证书或 token）、contexts（把集群、用户和默认命名空间组合起来）。默认读 `~/.kube/config`，也具备相关授权时，可以用 `KUBECONFIG` 环境变量指定多个文件。

连一个新的测试集群，通常是向管理员申请该集群的 kubeconfig，然后：

```bash
kubectl config get-contexts
kubectl config use-context test-cluster
kubectl get nodes
```

只想临时查一次，用 `kubectl --context test-cluster get nodes`，不改变当前默认上下文，能减少误操作生产集群的风险。

## RBAC：谁能对什么做什么

kubeconfig 配置目标集群与认证凭据，不等于身份已验证；RBAC 决定已认证主体能做什么。它由四种对象组成：

- **Role**：在一个命名空间内定义权限。
- **ClusterRole**：集群级权限，或者定义一份可在多个命名空间复用的权限模板。
- **RoleBinding**：在某个命名空间内，把 Role 或 ClusterRole 授予用户、用户组或 ServiceAccount。
- **ClusterRoleBinding**：在整个集群范围授予 ClusterRole。

一条权限规则由 API 组、资源和动作组成，例如“对 pods 和 pods/log 允许 get、list、watch”。RBAC 只有允许规则，没有拒绝规则，授权规则累加；未在某个 Role 中授予不等于身份整体无权，应检查其他绑定及启用的授权模式。

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: pod-reader, namespace: shop }
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: ops-agent-read, namespace: shop }
subjects:
  - kind: ServiceAccount
    name: ops-agent
    namespace: shop
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

典型用法：给集群内的应用单独建 ServiceAccount 并只授予需要的权限；给值班同学和自动化排障工具只读权限，变更操作走单独的审批流程。具备相关授权时，可以用 `kubectl auth can-i delete pods -n shop --as system:serviceaccount:shop:ops-agent` 检查某个身份到底有没有权限。让 AI Agent 访问集群时同样适用这套思路，见[最小权限、授权与工具调用确认](../../llm/production/agent-permission-model.md)。

## 网络插件：Flannel 与 Calico

K8s 定义 Pod 网络模型（Pod 有自己的地址，正常 Pod 间无需 NAT；hostNetwork 等例外及 NetworkPolicy 限制需另看），具体实现交给 CNI 插件。

| 对比项 | Flannel | Calico |
| --- | --- | --- |
| 定位 | 只负责打通 Pod 网络，配置简单 | 网络连通加网络策略 |
| 常见转发方式 | 默认 VXLAN 封装；节点在同一二层网络时可用 host-gw 直接路由 | BGP 直接路由不封装；底层网络不支持时可用 IPIP 或 VXLAN |
| NetworkPolicy | 自身不实现，需要配合其他组件 | 原生支持，还能定义更细的策略 |
| 适合场景 | 小集群、学习环境、对隔离没有要求 | 需要 Pod 间访问控制、节点多、对转发性能敏感 |

为什么大集群常选 Calico：一是 BGP 模式下数据包不封装，少一层开销，抓包排查也更直观；二是原生支持 NetworkPolicy，可以限制哪些 Pod 能互相访问。但它并不是零配置就能扩展：BGP 默认是节点两两建立连接（full mesh），节点数上百后通常要改用路由反射器，并且需要底层网络允许或配合这些路由。回答时说出这些前提，比只说“Calico 性能好”更可信。

## 排障：Pod 每隔一段时间重启

先分清是“同一个 Pod 的容器在重启”还是“Pod 被删掉换了一个新的”：前者 `kubectl get pod` 的 RESTARTS 数会增加，Pod UID 不变且同一容器的重启计数增加；替换后 Pod UID 改变但名字可能复用（如 StatefulSet），不能只看名字。两者的排查方向不同。

容器在重启时，按顺序看：

```bash
kubectl get pod <pod> -n <ns>                    # RESTARTS 是否增长
kubectl describe pod <pod> -n <ns>               # Last State 的 Reason、Exit Code，以及底部 Events
kubectl logs <pod> -n <ns> --previous            # 上一次崩溃前的日志
kubectl top pod <pod> -n <ns>                    # 内存是否一路上涨（需要 metrics-server）
```

| 看到的现象 | 常见原因 | 下一步 |
| --- | --- | --- |
| Reason 是 OOMKilled，Exit Code 137 | 内存超过 limit 被杀 | 看内存曲线：缓慢上涨后被杀再从低位开始，多半是内存泄漏 |
| Events 里有 Liveness probe failed | 存活探针连续失败，kubelet 重启容器 | 检查探针超时是否太短、是否在 GC 或高负载时超时、是否检查了外部依赖 |
| Exit Code 1 等非零值，日志有异常栈 | 程序自己崩溃 | 按日志定位代码或配置问题 |
| Pod UID 变了，状态曾为 Evicted | 节点内存或磁盘压力导致驱逐 | 查节点状态和同节点其他 Pod |
| Pod UID 变了，没有异常 | 有人更新了 Deployment，或节点维护 | 查 `kubectl rollout history` 和节点事件 |

面试题常给出“每隔 20 到 30 分钟重启一次”这样的规律。间隔大致固定，应查看上次退出真实原因；若反复 OOMKilled 且内存周期上升，可优先调查**内存泄漏**：内存按稳定速度增长，涨到 limit 被 OOMKilled，重启后从头再涨，所以周期接近恒定。除此之外，还可以考虑容器内定时任务带来的内存尖峰、探针超时阈值和 GC 停顿冲突。不要只罗列原因，要说明用什么证据区分它们。

## 抓包取证

怀疑网络问题时，用数据说话比争论有效。业务镜像里通常没有 tcpdump。以下方法须有明确排障授权，仅采必要范围、脱敏受控保存；调试容器、节点 nsenter 等通常需额外权限。

- `kubectl debug -it <pod> --image=<带抓包工具的镜像> --target=<容器名>`：给 Pod 临时加一个调试容器，共享它的网络。
- 在 Pod 所在节点上找到容器进程 PID，用 `nsenter -t <PID> -n tcpdump -i eth0 -w out.pcap` 进入它的网络命名空间抓包。
- 在节点上按 Pod IP 过滤：`tcpdump -i any host <PodIP> -w out.pcap`。

抓到的包要和时间戳、请求耗时对应起来，再从两端分别跑 mtr 或 traceroute 做对比。如何从抓包结果判断建连、重传和超时，见 [TCP 建连、断开与连接状态](../../network/tcpIp/tcp-handshake.md)。

## 常见误区

- **把 Running 当成可用**：就绪探针失败通常使 Service 排除端点；没有 readinessProbe 时容器 Ready 可能很早变真，未准备好的应用可能收到流量。
- **存活探针检查数据库**：数据库抖一下，所有 Pod 一起被重启，故障被放大。
- **只设 limits 不设 requests**：调度器按 requests 分配资源，未设 request、已设 limit、无准入策略补默认 request 时，才复制 limit 作为 request，容易让节点上能放的 Pod 变少。
- **以为创建 Ingress 就能访问**：必须有 Ingress Controller 在运行。
- **给自动化工具 cluster-admin**：排障工具只需要只读权限，变更类操作单独授权并留审计记录。
- **重启就看日志**：`kubectl logs` 默认看的是当前容器，崩溃前的日志要加 `--previous`。

## 小结

K8s 的核心是声明式：你声明期望状态，控制器不断把实际状态调整过去。组件之间通过 apiserver 协作；Pod 要经过调度、拉镜像、启动、探针通过、加入 Service 后端才开始接流量；外部访问在四层用 Service，在七层用 Ingress；权限用 kubeconfig 确定身份、RBAC 确定能做什么。排障时先分清是容器重启还是 Pod 被替换，再用 describe、`--previous` 日志和资源曲线找证据。

## 练一练

### 高频考点题 1：Pod 启动流程中的分工

一个 Deployment 提交后，新 Pod 一直处于 Pending，Pod 尚未绑定节点，且调度 FailedScheduling 事件写着节点内存 requests 不足。这个结论是哪个组件做出的？

- A. kubelet，它在节点上启动容器失败后把 Pod 置为 Pending
- B. kube-scheduler，它没能为 Pod 找到满足资源要求的节点
- C. etcd，它拒绝了 Pod 对象的写入
- D. kube-proxy，它没有为 Pod 生成转发规则

**答案：B。** 选节点是调度器的工作：它按 Pod 的 requests 过滤节点，没有节点满足时 Pod 留在 Pending，并在事件里写明原因。kubelet 只处理已经分配到本节点的 Pod；etcd 只负责存储；kube-proxy 负责 Service 转发，与调度无关。

### 高频考点题 2：周期性重启的排查

一个 Pod 每隔约 25 分钟重启一次，RESTARTS 持续增加，Pod UID 保持不变。下面哪种排查思路最合理？

- A. 直接把副本数调大，重启问题就会消失
- B. 删除 Pod 让控制器重建，观察新 Pod 是否还重启
- C. 把存活探针删掉，避免容器被重启
- D. 先用 describe 看上次退出的原因和退出码，再看 --previous 日志和内存曲线

**答案：D。** UID 不变、重启次数增加，说明是同一个 Pod 里的容器在重启。上次退出的原因能区分 OOMKilled、探针失败和程序崩溃，崩溃前的日志和内存曲线再进一步确认；如果内存稳定上涨到上限后被杀，周期固定就很好解释。加副本、重建 Pod 和删除探针都只是掩盖现象。

### 高频考点题 3：RBAC 授权

要让命名空间 shop 里的排障工具只能查看 Pod 和日志，下面哪种做法正确？

- A. 创建只包含 get、list、watch 动作的 Role，用 RoleBinding 绑定到该工具的 ServiceAccount
- B. 用 ClusterRoleBinding 把 cluster-admin 绑定给该工具的 ServiceAccount，再在工具代码里限制它只能执行查询命令
- C. 创建一个 Role，写一条拒绝 delete 的规则
- D. 把集群管理员的 kubeconfig 复制给该工具使用

**答案：A。** 只读权限限定在一个命名空间内，用 Role 加 RoleBinding 最小化授权。靠工具自身代码限制权限并不可靠；RBAC 没有拒绝规则，只能通过不授予来限制；复用管理员凭据既越权又无法区分审计记录。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [Kubernetes：集群组件](https://kubernetes.io/docs/concepts/overview/components/)
- [Kubernetes：Pod 生命周期与容器探针](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)
- [Kubernetes：Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- [Kubernetes：Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)
- [Kubernetes：使用 RBAC 鉴权](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)
- [Kubernetes：使用 kubeconfig 组织集群访问](https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/)
- [Kubernetes：为容器管理资源](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Kubernetes：调试运行中的 Pod](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/)
- [Kubernetes：NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [Calico：配置 BGP 对等与路由反射器](https://docs.tigera.io/calico/latest/networking/configuring/bgp)
