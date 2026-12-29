![一次 Agent 请求的 trace 瀑布图：根 span 是用户请求，带全局 trace_id；下面有规划和回答两个 agent step；规划步骤里有一次模型调用，记录模型版本、token、首 token 延迟和成本；回答步骤里依次是检索 rag-retrieval（记录配置的 top_k 和返回文档数）、工具调用 tool-search（记录输入校验、执行状态和耗时）和生成答案的模型调用。缩进表示父子关系，横条表示各 span 在时间线上的起止。指标按用户和功能拆分，看首 token 延迟 P95、每请求 token、每会话成本和工具调用次数；手机号、身份证号等 PII 不直接写进 span 输入，上报前脱敏或配置字段过滤](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/ai-observability-trace-waterfall-anim.dark.png)
*图：缩进表示父子 span，横条是各自的起止时间；token、成本和版本挂在对应 span 上，指标按用户和功能拆分，手机号、身份证号等 PII 上报前先脱敏。*

---

LLM 应用上线后，调用链不透明、成本失控、质量无从评估是三大核心痛点。可观测性（Observability）让你能够回答「这次请求为什么慢」「这条回答为什么差」「上个月花了多少钱」，是 AI 系统从实验走向生产的必要基础设施。

## 为什么 LLM 应用需要专门的可观测性

传统 Web 服务的可观测性三支柱——日志（Logs）、指标（Metrics）、链路追踪（Traces）——已有成熟工具链（Prometheus、Jaeger、OpenTelemetry）。但 LLM 应用有其特殊挑战，导致传统方案不足以应对：（参见 [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)）

**非确定性输出**：同一个 Prompt 在不同时间可能产生截然不同的回答。没有明确的"通过/失败"断言，质量判断需要语义层面的评估，而非简单的状态码检查。

**多步调用链**：一次用户请求可能触发意图识别、RAG 检索、多轮 LLM 调用和工具执行。仅追踪 HTTP 延迟不足以回答某次模型或工具调用如何影响最终结果，因此还要把业务允许记录的模型、用量和质量元数据关联到同一 Trace。

**常见的按 token 计费成本模型**：Agent 的重试和循环可能放大 token 消耗。记录每一步 usage、模型版本和价格快照，才能把异常请求与账单变化对应起来。

**Prompt 迭代与回归**：修改一个 Prompt 可能在某类问题上提升效果，却在另一类问题上退步。需要系统化的评估闭环，而非依赖工程师的人工感知。

### 与传统监控的核心差异

| 维度 | 传统服务监控 | LLM 应用可观测性 |
|------|-------------|----------------|
| 核心关注点 | 延迟、错误率、吞吐量 | 上述指标 + token 消耗、输出质量、Prompt 版本 |
| 成功判断标准 | HTTP 状态码与业务后置条件 | 语义正确性、任务完成率、用户满意度 |
| 调试方式 | 查日志、看堆栈 | 在授权和脱敏边界内回放必要上下文 |
| 成本单位 | 机器资源（CPU/内存） | 每次调用的 token 数量 × 模型单价 |
| 质量保障 | 单元测试、集成测试 | 数据集评估、LLM-as-Judge、人工标注 |

## 核心概念：Trace 与 Span 的层级结构

[OpenTelemetry Trace API](https://opentelemetry.io/docs/specs/otel/trace/api/) 规定 span 的创建、属性、事件、状态与 links；模型调用、retrieval 和 tool call 应作为可关联的 span，而不是彼此孤立的日志行。


LLM 可观测平台借鉴了分布式追踪的 Trace/Span 模型，并针对 LLM 做了扩展。

**Trace（追踪）**：是一组以共同 `trace_id` 关联的操作 Span；一次请求可以形成一个 Trace，也可能通过 Span Links 关联异步或跨边界的新 Trace。允许附加环境标签等经过数据治理的元数据。

**Span（跨度）**：Trace 内的单个操作节点，记录起止时间及允许采集的属性、事件、状态；原始输入/输出不是必需字段。Span 之间可以形成父子关系，反映调用的嵌套结构。

**模型调用记录**：部分平台称为 Generation，用于承载 LLM 调用特有字段；这不是 OpenTelemetry 所有 Span 通用的子类型。可按平台约定记录：
- 模型名称与版本（model）
- 输入 Prompt 与输出内容（input / output，仅在明确授权、脱敏和留存策略允许时采集）
- token 用量（prompt_tokens / completion_tokens / total_tokens）
- 计算成本（cost，由平台根据模型单价换算）
- 首 token 延迟（time_to_first_token，流式场景关键指标）

### LLM 特有的关键指标

| 指标 | 含义 | 监控价值 |
|------|------|---------|
| P50/P95 TTFT | Time to First Token 的分位数 | 流式体验的感知延迟 |
| Token/请求 | 每个用户请求内所有模型调用 token 用量之和的平均值 | 成本趋势、Prompt 效率 |
| Cost/会话 | 每个对话的平均费用 | 按用户/功能拆分成本 |
| 错误率 | LLM 调用失败或超时比例 | 稳定性基线 |
| 评分分布 | 自动或人工评估分数分布 | 输出质量趋势 |
| 工具调用次数 | Agent 单次运行的平均工具调用轮数 | 识别失控的 Agent 循环 |

### 一次 Agent 调用的完整 Trace 结构

```mermaid
sequenceDiagram
    participant U as 用户
    participant T as Trace (agent-run)
    participant S1 as Span: intent-classify
    participant G1 as Generation: llm-plan
    participant S2 as Span: rag-retrieval
    participant G2 as Generation: llm-answer
    participant S3 as Span: tool-search

    U->>T: 用户输入 query
    T->>S1: 意图识别
    S1-->>T: intent=Q&A
    T->>G1: 规划步骤 (LLM 调用)
    Note over G1: model/version + input/output usage
    G1-->>T: plan=[retrieve, answer]
    T->>S2: RAG 向量检索
    S2-->>T: docs × 5
    T->>S3: 工具调用 web-search
    S3-->>T: search results
    T->>G2: 生成最终回答 (LLM 调用)
    Note over G2: model/version + input/output usage + price snapshot
    G2-->>T: answer text
    T-->>U: 返回最终回答
```

```mermaid
graph TD
    TR["🔷 Trace: agent-run<br/>duration | computed cost"]
    S1["Span: intent-classify<br/>duration"]
    G1["Generation: llm-plan<br/>model/version | token usage"]
    S2["Span: rag-retrieval<br/>duration | configured top-k"]
    S3["Span: tool-search<br/>duration"]
    G2["Generation: llm-answer<br/>model/version | token usage"]

    TR --> S1
    TR --> G1
    TR --> S2
    TR --> S3
    TR --> G2
```

## 从会话 ID 定位到每一步

拿到 `sessionId` 和拿到 `traceId`，查询入口并不相同。会话是产品侧的一组交互，例如同一聊天窗口中的三轮问答；每一轮可以产生独立 Trace。以 [Langfuse Sessions](https://langfuse.com/docs/observability/features/sessions) 为例，相同 `sessionId` 的 observations 及其所在 traces 被聚合成会话视图。因此只查某个 `traceId`，不能保证覆盖整个多轮会话。

| 手上的标识 | 先查询什么 | 再检查什么 |
|------|------|------|
| `sessionId` | 该会话关联的 Trace 列表及时间顺序 | 是否所有轮次都传播了会话属性，是否有被采样或过期的记录 |
| `traceId` | 这一条因果链的根 Span 与子 Span | 父子关系、失败步骤、重试和并行分支；需要其他轮次时再回到会话 |
| `spanId` | 具体一次模型、检索或工具操作 | 该步版本、状态、耗时、usage，以及允许查看的输入输出 |

会话属性用于聚合，跨服务父子关系则依靠 Trace Context：上游注入上下文，下游提取它，再以接收到的 Span 作为新 Span 的父节点。只把相同 `sessionId` 写进两个服务的日志，不会自动生成调用树；只复制 `traceId` 而丢掉父 Span，也不足以恢复正确的嵌套关系。具体传播机制见 [OpenTelemetry Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)，Run 与异步恢复的边界见 [Trace、Span、Run 与工具调用事件模型](agent-trace-model.md)。

排查时，先按环境、时间、版本确认错误率、分位延迟、token 和工具轮数的异常，再从异常切片选取会话，沿 Trace 瀑布定位到某一步，用同一 `traceId/spanId` 查看[结构化日志](agent-logs.md)。这是一条工程调查路径：指标负责发现异常，Trace 负责定位因果链，日志补充具体事件；不能因某个模型调用成功，就认定整次 Agent 任务完成。

### 查得到链路，不代表保存了全部原文

“能看每一步”应先指可核验的操作记录：开始与结束、父子关系、状态、模型或工具版本、重试、usage 和内容采集状态。输入输出原文按用途决定是否采集，密钥不得进入遥测；需要质量调查的内容也应经过脱敏、权限控制与保留期治理。[Langfuse masking 文档](https://langfuse.com/docs/observability/features/masking)提供了导出前过滤输入、输出和属性的方式，并提醒独立 exporter 需要各自配置，不能假定一个出口脱敏后其他出口也已安全。

因此，调查界面应区分“本步没有输入”“输入被脱敏或截断”“本步未采样”“尚未导出或导出失败”，不要统一显示为空。实践中可用一次含两轮会话、跨服务工具调用和失败分支的测试验证会话聚合、父子传播、Span 收口与 exporter 关闭；再核对敏感测试标记没有进入任何出口。该验收方案是上述传播与数据边界要求的工程化应用。

### token 必须有来源，汇总必须避免重复

平台不能从一个 ID 推导出实际 token 消耗。模型调用结束时，要从集成捕获或手工上报 usage，并保留模型标识及统计口径。当前 [Langfuse token 与成本文档](https://langfuse.com/docs/observability/features/token-and-cost-tracking)明确说明：它不再根据输入输出估算 token；缺 usage 时，不能把缺失当成 0。费用还需要直接上报，或匹配模型价格定义后计算，因此“有 token”也不等于“已有准确费用”。

手工映射时尤其要检查包含关系。假设供应商报告输入 1000 token，其中缓存命中 200；输出 500 token，其中推理 100。总量为 1500，而不是把两个明细再加一次。若写入要求互斥分桶的 Langfuse flat `usageDetails`，则对应普通输入 800、缓存输入 200、普通输出 400、推理输出 100。官方集成可能已做归一化，应先检查接入路径，不能再减一次；供应商原始字段与平台字段不能按名字直接相加。[Langfuse 的 usage 分桶契约](https://langfuse.com/docs/observability/features/token-and-cost-tracking#usage-details-contract)明确区分了这些路径。

会话总量也应从唯一模型调用记录汇总：重试产生的新调用单独计入，同一调用的重复导出要去重，根 Span 上已有的汇总值不能再与子调用相加。流式中断或导出丢失时，标明 usage 覆盖范围和缺失状态，再与供应商记录核对；这比给出一个看似完整、实际漏算或重算的数字更有诊断价值。

## LangSmith：LangChain 官方可观测平台

LangSmith 是 LangChain 团队提供的可观测与评估平台。当前接入方式、环境变量和 SDK 示例应以 [LangSmith observability quickstart](https://docs.langchain.com/langsmith/observability-quickstart) 为准；不要把某个版本的产品能力或部署方式写死在业务封装里。

### 架构要点

托管版与自托管版的网络、存储和许可边界不同。[LangSmith self-hosted 文档](https://docs.langchain.com/langsmith/self-hosted)列出了当前部署前提；选型时应直接核对组织的区域、保留期、加密、备份和运维责任，而不是从客户端 SDK 推断服务端拓扑。

核心模块：
- **Tracing**：自动或手动捕获调用链
- **Datasets & Evaluation**：构建测试数据集，批量运行评估实验
- **Prompt Hub**：中央化 Prompt 版本管理
- **Playground**：在 UI 上交互式调试 Prompt

### Python SDK 接入（自动追踪 LangChain）

按 LangSmith 当前文档配置环境变量，可自动追踪受支持的 LangChain 链式调用。下面各 SDK 代码使用合成输入演示；真实数据启用导出前须验证实际输入、输出、元数据的脱敏与留存配置，不应将自动采集当作默认授权：

```python
import os
os.environ["LANGSMITH_TRACING"] = "true"
# LANGSMITH_API_KEY 由安全环境注入，不写进源码
os.environ["LANGSMITH_PROJECT"] = "synthetic-agent-demo"

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

# 受支持的链式调用由集成自动追踪
llm = ChatOpenAI(model="gpt-4o")
prompt = ChatPromptTemplate.from_messages([
    ("system", "你是一个专业的技术问答助手"),
    ("user", "{question}"),
])
chain = prompt | llm
result = chain.invoke({"question": "什么是 RAG？"})
```

对于非 LangChain 链式调用，也可以使用 `@traceable` 装饰器手动标注函数。下面假设 `vector_store` 实现 LangChain 的 `VectorStore` 接口，其 [`similarity_search` 返回 `Document` 列表](https://github.com/langchain-ai/langchain/blob/master/libs/core/langchain_core/vectorstores/base.py)，因此先用 `page_content` 明确转换为本例统一的字典合同；它不是任意向量库都返回字典的承诺。

```python
from langsmith import traceable, Client

client = Client()

@traceable(name="rag-retrieval", run_type="retriever")
def retrieve_documents(query: str) -> list[dict]:
    documents = vector_store.similarity_search(query, k=5)
    return [{"content": doc.page_content} for doc in documents]

@traceable(name="llm-generate", run_type="llm")
def generate_answer(question: str, context: str) -> str:
    response = openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": f"基于以下上下文回答：{context}"},
            {"role": "user", "content": question},
        ]
    )
    return response.choices[0].message.content

@traceable(name="qa-pipeline")
def qa_pipeline(question: str) -> str:
    docs = retrieve_documents(question)
    context = "\n".join(d["content"] for d in docs)
    return generate_answer(question, context)
```

### TypeScript SDK 接入

```typescript
import { Client } from "langsmith";

const client = new Client({
  apiKey: process.env.LANGSMITH_API_KEY,
});

// 使用 wrapOpenAI 自动追踪 OpenAI 调用
import OpenAI from "openai";
import { wrapOpenAI } from "langsmith/wrappers";

const tracedOpenAI = wrapOpenAI(new OpenAI()); // 用于单独自动追踪的调用
const openai = new OpenAI(); // 以下手动 RunTree 示例用原始客户端，避免同次调用重复记录

// 手动创建 run tree 管理复杂链路
import { RunTree } from "langsmith";

async function agentRun(userInput: string) {
  const rt = new RunTree({
    name: "agent-run",
    run_type: "chain",
    inputs: { userInput },
  });
  await rt.postRun();

  const retrievalRt = await rt.createChild({
    name: "rag-retrieval",
    run_type: "retriever",
    inputs: { query: userInput },
  });
  await retrievalRt.postRun();
  const docs: string[] = await retrieveDocuments(userInput); // 本例教学辅助函数返回文档文本数组
  await retrievalRt.end({ outputs: { docs } });
  await retrievalRt.patchRun();

  const messages = [
    { role: "system" as const, content: "基于以下资料回答：" + docs.join("\n") },
    { role: "user" as const, content: userInput },
  ];
  const llmRt = await rt.createChild({
    name: "llm-generate",
    run_type: "llm",
    inputs: { messages },
  });
  await llmRt.postRun();
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages,
  });
  await llmRt.end({ outputs: { response } });
  await llmRt.patchRun();

  await rt.end({ outputs: { answer: response.choices[0].message.content } });
  await rt.patchRun();
}
```

[LangSmith SDK 的 RunTree 示例](https://github.com/langchain-ai/langsmith-sdk/blob/main/js/README.md)区分了创建与完成更新：`postRun()` 创建记录，`end()` 只更新本地结束状态，`patchRun()` 才发送完成更新；生产路径还应在异常分支记录错误并结束对应 Span。函数包装器 `traceable` 从 `langsmith/traceable` 子路径导入，不能从包根导入。

## Langfuse：开源框架无关的可观测平台

Langfuse 同时提供托管服务与开源自托管方案。是否适合高合规场景取决于实际部署、密钥、网络、保留期、备份和访问控制，不能仅凭“可自托管”下结论。

### 架构要点

按当前 [Langfuse self-hosting architecture](https://langfuse.com/self-hosting)，主要数据组件各有不同职责：

- **PostgreSQL**：事务型主数据库；
- **ClickHouse**：保存 trace、observation、score 等分析数据；
- **Redis / Valkey**：队列与缓存；
- **S3 兼容 Blob Storage**：接收事件、保存多模态对象和大型导出。

这些组件不是“按需加一个 ClickHouse”那么简单。生产部署需要把队列积压、对象存储耐久性、数据库备份和时区配置一起纳入运行手册。

核心功能：
- **Observations**：Trace 下的 Span 和 Generation 统称 Observation
- **Scores（评分）**：可在任意 Observation 上打分，支持 numeric / boolean / categorical 类型
- **Prompt Management**：版本化 Prompt，支持 A/B 测试流量分配
- **Datasets**：构建测试集，运行 Dataset Runs（评估实验）

### Python SDK 接入

Langfuse Python SDK v4 已基于 OpenTelemetry 重写；[`langfuse-python` 官方仓库](https://github.com/langfuse/langfuse-python)的当前入口是 `get_client` / `observe`，短生命周期进程使用同步 `flush()`。

```python
from langfuse import get_client, observe

# 通过 LANGFUSE_PUBLIC_KEY、LANGFUSE_SECRET_KEY、LANGFUSE_BASE_URL 配置
langfuse = get_client()

@observe(name="qa-pipeline")
def qa_pipeline(question: str) -> str:
    with langfuse.start_as_current_observation(
        as_type="span", name="rag-retrieval"
    ) as retrieval:
        docs = retrieve_documents(question)
        retrieval.update(output={"doc_count": len(docs)})

    with langfuse.start_as_current_observation(
        as_type="generation", name="llm-answer", model=MODEL_ID
    ) as generation:
        context = "\n".join(d["content"] for d in docs)
        answer = generate_answer(question, context)
        generation.update(output=answer)

    return answer

if __name__ == "__main__":
    print(qa_pipeline("如何验证 RAG 回答？"))
    # CLI / serverless teardown 等短生命周期边界；常驻服务放在 shutdown hook
    langfuse.flush()
```

### TypeScript SDK 接入

JS/TS SDK v5 已拆为多个 `@langfuse/*` 包并基于 OpenTelemetry。当前包名和迁移入口见 [`langfuse-js` 官方仓库](https://github.com/langfuse/langfuse-js)；下面假设 `./instrumentation` 已按官方文档初始化 SDK 与 exporter。

```typescript
import { startActiveObservation } from "@langfuse/tracing";
import { sdk } from "./instrumentation";

async function handleUserQuery(userId: string, query: string): Promise<string> {
  return startActiveObservation("user-query", async (root) => {
    root.update({ input: { userId, query } });

    const docs = await startActiveObservation("rag-retrieval", async (span) => {
      const result = await retrieveDocuments(query);
      span.update({ output: { docCount: result.length } });
      return result;
    });

    const answer = await generateAnswer(query, docs);
    root.update({ output: { answer } });
    return answer;
  });
}

async function main(): Promise<void> {
  const answer = await handleUserQuery("user-123", "如何验证 RAG 回答？");
  console.log(answer);
}

// 短生命周期脚本在退出边界等待 exporter；常驻服务放到进程 shutdown hook。
void main().finally(() => sdk.shutdown());
```

## 产品选型：验证清单而非静态胜负表

两类产品的 SDK、托管区域、许可和功能会持续变化，不能用一张长期不更新的“谁更强”表替代验证。做一个最小原型，并逐项记录证据：

| 维度 | 需要验证的问题 |
|------|----------------|
| 数据边界 | 原始输入/输出、附件和评分别写到哪里？是否可脱敏、分区和设置保留期？ |
| 部署责任 | 托管与自托管分别由谁负责扩缩容、升级、备份、队列积压和灾难恢复？ |
| 追踪语义 | 跨进程 context 能否传播？generation、tool、retrieval 能否保持父子关系？ |
| SDK 生命周期 | 当前主版本、初始化方式、flush/shutdown 契约和运行时要求是什么？ |
| 评估闭环 | 线上 trace 如何进入版本化数据集？是否能复现实验、切片并导出结果？ |
| 总成本 | 除平台费用外，还要计入对象存储、数据库、运维和评审模型成本。 |

选型记录应链接当时使用的 [LangSmith 官方接入文档](https://docs.langchain.com/langsmith/observability-quickstart)、[LangSmith 自托管文档](https://docs.langchain.com/langsmith/self-hosted)、Langfuse SDK 仓库和自托管架构页面，并保存 SDK/服务端版本；这样后续升级时才能重放同一验收清单。

## 评估闭环（Evaluation Loop）

可观测性的最终价值不是看仪表盘，而是驱动持续改进。生产级评估闭环分为四个阶段：

```mermaid
flowchart LR
    A["线上采样\nOnline Sampling"] --> B["数据集构建\nDataset Building"]
    B --> C["离线评估\nOffline Evaluation"]
    C --> D["回归对比\nRegression Analysis"]
    D -->|"发现退步"| E["Prompt / 模型修复"]
    E --> A
    D -->|"确认改进"| F["发布新版本"]
    F --> A
```

**第一阶段：线上采样**。高成本语义评估通常需要抽样，但采样比例不是通用常量：
- 按目标误差、事件发生率、分层数量和评估预算计算随机样本量
- 错误优先采样：低置信度、用户负反馈、耗时异常的请求优先纳入
- 覆盖率采样：确保不同 intent 类别均有代表

**第二阶段：数据集构建**。将采样到的 Trace 转化为 `(input, expected_output)` 对，形成有标注的 Golden Dataset。Langfuse 支持直接从 Trace 创建 Dataset Item；LangSmith 同样支持从 Run 添加到 Dataset。

**第三阶段：离线评估**。在 CI/CD 流水线中，对每次 Prompt 变更或模型切换运行 Dataset Evaluation：

```python
# 使用 LangSmith 运行数据集评估
from langsmith import Client
from langsmith.evaluation import evaluate

client = Client()

def qa_target(inputs: dict) -> dict:
    """被评估的目标函数"""
    answer = qa_pipeline(inputs["question"])
    return {"answer": answer}

def correctness_evaluator(run, example) -> dict:
    """自定义评估函数"""
    score = llm_judge(
        question=example.inputs["question"],
        expected=example.outputs["expected_answer"],
        actual=run.outputs["answer"],
    )
    return {"key": "correctness", "score": score}

results = evaluate(
    qa_target,
    data="golden-dataset-v3",          # Dataset 名称
    evaluators=[correctness_evaluator],
    experiment_prefix="gpt-4o-v2-prompt",
)
```

**第四阶段：回归对比**。将新实验结果与基准实验对比，关注：
- 整体平均分变化（是否显著高于基准）
- 分类别明细（避免某类问题退步被平均数掩盖）
- 成本变化（新 Prompt 是否导致 token 消耗增加）

## 常见误区

**误区一：把 LangSmith/Langfuse 当纯日志工具**。很多团队只接入了 Tracing，从未使用 Dataset 和 Evaluation 功能。可观测性的核心价值是评估闭环，不是存日志。

**误区二：追踪粒度太粗**。只在顶层创建一个 Trace，内部没有 Span 拆分。当出现延迟问题时，无法定位是 RAG 慢还是 LLM 慢，调试价值大打折扣。

**误区三：忽视导出器生命周期**。部分 SDK 会异步批量导出，短生命周期进程若在队列发送前退出可能丢失数据。应按所用 SDK 的契约在进程关闭或平台提供的终止钩子中调用对应的 flush / shutdown API；方法名和调用时机并不统一，不能把 `flushAsync()` 当作所有 SDK 的通用接口。

**误区四：在 Span 输入里记录敏感数据**。用户的手机号、身份证号等 PII 数据不应直接记录到 Trace 中。应在上报前脱敏，或配置字段过滤规则。

**误区五：只看平均值，不看分位数**。P95/P99 延迟往往才是用户体验的真实反映。LLM 调用存在明显长尾效应（偶发性的重试或超长生成），仅看 P50 会漏掉严重的慢请求。

**误区六：LLM-as-Judge 的偏差问题**。使用 GPT-4 评估 GPT-4 的输出，存在自我偏好（self-preference）问题。应以独立人工标注校准 LLM-as-Judge 的评分质量；可以比较不同模型，但不同厂商本身不保证消除偏差。

## 最佳实践

**命名规范统一**：Span 名称采用 `{功能}-{操作}` 格式（如 `rag-retrieval`、`llm-plan`），便于跨项目聚合查询。Trace 名称反映业务场景（如 `customer-support-qa`），而非技术实现。

**打标签（Tags）区分环境**：生产、预发、开发的 Trace 应打不同标签，避免测试流量污染生产评估数据。

**关联用户 ID 和会话 ID**：按授权在 Trace 上关联必要的假名化用户与会话标识，支持可追溯的成本和质量分析；不要把高基数身份标识直接做通用指标标签，也不要默认保留完整会话。

**设置成本告警**：分别监控单 Trace token、费用和工具轮数。阈值来自历史分布、模型价格、用户预算与异常损失，并按模型或业务切片配置；不要复制固定金额。

**Prompt 变更必须跑评估**：将 Dataset Evaluation 纳入 CI 流程，Prompt 变更的 PR 必须附上评估报告，并与基准实验的分数对比后才允许合并。

**按信号更新 Golden Dataset**：当线上分布漂移、功能或工具变化、新失败模式出现、覆盖率下降时触发增补与复审；发布节奏稳定的团队也可以设置日历提醒，但周期应由变化速度和风险决定。

**离线评估与在线监控结合**：离线评估验证变更安全性，在线监控（用户反馈率、自动质量评分）反映真实用户体验。两者配合，形成双重质量保障。

## 从慢任务定位到受控优化

同类任务从5分钟变成15至20分钟，先固定输入规模、模型、代码、工具与负载，沿关键路径比较排队、检索、首token、生成、工具、重试和汇总；并行Span的耗时不能简单相加当总时长。检查是否多了循环、上下文、重试或下游限流，再选择针对瓶颈的改动。

例如独立查询受控并行、重复且可安全失效的结果缓存、上下文按任务裁剪，或调整模型路由；这些是候选工程方案，不是无条件提速保证。改动后在相同样本和负载下重测端到端分位延迟、完成率、错误、副作用与成本，检查加速是否转移了瓶颈。队列和重试仍共用[端到端超时预算](agent-timeout-budget.md)，不能每层重新获得完整等待时间。

## 面试常问要点

**Q：LLM 应用可观测性与传统 APM 有什么本质区别？**

传统 APM 关注确定性系统：延迟、错误率、吞吐量，用状态码判断成功与否。LLM 应用的核心挑战是非确定性输出和语义质量评估——请求没有报错，但回答质量差，传统工具无法感知。此外，LLM 应用以 token 计费，需要额外的成本维度监控。

**Q：Trace 和 Span 的关系是什么？如何在 Agent 中正确使用？**

Trace 是通过共同 trace ID 关联的一组 Span，根 Span 是其中没有父节点的入口操作，两者不是同一个对象。Agent 可为任务入口、模型、检索和工具分别记录 Span，通过父子关系及跨服务上下文传播还原链路。模型调用可带模型版本、token 和首 token 延迟；工具操作记录其输入校验、执行状态与耗时，不应一律标成模型 Generation。见 [OpenTelemetry Traces](https://opentelemetry.io/docs/concepts/signals/traces/)。

**Q：如何实现评估闭环？**

四步：线上采样（策略性抽取有代表性的请求）→ 数据集构建（标注期望输出，形成 Golden Dataset）→ 离线评估（CI 中对每次变更运行评估，使用 LLM-as-Judge 或确定性评估函数）→ 回归对比（新实验与基准对比，确认无退步后才发布）。

**Q：LangSmith 和 Langfuse 如何选择？**

不要按技术栈或团队规模直接二选一。用同一条真实链路验证 context 传播、脱敏、数据集回放和导出器关闭，再比较托管/自托管的数据边界、依赖组件、升级责任和总成本；结论要绑定当时的 SDK 与服务端版本。

**Q：如何避免 Token 消耗失控？**

三个层面：一是接入可观测平台，设置单 Trace 成本告警阈值；二是在 Agent 设计上限制最大工具调用轮数（max_iterations）；三是定期分析 token 消耗分布，识别高消耗的请求类型（如上下文过长的会话），针对性优化 Prompt 或上下文压缩策略。

## 练一练

### 高频考点题 1：为什么要专门的可观测性

LLM 应用和传统 Web 服务相比，可观测性多出了哪些难点？

- A. 没有区别，传统的三支柱已经足够
- B. 输出不确定、多步调用、按 token 计费
- C. 只是日志量更大一些，存储成本也更高一些
- D. 只是请求延迟更长，需要更大超时

**答案：B。** 还有 Prompt 迭代带来的回归风险，所以要记录模型、token、成本和首 token 延迟。

### 高频考点题 2：流式场景关键指标

流式输出场景下，哪个延迟指标对用户体验最关键？

- A. 总耗时的平均值和最大值
- B. 数据库查询耗时
- C. 首 token 延迟
- D. 服务启动耗时

**答案：C。** 用户收到首个可见内容的延迟尤其影响感知速度；后端模型的 TTFT 还应与前端首内容时间、输出间隔及总耗时分位数分开衡量。

### 高频考点题 3：Trace 和 Span

在 LLM 可观测平台里，Trace 和 Span 分别是什么？

- A. Trace 是共享 trace ID 的关联 Span 集合，Span 表示一个操作
- B. Trace 是一次模型调用，Span 是一个 token
- C. Trace 是一个用户，Span 是一次会话
- D. 两者都只是日志的另一种叫法

**答案：A。** 模型调用通常作为特殊 Span（有的平台叫 Generation），记录模型、token 和成本。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 暑期一面：优化证据、指令偏差与长上下文](../../../interview/bytedance/base/bytedance-base-59.md)
- [快手测开二面：Agent 交接、轨迹评测与业务测试](../../../interview/kuaishou/ai/kuaishou-ai-24.md)
- [VAST 后端一面：可观测性、AI Coding 与节点调度](../../../interview/vast/ai/vast-ai-1.md)
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [字节 Agent 开发一面：评分、Harness 与任务可靠性](../../../interview/bytedance/base/bytedance-base-57.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [OpenTelemetry Trace API specification](https://opentelemetry.io/docs/specs/otel/trace/api/)
- [LangSmith observability quickstart](https://docs.langchain.com/langsmith/observability-quickstart)
- [LangSmith self-hosted deployment](https://docs.langchain.com/langsmith/self-hosted)
- [Langfuse self-hosting architecture](https://langfuse.com/self-hosting)
- [Langfuse Python SDK](https://github.com/langfuse/langfuse-python)
- [Langfuse JS/TS SDK](https://github.com/langfuse/langfuse-js)
- [Langfuse Sessions：会话聚合与属性传播](https://langfuse.com/docs/observability/features/sessions)
- [OpenTelemetry Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)
- [Langfuse Masking sensitive LLM data](https://langfuse.com/docs/observability/features/masking)
- [Langfuse Model Usage & Cost Tracking](https://langfuse.com/docs/observability/features/token-and-cost-tracking)
