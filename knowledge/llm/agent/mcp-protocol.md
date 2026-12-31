![左侧 MCP：Host 内有模型、策略与授权和 MCP Client（每个 Server 各一个），Client 与文件系统、GitHub、数据库等 MCP Server 依次 initialize、initialized 通知、tools/list、tools/call；右侧 A2A：委托方读取 Agent Card 后把 Task 交给远程智能体，对方返回 Artifact，远程智能体内部仍可用 MCP 调工具](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/mcp-a2a-protocol-boundaries-anim.dark.png)
*图：左边是 MCP 2025-11-25 的初始化、能力发现与工具调用；右边是 A2A 的任务委托，对象与发现方式以下文和规范为准。两者可以组合，不是必须叠加的协议栈。*

---

MCP规范应用与外部能力之间的发现和交互，A2A描述智能体之间的任务互操作。两者可以组合，但不是一个必须逐层叠加的协议栈。本文以MCP 2025-11-25规范和2026-10-19读取的A2A规范说明责任边界，不用生态成熟度替代实际兼容与权限验证。

## 为什么需要共同合同

跨团队接入文件、数据库或API时，重复适配往往包括能力描述、输入输出、错误与连接管理。统一协议可减少重复，但“都支持MCP”不保证具备同一能力、协议版本、认证方式或业务语义；初始化协商、权限与结果校验仍不可省略。

### Host / Client / Server 三层架构

[MCP 架构文档](https://modelcontextprotocol.io/docs/learn/architecture) 将 Host、Client、Server 以及 tools/resources/prompts 的数据层与传输层分开，协议重点是上下文和能力接入。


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

传输方式不改变 MCP 的能力模型，只改变 Client 与 Server 如何建连：

| 传输方式 | 运行边界 | 优点 | 主要治理点 |
|------|------|------|------|
| **Stdio** | Host 启动并管理本地子进程 | 部署简单、天然绑定本机进程、适合 IDE 和本地工具 | 进程生命周期、环境变量、文件权限、标准错误日志 |
| **Streamable HTTP** | Server 作为独立网络服务 | 可远程访问、可独立扩缩容、便于多个 Client 复用 | 身份认证、租户隔离、连接恢复、超时与限流 |

本地文件、命令行与开发工具优先考虑 Stdio；跨机器共享、集中治理或需要弹性扩容时再采用 Streamable HTTP。一个 Host 接多个 Server 时，应为每个 Server 单独维护连接、能力清单、权限范围和故障状态，避免某个 Server 的超时拖垮整个 Agent Loop。

MCP 负责“能力如何发现和调用”，Skill 负责“任务如何被理解和执行”。Skill 可以按需加载说明并调用一个或多个 MCP 工具，但不应把认证、权限和重试策略藏进提示文本；这些仍由 Host 与 Client 的执行层强制保证。

### Tools、Resources与Prompts回答不同问题

| 能力 | 描述什么 | 应检查什么 |
| --- | --- | --- |
| Tools | 可调用操作及其输入、输出合同 | 参数、授权、错误与副作用；只读查询也可以是工具 |
| Resources | 通过URI标识的上下文数据 | 当前访问权限、内容类型、版本与读取范围 |
| Prompts | 可获取的提示模板及参数 | 模板来源、参数及宿主使用方式 |

上述原语分别由[Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)、[Resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources)与[Prompts](https://modelcontextprotocol.io/specification/2025-11-25/server/prompts)规定。服务可以只实现其中部分能力；发现清单不是实际授权，工具描述或注解也不能替代服务端控制。资源读取仍可能涉及敏感数据，不能因为“只读”就绕过权限。

例如数据分析服务可暴露经授权的Schema资源、受控查询工具与解释模板；这只是教学设计，不代表某个面试者项目真的实现了几种方法。介绍实际项目时必须用真实清单、请求与回执证明。

### 传输不能混同能力模型

[2025-11-25传输规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)列出stdio和Streamable HTTP。后者替代2024-11-05的HTTP+SSE传输；SSE可出现在Streamable HTTP流中，并不因此成为第三种当前标准传输。内存传输或框架自定义适配器属于具体实现，不应与标准传输平列。

部署选择需核协议版本、生命周期、Origin/认证、连接恢复与限流；HTTP服务并不因协议统一而自动安全，stdio子进程也有文件权限、环境与退出边界。SDK示例应固定包及版本，不能用未经核验的第三方类名冒充官方API。

## CLI 接口与 MCP 包装怎样分工

CLI 通常以命令、参数、标准输入输出与退出状态提供进程接口；MCP 约定客户端与服务端的消息、能力和工具合同。受控 MCP Server 可以调用现有 CLI，再把结果映射成协议返回，但原 CLI 不会自动因此成为 MCP Server。CLI 的“退出成功”也不等于业务后置条件已满足。

沿用本文 **2025-11-25** 合同，[stdio 规范](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)要求按行传递 JSON-RPC 消息，stdout 不能夹杂进度条或人类日志，日志可写 stderr。适配器还需定义参数与环境、输入输出、权限、超时、取消和未知副作用，避免把不可信参数拼成 shell 命令。

版本边界须另记：[2026-07-28 架构](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)改用无状态请求元数据，并以 `server/discover` 提供版本、能力与身份发现。本文上方的初始化顺序图解释的是明确固定的 2025 版，不能当成所有版本都必须经过的握手；接入与迁移应分别核对所用版本。

比较性能时，分开测进程启动、连接、网络、序列化与业务执行，再看共享范围及治理成本。CLI、stdio MCP 与远程 MCP 都没有仅凭名称成立的延迟胜负；上面的包装是教学设计，不代表原作者实际采用了它。

口述时可先说：“CLI 是进程使用接口，MCP 是能力交互协议；可以受控包装，但参数、权限与业务结果仍须校验。再明确所用协议版本，不能把旧版初始化复制成跨版本保证。”

以下是教学模拟追问：

- **CLI 输出进度条，能直接接到 MCP stdout 吗？** 不能；适配器分离日志与协议消息，并校验返回结构。
- **本地 CLI 一定比远程 MCP 快吗？** 不能仅凭名称判断；比较相同任务的启动、连接和业务关键路径，注明环境与复用方式。

## MCP与模型工具调用如何组合

模型工具调用接口让模型提出函数与参数；MCP让应用发现服务的能力并按协议交互。宿主可把允许的MCP工具映射到模型工具接口，也可由代码或用户直接发起调用；MCP客户端本身不必依赖模型决策。

模型提出调用后，应用验证工具、参数和权限，再执行并核对结果。格式合法不等于业务动作完成，副作用工具还需处理确认、幂等、超时与未知结果。不能因为协议返回一段文本就宣布目标成功。

## A2A保留智能体任务边界

[A2A规范](https://a2a-protocol.org/latest/specification/)使用Agent Card、Message、Task与Artifact等对象表达远程智能体能力和任务结果。发现可通过`.well-known/agent-card.json`、目录或直接配置；认证使用声明的安全方案，不能把另一个协议的agent-description端点或DID设为A2A统一必选机制。

任务的状态、流式响应与具体操作随协议绑定和版本而定，不能用一个虚构REST路径图代替规范。使用A2A也不自动去掉协调者、实现全P2P或保证一次执行；委托方仍需验证对方结果、数据范围、超时、取消与幂等。MCP工具还可由远端Agent在内部使用，任务互操作和工具接入是可组合的不同责任。

## 用户自定义 Agent 与 MCP 的接入流程

自定义 Agent 是配置任务目标、指令、模型、可用知识与工具、状态和停止条件；自定义 MCP 则是实现或接入外部能力的协议服务。两者由宿主组合，不能把保存一段角色提示词当成工具已经可用。具体产品的配置界面和字段并非 MCP 统一规定，[MCP 2026-07-28 架构](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture)也明确协议不规定宿主怎样使用模型或管理上下文。

一个产品无关的实现流程是：

1. 用户明确目标、资料范围、允许操作和完成标准；宿主保存有版本的 Agent 配置。
2. 选择可信的现成 Server，或将现有业务 API 封装为 Server；为工具定义名称、用途、输入 Schema、输出及错误语义。先从最小只读能力验证。
3. 按宿主支持的协议版本和传输登记本地进程或远程地址；凭证通过安全配置提供，认证和授权范围由应用与服务端检查，不能写进公开提示词。
4. 读取服务版本与能力，再发现当前凭证可见的工具，只将当前任务需要的部分提供给模型。2025-11-25 初始化合同与 2026-07-28 的 `server/discover`、逐请求元数据合同应分别实现。
5. 运行允许、参数错误、拒绝、超时等样例，核对业务后置条件，保存脱敏轨迹；有副作用的能力再按业务需要加入确认、幂等和恢复策略。

[2026-07-28 Tools 规范](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)定义 `tools/list`、`tools/call` 和输入输出 Schema，并允许清单按请求授权范围变化。能发现一个工具仍不证明当前调用获准或业务完成；宿主和 Server 需在执行时再次校验。以上是教学接入流程，不指定任何产品私有字段，也不代述原面试者实际实现。

## 从一次真实接入验收

先保存协商版本与实际能力清单，再核对一次允许调用、一次参数错误、一次授权拒绝及一次超时。调用结果和目标业务状态分别检查，日志按字段脱敏。对升级做旧客户端、新服务及可选能力缺失测试；协议名相同不能代替互操作验收。选服务器还应核维护者、来源、依赖与当前版本，而不是假设某个目录或包永远“官方且最好”。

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

**答案：B。** 本地文件、命令行和开发工具优先用 Stdio；跨机器共享、集中治理或要弹性扩容时再用 Streamable HTTP。传输方式只改变怎么建连，不改变能力模型。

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
