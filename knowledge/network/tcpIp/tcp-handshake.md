客户端显示 `ESTABLISHED`，服务端却还在等最后一次确认。两边的记录能同时为真吗？能。TCP 的两端各自维护连接状态，客户端**发出**第三个报文，和服务端**收到并接受**它，是两个时刻。

---

## 三次握手在同步什么

假设客户端 C 给服务端 S 建连，双方各选一个起始序号，C 选 `4200`，S 选 `8700`。下面用原始序号推演一次普通握手，服务端已在监听，三段都不带数据。先遮住表格最后一行，试着填上 C 回复时的两个数。

`seq` 是这一段的起始序号。`ACK` 标志置位时，`ack` 才有意义，它是接下来希望从对方收到的序号。TCP 给数据逐字节编号，累计确认到哪里取决于连续收到了哪些字节，不能按包数相加。用于同步起始序号的 `SYN` 占一个位置。**`ACK` 标志本身不占位置**，所以纯 ACK 不推进发送序号。

| 方向与标志 | seq | ack |
|---|---:|---:|
| C → S，SYN | 4200 | 未置 ACK |
| S → C，SYN + ACK | 8700 | 4201 |
| C → S，ACK | 4201 | 8701 |

第二行的 `4201` 是 S 在说“下次从 4201 发给我”。第三行的 `4201` 则是 C 自己的下一个序号，不能再加一次。S 的 SYN 占用了 `8700`，所以 C 确认到 `8701`。若起始序号分别是 `x`、`y`，第三段就是 `seq=x+1, ack=y+1`。[RFC 9293 §3.4–3.5](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4) 给出了序号空间和建连过程。

再看两端的状态。C 发出 SYN，从 `CLOSED` 进入 `SYN-SENT`。监听中的 S 收到 SYN，回复后在 `SYN-RECEIVED` 等确认。C 收到有效的 SYN + ACK 就进入 `ESTABLISHED` 并回复。**S 要等到接受了对自己 SYN 的确认，才进入 `ESTABLISHED`。**

**把第三段换成带 6 字节数据的 ACK，会变哪个数？** 这段的起点仍是 `4201`，确认号仍是 `8701`。数据占了 `4201` 到 `4206`，S 按序收齐后回 `ack=4207`。如果 C 先发纯 ACK，再发这 6 字节，数据也从 `4201` 开始。只看最后的 `4207` 无法区分两种发法，要看第三段的载荷长度。若 S 只收到了 `4203` 到 `4206`，累计确认号仍停在第一个缺口 `4201`。

**现在让一份旧 SYN 抢先到达。** 同一对地址和端口上，C 正等着确认这一次的 `4200`，S 却先收到了上一次尝试留下的 `seq=3600`。S 回的 `ack=3601` 连这次的 SYN 都没确认。按 [RFC 9293 图 8](https://www.rfc-editor.org/rfc/rfc9293.html#figure-8) 的路径，C 发出 `seq=3601` 的复位报文（RST），自己仍在 `SYN-SENT` 等有效回复。S 收到匹配的 RST 后丢弃这次半连接，回到监听。若 S 发完第二段就认定建连成功，它会把这份迟到报文当成一次新连接。等到有人正确确认了 S 本次的起始序号，S 才有依据完成建连。

回到开头。若表里的纯 ACK 丢了，C 已经进入 `ESTABLISHED`，S 仍在 `SYN-RECEIVED`。只要半连接仍有效，S 随后接受一段 `seq=4201, ack=8701` 的数据，也能完成握手。若迟迟等不到确认，S 可能重传 SYN-ACK。

**若丢的是带 6 字节的第三段呢？** 后一段从 `4207` 开始。即使 S 处理了它携带的有效确认，完成了握手，应用也不能越过缺失的 `4201` 到 `4206` 先读后面的字节。排查时要分清在哪一端抓到包、对端 TCP 是否接受、哪些字节已能按序交付。[主动打开的一端](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.10.7.3)和[等待确认的一端](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.10.7.4)各有自己的判断条件。

## 选项协商与丢包

SYN 中可以携带 MSS、窗口扩大、SACK permitted、时间戳等选项，具体生效规则要分开看。例如 [MSS](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7.1) 表示发送该选项的一端愿意接收的单段最大 TCP 数据字节数（不含 IP 和 TCP 首部），两个方向可以不同。抓包看到某端操作系统支持某能力，不能据此推定这条连接已启用它。上表只算普通握手，[TCP Fast Open](https://www.rfc-editor.org/rfc/rfc7413) 等在 SYN 中携带数据的情况需要另算。

握手报文也会丢失。发送方在重传计时器到期后重发 SYN 或 SYN-ACK，接收方依据五元组、状态、序列号和 flags 处理重复报文。服务端在 `SYN-RECEIVED` 中保存的条目称为半连接；backlog 耗尽时新连接可能超时或被拒绝。SYN cookies 是资源压力下的实现策略，但不改变线上的三步语义。

## 关闭为何常画成四步

TCP 是全双工字节流，两个方向可以独立关闭。主动关闭方发送 FIN 只表示“我不会再发送新字节”，仍可继续接收对方的数据，这叫 half-close。

![无丢包且 FIN 与 ACK 分开发送的常规主动关闭：A 发 FIN 进入 FIN-WAIT-1，收到 ACK 进入 FIN-WAIT-2；B 收到 FIN 回 ACK 进入 CLOSE-WAIT，应用 close 后发 FIN 进入 LAST-ACK；A 收到 FIN 并发送最后 ACK 后进入 TIME-WAIT，等待 2MSL 后关闭，B 收到最后 ACK 后关闭](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/tcp-active-close-time-wait-anim.dark.png)
*图：报文端点对齐相应事件，状态标签表示该事件处理后的状态。B 发送 FIN 即进入 LAST-ACK，收到最后 ACK 才进入 CLOSED；A 收到对端 FIN 并发送最后 ACK 才进入 TIME-WAIT。垂直间距仅为示意，2MSL 只标这条 TIME-WAIT 路径；同时关闭、报文合并或重传应按实际状态机判断，不能把它当所有连接关闭的固定耗时。*

典型流程如下：

1. A 发送 FIN，进入 `FIN-WAIT-1`。
2. B 确认 FIN，进入 `CLOSE-WAIT`；A 收到 ACK 后进入 `FIN-WAIT-2`。
3. B 的应用完成剩余发送并调用 close，B 发送 FIN，进入 `LAST-ACK`。
4. A 确认该 FIN，进入 `TIME-WAIT`；B 收到 ACK 后进入 `CLOSED`。

中间两步可以合并，例如 B 没有剩余数据时用一个 FIN+ACK 响应，因此“四次”不是固定报文数量。真正稳定的是两个方向分别发送 FIN、分别得到确认。

## TIME-WAIT 与异常终止

`TIME-WAIT` 让主动关闭方在一段时间内保留连接标识：一方面可以重发最后的 ACK，另一方面让网络中的旧重复段过期，避免污染相同四元组的新连接。大量 TIME-WAIT 不应直接通过危险内核参数“消除”，应先确认连接复用、上游 keep-alive、短连接模式和端口预算。

### 最后一个 ACK 丢失：谁重传，谁继续等待

限定为上面的常规关闭：A 主动关闭，B 被动关闭，B 的 FIN 是常画的“第三次挥手”。A 收到该 FIN 后已经进入 `TIME-WAIT`，B 则在 `LAST-ACK` 等待自己的 FIN 被确认。如果 A 发出的最后 ACK 丢失，**先触发重传的是 B：它的 FIN 尚未得到确认，重传计时器到期后会重传 FIN**。A 在 `TIME-WAIT` 收到重复 FIN 后重新发送 ACK，并重新启动 2MSL 等待；B 收到有效的 FIN 确认后进入 `CLOSED`。[RFC 9293 §3.10.7.4：LAST-ACK 与 TIME-WAIT](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.10.7.4)、[§3.10.8：超时](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.10.8)

![A 主动关闭并处于 TIME-WAIT，B 被动关闭并处于 LAST-ACK；最后 ACK 丢失后，B 超时重传未获确认的 FIN，A 收到重复 FIN 后再次 ACK 并重启 2MSL，B 收到确认后关闭](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/tcp-final-ack-loss-v1.dark.png)
*图：沿时间向下读，重传 FIN 的是 B，响应重复 FIN 并重启 TIME-WAIT 计时的是 A；图中省略了已经完成的前两次挥手。*

因此，“是不是重发第三次挥手”在这个四报文示意中可以答“是，B 重传未获确认的 FIN”；准确对象是 **FIN 及其序列号**，不是固定编号的第三个数据包。ACK 本身不占用序列号，纯 ACK 不作为等待确认的报文按自己的重传定时器周期重发；此处 A 的再次 ACK 是对重复 FIN 的响应。如果 FIN 或再次发送的 ACK 继续丢失，仍要依状态机和重传/用户超时处理，不能保证网络永久不可达时最终一定正常关闭。

### RST 与有序关闭的区别

RST 表示连接被拒绝、状态不存在或需要异常复位。对于落在接收窗口内的可疑 RST/SYN，[RFC 5961](https://www.rfc-editor.org/rfc/rfc5961.html)引入 challenge ACK 等加固建议，降低盲注入直接终止连接的风险。RST 与 FIN 的区别是：FIN 参与有序关闭，RST 通常立即中止并丢弃未完成语义。

## 对端突然掉电时，本端为什么不会立刻断开

TCP 只能根据收到的报文和本地定时器更新状态。若对端突然掉电，来不及发送 FIN 或 RST，本端没有立即可见的链路事件，连接通常仍保持 `ESTABLISHED`。

之后怎样发现取决于是否有流量：本端发送数据会启动重传，连续失败并超过实现规定的重传边界后才向应用报告错误；启用 TCP Keepalive 时，空闲连接可由探测失败发现；应用层心跳和读写超时则能按业务时限更早终止。若长期没有数据、Keepalive 或应用超时，半开连接可能保留很久。对端重启后旧连接状态已经丢失，收到旧四元组的报文时可能返回 RST。

排障时要区分主机掉电、进程退出、网络分区和优雅关闭。只有优雅关闭必然产生 FIN；进程异常退出可能由内核发送 FIN 或 RST；网络分区则往往表现为静默丢包和重传。

## 抓包排障步骤

按五元组和时间范围选出这一次连接，再核对抓包工具的显示方式。若从首个 SYN 开始捕获，[Wireshark 默认使用相对序号](https://wiki.wireshark.org/TCP_Relative_Sequence_Numbers)，两个方向的起点都可能显示为 `0`。上表的第三段就会显示为 `seq=1, ack=1`，这不代表两端实际选了同一个起点。

再依次检查下列现象。

- SYN 是否发出、重传间隔如何，SYN-ACK 是否返回；
- 相对 seq/ack 是否连续，窗口是否为零，是否出现重复 ACK 或重传；
- 应用超时发生在 DNS、TCP、TLS 还是业务响应阶段；
- 关闭方是谁，是否长期停在 `CLOSE-WAIT`（应用未 close）或 `FIN-WAIT-2`；
- 是否出现 RST，以及 RST 前最后一个合法状态和报文是什么。

握手成功只证明 TCP 控制报文往返并同步状态，不证明 TLS、鉴权或业务健康。生产监控应把 connect、TLS handshake、TTFB 和完整请求分别计时。

## 小结

三次握手让两端分别确认对方的起始序号，并按各自规则处理选项。关闭时，两个方向独立发送 FIN 并确认。TIME-WAIT 给重传的 FIN 留出再次得到确认的机会。把每个报文放回 RFC 状态机，就能解释丢包、重复、半连接、half-close 与异常 RST，而无需死记固定报文张数。

## 经典拥塞控制与快速恢复

接收窗口限制对端接收能力，拥塞窗口限制网络中未确认数据，二者作用不同。[RFC 5681](https://www.rfc-editor.org/rfc/rfc5681)描述经典慢启动、拥塞避免、快速重传与快速恢复。慢启动中窗口随确认较快增长，达到阈值后转为较缓慢的拥塞避免；“慢”指从小窗口探测，并非总传输速度低。

经典快速重传由重复 ACK 提示可能丢失，比只等重传计时器更早重发。快速恢复调整阈值和窗口，在收到适当新确认后结束该阶段；超时与三个重复 ACK 的处理不同。重复 ACK 也可能来自乱序，不能仅凭一个 ACK 就认定丢包。

这是一套经典基线，不代表现代系统只使用 Reno 或所有实现参数完全相同。CUBIC、BBR、SACK 与恢复扩展应按实际栈核对。三次握手建立连接、可靠传输处理确认与重传、拥塞控制约束发包规模，三个机制回答不同问题。

## “窗口倍增”指慢启动的特定增长阶段

先区分接收方通告的 `rwnd` 与发送方维护的 `cwnd`。前者保护接收缓存，后者约束网络中的未确认数据；实际在途发送受到两者较小值等条件限制。因此，不能把“接收窗口”“拥塞窗口”和应用写入缓冲统称为一个始终倍增的发送窗口。[RFC 5681 §2–3.1](https://www.rfc-editor.org/rfc/rfc5681.html#section-3.1)定义了这些边界和经典慢启动增长规则。

在经典慢启动中，确认新数据的 ACK 促使 cwnd 增长，每次增长有上限。若一轮发送的各完整段都及时分别被确认，下一 RTT 可发送的数据量便可能近似翻倍：增长来自一轮内多次 ACK 的累计，**不是每收到一个 ACK 就把整个 cwnd 乘二**。延迟 ACK、应用供数不足、接收窗口、丢包与实现算法都可能改变这个近似。

从小窗口探测能够避免一开始就向未知路径注入过量数据，较快增长又能减少长期低估容量的时间；达到阈值或观察到拥塞后，增长与回退规则随阶段改变。RFC 5681 的经典拥塞避免通常每 RTT 约增一个完整段，不能把慢启动近似外推为所有连接、全部传输时刻或 CUBIC/BBR 的统一行为。

## HTTP、TLS 与 TCP：先确定是哪一层握手

[RFC 9110 §4.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-4.2.2)中的 HTTPS 使用受保护的 HTTP 通信，TLS 提供对端身份验证、机密性与完整性。对使用 TCP 的 HTTPS 连接，TCP 建连、TLS 协商和 HTTP 请求是不同阶段；HTTP/3 使用 QUIC，不能把所有 HTTPS 都套进 TCP 三次握手。

[TLS 1.2 §7.3](https://www.rfc-editor.org/rfc/rfc5246.html#section-7.3)的完整流程包含 ClientHello、服务端协商与按条件发送的证书/密钥交换消息，再交换 Finished；会话恢复可缩短流程。[TLS 1.3 §2](https://www.rfc-editor.org/rfc/rfc8446.html#section-2)将密钥交换前移到 Hello，ServerHello 后的握手消息受保护；按认证方式可省略证书，HelloRetryRequest 则可能增加往返。因此必须区分逻辑消息、发送批次、网络报文与 RTT，不能把 TLS 统一背成固定“四次握手”。

原题若只写“四次握手”，先询问是在说 TCP 四次挥手、某版本 TLS 流程，还是实际抓包。未补充条件前保留题意歧义，不替原作者选定协议版本或恢复方式。

## 练一练

### 高频考点题 1：确认号

客户端发送 SYN，seq=x，服务端回复的 SYN-ACK 中 ack 是多少？

- A. x
- B. 0
- C. x+1
- D. 随机值

**答案：C。** SYN 本身占用一个序列号；ACK 表示下一个期望收到的序列号。

### 高频考点题 2：为什么要第三次握手

为什么不能只握手两次？

- A. 两次握手速度太快
- B. 服务端要确认自己的 SYN 已送达
- C. 第三次是为了发送数据
- D. RFC 规定握手次数必须是奇数次

**答案：B。** 只交换两次时，服务端无法确认双方的初始序列号都已同步。

### 高频考点题 3：关闭一定四次吗

TCP 关闭连接一定要发四个报文吗？

- A. 不一定，ACK 和 FIN 可以合并
- B. 一定，固定四次挥手
- C. 一定，少发任何一个报文连接都无法关闭
- D. 不一定，只需要一个 FIN

**答案：A。** 稳定不变的是两个方向各自关闭；FIN 只表示"我不再发送新数据"，仍可接收。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [阿里云 SRE 运维开发一面：部署、网络与最大拼接数](../../../interview/alibaba/ai/alibaba-ai-20.md)
- [华为 Agent 实习两轮记录：TCP、C 存储期与拓扑序](../../../interview/huawei/ai/huawei-ai-1.md)
- [腾讯 WXG 一面：跨语言 RAG、消息幂等与算法](../../../interview/tencent/base/tencent-base-3.md)
- [蚂蚁智能体与大模型应用一面：幻觉、Skill 与 RAG](../../../interview/antfin/ai/antfin-ai-5.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [小米秋招二面：Agent 项目说明与 TCP 状态](../../../interview/xiaomi/ai/xiaomi-ai-3.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [字节 AML / 火山方舟 AI Infra 一面：Agent Runtime、OS 与网络（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-17.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
<!-- interview-source-history:end -->

## 参考资料

- [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html)
- [RFC 5961: Improving TCP Robustness to Blind In-Window Attacks](https://www.rfc-editor.org/rfc/rfc5961.html)
- [RFC 7413：TCP Fast Open 的适用情形](https://www.rfc-editor.org/rfc/rfc7413)
- [Wireshark Wiki：相对序号与确认号](https://wiki.wireshark.org/TCP_Relative_Sequence_Numbers)
