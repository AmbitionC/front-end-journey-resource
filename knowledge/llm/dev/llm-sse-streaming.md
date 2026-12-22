「大模型的回答为什么能一个字一个字地出来」「SSE 和 WebSocket 有什么区别」是 AI 应用岗和前端岗的高频题。追问通常落在：为什么聊天用 fetch 而不用 EventSource、数据被切成半截怎么办、怎么中途停止生成。

> **30 秒答法**：用 SSE。服务端在一个 HTTP 响应里不断写 `data: ...` 加空行这样的事件，模型每生成一段就推一段，前端边收边渲染。聊天要用 POST 带请求体和鉴权头，原生 EventSource 只支持 GET，所以一般用 `fetch` 读 `response.body` 这个流，自己按空行切事件。网络给的数据块边界是随机的，可能把一个中文字或一个事件切成两半，所以要用 TextDecoder 流式解码、攒到缓冲区里，遇到空行才算一个完整事件。用户点停止就调用 AbortController 的 `abort()`，服务端也要跟着停掉模型调用。SSE 是单向推送，真正需要双向高频通信时才用 WebSocket。

## SSE 解决什么问题

大模型生成通常需要数秒甚至更久。如果等完整结果生成后再返回，用户会面对一段无反馈的空白。SSE（Server-Sent Events）允许服务端在一个 HTTP 响应中持续发送文本事件，前端收到增量后立即更新界面。

它适合“请求一次、服务端持续向客户端推送”的场景，例如聊天回答、任务进度和日志。它不是双向协议：如果客户端和服务端都需要高频主动发送消息，WebSocket 往往更合适。

![网络收到的三个 chunk 边界是随机的：第一个 chunk 在“好”字的 UTF-8 字节中间断开，第二个 chunk 才补齐并结束事件 1，又带上事件 2 的开头；解析器先做 UTF-8 增量解码、追加到缓冲区，遇到空行才切出事件，最后交给界面的是完整的三个事件](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-sse-chunk-vs-event-boundaries-anim.dark.png)
*图：看第一行：chunk 1 停在“好”字 3 个字节中的前 2 个上，解析器要先增量解码、拼进缓冲区，遇到空行才交出完整事件。*

## 一、先理解协议帧

SSE 响应的媒体类型是 `text/event-stream`，编码固定为 UTF-8。一个事件由若干字段行组成，并由**空行**结束：

```text
event: delta
id: 42
data: {"text":"你好"}

event: done
data: {"usage":{"output_tokens":12}}

```

四个常用字段：

- `data`：事件内容；多个 `data` 行会用换行符拼接。
- `event`：事件类型；省略或值为空时默认为 `message`。
- `id`：事件 ID；原生 `EventSource` 保留最后合法值供续传使用，服务端仍须提供对应的回放能力。
- `retry`：纯 ASCII 数字表示的重连等待毫秒数；原生 `EventSource` 处理它，后文的 `fetch` 示例不实现重连调度。

以 `:` 开头的行是注释，常用作心跳。字段名区分大小写，未知字段会被忽略。行尾可能是 `LF`、`CRLF` 或 `CR`，健壮解析器不能只假设一种形式。

## 二、EventSource 与 fetch 流不是一回事

浏览器原生 `EventSource` 使用简单，具备自动重连与 `Last-Event-ID` 语义，适合可用 GET 表达的订阅：

```ts
const source = new EventSource("/api/jobs/123/events");

source.addEventListener("progress", (event) => {
  const payload = JSON.parse((event as MessageEvent).data);
  console.log(payload.percent);
});

source.addEventListener("done", () => source.close());
```

但聊天请求通常需要 POST JSON、鉴权头和 `AbortController`。原生 `EventSource` 构造器不提供任意请求体或自定义请求头，因此更常见的做法是 `fetch()` 发起 POST，再读取 `response.body`。

选择原则：

| 场景 | 推荐 |
|---|---|
| GET 订阅、希望浏览器自动重连 | `EventSource` |
| POST 聊天、需要自定义头和请求体 | `fetch` + `ReadableStream` |
| 真正双向实时通信 | WebSocket |

## 三、服务端：定义自己的稳定事件协议

不要把某家模型提供方的原始事件直接透传给前端。BFF 应将不同提供方事件统一为业务协议，例如：

```ts
type ChatEvent =
  | { type: "start"; requestId: string }
  | { type: "delta"; text: string }
  | { type: "tool"; name: string; status: "running" | "done" }
  | { type: "done"; usage?: { input: number; output: number } }
  | { type: "error"; code: string; retryable: boolean };

function encodeSSE(event: ChatEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}
```

以 Web 标准 `ReadableStream` 为例：

```ts
export async function POST(request: Request) {
  const body = await request.json();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const requestId = crypto.randomUUID();
      controller.enqueue(encoder.encode(encodeSSE({ type: "start", requestId })));

      try {
        for await (const text of generateModelDeltas(body, request.signal)) {
          controller.enqueue(encoder.encode(encodeSSE({ type: "delta", text })));
        }
        controller.enqueue(encoder.encode(encodeSSE({ type: "done" })));
      } catch (error) {
        if (!request.signal.aborted) {
          controller.enqueue(encoder.encode(encodeSSE({
            type: "error", code: "MODEL_STREAM_FAILED", retryable: true,
          })));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      // 不要手动写 Connection 头：HTTP/2 禁止这个连接级首部，HTTP/1.1 默认就是长连接
    },
  });
}
```

真实实现还要在客户端断开时取消上游模型请求，并避免继续向已关闭的 controller 写入。部署在 Nginx 等代理后时，还要确认响应未被代理聚合；`X-Accel-Buffering: no` 是 Nginx 专用提示，不是 SSE 标准的一部分。

## 四、前端：跨 chunk 增量解析

这是最容易写错的地方：一次 `reader.read()` 得到的是网络字节块，不是完整 SSE 事件。一个 UTF-8 字符、字段行甚至空行都可能被拆到两个 chunk 中；一个 chunk 也可能包含多个事件。

因此先增量解码，再跨 chunk 保留当前行，逐行处理字段，读到空行才派发。`CRLF` 算一个行尾，单独的 `CR` 或 `LF` 也算行尾；不能只寻找 `\n\n`、`\r\r`、`\r\n\r\n` 三种整帧分隔串，因为相邻两行可以使用不同的结束符。

下面是已经建立的 `fetch` 响应的教学解析器，返回普通 `{ event, data, id }` 对象。它保留同一连接内最后的合法 `id`，但不是完整 `EventSource` 客户端。

```ts
type ParsedEvent = { event: string; data: string; id: string };

async function consumeSSE(response: Response, onEvent: (e: ParsedEvent) => void) {
  if (!response.ok || !response.body) throw new Error("HTTP " + response.status);

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let line = "";
  let afterCR = false;
  let eventType = "";
  let lastEventId = "";
  const data: string[] = [];

  function processLine(current: string) {
    if (current === "") {
      const parsed = data.length
        ? { event: eventType || "message", data: data.join("\n"), id: lastEventId }
        : null;
      data.length = 0;
      eventType = "";
      if (parsed) onEvent(parsed);
      return;
    }
    if (current.startsWith(":")) return;

    const colon = current.indexOf(":");
    const field = colon === -1 ? current : current.slice(0, colon);
    let value = colon === -1 ? "" : current.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);

    if (field === "data") data.push(value);
    else if (field === "event") eventType = value;
    else if (field === "id" && !value.includes("\0")) lastEventId = value;
    // 本例忽略 retry；不会据此启动重连。
  }

  function feed(text: string) {
    for (const char of text) {
      if (afterCR) {
        afterCR = false;
        if (char === "\n") continue; // 跨 chunk 的 CRLF 也只算一个行尾。
      }
      if (char === "\r" || char === "\n") {
        const current = line;
        line = "";
        afterCR = char === "\r";
        processLine(current);
      } else {
        line += char;
      }
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      feed(decoder.decode(value, { stream: true }));
    }
    feed(decoder.decode());
    // EOF 不补空行；未以空行结束的 line/data/eventType 就此丢弃。
  } finally {
    reader.releaseLock();
  }
}
```

本例按 [WHATWG 的逐行解释规则](https://html.spec.whatwg.org/multipage/server-sent-events.html#event-stream-interpretation)区分以下情况：

| 输入或状态 | 本例的合同 |
|---|---|
| 多条 `data` 行 | 用一个 `\n` 连接；`data:` 或无冒号的 `data` 仍会产生一条内容为空的事件，完全没有 `data` 的块则不派发 |
| `event:` 为空或省略 | 派发类型为 `message`；每次空行都清空本块的类型，即使该块没有数据 |
| `id` | 跨事件保留最后合法值；空值清空它，含 NUL 的值被忽略；结果中的 `id` 是本连接当前值，不保证业务已消费或已保存 |
| `retry` 和其他未知字段 | 本例忽略；不设置重连定时器，也不自动发送 `Last-Event-ID` |
| UTF-8 与行尾 | 使用同一个增量 `TextDecoder`；忽略一个流首 BOM，保留跨块字符及 CRLF 状态，支持混合 LF/CRLF/CR |
| EOF | 不把 EOF 当作额外空行，丢弃未结束事件；若空行已由末尾的 CR 完成，则当时已经派发 |

字段按第一个冒号分割，只移除值开头的一个 ASCII 空格，不会顺手 `trim()` 掉其他空白。SSE 的 `data` 可以是空串或普通文本；后面的聊天示例要求 BFF 另行约定每条数据都是完整 JSON，不能把这个业务约定推广到任意 SSE 服务。

调用方还须校验响应媒体类型，并为行长、事件大小、总时长和应用错误设置边界。本例在结束或抛错后释放 reader 锁；这不等于取消网络请求或上游模型，取消仍须通过调用方的 `AbortController` 传递。重连、服务端回放、请求幂等以及浏览器事件任务调度等完整生命周期也不在此函数内。

不能在每个 chunk 上直接 `split("\n")` 后解析；那会在弱网、中文多字节字符或代理重新分块时随机失败。

## 五、聊天调用与取消

```ts
const controller = new AbortController();

const response = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "解释事件循环" }),
  signal: controller.signal,
});

await consumeSSE(response, (event) => {
  const payload = JSON.parse(event.data);
  if (event.event === "delta") appendText(payload.text);
  if (event.event === "error") showError(payload.code);
});

// 用户点击停止
controller.abort();
```

UI 不宜每收到一个 token 就触发一次完整渲染。可以先累计文本，再通过 `requestAnimationFrame` 或 16～50ms 的小窗口批量刷新。这样既保留流式体感，又避免大量布局和 Markdown 解析。

## 六、重连、幂等与错误语义

流在中途断开时，客户端不知道上游是否已经产生费用或执行工具。因此“自动重试整个 POST”可能造成重复回答或重复副作用。

可靠方案包括：

- 每次请求生成稳定的幂等键，服务端保存执行状态。
- 每个业务事件带递增 `id`，服务端保留短期事件日志。
- 重连时携带最后确认的事件 ID，只补发后续事件。
- 只对明确可重试的读取操作自动重试；写操作由用户确认。
- 区分 HTTP 建连失败、流内 `error` 事件、用户取消与正常 `done`。

如果不实现续传，就应明确告诉用户“连接已中断，请重新生成”，不要假装能够无缝恢复。

## 七、生产环境排查

### 一直等到最后才出现

通常是框架、CDN、压缩器或反向代理缓冲了响应。检查 `Content-Type`、缓存/转换设置、代理缓冲配置，并用 `curl -N` 观察是否逐段到达。

### 偶发 JSON 解析错误

通常是把 chunk 当事件，或没有处理多行 `data`、CRLF 和 UTF-8 跨块字符。采用持久缓冲和增量 `TextDecoder`。

### 用户停止后仍然计费

前端只停止渲染但没有 `abort()`，或 BFF 没把断开信号传给上游。取消必须贯穿浏览器、BFF 和模型请求。

### 长连接被网关切断

发送注释心跳、配置合理空闲超时，并让客户端正确识别可重试错误。心跳间隔必须小于链路中最短空闲超时。

## 上线检查清单

- [ ] 使用 `text/event-stream; charset=utf-8`，事件以空行结束。
- [ ] BFF 输出统一业务事件，不直接暴露提供方协议。
- [ ] 客户端跨 chunk 缓冲，支持多行 `data` 与不同换行符。
- [ ] `AbortController` 能真正取消上游请求。
- [ ] UI 对 delta 批量渲染，Markdown 经过安全净化。
- [ ] 代理、压缩和 CDN 不会无意缓冲流。
- [ ] `done`、流内错误、HTTP 错误和用户取消彼此可区分。
- [ ] 重连策略与幂等/副作用规则一致。

## ToolCall 参数：完整事件里仍可能只有半截 JSON

网络 chunk、SSE 事件和工具参数完成是三个不同边界。即便已经解析出完整 SSE 帧，它的 data 仍可能只包含一段参数增量。以 [Claude 的工具流示例](https://platform.claude.com/docs/en/build-with-claude/streaming)为例，input_json_delta 携带 partial_json，完整输入在对应内容块结束后才能解析；这只是该提供方协议，其他适配器须核对自身完成信号。

应用应按 run 与工具调用标识关联增量，校验它属于已开始的调用，再顺序拼接。不同调用不得共享同一字符串缓冲；断流时未完成调用不能执行。完成后解析 JSON、校验 Schema 与业务授权，再交工具执行器。预览界面可以展示未完成字段，但“尽量修复半截 JSON”不能成为执行副作用的依据。

```javascript
class ToolArguments {
  pending = new Map();
  start(id) {
    if (this.pending.has(id)) throw new Error('Duplicate call');
    this.pending.set(id, '');
  }
  delta(id, text) {
    if (!this.pending.has(id)) throw new Error('Unknown call');
    this.pending.set(id, this.pending.get(id) + text);
  }
  finish(id, validate) {
    if (!this.pending.has(id)) throw new Error('Unknown call');
    const text = this.pending.get(id);
    this.pending.delete(id);
    const value = JSON.parse(text);
    if (!validate(value)) throw new Error('Invalid arguments');
    return value;
  }
  abort() { this.pending.clear(); }
}
```

这是单 run 内、适配器已正确去重和分帧的教学组件，不是完整提供方 SDK。实际服务还需限制参数缓冲大小、校验 delta 类型，并按事件 ID 去重；SSE 重放否则会重复拼接。这里把执行留在完成与校验之后，解析成功也不自动授予调用权限。

## 练一练

### 高频考点题 1：前端解析 SSE

用 fetch 读 SSE 流，每次 `reader.read()` 拿到一块数据。下面哪种解析方式是对的？

- A. 增量解码，跨 chunk 保留未完成的行，读到空行才派发
- B. 每个 chunk 直接 `split("\n")` 后逐行 JSON.parse
- C. 每个 chunk 当作一个完整事件直接交给业务处理
- D. 等整个响应结束后再一次性解析全部事件内容

**答案：A。** 一个 UTF-8 字符、字段行甚至一个事件都可能被拆到两个 chunk 里，直接 split 会在弱网和中文场景随机失败。

### 高频考点题 2：EventSource 还是 fetch

聊天接口需要 POST JSON、带鉴权头、支持停止生成。前端应该用？

- A. 原生 EventSource
- B. WebSocket，因为只有它能接收服务端推送
- C. fetch + ReadableStream
- D. 定时轮询接口，每隔一秒查询一次生成进度

**答案：C。** 原生 EventSource 不支持任意请求体和自定义请求头，适合 GET 订阅；真正双向实时才需要 WebSocket。

### 高频考点题 3：SSE 事件结束标志

SSE 协议里，一个事件以什么结束？

- A. 一个空行
- B. 一个 `}` 字符
- C. `event: end` 字段
- D. 连接关闭的那一刻

**答案：A。** 以 `:` 开头的行是注释，常用作心跳；多个 data 行会用换行符拼接。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节 Agent 开发一面：RAG、AI Coding 与高并发系统（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-14.md)
- [百度后端一面：ReAct、规划与流式工具参数](../../../interview/baidu/ai/baidu-ai-4.md)
- [拼多多服务器开发一面：模型网关、动态鉴权与 Tool 授权](../../../interview/pinduoduo/ai/pinduoduo-ai-4.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [拼多多 Agent 复活赛一面：检索权限、上下文与流式协议](../../../interview/pinduoduo/ai/pinduoduo-ai-3.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节 Agent 与全栈：视频工作流、工具权限与 RAG](../../../interview/bytedance/base/bytedance-base-42.md)
<!-- interview-source-history:end -->

## 参考资料

- [WHATWG HTML：Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [WHATWG Streams Standard](https://streams.spec.whatwg.org/)
- [OpenAI：Streaming API responses](https://developers.openai.com/api/docs/guides/streaming-responses)
- [Claude API：Streaming Messages](https://platform.claude.com/docs/en/build-with-claude/streaming)
