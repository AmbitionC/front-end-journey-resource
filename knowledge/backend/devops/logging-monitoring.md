`/chat` 的 P95 延迟升高了，也就是把请求按耗时从短到长排，排到 95% 那里的请求比以前慢。一个请求里有两次模型调用，还有一次工具调用，究竟慢在哪一步？先用指标圈定时间和服务，再找一条留存的慢请求追踪，最后用它的编号查日志。

![可逐步播放。一次用户请求同时产生 trace span、结构化日志和 RED 指标；日志和 trace 按 trace_id 关联，指标只带 service、version、route 这类有界标签；指标算出 SLI，与 SLO 允许的坏事件比例相除得到燃烧速率并触发告警，告警再按同服务、同时段查留存的 trace，再按 trace_id 读获准留存的日志；user_id、session_id、原始 URL、IP、trace_id 这类高基数字段不能做指标标签](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/observability-signals-correlate-alert-anim-v2.dark.png)
*图：指标按服务、版本和路由模板聚合。找到一条追踪后，用 `trace_id` 查这次请求的日志，用 `span_id` 区分其中的操作。图中高基数字段也要按授权和必要性筛选。*

以成功率为服务水平指标（SLI）。若目标（SLO）为 99.9%，允许的失败比例就是 0.1%。图右侧公式的分子是实际失败比例。某窗口成功率为 99%，失败比例就是 1%，[错误预算燃烧速率](https://sre.google/workbook/alerting-on-slos/)就是 `1% ÷ 0.1% = 10`。窗口和告警阈值需要按业务校准。

## 三大支柱：日志 / 指标 / 追踪

Logging、Metrics、Tracing 并称可观测性三大支柱，定位各不相同：（参见 [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/)）

| 维度 | 日志 (Logging) | 指标 (Metrics) | 追踪 (Tracing) |
|---|---|---|---|
| 数据形态 | 离散事件文本/JSON | 时间序列数值 | 跨服务调用树（Span） |
| 存储成本的影响因素 | 事件量、体积、索引与保留期 | 标签基数、采集频率与保留期 | Span 数量、采样与保留期 |
| 适合场景 | 排查具体错误、审计 | 趋势告警、容量规划 | 定位跨服务慢链路 |
| 代表工具 | ELK、SLS、Loki | Prometheus + Grafana | Jaeger、Zipkin、OpenTelemetry |
| 查询方式 | 全文/字段检索 | PromQL 聚合 | TraceID 追溯 |

仅有聚合指标时，无法反推出某次请求的 TraceID。监控系统若保存了带追踪标识的[样本（exemplar）](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#exemplars)，才可能从指标点跳到那条追踪。若追踪已被采样丢弃，日志里有 ID 也补不出缺失的 Span。

## 结构化日志（Structured Logging）

### JSON 格式 vs 纯文本

相比在自由文本里猜哪些词是字段，JSON 让日志平台能按字段解析和索引。下面的 Node.js 示例依赖 Pino，开发环境另需 `pino-pretty`。[路径脱敏](https://github.com/pinojs/pino/blob/main/docs/redaction.md)区分大小写，配置 `body.password` 不能清除已经拼进 `msg` 的内容。先限制写入的字段，再做脱敏。

```ts
// logger.ts — 使用 pino（高性能结构化日志库）
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  transport: process.env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
  base: { service: 'agent-service', env: process.env.NODE_ENV },
  // 脱敏：自动将匹配字段替换为 [Redacted]
  redact: {
    paths: ['req.headers.authorization', 'body.password', 'llmResponse.content'],
    censor: '[Redacted]',
  },
});

export default logger;
```

合成日志示例。未定制级别与时间格式时，Pino 的 `info` 写成数值 `30`，`time` 是 Unix epoch 毫秒。下面这次调用花了 2340 毫秒，稍后可以在追踪里找到它。
```json
{
  "level": 30,
  "time": 1718706225123,
  "service": "agent-service",
  "traceId": "7f3a9b2c0e1f4d6a8b9c0123456789ab",
  "spanId": "d4e5f6a701234567",
  "msg": "LLM call completed",
  "model": "demo-model",
  "promptTokens": 1024,
  "completionTokens": 312,
  "durationMs": 2340
}
```

### 日志级别规范

| 级别 | 使用场景 | Agent 服务示例 |
|---|---|---|
| `error` | 需立即处理的故障 | LLM API 连续超时、工具调用抛出未捕获异常 |
| `warn` | 潜在问题、降级处理 | token 用量接近上限、LLM 触发限流后重试成功 |
| `info` | 关键业务事件 | Agent 会话开始/结束、工具调用完成 |
| `debug` | 受控排查 | 模板版本、分支名、输入长度 |
| `trace` | 极细粒度跟踪 | 分块序号、相邻分块的时间差 |

生产可默认 `LOG_LEVEL=info`。临时开启 `debug` 时限制范围和时间，仍不要默认记录对话原文。

## 指标（Metrics）：RED 方法

RED 关注 **R**ate（每秒请求数）、**E**rrors（错误次数、速率或占比，写明单位）和 **D**uration（耗时分布）。下面是 `prom-client` 插桩片段，假设已有 Express 应用 `app`，抓取端点只对获准的采集端开放。

```ts
// metrics.ts — Prometheus + prom-client
import { Registry, Counter, Histogram, collectDefaultMetrics } from 'prom-client';

const register = new Registry();
collectDefaultMetrics({ register });

// LLM 调用专项指标
export const llmCallDuration = new Histogram({
  name: 'llm_call_duration_seconds',
  help: 'LLM API call latency',
  labelNames: ['model', 'status'],          // success | timeout | rate_limited | error
  buckets: [0.5, 1, 2, 5, 10, 30, 60],     // 教学桶边界；生产中按实际链路的延迟分布调整
  registers: [register],
});

export const llmTokensTotal = new Counter({
  name: 'llm_tokens_total',
  help: 'Total LLM tokens consumed',
  labelNames: ['model', 'type'],            // type: prompt | completion
  registers: [register],
});

export const agentToolCallTotal = new Counter({
  name: 'agent_tool_call_total',
  help: 'Agent tool call count',
  labelNames: ['tool', 'status'],           // status: success | error
  registers: [register],
});

// 在已有的应用中注册 /metrics
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

Grafana 看板可同时展示 LLM 的 P50、P95、P99 延迟、每日 token 消耗和工具错误率。模型名来自受控配置。假设 20 次请求模型、状态都相同，只有 1 组标签。加上 20 个不同的 `traceId` 就变成 20 组，每组直方图还会有多条桶序列。

## 链路追踪（Distributed Tracing）

### OpenTelemetry 核心概念

[OpenTelemetry Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/) 为常见操作和资源提供一致的属性命名；统一语义后，跨服务 trace、metric 与 log 才能可靠关联和聚合。


- **Trace**：一次完整请求的调用树，由唯一 `TraceID` 标识
- **Span**：Trace 中的一个操作单元，记录开始/结束时间、标签、事件
- **Context Propagation**：通过 HTTP Header（`traceparent`）在服务间传递上下文

在这个教学请求里，第一段模型调用耗时 2340 ms，第二段 1200 ms。用同一个 [TraceID](https://www.w3.org/TR/trace-context/#trace-id) 找到请求，再比对第一段的 SpanID，就能确认上面的日志属于哪次调用。一个慢样本还解释不了整个窗口。

```
Trace: user-request (TraceID: 7f3a9b2c0e1f4d6a8b9c0123456789ab)
├── Span: parse-intent (5ms)
├── Span: llm-call-1 (2340ms, SpanID: d4e5f6a701234567)
│   └── Span: http-post /v1/messages
├── Span: tool-call:search_web (800ms)
├── Span: llm-call-2 (1200ms)
└── Span: format-response (12ms)
```

以下按 OpenTelemetry JS SDK 2.x 的资源 API 示意；与其配套的实验包版本需按官方兼容矩阵锁定。2.x 已不再导出 `Resource` 构造类，改用工厂函数，见[官方迁移说明](https://github.com/open-telemetry/opentelemetry-js/blob/main/doc/upgrade-to-2.x.md)。[OTLP/HTTP 的通用端点和追踪端点](https://opentelemetry.io/docs/specs/otel/protocol/exporter/#endpoint-urls-for-otlphttp)用法不同。此例保留导出器的环境变量解析，让它给通用基址补路径。若设置专用追踪地址，要写完整路径。

```ts
// otel.ts — OpenTelemetry 初始化示意
import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { defaultResource, resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';

const sdk = new NodeSDK({
  resource: defaultResource().merge(resourceFromAttributes({
    [ATTR_SERVICE_NAME]: 'agent-service',
  })),
  // 例如 OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4318
  // 或 OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=http://jaeger:4318/v1/traces
  traceExporter: new OTLPTraceExporter(),
});

sdk.start();
```

## Go 插桩：覆盖范围与上下文要一起核对

Go 并非不能做链路追踪。先区分应用侧 SDK、库侧 API 和已有库插桩：应用初始化实际 Provider、Exporter 等组件，库通常依赖 API；只调用 API 不会自动得到可导出的完整业务链路。[OpenTelemetry Go 的库插桩说明](https://opentelemetry.io/docs/languages/go/libraries/)列出原生支持与外部插桩两种路径，例如 net/http 库可产生 HTTP Span 与指标，具体包、版本和激活方式仍要按真实依赖核对。

库插桩不能自动解释自定义业务。以“解析告警—读取 Trace—生成诊断建议”为教学场景，在已有 HTTP 边界之外，为业务阶段补充手工 Span；创建子 Span 后，把返回的 context.Context 传给后续操作，并在全部结束路径结束 Span。跨进程还需要明确的传播与接收，不能认为用了 goroutine 或日志库就自然保持父子关系。[OpenTelemetry Go 手工插桩](https://opentelemetry.io/docs/languages/go/instrumentation/)说明了 Tracer、context 与嵌套 Span 的关系。

| 边界 | 上下文从哪里来 | 要核对什么 |
|---|---|---|
| HTTP 入站 | 例如请求的 r.Context()，可能已有库创建的父 Span | 入站插桩与应用 SDK 是否实际启用 |
| 自定义业务步骤 | tracer.Start 返回的新 context | 下游收到新 context，结束时关闭对应 Span |
| 跨服务调用 | 由已配置的传播器与出站/入站插桩传递 | 两端是否保留同一 Trace 的关联，而非只写一条同名日志 |

排查缺链时逐项核对 SDK 初始化、第三方依赖覆盖、ctx 传递、业务 Span、采样、导出与关闭。错误事件记录和 Span 错误状态也要分别处理，不能假定记录异常就自动改变状态。教学例子中“读取 Trace”没有 Span，可能是根本没插业务边界，也可能是上下文或采集链路缺口；这些都只是待验证假设，原问未给真实断链位置时，不能反推作者遇到的原因。

## Agent 服务监控专项

### LLM 调用追踪

下面的 Node.js 片段假定已初始化追踪、上面的指标和日志，提供了 Anthropic 客户端 `anthropic` 与可用的 `model`，且埋点本身不抛错。这里关闭 SDK 自动重试，只把正常结束且含非空文本的回复计为成功。按 [Messages API](https://platform.claude.com/docs/en/api/messages/create) 读内容块和[停止原因](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons)。工具请求是合法响应，仍需交给工具循环处理。这里与空结果、截断回复一样，都没拿到最终文本。耗时按一次调用记一次，输入 token 中的[缓存用量](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)也要计入。

```ts
import { trace, SpanStatusCode } from '@opentelemetry/api';
import Anthropic from '@anthropic-ai/sdk';

const tracer = trace.getTracer('agent-service');
async function callLLM(messages: Anthropic.MessageParam[]): Promise<string> {
  return tracer.startActiveSpan('llm.call', async (span) => {
    const start = performance.now();
    let status = 'error';
    let durationMs: number | undefined;
    try {
      const r = await anthropic.messages.create(
        { model, messages, max_tokens: 512 }, { maxRetries: 0 });
      durationMs = performance.now() - start;
      const u = r.usage;
      const promptTokens = u.input_tokens + (u.cache_read_input_tokens ?? 0)
        + (u.cache_creation_input_tokens ?? 0);
      const completionTokens = u.output_tokens;
      llmTokensTotal.inc({ model, type: 'prompt' }, promptTokens);
      llmTokensTotal.inc({ model, type: 'completion' }, completionTokens);

      const text = r.content.map(b => b.type === 'text' ? b.text : '').join('');
      if (r.stop_reason !== 'end_turn' || !text.trim()) {
        throw new Error('No complete text');
      }
      status = 'success';
      const { traceId, spanId } = span.spanContext();
      logger.info({ traceId, spanId, model, durationMs, promptTokens,
        completionTokens }, 'LLM call completed');
      return text;
    } catch (err) {
      status = err instanceof Anthropic.APIConnectionTimeoutError ? 'timeout'
        : err instanceof Anthropic.APIError && err.status === 429 ? 'rate_limited' : 'error';
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      durationMs ??= performance.now() - start;
      span.setAttributes({ 'llm.model': model, 'llm.status': status });
      llmCallDuration.observe({ model, status }, durationMs / 1000);
      span.end();
    }
  });
}
```

### Prompt/Completion 日志的 PII 脱敏

用户的对话内容可能包含姓名、手机号、地址等敏感信息（PII）。生产环境应遵循最小必要原则：

- **默认不记录** prompt/completion 内容。改日志级别不会自动获得读取或保存原文的授权。
- 只保留必要字段。异常消息、原始 URL 和请求头也可能包含敏感内容，不能靠事后正则保证清除。见 [OWASP 日志指南](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude)。
- 日志存储需与业务数据隔离，设置独立访问权限和短保留期

### 告警规则：LLM API 超时/限流

先按最近秩手算 P95。同一模型下，实例甲 19 次成功都耗时 1 秒，乙 1 次成功耗时 9 秒。各自 P95 取平均是 5 秒。把 20 次合起来从小到大排，取第 `ceil(0.95 × 20) = 19` 项，得到 1 秒。下面用经典直方图，先对相同桶边界的各实例分别取速率，按 `le` 和模型合并后再估算分位数，桶内插值可能与最近秩不同。错误占比要先把 `status` 聚合掉，避免错误序列除以自身。见[Prometheus 函数](https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile)与[向量匹配规则](https://prometheus.io/docs/prometheus/latest/querying/operators/#vector-matching)。阈值仅作示例。

```yaml
# prometheus-alert-rules.yml
groups:
  - name: agent-alerts
    rules:
      - alert: LLMHighLatency
        expr: |
          histogram_quantile(0.95,
            sum by (le, model) (rate(llm_call_duration_seconds_bucket{status="success"}[5m]))
          ) > 10
        for: 3m
        labels:
          severity: warning
        annotations:
          summary: "该模型成功调用的 5 分钟 P95 估计值持续 3 分钟超过 10 秒"

      - alert: LLMRateLimited
        expr: |
          sum by (model) (rate(llm_call_duration_seconds_count{status="rate_limited"}[5m])) > 0.5
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "该模型近 5 分钟的 429 平均速率持续 1 分钟超过 0.5 次/秒"

      - alert: AgentToolCallErrorRate
        expr: |
          sum by (tool) (rate(agent_tool_call_total{status="error"}[5m]))
          / sum by (tool) (rate(agent_tool_call_total[5m])) > 0.1
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "工具调用错误率 > 10%"
```

## 工作流告警：从关键词转向有业务口径的指标

“任务失败已经通知业务方，为什么还要监控？”要先区分两种责任：任务结果通知回答某次执行的结果，运维告警回答是否存在需要负责人处置的持续异常，例如终态失败率升高、积压超限或长时间没有成功运行。通知已发出，不证明通知已送达、平台整体健康或故障已经有人负责。[Prometheus 告警实践](https://prometheus.io/docs/practices/alerting/)建议关注用户可见症状，并让告警指向可操作的诊断入口。

下面是通用设计思路，不能据此还原某位作者实习中的实际改造原因或收益。日志关键词规则可能在缺少业务埋点时快速上线，但自由文本变化、重试中间态、同一异常的多行堆栈和采集遗漏都会影响口径；结构化日志也能生成可靠指标，关键是稳定的事件协议，而不是简单宣称“日志不可靠、指标一定可靠”。

先定义什么是一条工作流、一次尝试和最终失败，再选择指标：

| 观察对象 | 教学示例 | 口径与用途 |
| --- | --- | --- |
| 终态 | `workflow_completed_total{workflow_type,outcome}` | 每次逻辑执行只在最终结束时计一次；成功、失败、取消如何分类须约定 |
| 执行尝试 | `workflow_attempts_total{workflow_type,result,error_class}` | 记录每次尝试和重试；不能直接当终态失败率 |
| 耗时与进度 | 完成耗时直方图、运行中数量、队列最老任务年龄 | 分开等待与执行；终态计数发现不了永久卡住的任务 |
| 观测链路 | 抓取成功、数据新鲜度、采集/通知失败 | 区分“没有失败”与“根本没有采到数据” |

`workflow_type`、`outcome`、`error_class` 使用受控集合。按需在获准的日志或 Trace 里保留低敏的运行编号和错误类别。每个标签组合都创建时间序列，需测量基数与保留成本，见 [Prometheus 插桩指南](https://prometheus.io/docs/practices/instrumentation/#do-not-overuse-labels)。进程可能在报告前退出，重试也可能重复报告；单次逻辑执行的精确计数需要终态存储、事件去重或对账，不能仅靠本地 Counter 承诺恰好一次。

例如第一次尝试超时、第二次成功，应有两次尝试和一次成功终态，不能产生一条最终失败。候选失败原因包括输入或权限校验、依赖超时、资源不足、Worker 退出以及状态持久化错误；这只是排查分类，实际失败必须由对应状态、日志与依赖证据确认。迁移时用同一批执行对照旧规则、终态记录和新指标，检查漏计、重复、取消、重试恢复、卡住及采集断链，再决定告警窗口和阈值。

## 告警归属率与降噪：先定义分母，再看通知量

“告警归属率”不是跨团队统一的标准指标。面试中先澄清它指规则是否有 owner、告警能否正确路由，还是事件是否被正确团队接手。一种可审计的**自定义口径**是：在固定窗口中，去重后的应处置事件里，按约定时限由正确责任团队确认接手的事件数，除以全部应处置事件数。无 owner、错误路由、无人接手的事件仍留在分母；零事件时报告不适用，不能写成 100%。仅配置了 owner 标签，也不等于正确接手或问题已经解决。

归属依赖服务/工作流目录、有效值班表和升级路径。告警应附影响、环境、规则、诊断链接与运行手册；按受控的服务、团队、严重级别路由，无匹配项进入明确兜底队列。归属率之外，同时观察误路由、接手时长、可操作比例及事故漏报，避免通过删掉难归属的告警美化数字。

降噪先减少没有处置价值的规则，再减少同一事故的重复通知：按用户影响与持续窗口触发，将已自动恢复的中间错误留作统计；同类事件分组，已知上游故障触发时抑制对应下游通知，维护静默设置范围和到期时间。[Alertmanager 官方文档](https://prometheus.io/docs/alerting/latest/alertmanager/)区分去重、分组、路由、抑制与静默：它们主要改变通知行为，不代表故障已消失。每次规则调整都回放历史事件并观察漏报与接手情况，不能只以通知总量下降证明效果。

## 用 grep 统计日志：匹配行数与错误事件数不同

对一个已确定的普通文本日志文件，若问题是“包含小写字面量 `error` 的行有多少”，可以直接写：

```bash
grep -Fc -- 'error' app.log
```

`-F` 按固定字符串匹配，`-c` 统计匹配的行；默认区分大小写。同一行出现两次 `error` 仍只计一行，`errors` 或 `errorCode` 中的子串也会命中，`ERROR` 则不会。若明确要忽略大小写，可使用 `grep -Fic -- 'error' app.log`。这些选项的语义见 [GNU grep 的模式、匹配与输出控制](https://www.gnu.org/software/grep/manual/grep.html#Command_002dline-Options)。

例如四行分别为 `error error`、`ERROR`、`errorCode=1`、`ok`，第一条命令输出 `2`，忽略大小写后输出 `3`。这是文本检索口径；若要统计日志级别为 ERROR 的记录，应按实际格式解析 level 字段。`-w` 只增加单词边界条件，仍不能证明命中的是日志级别；一个异常还可能有多行堆栈，行数不等于错误事件数。

文件不存在或读取失败也不能当成“零错误”。GNU grep 在没有匹配行时输出计数 `0`，但退出状态为 `1`；通常匹配成功为 `0`、错误为 `2`，其他实现的错误码需核对。脚本应分别处理无匹配与执行失败，不宜用一条笼统的成功兜底吞掉读取错误。[GNU grep 退出状态](https://www.gnu.org/software/grep/manual/grep.html#Exit-Status)

## 日志分析编程题：先确定输入与统计口径

被要求“实现日志分析系统，计算关键指标”时，先问清日志格式、统计对象、时间窗口、错误判据与输出要求。原问没有给出的字段和数据规模不能自行补成题设。下面使用**自行定义的教学输入**说明实现思路，不是某道原题的完整还原。

假设每条合法 JSON 记录代表一次请求的最终结果，含事件时间、规范化路由、结果状态和毫秒耗时，且同一次请求只出现一条最终记录。先逐行解析并校验必需字段，把格式错误、时间无效或负耗时的记录单独计入输入质量报告；不能把解析失败吞掉后宣布业务“零错误”。若实际日志包含开始、重试和结束等多类事件，应先选择请求终态，区分一次业务请求与多次调用尝试；只有来源提供了可靠事件标识时，才据它去重，不能按相同正文删除可能真实重复发生的请求。

时间窗口也要成为明确的输入约定。例如采用 UTC 事件时间的半开区间 `[t, t + 60s)`，边界上的事件进入下一个窗口；日志迟到时，是补算、修订还是另行报告，需要明确策略。[OpenTelemetry 日志数据模型](https://opentelemetry.io/docs/specs/otel/logs/data-model/)区分事件发生的 `Timestamp` 与采集系统看到事件的 `ObservedTimestamp`，两者不能在未说明时混用。日志级别也须按来源格式映射；文本含有 `error` 不足以证明这次请求失败。

对某一路由的一个完整 60 秒窗口，假设有三条合法终态记录，耗时分别为 100、200、300 ms，其中一条失败。按“全部请求，含失败请求”统计耗时，可以手算出下列验收结果：

| 输出 | 本例结果 | 必须保留的约定 |
| --- | --- | --- |
| 请求数 | 3 | 每条记录确实对应一个请求终态 |
| 请求速率 | 3 / 60 = 0.05 次/秒 | 分母是窗口宽度，不是首末日志的时间差 |
| 请求错误率 | 1 / 3 | 失败状态的定义与分母使用同一请求集合 |
| 平均耗时 | (100 + 200 + 300) / 3 = 200 ms | 聚合时保留耗时总和与样本数 |
| P95 | 300 ms | 本例采用最近秩：排序后取第 `ceil(0.95 × n)` 项 |

空窗口的请求数和速率可以为零，但错误率与平均耗时的分母为零，应输出未定义状态或缺失值，并在接口中说明。不同分位数算法可能产生不同的小样本结果；测试必须固定算法。跨窗口或实例聚合时，平均值用总耗时除以总请求数，不能简单平均各组均值；各组 P95 也不能再取平均当作总体 P95。[Prometheus 的直方图与摘要指南](https://prometheus.io/docs/practices/histograms/)解释了分布聚合与预计算分位数的差别。

最小验收用例应覆盖乱序输入、窗口边界、空窗口、坏行、缺字段、重复终态与重试事件。数据量小且要求精确分位数时可以保留窗口样本后排序；大流量持续输入时再按精度要求选择有界窗口、直方图或摘要，并说明内存、迟到数据和近似误差。先证明统计口径正确，再讨论如何并行和提速。

## 没有错误日志时怎样继续定位

没有找到错误日志，只能说明当前查询没有观察到事件。日志级别、采样、关联标识、采集链路和业务埋点都可能存在缺口；某些业务错误也不会抛异常。先核对用户实际看到的失败，再判断是服务没有执行、执行结果错误，还是观测数据没有到达。[Google SRE 的监控章节](https://sre.google/sre-book/monitoring-distributed-systems/)区分用户视角的黑盒检测与系统内部白盒信号，两者可以相互校验。

例如用户反馈“收藏成功后列表里没有笔记”，HTTP 200 与一条“请求完成”日志都不足以证明业务正确。用一个获准的代表请求沿写入确认、收藏关系、查询权限、缓存和索引逐段核对；同时查看错误率、尾延迟、队列积压、连接池与资源饱和度。请求未进入应用、数据库已提交但响应丢失、读取仍用旧版本，会留下不同的独立证据。

把异常开始时间与发布、配置、数据和依赖变化放在同一时间线上，用 `traceId`、业务操作 ID 和版本关联具体样本。若已有信号不足，可在受控范围补充边界事件、使用采样剖析或用脱敏输入复现；不要仅凭时间接近宣布某次发布就是根因，也不要为了补日志长期记录完整敏感上下文。新增埋点应回答一个可验证的问题，例如“写入是否已经确认、列表使用哪个版本”，而不是把所有函数都打印一遍。

## 经授权的容器只读排查

先确认具体运行时、目标容器和已有查看权限；下面仅以 Docker 为教学例，未连接真实容器执行。沿异常时间线先收集有限日志、状态字段和一次资源快照，避免把整份配置、环境变量或无关容器信息导出：

```bash
docker logs --since 10m --tail 200 --timestamps CONTAINER
docker inspect --type container \
  --format 'status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' \
  CONTAINER
docker stats --no-stream CONTAINER
```

`10m` 和 `200` 只是教学窗口，应按故障时间调整；日志是否可读取决于实际采集和日志驱动，没看到日志不证明没有故障。不加 `--details`，也不输出完整 inspect JSON 或 `Config.Env`；额外日志属性可能含环境变量与标签。[Docker logs](https://docs.docker.com/reference/cli/docker/container/logs/)、[Docker inspect 的选字段格式](https://docs.docker.com/reference/cli/docker/inspect/)

需要时同样只选择 `.State.StartedAt` / `.State.FinishedAt`，将启动/退出时间与发布、请求和宿主事件对齐；`OOMKilled` 与退出码是调查线索，不能仅凭退出码 137 认定 OOM 或根因。一次 stats 只提供一次资源观测，不能证明历史峰值或内存泄漏；Linux CLI 的内存显示还会扣除特定缓存，不能与不同口径的监控值直接比较。[Docker stats 的快照与统计口径](https://docs.docker.com/reference/cli/docker/container/stats/)

已有观察不足时再评估是否需要进入容器。`docker exec` 会在运行中的容器内启动新进程，查看权限不自动包含执行授权；取得相应授权后也应选明确不改状态、范围受限的检查，镜像中还可能没有 shell 或诊断程序。不要顺手安装工具、重启或改配置，并如实区分自己实际做过的操作和仅了解的方法。[Docker exec 的执行与运行状态前提](https://docs.docker.com/reference/cli/docker/container/exec/)

## Agent 请求完整可观测性链路

```mermaid
sequenceDiagram
    participant U as 用户
    participant G as API Gateway
    participant A as Agent Service
    participant L as LLM API
    participant T as Tool Service

    U->>G: POST /chat (生成 TraceID)
    G->>A: 转发请求（携带 traceparent header）

    Note over A: Span: parse-intent<br/>日志: INFO request received

    A->>L: LLM Call #1
    Note over A,L: Span: llm-call-1<br/>指标: llm_call_duration++<br/>指标: llm_tokens_total++

    L-->>A: 返回 tool_use

    A->>T: 调用工具（search_web）
    Note over A,T: Span: tool-call<br/>指标: agent_tool_call_total++

    T-->>A: 工具结果

    A->>L: LLM Call #2（含工具结果）
    L-->>A: 最终回复

    A-->>G: 响应（含 X-Trace-Id header）
    G-->>U: 返回结果

    Note over A: 日志: INFO session completed<br/>traceId/spanId 可关联全链路
```

图中的 `++` 只示意此处发生指标记录，不是具体 API。按上文代码，LLM 耗时应转换为秒后用直方图 `observe(durationMs / 1000)` 记录，token 计数应按实际 token 数量 `inc(count)`；工具调用次数才按每次调用增加 1。

## 阿里云 SLS 集成

下面用阿里云 Simple Log Service（SLS）举例。写入能力要结合[项目与分片配额](https://www.alibabacloud.com/help/en/sls/basic-resources)、峰值和实测判断。例如业务每天写 100 GB，光靠这个日总量推不出高峰时需要多少分片。应用若要直接使用 Node.js SDK，可单独安装下列包。如果只由采集器读取日志文件，应用无需为这一步安装 SDK。

```bash
# 安装阿里云日志 SDK
npm install @alicloud/sls20201230
```

```ts
// 注释内是 Kubernetes 的 AliyunPipelineConfig 系列资源 YAML 片段。
/*
spec:
  project:
    name: my-project
  config:
    inputs:
      - Type: input_file
        FilePaths:
          - /var/log/app/*.log
    processors:
      - Type: processor_parse_json_native
        SourceKey: content
        KeepingSourceWhenParseSucceed: false
        KeepingSourceWhenParseFail: false
    flushers:
      - Type: flusher_sls
        Logstore: agent-service-logs
        Region: cn-hangzhou
        Endpoint: cn-hangzhou-intranet.log.aliyuncs.com
        TelemetryType: logs
*/
```

这里假设采集器能读到每行一个 JSON 对象的文件。`stdout` 采集需要另配对应输入。这里关闭了解析失败时的原文保留，需另查解析失败计数。部署时还需选定资源类型、机器范围、目标库、授权和可达端点，见 [AliyunPipelineConfig 示例](https://www.alibabacloud.com/help/en/sls/recommend-use-aliyunpipelineconfig-to-manage-collection-configurations)和[标准 JSON 解析参数](https://help.aliyun.com/zh/sls/collect-text-logs-of-self-built-k8s-clusters-deploy-logtail-in-daemonset-mode-2)。

假设 `durationMs` 已按数值建索引，`model`、`msg` 可用于分析。下面按日志时间 `__time__` 分钟分组，只估算已入库的 `LLM call completed` 日志的 [P99](https://help.aliyun.com/zh/sls/approximate-functions)。若慢请求被优先保留，样本比例就变了，不能拿这个结果代表全量调用。

```sql
* | SELECT approx_percentile(durationMs, 0.99) AS p99_ms,
           model,
           date_trunc('minute', __time__) AS ts
  WHERE msg = 'LLM call completed'
  GROUP BY model, ts
  ORDER BY ts DESC
```

## 日志采样策略

是否采样应根据事件量、单条体积、采集开销、保留期和预算测量决定，不能用一个通用 QPS 门槛判断。采样同时影响发现和追溯能力；错误、慢请求和必须留存的审计事件应按各自目的设计保留策略。下面比例仅为候选示例：

| 策略 | 适用场景 | 做法 |
|---|---|---|
| 头部采样（Head-based） | 流量均匀 | 请求入口按比例（如 10%）决定是否采样 |
| 尾部采样（Tail-based） | 需要利用链路中的错误或延迟信息 | 收集同一 trace 的 Span，在有界等待后按已收到的信息决定保留；需规划缓存容量与迟到数据处理 |
| 按错误或延迟设置保留优先级 | 需要重点追溯异常请求 | 可将错误/慢请求设为优先保留，正常请求按比例抽取；阈值与比例依据实际流量制定 |

```ts
// 单次请求结束时的示例判定谓词；不含 trace 聚合、缓存或导出
function shouldSample(statusCode: number, durationMs: number): boolean {
  if (statusCode >= 500 || durationMs > 5000) return true; // 示例：优先保留
  return Math.random() < 0.05; // 示例比例；不是所有请求的通用配置
}
```

这个函数只表达单次请求的策略条件，不能独立实现分布式 trace 的尾部采样。以 OpenTelemetry Collector 的 Tail Sampling Processor 为例，同一 trace 的 Span 需汇聚到同一实例，并配置等待窗口和内存容量；数据迟到、容量不足或导出失败仍可能留下缺口。更早已被头部采样丢弃的数据不会被这一步补回，策略中的“全保留”也不等于端到端零丢失。[OpenTelemetry 采样概念](https://opentelemetry.io/docs/concepts/sampling/)、[Tail Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md) 分别说明了决策位置与有状态收集要求。

## 常见误区 / 最佳实践 / 面试要点

**常见误区**

- **没有 requestId/traceId**：多条日志无法串联，排查时只能靠时间范围猜测，在多步 Agent 链路中尤为致命
- **记录用户敏感对话**：直接记录 prompt/completion 可能暴露敏感内容；应按授权用途、访问控制和保留期限处理，采用脱敏或默认不记录的策略
- **只看平均延迟**：只看均值会掩盖长尾，应同时检查分位分布和失败样本；P99 与均值的关系取决于实际分布，不能套用固定倍数
- **日志级别滥用**：全部用 `info` 导致关键 `error` 淹没在噪音中，或全部用 `debug` 导致生产成本爆炸

**最佳实践**

- 在入口生成或按信任边界接收追踪上下文。进程内可通过 AsyncLocalStorage 传递，跨服务要显式传播。
- 按会话统计用量时，选用获准的低敏关联标识，限定访问范围和保留时间。
- LLM 调用单独设置超时（如 60s），并区分 `timeout` 和 `rate_limited` 错误分别告警

**面试要点**

- **Logging / Metrics / Tracing 的区别**：三者互补，指标告警定位问题域，追踪定位调用链，日志提供详细上下文
- **为什么用结构化日志**：稳定字段便于配置解析、索引和聚合，减少从自由文本提取含义的歧义
- **RED 方法**：Rate、Errors、Duration 是服务监控的常用起点。
- **OpenTelemetry 的价值**：统一埋点语义后，可以按后端支持的协议配置导出器，并核对实际收到的信号。
- **Agent 服务的监控重点**：LLM 调用延迟及其分布（在实际链路测量）、token 消耗（直接影响成本）、工具调用成功率、多轮会话中的错误传播

## 练一练

### 高频考点题 1：三大支柱

指标告警触发后，已知这次慢请求的 TraceID 且追踪已留存，想看它在哪一步耗时，最直接的是？

- A. 再加一个指标
- B. 重启服务看问题是否消失
- C. 翻纯文本日志，一行行人工搜索关键字
- D. 通过 TraceID 跳到追踪链路

**答案：D。** 指标负责发现问题，追踪负责定位链路，日志提供细节，三者互补。

### 高频考点题 2：RED 方法

RED 方法指的是哪三个指标？

- A. 请求速率、错误、耗时
- B. 读、执行、删除
- C. 内存、磁盘、网络带宽的使用率
- D. 重试、事件、依赖

**答案：A。** Rate、Errors、Duration，是服务级指标的常用起点。

### 高频考点题 3：生产日志级别

生产环境的日志级别通常怎么设置？

- A. 一直开 debug，信息越多越好
- B. 默认 info，排查时临时开 debug
- C. 只开 error，其他级别全部关闭
- D. 不统一设置，交给各个模块自己决定输出什么级别

**答案：B。** 长期开 debug 会带来成本和敏感信息风险。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节大模型应用秋招一面：日志盲区、框架选择与 BFS](../../../interview/bytedance/base/bytedance-base-71.md)
- [阿里云 Agent Infra 一面：SGX、吞吐与日志写入](../../../interview/alibaba/ai/alibaba-ai-8.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [VAST 后端一面：可观测性、AI Coding 与节点调度](../../../interview/vast/ai/vast-ai-1.md)
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [MiniMax 平台研发二面：可观测性、节点权限与训练排障](../../../interview/minimax/ai/minimax-ai-2.md)
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
- [字节 Agent 暑期实习一面：摘要、工具预算与链表](../../../interview/bytedance/base/bytedance-base-27.md)
- [字节飞书 AI 应用一面：Runtime、评测与后端基础](../../../interview/bytedance/base/bytedance-base-24.md)
- [拼多多提前批一面：Agent 超时、消息可靠性与线上排障](../../../interview/pinduoduo/ai/pinduoduo-ai-2.md)
- [百度后端一面：延迟诊断、工具恢复与滑动窗口](../../../interview/baidu/ai/baidu-ai-10.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [阿里 AI 应用开发二面：项目验证、多智能体与记忆治理](../../../interview/alibaba/ai/alibaba-ai-36.md)
- [腾讯后端多轮复盘：热 Key、缓存一致性与库存](../../../interview/tencent/base/tencent-base-2.md)
- [快手商业化 Java 实习一二面：缓存、JVM 与 AI Coding](../../../interview/kuaishou/ai/kuaishou-ai-25.md)
<!-- interview-source-history:end -->

## 参考资料

- [Prometheus：告警实践与监控系统自身监控](https://prometheus.io/docs/practices/alerting/)
- [Prometheus：插桩、标签基数与指标类型](https://prometheus.io/docs/practices/instrumentation/)
- [Alertmanager：分组、路由、抑制与静默](https://prometheus.io/docs/alerting/latest/alertmanager/)

- [GNU grep：选项、匹配行计数与退出状态](https://www.gnu.org/software/grep/manual/grep.html)
- [Docker CLI: logs and bounded output](https://docs.docker.com/reference/cli/docker/container/logs/)
- [Docker CLI: inspect and format](https://docs.docker.com/reference/cli/docker/inspect/)
- [Docker CLI: one-shot stats and memory accounting](https://docs.docker.com/reference/cli/docker/container/stats/)
- [Docker CLI: exec starts an executable in a running container](https://docs.docker.com/reference/cli/docker/container/exec/)
- [OpenTelemetry signals](https://opentelemetry.io/docs/concepts/signals/)
- [OpenTelemetry：日志数据模型与时间、级别字段](https://opentelemetry.io/docs/specs/otel/logs/data-model/)
- [Prometheus：直方图、摘要与分位数聚合](https://prometheus.io/docs/practices/histograms/)
- [OpenTelemetry：采样概念](https://opentelemetry.io/docs/concepts/sampling/)
- [OpenTelemetry Collector：Tail Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md)
- [OpenTelemetry semantic conventions](https://opentelemetry.io/docs/specs/semconv/)
- [OpenTelemetry JS：升级到 2.x](https://github.com/open-telemetry/opentelemetry-js/blob/main/doc/upgrade-to-2.x.md)
- [Prometheus：histogram_quantile](https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile)
- [Prometheus：Vector matching](https://prometheus.io/docs/prometheus/latest/querying/operators/#vector-matching)
- [Pino API：日志级别、格式器与 timestamp](https://github.com/pinojs/pino/blob/main/docs/api.md)
- [Google SRE：Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)

- [OpenTelemetry Go：Using instrumentation libraries](https://opentelemetry.io/docs/languages/go/libraries/)
- [OpenTelemetry Go：Manual instrumentation](https://opentelemetry.io/docs/languages/go/instrumentation/)
