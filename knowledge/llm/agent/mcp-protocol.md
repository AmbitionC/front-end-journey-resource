用户问“我的桌面上有哪些文档？”应用只需列目录。即使工具清单里有 `list_directory`，它也可能只允许查看工作目录。能找到工具、能读这个目录、确实拿到了文件列表，要分开判断。

![左侧 MCP：Host 的策略与授权控制客户端和外部服务；旧版 2025-11-25 先初始化再发现能力，2026-07-28 改为逐请求声明版本；右侧 A2A 展示一种任务分支，委托方发消息，远程智能体可返回 Task 及 Artifact，也可能直接回复 Message；两协议可组合非强制。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/mcp-a2a-protocol-boundaries-anim-v2.dark.png)
*图：左边展示 MCP 的宿主、客户端和服务端，同时标出 2025-11-25 初始化与 2026-07-28 逐请求声明版本的关键差别；右边展示 A2A 的一种任务委托路径。两者可以组合，不是必须叠加的协议栈。*

---

左边的 MCP（模型上下文协议）演示应用怎样接入工具。右边的 A2A（Agent2Agent）演示智能体之间的委托，例如请远程智能体整理材料、交回报告。列目录不必先找远程智能体，接下报告任务的智能体也可以自行决定是否使用 MCP。

下方带初始化握手的时序图按 **MCP 2025-11-25** 读，上图同时标出新旧两版差别。[官方版本页](https://modelcontextprotocol.io/specification/versioning)在 2026-12-27 标明的当前版为 **2026-07-28**，已改用逐请求版本声明。右侧只展示了带任务和产物的路径。A2A 的请求从发消息开始，也可能直接收到回复。

## 为什么需要共同合同

跨团队接文件、数据库或 API 时，应用需要知道对方提供什么操作、接受什么参数、怎样返回结果。共同协议能省去一部分适配工作，能否完成这次请求，还得看双方支持的版本、能力和访问范围。

### Host / Client / Server 三层架构

按 [MCP 架构文档](https://modelcontextprotocol.io/docs/learn/architecture)，Host 是承接用户请求的应用，它为接入的每个 Server 分别管理一个 Client。下面把[2025-11-25 的初始化](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle)拆开看，图里的“初始化、协商能力与 tools/list”合并了几次往返。

1. **确定版本**。Client 发出 `initialize`，带上自己支持的协议版本、能力和实现信息。Server 返回选用的版本、自身能力和实现信息。若 Client 不支持返回的版本，应断开连接，不能继续照图列工具。
2. **确认能力**。初始化成功后，Client 发送 `notifications/initialized`。Server 声明了 `tools` 能力，Client 才走 `tools/list` 查询可用工具。只提供 `resources` 的服务不必提供列目录工具。
3. **核对本次调用**。Host 检查用户请求、工具来源和路径。允许调用时，Client 用 `tools/call` 传递工具名与参数，Server 仍要校验输入和访问权限。图中的文件名是示例结果。


```mermaid
sequenceDiagram
    participant User as 用户
    participant Host as Host (Claude Desktop / 你的应用)
    participant Client as MCP Client
    participant Server as MCP Server (文件系统/GitHub/数据库)

    User->>Host: "我桌面上有哪些文档？"
    Host->>Client: 激活 MCP Client
    Client->>Server: 初始化、协商能力与 tools/list
    Server-->>Client: [read_file, list_directory, ...]
    Client->>Host: 将工具描述注入 LLM 上下文
    Host->>Client: call_tool("list_directory", {path: "~/Desktop"})
    Client->>Server: tools/call（校验后的参数）
    Server-->>Client: ["report.pdf", "notes.md", ...]
    Client-->>Host: 工具结果
    Host-->>User: "你桌面上有 report.pdf 和 notes.md..."
```

三层职责清晰：
- **Host**：管理用户交互、模型、连接和授权等应用策略
- **Client**：协议通信，负责与 Server 建连、发请求
- **Server**：功能实现，提供具体的工具/资源/提示词

### Stdio 与 Streamable HTTP 怎么选

选传输先看程序跑在哪里、谁管理进程和网络。即使工具名相同，凭证来源、日志通道和故障恢复方式也可能不同。

| 传输方式 | 运行边界 | 优点 | 主要治理点 |
|------|------|------|------|
| **Stdio** | Host 启动并管理本地子进程 | 部署简单、天然绑定本机进程、适合 IDE 和本地工具 | 进程生命周期、环境变量、文件权限、标准错误日志 |
| **Streamable HTTP** | Server 作为独立网络服务 | 可远程访问、可独立扩缩容、便于多个 Client 复用 | 身份认证、租户隔离、连接恢复、超时与限流 |

假设两个 Server 都声明了 `list_directory`，一个管理本机工作目录，一个管理团队网盘。用户问本机文件时，先按数据位置选服务，再核对维护者、版本、工具参数和允许访问的目录。若本机服务只允许工作目录，就应说明无法列出桌面。不能把拒绝当作空目录，也不能自动换到网盘碰运气。接入多个服务时，分别维护能力清单、权限和故障状态。

Skill 可以说明怎样选工具、怎样核对结果。Host 管理调用策略，Client 负责协议交互，Server 还要对具体请求实施访问控制。把权限要求写进提示词，不能代替执行时的检查。

### Tools、Resources与Prompts回答不同问题

| 能力 | 描述什么 | 应检查什么 |
| --- | --- | --- |
| Tools | 可调用操作及其输入、输出合同 | 参数、授权、错误与副作用；只读查询也可以是工具 |
| Resources | 通过URI标识的上下文数据 | 当前访问权限、内容类型、版本与读取范围 |
| Prompts | 可获取的提示模板及参数 | 模板来源、参数及宿主使用方式 |

上述原语分别由[Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)、[Resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources)与[Prompts](https://modelcontextprotocol.io/specification/2025-11-25/server/prompts)规定。服务可以只实现其中部分能力；发现清单不是实际授权，工具描述或注解也不能替代服务端控制。资源读取仍可能涉及敏感数据，不能因为“只读”就绕过权限。

例如数据分析服务可暴露经授权的Schema资源、受控查询工具与解释模板；这只是教学设计，不代表某个面试者项目真的实现了几种方法。介绍实际项目时必须用真实清单、请求与回执证明。

### 传输不能混同能力模型

[2025-11-25传输规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)列出stdio和Streamable HTTP。后者替代2024-11-05的HTTP+SSE传输；SSE可出现在Streamable HTTP流中，并不因此成为该版的第三种标准传输。内存传输或框架自定义适配器属于具体实现，不应与标准传输平列。

部署选择需核协议版本、生命周期、Origin/认证、连接恢复与限流；HTTP服务并不因协议统一而自动安全，stdio子进程也有文件权限、环境与退出边界。SDK示例应固定包及版本，不能用未经核验的第三方类名冒充官方API。

## CLI 接口与 MCP 包装怎样分工

CLI 通常以命令、参数、标准输入输出与退出状态提供进程接口；MCP 约定客户端与服务端的消息、能力和工具合同。受控 MCP Server 可以调用现有 CLI，再把结果映射成协议返回，但原 CLI 不会自动因此成为 MCP Server。CLI 的“退出成功”也不等于业务后置条件已满足。

沿用 **2025-11-25** 合同，[stdio 规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)要求按行传递 JSON-RPC 消息，stdout 不能夹杂进度条或人类日志，日志可写 stderr。同版协议如果走 HTTP，初始化后的后续请求仍须带协商好的 `MCP-Protocol-Version` 头。适配器还需定义参数与环境、输入输出、权限、超时、取消和未知副作用，避免把不可信参数拼成 shell 命令。

再看 [2026-07-28 架构](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)和[版本兼容规则](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)。双方都按这版通信时，Client 在每个请求的 `_meta` 中声明协议版本及本次请求相关的能力，[新版 Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) 要求每个 POST 的 `MCP-Protocol-Version` 头与正文 `_meta` 内的版本一致，还规定 `Mcp-Method` 以及适用方法的 `Mcp-Name` 头。这版的 Server 必须实现 `server/discover`，Client 可以先用它查版本和能力，也可以直接发起请求。这里不要求先做 `initialize` 握手。

若对方按新版规则返回 `UnsupportedProtocolVersionError`，先看返回的支持列表。没有共同版本就报告不兼容。有共同版本时，按对应版本和传输的兼容规则处理。换成目录访问被拒，则应停在权限检查，改协议版本解决不了这个问题。

比较性能时，分开测进程启动、连接、网络、序列化与业务执行，再看共享范围及治理成本。CLI、stdio MCP 与远程 MCP 都没有仅凭名称成立的延迟胜负；上面的包装是教学设计，不代表原作者实际采用了它。

口述时可先说：“CLI 是进程使用接口，MCP 是能力交互协议；可以受控包装，但参数、权限与业务结果仍须校验。再明确所用协议版本，不能把旧版初始化复制成跨版本保证。”

以下是教学模拟追问：

- **CLI 输出进度条，能直接接到 MCP stdout 吗？** 不能；适配器分离日志与协议消息，并校验返回结构。
- **本地 CLI 一定比远程 MCP 快吗？** 不能仅凭名称判断；比较相同任务的启动、连接和业务关键路径，注明环境与复用方式。

## MCP与模型工具调用如何组合

模型工具调用接口让模型提出函数与参数；MCP让应用发现服务的能力并按协议交互。宿主可把允许的MCP工具映射到模型工具接口，也可由代码或用户直接发起调用；MCP客户端本身不必依赖模型决策。

模型提出调用后，应用验证工具、参数和权限，再执行并核对结果。格式合法不等于业务动作完成，副作用工具还需处理确认、幂等、超时与未知结果。不能因为协议返回一段文本就宣布目标成功。

## A2A保留智能体任务边界

[A2A 规范](https://a2a-protocol.org/latest/specification/)中的 Agent Card 描述远程智能体的能力、接口和安全方案。可以通过 `/.well-known/agent-card.json`、目录或直接配置找到它。对接时看选定接口的 `protocolVersion`，不要把卡片上的智能体自身版本 `version` 当成协议版本。

本文按 A2A **1.0** 的通信规则说明。2026-12-27 查阅时，规范页标注 1.0.0，[官方仓已有 v1.0.1 修订](https://github.com/a2aproject/A2A/releases/tag/v1.0.1)。按规范 §3.6，协议协商使用主、次版本号，补丁号不参与协商。

以整理报告为例，委托方发送 `Message`。远程智能体可以直接回一条 `Message`，也可以返回一个可跟踪的 `Task`。后一种情况下，委托方根据任务状态判断是否还要补材料，完成后再检查交付的 `Artifact`（例如报告）。拿到任务 ID 只能说明有任务可跟踪，不能说明报告已经完成。若继续既有任务而指定了旧 `taskId`，要核对该任务是否存在、是否可访问及是否已经进入终态；无权访问不会因为换一个新任务号而被授权。这里的委托仍需独立核对身份、资料范围和交付结果。A2A 不规定必须去掉协调者或使用全 P2P，不保证任务恰好执行一次。对可能产生副作用的任务，还要约定取消、超时和重复请求的处理方式。

## 用户自定义 Agent 与 MCP 的接入流程

自定义 Agent 是配置任务目标、指令、模型、可用知识与工具、状态和停止条件；自定义 MCP 则是实现或接入外部能力的协议服务。两者由宿主组合，不能把保存一段角色提示词当成工具已经可用。具体产品的配置界面和字段并非 MCP 统一规定，[MCP 2026-07-28 架构](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)也明确协议不规定宿主怎样使用模型或管理上下文。

一个产品无关的实现流程是：

1. 用户明确目标、资料范围、允许操作和完成标准；宿主保存有版本的 Agent 配置。
2. 选择可信的现成 Server，或将现有业务 API 封装为 Server；为工具定义名称、用途、输入 Schema、输出及错误语义。先从最小只读能力验证。
3. 按宿主支持的协议版本和传输登记本地进程或远程地址；凭证通过安全配置提供，认证和授权范围由应用与服务端检查，不能写进公开提示词。
4. 分清版本、服务能力和当前可用工具。按 2025-11-25 走初始化，按 2026-07-28 逐请求声明版本，按需发现服务信息。只把当前任务获准使用的工具提供给模型。
5. 运行允许、参数错误、拒绝、超时等样例，核对业务后置条件，保存脱敏轨迹；有副作用的能力再按业务需要加入确认、幂等和恢复策略。

[2026-07-28 Tools 规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)定义 `tools/list`、`tools/call` 和输入输出 Schema，并允许清单按请求授权范围变化。能发现一个工具仍不证明当前调用获准或业务完成；宿主和 Server 需在执行时再次校验。以上是教学接入流程，不指定任何产品私有字段，也不代述原面试者实际实现。

## 从一次真实接入验收

先保存双方实际使用的版本与能力清单，再核对一次允许调用、一次参数错误、一次授权拒绝及一次超时。调用结果和目标业务状态分别检查，日志按字段脱敏。对升级做旧客户端、新服务及可选能力缺失测试；协议名相同不能代替互操作验收。选服务器还应核维护者、来源、依赖与当前版本，而不是假设某个目录或包永远“官方且最好”。

## 练一练

### 高频考点题 1：Host、Client、Server 的分工

在 MCP 架构里，「管理用户交互、模型、连接和授权等应用策略」的是哪一层？

- A. Server
- B. Client，负责和 Server 建立连接并管理授权
- C. Host
- D. 模型本身

**答案：C。** Host 是应用（比如桌面客户端或你的产品），管策略和授权；Client 负责协议通信；Server 提供具体的工具、资源和提示词。Client 不是用户本人，Server 也不必是另一个 Agent。

### 高频考点题 2：MCP 和 A2A

下面哪种说法正确？

- A. A2A 是 MCP 的新版本，增加了多智能体支持，用来替代 MCP
- B. 用了 MCP 就不需要 Function Call
- C. MCP 只能用来连接数据库
- D. MCP 管应用与外部能力的连接，A2A 管智能体之间的协作

**答案：D。** Function Call 是模型表达调用意图的接口能力，MCP 是应用和能力服务之间的协议，A2A 是智能体之间的协作协议，三者不在同一层。

### 高频考点题 3：传输方式怎么选

一个只在本机使用、读取本地文件的 MCP Server，最自然的传输方式是？

- A. Streamable HTTP，因为更通用，本地和远程都能用
- B. Stdio
- C. 必须部署成远程服务
- D. 传输方式会改变 Server 能提供哪些工具

**答案：B。** 本机子进程形式的文件工具通常适合 Stdio；跨机器共享或集中治理可考虑 Streamable HTTP。两种传输都能实现相同的工具、资源与提示词合同，不过进程管理、认证、消息分帧与错误恢复的具体方式不同，不能只看工具名。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节 Agent 实习：模型选择与可信通信](../../../interview/bytedance/base/bytedance-base-54.md)
- [字节 Agent 日常实习一面：Coding项目与记忆（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-10.md)
- [哔哩哔哩一面：端到端 AI Coding 与生产治理](../../../interview/bilibili/ai/bilibili-ai-2.md)
- [字节 Agent 开发二面（2026 年 7 月）](../../../interview/bytedance/base/bytedance-base-7.md)
- [字节 Agent 应用开发：工具调用、记忆与评测](../../../interview/bytedance/base/bytedance-base-91.md)
- [OPPO IT 开发一面：ReAct、MCP 与智能问数](../../../interview/oppo/ai/oppo-ai-3.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [腾讯云 CSIG 后台一面：Skill 边界与有序查找](../../../interview/tencent/ai/tencent-ai-23.md)
- [腾讯混元后台一面：Java 并发、限流与 Agent 工程](../../../interview/tencent/ai/tencent-ai-28.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [蚂蚁国际 Agent 一面：跨系统 AI 交付与 MCP 工具链](../../../interview/antfin/ai/antfin-ai-7.md)
- [蚂蚁财富技术部一面：协作式 Agent、交付门禁与后端基础](../../../interview/antfin/ai/antfin-ai-4.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [美团本地核心一面：缓存一致性、库存故障与 Agent 记忆](../../../interview/meituan/ai/meituan-ai-4.md)
- [腾讯实习二面：Text2SQL、RAG 检索与 Agent 设计](../../../interview/tencent/base/tencent-base-40.md)
- [字节抖音电商 Agent 一至三面：AI Coding、证据校验与长文档](../../../interview/bytedance/base/bytedance-base-63.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [小红书 AI 全栈实习二面：工具服务选择与开发闭环](../../../interview/redbook/ai/redbook-ai-12.md)
- [阿里云 AI 应用一面：并发审查、RAG 评估与海量商品](../../../interview/alibaba/ai/alibaba-ai-16.md)
- [美团后端暑期一面：RAG 消融、工具调用与并发一致性](../../../interview/meituan/ai/meituan-ai-2.md)
- [字节中国交易与广告 AI 全栈实习一面：Skill、MCP 与回文](../../../interview/bytedance/base/bytedance-base-79.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [快手 AI 应用开发一面：意图澄清、评测与 MCP 故障处理](../../../interview/kuaishou/ai/kuaishou-ai-3.md)
- [蚂蚁后端 AI 开发一面：Agent、Redis 与短链系统](../../../interview/antfin/ai/antfin-ai-3.md)
- [字节 Agent 全栈一面：工具、评测与编码](../../../interview/bytedance/base/bytedance-base-40.md)
- [百度架构实习一二面：C++ 基础、MCP 与 Skill](../../../interview/baidu/base/baidu-base-1.md)
- [58同城 Agent 开发一面：MCP、数据查询与后端基础](../../../interview/58tongcheng/ai/58tongcheng-ai-1.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [MCP架构](https://modelcontextprotocol.io/docs/learn/architecture)
- [MCP 2025-11-25 Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- [MCP 2025-11-25 Resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources)
- [MCP 2025-11-25 Prompts](https://modelcontextprotocol.io/specification/2025-11-25/server/prompts)
- [MCP 2025-11-25 Transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
- [A2A Protocol Specification](https://a2a-protocol.org/latest/specification/)（读取于2026-10-19；接入时固定协议版本）
- [MCP 2026-07-28 架构：无状态与发现](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)（2026-10-20 北京时间核验；本文原顺序图仍限定 2025-11-25）
- [MCP 2026-07-28 Tools：发现、调用及 Schema](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)（2026-11-29 核验）。
